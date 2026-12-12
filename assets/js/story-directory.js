"use strict";

const search = document.getElementById("article-search");
const query = document.getElementById("article-query");
const count = document.getElementById("article-count");
const japanOnly = document.getElementById("article-japan-only");
const normalize = value => value.normalize("NFKC").toLowerCase()
  .replace(/[\u30A1-\u30F6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const sections = Array.from(document.querySelectorAll("main section[id]"), section => ({
  section,
  tab: document.querySelector(`nav[aria-label="カテゴリ"] a[href="#${section.id}"]`),
  total: section.querySelector("[data-category-count]"),
  entries: Array.from(section.querySelectorAll("li"), row => ({
    row,
    path: row.querySelector("a").pathname,
    text: normalize(row.textContent + " " + (row.dataset.people ?? "") + " " + (row.dataset.previousTitle ?? ""))
  }))
}));

function filterArticles() {
  const words = normalize(query.value).trim().split(/\s+/).filter(Boolean);
  const region = japanOnly.getAttribute("aria-pressed") === "true" ? "japan" : "";
  const matches = new Set();
  for (const { section, tab, total, entries } of sections) {
    let visibleCount = 0;
    for (const { row, path, text } of entries) {
      const visible = (!region || row.dataset.region === region) && words.every(word => text.includes(word));
      row.hidden = !visible;
      if (visible) {
        visibleCount++;
        matches.add(path);
      }
    }
    total.textContent = visibleCount;
    section.hidden = visibleCount === 0;
    tab.hidden = visibleCount === 0;
  }
  count.textContent = words.length || region ? (matches.size ? `${matches.size}話が見つかりました` : "記事が見つかりませんでした") : "";
}

search.hidden = false;
function restoreFilters() {
  const params = new URLSearchParams(location.search);
  query.value = (params.get("q") ?? "").slice(0, query.maxLength);
  japanOnly.setAttribute("aria-pressed", String(params.get("region") === "japan"));
  filterArticles();
}

query.addEventListener("input", () => {
  const url = new URL(location.href);
  const value = query.value.trim();
  if (value) url.searchParams.set("q", value);
  else url.searchParams.delete("q");
  history.replaceState(history.state, "", url);
  filterArticles();
});
japanOnly.addEventListener("click", () => {
  const url = new URL(location.href);
  if (url.searchParams.get("region") === "japan") url.searchParams.delete("region");
  else url.searchParams.set("region", "japan");
  history.pushState(history.state, "", url);
  restoreFilters();
});
window.addEventListener("pageshow", restoreFilters);
window.addEventListener("popstate", restoreFilters);
restoreFilters();
