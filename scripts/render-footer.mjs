import { pagesIn } from "./render-header.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const footerStylesheet = '<link rel="stylesheet" href="/assets/css/site-footer.css?v=20261219-consent">' + '<link rel="stylesheet" href="/assets/css/analytics-choice.css?v=1">';
export const siteFooter = `<footer class="history-network">
  <div class="hn-brand"><img src="/assets/images/brand/nazejinrui-avatar.jpg" width="42" height="42" alt=""><div class="hn-brand-name"><strong>なぜ人類</strong><small>人類の歴史マップ</small></div><p class="hn-tagline">昔と今をつなぐ、小さな歴史図鑑。</p></div>
  <nav id="sister-site" aria-labelledby="sister-site-title">
    <h2 id="sister-site-title">姉妹サイト</h2>
    <div class="hn-links">
      <a class="hn-card" href="https://nazesoccer.github.io/"><span><strong>なぜサッカー</strong><small>名勝負の「なぜ？」を、動く戦術図で。</small></span><span class="hn-arrow" aria-hidden="true">↗</span></a>
      <a class="hn-card" href="https://free.itzukan.com/materials/"><span><strong>IT図鑑</strong><small>ITのしくみを、図解と無料教材で。</small></span><span class="hn-arrow" aria-hidden="true">↗</span></a>
    </div>
  </nav>
  <a class="hn-settings-link" href="/privacy.html">プライバシーポリシー</a>
  <script src="/assets/js/nz-analytics-preferences.js?v=1" defer></script>
  <script src="/assets/js/nz-cloudflare-analytics.js?v=3" defer></script>
</footer>`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const checking = process.argv.includes("--check");
  const css = /<link rel="stylesheet" href="\/assets\/css\/site-footer\.css\?v=[^"]+">(?:<link rel="stylesheet" href="\/assets\/css\/analytics-choice\.css\?v=[^"]+">)?/g;
  const commonFooter = /<footer class="(?:history-network|history-footer)">[\s\S]*?<\/footer>/g;
  let count = 0;
  for (const file of pagesIn(root)) {
    const footer = basename(file) === "privacy.html" ? siteFooter.replace(/\n  <script src="\/assets\/js\/nz-cloudflare-analytics\.js[^\n]+/, "") : siteFooter;
    const original = readFileSync(file, "utf8");
    const newline = original.includes("\r\n") ? "\r\n" : "\n";
    const html = original.replaceAll("\r\n", "\n");
    const withStylesheet = html.match(css)
      ? html.replace(css, (_, offset) => offset === html.search(css) ? footerStylesheet : "")
      : html.replace(/\s*<\/head>/, "\n" + footerStylesheet + "\n</head>");
    const withFooter = withStylesheet.match(commonFooter)
      ? withStylesheet.replace(commonFooter, (_, offset) => offset === withStylesheet.search(commonFooter) ? footer : "")
      : withStylesheet.replace("</body>", footer + "\n</body>");
    const next = newline === "\n" ? withFooter : withFooter.replaceAll("\n", newline);
    if (checking && original !== next) throw new Error(`Shared footer is missing, duplicated, or out of date in ${file}`);
    if (!checking && original !== next) writeFileSync(file, next);
    count++;
  }
  console.log(`${checking ? "Checked" : "Synced"} shared footer on ${count} public pages.`);
}
