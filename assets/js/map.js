"use strict";
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};
const bt=(text,fn,cls)=>{const b=el("button",text,cls);b.type="button";b.addEventListener("click",fn);return b};
const svg=(tag,attrs={})=>{const x=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);return x};
const sort=(a,b)=>a.sortYear-b.sortYear||a.id-b.id;
const PERIODS=[["人類のはじまり","人類史",-15000],["先史","先史",-3200],["古代","古代",600],["中世","中世",1500],["近世","近世",1800],["近代","近代",1945],["現代","現代",Infinity]];
// The history bands are approximate guideposts, not a universal periodization.
// Display-only reference bands. Archaeological periods overlap and differ between regions.
const DETAIL_PERIODS=[
  ["旧石器時代","旧石器",-10000],["中石器時代","中石器",-8000],["新石器時代","新石器",-3300],
  ["青銅器時代","青銅器",-1200],["鉄器時代","鉄器",-500],
  ...PERIODS.slice(2)
];
const JAPAN_PERIODS=[
  ["縄文以前","縄文前",-14000],["縄文時代","縄文",-800],["弥生時代","弥生",250],["古墳時代","古墳",592],
  ["飛鳥時代","飛鳥",710],["奈良時代","奈良",794],["平安時代","平安",1185],["鎌倉時代","鎌倉",1333],
  ["建武・南北朝","南北朝",1392],["室町時代","室町",1573],["安土桃山時代","桃山",1603],["江戸時代","江戸",1868],
  ["明治","明治",1912],["大正","大正",1926],["昭和","昭和",1989],["平成","平成",2019],["令和","令和",Infinity]
];
const TIMELINES={standard:PERIODS,detailed:DETAIL_PERIODS,japan:JAPAN_PERIODS};
const timeline=()=>TIMELINES[state.timeline];
const periodIndex=(n,periods=timeline())=>periods.findIndex(p=>n.sortYear<p[2]);
const categoryMatches=n=>state.category==="all"||n.categories.includes(state.category);
const normalizeSearch=s=>String(s??"").normalize("NFKC").toLowerCase().replace(/[\u30A1-\u30F6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
const searchWords=()=>normalizeSearch(state.q).trim().split(/\s+/).filter(Boolean);
const searchIndex=new Map;
const hasSearch=()=>Boolean(state.q.trim());
const hasFilter=hasSearch;
const matches=n=>categoryMatches(n)&&searchWords().every(w=>searchIndex.get(n.id)?.includes(w));
const strictMatch=n=>!hasFilter()||matches(n);
const matchingStories=()=>model.nodes.filter(matches).sort(sort);
function guideYear(y){
  if(y>=0)return y+"年";
  const n=-y;
  return "紀元前"+(n>=10000?Math.floor(n/10000)+"万"+(n%10000||""):n)+"年";
}
const periodRange=(start,end)=>{
  if(!Number.isFinite(start))return {wide:guideYear(end)+"ごろまで",narrow:["〜紀元前",guideYear(end).replace("紀元前","")]};
  if(!Number.isFinite(end))return {wide:guideYear(start)+"〜現在",narrow:[guideYear(start)+"〜"]};
  const a=guideYear(start), b=start<0&&end<0?(-end)+"年":guideYear(end);
  const wide=a+"〜"+(start<0&&end>=0?"西暦":"")+b+"ごろ";
  return {wide,narrow:[(start===-15000?"紀元前1.5万年":a)+"〜",b]};
};
const d=$("viewport"), g=$("graph");
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const state={id:null,category:"all",timeline:"standard",q:"",trail:[]};
const view={x:.5,y:.5,k:1,ky:1};
let activeBand=null;
const paintColors={math:"#347d9b",alcohol:"#b86421",evolution:"#7953a6",tools:"#247768",homes:"#a54760",communication:"#69558e"};
const getCat=id=>byCat.get(id);
const linkKind=e=>e.kind==="influence"?"影響・伝播":"共通点";
const neighbor=(e,id)=>e.sourceId===id?e.targetId:e.sourceId;
const links=id=>edgesById.get(id)||[];
const current=()=>byId.get(state.id);
const color=n=>paintColors[n.categories[0]]??getCat(n.categories[0]).color;
const hash=id=>"#story-"+id;
let model, byId, byCat, edgesById, bands=[], points=[], art=[], relationships=[], w=1, h=1, frame=0, drag=null, suppressClick=false;
function url(push=true){
  const filter=new URLSearchParams;
  if(hasSearch()||state.timeline!=="standard"||(state.id&&state.category!=="all")){
    if(state.timeline!=="standard")filter.set("view",state.timeline);
    if(hasSearch())filter.set("q",state.q.trim());
    if(state.category!=="all")filter.set("category",state.category);
    if(state.id)filter.set("story",state.id);
  }
  const next=filter.size?"#"+filter:(state.id?hash(state.id):(state.category==="all"?"": "#category-"+encodeURIComponent(state.category)));
  if(location.hash===next)return;
  history[push?"pushState":"replaceState"](null,"",location.pathname+location.search+next);
}
function readURL(){
  const s=/^#story-(\d+)$/.exec(location.hash);
  state.id=s&&byId.has(Number(s[1]))?Number(s[1]):null;
  const c=model.categories.find(c=>"#category-"+encodeURIComponent(c.id)===location.hash);
  state.category=c?.id??"all";
  state.timeline="standard";state.q="";
  if(/^#(?:view|q|era|category)=/.test(location.hash)){
    const p=new URLSearchParams(location.hash.slice(1));
    const category=p.get("category"), id=Number(p.get("story"));
    if(Object.hasOwn(TIMELINES,p.get("view")))state.timeline=p.get("view");
    state.q=(p.get("q")??"").slice(0,100);
    if(model.categories.some(c=>c.id===category))state.category=category;
    if(byId.has(id)&&(!hasFilter()||matches(byId.get(id))))state.id=id;
  }
}
let layoutCategory,layoutTimeline;
function makeLayout(){
  const focused=state.category!=="all";
  const graphStories=model.nodes.filter(categoryMatches).sort(sort);
  const spread=[.50,.29,.72,.18,.87];
  const periods=timeline(),grouped=periods.map(()=>[]);
  for(const n of graphStories) grouped[periodIndex(n,periods)].push(n);
  const weights=grouped.map(ns=>(focused&&!ns.length?.35:1)+Math.sqrt(ns.length)*(state.timeline==="japan"?.25:.44)), total=weights.reduce((a,b)=>a+b,0);
  let acc=.012;
  const lane=new Map(model.categories.map((c,i)=>[c.id,.255+i*.57/Math.max(1,model.categories.length-1)]));
  bands=periods.map((p,i)=>{
    const width=weights[i]*.976/total,start=acc;acc+=width;
    const ns=grouped[i], ys=new Map();
    for(let j=0;j<ns.length;j++){
      const n=ns[j], x=start+width*(.15+.70*(ns.length===1?.5:j/(ns.length-1)));
      const row=n.categories[0],index=ys.get(row)??0;ys.set(row,index+1);
      // Alternate the subrows so neighbouring nodes in a lane never share a dense horizontal line.
      const variants=[0,-.050,.055,-.09,.090];
      n.x=x;n.y=focused?spread[(j+i)%spread.length]:Math.max(.17,Math.min(.905,(lane.get(row)??.50)+variants[index%variants.length]));
    }
    return {start,width,index:i,label:p[0],short:p[1],count:ns.length,range:periodRange(periods[i-1]?.[2]??-Infinity,p[2])};
  });
  return graphStories;
}
function buildGraph(graphStories){
  g.replaceChildren();
  const axis=svg("g",{"aria-hidden":"true"}), edges=svg("g",{"aria-hidden":"true"}), nodes=svg("g");
  const headings=svg("g",{"aria-label":"年代を選んで拡大"});
  g.append(axis,edges,nodes,headings);
  for(const [i,b] of bands.entries()){
    b.background=svg("rect",{fill:i%2?"#f7f9fa":"#fff"});
    b.sep=svg("line",{class:"era-separator"});b.text=svg("text",{class:"era-title","text-anchor":"middle",y:22});
    b.years=[34,45].map(y=>svg("text",{"text-anchor":"middle",y,fill:"#556576","paint-order":"stroke",stroke:"#fff","stroke-width":"2.7","stroke-linejoin":"round"}));
    b.text.setAttribute("paint-order","stroke");
    b.text.setAttribute("stroke","#fff");
    b.text.setAttribute("stroke-width","2.7");
    b.text.setAttribute("stroke-linejoin","round");
    axis.append(b.background,b.sep);
    b.button=svg("g",{class:"era-button",role:"button",tabindex:0,"aria-label":b.label+"、"+b.range.wide,"aria-pressed":"false","data-era":i});
    b.hit=svg("rect",{class:"era-hit",y:3,height:48,rx:7});
    b.button.append(b.hit,b.text,...b.years);
    b.button.addEventListener("click",e=>{if(!suppressClick)focusBand(b);e.stopPropagation()});
    b.button.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();if(!e.repeat)focusBand(b)}});
    headings.append(b.button);
  }
  const graphIds=new Set(graphStories.map(n=>n.id));
  relationships=model.edges.filter(e=>graphIds.has(e.sourceId)&&graphIds.has(e.targetId)).map(e=>{
    const line=svg("path",{class:"edge "+e.kind});edges.append(line);
    const a=e.kind==="influence"?svg("path",{class:"arrow"}):null;if(a)edges.append(a);
    return {e,line,a};
  });
  points=graphStories.map(n=>{
    const node=svg("g",{class:"node",role:"button",tabindex:0,"aria-pressed":"false","aria-label":n.title+"、"+n.era,"data-node":n.id});
    const title=svg("title");title.textContent=n.title+"｜"+n.era;
    const hit=svg("circle",{class:"hit",r:14}), halo=svg("circle",{class:"halo",r:11}), dot=svg("circle",{class:"point",r:6});
    const t=svg("text",{class:"node-label",x:11,y:4,"aria-hidden":"true"});t.textContent=n.title;
    node.style.setProperty("--tone",color(n));node.append(title,halo,dot,t,hit);
    node.addEventListener("click",ev=>{if(!suppressClick)openStory(n.id);ev.stopPropagation()});
    node.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openStory(n.id)}});
    nodes.append(node);return {n,node,hit,halo,dot,t};
  });
  art=points;
}
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const sx=x=>w*(.5+(x-view.x)*view.k);
const sy=y=>h*(.5+(y-view.y)*view.ky);
function fitHeading(node,label,x,width,base){
  const chars=[...label].reduce((sum,c)=>sum+(/[\x20-\x7e]/.test(c)?.58:1),0);
  const visible=Boolean(label)&&width>=23;
  node.setAttribute("visibility",visible?"visible":"hidden");
  if(!visible)return;
  node.textContent=label;
  node.setAttribute("x",x);
  node.style.fontSize=Math.max(7.5,Math.min(base,width/Math.max(1,chars)))+"px";
  if(chars*7.5>width){node.setAttribute("textLength",width);node.setAttribute("lengthAdjust","spacingAndGlyphs");}
  else{node.removeAttribute("textLength");node.removeAttribute("lengthAdjust");}
}
function draw(){
  const active=state.id, nearby=new Set(active?links(active).map(e=>neighbor(e,active)):[]);
  const mobile=w<660;
  const periodHasMatches=hasFilter()?new Set(matchingStories().map(n=>periodIndex(n))):null;
  for(const b of bands){
    const x=sx(b.start),z=sx(b.start+b.width),left=Math.max(x,2),right=Math.min(z,w-2),available=right-left-4,mid=(left+right)*.5;
    b.background.setAttribute("x",x);b.background.setAttribute("width",Math.max(0,z-x));b.background.setAttribute("height",h);
    b.sep.setAttribute("x1",x);b.sep.setAttribute("x2",x);b.sep.setAttribute("y2",h);
    b.button.setAttribute("visibility",available>=23?"visible":"hidden");
    const navigable=!periodHasMatches||periodHasMatches.has(b.index);
    b.button.setAttribute("aria-disabled",String(!navigable));
    b.button.setAttribute("tabindex",available>=23&&navigable?"0":"-1");
    b.button.setAttribute("aria-pressed",String(b===activeBand));
    b.hit.setAttribute("x",left);b.hit.setAttribute("width",Math.max(0,right-left));
    fitHeading(b.text,available<100?b.short:b.label,mid,available,mobile?10:12);
    const lines=available<145?b.range.narrow:[b.range.wide];
    b.years.forEach((line,i)=>fitHeading(line,lines[i]??"",mid,available,mobile?9:10));
  }
  for(const {e,line,a} of relationships){
    const from=byId.get(e.sourceId),to=byId.get(e.targetId);
    const x=sx(from.x),y=sy(from.y),z=sx(to.x),v=sy(to.y),middle=(x+z)/2;
    const direct=e.sourceId===active||e.targetId===active;
    const classes=[direct?"active":active?"dim":"",!direct&&!matches(from)&&!matches(to)?"filtered":""].join(" ");
    const hidden=!strictMatch(from)||!strictMatch(to);
    line.classList.toggle("era-excluded",hidden);
    line.setAttribute("class","edge "+e.kind+" "+classes+(hidden?" era-excluded":""));
    line.setAttribute("d","M"+x+" "+y+" C"+middle+" "+y+","+middle+" "+v+","+z+" "+v);
    if(a){
      const dx=z-x,dy=v-y,L=Math.hypot(dx,dy)||1,ax=dx/L,ay=dy/L;
      const tx=z-11*ax,ty=v-11*ay, bx=tx-7*ax,by=ty-7*ay;
      a.setAttribute("class","arrow "+classes+(hidden?" era-excluded":""));a.setAttribute("d","M"+tx+" "+ty+" L"+(bx-3*ay)+" "+(by+3*ax)+" L"+(bx+3*ay)+" "+(by-3*ax)+" Z");
    }
  }
  const placements=[];
  for(const p of art){
    const {n,node,dot,hit,t}=p, selected=n.id===active, direct=nearby.has(n.id);
    const x=sx(n.x),y=sy(n.y),visible=x>6&&x<w-6&&y>54&&y<h-7;
    const excluded=!strictMatch(n);
    node.setAttribute("transform","translate("+x+" "+y+")");
    node.setAttribute("class",["node",selected?"selected":active&&!direct?"dim":"",!selected&&!direct&&!matches(n)?"filtered":"",visible?"":"offscreen",excluded?"era-excluded":""].join(" "));
    node.setAttribute("aria-pressed",String(selected));node.setAttribute("tabindex",visible&&!excluded?"0":"-1");
    dot.setAttribute("r",selected?"7.5":mobile?"4.4":"5.7");hit.setAttribute("r",mobile?"12":"15");
    t.classList.add("omit");
    // Selected and connected labels win, but every node dot is still drawn.
    if(visible&&!excluded&&(selected||matches(n)||direct)){
      const width=Math.min(mobile?139:210,n.title.length*(selected?(mobile?12:13):(mobile?9.5:11.4))+8),left=x+13+width>w-4;
      const rect={l:left?x-12-width:x+12,r:left?x-12:x+12+width,u:y-10,b:y+10};
      placements.push({p,x,y,width,left,rect,rank:selected?100:direct?80:model.featured.some(f=>f.id===n.id)?30:10});
    }
  }
  const used=[];
  for(const {p,left,rect,rank} of placements.sort((a,b)=>b.rank-a.rank)){
    if(rank!==100&&(rect.l<4||rect.r>w-4||used.some(r=>rect.l<r.r+4&&rect.r>r.l-4&&rect.u<r.b&&rect.b>r.u)))continue;
    p.t.setAttribute("x",left?"-12":"12");p.t.setAttribute("text-anchor",left?"end":"start");
    p.t.classList.remove("omit");used.push(rect);
  }
}
function animate(x,y,k,motion=true,ky=k){
  cancelAnimationFrame(frame);frame=0;
  if(!motion||reduced.matches){Object.assign(view,{x,y,k,ky});draw();return}
  const first={...view}, start=performance.now();
  const step=t=>{
    const p=clamp((t-start)/540,0,1), f=1-(1-p)**3;
    view.x=first.x+(x-first.x)*f;view.y=first.y+(y-first.y)*f;view.k=first.k+(k-first.k)*f;view.ky=first.ky+(ky-first.ky)*f;
    draw();
    if(p<1)frame=requestAnimationFrame(step);else frame=0;
  };
  frame=requestAnimationFrame(step);
}
function focusBand(b){
  if(hasFilter()&&!matchingStories().some(n=>periodIndex(n)===b.index))return;
  const isActive=activeBand===b;
  activeBand=isActive?null:b;
  if(state.id){state.id=null;state.trail=[];url();drawIntro()}
  $("selection-status").textContent=isActive?"ズームを戻しました。":b.label+"に拡大しました。";
  $("timeline-jump").value=isActive?"":String(b.index);
  if(isActive)go();
  else animate(b.start+b.width/2,.5,clamp(.94/b.width,1,4.5),true,1);
}
function go(motion=true,zoom=true){
  activeBand=null;
  $("timeline-jump").value="";
  const n=current();
  if(n&&categoryMatches(n)){
    const min=w<660?1.7:1.32;
    animate(n.x,n.y,zoom?Math.max(view.k,min):view.k,motion,zoom?Math.max(view.ky,min):view.ky);
  }
  else if(hasFilter()){
    const selected=matchingStories();
    if(!selected.length){animate(.5,.5,1,motion);return;}
    const lo=Math.min(...selected.map(n=>n.x)), hi=Math.max(...selected.map(n=>n.x));
    animate((lo+hi)/2,.5,clamp(.75/Math.max(.16,hi-lo),1,4.5),motion,1);
  }
  else animate(.5,.5,1,motion);
}
function reset(){
  state.id=null;state.category="all";state.q="";state.trail=[];url();drawControls();drawIntro();go();
  $("selection-status").textContent="全期間の関連図を表示しました。";
}
function scrollToSection(section,target=section){
  target.focus({preventScroll:true});
  section.scrollIntoView({block:"start",behavior:reduced.matches?"instant":"smooth"});
}
function scrollToStory(){
  const title=$("story-title");
  if(title)scrollToSection($("details"),title);
}
function returnToMap(){
  scrollToSection(d,art.find(p=>p.n.id===state.id&&p.node.getAttribute("tabindex")==="0")?.node??d);
}
function openStory(id){
  if(!byId.has(id))return;
  if(state.id!==id)state.trail.push({id:state.id,category:state.category,q:state.q});
  if(!matches(byId.get(id))){
    state.q="";
    if(!categoryMatches(byId.get(id)))state.category="all";
  }
  state.id=id;url();drawControls();drawDetails(current());go();
  $("selection-status").textContent=current().title+"を選択しました。";
  scrollToStory();
}
function back(){
  const prev=state.trail.pop();if(!prev)return;
  Object.assign(state,prev);url();drawControls();
  if(current())drawDetails(current());else drawIntro();
  go();
  if(current())scrollToStory();
  else returnToMap();
}
function drawControls(){
  if(layoutCategory!==state.category||layoutTimeline!==state.timeline){
    layoutCategory=state.category;layoutTimeline=state.timeline;activeBand=null;
    buildGraph(makeLayout());
  }
  const isStandard=state.timeline==="standard",isJapan=state.timeline==="japan";
  for(const b of document.querySelectorAll("[data-timeline]"))b.setAttribute("aria-pressed",String(b.dataset.timeline===state.timeline));
  $("timeline-note").hidden=isStandard;
  $("timeline-note").textContent=isJapan?"世界の話も、同じ年代の日本の時代に並べています。区切りの年は目安です。":"石器・金属器の時代は地域によって異なります。年はこのマップの目安です。";
  const jump=$("timeline-jump");
  $("timeline-jump-wrap").hidden=isStandard;
  jump.replaceChildren(new Option("時代と年の範囲を選ぶ",""));
  for(const b of bands)jump.add(new Option(b.label+"｜"+b.range.wide,String(b.index)));
  if(activeBand)jump.value=String(activeBand.index);
  const search=$("story-search");if(search.value!==state.q)search.value=state.q;
  $("search-clear").hidden=!state.q;
  $("search-count").textContent=hasSearch()?matchingStories().length+"話":"";
  const category=model.categories.find(c=>c.id===state.category);
  $("article-directory-link").href=category?"stories/#"+encodeURIComponent(category.id):"stories/";
  $("article-directory-label").textContent=category?category.label+"の記事一覧":"カテゴリ別の記事一覧";
  const cs=$("categories");cs.replaceChildren();
  for(const c of [{id:"all",label:"すべて"},...model.categories]){
    const b=bt(c.label,()=>{
      state.category=c.id;
      if(state.id&&!matches(current())){state.id=null;state.trail=[]}
      url();drawControls();
      if(!state.id)drawIntro();
      go(false);
      [...cs.children].find(node=>node.dataset.category===c.id)?.focus({preventScroll:true});
    },"pill");
    b.dataset.category=c.id;b.setAttribute("aria-pressed",String(state.category===c.id));
    const dot=el("span",undefined,"dot");dot.style.setProperty("--tone",paintColors[c.id]??c.color??"#627788");dot.setAttribute("aria-hidden","true");b.prepend(dot);cs.append(b);
  }
}
function drawIntro(){
  const p=el("div",undefined,"intro");p.append(el("h2","どの話から見てみる？"),el("p","地図の点を押すと、その話の説明に移動します。"));
  const f=el("div",undefined,"featured");
  if(hasFilter()){
    const stories=matchingStories(), heading="「"+state.q.trim()+"」の検索結果";
    p.replaceChildren(el("h2",heading),el("p",stories.length?"地図の点か、下の話を選べます。":"見つかりませんでした。検索する言葉か、カテゴリを変えてみてね。"));
    for(const item of stories)f.append(bt(item.title,()=>openStory(item.id),"pill"));
  }else for(const item of model.featured.filter(item=>categoryMatches(byId.get(item.id))))f.append(bt(item.label,()=>openStory(item.id),"pill"));
  $("details").replaceChildren(p,f);
}
const artFor={gum:"assets/images/stories/art-gum.svg",bread:"assets/images/stories/art-bread.svg",jar:"assets/images/stories/art-jar.svg",stone:"assets/images/stories/art-stone.svg",home:"assets/images/stories/art-home.svg"};

