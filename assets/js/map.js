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
const regionMatches=n=>!state.japanOnly||n.region==="japan";
const scopeMatches=n=>categoryMatches(n)&&regionMatches(n);
const normalizeSearch=s=>String(s??"").normalize("NFKC").toLowerCase().replace(/[\u30A1-\u30F6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
const searchWords=()=>normalizeSearch(state.q).trim().split(/\s+/).filter(Boolean);
const searchIndex=new Map;
const hasSearch=()=>Boolean(state.q.trim());
const hasFilter=hasSearch;
const DENSITY_NOTES={
  major:"歴史の流れをつかむ入口になる話を表示します。",
  detail:"地域の出来事や道具など、テーマを掘り下げる話を表示します。",
  all:"主要な話と細かい話をまとめて表示します。"
};
let highlightIds;
const densityMatches=(n,mode=state.density)=>mode==="all"||highlightIds.has(n.id)===(mode==="major");
const searchMatches=n=>searchWords().every(w=>searchIndex.get(n.id)?.includes(w));
const matches=n=>scopeMatches(n)&&(hasSearch()?searchMatches(n):densityMatches(n));
const strictMatch=n=>n.id===state.id||matches(n);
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
const state={id:null,category:"all",timeline:"standard",japanOnly:false,density:"major",q:"",tagStory:null,trail:[]};
const view={x:.5,y:.5,k:1,ky:1};
let activeBand=null;
const paintColors={math:"#347d9b",alcohol:"#b86421",evolution:"#7953a6",tools:"#247768",homes:"#a54760",communication:"#69558e"};
const getCat=id=>byCat.get(id);
const linkKind=e=>e.kind==="influence"?"影響・伝播":"共通点";
const neighbor=(e,id)=>e.sourceId===id?e.targetId:e.sourceId;
const links=id=>edgesById.get(id)||[];
const current=()=>byId.get(state.id);
const bookEntry=key=>model.bookSpreadPreview?.entries.find(entry=>entry.key===key);
const detailStory=()=>{
  const entry=bookEntry(state.tagStory);
  return entry?(entry.id?byId.get(entry.id):entry):current();
};
const color=n=>paintColors[n.categories[0]]??getCat(n.categories[0]).color;
const hash=id=>"#story-"+id;
let model, byId, byCat, edgesById, bands=[], points=[], art=[], relationships=[], w=1, h=1, frame=0, drag=null, suppressClick=false;
function url(push=true){
  const filter=new URLSearchParams;
  if(state.tagStory||state.japanOnly||hasSearch()||state.density!=="major"||state.timeline!=="standard"||(state.id&&state.category!=="all")){
    if(state.density!=="major")filter.set("density",state.density);
    if(state.timeline!=="standard")filter.set("view",state.timeline);
    if(state.japanOnly)filter.set("region","japan");
    if(hasSearch())filter.set("q",state.q.trim());
    if(state.category!=="all")filter.set("category",state.category);
    if(state.id)filter.set("story",state.id);
    if(state.tagStory)filter.set("tag-story",state.tagStory);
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
  state.timeline="standard";state.japanOnly=false;state.density="major";state.q="";state.tagStory=null;
  if(/^#(?:view|q|era|category|region|density|story|tag-story)=/.test(location.hash)){
    const p=new URLSearchParams(location.hash.slice(1));
    const category=p.get("category"), id=Number(p.get("story"));
    if(bookEntry(p.get("tag-story")))state.tagStory=p.get("tag-story");
    if(Object.hasOwn(TIMELINES,p.get("view")))state.timeline=p.get("view");
    if(Object.hasOwn(DENSITY_NOTES,p.get("density")))state.density=p.get("density");
    state.japanOnly=p.get("region")==="japan";
    state.q=(p.get("q")??"").slice(0,100);
    if(model.categories.some(c=>c.id===category))state.category=category;
    if(byId.has(id)&&regionMatches(byId.get(id))&&(!hasFilter()||matches(byId.get(id))))state.id=id;
  }
}
let layoutKey;
function makeLayout(){
  const focused=state.japanOnly||state.category!=="all";
  const graphStories=model.nodes.filter(strictMatch).sort(sort);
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
  const eraOverview=$("era-overview"), eraList=$("era-overview-list");
  eraOverview.hidden=state.timeline!=="japan";
  eraList.replaceChildren();
  eraList.scrollLeft=0;
  if(!eraOverview.hidden){
    for(const band of bands){
      const button=document.createElement("button");
      button.type="button";
      button.setAttribute("aria-pressed","false");
      const name=document.createElement("strong"), years=document.createElement("small");
      name.textContent=band.label;
      years.textContent=band.range.narrow.join("\n");
      button.append(name,years);
      button.addEventListener("click",()=>focusBand(band));
      eraList.append(button);
      band.overviewButton=button;
    }
  }
  const axis=svg("g",{"aria-hidden":"true"}), edges=svg("g",{"aria-hidden":"true"}), nodes=svg("g");
  const labelHits=svg("g",{"aria-hidden":"true"});
  const headings=svg("g",{"aria-label":"年代を選んで拡大"});
  g.append(axis,edges,nodes,labelHits,headings);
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
    const leader=svg("path",{fill:"none",stroke:"#907d6b","stroke-width":1,"pointer-events":"none","aria-hidden":"true"});
    node.style.setProperty("--tone",color(n));node.append(title,leader,halo,dot,t,hit);
    // An actual transparent rectangle makes the full displayed title (even
    // the space between glyphs) a touch target in Safari and Chrome.
    const labelHit=svg("rect",{class:"node-label-hit","data-label-node":n.id,fill:"transparent",visibility:"hidden","pointer-events":"none","aria-hidden":"true",rx:3});
    labelHit.addEventListener("click",ev=>{if(!suppressClick)openStory(n.id);ev.stopPropagation()});
    labelHits.append(labelHit);
    node.addEventListener("click",ev=>{
      if(!suppressClick)openStory(w<660?nearestDot(ev,n.id):n.id);
      ev.stopPropagation();
    });
    node.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openStory(n.id)}});
    nodes.append(node);return {n,node,hit,halo,dot,t,leader,labelHit};
  });
  art=points;
}
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const MIN_ZOOM=.7;
const maxZoom=()=>matchMedia("(max-width:680px)").matches?18:9;
let labelMeasure;

