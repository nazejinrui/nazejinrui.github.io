import { writeFileSync, mkdirSync } from "node:fs";
import { topics, illustration } from "./scenes.mjs";
import { headerStylesheet, siteHeader } from "../scripts/render-header.mjs";
import { footerStylesheet, siteFooter } from "../scripts/render-footer.mjs";

const site = "https://nazejinrui.github.io/physics/";
const notes = {
  "sound-amplitude": "波の振幅と聞こえ方を比べるための模式図です。聞き取れる目安は、人、音の高さや周りの音によって変わります。この音声は聴力検査には使えません。",
  "x-ray": "この図は、一般的なX線画像の仕組みを示しています。点の数は説明用で、実際の測定値ではありません。X線は放射線の一種です。",
  "gps-time": "図では時計の針の差を誇張しています。1マイクロ秒は100万分の1秒です。GPSでは時刻の補正と、複数の衛星からの信号を使って位置を求めます。"
};

function html(path, title, css, body, script = "") {
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | なぜ人類</title>
<link rel="canonical" href="${site + path}">
<link rel="icon" href="/assets/images/brand/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="${css}style.css">
${script}${footerStylesheet}
${headerStylesheet}
</head>
<body>
${siteHeader("/physics/" + path)}
<main class="physics-page">
${body}
${siteFooter}
</main>
</body>
</html>
`.replace(/^[ \t]+$/gm, "");
}

for (const [key, topic] of Object.entries(topics)) {
  mkdirSync(new URL(`${key}/`,import.meta.url), {recursive: true});
  const demo = key === "sound-amplitude" ? `<section class="sound-demo physics-player">
  <h2>同じ録音を聞き比べる</h2>
  <div class="physics-controls">
    <button data-listen="normal" type="button">ふつうの音量</button>
    <button data-listen="quiet" type="button">小さい音量</button>
    <button data-stop type="button">音を止める</button>
    <label><input type="checkbox" data-noise> 周りがざわざわ</label>
  </div>
  <p class="sound-status" role="status">ボタンを押すと音が出ます。</p>
</section>` : "";
  const body = `<p><a href="../">← くらしの科学</a></p>
<article>
  <p class="physics-topic">${topic.label}</p>
  <h1>${topic.title}</h1>
  <section class="physics-player" data-topic="${key}" aria-label="図で見る">
    <div class="physics-drawing">${illustration(key,0,.83)}</div>
    <p class="physics-caption" aria-live="polite">${topic.lines[0][0]}</p>
    <div class="physics-controls" hidden>
      <button type="button" data-play>再生</button>
      <button type="button" data-restart>最初に戻る</button>
      <button type="button" data-next>次の場面</button>
      <label><input type="checkbox" data-motion> 動きを減らす</label>
    </div>
  </section>
  ${demo}
  <details class="physics-reading" open>
    <summary>文章で読む</summary>
    <p>${topic.lines.slice(1).map(([,line])=>line).join("")}</p>
    <p>${notes[key]}</p>
  </details>
  <details class="physics-reading">
    <summary>出典を見る</summary>
    <ul>${topic.sources.map(([title,url])=>`<li><a href="${url}">${title}</a></li>`).join("")}</ul>
  </details>
</article>
<p><a href="/">人類の歴史マップへ →</a></p>`;
  writeFileSync(new URL(`${key}/index.html`,import.meta.url),html(key+"/",topic.title,"../",body,'<script type="module" src="../player.mjs"></script>\n' + (demo ? '<script type="module" src="../sound-demo.mjs"></script>\n' : '')));
}
writeFileSync(new URL("index.html",import.meta.url),html("","くらしの科学","",`<h1>くらしの科学</h1>
<ul class="physics-list">
${Object.entries(topics).map(([key,t])=>`<li><a href="${key}/"><span>${t.label}</span><strong>${t.title}</strong></a></li>`).join("\n")}
</ul>
<p><a href="/">人類の歴史マップへ →</a></p>`));
