import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL("../", import.meta.url));
function count(root, entries) {
  const result = { "Templates and build": 0, Styles: 0, "Browser JS": 0 };
  for (const entry of entries) {
    const dir = path.join(root, entry);
    const files = fs.statSync(dir).isDirectory() ? fs.readdirSync(dir, { recursive: true }).map(f => path.join(entry, f)) : [entry];
    for (const file of files) {
      if (!/\.(?:pug|njk|astro|[cm]?js|css|yml)$/.test(file) || file.split(path.sep).includes("PT-Sans")) continue;
      let style = false;
      for (const line of fs.readFileSync(path.join(root, file), "utf8").split(/\r?\n/)) {
        const s = line.trim();
        if (!s || s.startsWith("//") || /^\/\*.*\*\/$/.test(s) || /^<!--.*-->$/.test(s)) continue;
        if (s.startsWith("<style")) style = true;
        const key = style || file.endsWith(".css") ? "Styles" : path.basename(file) === "utils.js" ? "Browser JS" : "Templates and build";
        result[key]++;
        if (s.endsWith("</style>")) style = false;
      }
    }
  }
  return { ...result, Total: Object.values(result).reduce((a, b) => a + b) };
}
const [astro, eleventy] = process.argv.slice(2);
const results = { Hexo: count(here, ["_config.yml", "scripts", "lib", "layout", "source/assets"]) };
if (astro) results.Astro = count(path.join(astro, "packages/contrast-astro"), ["index.js", "src", "assets"]);
if (eleventy) results.Eleventy = count(eleventy, ["index.js", "src", "templates", "assets"]);
console.table(results);
