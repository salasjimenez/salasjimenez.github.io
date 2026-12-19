import { defineConfig } from "astro/config";
import fs from "node:fs";

// Si pones tu dominio propio en public/CNAME (una sola línea, ej. salasjimenez.dev),
// el sitio lo usa automáticamente para las vistas previas al compartir (Open Graph).
const cname = fs.existsSync("./public/CNAME")
  ? fs.readFileSync("./public/CNAME", "utf8").trim()
  : "";

export default defineConfig({
  site: cname ? `https://${cname}` : "https://salasjimenez.github.io",
  // base: '/nombre-del-repo/',   // descomenta si tu repo NO se llama salasjimenez.github.io
  outDir: "./docs", // GitHub Pages: Settings > Pages > main / docs
  build: { inlineStylesheets: "always" }, // todo el CSS dentro del index.html
});
