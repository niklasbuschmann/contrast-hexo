import { mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, dirname, resolve } from "node:path";
import { createRequire } from "node:module";
import { compile } from "@mdx-js/mdx";
import { build } from "esbuild";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { remarkPlugins, rehypePlugins } from "./markdown.mjs";

const require = createRequire(import.meta.url);

// React discards comments. Carry the MDX excerpt marker through rendering.
function moreMarker() {
  return tree => {
    for (const node of tree.children) {
      if (node.type === "mdxFlowExpression" && node.value.trim() === "/*more*/") {
        Object.assign(node, { type: "mdxJsxFlowElement", name: "contrast-more", attributes: [], children: [] });
      }
    }
  };
}

export async function renderMdx(body, input, { cache, publicPath, assets }) {
  const result = await build({
    entryPoints: [input], bundle: true, write: false, logLevel: "silent",
    platform: "node", format: "cjs", jsx: "automatic",
    outdir: cache, outExtension: { ".js": ".cjs" }, entryNames: "[name]-[hash]",
    assetNames: "[name]-[hash]", publicPath,
    loader: Object.fromEntries([".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".avif", ".woff", ".woff2"].map(ext => [ext, "file"])),
    plugins: [{
      name: "contrast-mdx",
      setup(builder) {
        builder.onResolve({ filter: /^react(?:-dom)?(?:\/|$)/ }, ({ path }) => ({ path: require.resolve(path), external: true }));
        builder.onLoad({ filter: /\.mdx$/ }, async ({ path }) => {
          const value = path === resolve(input) ? body : await readFile(path, "utf8");
          const code = await compile({ value, path }, { remarkPlugins: [...remarkPlugins, moreMarker], rehypePlugins });
          return { contents: String(code), loader: "js", resolveDir: dirname(path) };
        });
      },
    }],
  });
  await mkdir(cache, { recursive: true });
  let component, head = "";
  for (const file of result.outputFiles) {
    const name = basename(file.path);
    if (name.endsWith(".cjs")) {
      await writeFile(file.path, file.contents);
      component = require(file.path).default;
    } else {
      assets.set("assets/mdx/" + name, Buffer.from(file.contents));
      if (name.endsWith(".css")) head += `<link rel="stylesheet" href="${publicPath}/${encodeURIComponent(name)}">`;
    }
  }
  return { html: renderToStaticMarkup(createElement(component)), head };
}