function fitStoryLabel(title, width){
  if(labelMeasure.measureText(title).width<=width)return title;
  const characters=Array.from(title);
  let low=0, high=characters.length;
  while(high-low>1){
    const mid=Math.floor((low+high)/2);
    if(labelMeasure.measureText(characters.slice(0,mid).join("")+"…").width<=width)low=mid;
    else high=mid;
  }
  return low>=4?characters.slice(0,low).join("")+"…":"";
}
const sx=x=>w*(.5+(x-view.x)*view.k);
const sy=y=>h*(.5+(y-view.y)*view.ky);
// On a dense mobile map the larger hit circles may overlap. Resolve by the
// closest visible marker rather than SVG painter order, so a tap at a dot
// always selects the intended story.
function nearestDot(event,fallback){
  const box=g.getBoundingClientRect();
  if(!box.width||!box.height)return fallback;
  const x=(event.clientX-box.left)*w/box.width, y=(event.clientY-box.top)*h/box.height;
  let nearest=fallback,best=16*16;
  for(const p of art){
    if(p.node.classList.contains("offscreen")||p.node.classList.contains("era-excluded"))continue;
    const dist=(sx(p.n.x)-x)**2+(sy(p.n.y)-y)**2;
    if(dist<best){best=dist;nearest=p.n.id}
  }
  return nearest;
}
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
  const narrowLabel=matchMedia("(max-width:680px)").matches;
  $("zoom-out").disabled=view.k<=MIN_ZOOM+.001;
  $("zoom-in").disabled=view.k>=maxZoom()-.001;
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
    if(b.overviewButton){
      const pressed=String(b===activeBand);
      b.overviewButton.disabled=!navigable;
      if(b.overviewButton.getAttribute("aria-pressed")!==pressed){
        b.overviewButton.setAttribute("aria-pressed",pressed);
        if(b===activeBand){
          const list=b.overviewButton.parentElement;
          const item=b.overviewButton.getBoundingClientRect(), rail=list.getBoundingClientRect();
          if(item.left<rail.left||item.right>rail.right){
            list.scrollLeft+=(item.left+item.right-rail.left-rail.right)/2;
          }
        }
      }
    }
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
  const placements=[], visiblePoints=[];
  const featuredIds=new Set(model.featured.map(entry=>entry.id));
  for(const p of art){
    const {n,node,dot,hit,t}=p, selected=n.id===active, direct=nearby.has(n.id);
    const x=sx(n.x),y=sy(n.y),visible=x>6&&x<w-6&&y>54&&y<h-7;
    const excluded=!strictMatch(n);
    node.setAttribute("transform","translate("+x+" "+y+")");
    node.setAttribute("class",["node",selected?"selected":active&&!direct?"dim":"",!selected&&!direct&&!matches(n)?"filtered":"",visible?"":"offscreen",excluded?"era-excluded":""].join(" "));
    node.setAttribute("aria-pressed",String(selected));node.setAttribute("tabindex",visible&&!excluded?"0":"-1");
    dot.setAttribute("r",selected?"7.5":mobile?"4.4":"5.7");hit.setAttribute("r",mobile?"16":"15");
    t.classList.add("omit");p.leader.setAttribute("d","");
    p.labelHit.setAttribute("visibility","hidden");p.labelHit.setAttribute("pointer-events","none");
    if(!visible||excluded)continue;
    visiblePoints.push({x,y,r: selected?10:8});
    if(selected||matches(n)||direct){
      placements.push({p,x,y,selected,rank:selected?100:direct?80:featuredIds.has(n.id)?30:10});
    }
  }
  const used=[];
  labelMeasure??=document.createElement("canvas").getContext("2d");
  if(!labelMeasure)return;
  const fontFamily=getComputedStyle(g).fontFamily;
  const offsets=mobile?[0,-19,19,-34,34,-48,48]:[0,-17,17,-29,29];
  const maxLabelWidth=mobile?(view.k>=6?220:176):260;
  for(const {p,x,y,selected} of placements.sort((a,b)=>b.rank-a.rank)){
    const fontSize=selected?(narrowLabel?13:14):(narrowLabel?11:12);
    labelMeasure.font="750 "+fontSize+"px "+fontFamily;
    for(const offset of offsets){
      const top=y+offset-fontSize-(mobile?2:0), bottom=y+offset+(mobile?9:7);
      if(top<52||bottom>h-2)continue;
      const start=x+12, end=x-12;
      let right=w-4, left=4;
      // Leave room around every visible marker and every label already placed.
      for(const point of visiblePoints){
        if(point.y+point.r<=top||point.y-point.r>=bottom)continue;
        if(point.x+point.r>start)right=Math.min(right,point.x-point.r);
        if(point.x-point.r<end)left=Math.max(left,point.x+point.r);
      }
      for(const rect of used){
        if(rect.b+2<=top||rect.u-2>=bottom)continue;
        if(rect.r+4>start)right=Math.min(right,rect.l-4);
        if(rect.l-4<end)left=Math.max(left,rect.r+4);
      }
      const useLeft=end-left>right-start;
      const available=Math.min(maxLabelWidth,(useLeft?end-left:right-start)-4);
      if(available<36)continue;
      const label=fitStoryLabel(p.n.title,available);
      if(!label)continue;
      const width=labelMeasure.measureText(label).width+4;
      p.t.textContent=label;
      const direction=useLeft?-1:1;
      p.t.setAttribute("x",direction*12);
      p.t.setAttribute("y",offset+4);
      if(offset)p.leader.setAttribute("d","M"+(direction*4)+" 0 L"+(direction*10)+" "+offset);
      p.t.setAttribute("text-anchor",useLeft?"end":"start");
      p.t.classList.remove("omit");
      const rect={l:useLeft?end-width:start,r:useLeft?end:start+width,u:top,b:bottom};
      used.push(rect);
      p.labelHit.setAttribute("x",rect.l);
      p.labelHit.setAttribute("y",rect.u);
      p.labelHit.setAttribute("width",rect.r-rect.l);
      p.labelHit.setAttribute("height",rect.b-rect.u);
      p.labelHit.setAttribute("visibility","visible");
      p.labelHit.setAttribute("pointer-events","all");
      break;
    }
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
  if(state.id||state.tagStory){state.id=null;state.tagStory=null;state.trail=[];url();drawIntro()}
  $("selection-status").textContent=isActive?"ズームを戻しました。":b.label+"に拡大しました。";
  $("timeline-jump").value=isActive?"":String(b.index);
  if(isActive)go();
  else animate(b.start+b.width/2,.5,clamp(.94/b.width,1,4.5),true,1);
}
function go(motion=true,zoom=true){
  activeBand=null;
  $("timeline-jump").value="";
  const n=current();
  if(n&&scopeMatches(n)){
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
  state.id=null;state.tagStory=null;state.category="all";state.q="";state.trail=[];url();drawControls();drawIntro();go();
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
function rememberStory(){
  state.trail.push({id:state.id,category:state.category,japanOnly:state.japanOnly,q:state.q,tagStory:state.tagStory});
}
function openBookStory(key){
  rememberStory();
  state.tagStory=key;
  url();
  drawDetails(detailStory());
  scrollToStory();
}
function openStory(id){
  if(!byId.has(id))return;
  if(state.id!==id||state.tagStory)rememberStory();
  state.tagStory=null;
  if(!scopeMatches(byId.get(id))||(hasSearch()&&!searchMatches(byId.get(id)))){
    state.q="";
    if(!regionMatches(byId.get(id)))state.japanOnly=false;
    if(!categoryMatches(byId.get(id)))state.category="all";
  }
  state.id=id;url();drawControls();drawDetails(current());go();
  $("selection-status").textContent=current().title+"を選択しました。";
  scrollToStory();
}
function back(){
  const prev=state.trail.pop();if(!prev)return;
  const sameMapStory=state.id===prev.id&&(state.tagStory||prev.tagStory);
  Object.assign(state,prev);url();
  if(!sameMapStory)drawControls();
  const story=detailStory();
  if(story)drawDetails(story);else drawIntro();
  if(!sameMapStory)go();
  if(story)scrollToStory();else returnToMap();
}
function drawControls(){
  const selectedExtra=current()&&!matches(current())?state.id:null;
  const key=JSON.stringify([state.category,state.timeline,state.japanOnly,
    hasSearch()?searchWords():state.density,selectedExtra]);
  if(layoutKey!==key){
    layoutKey=key;activeBand=null;
    buildGraph(makeLayout());
  }
  const densitySelect=$("story-density");
  const scopedStories=model.nodes.filter(scopeMatches);
  for(const option of densitySelect.options){
    const count=scopedStories.filter(n=>densityMatches(n,option.value)).length;
    const label=option.dataset.label??(option.dataset.label=option.textContent);
    option.textContent=label+"（"+count+"話）";
  }
  densitySelect.value=state.density;
  $("density-count").textContent=matchingStories().length+"話"+(selectedExtra?" ＋ 開いた話":"");
  $("density-note").textContent=hasSearch()
    ?"検索中は、選択中のカテゴリ・地域のすべての話が対象です。選択肢の件数は検索前の件数です。"
    :DENSITY_NOTES[state.density]+" 検索では、表示量にかかわらず話を探せます。"
      +(selectedExtra?" 開いた話を一時表示しています。":"");
  const isStandard=state.timeline==="standard",isJapan=state.timeline==="japan";
  for(const b of document.querySelectorAll("[data-timeline]"))b.setAttribute("aria-pressed",String(b.dataset.timeline===state.timeline));
  $("japan-only").setAttribute("aria-checked",String(state.japanOnly));
  $("timeline-note").hidden=isStandard;
  $("timeline-note").textContent=isJapan?(state.japanOnly?"日本の時代の区切りは目安です。":"世界の話も、同じ年代の日本の時代に並べています。区切りの年は目安です。"):"石器・金属器の時代は地域によって異なります。年はこのマップの目安です。";
  const jump=$("timeline-jump");
  $("timeline-jump-wrap").hidden=isStandard;
  jump.replaceChildren(new Option("時代と年の範囲を選ぶ",""));
  for(const b of bands)jump.add(new Option(b.label+"｜"+b.range.wide,String(b.index)));
  if(activeBand)jump.value=String(activeBand.index);
  const search=$("story-search");if(search.value!==state.q)search.value=state.q;
  $("search-clear").hidden=!state.q;
  $("search-scope-note").hidden=!hasSearch();
  $("search-count").textContent=(hasSearch()||state.japanOnly)?matchingStories().length+"話":"";
  const category=model.categories.find(c=>c.id===state.category);
  const directoryRegion=state.japanOnly?"?region=japan":"";
  const directoryCategory=category?"#"+encodeURIComponent(category.id):"";
  $("article-directory-link").href="stories/"+directoryRegion+directoryCategory;
  $("article-directory-label").textContent=state.japanOnly?"日本の記事一覧":category?category.label+"の記事一覧":"カテゴリ別へ";
  const cs=$("categories");cs.replaceChildren();
  for(const c of [{id:"all",label:"すべて"},...model.categories]){
    const b=bt(c.label,()=>{
      state.category=c.id;
      if(state.id&&!scopeMatches(current())){state.id=null;state.tagStory=null;state.trail=[]}
      url();drawControls();
      if(!detailStory())drawIntro();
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
  }else for(const item of model.featured.filter(item=>matches(byId.get(item.id))))f.append(bt(item.label,()=>openStory(item.id),"pill"));
  $("details").replaceChildren(p,f);
}
const artFor={gum:"assets/images/stories/art-gum.svg",bread:"assets/images/stories/art-bread.svg",jar:"assets/images/stories/art-jar.svg",stone:"assets/images/stories/art-stone.svg",home:"assets/images/stories/art-home.svg"};

function diagramHeading(title,note){
  const h=el("h3",title,"picture-title");
  if(note)h.append(document.createTextNode(" "),el("small","（"+note+"）"));
  return h;
}
// Each person has one profile, shared by all of their stories.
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
  const ids=model.peopleByStory[id];if(!ids?.length)return null;
  const section=el("section",undefined,"story-people");
  const heading=el("h3","登場人物");heading.id="story-people-heading";
  section.setAttribute("aria-labelledby",heading.id);
  const cards=el("ul",undefined,"person-cards");
  for(const slug of ids){
    const {n,date,desc,symbol,portrait}=model.peopleCards[slug];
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

function storyDiagram(spec){
  if(!spec||!/^assets\/images\/stories\/(?:(?:math|communication|tools)\/story-\d+|story-\d+-(?:diagram|village))\.svg$/.test(spec.src))return null;
  const fig=el("figure",undefined,"story-picture");
  const img=el("img",undefined,"story-diagram");
  img.src=spec.src;img.alt=spec.alt;img.width=400;img.height=174;
  fig.append(diagramHeading(spec.title,spec.note),img,el("figcaption",spec.caption));
  if(spec.answer){
    const reveal=el("details",undefined,"picture-answer");
    reveal.append(el("summary","こたえを みる"),el("p",spec.answer));
    fig.append(reveal);
  }
  return fig;
}
function storyRoute(entry,id){
  const heading=el("h3",entry.label);
  heading.id="story-route-heading-"+entry.id;
  const nav=el("nav",undefined,"story-route");
  nav.setAttribute("aria-labelledby",heading.id);
  const list=el("ol",undefined,"route-steps");
  const stories=entry.route.map(storyId=>byId.get(storyId)).filter(Boolean);
  const title=story=>story.title.split("：")[0];
  for(const story of stories){
    const item=el("li");
    const step=bt(title(story),()=>openStory(story.id),"pill");
    if(stories.length>12 && story.era){
      step.replaceChildren(el("span",story.era,"story-route-era"),el("span",title(story),"story-route-title"));
    }
    if(story.id===id)step.setAttribute("aria-current","step");
    item.append(step);list.append(item);
  }
  nav.append(heading);
  if(stories.length<=12){
    nav.append(list);
    return nav;
  }
  const index=stories.findIndex(story=>story.id===id);
  nav.classList.add("story-route-toolbar");
  const dialog=el("dialog",undefined,"story-route-dialog");
  dialog.setAttribute("aria-labelledby",heading.id);
  const close=bt("閉じる",()=>dialog.close(),"pill");
  close.autofocus=true;
  const header=el("div",undefined,"story-route-dialog-header");
  header.append(heading,close);
  dialog.append(header,list);
  const all=bt("全"+stories.length+"話",()=>{
    dialog.showModal();
    list.querySelector('[aria-current="step"]')?.scrollIntoView({block:"nearest"});
  },"pill");
  all.setAttribute("aria-haspopup","dialog");
  const neighbor=(label,story)=>{
    const button=bt(label,()=>openStory(story.id),"pill");
    button.disabled=!story;
    if(story)button.title=title(story);
    return button;
  };
  list.addEventListener("click",event=>{
    if(event.target.closest("button"))dialog.close();
  },{capture:true});
  nav.append(neighbor("前の話",stories[index-1]),all,neighbor("次の話",stories[index+1]),dialog);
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
function bookSpreadTag(n){
  const group=model.bookSpreadPreview;
  const currentEntry=group?.entries.find(entry=>entry===n||(entry.id&&entry.id===n.id));
  if(!currentEntry)return null;
  const disclosure=el("details",undefined,"story-book-tag");
  const summary=el("summary",group.label,"pill");
  const list=el("ul");
  for(const entry of group.entries){
    if(entry===currentEntry)continue;
    const target=entry.id?byId.get(entry.id):entry;
    if(!target)continue;
    const item=el("li");
    item.append(bt(target.title,()=>openBookStory(entry.key),"linkcard"),el("small",entry.note));
    list.append(item);
  }
  disclosure.append(summary,list);
  return disclosure;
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
  const bookTag=bookSpreadTag(n);
  if(bookTag)copy.append(bookTag);
  if(n.key)copy.append(el("p","関連する話","meta"));
  if(!state.tagStory&&!matches(n))copy.append(el("p","この話を地図に一時表示しています。表示量の設定はそのままです。","meta"));
  for(const entry of model.featured){
    if(!entry.showRoute||!entry.route?.includes(n.id))continue;
    const route=storyRoute(entry,n.id);
    if(route.classList.contains("story-route-toolbar"))actions.append(route);
    else copy.append(route);
  }
  const picture=storyDiagram(n.diagram);if(picture)copy.append(picture);
  if(n.id===49)copy.append(HistoryGuide.link({href:"galois-root-symmetry.html",kind:"math",title:"ガロアの発見を図でくわしく見る",description:"三角形と、解どうしの入れ替えを比べる"}));
  copy.append(storySummary(n));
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
    const url=state.tagStory?location.href:new URL(hash(n.id),location.href).href;
    try{await navigator.clipboard.writeText(url);notice.textContent="リンクをコピーしました。"}
    catch{notice.replaceChildren(el("label","この話のリンク："));const i=el("input");i.readOnly=true;i.value=url;i.setAttribute("aria-label","この話のリンク");notice.append(i);i.select()}
  });
  const notice=el("span",undefined,"copy-status");notice.setAttribute("role","status");
  const articleLink=el("a","記事だけで開く（同じ内容）","story-article-link");
  articleLink.href="stories/"+(n.page??"story-"+n.id)+"/";
  bottom.append(previous,bt("↑ マップに戻る",returnToMap),share);
  if(n.id)bottom.append(articleLink);
  bottom.append(notice);view.append(bottom);
}
function measure(){
  w=d.clientWidth||1;h=d.clientHeight||1;
  g.setAttribute("viewBox","0 0 "+w+" "+h);draw();
}
function setZoom(mult){
  const limit=maxZoom();
  const k=clamp(view.k*mult,MIN_ZOOM,limit),ky=clamp(view.ky*k/view.k,MIN_ZOOM,limit);
  activeBand=null;
  if(current()&&scopeMatches(current()))animate(current().x,current().y,k);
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
    const limit=maxZoom();
    k=clamp(k,MIN_ZOOM,limit);
    const ky=clamp(base.ky*k/base.k,MIN_ZOOM,limit);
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
    suppressClick=true;
    if(drag){drag=null;d.classList.remove("dragging")}
  });
  const search=$("story-search");
  search.disabled=false;
  const searchFor=(q,first=false)=>{
    if(q===state.q)return;
    state.q=q;state.id=null;state.tagStory=null;state.trail=[];
    drawControls();drawIntro();url(first);go();
    $("selection-status").textContent=hasSearch()?"該当する話は"+matchingStories().length+"話です。":"検索を解除しました。";
  };
  search.addEventListener("input",e=>{if(!e.isComposing)searchFor(search.value,!hasSearch())});
  search.addEventListener("compositionend",()=>searchFor(search.value,!hasSearch()));
  search.addEventListener("keydown",e=>{if(e.key==="Escape"&&!e.isComposing&&search.value){e.preventDefault();searchFor("",true);}});
  $("search-clear").onclick=()=>{searchFor("",true);search.focus();};
  const density=$("story-density");
  density.disabled=false;
  density.onchange=()=>{
    state.density=density.value;
    url();drawControls();
    if(current())drawDetails(current());else drawIntro();
    go(false);
    $("selection-status").textContent=$("density-count").textContent+"を表示しています。";
  };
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
  const japanOnly=$("japan-only");
  japanOnly.disabled=false;
  japanOnly.onclick=()=>{
    state.japanOnly=!state.japanOnly;
    if(state.id&&!regionMatches(current())){state.id=null;state.tagStory=null;state.trail=[]}
    url();drawControls();
    if(!detailStory())drawIntro();
    go(false);
    $("selection-status").textContent=state.japanOnly?"日本の話を"+matchingStories().length+"話表示しました。":"日本の話だけの絞り込みを解除しました。";
  };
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
      if(detailStory())drawDetails(detailStory());else drawIntro();
      go();
      if(detailStory())scrollToStory();
    });
  };
  addEventListener("popstate",syncURL);
  addEventListener("hashchange",syncURL);
}
async function init(){
  try{
    const inline=$("map-data");
    if(inline)model=JSON.parse(inline.textContent);
    else {const res=await fetch("data/data.json?v=7.23-book-tag",{cache:"no-cache"});if(!res.ok)throw new Error("data/data.json "+res.status);model=await res.json()}
    // Temporarily unpublished categories stay in data/data.json so they can be restored.
    const hiddenCategories=new Set(["evolution","homes"]);
    const visibleCategories=model.categories.filter(c=>!hiddenCategories.has(c.id));
    const visibleNodes=model.nodes.map(n=>({...n,categories:n.categories.filter(c=>!hiddenCategories.has(c))})).filter(n=>n.categories.length);
    const visibleIds=new Set(visibleNodes.map(n=>n.id));
    model={...model,categories:visibleCategories,nodes:visibleNodes,
      edges:model.edges.filter(e=>visibleIds.has(e.sourceId)&&visibleIds.has(e.targetId)),
      featured:model.featured.filter(f=>visibleIds.has(f.id))};
    highlightIds=new Set(model.highlightStoryIds);
    byId=new Map(model.nodes.map(n=>[n.id,n]));
    byCat=new Map(model.categories.map(c=>[c.id,c]));
    for(const n of model.nodes){
      const person=(model.peopleByStory[n.id]??[]).map(slug=>model.peopleCards[slug]?.n);
      const categories=n.categories.map(id=>byCat.get(id)?.label);
      searchIndex.set(n.id,normalizeSearch([n.title,n.previousTitle,n.summary,n.place,n.era,...person,...categories].filter(Boolean).join(" ")));
    }
    edgesById=new Map;
    for(const e of model.edges)for(const id of [e.sourceId,e.targetId]){
      if(!edgesById.has(id))edgesById.set(id,[]);
      edgesById.get(id).push(e);
    }
    readURL();setInput();drawControls();
    d.hidden=false;
    measure();new ResizeObserver(measure).observe(d);
    if(detailStory())drawDetails(detailStory());else drawIntro();
    go(false);
    if(detailStory())requestAnimationFrame(scrollToStory);
    $("load-status").hidden=true;
    dispatchEvent(new Event("history-map-ready"));
  }catch(err){console.error(err);$("load-status").textContent="話を読み込めませんでした。ページを再読み込みしてください。";dispatchEvent(new Event("history-map-error"))}
}
init();
