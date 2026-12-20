import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { headerStylesheet, siteHeader } from "./render-header.mjs";
import { guideFold, guideLink } from "./render-guide.mjs";
import { footerStylesheet, siteFooter } from "./render-footer.mjs";

const site = "https://nazejinrui.github.io";
const root = new URL("../", import.meta.url);
const data = JSON.parse(readFileSync(new URL("data/data.json", root), "utf8"));
const genericVideoLabel = /^(?:(?:なぜ人類の)?公式ショート|関連動画|動画|YouTube|Instagram)(?:で見る)?[！!。]?$/iu;
for (const story of data.nodes) {
  for (const video of story.videos ?? []) {
    const title = video.label?.trim();
    if (!title || genericVideoLabel.test(title)) {
      throw new Error(`Story ${story.id}: video label must name the video or describe its subject (received ${JSON.stringify(video.label)})`);
    }
  }
}
const categories = data.categories.filter(({ id }) => id !== "evolution" && id !== "homes");
const visibleCategories = new Map(categories.map(({ id, label }) => [id, label]));
const published = data.nodes.filter(story => story.categories.some(id => visibleCategories.has(id)));
const stories = new Map(published.map(story => [story.id, story]));
const readingRoutes = data.featured.filter(entry => entry.showRoute && stories.has(entry.route?.[0]));
const checking = process.argv.includes("--check");
const escape = value => String(value).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));
const slugOf = story => story.page ?? `story-${story.id}`;
const pageURL = story => `/stories/${slugOf(story)}/`;
const card = options => guideLink({ ...options, assetRoot: "/" });
const mapURL = story => `/#story-${story.id}`;

function pageDescription(summary) {
  const sentences = summary.trim().match(/[^。！？]+[。！？]?/gu).map(part => part.trim()).filter(Boolean);
  if (sentences.length > 1 && sentences[0].endsWith("？")) sentences.shift();
  let description = "";
  for (const sentence of sentences) {
    if (description.length + sentence.length > 140) break;
    description += sentence;
  }
  return description || sentences[0].slice(0, 139) + "…";
}

// Editorial presentation is opt-in; the story data remains the source for its summary and links.
const rotationComparison = `
<p class="question06">なんで片方だけ歩けるの？</p>
        <div class="compare06"><figure><span class="scene06 scene06--float"><img loading="eager" width="1500" height="500" src="/assets/images/stories/space-room-comparison.webp" alt="回転していない宇宙船の室内で人が浮く模式図"></span><figcaption>回していない部屋 · 浮く（想像図）</figcaption></figure><figure><span class="scene06 scene06--walk"><img loading="eager" width="1500" height="500" src="/assets/images/stories/space-room-comparison.webp" alt="仮想の回転室で人が外側の床に立ち中心向きの力を受ける図"></span><figcaption>回転する部屋 · 歩く（想像図）</figcaption></figure></div>
        <p class="answer06">回転する部屋では外周の床が足を中心向きに押すので、重さのように感じます。重力そのものを作るわけではありません。</p>
        <img class="physics06" src="/assets/images/stories/rotation-room.svg" alt="回転する部屋の外側の床が、足を回転の中心向きに押す模式図">
        <a href="/stories/story-379/">関連する宇宙の話へ →</a>`.trimStart();

