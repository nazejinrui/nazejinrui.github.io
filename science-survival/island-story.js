(() => {
'use strict';
const key = 'nazejinrui.island.routes.v1';
const steps = [
  {title:'波の届く場所から離れよう', scene:'岸にたどり着いた。まずは波と潮が届かず、崖の下でもない場所へ。手元にはスマホ、笛、上着、飲み水がある。', choices:{
    safe:['安全な場所へ移動する','波と潮が届かない安全な場所に移動した。']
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
const owns = (choices,id) => typeof id === 'string' && Object.prototype.hasOwnProperty.call(choices,id);
const valid = (route) => Array.isArray(route) && route.length === steps.length && route.every((id,i)=>owns(steps[i].choices,id));
const routeKey = (route) => route.join('|');
function read(storage) {
  const data = JSON.parse(storage.getItem(key) || '[]');
  return Array.isArray(data) ? data.filter(valid).slice(0,12) : [];
}
function save(storage, route) {
  if (!valid(route)) return false;
  let past;
  try { past=read(storage); } catch (_) { past=[]; }
  storage.setItem(key, JSON.stringify([route,...past.filter(r=>routeKey(r)!==routeKey(route))].slice(0,12)));
  return true;
}
function context(route, step) {
  if (step < 2) return '';
  const state = route[1];
  if (step === 2) return {
    call:'118番で居場所を伝えられた。指示があれば優先しよう。',
    wet:'スマホは使えない。笛と目立つ色が、今の連絡手段だ。',
    offline:'まだ圏外。スマホは使える状態なので、電波が戻ったら連絡できる。'
  }[state];
  const weather=route[2]==='rain'?'雨風をよけながら':'日陰で体力を温存しながら';
  return state==='call'?weather+'、通報で伝えた場所が安全ならそこを保とう。':weather+'、安全な場所から見つけてもらう準備をしよう。';
}
if (typeof module==='object' && module.exports) module.exports={steps,valid,save,read,context};
const modeForHash = (hash) => hash==='#story' ? 'story' : hash==='#roadmap'||hash==='#sources' ? 'basic' : 'choose';
if (typeof module==='object' && module.exports) module.exports.modeForHash=modeForHash;
if (typeof document==='undefined') return;
const root=document.querySelector('[data-island-story]');
if (!root) return;
const title=root.querySelector('[data-story-title]');
const screen=root.querySelector('[data-story-screen]');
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
  const index=route.length;
  if (index===steps.length) {
    title.textContent='わたしのロードマップ';
    screen.append(make('p','選んだ状況と、そのときに取る行動をまとめました。救助の到着を保証するものではありません。'));
    appendRoute(route);
    const buttons=make('div',null,'survival-story-actions');
    buttons.append(button('マイロードマップに保存',()=>{
      try {
        if(!save(window.localStorage,route)) throw new Error('incomplete');
        status.textContent='保存しました。同じブラウザのマイロードマップから開けます。';
      } catch (_) {
        status.textContent='このブラウザでは保存できません。結果は画面で確認できます。';
      }
    },true),button('ひとつ戻る',()=>{route.pop();render(true);}),button('もう一度選ぶ',()=>{route=[];render(true);}));
    screen.append(buttons);
  } else {
    const step=steps[index];
    title.textContent=(index+1)+' / '+steps.length+'　'+step.title;
    if(index>0) screen.append(make('p',steps[index-1].choices[route[index-1]][1],'survival-story-feedback'));
    const changed=context(route,index);
    if(changed) screen.append(make('p',changed));
    const frame=sceneImage(index===1?1:index===2?3:index===3?4:1,route);
    if(frame) screen.append(frame);
    screen.append(make('p',step.scene));
    const choices=make('div',null,'survival-story-choices');
    for(const [id,data] of Object.entries(step.choices)){
      choices.append(button(data[0],()=>{route.push(id);render(true);},index===0));
    }
    screen.append(choices);
    if(index) screen.append(button('ひとつ戻る',()=>{route.pop();render(true);}));
  }
  if (focus) title.focus();
}
function appendRoute(result) {
  const list=make('ol',null,'survival-story-result');
  for(let i=0;i<steps.length;i++){
    const line=make('li');
    const data=steps[i].choices[result[i]];
    line.append(make('strong',data[0]),make('p',data[1]));
    list.append(line);
  }
  screen.append(list);
}
function savedView(focus=true) {
  status.textContent='';
  title.textContent='マイロードマップ';
  screen.replaceChildren();
  screen.append(make('p','ここに保存したルートはこのブラウザ内だけで見られます。ログインや端末間の同期はありません。'));
  let picked=[];
  try { picked=read(window.localStorage); }
  catch (_) { screen.append(make('p','このブラウザの保存データを開けませんでした。')); }
  if(!picked.length)screen.append(make('p','保存したロードマップはまだありません。'));
  for(const item of picked) {
    const caption=item.slice(1).map((id,i)=>steps[i+1].choices[id][0]).join(' → ');
    const details=make('details',null,'survival-story-saved');
    const list=make('ol');
    details.append(make('summary',caption));
    item.forEach((id,i)=>list.append(make('li',steps[i].choices[id][1])));
    details.append(list);
    screen.append(details);
  }
  screen.append(button(route.length===steps.length?'いまの結果に戻る':'ストーリーに戻る',()=>render(true),true));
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