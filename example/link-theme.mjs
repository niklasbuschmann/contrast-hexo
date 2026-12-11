import { lstatSync, mkdirSync, symlinkSync } from "node:fs";
import { resolve } from "node:path";

mkdirSync("themes", { recursive: true });
if (!lstatSync("themes/contrast", { throwIfNoEntry: false })) {
  const windows = process.platform === "win32";
  const target = windows ? resolve("node_modules/contrast-hexo") : "../node_modules/contrast-hexo";
  symlinkSync(target, "themes/contrast", windows ? "junction" : "dir");
}
