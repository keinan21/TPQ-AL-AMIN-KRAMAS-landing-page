#!/usr/bin/env bun
/**
 * Sinkronisasi isi situs dari Google Sheets (CSV terbit) ke src/data/site.json
 * dan foto dari Google Drive ke src/assets/photos/.
 *
 * Jalankan: bun scripts/sync-content.mjs
 *
 * Variabel lingkungan:
 *   SHEET_TEKS_CSV  URL CSV terbit atau path file lokal (opsional)
 *   SHEET_FOTO_CSV  URL CSV terbit atau path file lokal (opsional)
 *
 * Tanpa variabel, bagian itu dilewati. Kegagalan apa pun tidak boleh
 * mengosongkan atau merusak situs: nilai lama dipertahankan.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE_PATH = resolve(ROOT, "src/data/site.json");
const SCHEMA_PATH = resolve(ROOT, "content/schema.json");
const PHOTO_DIR = resolve(ROOT, "src/assets/photos");
const PHOTO_MANIFEST = resolve(ROOT, "content/foto-sumber.json");

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const TIMEOUT_MS = 30_000;

const stats = { changed: 0, skipped: 0, unknown: 0 };
const warn = (message) => console.warn(`  ! ${message}`);

/* ------------------------------------------------------------------ CSV */

/** Parser CSV RFC 4180: kutip ganda, koma dan baris baru di dalam sel. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  const pushRow = () => {
    row.push(field);
    if (row.some((cell) => cell.trim() !== "")) rows.push(row);
    row = [];
    field = "";
  };
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      pushRow();
    } else if (char === "\r") {
      if (text[i + 1] === "\n") i += 1;
      pushRow();
    } else {
      field += char;
    }
  }
  if (field !== "" || row.length > 0) pushRow();
  return rows;
}

/** Ubah baris CSV menjadi objek dengan header yang dinormalkan. */
function toRecords(rows) {
  if (rows.length === 0) return [];
  const header = rows[0].map((cell) => cell.replace(/^\uFEFF/, "").trim().toLowerCase());
  return rows.slice(1).map((cells) => {
    const record = {};
    header.forEach((name, index) => {
      record[name] = (cells[index] ?? "").trim();
    });
    return record;
  });
}

