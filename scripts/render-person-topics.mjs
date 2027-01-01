import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { guideLink, guideFold } from "./render-guide.mjs";
const root = new URL("../", import.meta.url);
const data = JSON.parse(readFileSync(new URL("data/data.json", root), "utf8"));
const profiles = JSON.parse(readFileSync(new URL("data/person-profiles.json", root), "utf8"));
const books = JSON.parse(readFileSync(new URL("data/books.json", root), "utf8"));
const byId = new Map(data.nodes.map(n => [n.id,n]));
const checking = process.argv.includes("--check");
const esc = v => String(v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clean = s => String(s).replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").replace(/\s+/g,"");
const sentences = s => (s.match(/[^。！？]+[。！？]?/gu)||[]).map(x=>x.trim()).filter(Boolean);
const pathFor = n => "/stories/"+(n.page??("story-"+n.id))+"/";
const mapFor = () => "/?view=map";
const hrefs = s => [...s.matchAll(/href=["']([^"']+)["']/g)].map(m=>m[1].replaceAll("&amp;","&"));
const linkKey = href => {
 const m=href.match(/(?:youtube\.com\/(?:shorts\/|watch\?v=)|youtu\.be\/)([A-Za-z0-9_-]{11})/u);
 if(m)return "youtube:"+m[1];return href.replace(/^\.\//,"/").replace(/\/$/,"");
};
const sourceKey=h=>h.replace(/\/$/,"");
const card=(o)=>guideLink({...o,assetRoot:"/"});
const css='<link rel="stylesheet" href="/assets/css/person-unified.css?v=1">';
const begin="<!-- person-unified:begin -->", end="<!-- person-unified:end -->";
const bookCss='<link rel="stylesheet" href="/assets/css/person-books.css?v=1">';
const booksByPerson=new Map();
for(const book of books){
 if(!book.personSlug)continue;
 if(!profiles[book.personSlug])throw Error("Unknown book person "+book.id);
 if(!existsSync(new URL("book-"+book.id+".html",root))||!existsSync(new URL("assets/images/"+book.image,root)))throw Error("Missing book page or cover "+book.id);
 if(!["paid","free"].includes(book.access)||(book.access==="paid"&&!(book.price>0)))throw Error("Invalid access "+book.id);
 const list=booksByPerson.get(book.personSlug)??[];
 list.push(book);booksByPerson.set(book.personSlug,list);
}
const personBookPath=b=>"/book-"+b.id+".html";
const localHref=h=>"/"+String(h).replace(/^\.?\//,"");
function personBooks(slug){
 const list=booksByPerson.get(slug)??[];
 if(!list.length)return "";
 const cards=list.map(b=>{
  const paid=b.access==="paid";
  const badge=paid?"無料見本・税込"+b.price+"円":"全編無料";
  return '<a class="person-book-card" href="'+esc(personBookPath(b))+'"><img class="person-book-cover" src="/assets/images/'+esc(b.image)+'" alt="" width="104" height="142"><span class="person-book-info"><span class="person-book-badge'+(paid?' is-paid':'')+'">'+esc(badge)+'</span><strong>'+esc(b.title)+'</strong><span class="person-book-meta">全'+esc(b.nPages)+'ページ</span><span class="person-book-action">'+(paid?'無料見本を読む':'無料で読む')+' <span aria-hidden="true">→</span></span></span></a>';
 });
 return '<section class="person-books" aria-labelledby="person-books-title"><h2 id="person-books-title">関連する絵本</h2><div class="person-books-grid">'+cards.join("\n")+'</div></section>';
}
function fig(n,existing){
 const d=n.diagram;
 if(!d||existing.includes(d.src))return "";
 return '<figure class="story-picture"><h3>'+esc(d.title)+'</h3><img class="story-diagram" src="/'+esc(d.src)+'" alt="'+esc(d.alt)+'"><figcaption>'+esc(d.caption)+(d.note?'（'+esc(d.note)+'）':'')+'</figcaption>'+(d.answer?'<details class="picture-answer"><summary>こたえを みる</summary><p>'+esc(d.answer)+'</p></details>':'')+'</figure>';
}
function videoCards(n){
 return (n.videos??[]).flatMap(v=>[
  ...(/^[A-Za-z0-9_-]{11}$/.test(v.youtubeId??"")?[{kind:"video",href:"https://www.youtube.com/shorts/"+v.youtubeId,title:v.label,description:"YouTubeで見る",external:true}]:[]),
  ...(v.instagramUrl?[{kind:"instagram",href:v.instagramUrl,title:v.label,description:"Instagramで見る",external:true}]:[])
 ]);
}
function render(profile,slug){
 const ids=profile.topics.map(t=>t.id);
 if(new Set(ids).size!==ids.length)throw Error("Duplicate topic ID "+slug);
 for(const id of ids)if(!byId.has(id))throw Error("Unknown story "+slug+" "+id);
 const legacy = new Map(profile.extraVideos.map(v=>[linkKey(v.href),v]));
 const usedLinks=new Set();
 const ownBookPaths=new Set((booksByPerson.get(slug)??[]).map(personBookPath));
 const beforeHTML=slug==="newton"?(profile.beforeHTML??"").replace(/<section aria-labelledby="newton-book-title" class="newton-book">[\s\S]*?<\/section>/,""):profile.beforeHTML??"";
 const preserved=[...profile.lessons,...profile.extras,beforeHTML,profile.afterHTML??"",...profile.topics.flatMap(t=>t.bodyHTML)].join("\n");
 // Existing in-text links or special lesson resources win over a repeated card.
 for(const h of hrefs(preserved))usedLinks.add(linkKey(h));
 const uniqueCard = o => {
  const key=linkKey(o.href);
  if(usedLinks.has(key))return "";
  usedLinks.add(key);return card(o);
 };
 const usedText=new Set([clean(profile.overview)]);
 const blocks=profile.topics.map(t=>{
  const n=byId.get(t.id);
  const old=t.bodyHTML.filter(Boolean);
  const plain=clean(old.join(" "));
  const additions=sentences(n.summary).filter(x=>!t.summaryOmit.includes(x)&&!plain.includes(clean(x))&&!usedText.has(clean(x)));
  for(const s of additions)usedText.add(clean(s));
  const body=[...old,...(additions.length?["<p>"+esc(additions.join(""))+"</p>"]:[])].join("\n");
  const illustration=fig(n,preserved);
  const videos=videoCards(n).map(v=>uniqueCard(legacy.get(linkKey(v.href))??v)).filter(Boolean);
  usedLinks.add(linkKey(mapFor(n)));
  return '<section class="person-section person-topic" id="person-topic-'+n.id+'" aria-labelledby="topic-'+n.id+'"><p class="topic-label">'+esc([n.era,n.place].filter(Boolean).join(" · "))+'</p><h3 class="topic-title" id="topic-'+n.id+'">'+esc(t.title??n.title)+'</h3><div class="topic-reading'+(illustration?' has-diagram':'')+'"><div class="topic-body">'+body+'</div>'+illustration+'</div><p class="topic-return"><a href="'+mapFor(n)+'">← 歴史マップに戻る</a></p>'+(videos.length?'<nav class="guide-grid topic-actions" aria-label="この話の動画">'+videos.join("\n")+'</nav>':'')+'</section>';
 });
 const usedRelated=new Set(ids), related=[];
 for(const r of profile.related){
  if(!usedRelated.has(r.id)){
   const n=byId.get(r.id);if(!n)throw Error("Unknown related "+r.id);
   usedRelated.add(r.id);
   const h=pathFor(n), desc=n.era+" · 関連する歴史の話";
   const c=uniqueCard({kind:"book",href:h,title:n.title,description:desc});if(c)related.push(c);
  }
 }
 // Structured article relations; a topic already expanded on this page is not a related card.
 for(const id of ids){
  for(const e of data.edges.filter(x=>x.sourceId===id||x.targetId===id)){
   const other=byId.get(e.sourceId===id?e.targetId:e.sourceId);
   if(!other||usedRelated.has(other.id)||!existsSync(new URL("stories/"+(other.page??"story-"+other.id)+"/index.html",root)))continue;
   usedRelated.add(other.id);
   const c=uniqueCard({kind:"book",href:pathFor(other),title:other.title,description:[other.era,e.label].filter(Boolean).join(" ・ ")});if(c)related.push(c);
  }
 }
 const otherCards=profile.extraCards.filter(c=>!ownBookPaths.has(localHref(c.href))).map(uniqueCard).filter(Boolean);
 const otherVideos=profile.extraVideos.map(uniqueCard).filter(Boolean);
 const sources=[], sourceSeen=new Set();
 for(const s of [...profile.sourceExtras,...ids.flatMap(id=>byId.get(id).sources??[])]){
  if(sourceSeen.has(sourceKey(s.url)))continue;
  sourceSeen.add(sourceKey(s.url));sources.push(s);
 }
 const sourceFold=sources.length?guideFold({kind:"source",title:"出典を見る",id:"sources",assetRoot:"/",bodyHTML:'<ul>'+sources.map(s=>'<li><a href="'+esc(s.url)+'">'+esc(s.label)+'</a></li>').join("")+'</ul>'}):"";
 const grouped=(title,items)=>items.length?'<section class="person-section"><h2>'+title+'</h2><div class="guide-grid">'+items.join("\n")+'</div></section>':"";
 const noTopic=profile.noTopicBody?'<section class="person-section" aria-label="人物の仕事"><h2>何をした？</h2><p>'+profile.noTopicBody+'</p></section>':"";
 return [begin,beforeHTML,personBooks(slug),'<div class="person-sections person-unified"><section class="person-section" aria-labelledby="person-life"><h2 id="person-life">どんな人だった？</h2><p>'+esc(profile.overview)+'</p></section>',
 blocks.length?'<h2 class="person-topic-heading">何をした？</h2>'+blocks.join("\n"):noTopic,
 profile.extras.length?'<section class="person-section"><h2>詳しい解説</h2>'+profile.extras.join("\n")+'</section>':"",
 profile.lessons.join("\n"),grouped("もっと知りたい",otherCards),grouped("関連動画",otherVideos),
 related.length>8?'<details class="guide-fold"><summary class="guide-row"><span class="guide-label"><strong>関連する歴史の話（'+related.length+'件）</strong></span><span class="guide-end"><span class="guide-plus"></span></span></summary><div class="guide-body"><div class="guide-grid">'+related.join("\n")+'</div></div></details>':grouped("関連する歴史の話",related),
 sourceFold,"</div>",profile.afterHTML??"",end].filter(Boolean).join("\n");
}
const files=readdirSync(root).filter(f=>/^person-.+\.html$/.test(f)).sort();
if(files.length!==Object.keys(profiles).length)throw Error("Profile and HTML count differ");
for(const file of files){
 const slug=file.slice(7,-5), profile=profiles[slug];if(!profile)throw Error("Missing profile "+slug);
 const url=new URL(file,root), raw=readFileSync(url,"utf8"), newline=raw.includes("\r\n")?"\r\n":"\n";
 let html=raw.replaceAll("\r\n","\n");
 if(!html.includes(css))html=html.replace(/(<link rel="stylesheet" href="\/assets\/css\/site-header\.css[^>]*>)/,css+"\n$1");
 if(booksByPerson.has(slug)&&!html.includes(bookCss))html=html.replace(css,css+"\n"+bookCss);
 if(!booksByPerson.has(slug))html=html.replace(bookCss+"\n","");
 const next=render(profile,slug);
 if(html.includes(begin)&&html.includes(end)){
  html=html.slice(0,html.indexOf(begin))+next+html.slice(html.indexOf(end)+end.length);
 }else{
  const start=html.indexOf("</header>",html.indexOf('<header class="person-hero'))+"</header>".length;
  const stop=html.indexOf('<footer class="history-network">',start);
  if(start<9||stop<start)throw Error("Missing person content markers "+slug);
  // For book-only people, the former summary is now the one clear explanation below the hero.
  let head=html.slice(0,start);
  if(profile.noTopicBody){const needle="<p>"+profile.noTopicBody+"</p>";head=head.replace(needle,"")}
  html=head+"\n"+next+"\n"+html.slice(html.indexOf("</main>",start),stop)+html.slice(stop);
 }
 const output=newline==="\n"?html:html.replaceAll("\n","\r\n");
 if(checking&&output!==raw)throw Error("Stale person layout "+file);
 if(!checking&&output!==raw)writeFileSync(url,output);
}
console.log((checking?"Checked":"Rendered")+" "+files.length+" person profiles.");
