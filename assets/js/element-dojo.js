(() => {
  'use strict';
  // Element names and symbols: IUPAC periodic table and Chemical Society of Japan.
  const raw = 'H 水素|He ヘリウム|Li リチウム|Be ベリリウム|B ホウ素|C 炭素|N 窒素|O 酸素|F フッ素|Ne ネオン|Na ナトリウム|Mg マグネシウム|Al アルミニウム|Si ケイ素|P リン|S 硫黄|Cl 塩素|Ar アルゴン|K カリウム|Ca カルシウム|Sc スカンジウム|Ti チタン|V バナジウム|Cr クロム|Mn マンガン|Fe 鉄|Co コバルト|Ni ニッケル|Cu 銅|Zn 亜鉛|Ga ガリウム|Ge ゲルマニウム|As ヒ素|Se セレン|Br 臭素|Kr クリプトン|Rb ルビジウム|Sr ストロンチウム|Y イットリウム|Zr ジルコニウム|Nb ニオブ|Mo モリブデン|Tc テクネチウム|Ru ルテニウム|Rh ロジウム|Pd パラジウム|Ag 銀|Cd カドミウム|In インジウム|Sn スズ|Sb アンチモン|Te テルル|I ヨウ素|Xe キセノン|Cs セシウム|Ba バリウム|La ランタン|Ce セリウム|Pr プラセオジム|Nd ネオジム|Pm プロメチウム|Sm サマリウム|Eu ユウロピウム|Gd ガドリニウム|Tb テルビウム|Dy ジスプロシウム|Ho ホルミウム|Er エルビウム|Tm ツリウム|Yb イッテルビウム|Lu ルテチウム|Hf ハフニウム|Ta タンタル|W タングステン|Re レニウム|Os オスミウム|Ir イリジウム|Pt 白金|Au 金|Hg 水銀|Tl タリウム|Pb 鉛|Bi ビスマス|Po ポロニウム|At アスタチン|Rn ラドン|Fr フランシウム|Ra ラジウム|Ac アクチニウム|Th トリウム|Pa プロトアクチニウム|U ウラン|Np ネプツニウム|Pu プルトニウム|Am アメリシウム|Cm キュリウム|Bk バークリウム|Cf カリホルニウム|Es アインスタイニウム|Fm フェルミウム|Md メンデレビウム|No ノーベリウム|Lr ローレンシウム|Rf ラザホージウム|Db ドブニウム|Sg シーボーギウム|Bh ボーリウム|Hs ハッシウム|Mt マイトネリウム|Ds ダームスタチウム|Rg レントゲニウム|Cn コペルニシウム|Nh ニホニウム|Fl フレロビウム|Mc モスコビウム|Lv リバモリウム|Ts テネシン|Og オガネソン';
  const elements = raw.split('|').map((s,i) => {const [symbol,name]=s.split(' ');return {z:i+1,symbol,name};});
  const byId = z => elements[z-1];
  const modes=['symbol','name','number'];
  const $=id=>document.getElementById(id);
  const key='nz-element-dojo-v1';
  let state={stats:{},round:null,settings:{range:'20',mode:'mixed',length:'10',typed:false}};
  try { const old=JSON.parse(localStorage.getItem(key)||'null'); if(old&&old.stats&&old.settings)state=old; } catch {}
  function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{}}
  const getStat=z=>state.stats[z]||{seen:0,streak:{symbol:0,name:0,number:0},miss:{}};
  const mastered=z=>modes.every(m=>(getStat(z).streak[m]||0)>=2);
  const missed=z=>modes.some(m=>getStat(z).miss[m]);
  const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const field=(e,m)=>String(m==='number'?e.z:e[m]);
  function position(z){
    if(z===1)return [1,1];if(z===2)return [1,18];
    if(z<=10)return [2,z<=4?z-2:z+8];
    if(z<=18)return [3,z<=12?z-10:z];
    if(z<=36)return [4,z-18]; if(z<=54)return [5,z-36];
    if(z<=56)return [6,z-54];if(z<=71)return [9,z-54];
    if(z<=86)return [6,z-68];if(z<=88)return [7,z-86];
    if(z<=103)return [10,z-86];return [7,z-100];
  }
  function family(e){const [r,g]=position(e.z);if(r>=9)return 'f';if(g===1&&e.z!==1)return 'alkali';if(g===2)return 'earth';if(g===17)return 'halogen';if(g===18)return 'noble';if(r>=4&&g>=3&&g<=12)return 'd';return 'main';}
  const reduceName=s=>s.normalize('NFKC').trim().replace(/[ぁ-ん]/g,c=>String.fromCharCode(c.charCodeAt(0)+96)).replace(/\s+/g,'');
  const aliases={1:['スイソ'],5:['硼素','ホウソ'],6:['タンソ'],7:['チッソ'],8:['サンソ'],9:['弗素','フッソ'],14:['珪素','硅素','ケイソ'],16:['イオウ'],17:['エンソ'],26:['テツ'],29:['ドウ'],30:['アエン'],33:['砒素','ヒソ'],35:['シュウソ'],47:['ギン'],50:['錫'],53:['沃素','ヨウソ'],78:['プラチナ','ハッキン'],79:['キン'],80:['スイギン'],82:['ナマリ']};
  function equals(input,e,m){const t=input.normalize('NFKC').trim();if(m==='number') return /^\d+$/.test(t)&&Number(t)===e.z;if(m==='symbol')return t===e.symbol;return [e.name,...(aliases[e.z]||[])].some(n=>reduceName(t)===reduceName(n));}
  function updateProgress(){const n=elements.filter(e=>mastered(e.z)).length; $('mastered').textContent=n;$('overall').value=n;$('seen').textContent=elements.filter(e=>getStat(e.z).seen).length+' 元素に挑戦';const misses=elements.filter(e=>missed(e.z)).length;$('miss-count').textContent='復習待ち '+misses;$('review').disabled=!misses;$('result-review').disabled=!misses; const unfinished=!!state.round&&state.round.i<state.round.questions.length;$('resume').hidden=!unfinished;$('resume').className=unfinished?'ed-primary':'';$('start').className=unfinished?'':'ed-primary';$('start').textContent=unfinished?'新しく練習を始める':'練習を始める →';$('setup-note').textContent=unfinished?'途中の練習があります（'+state.round.questions.filter(q=>q.answer!==null).length+' / '+state.round.questions.length+'問回答済み）。新しい練習や復習で置き換える前に確認します。':'';}
  function readSettings(){state.settings={range:$('range').value,mode:$('mode').value,length:$('length').value,typed:$('typed').checked};save();}
  ['range','mode','length','typed'].forEach(i=>{$(i)[i==='typed'?'checked':'value']=state.settings[i];$(i).addEventListener('change',readSettings);});
  function show(which){for(const id of ['setup','quiz','result'])$(id).hidden=id!==which;updateProgress();}
  function tab(which){for(const id of ['practice','table'])$(id).hidden=id!==which;document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===which)));if(which==='table')renderTable();}
  document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>tab(b.dataset.tab)));
  function start(review){if(state.round&&state.round.i<state.round.questions.length&&!window.confirm('途中の練習を終了し、'+(review?'間違えた元素の復習':'新しい練習')+'に切り替えますか？ 元素ごとの学習記録は残りますが、途中の問題セットは置き換わります。'))return;readSettings();let pool=elements.filter(e=>review?missed(e.z):e.z<=Number(state.settings.range));if(!pool.length){$('setup-note').textContent='復習する元素はありません。';return;}const available=shuffle(pool),num=review?pool.length:state.settings.length==='all'?pool.length:Math.min(Number(state.settings.length),pool.length),questions=available.slice(0,num).map(e=>{
      const wrong=modes.filter(m=>getStat(e.z).miss[m]);
      const m=review?shuffle(wrong)[0]:state.settings.mode==='mixed'?shuffle(modes.filter(m=>(getStat(e.z).streak[m]||0)<2).length?modes.filter(m=>(getStat(e.z).streak[m]||0)<2):modes)[0]:state.settings.mode;
      const distractors=shuffle(elements.filter(x=>x.z!==e.z&&x.z<=Math.max(20,Number(state.settings.range),e.z))).slice(0,3).map(x=>field(x,m));
      return {z:e.z,mode:m,options:shuffle([field(e,m),...distractors]),answer:null,correct:null};
    });
    state.round={questions,i:0,typed:state.settings.typed,review};save();renderQuestion();
  }
  function renderQuestion(){const r=state.round;if(!r||r.i>=r.questions.length){finish();return;}show('quiz');const q=r.questions[r.i],e=byId(q.z);$('counter').textContent=(r.i+1)+' / '+r.questions.length+' 問';$('round-progress').max=r.questions.length;$('round-progress').value=r.i+Number(q.answer!==null);$('instruction').textContent=q.mode==='symbol'?'この元素の記号は？（大文字・小文字に注意）':q.mode==='name'?'この元素の名前は？':'この元素の原子番号は？';$('prompt').textContent=q.mode==='symbol'?e.name:e.symbol;$('choices').replaceChildren();$('choices').hidden=r.typed;$('type-form').hidden=!r.typed;$('answer').value=q.answer||'';$('answer').disabled=q.answer!==null;$('type-form').querySelector('button').disabled=q.answer!==null;$('answer').inputMode=q.mode==='number'?'numeric':'text';
    if(!r.typed)for(const option of q.options){const b=document.createElement('button');b.textContent=option;b.dataset.answer=option;b.addEventListener('click',()=>answer(option));$('choices').append(b);}
    $('feedback').hidden=true;$('explanation').hidden=true;$('explanation').replaceChildren();$('next').hidden=true;if(q.answer!==null)showAnswer();
  }
  function answer(value){const r=state.round,q=r?.questions[r.i];if(!q||q.answer!==null||!value.trim())return;const e=byId(q.z),m=q.mode,ok=equals(value,e,m);q.answer=value;q.correct=ok;const s=getStat(e.z);s.seen++;s.streak[m]=ok?(s.streak[m]||0)+1:0;s.miss[m]=!ok;state.stats[e.z]=s;save();showAnswer();updateProgress();}
  function showAnswer(){const r=state.round,q=r.questions[r.i],e=byId(q.z),correct=field(e,q.mode);for(const b of $('choices').children){b.disabled=true;if(b.dataset.answer===correct)b.classList.add('correct');if(b.dataset.answer===q.answer&&!q.correct)b.classList.add('wrong');}
    $('answer').disabled=true;$('type-form').querySelector('button').disabled=true;const fb=$('feedback');fb.className=q.correct?'ok':'ng';fb.textContent=(q.correct?'正解！':'正解は '+correct+'。')+'  原子番号 '+e.z+'：'+e.symbol+'（'+e.name+'）';
    if(!q.correct){const hint=document.createElement('div');hint.className='ed-memory-tip';const h=document.createElement('strong');h.textContent='💡 覚え方のコツ';const p=document.createElement('p');p.textContent=globalThis.ElementLearning.hint(e,q.mode);hint.append(h,p);
      const confused=elements.find(n=>n.z!==e.z&&equals(q.answer,n,q.mode));if(confused){const contrast=document.createElement('p');contrast.className='ed-memory-contrast';contrast.textContent='選んだ '+q.answer+' は '+confused.z+'番 '+confused.symbol+'（'+confused.name+'）。'+e.symbol+' と区別しよう。';hint.append(contrast);}
      const nearby=document.createElement('div');nearby.className='ed-memory-row';nearby.setAttribute('aria-label','原子番号順の前後の元素');for(const n of elements.slice(Math.max(0,e.z-2),Math.min(elements.length,e.z+1))){const card=document.createElement('div');card.className='ed-memory-cell '+(n.z===e.z?'active':'');const num=document.createElement('small');num.textContent=n.z;const sym=document.createElement('b');sym.textContent=n.symbol;const name=document.createElement('small');name.textContent=n.name;card.append(num,sym,name);nearby.append(card);}hint.append(nearby);fb.append(hint);}
    fb.hidden=false;const explanation=$('explanation');explanation.replaceChildren(globalThis.ElementExplanation.explain(e,q.mode,elements,position,family,q.correct));explanation.hidden=false;$('next').textContent=r.i+1===r.questions.length?'結果を見る →':'次の問題 →';$('next').hidden=false;$('round-progress').value=r.i+1;}
  function finish(){if(!state.round){show('setup');return;}const r=state.round,score=r.questions.filter(q=>q.correct).length;show('result');$('score').textContent=score+' / '+r.questions.length+' 問正解';$('result-note').textContent=score===r.questions.length?'すべて正解！ 次は別の出題形式にも挑戦してみよう。':'間違えた元素を復習して、もう一度チャレンジ！';}
  $('start').onclick=()=>start(false);$('review').onclick=()=>start(true);$('result-review').onclick=()=>start(true);$('retry').onclick=()=>start(false);$('resume').onclick=renderQuestion;$('pause').onclick=()=>{save();show('setup');};$('settings').onclick=()=>show('setup');
  $('type-form').onsubmit=e=>{e.preventDefault();answer($('answer').value);};$('next').onclick=()=>{const r=state.round;if(!r||r.questions[r.i]?.answer===null)return;r.i++;save();renderQuestion();$('quiz').scrollIntoView({block:'start',behavior:'instant'});};
  let selected=null;
  function renderTable(){const grid=$('periodic');grid.replaceChildren();grid.className='ed-grid hide-'+$('hide-fields').value;const search=reduceName($('element-search').value).toLowerCase();
    for(let g=1;g<=18;g++){const x=document.createElement('span');x.className='ed-axis';x.textContent=g;x.style.gridColumn=g+1;x.style.gridRow=1;grid.append(x);}for(let r=1;r<=7;r++){const x=document.createElement('span');x.className='ed-axis';x.textContent=r;x.style.gridColumn=1;x.style.gridRow=r+1;grid.append(x);}
    for(const [r,label] of [[6,'57〜71'],[7,'89〜103']]){const span=document.createElement('div');span.className='ed-placeholder';span.textContent=label+' ↓';span.style.gridRow=r+1;span.style.gridColumn=4;grid.append(span);}
    for(const e of elements){const [r,c]=position(e.z),b=document.createElement('button');b.type='button';b.className='c-'+family(e)+(mastered(e.z)?' marked':'')+(selected===e.z?' selected':'');b.style.gridColumn=c+1;b.style.gridRow=r+1;b.dataset.z=e.z;b.setAttribute('aria-haspopup','dialog');const hidden=$('hide-fields').value;b.setAttribute('aria-label',selected===e.z||hidden==='none'?e.z+' '+e.symbol+' '+e.name:'元素 '+(hidden!=='number'?e.z:'')+' '+(hidden!=='symbol'?e.symbol:'')+' '+(hidden!=='name'?e.name:''));if(search&&!(e.symbol.toLowerCase().includes(search)||String(e.z)===search||[e.name,...(aliases[e.z]||[])].some(n=>reduceName(n).toLowerCase().includes(search))))b.classList.add('filtered');for(const [tag,cls,value] of [['small','num',e.z],['b','symbol',e.symbol],['small','name',e.name]]){const x=document.createElement(tag);x.className=cls;x.textContent=value;b.append(x);}b.onclick=()=>{selected=e.z;renderTable();$('element-detail').replaceChildren();const title=document.createElement('strong');title.textContent=e.symbol+'　'+e.name;const p=document.createElement('div');p.textContent='原子番号 '+e.z+'（陽子の数：'+e.z+'）';$('element-detail').append(title,p);openElement(e);};grid.append(b);}
  }
  function openElement(e){
    const dlg=$('element-dialog'),tile=$('periodic').querySelector('[data-z="'+e.z+'"]');
    $('element-dialog-title').textContent=e.name+'（'+e.symbol+'）';
    $('element-dialog-content').replaceChildren(globalThis.ElementExplanation.explain(e,'number',elements,position,family,false));
    dlg.showModal();dlg.scrollTop=0;
    dlg.addEventListener('close',()=>tile?.focus({preventScroll:true}),{once:true});
  }
  $('hide-fields').onchange=()=>{selected=null;$('element-detail').textContent='元素を選んでみよう。';renderTable();};$('element-search').oninput=renderTable;
  function openFamily(key,button){const g=globalThis.ElementLearning.groups[key];if(!g)return;const dlg=$('family-dialog');$('family-title').textContent=g.title;$('family-location').textContent=g.location;$('family-reason').textContent=g.reason;$('family-feature').textContent=g.feature;$('family-example').textContent=g.example;$('family-note').hidden=!g.note;$('family-note').textContent=g.note||'';
    const members=$('family-members');members.replaceChildren();for(const z of g.members){const e=byId(z),card=document.createElement('span');card.className='c-'+key;card.textContent=e.z+' '+e.symbol;card.setAttribute('aria-label',e.z+' '+e.symbol+' '+e.name);members.append(card);}
    const diagram=$('family-diagram');diagram.replaceChildren();diagram.hidden=!g.dots;
    if(g.dots){const row=document.createElement('div');row.className='ed-electron-slots';row.setAttribute('aria-hidden','true');for(let i=0;i<8;i++){const slot=document.createElement('span');slot.className=i<g.dots?'filled':'';slot.textContent=i<g.dots?'●':'○';row.append(slot);}const cap=document.createElement('p');cap.textContent=g.dotText;const label=document.createElement('small');label.textContent='典型例の最外殻電子（模式図）';diagram.append(label,row,cap);}
    dlg.showModal();dlg.addEventListener('close',()=>button.focus(),{once:true});}
  document.querySelectorAll('[data-family]').forEach(b=>b.addEventListener('click',()=>openFamily(b.dataset.family,b)));
  updateProgress();show('setup');renderTable();
})();
