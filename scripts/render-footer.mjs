import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const footerStylesheet = '<link rel="stylesheet" href="/assets/css/site-footer.css?v=1">';
export const siteFooter = `<footer class="history-network">
  <div class="hn-brand"><img src="/assets/images/brand/nazejinrui-avatar.jpg" width="42" height="42" alt=""><div class="hn-brand-name"><strong>なぜ人類</strong><small>人類の歴史マップ</small></div><p class="hn-tagline">昔と今をつなぐ、小さな歴史図鑑。</p></div>
  <nav id="sister-site" aria-labelledby="sister-site-title">
    <h2 id="sister-site-title">姉妹サイト</h2>
    <div class="hn-links">
      <a class="hn-card" href="https://nazesoccer.github.io/"><span><strong>なぜサッカー</strong><small>名勝負の「なぜ？」を、動く戦術図で。</small></span><span class="hn-arrow" aria-hidden="true">↗</span></a>
      <a class="hn-card" href="https://free.itzukan.com/materials/"><span><strong>IT図鑑</strong><small>ITのしくみを、図解と無料教材で。</small></span><span class="hn-arrow" aria-hidden="true">↗</span></a>
    </div>
  </nav>
</footer>`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = new URL("../", import.meta.url);
  const checking = process.argv.includes("--check");
  const css = /<link rel="stylesheet" href="\/assets\/css\/site-footer\.css\?v=[^"]+">/g;
  const commonFooter = /<footer class="(?:history-network|history-footer)">[\s\S]*?<\/footer>/;
  const pages = readdirSync(root).filter(name => name.endsWith(".html") && !/^google[a-f0-9]+\.html$/.test(name));
  for (const page of pages) {
    const file = new URL(page, root);
    const original = readFileSync(file, "utf8");
    if (!commonFooter.test(original)) throw new Error(`Missing common footer in ${page}`);
    const settings = original.match(commonFooter)[0].match(/<details data-ga4-settings\b[\s\S]*?<\/details>/)?.[0];
    const footer = settings ? siteFooter.replace("</footer>", settings + "\n</footer>") : siteFooter;
    const stylesheet = settings ? footerStylesheet.replace("?v=1", "?v=20261215-settings") : footerStylesheet;
    const withStylesheet = original.match(css)
      ? original.replace(css, stylesheet)
      : original.replace(/\s*<\/head>/, "\n" + stylesheet + "\n</head>");
    const next = withStylesheet.replace(commonFooter, footer);
    if (checking && original !== next) throw new Error(`Footer is out of date in ${page}`);
    if (!checking && original !== next) writeFileSync(file, next);
  }
  console.log(`${checking ? "Checked" : "Synced"} shared footer on ${pages.length} root pages.`);
}