function diagramHeading(title,note){
  const h=el("h3",title,"picture-title");
  if(note)h.append(document.createTextNode(" "),el("small","（"+note+"）"));
  return h;
}
const pictureNotes={
  52:["どっちが おおい？","雪原の左と右にいるマンモスのくらべっこ。","かぞえてみよう。","左に4頭、右に8頭。右が4頭多いね。"],
  38:["1つに ゆび1本","3本の指に、それぞれ木の実を1つずつ対応させる図。","木の実1つにつき、ゆびを1本使ってみよう。"],
  51:["ほねに しるしを のこす","骨の表面にある刻み目のイメージ。","刻み目をつけると、あとで見直せるね。",null,"模式図"],
  53:["3と6、4と8、5と10","イシャンゴの骨の一列で報告された刻みのまとまりを、3組に分けて描いた図。","右は左の何ばいかな？","右はどれも2ばい。昔の人がそれを計算したかは分からないよ。","刻みのまとまりを抜粋"],
  40:["こまで かずを のこす","粘土の丸い駒と円すい形の駒を並べたイメージ。","形がちがうと分けやすいね。",null,"駒のイメージ"]
};
function pictureFor(id){
  const spec=pictureNotes[id];
  if(!spec)return null;
  const [title,alt,caption,answer,note]=spec;
  const fig=el("figure",undefined,"story-picture"), s=svg("svg",{viewBox:"0 0 400 188",role:"img","aria-label":alt});
  const add=(tag,attrs,parent=s)=>{const part=svg(tag,attrs);parent.append(part);return part};
  const rect=(x,y,w,h,fill,rx=12)=>add("rect",{x,y,width:w,height:h,rx,fill});
  const circle=(cx,cy,r,fill,parent=s)=>add("circle",{cx,cy,r,fill},parent);
  const path=(d,fill,stroke="none",sw=1,parent=s)=>add("path",{d,fill,stroke,"stroke-width":sw,"stroke-linecap":"round","stroke-linejoin":"round"},parent);
  const label=(content,x,y,fill="#254a4a",size=15)=>{
    const t=add("text",{x,y,fill,"font-size":size,"font-weight":800,"text-anchor":"middle"});
    t.textContent=content;
  };
  if(id===52){
    const mammoth=(x,y)=>{
      const g=add("g",{class:"drawn-mammoth",transform:"translate("+x+" "+y+") scale(.72)"});
      add("ellipse",{cx:23,cy:42,rx:24,ry:3.5,fill:"#abc7d2",opacity:.55},g);
      path("M6 20Q1 31 2 34M13 29v9M20 30v9M30 29v9M36 27v10","none","#755141",6,g);
      path("M6 25Q5 5 22 7Q29 6 35 12Q47 10 47 23Q47 31 38 32L32 35L27 32L22 35L17 32L12 34Z","#a26c4f","#664636",1.6,g);
      path("M44 22Q42 34 50 33Q53 32 53 29","none","#a26c4f",5,g);
      path("M39 26Q49 29 52 22Q52 32 41 31Z","#fff6de","#765644",.6,g);
      circle(41,20,1.5,"#28201b",g);circle(34,21,4,"#855840",g);
      path("M14 15l-2 7m7-9l-2 11m7-13l-2 9","none","#bb896b",1.2,g);
    };
    for(const [x,count] of [[8,4],[204,8]]){
      rect(x,8,188,170,"#e5f3f7");
      path("M"+(x+4)+" 91l39-35 28 24 31-30 65 46","none","#b3d6df",2);
      label(x===8?"ひだり":"みぎ",x+94,35);
      for(let i=0;i<count;i++){
        const cols=count===4?2:4;
        mammoth(x+12+(i%cols)*(count===4?44:42)+(count===4?35:0),59+Math.floor(i/cols)*49);
      }
    }
  }else if(id===38){
    rect(8,8,384,170,"#fff4df");
    const g=add("g",{transform:"translate(48 5)"});
    path("M65 165v-24l-18-25-16-31q-4-9 3-13 7-4 13 4l15 19V35q0-10 8-10t8 9v48h6V19q0-10 8-10t8 10v61h6V28q0-10 8-10t8 10v57h6V53q0-8 7-8t8 8v58q0 20-16 33v21Z","#f5bf91","#915b3c",2,g);
    for(const [i,x,y,yd] of [[1,118,35,43],[2,140,24,89],[3,162,33,135]]){
      path("M"+(x+9)+" "+y+" Q200 "+y+" 235 "+yd,"none","#d3a16e",1.5);
      circle(x,y,9,"#8f4c32");label(String(i),x,y+4,"#fff",11);
      add("ellipse",{cx:263,cy:yd,rx:11,ry:8,fill:"#b87742",stroke:"#77512d",transform:"rotate(-22 263 "+yd+")"});
      path("M271 "+(yd-5)+"q3-4 7-3","none","#52754d",2);
      label(String(i),301,yd+5);
    }
  }else if(id===51){
    rect(8,8,384,170,"#f4eee3");
    path("M87 108q-24 5-32-11-11-10-3-25 7-16 26-13 13 2 24 12 105 3 196-19 22-7 33 8 14 8 12 22-1 20-24 21-11 0-25-5-86 7-195 3-7 5-12 7Z","#dfbd90","#8e694b",2);
    path("M112 89q87 6 170-13","none","#f2d8af",6);
    for(let i=0;i<7;i++)path("M"+(162+12*i)+" "+(73-i)+"l-4 21","none","#825a3c",2.6);
    path("M203 104v24","none","#8e694b",1.5);label("きざみ目",203,152,"#684b3b");
  }else if(id===53){
    rect(8,8,384,170,"#f4eee3");
    for(const [i,n] of [3,4,5].entries()){
      const y=22+i*52;rect(27,y,346,42,"#ead1af",11);
      for(const [start,k] of [[54,n],[206,n*2]]){
        for(let j=0;j<k;j++)path("M"+(start+j*12)+" "+(y+12)+"l-2 17","none","#744933",2.6);
      }
      label("→",170,y+28,"#744933",18);
    }
  }else if(id===40){
    rect(8,8,384,170,"#f6eee5");
    for(const [x,count] of [[43,3],[244,2]])for(let i=0;i<count;i++){
      const cx=x+i*53;
      add("ellipse",{cx,cy:119,rx:19,ry:5,fill:"#a5634d",opacity:.21});
      if(count===3){circle(cx,97,19,"#b76a4d");path("M"+(cx-12)+" 93q5-11 14-10","none","#dc9b73",3);}
      else{path("M"+(cx-18)+" 109l15-38q4-7 8 1l14 37q-16 17-37 0Z","#b76a4d","#824731",1.5);path("M"+(cx-9)+" 102l10-24","none","#dc9b73",2.4);}
    }
    label("まるい こま",95,150,"#684533");
    label("とがった こま",272,150,"#684533");
  }
  const description=el("figcaption",caption);
  fig.append(diagramHeading(title,note),s,description);
  if(answer){const reveal=el("details",undefined,"picture-answer");reveal.append(el("summary","こたえを みる"),el("p",answer));fig.append(reveal)}
  return fig;
}

