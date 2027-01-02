import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const headerStylesheet = '<link rel="stylesheet" href="/assets/css/site-header.css?v=13">';

export const accountScript = '<script type="module" src="/assets/js/nz-account.js?v=3"></script>';
export const purchasedBooksURL = "https://nazejinrui-newton-live.itzukan-official.workers.dev/book";

const links = [
  ["/", "なぜ人類"],
  [purchasedBooksURL, "購入した絵本"],
  ["/element-dojo.html", "元素の暗記道場"],
  ["/?view=map", "歴史マップ"],
  ["/nande.html", "こどものなぜ"],
  ["/people.html", "人物図鑑"],
  ["/stories/", "記事一覧"],
  ["/books.html", "絵本一覧"],
];

export function siteHeader(path) {
  const entries = links.filter(([href]) => href !== purchasedBooksURL && href !== "/books.html").map(([href,label], index) => {
    const current = path === href ? ' aria-current="page"' : "";
    const brand = index === 0 ? ' class="site-nav-home" aria-label="なぜ人類 トップ"' : href === "/element-dojo.html" ? ' class="site-nav-element"' : "";
    const content = index === 0 ? '<img src="/assets/images/brand/nazejinrui-avatar.jpg" alt="" width="26" height="26"><span class="site-nav-brand">なぜ人類</span>' : label;
    return `  <a href="${href}"${brand}${current}>${content}</a>`;
  });
  const shelf = `  <details class="site-nav-books" name="site-navigation"><summary><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 5v15M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1Z"/></svg><span>絵本</span></summary><div class="site-nav-books-panel"><a href="/books.html"${path==="/books.html"?' aria-current="page"':''}>無料絵本</a><a href="${purchasedBooksURL}">購入した絵本</a></div></details>`;
  const menu = `  <details class="site-nav-menu" name="site-navigation"><summary aria-label="メニュー"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg><span>メニュー</span></summary><div class="site-nav-menu-panel"><a href="/element-dojo.html">元素の暗記道場</a><a href="/?view=map">歴史マップ</a><a href="/nande.html">こどものなぜ</a><a href="/people.html">人物図鑑</a><a href="/stories/">記事一覧</a></div></details>`;
  const account = `  <a class="site-nav-account" href="/login.html" aria-label="ログイン"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></svg><span class="site-nav-account-label">ログイン</span></a>`;
  return `<nav class="site-nav" aria-label="サイト内リンク">
${[entries[0],shelf,account,entries[1],menu,...entries.slice(2)].join("\n")}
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
  const accountLoader = /[ \t]*<script type="module" src="\/assets\/js\/nz-account\.js\?v=[^"]+"><\/script>\n?/g;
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
  }).replace(primary, "").replace(stylesheet, "").replace(accountLoader, "")
    .replace(/\s*<\/head>/i, `\n${headerStylesheet}\n${accountScript}\n</head>`)
    .replace(bodyStart, opening => `${opening}\n${siteHeader(path)}`)
    .replace(/(<\/nav>)(?=<main\b)/, "$1\n");

  return hasCRLF ? next.replaceAll("\n", "\r\n") : next;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const checking = process.argv.includes("--check");
  const css = readFileSync(join(root, "assets/css/site-header.css"), "utf8");
  const skipHidden = css.match(/body\s*>\s*a\.skip\s*\{([^}]+)\}/)?.[1] || "";
  const skipFocus = css.match(/body\s*>\s*a\.skip:focus\s*\{([^}]+)\}/)?.[1] || "";
  if (!/position:\s*fixed/.test(skipHidden) || !/width:\s*1px/.test(skipHidden) ||
      !/height:\s*1px/.test(skipHidden) || !/clip-path:\s*inset\(50%\)/.test(skipHidden) ||
      !/clip-path:\s*none/.test(skipFocus) || !/width:\s*auto/.test(skipFocus)) {
    throw new Error("Skip links must be visually hidden until keyboard focus.");
  }
  let count = 0;
  for (const file of pagesIn(root)) {
    const path = "/" + relative(root, file).replaceAll("\\", "/").replace(/(^|\/)index\.html$/, "$1");
    const original = readFileSync(file, "utf8");
    if (/<a class="skip"/.test(original) &&
        (!/<a class="skip" href="#main">/.test(original) || !/\bid="main"/.test(original))) {
      throw new Error("Invalid skip-link target in " + path);
    }
    const next = syncHeader(original, path);
    if (next !== original) {
      if (checking) throw new Error(`Shared header is missing, duplicated, or out of date in ${path}`);
      writeFileSync(file, next);
    }
    count++;
  }
  console.log(`${checking ? "Checked" : "Synced"} shared header on ${count} public pages.`);
}