function render(story) {
  const { title, summary, diagram, era, place } = story;
  const comparison = story.id === 378 ? rotationComparison : "";
  const name = `${title} | なぜ人類`;
  const canonical = site + pageURL(story);
  const categoryLinks = story.categories.filter(id => visibleCategories.has(id)).map(id =>
    `<a href="/stories/#${escape(id)}">${escape(visibleCategories.get(id))}</a>`);
  const routes = readingRoutes.filter(entry => entry.route.includes(story.id))
    .map(entry => {
      const routeStories = entry.route.map(id => stories.get(id)).filter(Boolean);
      const title = step => escape(step.title.split("：")[0]);
      const steps = routeStories.map(step => {
        return step.id === story.id
          ? `<li aria-current="step"><strong>${title(step)}（この記事）</strong></li>`
          : `<li><a href="${pageURL(step)}">${title(step)}</a></li>`;
      });
      const list = `<ol>
          ${steps.join("\n          ")}
        </ol>`;
      const index = routeStories.findIndex(step => step.id === story.id);
      const neighbors = [
        ["前の話", routeStories[index - 1]],
        ["次の話", routeStories[index + 1]],
      ].filter(([, step]) => step);
      return `<nav class="person-section person-related" aria-labelledby="story-route-${entry.id}">
        <h2 id="story-route-${entry.id}">${escape(entry.label)}</h2>
        ${routeStories.length > 12 ? `<ul>
          ${neighbors.map(([label, step]) => `<li><a href="${pageURL(step)}">${label}：${title(step)}</a></li>`).join("\n          ")}
        </ul>
        <details><summary>年代順の全${routeStories.length}話</summary>
          ${list}
        </details>` : list}
      </nav>`;
    });
  const related = data.edges
    .filter(edge => edge.sourceId === story.id || edge.targetId === story.id)
    .map(edge => ({ edge, other: stories.get(edge.sourceId === story.id ? edge.targetId : edge.sourceId) }))
    .filter(({ other }) => other)
    .sort((a, b) => a.other.sortYear - b.other.sortYear || a.other.id - b.other.id);
  const relatedGroups = [
    { label: "この話より前", links: [] },
    { label: "同じ年ごろ", links: [] },
    { label: "この話より後", links: [] }
  ];
  for (const { edge, other } of related) {
    const group = relatedGroups[1 + Math.sign(other.sortYear - story.sortYear)];
    group.links.push(card({
      kind: "book", href: pageURL(other), title: other.title,
      description: [other.era, edge.label].filter(Boolean).join(" ・ ")
    }));
  }
  const relatedSections = relatedGroups.filter(({ links }) => links.length).map(({ label, links }) => `<section>
          <h3>${label}</h3>
          <div class="guide-grid">${links.join("\n          ")}</div>
        </section>`).join("\n        ");
  const people = (data.peopleByStory[story.id] ?? []).map(slug => {
    const person = data.peopleCards[slug];
    return card({ kind: "person", href: `/person-${slug}.html`, title: person.n, description: person.date });
  });
  const videos = (story.videos ?? []).flatMap(video => {
    const links = [];
    if (/^[A-Za-z0-9_-]{11}$/.test(video.youtubeId ?? "")) {
      links.push(card({ kind: "video", href: "https://www.youtube.com/shorts/" + video.youtubeId,
        title: video.label, description: "YouTubeで見る", external: true }));
    }
    if (/^https:\/\/www\.instagram\.com\/reel\/[A-Za-z0-9_-]+\/$/.test(video.instagramUrl ?? "")) {
      links.push(card({ kind: "instagram", href: video.instagramUrl,
        title: video.label, description: "Instagramで見る", external: true }));
    }
    return links;
  });
  const sources = story.sources?.length ? guideFold({ kind: "source", assetRoot: "/", title: "出典を見る", bodyHTML:
    `<ul>${story.sources.map(source => `<li><a href="${escape(source.url)}">${escape(source.label)}</a></li>`).join("")}</ul>`
  }) : "";
  const figure = diagram ? `<figure class="story-picture">
        <h2>${escape(diagram.title)}</h2>
        <img class="story-diagram" src="/${escape(diagram.src)}" alt="${escape(diagram.alt)}">
        <figcaption>${escape(diagram.caption)}${diagram.note ? `（${escape(diagram.note)}）` : ""}</figcaption>${diagram.answer ? `
        <details class="picture-answer"><summary>こたえを みる</summary><p>${escape(diagram.answer)}</p></details>` : ""}
      </figure>` : "";
  return documentHTML(name, pageDescription(summary), canonical, `<article>
    <header class="person-hero story-hero">
      <h1>${escape(title)}</h1>
      <p>${escape([era, place].filter(Boolean).join(" ・ "))}</p>
      ${comparison ? "" : `<p>${escape(summary)}</p>`}
    </header>
    <div class="person-sections">${comparison ? `${comparison}\n      <p>${escape(summary)}</p>` : ""}
      <nav class="person-nav" aria-label="この記事のカテゴリ">${categoryLinks.join("")}</nav>
      ${figure}${routes.length ? "\n      " + routes.join("\n      ") : ""}
      <nav class="guide-grid" aria-label="地図と動画">
        ${[card({ kind: "map", href: mapURL(story), title: "歴史マップでこの話を開く" }), ...videos].join("\n        ")}
      </nav>
      ${people.length ? `<nav class="guide-grid" aria-label="登場人物">\n        ${people.join("\n        ")}\n      </nav>` : ""}
      ${related.length ? `<nav class="person-section" aria-labelledby="related-stories">
        <h2 id="related-stories">なぜつながる？</h2>
        ${relatedSections}
      </nav>` : ""}
      ${sources}${story.id === 98 ? "\n      " + card({
        kind: "try",
        title: "リンクを押すと、ブラウザーはサーバーのどの入口に行く？",
        description: "IT図鑑の無料図解で見る",
        href: "https://free.itzukan.com/materials/network/port-number/?utm_source=nazejinrui&utm_medium=referral&utm_campaign=history_to_it&utm_content=story_98",
        external: true,
      }) : ""}
    </div>
  </article>`, { comparison: Boolean(comparison) });
}