// Each person has one profile, shared by all of their stories.
const peopleByStory={"75":["pascal"],"76":["eratosthenes"],"77":["euclid","al-tusi"],"78":["archimedes"],"72":["euler","fermat"],"73":["newton"],"74":["pythagoras"],"69":["euler"],"70":["babbage"],"71":["lovelace","babbage"],"67":["taniyama","shimura","richard-taylor","wiles"],"68":["pascal"],"4":["pascal","fermat"],"2":["al-khwarizmi"],"3":["fibonacci"],"5":["newton","leibniz"],"35":["nightingale"],"30":["euclid"],"31":["liu-hui"],"32":["descartes"],"34":["euler"],"36":["riemann","euler"],"43":["pythagoras"],"44":["fermat","germain","wiles"],"45":["gauss"],"46":["gauss"],"47":["germain","fermat"],"48":["abel"],"49":["galois"],"50":["wiles","fermat","taniyama","shimura","richard-taylor"],"54":["liu-hui"],"55":["al-khwarizmi"],"56":["fibonacci"],"57":["euler"],"58":["euler","riemann"],"59":["germain","chladni"],"60":["euler"],"61":["wiles"],"62":["gauss","legendre"],"63":["thales"],"64":["archimedes"],"65":["seki","sawaguchi"],"39":["herodotus"],"80":["cai-lun"],"1":["brahmagupta"],"38":["bede"],"81":["gutenberg","johann-fust"],"66":["takebe"],"33":["hasegawa-rinkan"],"21":["appert"],"82":["morse","alfred-vail","annie-ellsworth"],"6":["quetelet"],"22":["durand"],"18":["durand","robert-yeates","ezra-warner"],"83":["cyrus-field"],"14":["pasteur"],"84":["alexander-bell","thomas-watson"],"17":["earle-dickson","josephine-dickson"],"16":["roger-boisjoly"],"37":["alpoge"],"89":["faraday"],"87":["maxwell"],"90":["hertz"],"91":["marconi"],"93":["shannon"],"94":["turing"],"95":["mccarthy","shannon"],"103":["kao"],"96":["kleinrock"],"99":["martin-cooper"],"97":["cerf","kahn"],"98":["tim-berners-lee"],"104":["einstein"],"105":["steve-jobs"],"106":["elon-musk"],"107":["elon-musk"],"108":["alfred-nobel"],"109":["galileo"],"110":["robert-hooke"],"111":["thomas-newcomen"],"112":["james-watt"],"114":["leeuwenhoek"],"115":["perelman"],"122":["kepler"],"123":["neil-armstrong","buzz-aldrin","michael-collins"],"187":["napoleon"],"188":["chinggis-khan"],"190":["mendel"],"191":["darwin"],"192":["napoleon"]};
const peopleCards={
  "napoleon":{"n":"ナポレオン・ボナパルト","date":"1769〜1821年 · フランス","desc":"フランスの政府を率い、民法を一冊の法典にまとめる事業を進めた。","portrait":"assets/images/people/portrait-napoleon.svg"},
  "chinggis-khan":{"n":"チンギス・カン","date":"1162年ごろ〜1227年 · モンゴル高原","desc":"モンゴル高原の諸集団をまとめ、モンゴル帝国の土台をつくった。","portrait":"assets/images/people/portrait-chinggis-khan.svg"},
  "mendel":{"n":"グレゴール・メンデル","date":"1822〜1884年 · ブルノで研究","desc":"エンドウの種の形などを世代ごとに数え、特徴が親から子に伝わる規則を見つけた。","portrait":"assets/images/people/portrait-mendel.svg"},
  "darwin":{"n":"チャールズ・ダーウィン","date":"1809〜1882年 · イギリス","desc":"生き物の特徴が世代を重ねて変わるしくみの一つを、自然選択で説明した。","portrait":"assets/images/people/portrait-darwin.svg"},
  "einstein":{"n":"アルベルト・アインシュタイン","date":"1879〜1955年 · ドイツ生まれ","desc":"光を手がかりに、動き方によって時間の測り方が変わると示した。","symbol":"✦","portrait":"assets/images/people/portrait-einstein.svg"},
  "steve-jobs":{"n":"スティーブ・ジョブズ","date":"1955〜2011年 · アメリカ","desc":"電話も音楽もWebも、指で使えるiPhoneを発表した。","symbol":"✦","portrait":"assets/images/people/portrait-steve-jobs.svg"},
  "elon-musk":{"n":"イーロン・マスク","date":"1971年生まれ · 南アフリカ出身","desc":"SpaceXを立ち上げ、ロケットの一部を回収して再利用する開発を進めた。","symbol":"✦","portrait":"assets/images/people/portrait-elon-musk.svg"},
  "alfred-nobel":{"n":"アルフレッド・ノーベル","date":"1833〜1896年 · スウェーデン生まれ","desc":"自分の財産を、人類に役立つ仕事をした人への賞に使うよう遺言に残した。","symbol":"✦","portrait":"assets/images/people/portrait-alfred-nobel.svg"},
  "neil-armstrong":{"n":"ニール・アームストロング","date":"1930〜2012年 · アメリカ","desc":"船長。着陸船イーグルを月面に降ろし、人類で初めて月に足を踏み出した。","symbol":"✦","portrait":"assets/images/people/portrait-neil-armstrong.svg"},
  "buzz-aldrin":{"n":"バズ・オルドリン","date":"1930年生まれ · アメリカ","desc":"月着陸船操縦士。アームストロングと一緒に月面へ降り、観測装置を置いて月の岩や砂を集めた。","symbol":"✦","portrait":"assets/images/people/portrait-buzz-aldrin.svg"},
  "michael-collins":{"n":"マイケル・コリンズ","date":"1930〜2021年 · アメリカ","desc":"司令船操縦士。司令船コロンビアで月を回り、月面から戻った仲間2人を迎えた。","symbol":"✦","portrait":"assets/images/people/portrait-michael-collins.svg"},
  "kepler":{"n":"ヨハネス・ケプラー","date":"1571〜1630年 · ドイツ","desc":"火星の観測記録を調べ、惑星は太陽のまわりをだ円の軌道で回ると突き止めた。","symbol":"✦","portrait":"assets/images/people/portrait-kepler.svg"},
  "galileo":{"n":"ガリレオ・ガリレイ","date":"1564〜1642年 · イタリア","desc":"自分で改良した望遠鏡を空へ向け、木星のまわりを回る月を見つけた。","symbol":"✦","portrait":"assets/images/people/portrait-galileo.svg"},
  "perelman":{"n":"グリゴリー・ペレルマン","date":"1966年生まれ · ロシア","desc":"どんな輪っかも一点に縮められる空間について、ポアンカレ予想を証明した。","symbol":"◯","portrait":"assets/images/people/portrait-perelman.svg"},
  "leeuwenhoek":{"n":"アントニ・ファン・レーウェンフック","date":"1632〜1723年 · オランダ","desc":"一枚のレンズの顕微鏡で、水の中に動く小さな生き物を見つけた。","symbol":"✦","portrait":"assets/images/people/portrait-leeuwenhoek.svg"},
  "robert-hooke":{"n":"ロバート・フック","date":"1635〜1703年 · イングランド","desc":"顕微鏡でコルクを見て、小さな部屋のような形を「セル」と呼んだ。","symbol":"✦","portrait":"assets/images/people/portrait-robert-hooke.svg"},
  "thomas-newcomen":{"n":"トーマス・ニューコメン","date":"1664〜1729年 · イングランド","desc":"蒸気を使い、鉱山にたまった水をくみ上げる機械を実用化した。","symbol":"✦","portrait":"assets/images/people/portrait-thomas-newcomen.svg"},
  "james-watt":{"n":"ジェームズ・ワット","date":"1736〜1819年 · スコットランド","desc":"蒸気を冷やす部屋を分け、蒸気機関の燃料のむだを減らした。","symbol":"✦","portrait":"assets/images/people/portrait-james-watt.svg"},
  "faraday":{"n":"マイケル・ファラデー","date":"1791〜1867年 · イギリス","desc":"磁石の動きを、電気の変化にして取り出す方法を調べた。","symbol":"✦","portrait":"assets/images/people/portrait-faraday.webp"},
  "maxwell":{"n":"ジェームズ・クラーク・マクスウェル","date":"1831〜1879年 · スコットランド出身","desc":"電気と磁気の変化が波になり、光もその仲間だと考えた。","symbol":"✦","portrait":"assets/images/people/portrait-maxwell.webp"},
  "annie-ellsworth":{"n":"アニー・エルズワース","date":"1844年の実演 · アメリカ","desc":"モールスの公開電信で送る言葉を選んだ。","symbol":"✦","portrait":"assets/images/people/portrait-annie-ellsworth.webp"},
  "hertz":{"n":"ハインリヒ・ヘルツ","date":"1857〜1894年 · ドイツ","desc":"電磁波が実際に伝わることを、火花の実験で確かめた。","symbol":"✦","portrait":"assets/images/people/portrait-hertz.webp"},
  "marconi":{"n":"グリエルモ・マルコーニ","date":"1874〜1937年 · イタリア出身","desc":"電波で送る電信を改良し、離れた場所の通信に使った。","symbol":"✦","portrait":"assets/images/people/portrait-marconi.webp"},
  "turing":{"n":"アラン・チューリング","date":"1912〜1954年 · イギリス","desc":"文字で会話する相手が機械かどうか、見分けられるかを考えた。","symbol":"✦","portrait":"assets/images/people/portrait-turing.webp"},
  "shannon":{"n":"クロード・シャノン","date":"1916〜2001年 · アメリカ","desc":"情報の量と、雑音のある道で伝えられる量を数学で考えた。","symbol":"✦","portrait":"assets/images/people/portrait-shannon.webp"},
  "mccarthy":{"n":"ジョン・マッカーシー","date":"1927〜2011年 · アメリカ","desc":"仲間と人工知能を研究する会を提案した。","symbol":"✦","portrait":"assets/images/people/portrait-mccarthy.webp"},
  "martin-cooper":{"n":"マーティン・クーパー","date":"1928年生まれ · アメリカ","desc":"1973年、手に持てる携帯電話で屋外から通話を実演した。","symbol":"✦","portrait":"assets/images/people/portrait-martin-cooper.webp"},
  "kao":{"n":"チャールズ・カオ","date":"1933〜2018年 · 中国出身","desc":"細いガラスを、光で情報を送る道にできると示した。","symbol":"✦","portrait":"assets/images/people/portrait-kao.webp"},
  "kleinrock":{"n":"レナード・クラインロック","date":"1934年生まれ · アメリカ","desc":"ARPANETの最初の通信が行われたUCLAの研究を率いた。","symbol":"✦","portrait":"assets/images/people/portrait-kleinrock.webp"},
  "kahn":{"n":"ロバート・カーン","date":"1938年生まれ · アメリカ","desc":"サーフらと、異なる通信網がつながる方式を作った。","symbol":"✦","portrait":"assets/images/people/portrait-kahn.webp"},
  "cerf":{"n":"ヴィントン・サーフ","date":"1943年生まれ · アメリカ","desc":"カーンと、別々のネットワークをつなぐ約束を設計した。","symbol":"✦","portrait":"assets/images/people/portrait-cerf.webp"},
  "tim-berners-lee":{"n":"ティム・バーナーズ＝リー","date":"1955年生まれ · イギリス出身","desc":"リンクで文書を行き来できるWebをCERNで作った。","symbol":"✦","portrait":"assets/images/people/portrait-tim-berners-lee.webp"},

  "herodotus":{"n":"ヘロドトス","date":"紀元前5世紀 · 古代ギリシャ","desc":"小石を使った計算の習慣を『歴史』に記した。","symbol":"✦","portrait":"assets/images/people/portrait-herodotus.webp"},
  "cai-lun":{"n":"蔡倫（さいりん）","date":"105年に活動 · 後漢","desc":"木の皮や古い布などから紙を作り、皇帝に差し出したと伝わる。","symbol":"✦","portrait":"assets/images/people/portrait-cai-lun.webp"},
  "brahmagupta":{"n":"ブラフマグプタ","date":"598年ごろ〜670年ごろ · インド","desc":"0を使う計算の規則を、628年の著書に記した。","symbol":"✦","portrait":"assets/images/people/portrait-brahmagupta.webp"},
  "bede":{"n":"ベーダ","date":"7世紀後半〜735年 · イングランド","desc":"指の曲げ方で、十や百も表す方法を本に記した。","symbol":"✦","portrait":"assets/images/people/portrait-bede.webp"},
  "al-tusi":{"n":"ナスィールッディーン・トゥースィー","date":"1201〜1274年 · ペルシア","desc":"ユークリッドの『原論』をアラビア語で編み直した。","symbol":"✦","portrait":"assets/images/people/portrait-al-tusi.webp"},
  "gutenberg":{"n":"ヨハネス・グーテンベルク","date":"1400年ごろ〜1468年 · マインツなど","desc":"金属活字で同じページを繰り返し刷り、1455年ごろに聖書を印刷した。","symbol":"✦","portrait":"assets/images/people/portrait-gutenberg.webp"},
  "johann-fust":{"n":"ヨハン・フスト","date":"1400年ごろ〜1466年 · マインツ","desc":"グーテンベルクの印刷事業に資金を出した協力者。","symbol":"✦","portrait":"assets/images/people/portrait-johann-fust.webp"},
  "takebe":{"n":"建部賢弘（たけべ かたひろ）","date":"1664〜1739年 · 日本","desc":"幕府の地図や暦の仕事にたずさわった和算家。","symbol":"✦","portrait":"assets/images/people/portrait-takebe.webp"},
  "sawaguchi":{"n":"沢口一之","date":"17世紀後半に活動 · 日本","desc":"本の巻末に、後に関孝和が答えた15問を載せた。","symbol":"✦","portrait":"assets/images/people/portrait-sawaguchi.webp"},
  "hasegawa-rinkan":{"n":"長谷川鄰完","date":"1691年に活動 · 京都","desc":"神社に奉納されていた問題を解き、八坂神社に算額を奉納した。","symbol":"✦","portrait":"assets/images/people/portrait-hasegawa-rinkan.webp"},
  "appert":{"n":"ニコラ・アペール","date":"1749〜1841年 · フランス","desc":"食品を瓶に密封し、加熱して保存する方法を広めた。","symbol":"✦","portrait":"assets/images/people/portrait-appert.webp"},
  "legendre":{"n":"アドリアン＝マリ・ルジャンドル","date":"1752〜1833年 · フランス","desc":"観測のずれを二乗して比べる最小二乗法を、1805年に公表した。","symbol":"✦","portrait":"assets/images/people/portrait-legendre.webp"},
  "chladni":{"n":"エルンスト・クラドニ","date":"1756〜1827年 · ドイツ","desc":"板を振動させ、砂が模様を作る実験を見せた。","symbol":"✦","portrait":"assets/images/people/portrait-chladni.webp"},
  "morse":{"n":"サミュエル・モールス","date":"1791〜1872年 · アメリカ","desc":"仲間と電信を開発し、1844年に都市間で送信した。","symbol":"✦","portrait":"assets/images/people/portrait-morse.webp"},
  "quetelet":{"n":"アドルフ・ケトレー","date":"1796〜1874年 · ベルギー","desc":"社会の出来事を統計で見て、「平均人」の考えを示した。","symbol":"✦","portrait":"assets/images/people/portrait-quetelet.webp"},
  "alfred-vail":{"n":"アルフレッド・ヴェイル","date":"1807〜1859年 · アメリカ","desc":"モールスらと電信を実用化し、1844年の送受信に関わった。","symbol":"✦","portrait":"assets/images/people/portrait-alfred-vail.webp"},
  "durand":{"n":"ピーター・デュランド","date":"1810年に活動 · イギリス","desc":"金属缶も使える食品保存法の特許を取得した。","symbol":"✦","portrait":"assets/images/people/portrait-durand.webp"},
  "cyrus-field":{"n":"サイラス・ウェスト・フィールド","date":"1819〜1892年 · アメリカ","desc":"大西洋を横断する海底ケーブルの計画を推進した。","symbol":"✦","portrait":"assets/images/people/portrait-cyrus-field.webp"},
  "pasteur":{"n":"ルイ・パストゥール","date":"1822〜1895年 · フランス","desc":"発酵に酵母が働くことを研究し、低温殺菌法につなげた。","symbol":"✦","portrait":"assets/images/people/portrait-pasteur.webp"},
  "alexander-bell":{"n":"アレクサンダー・グラハム・ベル","date":"1847〜1922年 · イギリス・北米","desc":"ワトソンと行った実験で、別室へ声を伝えた。","symbol":"✦","portrait":"assets/images/people/portrait-alexander-bell.webp"},
  "thomas-watson":{"n":"トーマス・ワトソン","date":"1854〜1934年 · アメリカ","desc":"装置づくりを支え、1876年の実験で別室からベルの声を聞いた。","symbol":"✦","portrait":"assets/images/people/portrait-thomas-watson.webp"},
  "robert-yeates":{"n":"ロバート・イェイツ","date":"1855年に活動 · イギリス","desc":"1855年、イギリスで缶切りの特許を取った。","symbol":"✦","portrait":"assets/images/people/portrait-robert-yeates.webp"},
  "ezra-warner":{"n":"エズラ・ワーナー","date":"1858年に活動 · アメリカ","desc":"1858年にアメリカで缶を開ける器具の特許を取った。","symbol":"✦","portrait":"assets/images/people/portrait-ezra-warner.webp"},
  "earle-dickson":{"n":"アール・ディクソン","date":"1892〜1961年 · アメリカ","desc":"妻のけがを手当てしやすいよう、ガーゼを先に貼った絆創膏を考案した。","symbol":"✦","portrait":"assets/images/people/portrait-earle-dickson.webp"},
  "josephine-dickson":{"n":"ジョセフィン・ディクソン","date":"1920年ごろの逸話 · アメリカ","desc":"手当ての困りごとが、絆創膏の工夫のきっかけになった。","symbol":"✦","portrait":"assets/images/people/portrait-josephine-dickson.webp"},
  "roger-boisjoly":{"n":"ロジャー・ボイスジョリー","date":"1938〜2012年 · アメリカ","desc":"低温でゴム製シールが十分に働かない危険を懸念した技術者。","symbol":"✦","portrait":"assets/images/people/portrait-roger-boisjoly.webp"},
  "richard-taylor":{"n":"リチャード・テイラー","date":"1962年〜 · イギリス出身","desc":"ワイルズと一緒に、フェルマーの最終定理の証明を仕上げた。","symbol":"✦","portrait":"assets/images/people/portrait-richard-taylor.webp"},
  "alpoge":{"n":"レヴェント・アルポゲ","date":"2026年に証明を発表","desc":"生成AIと取り組み、リーマン予想を証明したと発表した。","symbol":"✦","portrait":"assets/images/people/portrait-alpoge.webp"},
  "eratosthenes":{"n":"エラトステネス","date":"紀元前3世紀ごろ · アレクサンドリアなど","desc":"2つの町の影を比べて、地球一周を見積もったと伝わる。","portrait":"assets/images/people/portrait-eratosthenes.svg"},
  "babbage":{"n":"チャールズ・バベッジ","date":"1791〜1871年 · イギリス","desc":"指示を変えれば別の計算ができる、歯車式の機械を設計した。","portrait":"assets/images/people/portrait-babbage.svg"},
  "lovelace":{"n":"エイダ・ラブレス","date":"1815〜1852年 · イギリス","desc":"未完成の解析機関に、どう計算させるかを注釈に書き残した。","portrait":"assets/images/people/portrait-lovelace.svg"},
  "taniyama":{"n":"谷山豊","date":"1927〜1958年 · 日本","desc":"別々に見える楕円曲線とモジュラー形式が、つながるのではないかと考えた。","portrait":"assets/images/people/portrait-taniyama.svg"},
  "shimura":{"n":"志村五郎","date":"1930〜2019年 · 日本","desc":"谷山豊と研究し、楕円曲線とモジュラー形式を結ぶ予想を発展させた。","portrait":"assets/images/people/portrait-shimura.svg"},
  "pascal":{"n":"ブレーズ・パスカル","date":"1623〜1662年 · フランス","desc":"勝負を途中でやめたら、賞金をどう分ける？ フェルマーと手紙で考えた。","portrait":"assets/images/people/portrait-pascal.svg"},
  "leibniz":{"n":"ゴットフリート・ライプニッツ","date":"1646〜1716年 · ドイツ","desc":"小さな変化から曲がった線の傾きを調べ、微分の方法を1684年に発表した。","portrait":"assets/images/people/portrait-leibniz.jpg"},
  "nightingale":{"n":"フローレンス・ナイチンゲール","date":"1820〜1910年 · イギリス","desc":"病気の被害を数字と花びらのような図で伝えた。","portrait":"assets/images/people/portrait-nightingale.jpg"},
"thales":{"n":"タレス","date":"紀元前6世紀ごろ · ミレトス","desc":"影の長さを比べてピラミッドを測った、と伝わる。","portrait":"assets/images/people/portrait-thales.jpg"},
"euclid":{"n":"ユークリッド","date":"紀元前300年ごろ · アレクサンドリア","desc":"図形のルールがなぜ正しいかを『原論』にまとめた。","portrait":"assets/images/people/portrait-euclid.jpg"},
"archimedes":{"n":"アルキメデス","date":"紀元前3世紀 · シラクサ","desc":"円を多角形ではさんで、円周率の範囲をしぼった。","portrait":"assets/images/people/portrait-archimedes.jpg"},
"descartes":{"n":"ルネ・デカルト","date":"1596〜1650年 · フランス出身","desc":"線の長さを文字で表して、図形を式で考えた。","portrait":"assets/images/people/portrait-descartes.jpg"},
"newton":{"n":"アイザック・ニュートン","date":"1643〜1727年（現行暦） · イングランド","desc":"「今この瞬間」の変化を測る方法を考えた。","portrait":"assets/images/people/portrait-newton.jpg"},
"seki":{"n":"関孝和（せき たかかず）","date":"江戸時代（生年不明〜1708年） · 日本","desc":"まだ分からない数を表し、むずかしい問題を順に解いた。","portrait":"assets/images/people/portrait-seki.jpg"},
  "liu-hui":{"n":"劉徽（りゅうき）","date":"3世紀 · 中国","desc":"『九章算術』の解き方に「どうして？」の答えを添えた。","portrait":"assets/images/people/portrait-liu-hui.jpg"},
  "al-khwarizmi":{"n":"フワーリズミー","date":"9世紀 · バグダード","desc":"わからない長さを、正方形を組み立てて求めた。","portrait":"assets/images/people/portrait-al-khwarizmi.jpg"},
  "fibonacci":{"n":"フィボナッチ（ピサのレオナルド）","date":"12〜13世紀 · イタリア","desc":"新しい数字の使い方を本にまとめ、うさぎが増える問題も載せた。","portrait":"assets/images/people/portrait-fibonacci.jpg"},
  "euler":{"n":"レオンハルト・オイラー","date":"1707〜1783年 · スイス出身","desc":"橋を点と線に、立体を角・辺・面の数に置き換えた。","portrait":"assets/images/people/portrait-euler.jpg"},

  "pythagoras": {
    "n": "ピタゴラス",
    "date": "紀元前6世紀ごろ · 古代ギリシャ世界",
    "desc": "直角三角形の定理に名前が残る、古代ギリシャの思想家。",
    "symbol": "△"
  },
  "abel":{"n":"ニールス・ヘンリック・アーベル","date":"1802〜1829年 · ノルウェー","desc":"5次方程式には、すべてに使える解の公式がないと示した。","symbol":"∿","portrait":"assets/images/people/portrait-abel.jpg"},
  "riemann":{"n":"ベルンハルト・リーマン","date":"1826〜1866年 · ドイツ","desc":"素数がどんな間隔で現れるかを調べる手がかりをつくった。","symbol":"✦","portrait":"assets/images/people/portrait-riemann.jpg"},
  "fermat": {
    "portrait": "assets/images/people/portrait-fermat.jpg",
    "n": "ピエール・ド・フェルマー",
    "date": "17世紀 · フランス",
    "desc": "本の余白に、後の数学者を悩ませる問題を書いた。",
    "symbol": "✎"
  },
  "gauss": {
    "portrait": "assets/images/people/portrait-gauss.jpg",
    "n": "カール・フリードリヒ・ガウス",
    "date": "1777〜1855年 · ドイツ",
    "desc": "図形と数を結びつけ、正17角形を描けることを示した。",
    "symbol": "◷"
  },
  "galois": {
    "portrait": "assets/images/people/portrait-galois.jpg",
    "n": "エヴァリスト・ガロア",
    "date": "1811〜1832年 · フランス",
    "desc": "方程式の答えどうしを入れ替えて、かくれたルールを見つけた。",
    "symbol": "⇄"
  },
  "germain": {
    "portrait": "assets/images/people/portrait-germain.jpg",
    "n": "ソフィー・ジェルマン",
    "date": "1776〜1831年 · フランス",
    "desc": "素数に目をつけ、フェルマーの問題をまとめて調べた。",
    "symbol": "✦"
  },
  "wiles": {
    "portrait": "assets/images/people/portrait-wiles.jpg",
    "n": "アンドリュー・ワイルズ",
    "date": "1953年生まれ · イギリス",
    "desc": "別々に見えた数学の分野をつなぎ、フェルマーの問題に決着をつけた。",
    "symbol": "∿"
  }
};
// A card can explain a different role in each story.
const personRoleByStory={
  4:{fermat:"残りの試合の勝ち負けを数え、賞金の分け方を考えた。"},
  75:{pascal:"数の三角形のきまりを調べ、確率の問題にも使った。"},
  77:{euclid:"別の言葉に訳されることになった『原論』を書いた。"},
  78:{archimedes:"シラクサで暮らした数学者。最期には後世の異なる伝承がある。"},
  72:{euler:"フェルマーの問いのうち、3乗の場合に取り組んだ。"},
  73:{newton:"空と地上の動きを、同じ引力で説明した。"},
  74:{pythagoras:"その名を受け継ぐピタゴラス派は、音の間隔を数の比で考えた。"},
  69:{euler:"円の回転と数のべき乗を、ひとつの式で結びつけた。"},
  68:{pascal:"父の計算を助けるため、自動でくり上がる計算機を作った。"},
  36:{euler:"リーマンより前に、素数のかけ算と、整数から作った足し算を結びつけた。"},
  58:{euler:"素数から作ったかけ算と、整数から作った足し算がつながることを示した。",riemann:"オイラーの式を出発点に、素数がどう現れるかを調べた。"}
};
function peopleForStory(id){
  const ids=peopleByStory[id];if(!ids?.length)return null;
  const section=el("section",undefined,"story-people");
  const heading=el("h3","登場人物");heading.id="story-people-heading";
  section.setAttribute("aria-labelledby",heading.id);
  const cards=el("ul",undefined,"person-cards");
  for(const slug of ids){
    const {n,date,desc,symbol,portrait}=peopleCards[slug];
    const item=el("li"),link=el("a",undefined,"person-card guide-row"),icon=el("span",symbol,"person-symbol"),copy=el("span",undefined,"person-card-copy guide-label");
    link.href="person-"+slug+".html";icon.setAttribute("aria-hidden","true");
    let badge=icon;
    if(portrait||slug==="pythagoras"){
      badge=el("img",undefined,"person-thumb");badge.src=portrait||"assets/images/people/portrait-pythagoras.jpg";badge.alt="";badge.width=48;badge.height=48;badge.loading="lazy";
    }
    copy.append(el("strong",n),el("small",date),el("span",personRoleByStory[id]?.[slug] ?? desc));
    const arrow=el("span","→","person-arrow guide-end");arrow.setAttribute("aria-hidden","true");
    link.append(badge, copy, arrow);item.append(link);cards.append(item);
  }
  section.append(heading,cards);return section;
}

