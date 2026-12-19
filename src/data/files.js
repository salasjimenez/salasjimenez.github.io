// Detecta en el build los archivos que subas a public/ (certificados, capturas, CV)
import fs from "node:fs";
export function listFiles(dir, re) {
  try {
    return fs.readdirSync(dir).filter((f) => re.test(f));
  } catch {
    return [];
  }
}
export const certFiles = () =>
  listFiles("./public/certificados", /\.(pdf|png|jpe?g|webp)$/i);
export const projectFiles = () =>
  listFiles("./public/proyectos", /\.(png|jpe?g|webp|gif)$/i);
export const cvFile = () => listFiles("./public/cv", /\.pdf$/i)[0] || null;
