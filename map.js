"use strict";
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};
const bt=(text,fn,cls)=>{const b=el("button",text,cls);b.type="button";b.addEventListener("click",fn);return b};
const svg=(tag,attrs={})=>{const x=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);return x};
const sort=(a,b)=>a.sortYear-b.sortYear||a.id-b.id;
const PERIODS=[["人類のはじまり","人類史",-15000],["先史","先史",-3200],["古代","古代",600],["中世","中世",1500],["近世","近世",1800],["近代","近代",1945],["現代","現代",Infinity]];
// The history bands are approximate guideposts, not a universal periodization.
function guideYear(y){
  if(y>=0)return y+"年";
  const n=-y;
  return "紀元前"+(n===15000?"1万5000":n)+"年";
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
const state={id:null,category:"all",trail:[]};
const view={x:.5,y:.5,k:1,ky:1};
let activeBand=null;
const paintColors={math:"#347d9b",alcohol:"#b86421",evolution:"#7953a6",tools:"#247768",homes:"#a54760"};
const getCat=id=>byCat.get(id);
const linkKind=e=>e.kind==="influence"?"影響・伝播":"共通点";
const neighbor=(e,id)=>e.sourceId===id?e.targetId:e.sourceId;
const links=id=>edgesById.get(id)||[];
const current=()=>byId.get(state.id);
const matches=n=>state.category==="all"||n.categories.includes(state.category);
const color=n=>paintColors[n.categories[0]]??getCat(n.categories[0]).color;
const hash=id=>"#story-"+id;
let model, byId, byCat, edgesById, bands=[], points=[], art=[], relationships=[], w=1, h=1, frame=0, drag=null, suppressClick=false;
function url(push=true){
  const next=state.id?hash(state.id):(state.category==="all"?"": "#category-"+encodeURIComponent(state.category));
  if(location.hash===next)return;
  history[push?"pushState":"replaceState"](null,"",location.pathname+location.search+next);
}
function readURL(){
  const s=/^#story-(\d+)$/.exec(location.hash);
  state.id=s&&byId.has(Number(s[1]))?Number(s[1]):null;
  const c=model.categories.find(c=>"#category-"+encodeURIComponent(c.id)===location.hash);
  state.category=c?.id??"all";
}
function makeLayout(){
  const grouped=PERIODS.map(()=>[]);
  for(const n of [...model.nodes].sort(sort)) grouped[PERIODS.findIndex(p=>n.sortYear<p[2])].push(n);
  const weights=grouped.map(ns=>1+Math.sqrt(ns.length)*.44), total=weights.reduce((a,b)=>a+b,0);
  let acc=.012;
  const lane=new Map(model.categories.map((c,i)=>[c.id,.255+i*.57/Math.max(1,model.categories.length-1)]));
  bands=PERIODS.map((p,i)=>{
    const width=weights[i]*.976/total,start=acc;acc+=width;
    const ns=grouped[i], ys=new Map();
    for(let j=0;j<ns.length;j++){
      const n=ns[j], x=start+width*(.15+.70*(ns.length===1?.5:j/(ns.length-1)));
      const row=n.categories[0],index=ys.get(row)??0;ys.set(row,index+1);
      // Alternate the subrows so neighbouring nodes in a lane never share a dense horizontal line.
      const variants=[0,-.050,.055,-.09,.090];
      n.x=x;n.y=Math.max(.17,Math.min(.905,(lane.get(row)??.50)+variants[index%variants.length]));
    }
    return {start,width,label:p[0],short:p[1],count:ns.length,range:periodRange(PERIODS[i-1]?.[2]??-Infinity,p[2])};
  });
}
function buildGraph(){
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
  relationships=model.edges.map(e=>{
    const line=svg("path",{class:"edge "+e.kind});edges.append(line);
    const a=e.kind==="influence"?svg("path",{class:"arrow"}):null;if(a)edges.append(a);
    return {e,line,a};
  });
  points=[...model.nodes].sort(sort).map(n=>{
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
  for(const b of bands){
    const x=sx(b.start),z=sx(b.start+b.width),left=Math.max(x,2),right=Math.min(z,w-2),available=right-left-4,mid=(left+right)*.5;
    b.background.setAttribute("x",x);b.background.setAttribute("width",Math.max(0,z-x));b.background.setAttribute("height",h);
    b.sep.setAttribute("x1",x);b.sep.setAttribute("x2",x);b.sep.setAttribute("y2",h);
    b.button.setAttribute("visibility",available>=23?"visible":"hidden");
    b.button.setAttribute("tabindex",available>=23?"0":"-1");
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
    line.setAttribute("class","edge "+e.kind+" "+classes);
    line.setAttribute("d","M"+x+" "+y+" C"+middle+" "+y+","+middle+" "+v+","+z+" "+v);
    if(a){
      const dx=z-x,dy=v-y,L=Math.hypot(dx,dy)||1,ax=dx/L,ay=dy/L;
      const tx=z-11*ax,ty=v-11*ay, bx=tx-7*ax,by=ty-7*ay;
      a.setAttribute("class","arrow "+classes);a.setAttribute("d","M"+tx+" "+ty+" L"+(bx-3*ay)+" "+(by+3*ax)+" L"+(bx+3*ay)+" "+(by-3*ax)+" Z");
    }
  }
  const placements=[];
  for(const p of art){
    const {n,node,dot,hit,t}=p, selected=n.id===active, direct=nearby.has(n.id);
    const x=sx(n.x),y=sy(n.y),visible=x>6&&x<w-6&&y>54&&y<h-7;
    node.setAttribute("transform","translate("+x+" "+y+")");
    node.setAttribute("class",["node",selected?"selected":active&&!direct?"dim":"",!selected&&!direct&&!matches(n)?"filtered":"",visible?"":"offscreen"].join(" "));
    node.setAttribute("aria-pressed",String(selected));node.setAttribute("tabindex",visible?"0":"-1");
    dot.setAttribute("r",selected?"7.5":mobile?"4.4":"5.7");hit.setAttribute("r",mobile?"12":"15");
    t.classList.add("omit");
    // Selected and connected labels win, but every node dot is still drawn.
    if(visible&&(selected||matches(n)||direct)){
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
  const isActive=activeBand===b;
  activeBand=isActive?null:b;
  if(state.id){state.id=null;state.trail=[];url();drawIntro()}
  $("selection-status").textContent=isActive?"全期間を表示しました。":b.label+"に拡大しました。";
  if(isActive)animate(.5,.5,1);
  else animate(b.start+b.width/2,.5,clamp(.94/b.width,1,4.5),true,1);
}
function go(motion=true,zoom=true){
  activeBand=null;
  const n=current();
  if(n){
    const min=w<660?1.7:1.32;
    animate(n.x,n.y,zoom?Math.max(view.k,min):view.k,motion,zoom?Math.max(view.ky,min):view.ky);
  }
  else animate(.5,.5,1,motion);
}
function reset(){
  state.id=null;state.category="all";state.trail=[];url();drawControls();drawIntro();go();
  $("selection-status").textContent="全期間の関連図を表示しました。";
}
function openStory(id,fromDetails=false){
  if(!byId.has(id))return;
  if(state.id!==id)state.trail.push({id:state.id,category:state.category});
  state.id=id;url();drawDetails(current());go();
  $("selection-status").textContent=current().title+"を選択しました。";
  if(fromDetails&&d.getBoundingClientRect().bottom<80)d.scrollIntoView({block:"center",behavior:reduced.matches?"instant":"smooth"});
}
function back(){
  const prev=state.trail.pop();if(!prev)return;
  Object.assign(state,prev);url();drawControls();
  if(current())drawDetails(current());else drawIntro();
  go();
}
function drawControls(){
  const cs=$("categories");cs.replaceChildren();
  for(const c of [{id:"all",label:"すべて"},...model.categories]){
    const b=bt(c.label,()=>{
      state.category=c.id;
      if(state.id&&!matches(current())){state.id=null;state.trail=[];drawIntro();go()}
      else draw();
      url();drawControls();
      [...cs.children].find(node=>node.dataset.category===c.id)?.focus({preventScroll:true});
    },"pill");
    b.dataset.category=c.id;b.setAttribute("aria-pressed",String(state.category===c.id));
    const dot=el("span",undefined,"dot");dot.style.setProperty("--tone",paintColors[c.id]??c.color??"#627788");dot.setAttribute("aria-hidden","true");b.prepend(dot);cs.append(b);
  }
}
function drawIntro(){
  const p=el("div",undefined,"intro");p.append(el("h2","どの話から見てみる？"),el("p","地図の点を押すと、その話が地図の中央に移動します。"));
  const f=el("div",undefined,"featured");
  for(const item of model.featured)f.append(bt(item.label,()=>openStory(item.id,true),"pill"));
  $("details").replaceChildren(p,f);
}
const artFor={gum:"art-gum.svg",bread:"art-bread.svg",jar:"art-jar.svg",stone:"art-stone.svg",home:"art-home.svg"};
function drawDetails(n){
  const view=$("details");view.replaceChildren();
  const story=el("div",undefined,"story");
  if(artFor[n.art]){
    const img=el("img",undefined,"specimen");img.alt="";img.src=artFor[n.art];img.width=140;img.height=140;story.append(img);
  }
  const copy=el("div",undefined,"copy"),tags=el("div",undefined,"tags");
  for(const cid of n.categories){const c=getCat(cid);const tag=el("span",c.label,"tag");tag.style.setProperty("--tone",paintColors[c.id]??c.color);tags.append(tag)}
  if(n.post)tags.append(el("span","なぜ人類の投稿","tag post"));
  const title=el("h2",n.title);title.id="story-title";title.tabIndex=-1;
  copy.append(tags,title,el("p",[n.era,n.place].filter(Boolean).join(" ・ "),"meta"),el("p",n.summary,"summary"));
  if(n.sources?.length){
    const refs=el("details",undefined,"sources"), list=el("ul");
    for(const s of n.sources){const l=el("li"),a=el("a",s.label);if(!/^https:\/\//i.test(s.url))continue;a.href=s.url;a.target="_blank";a.rel="noopener noreferrer";l.append(a);list.append(l)}
    refs.append(el("summary","出典を見る"),list);copy.append(refs);
  }
  story.append(copy);view.append(story);
  const rs=el("section",undefined,"routes");
  rs.append(el("h3","なぜつながる？"),el("p","関連する話を選んで、つながりをたどる。","why"));
  const rows=el("div",undefined,"connection-list");
  const ordered=[...links(n.id)].sort((a,b)=>a.id-b.id);
  if(!ordered.length)rows.append(el("p","この話のつながりは、これから追加します。","why"));
  for(const e of ordered){
    const other=byId.get(neighbor(e,n.id));
    const b=bt(undefined,()=>openStory(other.id,true),"linkcard");b.dataset.target=other.id;
    b.append(el("span",linkKind(e)+" · "+e.short,"relation-name "+e.kind),el("b",other.title),el("small",e.label));rows.append(b);
  }
  rs.append(rows);view.append(rs);
  const bottom=el("nav",undefined,"bottom");bottom.setAttribute("aria-label","閲覧履歴と共有");
  const previous=bt("‹ ひとつ前へ",back);previous.id="previous";previous.disabled=!state.trail.length;
  const share=bt("この話のリンクをコピー",async()=>{
    const url=new URL(hash(n.id),location.href).href;
    try{await navigator.clipboard.writeText(url);notice.textContent="リンクをコピーしました。"}
    catch{notice.replaceChildren(el("label","この話のリンク："));const i=el("input");i.readOnly=true;i.value=url;i.setAttribute("aria-label","この話のリンク");notice.append(i);i.select()}
  });
  const notice=el("span",undefined,"copy-status");notice.setAttribute("role","status");
  bottom.append(previous,bt("全体表示",reset),share,notice);view.append(bottom);
}
function measure(){
  w=d.clientWidth||1;h=d.clientHeight||1;
  g.setAttribute("viewBox","0 0 "+w+" "+h);draw();
}
function setZoom(mult){
  const k=clamp(view.k*mult,.7,4.5),ky=clamp(view.ky*k/view.k,.7,4.5);
  activeBand=null;
  if(current())animate(current().x,current().y,k);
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
  addEventListener("popstate",()=>{state.trail=[];readURL();drawControls();if(current())drawDetails(current());else drawIntro();go()});
}
async function init(){
  try{
    const inline=$("map-data");
    if(inline)model=JSON.parse(inline.textContent);
    else {const res=await fetch("data.json?v=4.1",{cache:"no-cache"});if(!res.ok)throw new Error("data.json "+res.status);model=await res.json()}
    byId=new Map(model.nodes.map(n=>[n.id,n]));
    byCat=new Map(model.categories.map(c=>[c.id,c]));
    edgesById=new Map;
    for(const e of model.edges)for(const id of [e.sourceId,e.targetId]){
      if(!edgesById.has(id))edgesById.set(id,[]);
      edgesById.get(id).push(e);
    }
    readURL();makeLayout();buildGraph();setInput();drawControls();
    $("load-status").hidden=true;d.hidden=false;
    measure();new ResizeObserver(measure).observe(d);
    if(current()){drawDetails(current());go(false)}else drawIntro();
  }catch(err){console.error(err);$("load-status").textContent="話を読み込めませんでした。ページを再読み込みしてください。"}
}
init();