// Source-controlled diagrams, never loaded as HTML from data.json.
const mathWalkthrough={"3":{"title":"407の「0」は、十の位の目印","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 160\" role=\"img\" aria-label=\"407は百が4、十が0、一が7。0は十の位に何もないことを示す。\"><rect x=\"0\" y=\"0\" width=\"380\" height=\"160\" rx=\"8\" fill=\"#faf0e2\"/><rect x=\"30\" y=\"38\" width=\"88\" height=\"66\" rx=\"8\" fill=\"#eed6ae\"/><text x=\"74\" y=\"29\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"15\" font-family=\"system-ui,sans-serif\">百のくらい</text><text x=\"74\" y=\"80\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"31\" font-family=\"system-ui,sans-serif\">4</text><rect x=\"148\" y=\"38\" width=\"88\" height=\"66\" rx=\"8\" fill=\"#d6e0cd\"/><text x=\"192\" y=\"29\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"15\" font-family=\"system-ui,sans-serif\">十のくらい</text><text x=\"192\" y=\"80\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"31\" font-family=\"system-ui,sans-serif\">0</text><rect x=\"266\" y=\"38\" width=\"88\" height=\"66\" rx=\"8\" fill=\"#eed6ae\"/><text x=\"310\" y=\"29\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"15\" font-family=\"system-ui,sans-serif\">一のくらい</text><text x=\"310\" y=\"80\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"31\" font-family=\"system-ui,sans-serif\">7</text><text x=\"190\" y=\"137\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"15\" font-family=\"system-ui,sans-serif\">400 ＋ 0 ＋ 7</text></svg>","caption":"0を抜くと47になって、4の位置も意味も変わる。"},"5":{"title":"今の前後を、ぐっと短くする","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 160\" role=\"img\" aria-label=\"時間と移動距離のグラフで、広い区間から今の前後の短い区間に注目する\"><rect width=\"380\" height=\"160\" rx=\"16\" fill=\"#fbf2e4\"/><g font-family=\"system-ui, sans-serif\" fill=\"#463528\" text-anchor=\"middle\"><path d=\"M60 24v105h258\" fill=\"none\" stroke=\"#7a6554\" stroke-width=\"2\"/><path d=\"M63 124Q150 122 208 84Q267 46 300 24\" fill=\"none\" stroke=\"#4b8e80\" stroke-width=\"4\"/><path d=\"M119 113l153-68\" fill=\"none\" stroke=\"#b47251\" stroke-width=\"2\" stroke-dasharray=\"5 3\"/><path d=\"M189 96l37-24M208 84v44\" fill=\"none\" stroke=\"#51476f\" stroke-width=\"3\"/><circle cx=\"208\" cy=\"84\" r=\"5\" fill=\"#51476f\"/><text x=\"209\" y=\"149\" font-size=\"13\">今</text><text x=\"320\" y=\"148\" font-size=\"13\">時間</text><text x=\"29\" y=\"53\" font-size=\"12\">距離</text></g></svg>","caption":"曲線は進んだ距離。はかる時間を「今」の前後にしぼると、その瞬間の速さに近づきます。"},"29":{"title":"粘土板の数で三角形を描く","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 160\" role=\"img\" aria-label=\"縦119、横120、ななめ169の直角三角形\"><rect width=\"380\" height=\"160\" rx=\"16\" fill=\"#fbf2e4\"/><g font-family=\"system-ui, sans-serif\" fill=\"#463528\" text-anchor=\"middle\"><path d='M50 127V32L146 127Z' fill='#f4d19d' stroke='#895741' stroke-width='3'/><path d='M50 115h12v12' stroke='#895741' stroke-width='2' fill='none'/><text x='29' y='83' font-size='12'>119</text><text x='99' y='145' font-size='12'>120</text><text x='111' y='69' font-size='12'>169</text><rect x='178' y='49' width='177' height='61' rx='9' fill='#f0dfd0'/><text x='267' y='76' font-size='13'>粘土板の1行目から</text><text x='267' y='98' font-size='16'>119²＋120²＝169²</text></g></svg>","caption":"119・120・169は、3・4・5と同じように直角三角形の辺になります。","note":"粘土板の数を現代の数字に換算"},"30":{"title":"同じ大きさの円を2つ描く","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 160\" role=\"img\" aria-label=\"線の両端を中心に同じ半径の円を描き、交点を結ぶと正三角形になる\"><rect width=\"380\" height=\"160\" rx=\"16\" fill=\"#fbf2e4\"/><g font-family=\"system-ui, sans-serif\" fill=\"#463528\" text-anchor=\"middle\"><circle cx='154' cy='96' r='60' fill='none' stroke='#c57751' stroke-width='2' stroke-dasharray='4 4'/><circle cx='214' cy='96' r='60' fill='none' stroke='#64968d' stroke-width='2' stroke-dasharray='4 4'/><path d='M154 96L184 44.04L214 96Z' fill='#ffe1a290' stroke='#695243' stroke-width='3'/><path d='M164 67l8 5m23 0 8-5m-19 25v8' stroke='#695243' stroke-width='2'/><g fill='#695243'><circle cx='154' cy='96' r='4'/><circle cx='214' cy='96' r='4'/><circle cx='184' cy='44.04' r='4'/></g><text x='303' y='69' font-size='13'>3つの辺が</text><text x='303' y='89' font-size='13'>同じ長さ！</text></g></svg>","caption":"線の両端にコンパスの針を置き、線の長さを半径にした円を描きます。上の交点と両端を結ぶと、3辺がどれも円の半径と同じになります。"},"32":{"title":"右へ1、上へ2。点を並べると線になる","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 160\" role=\"img\" aria-label=\"座標の図。原点と右1上2、右2上4を結ぶ直線。現代の例は y=2x。\"><rect x=\"0\" y=\"0\" width=\"380\" height=\"160\" rx=\"8\" fill=\"#faf0e2\"/><g stroke=\"#ddc5a6\" stroke-width=\"1\"><path d=\"M50 27v105M50 27h126\"/><path d=\"M71 27v105M50 48h126\"/><path d=\"M92 27v105M50 69h126\"/><path d=\"M113 27v105M50 90h126\"/><path d=\"M134 27v105M50 111h126\"/></g><path d=\"M176 132H50V19\" fill=\"none\" stroke=\"#795946\" stroke-width=\"2\"/><path d=\"M50 132l56-112\" stroke=\"#a75c46\" stroke-width=\"3\"/><g fill=\"#5b7659\"><circle cx=\"71\" cy=\"90\" r=\"4\"/><circle cx=\"92\" cy=\"48\" r=\"4\"/></g><text x=\"236\" y=\"60\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"18\" font-family=\"system-ui,sans-serif\">右に1 → 上に2</text><text x=\"236\" y=\"94\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"18\" font-family=\"system-ui,sans-serif\">右に2 → 上に4</text><text x=\"236\" y=\"132\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"17\" font-family=\"system-ui,sans-serif\">式で書くと y＝2x</text></svg>","caption":"場所を2つの数で表すと、点の並びを1つの式で表せます。"},"34":{"title":"4つの陸地と7本の橋","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 166\" role=\"img\" aria-label=\"4つの陸地を点で表す。中心につながる橋は5本、ほかの3点につながる橋はそれぞれ3本。\"><rect width=\"380\" height=\"166\" rx=\"14\" fill=\"#faf0e2\"/><g fill=\"none\" stroke=\"#a46a4d\" stroke-width=\"3.3\" stroke-linecap=\"round\"><path d=\"M87 38Q114 38 167 81 M87 38Q147 29 167 81 M87 133Q115 130 167 81 M87 133Q146 142 167 81 M167 81H290 M87 38Q200 0 290 81 M87 133Q200 169 290 81\"/></g><circle cx=\"87\" cy=\"38\" r=\"17\" fill=\"#6d8066\"/><text x=\"87\" y=\"43\" text-anchor=\"middle\" fill=\"#fffaf0\" font-size=\"16\" font-family=\"system-ui\">3</text><circle cx=\"87\" cy=\"133\" r=\"17\" fill=\"#6d8066\"/><text x=\"87\" y=\"138\" text-anchor=\"middle\" fill=\"#fffaf0\" font-size=\"16\" font-family=\"system-ui\">3</text><circle cx=\"167\" cy=\"81\" r=\"17\" fill=\"#6d8066\"/><text x=\"167\" y=\"86\" text-anchor=\"middle\" fill=\"#fffaf0\" font-size=\"16\" font-family=\"system-ui\">5</text><circle cx=\"290\" cy=\"81\" r=\"17\" fill=\"#6d8066\"/><text x=\"290\" y=\"86\" text-anchor=\"middle\" fill=\"#fffaf0\" font-size=\"16\" font-family=\"system-ui\">3</text></svg>","caption":"数字は、その陸地につながる橋の本数。4つの点が全部奇数なので、7本を1回ずつは渡れない。"},"35":{"title":"花びらの広さで数の違いを見る","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 160\" role=\"img\" aria-label=\"同じ角度で大きさの違う3枚の扇形。資料の実測値ではない作例\"><rect width=\"380\" height=\"160\" rx=\"16\" fill=\"#fbf2e4\"/><g font-family=\"system-ui, sans-serif\" fill=\"#463528\" text-anchor=\"middle\"><g transform='translate(103 103)' stroke='#775647' stroke-width='1.5'><path d='M0 0L0 -34A34 34 0 0 1 29.445 17Z' fill='#799eaf'/><path d='M0 0L46.765 27A54 54 0 0 1 -46.765 27Z' fill='#799eaf'/><path d='M0 0L-62.354 36A72 72 0 0 1 0 -72Z' fill='#799eaf'/></g><text x='264' y='65' font-size='15'>ひと月に1枚</text><text x='264' y='90' font-size='15'>面積が広いほど多い</text></g></svg>","caption":"ひと月を花びら1枚で表し、原因は色、人数は面積で見せました。","note":"史料の人数ではない"},"41":{"title":"そとの印を読むと、中がわかる？","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 170\" role=\"img\" aria-label=\"外側に丸い印が3つと長い印が3つ。中には丸い駒3つと棒の形の駒3つ。\"><rect width=\"380\" height=\"170\" rx=\"14\" fill=\"#faf0e2\"/><circle cx=\"88\" cy=\"77\" r=\"50\" fill=\"#d79b70\" stroke=\"#a46e48\" stroke-width=\"2\"/><path d=\"M242 78a50 50 0 1 1 100 0a50 50 0 1 1-100 0Z\" fill=\"#f0c8a2\" stroke=\"#a46e48\" stroke-width=\"4\" stroke-dasharray=\"5 3\"/><circle cx=\"66\" cy=\"64\" r=\"5\" fill=\"none\" stroke=\"#75492f\" stroke-width=\"2\"/><path d=\"M66 83v14\" stroke=\"#75492f\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"270\" cy=\"64\" r=\"7\" fill=\"#a96248\"/><rect x=\"266\" y=\"83\" width=\"8\" height=\"20\" rx=\"3\" fill=\"#ac7755\"/><circle cx=\"88\" cy=\"64\" r=\"5\" fill=\"none\" stroke=\"#75492f\" stroke-width=\"2\"/><path d=\"M88 83v14\" stroke=\"#75492f\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"292\" cy=\"64\" r=\"7\" fill=\"#a96248\"/><rect x=\"288\" y=\"83\" width=\"8\" height=\"20\" rx=\"3\" fill=\"#ac7755\"/><circle cx=\"110\" cy=\"64\" r=\"5\" fill=\"none\" stroke=\"#75492f\" stroke-width=\"2\"/><path d=\"M110 83v14\" stroke=\"#75492f\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"314\" cy=\"64\" r=\"7\" fill=\"#a96248\"/><rect x=\"310\" y=\"83\" width=\"8\" height=\"20\" rx=\"3\" fill=\"#ac7755\"/><text x=\"191\" y=\"83\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"26\" font-family=\"system-ui,sans-serif\">→</text><text x=\"88\" y=\"149\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"15\" font-family=\"system-ui,sans-serif\">そとの しるし</text><text x=\"292\" y=\"149\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"15\" font-family=\"system-ui,sans-serif\">なかの こま</text></svg>","caption":"丸い印が3つ、棒の形の印が3つ。中の駒の数と対応します。","note":"ルーヴル美術館の資料をもとに作図"},"43":{"title":"たて3、よこ4、ななめは？","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 170\" role=\"img\" aria-label=\"高さ3、底辺4、斜辺5の直角三角形。3かける3と4かける4を足すと5かける5になる。\"><rect width=\"380\" height=\"170\" rx=\"14\" fill=\"#faf0e2\"/><path d=\"M79 38v96h128Z\" fill=\"#edd7a8\" stroke=\"#9b5d45\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M79 121h13v13\" fill=\"none\" stroke=\"#76503e\" stroke-width=\"2\"/><text x=\"59\" y=\"86\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"22\" font-family=\"system-ui,sans-serif\">3</text><text x=\"141\" y=\"159\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"22\" font-family=\"system-ui,sans-serif\">4</text><text x=\"155\" y=\"77\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"22\" font-family=\"system-ui,sans-serif\">5</text><text x=\"278\" y=\"70\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"15\" font-family=\"system-ui,sans-serif\">3×3 ＋ 4×4</text><text x=\"278\" y=\"107\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"20\" font-family=\"system-ui,sans-serif\">＝ 5×5</text></svg>","caption":"9と16を合わせると25。5×5と同じになる。"},"44":{"title":"2乗では見つかる。3乗では？","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 160\" role=\"img\" aria-label=\"3の2乗と4の2乗を足すと5の2乗。3乗では3の3乗と4の3乗を足しても5の3乗にはならない。\"><rect x=\"0\" y=\"0\" width=\"380\" height=\"160\" rx=\"8\" fill=\"#faf0e2\"/><rect x=\"22\" y=\"18\" width=\"336\" height=\"53\" rx=\"8\" fill=\"#dee4cf\"/><rect x=\"22\" y=\"87\" width=\"336\" height=\"54\" rx=\"8\" fill=\"#f1d5b9\"/><text x=\"190\" y=\"50\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"22\" font-family=\"system-ui,sans-serif\">3² ＋ 4² ＝ 5²</text><text x=\"190\" y=\"118\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"22\" font-family=\"system-ui,sans-serif\">3³ ＋ 4³ ≠ 5³</text></svg>","caption":"3、4、5では3乗の式は合わない。『どの正の整数でも合わない』と示すには証明が必要。"},"45":{"title":"円を同じ間隔で17に分ける","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 170\" role=\"img\" aria-label=\"円の上の17個の点を同じ間隔に並べ、順番につないだ正17角形。\"><rect width=\"380\" height=\"170\" rx=\"14\" fill=\"#faf0e2\"/><circle cx=\"117\" cy=\"81\" r=\"63\" fill=\"none\" stroke=\"#ab8c6b\" stroke-width=\"1.5\" stroke-dasharray=\"4 3\"/><polygon points=\"117.00,18.00 139.76,22.25 159.44,34.44 173.40,52.92 179.73,75.19 177.60,98.24 167.28,118.97 150.17,134.56 128.58,142.93 105.42,142.93 83.83,134.56 66.72,118.97 56.40,98.24 54.27,75.19 60.60,52.92 74.56,34.44 94.24,22.25\" fill=\"#ead7ab\" fill-opacity=\".48\" stroke=\"#9b5d45\" stroke-width=\"2\"/><circle cx=\"117.00\" cy=\"18.00\" r=\"3\" fill=\"#4c644f\"/><circle cx=\"139.76\" cy=\"22.25\" r=\"3\" fill=\"#4c644f\"/><circle cx=\"159.44\" cy=\"34.44\" r=\"3\" fill=\"#4c644f\"/><circle cx=\"173.40\" cy=\"52.92\" r=\"3\" fill=\"#4c644f\"/><circle cx=\"179.73\" cy=\"75.19\" r=\"3\" fill=\"#4c644f\"/><circle cx=\"177.60\" cy=\"98.24\" r=\"3\" fill=\"#4c644f\"/><circle cx=\"167.28\" cy=\"118.97\" r=\"3\" fill=\"#4c644f\"/><circle cx=\"150.17\" cy=\"134.56\" r=\"3\" fill=\"#4c644f\"/><circle cx=\"128.58\" cy=\"142.93\" r=\"3\" fill=\"#4c644f\"/><circle cx=\"105.42\" cy=\"142.93\" r=\"3\" fill=\"#4c644f\"/><circle cx=\"83.83\" cy=\"134.56\" r=\"3\" fill=\"#4c644f\"/><circle cx=\"66.72\" cy=\"118.97\" r=\"3\" fill=\"#4c644f\"/><circle cx=\"56.40\" cy=\"98.24\" r=\"3\" fill=\"#4c644f\"/><circle cx=\"54.27\" cy=\"75.19\" r=\"3\" fill=\"#4c644f\"/><circle cx=\"60.60\" cy=\"52.92\" r=\"3\" fill=\"#4c644f\"/><circle cx=\"74.56\" cy=\"34.44\" r=\"3\" fill=\"#4c644f\"/><circle cx=\"94.24\" cy=\"22.25\" r=\"3\" fill=\"#4c644f\"/><text x=\"274\" y=\"69\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"17\" font-family=\"system-ui,sans-serif\">円の上に 17の点</text><text x=\"274\" y=\"102\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"15\" font-family=\"system-ui,sans-serif\">順番に線で つなぐ</text></svg>","caption":"ガウスは、目盛りのない定規とコンパスで、この17の点を作れると示しました。"},"46":{"title":"3時と15時は、同じところ","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 166\" role=\"img\" aria-label=\"時計の3の位置を短い針が指す。3時と15時はどちらも3の位置。\"><rect width=\"380\" height=\"166\" rx=\"14\" fill=\"#faf0e2\"/><circle cx=\"101\" cy=\"80\" r=\"56\" fill=\"#f2dfba\" stroke=\"#9b674d\" stroke-width=\"2\"/><path d=\"M101 80H133\" stroke=\"#657d65\" stroke-width=\"5\" stroke-linecap=\"round\"/><circle cx=\"101\" cy=\"80\" r=\"4\" fill=\"#657d65\"/><text x=\"101\" y=\"41\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"15\" font-family=\"system-ui,sans-serif\">12</text><text x=\"145\" y=\"85\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"15\" font-family=\"system-ui,sans-serif\">3</text><text x=\"101\" y=\"126\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"15\" font-family=\"system-ui,sans-serif\">6</text><text x=\"56\" y=\"85\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"15\" font-family=\"system-ui,sans-serif\">9</text><text x=\"266\" y=\"64\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"17\" font-family=\"system-ui,sans-serif\">3 ＝ 0×12 ＋ 3</text><text x=\"266\" y=\"104\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"17\" font-family=\"system-ui,sans-serif\">15 ＝ 1×12 ＋ 3</text></svg>","caption":"12で割った余りは、どちらも3。時計の針が一周すると同じ数字を指す。"},"50":{"title":"別々の数学をつないで証明する","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 160\" role=\"img\" aria-label=\"楕円曲線とモジュラー形式をつないで、フェルマーの最終定理の証明へ\"><rect width=\"380\" height=\"160\" rx=\"16\" fill=\"#fbf2e4\"/><g font-family=\"system-ui, sans-serif\" fill=\"#463528\" text-anchor=\"middle\"><rect x='22' y='23' width='134' height='48' rx='11' fill='#e0ede1'/><rect x='224' y='23' width='134' height='48' rx='11' fill='#f7dfaa'/><text x='89' y='52' font-size='15'>楕円曲線</text><text x='291' y='52' font-size='15'>モジュラー形式</text><path d='M160 47h60m-13-6 13 6-13 6m-34-12-13 6 13 6M190 64v30m-5-6 5 6 5-6' stroke='#8d6040' stroke-width='2.5' fill='none'/><rect x='76' y='103' width='228' height='44' rx='11' fill='#f3d8cd'/><text x='190' y='130' font-size='15'>フェルマーの最終定理を証明</text></g></svg>","caption":"フェルマーの式に答えがあると、結びつくはずの曲線が結びつかなくなります。この食い違いから、答えはないと分かります。","note":"証明の概略"},"54":{"title":"赤と黒を1本ずつ合わせよう","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 164\" role=\"img\" aria-label=\"赤い棒が2本と黒い棒が3本。赤と黒を1本ずつ取り除くと、黒が1本残る。\"><rect width=\"380\" height=\"164\" rx=\"12\" fill=\"#faf0e2\"/><g stroke-linecap=\"round\" stroke-width=\"9\"><path d=\"M58 35v58m25-58v58\" stroke=\"#a34031\"/><path d=\"M149 35v58m24-58v58m24-58v58m112-58v58\" stroke=\"#493a36\"/></g><g text-anchor=\"middle\" fill=\"#56352c\" font-size=\"15\"><text x=\"70\" y=\"126\">＋2</text><text x=\"174\" y=\"126\">−3</text><text x=\"252\" y=\"72\" font-size=\"22\">→</text><text x=\"309\" y=\"126\">−1</text></g></svg>","caption":"赤と黒を1本ずつ取ると、黒が1本残る。"},"55":{"title":"欠けた角を足すと、正方形になる","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 164\" role=\"img\" aria-label=\"左上に元の正方形。右と下に幅5の長方形を置き、右下に5かける5の角を足す。\"><rect width=\"380\" height=\"164\" rx=\"12\" fill=\"#faf0e2\"/><g stroke=\"#694834\" stroke-width=\"1.5\"><path d=\"M24 21h42v42H24z\" fill=\"#a9b899\"/><path d=\"M66 21h70v42H66zm-42 42h42v70H24z\" fill=\"#dbb891\"/><path d=\"M66 63h70v70H66z\" fill=\"#fae8d1\" stroke-dasharray=\"4 4\"/><path d=\"M238 21h42v42h-42z\" fill=\"#a9b899\"/><path d=\"M280 21h70v42h-70zm-42 42h42v70h-42z\" fill=\"#dbb891\"/><path d=\"M280 63h70v70h-70z\" fill=\"#bd7254\"/></g><g fill=\"#56352c\" font-size=\"14\" text-anchor=\"middle\"><text x=\"176\" y=\"46\">＋25</text><text x=\"186\" y=\"86\" font-size=\"23\">→</text><text x=\"80\" y=\"153\">面積39</text><text x=\"295\" y=\"153\">面積64</text></g><text x=\"314\" y=\"103\" text-anchor=\"middle\" fill=\"#fff9ed\" font-size=\"16\">5×5</text></svg>","caption":"面積は39＋25＝64。1辺は8なので、もとの1辺は8−5＝3。"},"56":{"title":"次の数は、となりの2つを足す","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 164\" role=\"img\" aria-label=\"1、1、2、3、5、8、13。5と8を足すと13。\"><rect width=\"380\" height=\"164\" rx=\"12\" fill=\"#faf0e2\"/><g fill=\"#eed5af\"><rect x=\"12\" y=\"45\" width=\"43\" height=\"44\" rx=\"8\"/><rect x=\"63\" y=\"45\" width=\"43\" height=\"44\" rx=\"8\"/><rect x=\"114\" y=\"45\" width=\"43\" height=\"44\" rx=\"8\"/><rect x=\"165\" y=\"45\" width=\"43\" height=\"44\" rx=\"8\"/></g><g fill=\"#d9e1cb\"><rect x=\"216\" y=\"45\" width=\"43\" height=\"44\" rx=\"8\"/><rect x=\"267\" y=\"45\" width=\"43\" height=\"44\" rx=\"8\"/></g><rect x=\"318\" y=\"45\" width=\"49\" height=\"44\" rx=\"8\" fill=\"#ba7354\"/><g text-anchor=\"middle\" font-size=\"19\" fill=\"#51372c\"><text x=\"33\" y=\"73\">1</text><text x=\"84\" y=\"73\">1</text><text x=\"135\" y=\"73\">2</text><text x=\"186\" y=\"73\">3</text><text x=\"237\" y=\"73\">5</text><text x=\"288\" y=\"73\">8</text><text x=\"342\" y=\"73\" fill=\"#fff9ed\">13</text><text x=\"290\" y=\"124\">5 ＋ 8 ＝ 13</text></g></svg>","caption":"5＋8＝13。その次は8＋13で21。"},"57":{"title":"サイコロを3つの数で見る","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 164\" role=\"img\" aria-label=\"サイコロの図。角8、辺12、面6なので、角引く辺足す面は2。\"><rect width=\"380\" height=\"164\" rx=\"12\" fill=\"#faf0e2\"/><g stroke=\"#805840\" stroke-width=\"2.5\" stroke-linejoin=\"round\"><path d=\"M48 52l37-24h73l-38 24z\" fill=\"#ecc78d\"/><path d=\"M120 52l38-24v73l-38 25z\" fill=\"#bc765b\"/><path d=\"M48 52h72v74H48z\" fill=\"#f4dbb5\"/></g><path d=\"M85 28v73m0 0-37 25m37-25h73\" fill=\"none\" stroke=\"#805840\" stroke-dasharray=\"4 4\" opacity=\".58\"/><g fill=\"#526847\"><circle cx=\"85\" cy=\"101\" r=\"3\" opacity=\".6\"/><circle cx=\"48\" cy=\"52\" r=\"4\"/><circle cx=\"120\" cy=\"52\" r=\"4\"/><circle cx=\"48\" cy=\"126\" r=\"4\"/><circle cx=\"120\" cy=\"126\" r=\"4\"/><circle cx=\"85\" cy=\"28\" r=\"4\"/><circle cx=\"158\" cy=\"28\" r=\"4\"/><circle cx=\"158\" cy=\"101\" r=\"4\"/></g><g fill=\"#56352c\" font-size=\"18\"><text x=\"200\" y=\"46\">角 8</text><text x=\"245\" y=\"46\">辺 12</text><text x=\"311\" y=\"46\">面 6</text><text x=\"201\" y=\"98\" font-size=\"23\">8 − 12 ＋ 6 ＝ 2</text></g></svg>","caption":"奥に隠れている角や辺も数えると、角8・辺12・面6。"},"58":{"title":"素数のブロックで数をつくる","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 170\" role=\"img\" aria-label=\"2と2と3をかけると12。2と3と3をかけると18。\"><rect width=\"380\" height=\"170\" rx=\"14\" fill=\"#faf0e2\"/><rect x=\"25\" y=\"32\" width=\"43\" height=\"38\" rx=\"7\" fill=\"#d8e1c9\"/><text x=\"46\" y=\"57\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"20\" font-family=\"system-ui,sans-serif\">2</text><text x=\"78\" y=\"57\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"16\" font-family=\"system-ui,sans-serif\">×</text><rect x=\"90\" y=\"32\" width=\"43\" height=\"38\" rx=\"7\" fill=\"#d8e1c9\"/><text x=\"111\" y=\"57\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"20\" font-family=\"system-ui,sans-serif\">2</text><text x=\"143\" y=\"57\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"16\" font-family=\"system-ui,sans-serif\">×</text><rect x=\"155\" y=\"32\" width=\"43\" height=\"38\" rx=\"7\" fill=\"#efd1aa\"/><text x=\"176\" y=\"57\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"20\" font-family=\"system-ui,sans-serif\">3</text><text x=\"226\" y=\"57\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"20\" font-family=\"system-ui,sans-serif\">＝</text><text x=\"292\" y=\"57\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"24\" font-family=\"system-ui,sans-serif\">12</text><rect x=\"25\" y=\"98\" width=\"43\" height=\"38\" rx=\"7\" fill=\"#d8e1c9\"/><text x=\"46\" y=\"123\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"20\" font-family=\"system-ui,sans-serif\">2</text><text x=\"78\" y=\"123\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"16\" font-family=\"system-ui,sans-serif\">×</text><rect x=\"90\" y=\"98\" width=\"43\" height=\"38\" rx=\"7\" fill=\"#efd1aa\"/><text x=\"111\" y=\"123\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"20\" font-family=\"system-ui,sans-serif\">3</text><text x=\"143\" y=\"123\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"16\" font-family=\"system-ui,sans-serif\">×</text><rect x=\"155\" y=\"98\" width=\"43\" height=\"38\" rx=\"7\" fill=\"#efd1aa\"/><text x=\"176\" y=\"123\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"20\" font-family=\"system-ui,sans-serif\">3</text><text x=\"226\" y=\"123\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"20\" font-family=\"system-ui,sans-serif\">＝</text><text x=\"292\" y=\"123\" text-anchor=\"middle\" fill=\"#52372c\" font-size=\"24\" font-family=\"system-ui,sans-serif\">18</text></svg>","caption":"同じ2や3でも、使う個数が変わると別の数ができる。"},"59":{"title":"砂が集まる線を見てみよう","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 166\" role=\"img\" aria-label=\"左は砂がばらばら。右はゆれの小さい線に沿って砂が集まる。\"><rect width=\"380\" height=\"166\" rx=\"14\" fill=\"#faf0e2\"/><rect x=\"38\" y=\"22\" width=\"100\" height=\"100\" rx=\"7\" fill=\"#6b7883\"/><rect x=\"241\" y=\"22\" width=\"100\" height=\"100\" rx=\"7\" fill=\"#6b7883\"/><circle cx=\"44\" cy=\"28\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"87\" cy=\"57\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"130\" cy=\"86\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"84\" cy=\"115\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"127\" cy=\"55\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"81\" cy=\"84\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"124\" cy=\"113\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"78\" cy=\"53\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"121\" cy=\"82\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"75\" cy=\"111\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"118\" cy=\"51\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"72\" cy=\"80\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"115\" cy=\"109\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"69\" cy=\"49\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"112\" cy=\"78\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"66\" cy=\"107\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"109\" cy=\"47\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"63\" cy=\"76\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"106\" cy=\"105\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"60\" cy=\"45\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"103\" cy=\"74\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"57\" cy=\"103\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"100\" cy=\"43\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"54\" cy=\"72\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"97\" cy=\"101\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"51\" cy=\"41\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"94\" cy=\"70\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"48\" cy=\"99\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"91\" cy=\"39\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"45\" cy=\"68\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"88\" cy=\"97\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"131\" cy=\"37\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"85\" cy=\"66\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"128\" cy=\"95\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"82\" cy=\"35\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"125\" cy=\"64\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"79\" cy=\"93\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"122\" cy=\"33\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"76\" cy=\"62\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"119\" cy=\"91\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"73\" cy=\"31\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"116\" cy=\"60\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"70\" cy=\"89\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"113\" cy=\"29\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"67\" cy=\"58\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"110\" cy=\"87\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"251\" cy=\"32\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"331\" cy=\"32\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"255.3\" cy=\"36.3\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"326.7\" cy=\"36.3\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"259.6\" cy=\"40.6\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"322.4\" cy=\"40.6\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"263.9\" cy=\"44.9\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"318.1\" cy=\"44.9\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"268.2\" cy=\"49.2\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"313.8\" cy=\"49.2\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"272.5\" cy=\"53.5\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"309.5\" cy=\"53.5\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"276.8\" cy=\"57.8\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"305.2\" cy=\"57.8\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"281.1\" cy=\"62.099999999999994\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"300.9\" cy=\"62.099999999999994\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"285.4\" cy=\"66.4\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"296.6\" cy=\"66.4\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"289.7\" cy=\"70.69999999999999\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"292.3\" cy=\"70.69999999999999\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"294\" cy=\"75\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"288\" cy=\"75\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"298.3\" cy=\"79.3\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"283.7\" cy=\"79.3\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"302.6\" cy=\"83.6\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"279.4\" cy=\"83.6\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"306.9\" cy=\"87.9\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"275.1\" cy=\"87.9\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"311.2\" cy=\"92.19999999999999\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"270.8\" cy=\"92.19999999999999\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"315.5\" cy=\"96.5\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"266.5\" cy=\"96.5\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"319.8\" cy=\"100.8\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"262.2\" cy=\"100.8\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"324.1\" cy=\"105.1\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"257.9\" cy=\"105.1\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"328.4\" cy=\"109.39999999999999\" r=\"1.65\" fill=\"#f9dca8\"/><circle cx=\"253.60000000000002\" cy=\"109.39999999999999\" r=\"1.65\" fill=\"#f9dca8\"/><text x=\"190\" y=\"74\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"25\" font-family=\"system-ui,sans-serif\">→</text><text x=\"89\" y=\"146\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"15\" font-family=\"system-ui,sans-serif\">ゆらす前</text><text x=\"291\" y=\"146\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"15\" font-family=\"system-ui,sans-serif\">ゆらした後</text></svg>","caption":"砂は、ゆれの小さい線に集まります。"},"60":{"title":"足す分は、どんどん小さくなる","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 160\" role=\"img\" aria-label=\"1、4分の1、9分の1、16分の1を足しつづけると、およそ1.645に近づく。\"><rect x=\"0\" y=\"0\" width=\"380\" height=\"160\" rx=\"8\" fill=\"#faf0e2\"/><rect x=\"20\" y=\"27\" width=\"55\" height=\"39\" rx=\"8\" fill=\"#edcda0\"/><text x=\"47\" y=\"53\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"17\" font-family=\"system-ui,sans-serif\">1</text><text x=\"86\" y=\"52\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"17\" font-family=\"system-ui,sans-serif\">＋</text><rect x=\"100\" y=\"27\" width=\"55\" height=\"39\" rx=\"8\" fill=\"#d2dec8\"/><text x=\"127\" y=\"53\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"17\" font-family=\"system-ui,sans-serif\">1/4</text><text x=\"166\" y=\"52\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"17\" font-family=\"system-ui,sans-serif\">＋</text><rect x=\"180\" y=\"27\" width=\"55\" height=\"39\" rx=\"8\" fill=\"#efdabb\"/><text x=\"207\" y=\"53\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"17\" font-family=\"system-ui,sans-serif\">1/9</text><text x=\"246\" y=\"52\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"17\" font-family=\"system-ui,sans-serif\">＋</text><rect x=\"260\" y=\"27\" width=\"55\" height=\"39\" rx=\"8\" fill=\"#eadcce\"/><text x=\"287\" y=\"53\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"17\" font-family=\"system-ui,sans-serif\">1/16</text><text x=\"326\" y=\"52\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"17\" font-family=\"system-ui,sans-serif\">＋</text><text x=\"360\" y=\"52\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"15\" font-family=\"system-ui,sans-serif\">…</text><text x=\"190\" y=\"109\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"21\" font-family=\"system-ui,sans-serif\">近づく数 ＝ π² ÷ 6</text><text x=\"190\" y=\"136\" text-anchor=\"middle\" fill=\"#54372b\" font-size=\"15\" font-family=\"system-ui,sans-serif\">約 1.645</text></svg>","caption":"分数をいくら足しても、和は約1.645に近づいていきます。"},"61":{"title":"黄色い本を、くるっと裏返す","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 160\" role=\"img\" aria-label=\"左に黄色い表紙。右にフェルマーの問いがある裏表紙\"><rect width=\"380\" height=\"160\" rx=\"16\" fill=\"#fbf2e4\"/><g font-family=\"system-ui, sans-serif\" fill=\"#463528\" text-anchor=\"middle\"><rect x='36' y='22' width='119' height='105' rx='8' fill='#f6cc55' stroke='#80602d' stroke-width='2'/><path d='M48 22V127' stroke='#aa7333' stroke-width='3'/><text x='100' y='68' font-size='15'>黄色い本</text><text x='100' y='89' font-size='11'>おもて</text><path d='M169 70h37l-9-8m9 8-9 8' stroke='#8d6040' fill='none' stroke-width='2.5'/><rect x='222' y='22' width='124' height='105' rx='8' fill='#ffe494' stroke='#80602d' stroke-width='2'/><text x='284' y='63' font-size='15'>3乗以上でも？</text><text x='284' y='87' font-size='14'>a³＋b³＝c³</text><text x='284' y='146' font-size='11'>うら</text></g></svg>","caption":"ワイルズは本の裏表紙で、フェルマーの問いに出会いました。","note":"表紙のイメージ"},"62":{"title":"ずれを四角の面積にする","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 160\" role=\"img\" aria-label=\"測った値が4・6の例。予想4の面積は0と4、予想5の面積は1と1\"><rect width=\"380\" height=\"160\" rx=\"16\" fill=\"#fbf2e4\"/><g font-family=\"system-ui, sans-serif\" fill=\"#463528\" text-anchor=\"middle\"><text x='190' y='23' font-size='14'>測った値：4 と 6</text><rect x='23' y='36' width='158' height='111' rx='9' fill='#f8e0c9'/><rect x='199' y='36' width='158' height='111' rx='9' fill='#dceade'/><text x='102' y='56' font-size='14'>予想が 4 なら</text><text x='278' y='56' font-size='14'>予想が 5 なら</text><text x='69' y='92' font-size='13'>0</text><rect x='102' y='68' width='42' height='42' fill='#efb07b' stroke='#8e6040'/><path d='M123 68v42m-21-21h42' stroke='#8e6040'/><rect x='242' y='79' width='21' height='21' fill='#a9cdb6' stroke='#517960'/><rect x='293' y='79' width='21' height='21' fill='#a9cdb6' stroke='#517960'/><text x='102' y='134' font-size='14'>0＋4＝4</text><text x='278' y='134' font-size='14'>1＋1＝2</text></g></svg>","caption":"予想が4なら、ずれの四角の面積は0と4。予想が5なら1と1で、合計が小さくなります。"},"63":{"title":"同じ時刻に、影をくらべる","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 160\" role=\"img\" aria-label=\"高さ1メートルの棒の影は2メートル。高さ不明の物の影は6メートル。\"><rect width=\"380\" height=\"160\" rx=\"16\" fill=\"#fbf2e4\"/><g font-family=\"system-ui, sans-serif\" fill=\"#463528\" text-anchor=\"middle\"><path d=\"M33 111h67m-67 0V77.5m0 0 67 33.5M161 111h201m-201 0V10.5m0 0 201 100.5\" fill=\"none\" stroke=\"#8b5e48\" stroke-width=\"3\"/><text x=\"62\" y=\"77\" font-size=\"14\">1 m</text><text x=\"71\" y=\"138\" font-size=\"14\">影 2 m</text><text x=\"182\" y=\"52\" font-size=\"15\">？</text><text x=\"257\" y=\"138\" font-size=\"14\">影 6 m</text></g></svg>","caption":"ピラミッドの影の長さは、頂上の真下から影の先までです。"},"64":{"title":"円を内と外からはさむ","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 160\" role=\"img\" aria-label=\"円を内接する六角形と外接する六角形ではさむ\"><rect width=\"380\" height=\"160\" rx=\"16\" fill=\"#fbf2e4\"/><g font-family=\"system-ui, sans-serif\" fill=\"#463528\" text-anchor=\"middle\"><polygon points=\"176,20 228,50 228,110 176,140 124,110 124,50\" fill=\"none\" stroke=\"#ad7559\" stroke-width=\"3\"/><circle cx=\"176\" cy=\"80\" r=\"52\" fill=\"none\" stroke=\"#51476f\" stroke-width=\"3\"/><polygon points=\"176,28 221,54 221,106 176,132 131,106 131,54\" fill=\"none\" stroke=\"#388174\" stroke-width=\"2\"/><path d=\"M102 48h25m130 61h-39\" stroke=\"#97775e\" stroke-width=\"2\"/><text x=\"77\" y=\"45\" font-size=\"14\">外側</text><text x=\"280\" y=\"108\" font-size=\"14\">内側</text><text x=\"65\" y=\"142\" font-size=\"12\">図は六角形</text></g></svg>","caption":"円周の長さは、内側の六角形の周りより長く、外側の六角形の周りより短い。アルキメデスは96角形まで計算しました。"},"65":{"title":"分からない数に、目印をつける","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 380 160\" role=\"img\" aria-label=\"四角たす三角は10。三角は4。四角たす4は10になる。\"><rect width=\"380\" height=\"160\" rx=\"16\" fill=\"#fbf2e4\"/><g font-family=\"system-ui, sans-serif\" fill=\"#463528\" text-anchor=\"middle\"><rect x=\"30\" y=\"39\" width=\"132\" height=\"62\" rx=\"10\" fill=\"#f4d4a6\"/><rect x=\"221\" y=\"39\" width=\"131\" height=\"62\" rx=\"10\" fill=\"#dbebdf\"/><text x=\"96\" y=\"78\" font-size=\"24\">□＋△＝10</text><text x=\"287\" y=\"78\" font-size=\"24\">□＋4＝10</text><path d=\"M173 69h36l-7-7m7 7-7 7\" fill=\"none\" stroke=\"#a37248\" stroke-width=\"2\"/><text x=\"99\" y=\"129\" font-size=\"15\">△＝4を使う</text><text x=\"289\" y=\"129\" font-size=\"15\">□はいくつ？</text></g></svg>","caption":"分かっている数で置き換えると、分からない数を減らせます。","note":"現代の作例"}};
function walkthrough(id){
  const d=mathWalkthrough[id];if(!d)return null;
  const f=el("figure",undefined,"story-picture"),doc=new DOMParser().parseFromString(d.svg,"image/svg+xml");
  f.append(diagramHeading(d.title,d.note),document.importNode(doc.documentElement,true),el("figcaption",d.caption));
  return f;
}
function storyDiagram(spec){
  if(!spec||!/^assets\/images\/stories\/(?:math|communication|tools)\/story-\d+\.svg$/.test(spec.src))return null;
  const fig=el("figure",undefined,"story-picture");
  const img=el("img",undefined,"story-diagram");
  img.src=spec.src;img.alt=spec.alt;img.width=400;img.height=174;
  fig.append(diagramHeading(spec.title,spec.note),img,el("figcaption",spec.caption));
  return fig;
}
function storyRoute(entry,id){
  const heading=el("h3",entry.label);
  heading.id="story-route-heading-"+entry.id;
  const nav=el("nav",undefined,"story-route");
  nav.setAttribute("aria-labelledby",heading.id);
  const list=el("ol",undefined,"route-steps");
  for(const storyId of entry.route){
    const story=byId.get(storyId);
    if(!story)continue;
    const item=el("li");
    const step=bt(story.title.split("：")[0],()=>openStory(storyId),"pill");
    if(storyId===id)step.setAttribute("aria-current","step");
    item.append(step);list.append(item);
  }
  nav.append(heading,list);
  return nav;
}
const summaryPersonLinks={
  192:{"ナポレオン":"napoleon"},
  187:{"ナポレオン":"napoleon"},
  188:{"チンギス・カン":"chinggis-khan","テムジン":"chinggis-khan"},
  190:{"メンデル":"mendel"},
  191:{"ダーウィン":"darwin"},
  123:{"アームストロング":"neil-armstrong","オルドリン":"buzz-aldrin","コリンズ":"michael-collins"}
};
function storySummary(n){
  const summary=el("p",n.summary,"summary"), people=summaryPersonLinks[n.id];
  if(!people)return summary;
  const names=new RegExp("("+Object.keys(people).join("|")+")","g");
  summary.replaceChildren(...n.summary.split(names).map(part=>{
    if(!Object.hasOwn(people,part))return part;
    const link=el("a",part);
    link.href="person-"+people[part]+".html";
    return link;
  }));
  return summary;
}
function drawDetails(n){
  const view=$("details");view.replaceChildren();
  const actions=el("div",undefined,"story-navigation");
  actions.append(bt("↑ マップに戻る",returnToMap,"map-return"));
  view.append(actions);
  const story=el("div",undefined,"story");
  if(artFor[n.art]){
    const img=el("img",undefined,"specimen");img.alt="";img.src=artFor[n.art];img.width=140;img.height=140;story.append(img);
  }
  const copy=el("div",undefined,"copy"),tags=el("div",undefined,"tags");
  for(const cid of n.categories){const c=getCat(cid);const tag=el("span",c.label,"tag");tag.style.setProperty("--tone",paintColors[c.id]??c.color);tags.append(tag)}
  if(n.post)tags.append(el("span","なぜ人類の投稿","tag post"));
  const title=el("h2",n.title);title.id="story-title";title.tabIndex=-1;
  copy.append(tags,title,el("p",[n.era,n.place].filter(Boolean).join(" ・ "),"meta"));
  for(const entry of model.featured){
    if(entry.showRoute&&entry.route?.includes(n.id))copy.append(storyRoute(entry,n.id));
  }
  const picture=storyDiagram(n.diagram)||pictureFor(n.id)||walkthrough(n.id);if(picture)copy.append(picture);
  if(n.id===49)copy.append(HistoryGuide.link({href:"galois-root-symmetry.html",kind:"math",title:"ガロアの発見を図でくわしく見る",description:"三角形と、解どうしの入れ替えを比べる"}));
  copy.append(storySummary(n));
  copy.append(HistoryGuide.link({href:"stories/"+(n.page??"story-"+n.id)+"/",kind:"book",title:"個別ページで読む",description:n.title}));
  if(n.videos?.length){
    const section=el("section",undefined,"story-video"),h=el("h3","動画で見る");
    h.id="story-video-heading";section.setAttribute("aria-labelledby",h.id);
    const list=el("ul",undefined,"guide-list");
    for(const v of n.videos){
      const links=[];
      if(/^[A-Za-z0-9_-]{11}$/.test(v.youtubeId)){
        links.push(["https://www.youtube.com/shorts/"+v.youtubeId,"YouTubeで動画を見る","video"]);
      }
      if(/^https:\/\/www\.instagram\.com\/reel\/[A-Za-z0-9_-]+\/$/.test(v.instagramUrl)){
        links.push([v.instagramUrl,"Instagramでリールを見る","instagram"]);
      }
      for(const [href,description,kind] of links){
        const li=el("li");
        li.append(HistoryGuide.link({href,kind,title:v.label,description,external:true}));
        list.append(li);
      }
    }
    if(list.childElementCount){section.append(h,list);copy.append(section);}
  }
  const people=peopleForStory(n.id);if(people)copy.append(people);
  if(n.sources?.length){
    const list=el("ul");
    for(const s of n.sources){const l=el("li"),a=el("a",s.label);if(!/^https:\/\//i.test(s.url))continue;a.href=s.url;a.target="_blank";a.rel="noopener noreferrer";l.append(a);list.append(l)}
    if(list.childElementCount){
      const refs=HistoryGuide.fold({kind:"source",title:"出典を見る",description:"選んだ話の参考資料",body:list});
      refs.classList.add("story-guide-sources");copy.append(refs);
    }
  }
  story.append(copy);view.append(story);
  const rs=el("section",undefined,"routes");
  rs.append(el("h3","なぜつながる？"),el("p","関連する話を選んで、つながりをたどる。","why"));
  const groups=[
    {label:"この話より前",items:[]},
    {label:"同じ年ごろ",items:[]},
    {label:"この話より後",items:[]}
  ];
  const related=links(n.id).map(edge=>({edge,other:byId.get(neighbor(edge,n.id))}));
  related.sort((a,b)=>sort(a.other,b.other));
  for(const item of related)groups[1+Math.sign(item.other.sortYear-n.sortYear)].items.push(item);
  if(!related.length)rs.append(el("p","この話のつながりは、これから追加します。","why"));
  for(const {label,items} of groups){
    if(!items.length)continue;
    const section=el("section");
    const heading=el("h4",label);
    const rows=el("div",undefined,"connection-list");
    for(const {edge,other} of items){
      const b=bt(undefined,()=>openStory(other.id),"linkcard");b.dataset.target=other.id;
      b.append(el("span",linkKind(edge)+" · "+edge.short,"relation-name "+edge.kind),el("b",other.title),el("small",other.era),el("small",edge.label));
      rows.append(b);
    }
    section.append(heading,rows);rs.append(section);
  }
  view.append(rs);
  const bottom=el("nav",undefined,"bottom");bottom.setAttribute("aria-label","閲覧履歴と共有");
  const previous=bt("‹ ひとつ前へ",back);previous.id="previous";previous.disabled=!state.trail.length;
  const share=bt("この話のリンクをコピー",async()=>{
    const url=new URL(hash(n.id),location.href).href;
    try{await navigator.clipboard.writeText(url);notice.textContent="リンクをコピーしました。"}
    catch{notice.replaceChildren(el("label","この話のリンク："));const i=el("input");i.readOnly=true;i.value=url;i.setAttribute("aria-label","この話のリンク");notice.append(i);i.select()}
  });
  const notice=el("span",undefined,"copy-status");notice.setAttribute("role","status");
  bottom.append(previous,bt("↑ マップに戻る",returnToMap),share,notice);view.append(bottom);
}
function measure(){
  w=d.clientWidth||1;h=d.clientHeight||1;
  g.setAttribute("viewBox","0 0 "+w+" "+h);draw();
}
function setZoom(mult){
  const k=clamp(view.k*mult,.7,4.5),ky=clamp(view.ky*k/view.k,.7,4.5);
  activeBand=null;
  if(current()&&categoryMatches(current()))animate(current().x,current().y,k);
  else animate(view.x,view.y,k,true,ky);
}
function bindPinch(surface, camera, redraw, halt){
  let mode=null, start=null;
  function anchor(x,y,old){
    const r=surface.getBoundingClientRect();
    let px=Number.isFinite(x)&&x>=r.left&&x<=r.right?(x-r.left)/r.width:.5;
    let py=Number.isFinite(y)&&y>=r.top&&y<=r.bottom?(y-r.top)/r.height:.5;
    return {px,py,wx:old.x+(px-.5)/old.k,wy:old.y+(py-.5)/old.ky,k:old.k,ky:old.ky};
  }
  function zoom(base,k,px=base.px,py=base.py){
    if(!Number.isFinite(k)||k<=0)return;
    k=clamp(k,.7,4.5);
    const ky=clamp(base.ky*k/base.k,.7,4.5);
    Object.assign(camera,{k,ky,x:base.wx-(px-.5)/k,y:base.wy-(py-.5)/ky});redraw();
  }
  // Chromium/Firefox on macOS represent a trackpad pinch as a Ctrl-modified wheel event.
  surface.addEventListener("wheel",e=>{
    if(!e.ctrlKey||!e.cancelable)return;
    e.preventDefault();
    if(mode)return;
    halt();
    const factor=e.deltaMode===1?16:e.deltaMode===2?100:1;
    const rate=Math.exp(clamp(-e.deltaY*factor*.012,-.6,.6));
    const a=anchor(e.clientX,e.clientY,camera);zoom(a,a.k*rate);
  },{passive:false});
  // Safari emits cumulative scales relative to gesturestart.
  surface.addEventListener("gesturestart",e=>{
    if(e.cancelable)e.preventDefault();
    if(mode==="touch")return;
    halt();
    mode="safari";start=anchor(e.clientX,e.clientY,camera);
  },{passive:false});
  surface.addEventListener("gesturechange",e=>{
    if(e.cancelable)e.preventDefault();
    if(mode==="safari"&&start)zoom(start,start.k*e.scale);
  },{passive:false});
  surface.addEventListener("gestureend",e=>{
    if(e.cancelable)e.preventDefault();
    if(mode==="safari"){mode=null;start=null}
  },{passive:false});
  const touchData=ts=>{
    const a=ts[0],b=ts[1];
    return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,dist:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
  };
  surface.addEventListener("touchstart",e=>{
    if(e.touches.length!==2)return;
    if(e.cancelable)e.preventDefault();
    const p=touchData(e.touches);if(p.dist<1)return;
    halt();mode="touch";start={...anchor(p.x,p.y,camera),dist:p.dist};
  },{passive:false});
  surface.addEventListener("touchmove",e=>{
    if(mode!=="touch"||e.touches.length!==2||!start)return;
    if(e.cancelable)e.preventDefault();
    const p=touchData(e.touches),point=anchor(p.x,p.y,camera);
    zoom(start,start.k*p.dist/start.dist,point.px,point.py);
  },{passive:false});
  function end(e){if(mode==="touch"&&e.touches.length<2){mode=null;start=null}}
  surface.addEventListener("touchend",end,{passive:true});surface.addEventListener("touchcancel",end,{passive:true});
}
function setInput(){
  bindPinch(d,view,draw,()=>{
    activeBand=null;cancelAnimationFrame(frame);frame=0;
    if(drag&&d.hasPointerCapture(drag.id))d.releasePointerCapture(drag.id);
    if(drag){drag=null;suppressClick=true;d.classList.remove("dragging")}
  });
  const search=$("story-search");
  search.disabled=false;
  const searchFor=(q,first=false)=>{
    if(q===state.q)return;
    state.q=q;state.id=null;state.trail=[];
    drawControls();drawIntro();url(first);go();
    $("selection-status").textContent=hasSearch()?"該当する話は"+matchingStories().length+"話です。":"検索を解除しました。";
  };
  search.addEventListener("input",e=>{if(!e.isComposing)searchFor(search.value,!hasSearch())});
  search.addEventListener("compositionend",()=>searchFor(search.value,!hasSearch()));
  search.addEventListener("keydown",e=>{if(e.key==="Escape"&&!e.isComposing&&search.value){e.preventDefault();searchFor("",true);}});
  $("search-clear").onclick=()=>{searchFor("",true);search.focus();};
  for(const button of document.querySelectorAll("[data-timeline]")){
    button.disabled=false;
    button.onclick=()=>{
      const next=button.dataset.timeline;
      if(!Object.hasOwn(TIMELINES,next)||next===state.timeline)return;
      state.timeline=next;activeBand=null;
      url();drawControls();go(false);
      $("selection-status").textContent=button.textContent+"の年表を表示しました。";
    };
  }
  $("timeline-jump").onchange=e=>{
    if(e.target.value===""){go();return;}
    const band=bands[Number(e.target.value)];
    if(band){
      if(activeBand===band)activeBand=null;
      focusBand(band);
    }
  };
  $("reset").onclick=reset;$("zoom-in").onclick=()=>setZoom(1.34);$("zoom-out").onclick=()=>setZoom(1/1.34);
  d.addEventListener("pointerdown",e=>{
    if(e.button!==0||!e.isPrimary)return;
    suppressClick=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,vx:view.x,vy:view.y,started:false};
  });
  d.addEventListener("pointermove",e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.started&&Math.hypot(dx,dy)<6)return;
    if(!drag.started){
      activeBand=null;cancelAnimationFrame(frame);frame=0;drag.vx=view.x;drag.vy=view.y;drag.started=true;suppressClick=true;d.classList.add("dragging");
      d.setPointerCapture(e.pointerId);
    }
    view.x=clamp(drag.vx-dx/(w*view.k),-.08,1.08);
    view.y=clamp(drag.vy-dy/(h*view.ky),-.06,1.06);draw();
  });
  function finish(e){if(drag&&drag.id===e.pointerId){drag=null;d.classList.remove("dragging");setTimeout(()=>{suppressClick=false},0)}}
  d.addEventListener("pointerup",finish);d.addEventListener("pointercancel",finish);
  d.addEventListener("pointerleave",e=>{if(drag&&!drag.started)finish(e)});
  let urlFrame=0;
  const syncURL=()=>{
    cancelAnimationFrame(urlFrame);
    // Run after the browser's history scroll restoration; both events can fire for one move.
    urlFrame=requestAnimationFrame(()=>{
      state.trail=[];readURL();
      drawControls();
      if(current())drawDetails(current());else drawIntro();
      go();
      if(current())scrollToStory();
    });
  };
  addEventListener("popstate",syncURL);
  addEventListener("hashchange",syncURL);
}
async function init(){
  try{
    const inline=$("map-data");
    if(inline)model=JSON.parse(inline.textContent);
    else {const res=await fetch("data/data.json?v=5.48",{cache:"no-cache"});if(!res.ok)throw new Error("data/data.json "+res.status);model=await res.json()}
    // Temporarily unpublished categories stay in data/data.json so they can be restored.
    const hiddenCategories=new Set(["evolution","homes"]);
    const visibleCategories=model.categories.filter(c=>!hiddenCategories.has(c.id));
    const visibleNodes=model.nodes.map(n=>({...n,categories:n.categories.filter(c=>!hiddenCategories.has(c))})).filter(n=>n.categories.length);
    const visibleIds=new Set(visibleNodes.map(n=>n.id));
    model={...model,categories:visibleCategories,nodes:visibleNodes,
      edges:model.edges.filter(e=>visibleIds.has(e.sourceId)&&visibleIds.has(e.targetId)),
      featured:model.featured.filter(f=>visibleIds.has(f.id))};
    byId=new Map(model.nodes.map(n=>[n.id,n]));
    byCat=new Map(model.categories.map(c=>[c.id,c]));
    for(const n of model.nodes){
      const person=(peopleByStory[n.id]??[]).map(slug=>peopleCards[slug]?.n);
      const categories=n.categories.map(id=>byCat.get(id)?.label);
      searchIndex.set(n.id,normalizeSearch([n.title,n.summary,n.place,n.era,...person,...categories].filter(Boolean).join(" ")));
    }
    edgesById=new Map;
    for(const e of model.edges)for(const id of [e.sourceId,e.targetId]){
      if(!edgesById.has(id))edgesById.set(id,[]);
      edgesById.get(id).push(e);
    }
    readURL();setInput();drawControls();
    $("load-status").hidden=true;d.hidden=false;
    measure();new ResizeObserver(measure).observe(d);
    if(current())drawDetails(current());else drawIntro();
    go(false);
    if(current())requestAnimationFrame(scrollToStory);
  }catch(err){console.error(err);$("load-status").textContent="話を読み込めませんでした。ページを再読み込みしてください。"}
}
init();
