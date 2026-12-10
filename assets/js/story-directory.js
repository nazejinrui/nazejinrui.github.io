"use strict";

const search = document.getElementById("article-search");
const query = document.getElementById("article-query");
const count = document.getElementById("article-count");
const normalize = value => value.normalize("NFKC").toLowerCase()
  .replace(/[\u30A1-\u30F6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const sections = Array.from(document.querySelectorAll("main section[id]"), section => ({
  section,
  tab: document.querySelector(`nav[aria-label="カテゴリ"] a[href="#${section.id}"]`),
  entries: Array.from(section.querySelectorAll("li"), row => ({
    row,
    path: row.querySelector("a").pathname,
    text: normalize(row.textContent)
  }))
}));

function filterArticles() {
  const words = normalize(query.value).trim().split(/\s+/).filter(Boolean);
  const matches = new Set();
  for (const { section, tab, entries } of sections) {
    let any = false;
    for (const { row, path, text } of entries) {
      const visible = words.every(word => text.includes(word));
      row.hidden = !visible;
      if (visible) {
        any = true;
        matches.add(path);
      }
    }
    section.hidden = !any;
    tab.hidden = !any;
  }
  count.textContent = words.length ? (matches.size ? `${matches.size}話が見つかりました` : "記事が見つかりませんでした") : "";
}

search.hidden = false;
query.addEventListener("input", filterArticles);
window.addEventListener("pageshow", filterArticles);
