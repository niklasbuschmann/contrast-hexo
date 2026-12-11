import { unified } from "unified";
import parse from "remark-parse";
import gfm from "remark-gfm";
import math from "remark-math";
import rehype from "remark-rehype";
import raw from "rehype-raw";
import katex from "rehype-katex";
import slug from "rehype-slug";
import shiki from "@shikijs/rehype";
import stringify from "rehype-stringify";

const highlighting = {
  theme: "github-dark", langs: [], lazy: true, fallbackLanguage: "text",
  transformers: [{
    pre(node) {
      if (this.options.meta?.__raw?.split(/\s+/).includes("linenos")) node.properties["data-line-numbers"] = "";
    },
  }],
};

export const remarkPlugins = [gfm, math];
export const rehypePlugins = [slug, katex, [shiki, highlighting]];
const markdown = unified().use(parse).use(remarkPlugins)
  .use(rehype, { allowDangerousHtml: true }).use(rehypePlugins).use(raw).use(stringify);

export async function renderMarkdown(body, path) {
  return String(await markdown.process({ value: body, path }));
}
