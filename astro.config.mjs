import { defineConfig } from 'astro/config';

// El build se genera en /docs (GitHub Pages: Settings > Pages > Branch main, carpeta /docs)
// Todo el CSS queda dentro del index.html y el JS usa <script is:inline>.
export default defineConfig({
  outDir: './docs',
  build: { inlineStylesheets: 'always' },
});
