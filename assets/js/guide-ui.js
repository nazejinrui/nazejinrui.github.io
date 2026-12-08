(() => {
  "use strict";
  const span=(name,value)=>{const n=document.createElement("span");n.className=name;if(value)n.textContent=value;return n;};
  function rowContents(kind,title,description,arrow){
    const badge=span("guide-icon "+kind);badge.setAttribute("aria-hidden","true");
    const ns="http://www.w3.org/2000/svg", svg=document.createElementNS(ns,"svg"), use=document.createElementNS(ns,"use");
    svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("focusable","false");use.setAttribute("href","assets/icons/guide-icons.svg#"+kind);svg.append(use);badge.append(svg);
    const copy=span("guide-label"), heading=document.createElement("strong"), note=document.createElement("small"), end=span("guide-end",arrow);
    heading.textContent=title;note.textContent=description;copy.append(heading,note);end.setAttribute("aria-hidden","true");
    if(!arrow)end.append(span("guide-plus"));
    return [badge,copy,end];
  }
  function link({href,kind,title,description,external=false}){
    const n=document.createElement("a");n.className="guide-row";n.href=href;
    if(external){n.target="_blank";n.rel="noopener noreferrer";}
    n.append(...rowContents(kind,title,description,external?"↗":"→"));return n;
  }
  function fold({kind,title,description,body}){
    const d=document.createElement("details"), s=document.createElement("summary"), content=document.createElement("div");
    d.className="guide-fold";s.className="guide-row";content.className="guide-body";
    s.append(...rowContents(kind,title,description));content.append(body);d.append(s,content);return d;
  }
  function openLinkedFold(){
    if(!location.hash)return;
    let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
    const target=document.getElementById(id);
    if(!target)return;
    for(let node=target;node;node=node.parentElement){
      if(node instanceof HTMLDetailsElement && node.classList.contains("guide-fold"))node.open=true;
    }
  }
  window.HistoryGuide=Object.freeze({link,fold});
  openLinkedFold();window.addEventListener("hashchange",openLinkedFold);
})();
