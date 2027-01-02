import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {siteHeader,headerStylesheet,purchasedBooksURL} from './render-header.mjs';
import {siteFooter,footerStylesheet} from './render-footer.mjs';
const root=new URL('../',import.meta.url);
const books=JSON.parse(readFileSync(new URL('data/books.json',root),'utf8'));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const head=(path,title,desc,styles,script='')=>`<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}｜なぜ人類</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="https://nazejinrui.github.io${path}">
<link rel="icon" href="/assets/images/brand/mark.svg" type="image/svg+xml">
<script src="/assets/js/nz-ga4.js?v=20261219-consent" data-measurement-id="G-MH6P6HSPR2" defer></script>
${footerStylesheet}
${styles}
${script}
${headerStylesheet}
</head>
<body>
${siteHeader(path)}
`;
const end='\n'+siteFooter+'\n</body>\n</html>\n';
const write=(path,html)=>writeFileSync(new URL(path.slice(1),root),html);
for(const book of books.filter(x=>x.reader==='pdf'&&x.access==='free')){
const path='/book-'+book.id+'.html';
const countCover=book.numberedCover!==false;
const pages=book.pages.map((p,i)=>`<section class="ns-page" id="${countCover?'p'+(i+1):i===0?'top':'p'+i}" aria-label="${i===0?'表紙':(countCover?i+1:i)+'ページ'}">${p.anchor?`<span id="${esc(p.anchor)}" hidden></span>`:''}<img src="/assets/images/books/${book.id}/${p.file}" alt="${esc(p.alt)}" width="${p.width}" height="${p.height}" ${i===0?'fetchpriority="high"':'loading="lazy"'}></section>`).join('\n');
const sources=book.sources?.length?`<details><summary>参考資料</summary><ul>${book.sources.map(s=>`<li><a href="${esc(s)}">${esc(new URL(s).hostname)}</a></li>`).join('')}</ul></details>`:'';
write(path,head(path,book.title+'｜無料絵本',book.description,'<link rel="stylesheet" href="/assets/css/book-reader.css?v=2">\n<link rel="stylesheet" href="/assets/css/pdf-book.css?v=1">','<script src="/assets/js/book-reader.js?v=2" defer></script>')+`<main class="book pdf-book" id="main">
<p class="ns-crumb"><a href="/books.html">絵本一覧</a>${book.personSlug?` · <a href="/person-${book.personSlug}.html">人物図鑑</a>`:''}${book.id==='myth-persephone'?` · <a href="/myth-persephone.html">ペルセポネの人物図鑑</a> · <a href="/mythology.html#stories">神話の関係図</a>`:''}${book.id==='myth-icarus'?' ・ <a href="/mythology.html#books">ギリシャ神話の図鑑</a>':book.id==='myth-orpheus'?' ・ <a href="/myth-hades.html">ハデス</a> ・ <a href="/myth-persephone.html">ペルセポネ</a> ・ <a href="/mythology.html#books">ギリシャ神話の図鑑</a>':''}</p>
<span class="ns-tag">全編無料・全${book.nPages}ページ</span><h1>${esc(book.title)}</h1><p class="ns-intro">${esc(book.description)}</p>
${['myth-icarus','myth-orpheus','relativity-gps','newton-laws'].includes(book.id)?`<details class="ns-contents"><summary>目次</summary><ol>${book.pages.map((p,i)=>`<li><a href="#p${i+1}">${esc(p.alt.split('。')[0])}</a></li>`).join('')}</ol></details>`:''}
<div class="book-reader-ui" role="group" aria-label="ページをめくる" hidden><button type="button" id="reader-prev" aria-controls="book-rail">← まえ</button><div class="book-reader-status"><span id="reader-status" aria-live="polite"></span><small>左右にスワイプ・← → キー</small></div><button type="button" id="reader-next" aria-controls="book-rail">読む →</button></div>
<div class="book-rail" id="book-rail" role="region" aria-label="絵本のページ" tabindex="0" data-count-cover="${countCover}" data-last-label="${book.afterwordPage?'おわりに':'おしまい'}">
${pages}
<section class="ns-end${book.afterwordPage?' ns-page':''}" id="afterword">${book.afterwordPage?`<img src="/assets/images/books/${book.id}/${book.afterwordPage.file}" alt="${esc(book.afterwordPage.alt)}" width="${book.afterwordPage.width}" height="${book.afterwordPage.height}" loading="lazy">`:'<h2>おしまい</h2>'}${['narmer','galileo','faraday'].includes(book.id)&&book.afterwordLink?(book.afterwordLinks??(book.afterwordLink?[book.afterwordLink]:[])).map(link=>`<a class="book-next-link" href="${esc(link.href)}">${esc(link.label)}</a>`).join('')+`<p><a href="/books.html">ほかの絵本を探す</a></p>`:`<a class="book-next-link" href="/books.html">ほかの絵本を探す</a>${(book.afterwordLinks??(book.afterwordLink?[book.afterwordLink]:[])).map(link=>`<a class="book-next-link" href="${esc(link.href)}">${esc(link.label)}</a>`).join('')}`}${book.afterwordText?`<p>${esc(book.afterwordText)}</p>`:''}${sources}${book.readerFeedback?`<p><a href="${esc(book.readerFeedback)}">感想を送る</a></p>`:''}</section>
</div>
${book.id==='myth-persephone'&&existsSync(new URL('book-persephone-seasons.html',root))?"<section class=\"related-books\" aria-labelledby=\"science-bonus\"><h2 id=\"science-bonus\">神話から科学へ</h2><div class=\"related-books-grid\"><a class=\"related-books-book\" href=\"/book-persephone-seasons.html\"><img src=\"/assets/images/books/persephone-seasons-sample/page-1.webp\" width=\"96\" height=\"72\" loading=\"lazy\" alt=\"\"><span><small>科学補足編・税込100円</small><strong>四季はなぜ生まれる？</strong><span>地球の季節を図解と実験で確かめよう</span></span><span class=\"related-books-arrow\" aria-hidden=\"true\">→</span></a></div></section>":''}
<!-- related-books:start --><!-- related-books:end -->
</main>`+end);
}
const card=b=>`<a class="books-card" href="/book-${b.id}.html"><span class="books-cover"><img src="/assets/images/${esc(b.image)}" alt="" loading="lazy"></span><span class="books-copy"><span class="books-badge${b.access==='paid'?' is-paid':''}">${b.access==='paid'?'無料見本・税込'+b.price+'円':'全編無料'}</span><strong>${esc(b.title)}</strong><p>${esc(b.description)}</p></span></a>`;
const section=(category,id,title)=>`<section id="${id}" class="books-section"><h2>${title}</h2>${category==='mythology'?"<p class=\"intro\"><a href=\"/mythology.html\">ギリシャ神話の人物図鑑・神々の関係図を見る</a></p>":''}<div class="books-grid">${books.filter(b=>b.category===category).map(card).join('\n')}${category==='mythology'&&!books.some(b=>b.id==='persephone-seasons')&&existsSync(new URL('book-persephone-seasons.html',root))?"<a class=\"books-card\" href=\"/book-persephone-seasons.html\"><span class=\"books-cover\"><img src=\"/assets/images/books/persephone-seasons-sample/page-1.webp\" alt=\"\" loading=\"lazy\"></span><span class=\"books-copy\"><span class=\"books-badge\">科学補足編・税込100円</span><strong>四季はなぜ生まれる？</strong><p>地軸の傾き、太陽の光、昼の長さを図解。家でできる実験とクイズ付き全12ページ。無料見本あり。</p></span></a>":''}</div></section>`;
write('/books.html',head('/books.html','絵本一覧','科学のなぜ？、発見をした人たちの物語、ギリシャ神話。無料絵本と購入できる絵本を探そう。','<link rel="stylesheet" href="/assets/css/book-catalogue.css?v=1">')+`<main class="books-catalogue"><header class="books-hero"><span class="books-kicker">なぜ人類の絵本</span><h1>絵本を読む</h1><p class="intro">ふしぎな現象や、発見をした人たちの物語、ギリシャ神話を、イラストと一緒に楽しもう。</p><nav class="books-controls" aria-label="絵本の種類"><a href="#people-books">人物の絵本</a><a href="#science-books">科学の絵本</a><a href="#mythology-books">ギリシャ神話</a><a href="#science-labs">科学実験室</a><a class="books-library" href="${purchasedBooksURL}">購入した絵本</a></nav></header>
${section('person','people-books','人物の絵本')}
${section('science','science-books','科学の絵本')}
<section id="science-labs" class="books-section"><h2>科学実験室</h2><p class="intro">条件を変えて、自分で実験してみよう。</p><div class="books-grid"><a class="books-card" href="/book-faraday-experiment.html"><span class="books-cover"><img src="/assets/images/books/faraday/cover.webp" alt="" loading="lazy"></span><span class="books-copy"><span class="books-badge is-paid">スマホ実験＋実物ガイド・税込300円</span><strong>ファラデーの実験室</strong><p>磁石を動かして電磁誘導を体験。商品名と選び方付きの家庭実験ガイド8ページ。</p></span></a></div></section>
${books.some(b=>b.category==='mythology')?section('mythology','mythology-books','ギリシャ神話の絵本'):'<section id="mythology-books" class="books-section" aria-labelledby="mythology-books-title"><h2 id="mythology-books-title">ギリシャ神話の絵本</h2><p class="intro">木星の4つの月（イオ、エウロパ、ガニメデ、カリスト）の名前にまつわる神話の絵本を準備しています。</p></section>'}
</main>`+end);
