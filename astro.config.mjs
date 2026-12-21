import { defineConfig } from "astro/config";
import { spawn } from "node:child_process";
import fs from "node:fs";

const cname = fs.existsSync("./public/CNAME")
  ? fs.readFileSync("./public/CNAME", "utf8").trim()
  : "";

const syncDocs = () => ({
  name: "sync-docs",
  hooks: {
    "astro:server:setup": ({ server }) => {
      if (globalThis.__syncDocs) return;
      globalThis.__syncDocs = true;
      let building = false,
        queued = false,
        timer = null;
      const build = () => {
        if (building) {
          queued = true;
          return;
        }
        building = true;
        console.log("[docs] Regenerando docs/index.html ...");
        const p = spawn("npx", ["astro", "build"], {
          shell: true,
          stdio: "ignore",
        });
        p.on("exit", (code) => {
          building = false;
          console.log(
            code === 0
              ? "[docs] ✔ docs/index.html actualizado"
              : "[docs] ✖ error al compilar: ejecuta npm run build para ver el detalle",
          );
          if (queued) {
            queued = false;
            setTimeout(build, 300);
          }
        });
      };
      const onChange = (file) => {
        const f = String(file).split("\\").join("/");
        if (!/\/(src|public)\//.test(f) && !f.endsWith("astro.config.mjs"))
          return;
        if (building) return;
        clearTimeout(timer);
        timer = setTimeout(build, 700);
      };
      server.watcher
        .on("change", onChange)
        .on("add", onChange)
        .on("unlink", onChange);
      build();
    },
  },
});

export default defineConfig({
  site: cname ? `https://${cname}` : "https://salasjimenez.github.io",

  outDir: "./docs",
  build: { inlineStylesheets: "always" },
  integrations: [syncDocs()],
});