async function readSheet(source) {
  if (/^https?:\/\//i.test(source)) {
    const res = await fetch(source, {
      headers: { "user-agent": BROWSER_UA, accept: "text/csv,text/plain,*/*" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  }
  const path = resolve(ROOT, source);
  if (!existsSync(path)) throw new Error(`berkas tidak ditemukan: ${path}`);
  return readFileSync(path, "utf8");
}

/* --------------------------------------------------------------- schema */

/**
 * Ubah "a.b[2].c" menjadi ["a", "b", 2, "c"].
 * Hanya jalur yang sudah ada di site.json yang boleh diubah.
 */
function parseKey(key) {
  return key
    .replace(/\[(\d+)\]/g, ".$1")
    .split(".")
    .filter((part) => part !== "")
    .map((part) => (/^\d+$/.test(part) ? Number(part) : part));
}

function readValue(root, key) {
  let current = root;
  for (const part of parseKey(key)) {
    if (current == null) return undefined;
    if (Array.isArray(current)) {
      if (!Number.isInteger(part) || part < 0 || part >= current.length) return undefined;
    } else if (typeof current !== "object" || !Object.hasOwn(current, part)) {
      return undefined;
    }
    current = current[part];
  }
  return current;
}

/** Set hanya bila seluruh jalur ada; kembalikan false bila di luar jangkauan. */
function writeValue(root, key, value) {
  const parts = parseKey(key);
  let current = root;
  for (let i = 0; i < parts.length - 1; i += 1) {
    const part = parts[i];
    if (Array.isArray(current)) {
      if (!Number.isInteger(part) || part < 0 || part >= current.length) return false;
    } else if (typeof current !== "object" || current === null || !Object.hasOwn(current, part)) {
      return false;
    }
    current = current[part];
  }
  const last = parts.at(-1);
  if (Array.isArray(current)) {
    if (!Number.isInteger(last) || last < 0 || last >= current.length) return false;
  } else if (typeof current !== "object" || current === null || !Object.hasOwn(current, last)) {
    return false;
  }
  if (typeof current[last] !== "string") return false;
  current[last] = value;
  return true;
}

/* --------------------------------------------------------------- photos */

function driveFileId(value) {
  const input = value.trim();
  const patterns = [/\/file\/d\/([A-Za-z0-9_-]{10,})/, /[?&]id=([A-Za-z0-9_-]{10,})/];
  for (const pattern of patterns) {
    const match = input.match(pattern);
    if (match) return match[1];
  }
  return /^[A-Za-z0-9_-]{10,}$/.test(input) ? input : undefined;
}

/**
 * Terima tautan Drive, ID Drive polos, atau URL gambar langsung (mis. Unsplash).
 * Semua diunduh lalu disimpan lokal, jadi tidak ada hotlink di situs.
 */
function resolvePhotoUrl(value) {
  const input = value.trim();
  const patterns = [/\/file\/d\/([A-Za-z0-9_-]{10,})/, /[?&]id=([A-Za-z0-9_-]{10,})/];
  for (const pattern of patterns) {
    const match = input.match(pattern);
    if (match) return `https://drive.google.com/uc?export=download&id=${match[1]}`;
  }
  if (/^https?:\/\//i.test(input)) return input;
  if (/^[A-Za-z0-9_-]{10,}$/.test(input)) {
    return `https://drive.google.com/uc?export=download&id=${input}`;
  }
  return undefined;
}

function looksLikeImage(bytes) {
  if (bytes.length < 12 || bytes.length < 8_000) return undefined;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  const riff = bytes.subarray(0, 4).toString("latin1");
  const webp = bytes.subarray(8, 12).toString("latin1");
  if (riff === "RIFF" && webp === "WEBP") return "webp";
  return undefined;
}

let photoSources = {};
try {
  photoSources = JSON.parse(readFileSync(PHOTO_MANIFEST, "utf8"));
} catch {
  photoSources = {};
}

async function syncPhoto(key, link) {
  const url = resolvePhotoUrl(link);
  if (!url) {
    warn(`foto ${key}: tautan tidak dikenali, foto lama dipertahankan`);
    stats.skipped += 1;
    return;
  }
  // Tautan yang sama dengan sinkronisasi terakhir tidak diunduh ulang:
  // mencegah foto ter-reencode (dan menurun kualitasnya) tiap 30 menit.
  if (photoSources[key] === url && existsSync(resolve(PHOTO_DIR, `${key}.jpg`))) {
    stats.skipped += 1;
    return;
  }
  let bytes;
  try {
    const res = await fetch(url, {
      headers: { "user-agent": BROWSER_UA, accept: "image/*,*/*" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      redirect: "follow",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    bytes = Buffer.from(await res.arrayBuffer());
  } catch (error) {
    warn(`foto ${key}: gagal mengunduh (${error.message}), foto lama dipertahankan`);
    stats.skipped += 1;
    return;
  }

  const kind = looksLikeImage(bytes);
  if (!kind) {
    warn(`foto ${key}: isinya bukan gambar JPEG/PNG/WebP, foto lama dipertahankan`);
    stats.skipped += 1;
    return;
  }

  mkdirSync(PHOTO_DIR, { recursive: true });
  const target = resolve(PHOTO_DIR, `${key}.jpg`);
  const temp = `${target}.tmp`;
  try {
    await sharp(bytes)
      .rotate()
      .resize({ width: 2000, withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(temp);
    renameSync(temp, target);
    photoSources[key] = url;
    stats.changed += 1;
  } catch (error) {
    rmSync(temp, { force: true });
    warn(`foto ${key}: gagal diproses (${error.message}), foto lama dipertahankan`);
    stats.skipped += 1;
  }
}

/* ----------------------------------------------------------------- main */

let schema;
try {
  schema = JSON.parse(readFileSync(SCHEMA_PATH, "utf8"));
} catch (error) {
  console.error(`Gagal membaca content/schema.json: ${error.message}`);
  process.exit(1);
}

const schemaKeys = new Set(schema.map((entry) => entry.key));
const photoKeys = new Set(
  schema.filter((entry) => entry.key.startsWith("foto.")).map((entry) => entry.key.slice("foto.".length)),
);

const original = readFileSync(SITE_PATH, "utf8");
const site = JSON.parse(original);

/* Teks */
const teksSource = process.env.SHEET_TEKS_CSV?.trim();
if (!teksSource) {
  console.log("SHEET_TEKS_CSV belum diset — teks dilewati.");
} else {
  try {
    const records = toRecords(parseCsv(await readSheet(teksSource)));
    let foundKey = false;
    for (const record of records) {
      const key = record.kunci;
      const value = record.isi ?? "";
      if (!key) continue;
      foundKey = true;
      if (!schemaKeys.has(key)) {
        warn(`kunci tidak dikenal: ${key}`);
        stats.unknown += 1;
        continue;
      }
      if (value === "") {
        stats.skipped += 1;
        continue;
      }
      const before = readValue(site, key);
      if (before === undefined) {
        warn(`kunci di luar jangkauan: ${key}`);
        stats.unknown += 1;
        continue;
      }
      if (!writeValue(site, key, value)) {
        warn(`kunci di luar jangkauan: ${key}`);
        stats.unknown += 1;
        continue;
      }
      if (before === value) stats.skipped += 1;
      else stats.changed += 1;
    }
    if (!foundKey) warn("kolom Kunci/Isi tidak ditemukan di sheet teks");
  } catch (error) {
    warn(`sheet teks tidak bisa dibaca (${error.message}) — teks lama dipertahankan`);
    stats.skipped += 1;
  }
}

/* Foto */
const fotoSource = process.env.SHEET_FOTO_CSV?.trim();
if (!fotoSource) {
  console.log("SHEET_FOTO_CSV belum diset — foto dilewati.");
} else {
  try {
    const records = toRecords(parseCsv(await readSheet(fotoSource)));
    for (const record of records) {
      const key = record.kunci;
      const link =
        record["tautan foto"] ??
        record["tautan drive"] ??
        record.tautan_foto ??
        record.tautan_drive ??
        record.tautan ??
        "";
      if (!key) continue;
      if (!photoKeys.has(key)) {
        warn(`kunci foto tidak dikenal: ${key}`);
        stats.unknown += 1;
        continue;
      }
      if (link === "") {
        stats.skipped += 1;
        continue;
      }
      await syncPhoto(key, link);
    }
  } catch (error) {
    warn(`sheet foto tidak bisa dibaca (${error.message}) — foto lama dipertahankan`);
    stats.skipped += 1;
  }
}

if (JSON.stringify(photoSources) !== JSON.stringify({})) {
  writeFileSync(PHOTO_MANIFEST, JSON.stringify(photoSources, null, 2) + "\n");
}

const next = JSON.stringify(site, null, 2) + "\n";
if (next !== original) {
  writeFileSync(SITE_PATH, next);
  console.log("src/data/site.json ditulis ulang.");
} else {
  console.log("src/data/site.json tidak berubah.");
}

console.log(`${stats.changed} changed, ${stats.skipped} skipped, ${stats.unknown} unknown`);
