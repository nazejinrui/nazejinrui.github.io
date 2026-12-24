import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const headerStylesheet = '<link rel="stylesheet" href="/assets/css/site-header.css?v=6">';

export const purchasedBooksURL = "https://nazejinrui-newton-live.itzukan-official.workers.dev/book";

const links = [
  ["/", "なぜ人類"],
  [purchasedBooksURL, "購入した絵本"],
  ["/element-dojo.html", "元素の暗記道場"],
  ["/?view=map", "歴史マップ"],
  ["/nande.html", "こどものなぜ"],
  ["/people.html", "人物図鑑"],
  ["/stories/", "記事一覧"],
];

export function siteHeader(path) {
  const entries = links.map(([href, label], index) => {
    const current = path === href ? ' aria-current="page"' : "";
    const logo = index === 0 ? '<img src="/assets/images/brand/nazejinrui-avatar.jpg" alt="" width="26" height="26">' : "";
    const brand = index === 0 ? ' class="site-nav-home" aria-label="なぜ人類 トップ"' : href === purchasedBooksURL ? ' class="site-nav-purchases"' : href === "/element-dojo.html" ? ' class="site-nav-element"' : "";
    return `  <a href="${href}"${brand}${current}>${logo}${index === 0 ? `<span class="site-nav-brand">${label}</span>` : label}</a>`;
  });
  return `<nav class="site-nav" aria-label="サイト内リンク">
${entries.join("\n")}
</nav>`;
}

export function* pagesIn(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
    const file = join(directory, entry.name);
    if (entry.isDirectory()) yield* pagesIn(file);
    if (entry.isFile() && entry.name.endsWith(".html") && !/^google[a-f0-9]+\.html$/.test(entry.name)) yield file;
  }
}

function syncHeader(html, path) {
  const hasCRLF = html.includes("\r\n");
  const original = html.replaceAll("\r\n", "\n");
  const legacy = /[ \t]*<nav class="(?:nav-sticky shell|person-nav|back-nav)" aria-label="サイト内リンク">([\s\S]*?)<\/nav>\n?/g;
  const primary = /[ \t]*<nav class="site-nav"[^>]*>[\s\S]*?<\/nav>\n?/g;
  const stylesheet = /[ \t]*<link rel="stylesheet" href="\/?assets\/css\/site-header\.css\?v=[^"]+">\n?/g;
  const bodyStart = /<body\b[^>]*>(?:\s*<a class="skip"[^>]*>[^<]*<\/a>)?/i;
  if (!bodyStart.test(original) || !/<\/head>/i.test(original)) throw new Error(`Missing document structure in ${path}`);

  const next = original.replace(legacy, (_, contents) => {
    const pageLinks = [...contents.matchAll(/<a href="([^"]+)"[^>]*>[\s\S]*?<\/a>/g)]
      .filter(([, href]) => {
        const origin = "https://nazejinrui.github.io";
        const url = new URL(href, origin + path);
        const pathname = url.pathname.replace(/\/index\.html$/, "/");
        return url.origin !== origin || url.search || url.hash || !links.some(([destination]) => destination === pathname);
      });
    return pageLinks.length
      ? `<nav class="person-nav" aria-label="関連ページ">${pageLinks.map(([anchor]) => anchor).join("")}</nav>\n`
      : "";
  }).replace(primary, "").replace(stylesheet, "")
    .replace(/\s*<\/head>/i, `\n${headerStylesheet}\n</head>`)
    .replace(bodyStart, opening => `${opening}\n${siteHeader(path)}`)
    .replace(/(<\/nav>)(?=<main\b)/, "$1\n");

  return hasCRLF ? next.replaceAll("\n", "\r\n") : next;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const checking = process.argv.includes("--check");
  let count = 0;
  for (const file of pagesIn(root)) {
    const path = "/" + relative(root, file).replaceAll("\\", "/").replace(/(^|\/)index\.html$/, "$1");
    const original = readFileSync(file, "utf8");
    const next = syncHeader(original, path);
    if (next !== original) {
      if (checking) throw new Error(`Shared header is missing, duplicated, or out of date in ${path}`);
      writeFileSync(file, next);
    }
    count++;
  }
  console.log(`${checking ? "Checked" : "Synced"} shared header on ${count} public pages.`);
}
