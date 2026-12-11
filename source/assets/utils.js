const search_icon = `<svg aria-hidden="true" focusable="false" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
  <circle cx="10" cy="10" r="7"></circle>
  <path d="m15 15 6 6"></path>
</svg>`;
const color_icon = `<svg viewBox="0 0 24 24" style="width: 1.25rem; height: 1.25rem; stroke: currentColor; stroke-width: 1.85; fill: none" aria-hidden="true">
  <g style="stroke:light-dark(currentColor, transparent)"><path d="M20.8 14.1A9 9 0 0 1 9.9 3.2a9 9 0 1 0 10.9 10.9Z"/></g>
  <g style="stroke:light-dark(transparent, currentColor)"><circle cx="12" cy="12" r="4.3"/><path d="M12 1.5V4m0 16v2.5M1.5 12H4m16 0h2.5M4.6 4.6l1.8 1.8m11.2 11.2 1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/></g>
</svg>`;

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('a[href="javascript:toggle()"]').forEach(element => element.innerHTML = color_icon);
  document.querySelectorAll('a[href="javascript:search()"]').forEach(element => element.innerHTML = search_icon);
});

document.body.style.colorScheme = localStorage.getItem('theme') || 'light dark';

window.toggle = () => {
  const light = localStorage.theme ? localStorage.theme == 'light' : matchMedia('(prefers-color-scheme: light)').matches;
  localStorage.theme = light ? 'dark' : 'light';
  document.body.style.colorScheme = light ? 'dark' : 'light';
};

const dialog = document.querySelector("dialog#search");
const input = dialog.querySelector("input");
const results = dialog.querySelector("[aria-label='Search results']");
const month = new Intl.DateTimeFormat(document.documentElement.lang || "en", { month: "short", year: "numeric", timeZone: "UTC" });
let posts;

function highlight(node, text, term) {
  const index = text.toLowerCase().indexOf(term);
  if (!term || index < 0) return node.append(text);
  const mark = document.createElement("mark");
  mark.textContent = text.slice(index, index + term.length);
  node.append(text.slice(0, index), mark, text.slice(index + term.length));
}

function showResults() {
  const term = input.value.toLowerCase().trim();
  results.replaceChildren();
  if (!term) return;
  for (const post of posts) {
    if (!post.text.includes(term)) continue;
    const article = document.createElement("article");
    const header = document.createElement("header"), link = document.createElement("a");
    const time = document.createElement("time"), snippet = document.createElement("div");
    link.href = post.url;
    highlight(link, post.title, term);
    time.dateTime = post.date;
    time.textContent = month.format(new Date(post.date));
    const start = Math.max(0, post.content.toLowerCase().indexOf(term) - 60);
    highlight(snippet, post.content.slice(start, start + 180), term);
    header.append(link, time);
    article.append(header, snippet);
    results.append(article);
  }
  if (!results.childElementCount) results.textContent = "No matching posts.";
}

window.search = async () => {
  dialog.showModal();
  try {
    if (!posts) {
      const response = await fetch(dialog.dataset.searchUrl);
      if (!response.ok) throw Error(response.statusText);
      posts = await response.json();
      for (const post of posts) post.text = [post.title, post.content, ...post.tags, ...post.categories].join(" ").toLowerCase();
    }
    showResults();
  } catch {
    results.textContent = "Search is unavailable. Reopen search to retry.";
  }
};
input.addEventListener("input", () => posts && showResults());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
