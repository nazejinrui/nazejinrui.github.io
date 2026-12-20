(() => {
'use strict';
const key = 'nazejinrui.island.routes.v1';
const steps = [
  {title:'日が暮れる前に、島にいることを知らせろ', mission:'最初の課題', scene:'船のトラブルで無人島に流れ着いた。戻る船はない。手元にはスマホ、笛、上着、少しの飲み水。スマホが使えるかはまだ分からない。', choices:{
    safe:['まず波の届かない、足元が安全な場所へ','波と潮が届かない安全な場所に移動した。']
  }},
  {title:'スマホは使える？', scene:'足元が安全になった。次は、外に自分の居場所を知らせたい。スマホの状態は？', choices:{
    call:['スマホが使えて、通話できる','日本の海の事故として118番へ。分かる範囲で現在地、目印、何が起きたかを伝え、指示を聞く。'],
    wet:['スマホが濡れて動かない','通話できない。スマホの復旧を当てにせず、安全な場所から笛や目立つ上着で合図する。'],
    offline:['スマホは動くけど、圏外','つながる場所を求めて崖や波打ち際には行かない。安全な場所から笛や上着で知らせ、電波が戻ったら118番へ。']
  }},
  {title:'待つ間、どうやって体を守る？', scene:'救助がすぐ来るとは限らない。合図できる安全な場所を保ち、手元の飲み水を使う。', choices:{
    sun:['日差しが強い','日陰で体力を温存し、手元の飲み水を飲む。海水は飲まない。'],
    rain:['風や雨で体が冷える','安全な範囲で雨風をよけ、上着で冷えを防ぐ。海水は飲まない。']
  }},
  {title:'沖に船は見える？', scene:'安全な場所から沖を見渡す。船が見えても海には入らない。', choices:{
    boat:['沖に船が見える','安全な場所から上着や笛で合図する。見つけてもらえたら、救助する人の指示に従う。'],
    wait:['まだ船は見えない','安全な場所を保つ。笛や目立つ上着を手元に置き、人や船に気づいたときに合図できるようにする。']
  }}
];
const own=(obj,id)=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(obj,id);
const lab={
  clue:{title:'飲み水が残り少ない。海水から塩を分けられる？',mission:'次の課題',scene:'連絡できないまま朝になった。飲み水は残り少ない。海は目の前だけど、海水は飲めない。',clue:'荷物にかぶせたシートの裏に、水滴を見つけた。飲めるかは分からない。でも水が姿を変えた手がかりかも。どっちの予想を模型で試す？',choices:{
    cloth:['布でこせば、塩だけ残る？','予想：布は細かいものも止めるから、塩も引っかかるかもしれない。'],
    vapor:['水だけ蒸発させて、冷やしたら？','予想：水が空気に出ていくなら、塩は元の場所に残るかもしれない。']
  }},
  cloth:{title:'透明になっても、塩はどこへ？',scene:'模型では、砂は布に引っかかった。でも水に溶けた塩は水といっしょに通った。見た目が透明でも、中身まで同じとは限らない。',diagram:['海水と砂','布でこす','砂は残る。溶けた塩は通る'],choices:{
    change:['布では分けられない。蒸発の模型で確かめる','水だけが蒸発し、残った側に塩がとどまる。水蒸気を冷やすと水滴になる。ただし、現地の水滴の安全性や量は、この模型では分からない。']
  }},
  vapor:{title:'水は姿を変え、塩は残った',scene:'模型では、水は蒸発（じょうはつ）して、冷やすと別の場所で水滴になった。塩は元の側に残った。シートの水滴も、水蒸気が冷えた可能性がある。でも由来も安全性も分からない。',diagram:['塩が溶けた水','水が蒸発。塩は残る','冷えると水滴'],choices:{
    limits:['仕組みは分かった。飲める水ができたとは決めつけない','模型では塩と水を分けられた。現地で飲める量や安全性は確認できていないので、手元の飲み水と合図を優先する。']
  }}
};
const nodes={safe:steps[0],phone:steps[1],weather:steps[2],boat:steps[3],...lab};
const groups={safe:'行動',phone:'状況と行動',clue:'見つけた手がかりと予想',cloth:'模型で分かったこと',vapor:'模型で分かったこと',weather:'体を守る判断',boat:'次に取る行動'};
const nextFor=(id,choice)=>({safe:'phone',phone:choice==='call'?'weather':'clue',clue:choice,cloth:'weather',vapor:'weather',weather:'boat',boat:null})[id];
function validateTrail(trail){
  if(!Array.isArray(trail)||trail.length>6)return false;
  let next='safe';
  for(const pair of trail){
    if(!next||!Array.isArray(pair)||pair.length!==2||pair[0]!==next||!own(nodes[next].choices,pair[1]))return false;
    next=nextFor(next,pair[1]);
  }
  return next;
}
function snapshot(trail){
  if(validateTrail(trail)!==null)return null;
  return {v:2,id:trail.map(x=>x.join(':')).join('|'),rows:trail.map(([id,choice])=>({
    scene:id,choice,group:groups[id],title:nodes[id].title,label:nodes[id].choices[choice][0],detail:nodes[id].choices[choice][1]
  }))};
}
function oldSnapshot(old){
  const legacy=['safe','phone','weather','boat'];
  if(old.length!==legacy.length||!old.every((k,i)=>own(nodes[legacy[i]].choices,k)))return null;
  return {v:2,id:'legacy:'+old.join('|'),rows:old.map((choice,i)=>{
    const id=legacy[i],data=nodes[id].choices[choice];return {scene:id,choice,group:groups[id],title:nodes[id].title,label:data[0],detail:data[1]};
  })};
}
const safeText=(s)=>typeof s==='string'&&s.length>0&&s.length<2000;
function read(storage){
  const data=JSON.parse(storage.getItem(key)||'[]');
  if(!Array.isArray(data))return [];
  return data.map(x=>Array.isArray(x)?oldSnapshot(x):x).filter(x=>x&&x.v===2&&safeText(x.id)&&Array.isArray(x.rows)&&x.rows.length>=4&&x.rows.length<=12&&x.rows.every(y=>y&&['scene','choice','group','title','label','detail'].every(k=>safeText(y[k])))).slice(0,100);
}
function save(storage,trail){
  const row=snapshot(trail);if(!row)return false;
  let past;try{past=read(storage);}catch(_){past=[];}
  storage.setItem(key,JSON.stringify([row,...past.filter(r=>r.id!==row.id||JSON.stringify(r.rows)!==JSON.stringify(row.rows))].slice(0,100)));return true;
}
const modeForHash = (hash) => hash==='#story' ? 'story' : hash==='#roadmap'||hash==='#sources' ? 'basic' : 'choose';
if(typeof module==='object'&&module.exports)module.exports={steps,nodes,nextFor,validateTrail,snapshot,read,save,modeForHash};
if(typeof document==='undefined')return;
const root=document.querySelector('[data-island-story]');
if (!root) return;
const title=root.querySelector('[data-story-title]');
const screen=root.querySelector('[data-story-screen]');
const tag=root.querySelector('[data-story-mission-tag]');
const status=root.querySelector('[data-story-status]');
const artSource=root.querySelector('[data-story-source]');
let route=[];
const make=(tag,content,cls) => {
  const n=document.createElement(tag);
  if (content) n.textContent=content;
  if (cls) n.className=cls;
  return n;
};
const button=(text,run,primary=false) => {
  const n=make('button',text,primary?'survival-story-primary':'');
  n.type='button';
  n.addEventListener('click',run);
  return n;
};
function sceneImage(stage,route) {
  const img=artSource?.content.querySelector('img');
  if (!img) return;
  const frame=make('figure',null,'survival-stage-art survival-story-art');
  frame.dataset.stage=stage;
  const copy=img.cloneNode(true);
  copy.alt='';
  copy.removeAttribute('loading');
  frame.append(copy);
  return frame;
}
function render(focus=false) {
  status.textContent='';
  screen.replaceChildren();
  const nodeId=validateTrail(route);
  const mission=nodes[nodeId]?.mission;
  root.dataset.storyMission=mission?'yes':'no';
  tag.hidden=!mission;
  tag.textContent=mission||'';
  if(nodeId===null){
    title.textContent='わたしのロードマップ';
    screen.append(make('p','見つけた手がかり、予想、取った行動を順番に振り返れます。これは物語の記録で、救助や飲み水の確保を保証するものではありません。'));
    appendRows(snapshot(route).rows);
    const buttons=make('div',null,'survival-story-actions');
    buttons.append(button('マイロードマップに保存',()=>{
      try{
        if(!save(window.localStorage,route))throw new Error('incomplete');
        status.textContent='保存しました。同じブラウザのマイロードマップから開けます。';
      }catch(_){status.textContent='このブラウザでは保存できません。結果は画面で確認できます。';}
    },true),button('ひとつ戻る',()=>{route.pop();render(true);}),button('もう一度選ぶ',()=>{route=[];render(true);}));
    screen.append(buttons);
  }else{
    const step=nodes[nodeId], planned=route.find(p=>p[0]==='phone')?.[1], total=!planned?'':planned==='call'?' / 4':' / 6';
    title.textContent=mission?step.title:(route.length+1)+total+'　'+step.title;
    const previous=route.at(-1);
    if(previous)screen.append(make('p',nodes[previous[0]].choices[previous[1]][1],'survival-story-feedback'));
    const imageStage={safe:1,phone:1,weather:3,boat:4}[nodeId];
    if(mission)screen.append(make('p',step.scene,'survival-mission-stakes'));
    if(imageStage){const frame=sceneImage(imageStage,route);if(frame)screen.append(frame);}
    if(!mission)screen.append(make('p',step.scene));
    if(step.clue){const note=make('div',null,'survival-story-feedback');note.append(make('strong','手がかり'),make('p',step.clue));screen.append(note);}
    if(nodeId==='weather'&&planned!=='call')screen.append(make('p','水の仕組みは手がかりになった。でも救助への合図は続けよう。模型は飲料水の作り方ではありません。','survival-story-feedback'));
    if(step.diagram){
      const box=make('div',null,'survival-lab-diagram');
      box.append(make('p','模型の結果。実際に飲める水が得られたわけではありません。','survival-lab-label'));
      const model=make('ol',null,'survival-lab-phases');
      for(const x of step.diagram)model.append(make('li',x));
      box.append(model);screen.append(box);
    }
    const choices=make('div',null,'survival-story-choices');
    for(const [id,data] of Object.entries(step.choices))choices.append(button(data[0],()=>{route.push([nodeId,id]);render(true);},Object.keys(step.choices).length===1));
    screen.append(choices);
    if(route.length)screen.append(button('ひとつ戻る',()=>{route.pop();render(true);}));
  }
  if(focus)title.focus();
}
function appendRows(rows,container=screen) {
  const list=make('ol',null,'survival-story-result');
  for(const row of rows){
    const line=make('li');
    line.append(make('small',row.group,'survival-lab-label'),make('strong',row.label),make('p',row.detail));
    list.append(line);
  }
  container.append(list);
}
function savedView(focus=true) {
  status.textContent='';
  title.textContent='マイロードマップ'; screen.replaceChildren();
  root.dataset.storyMission='no';tag.hidden=true;
  screen.append(make('p','保存したルートはこのブラウザ内だけで見られます。ログインや端末間の同期はありません。'));
  let picked=[];
  try{picked=read(window.localStorage);}catch(_){screen.append(make('p','このブラウザの保存データを開けませんでした。'));}
  if(!picked.length)screen.append(make('p','保存したロードマップはまだありません。'));
  for(const record of picked){
    const details=make('details',null,'survival-story-saved');
    const caption=record.rows.filter(x=>x.scene==='phone'||x.scene==='clue').map(x=>x.label).join(' → ');
    details.append(make('summary',caption||'保存したルート'));
    appendRows(record.rows,details);screen.append(details);
  }
  screen.append(button(validateTrail(route)===null?'いまの結果に戻る':'ストーリーに戻る',()=>render(true),true));
  if(focus)title.focus();
}
root.querySelector('[data-story-saved]').addEventListener('click',()=>savedView());
function showMode(focus=false) {
  const mode=modeForHash(window.location.hash);
  const intro=document.querySelector('[data-island-intro]');
  const pageTitle=document.querySelector('[data-island-mode-title]');
  const back=document.querySelector('[data-island-mode-back]');
  const roadmap=document.querySelector('[data-island-basic]');
  const note=document.querySelector('[data-island-basic-note]');
  const sources=document.querySelector('[data-island-sources]');
  intro.hidden=mode!=='choose';
  pageTitle.hidden=mode==='choose';
  back.hidden=mode==='choose';
  root.hidden=mode!=='story';
  roadmap.hidden=mode!=='basic';
  note.hidden=mode!=='basic';
  sources.hidden=mode==='choose';
  if(focus){
    const target=mode==='story'?title:mode==='basic'?roadmap.querySelector('h2'):intro.querySelector('h1');
    target.setAttribute('tabindex','-1');
    target.focus();
  }
}
render();
showMode();
window.addEventListener('hashchange',()=>showMode(true));
})();