function documentHTML(name, description, canonical, body, { comparison = false } = {}) {
  return `<!doctype html>
<!-- Generated by scripts/render-stories.mjs from data/data.json. -->
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(name)}</title>
<meta name="description" content="${escape(description)}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="${canonical === site + "/stories/" ? "website" : "article"}">
<meta property="og:site_name" content="なぜ人類">
<meta property="og:locale" content="ja_JP">
<meta property="og:title" content="${escape(name)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site}/assets/images/brand/nazejinrui-avatar.jpg">
<meta property="og:image:alt" content="なぜ人類のアイコン">
<link rel="icon" href="/assets/images/brand/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/css/map.css?v=4.28-sticky-nav">
<link rel="stylesheet" href="/assets/css/guide-ui.css?v=1">
${footerStylesheet}
${comparison ? '<link rel="stylesheet" href="/assets/css/preview-06.css">\n' : ""}${headerStylesheet}
</head>
<body>
${siteHeader(new URL(canonical).pathname)}
<main class="person-page">
  ${body}
  ${siteFooter}
</main>
</body>
</html>
`.replace(/^[ \t]+$/gm, "");
}

function renderDirectory() {
  const ordered = [...published].sort((a, b) => a.sortYear - b.sortYear || a.id - b.id);
  const sections = categories.map(({ id, label }) => {
    const entries = ordered.filter(story => story.categories.includes(id));
    return { id, label, entries };
  }).filter(({ entries }) => entries.length);
  const routeLinks = readingRoutes.map(entry => card({
    kind: "book", href: pageURL(stories.get(entry.route[0])), title: entry.label,
    description: `${entry.route.filter(id => stories.has(id)).length}話`
  }));
  return documentHTML("カテゴリ別の記事一覧 | なぜ人類", "人類の歴史マップの記事をカテゴリ別に年代順で読めます。", site + "/stories/", `
  <header class="person-hero"><h1>カテゴリ別の記事一覧</h1><p>${published.length}話</p></header>
  <nav class="person-section" aria-labelledby="reading-routes">
    <h2 id="reading-routes">テーマを順に読む</h2>
    <div class="guide-grid">
      ${routeLinks.join("\n      ")}
    </div>
  </nav>
  <div id="article-search" hidden>
    <div class="search-toolbar" role="search" aria-label="記事一覧を検索">
      <label for="article-query">記事を探す</label>
      <input id="article-query" type="search" maxlength="100" placeholder="話の題名・場所・人物">
      <button id="article-japan-only" type="button" class="pill" aria-pressed="false">日本の話だけ</button>
      <span id="article-count" role="status"></span>
    </div>
  </div>
  <nav class="person-nav person-sections" aria-label="カテゴリ">
    <a href="/science-survival/">理系サバイバル</a>
    ${sections.map(({ id, label }) => `<a href="#${id}">${escape(label)}</a>`).join("\n    ")}
  </nav>
  ${sections.map(({ id, label, entries }) => `<section id="${id}" class="person-sections">
    <h2>${escape(label)}（<span data-category-count>${entries.length}</span>話）</h2>
    <ul class="guide-list">
      ${entries.map(story => {
        const names = (data.peopleByStory[story.id] ?? []).map(slug => data.peopleCards[slug].n).join(" ");
        return `<li${story.region === "japan" ? ' data-region="japan"' : ""}${names ? ` data-people="${escape(names)}"` : ""}${story.previousTitle ? ` data-previous-title="${escape(story.previousTitle)}"` : ""}>${card({
          kind: "book", href: pageURL(story), title: story.title,
          description: [story.era, story.place].filter(Boolean).join(" ・ ")
        })}</li>`;
      }).join("\n      ")}
    </ul>
  </section>`).join("\n  ")}
  <script src="/assets/js/story-directory.js?v=6" defer></script>`);
}

function output(file, content) {
  if (checking) {
    if (!existsSync(file) || readFileSync(file, "utf8").replaceAll("\r\n", "\n") !== content) {
      throw new Error(`Generated content is out of date: ${file.pathname}`);
    }
    return;
  }
  mkdirSync(new URL("./", file), { recursive: true });
  writeFileSync(file, content);
}

const slugs = new Set();
for (const story of published) {
  const slug = slugOf(story);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slugs.has(slug)) {
    throw new Error(`Invalid or duplicate story page: ${slug}`);
  }
  slugs.add(slug);
  output(new URL(`stories/${slug}/index.html`, root), render(story));
}
output(new URL("stories/index.html", root), renderDirectory());

const sitemapFile = new URL("sitemap.xml", root);
const sitemap = readFileSync(sitemapFile, "utf8").replaceAll("\r\n", "\n");
const start = "  <!-- Generated story pages -->";
const end = "  <!-- End generated story pages -->";
const section = [start, `  <url><loc>${site}/stories/</loc></url>`, ...published.map(story => `  <url><loc>${site + pageURL(story)}</loc></url>`), end].join("\n");
const startAt = sitemap.indexOf(start);
const endAt = sitemap.indexOf(end);
if ((startAt < 0) !== (endAt < 0) || (startAt >= 0 && endAt < startAt)) {
  throw new Error("Invalid generated story markers in sitemap.xml");
}
output(sitemapFile, startAt < 0 ? sitemap.replace("</urlset>", section + "\n</urlset>") :
  sitemap.slice(0, startAt) + section + sitemap.slice(endAt + end.length));
console.log(`${checking ? "Checked" : "Rendered"} ${published.length} story pages and the sitemap.`);
