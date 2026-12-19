// `npm start`: abre el localhost (astro dev) y mantiene docs/index.html sincronizado:
// cada vez que guardas un cambio en src/, public/ o astro.config.mjs se regenera docs/.
// Ctrl+C detiene todo.
import { spawn } from "node:child_process";
import fs from "node:fs";

const astro = (args, tag, onExit) => {
  const p = spawn("npx", ["astro", ...args], { stdio: "pipe", shell: true });
  const out = (d) =>
    String(d)
      .split("\n")
      .filter(Boolean)
      .forEach((l) => console.log(`[${tag}] ${l}`));
  p.stdout.on("data", out);
  p.stderr.on("data", out);
  if (onExit) p.on("exit", onExit);
  return p;
};

const dev = astro(["dev"], "localhost", () => process.exit(0));

let building = false,
  queued = false,
  timer = null;
function buildDocs() {
  if (building) {
    queued = true;
    return;
  }
  building = true;
  console.log("[docs] Regenerando docs/index.html ...");
  astro(["build"], "docs", (code) => {
    building = false;
    console.log(
      code === 0
        ? "[docs] ✔ docs/index.html actualizado"
        : "[docs] ✖ error al compilar (revisa arriba)",
    );
    if (queued) {
      queued = false;
      buildDocs();
    }
  });
}
const schedule = () => {
  clearTimeout(timer);
  timer = setTimeout(buildDocs, 600);
};

for (const target of ["src", "public", "astro.config.mjs"]) {
  if (fs.existsSync(target)) fs.watch(target, { recursive: true }, schedule);
}
buildDocs(); // primera generación al arrancar

const stop = () => {
  dev.kill();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
