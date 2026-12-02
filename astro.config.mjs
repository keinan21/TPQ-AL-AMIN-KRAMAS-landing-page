import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

const rawBase = process.env.BASE_PATH ?? "/";
const base = rawBase !== "/" && rawBase.endsWith("/") ? rawBase.slice(0, -1) : rawBase;

export default defineConfig({
  site: process.env.SITE_URL ?? "http://localhost:4321",
  base,
  output: "static",
  trailingSlash: "ignore",
  vite: {
    plugins: [tailwindcss()],
  },
});
