(function(){
'use strict';
const $=id=>document.getElementById(id);
const ions={O:{p:8,name:'酸素'},Na:{p:11,name:'ナトリウム'},Cl:{p:17,name:'塩素'}};
let mode='O',electrons=8;
function charge(){const atom=ions[mode],q=atom.p-electrons;$('pnum').textContent=atom.p;$('enum').textContent=electrons;$('net').textContent=q>0?'+'+q:q<0?'−'+Math.abs(q):'0';$('ion-label').textContent=q===0?'中性の'+atom.name+'原子':q>0?'陽イオン（＋）':'陰イオン（−）';$('charge-msg').textContent='+'+atom.p+' − '+electrons+' = '+(q>0?'+'+q:q)+ '。'+(q===0?'陽子と電子が同じ数なので中性。':q>0?'電子が少ないのでプラス。':'電子が多いのでマイナス。')+' 元素は'+atom.name+'のまま。';$('minus-e').disabled=electrons<=atom.p-2;$('plus-e').disabled=electrons>=atom.p+2;document.querySelectorAll('[data-ion]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ion===mode)));}
document.querySelectorAll('[data-ion]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.ion;electrons=ions[mode].p;charge();}));$('minus-e').onclick=()=>{electrons--;charge()};$('plus-e').onclick=()=>{electrons++;charge()};$('reset-e').onclick=()=>{electrons=ions[mode].p;charge()};charge();
const atoms=[['H','水素',[1]],['He','ヘリウム',[2]],['Li','リチウム',[2,1]],['Be','ベリリウム',[2,2]],['B','ホウ素',[2,3]],['C','炭素',[2,4]],['N','窒素',[2,5]],['O','酸素',[2,6]],['F','フッ素',[2,7]],['Ne','ネオン',[2,8]],['Na','ナトリウム',[2,8,1]],['Mg','マグネシウム',[2,8,2]],['Al','アルミニウム',[2,8,3]],['Si','ケイ素',[2,8,4]],['P','リン',[2,8,5]],['S','硫黄',[2,8,6]],['Cl','塩素',[2,8,7]],['Ar','アルゴン',[2,8,8]],['K','カリウム',[2,8,8,1]],['Ca','カルシウム',[2,8,8,2]]];
const caps=[2,8,18,32],labels=['K','L','M','N'];let z=8;
function svgEl(name,attrs){const n=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n}
function atom(){const [sym,name,es]=atoms[z-1];$('atomic-slider').value=z;$('atomic-z').textContent=z;$('atom-symbol').textContent=sym;$('atom-name').textContent=name;$('atom-period').textContent='第'+es.length+'周期';$('atom-p').textContent=z+'個';$('atom-e').textContent=z+'個';$('atom-rings').textContent=es.length+'段';$('atom-config').textContent=es.join(' / ');$('prev-atom').disabled=z===1;$('next-atom').disabled=z===20;document.querySelectorAll('[data-z]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.z)===z)));const svg=$('atom-svg');svg.replaceChildren();svg.setAttribute('aria-label',name+'の電子配置。'+es.map((c,i)=>'第'+(i+1)+'殻'+c+'個').join('、'));const radii=es.length===1?[92]:es.length===2?[64,128]:es.length===3?[52,101,150]:[45,84,123,162];for(let i=es.length-1;i>=0;i--){svg.append(svgEl('circle',{cx:200,cy:200,r:radii[i],fill:i===es.length-1?'#eef5fc':'none',stroke:'#9bbbd3','stroke-width':2}));}svg.append(svgEl('circle',{cx:200,cy:200,r:28,fill:'#fbe1c7',stroke:'#bd7142','stroke-width':2}));const nucleus=svgEl('text',{x:200,y:197,'text-anchor':'middle','font-size':13,'font-weight':'bold',fill:'#984123'});nucleus.textContent='原子核';svg.append(nucleus);const pt=svgEl('text',{x:200,y:212,'text-anchor':'middle','font-size':11,fill:'#984123'});pt.textContent='陽子'+z+'個';svg.append(pt);es.forEach((count,i)=>{for(let j=0;j<count;j++){const a=-Math.PI/2+2*Math.PI*j/count+(i%2===1?0.18:0);svg.append(svgEl('circle',{cx:200+radii[i]*Math.cos(a),cy:200+radii[i]*Math.sin(a),r:9,fill:'#2368a9',stroke:'#fff','stroke-width':2}));}});const list=$('atom-shell-list');list.replaceChildren();es.forEach((c,i)=>{const d=document.createElement('div'),p=document.createElement('progress');p.value=c;p.max=caps[i];p.setAttribute('aria-label',labels[i]+'殻 '+c+'個、最大'+caps[i]+'個');const l=document.createElement('b');l.textContent=labels[i]+'殻';const v=document.createElement('span');v.textContent=c+'/'+caps[i];d.append(l,p,v);list.append(d)});$('atom-tip').textContent=z===8?'第1殻に2個、残り6個は第2殻。酸素は2段。':z===2?'第1殻が2個で満たされた。ヘリウムは反応しにくい。':z===3||z===11?'内側の段が埋まり、新しい段に電子が1個。':z===10||z===18?'外側の電子が8個。希ガスの仲間で反応しにくい。':z===19||z===20?'第3殻が最大の18個になる前に第4殻へ。4sが先に占有される。':'陽子'+z+'個の中性原子なので、電子は'+z+'個。内側から '+es.join('・')+' と配置される。';}
$('atomic-slider').oninput=e=>{z=Number(e.target.value);atom()};$('prev-atom').onclick=()=>{z=Math.max(1,z-1);atom()};$('next-atom').onclick=()=>{z=Math.min(20,z+1);atom()};document.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{z=Number(b.dataset.z);atom()});atom();
const qs=[
['陽子が8個ある原子は何の元素？',['炭素','酸素','窒素','ネオン'],1,'原子番号は陽子の数。8番は酸素 O。'],
['陽子8個、電子10個なら全体の電荷は？',['+2','0','−2','−10'],2,'+8−10=−2。酸化物イオン O²⁻。陽子は変わらない。'],
['中性のナトリウム（原子番号11）の電子の数は？',['8個','10個','11個','12個'],2,'中性原子なら電子数 = 陽子数 = 原子番号。'],
['中性の酸素（原子番号8）の電子殻の配置は？',['8','4・4','2・2・4','2・6'],3,'第1殻には最大2個。残りの6個は第2殻へ。'],
['カリウム（19番）の中性原子の電子配置は？',['2・8・9','2・8・8・1','2・9・8','2・8・7・2'],1,'3dが占有される前に4sが占有されるため、4段目に1個入る。'],
['陽子1個・中性子1個の原子は何の元素？',['ヘリウム','リチウム','水素','酸素'],2,'陽子1個なので水素。同位体の重水素（質量数2）。'],
['酸素分子 O₂ 1個には酸素原子が何個？',['1個','2個','8個','16個'],1,'右下の2は原子2個。酸素の原子番号8は陽子の数。'],
['水分子 H₂O 1個に含まれる原子は？',['水素1個・酸素2個','水素2個・酸素2個','水素2個・酸素1個','酸素だけ3個'],2,'Hの右下の2が水素2個。Oには数字がないので酸素1個。'],
['食塩（固体）NaClの中では何が並んでいる？',['NaとClの独立した分子だけ','Na⁺とCl⁻というイオン','水素原子と酸素原子','電子だけ'],1,'Na⁺とCl⁻が引き合う結晶。化学式はイオンの数の比1:1。'],
['水素分子 H₂ では、水素原子どうしがどう結びつく？',['陽子を交換する','2つの原子が全ての電子を失う','中性子を共有する','電子を1組共有する'],3,'共有結合では電子を2個（1組）共有する。'],
['O²⁻ の右上の「2−」は何を表す？',['酸素原子が2個','電子が陽子より2個少ない','電荷が−2','中性子が2個'],2,'右上は電荷。O²⁻ は酸素原子1個が、電子を陽子より2個多く持つ。O₂ の右下の2は原子数。'],
['酸素 O₂ と水 H₂O のうち、化合物はどちら？',['水 H₂O だけ','酸素 O₂ だけ','両方','どちらも違う'],0,'水は水素と酸素の2種類。酸素 O₂ は酸素だけの単体。原子数と元素の種類数は別。']
];
const host=$('review-root');let answers=new Set(),correct=0;
function build(){host.replaceChildren();answers.clear();correct=0;qs.forEach(([q,opts,key,why],i)=>{const card=document.createElement('section');card.className='at-q';const h=document.createElement('h3');h.textContent=(i+1)+'. '+q;const box=document.createElement('div');box.className='at-q-options';const fb=document.createElement('p');fb.hidden=true;fb.className='at-q-feedback';fb.setAttribute('role','status');const buttons=opts.map((opt,j)=>{const b=document.createElement('button');b.type='button';b.textContent=opt;b.onclick=()=>{if(answers.has(i))return;answers.add(i);if(j===key)correct++;buttons.forEach((v,n)=>{v.disabled=true;if(n===key)v.dataset.correct='true';if(n===j&&j!==key)v.dataset.wrong='true'});fb.hidden=false;fb.textContent=(j===key?'正解！ ':'惜しい！ ')+why;score.textContent=answers.size+' / '+qs.length+'問回答 ・ 正解 '+correct+'問';};box.append(b);return b});card.append(h,box,fb);host.append(card)});const summary=document.createElement('div');summary.className='at-controls';const reset=document.createElement('button');reset.type='button';reset.textContent='もう一度挑戦';reset.onclick=()=>{build();host.scrollIntoView({behavior:'auto'})};score=document.createElement('strong');score.setAttribute('aria-live','polite');score.textContent='0 / '+qs.length+'問回答';summary.append(score,reset);host.append(summary);}
let score;build();
})();

/* Learn-on-demand glossary. Text, links and simple diagrams are authored here;
   no external fetching, personal information or analytics events. */
(function(){
'use strict';
const sources={
 structure:['原子の構造（OpenStax）','https://openstax.org/books/chemistry-atoms-first-2e/pages/2-3-atomic-structure-and-symbolism?modal=MH'],
 electron:['電子配置と周期性（OpenStax）','https://openstax.org/books/chemistry-2e/pages/6-4-electronic-structure-of-atoms-electron-configurations'],
 bonding:['イオン結合（OpenStax）','https://openstax.org/books/chemistry-2e/pages/7-1-ionic-bonding'],
 salt:['食塩と電解質（OpenStax）','https://openstax.org/books/anatomy-and-physiology-2e/pages/2-4-inorganic-compounds-essential-to-human-functioning'],
 body:['神経の電気信号（OpenStax）','https://openstax.org/books/introduction-behavioral-neuroscience/pages/2-3-principles-of-bioelectricity'],
 oxygen:['酸素と化合物（OpenStax）','https://openstax.org/books/chemistry-2e/pages/18-9-occurrence-preparation-and-compounds-of-oxygen'],
 respiration:['細胞呼吸の酸素と電子移動（生化学の教育論文）','https://pmc.ncbi.nlm.nih.gov/articles/PMC4348434/'],
 respiration_flow:['酸素が水になる仕組み（OpenStax Biology 2e）','https://openstax.org/books/biology-2e/pages/7-4-oxidative-phosphorylation'],
 respiration_blood:['血液による酸素の運搬（OpenStax Anatomy and Physiology）','https://openstax.org/books/anatomy-and-physiology/pages/18-3-erythrocytes'],
 classification:['物質の分類（OpenStax）','https://openstax.org/books/chemistry-2e/pages/1-2-phases-and-classification-of-matter'],
 compound:['化学式と化合物（OpenStax）','https://openstax.org/books/chemistry-2e/pages/2-6-ionic-and-molecular-compounds'],
 molecule:['原子・イオン・分子（OpenStax）','https://openstax.org/books/biology-2e/pages/2-1-atoms-isotopes-ions-and-molecules-the-building-blocks']
};
const item=(title,meaning,why,example,related,source,visual)=>({title,meaning,why,example,related,source,visual});
const terms={
 charge:item('電荷（でんか）','電気的に引き合ったり、反発したりする性質の大きさ。プラス・マイナス・0の3つの状態を考えるとわかりやすい。','同じ符号どうしは反発し、反対の符号どうしは引き合う。陽子1個は＋1、電子1個は−1と数える（単位は電気素量）。中性子は電荷0。','「電荷0」は全体にプラス・マイナスの偏りがないという意味。中性子は粒そのものの電荷が0。一方、酸素原子のように陽子8個と電子8個なら、電荷は0でも中に電荷を持つ粒はたくさんある。','neutral,ion,electron','structure','charge'),
 neutral:item('中性（ちゅうせい）','全体の電荷が0になっている状態。何も入っていないという意味ではない。','陽子と電子は同じ大きさで符号が逆。8個ずつなら＋8−8＝0。中性子はそれ自体が電荷0の粒なので、何個あってもこの計算に加わらない。','普段の空気の酸素分子も電気的に中性。中性でも化学反応できるし、電気的な影響を一切受けないというわけではない。','charge,neutron,ion','structure','neutral'),
 ion:item('イオンとは？','電子を受け取ったり失ったりして、原子や分子全体がプラスまたはマイナスの電荷を持ったもの。','電子が減ればプラス（陽イオン）、増えればマイナス（陰イオン）。陽子は変わらないので元素名は同じ。でも電荷や電子の配置が違い、引き合う相手や化学的な性質が変わる。','食塩のNa⁺とCl⁻、体液のK⁺やCa²⁺など、身の回りには普通にイオンがある。水に溶けたイオンは移動でき、電気を運ぶ。','formation,salt,body,oxygen,ion-not-element','bonding','ion'),
 formation:item('自然にイオンになるの？','なるよ。イオンは人間が装置で意図的に作るものだけではない。','別の原子・分子との反応で電子をやり取りするとイオンになることがある。熱や光などで電子が外れることもある。反対に、電子を受け取って中性に戻ることもある。自然に起きるかは周囲の物質や条件で決まる。','食塩の結晶にはもともとNa⁺とCl⁻があり、水に入れると水分子が周囲を囲み、イオンが結晶から離れて動けるようになる。体内にも普通に溶けたイオンがある。','electron-transfer,salt,oxygen,ion','salt','salt'),
 'electron-transfer':item('電子はどこから来る？','陽子や中性子から電子が生まれてくる、と考える必要はない。ふつうの化学反応では、他の物質から電子を受け取るか、他の物質へ渡す。','電子を渡した側はプラス方向に、受け取った側はマイナス方向に変わる。合わせた系の電荷は保存される。電子を共有して結びつく場合もあり、すべてが完全な受け渡しになるわけではない。','金属と非金属が反応してイオン性の化合物ができることがある。例えば塩化ナトリウムではNa⁺とCl⁻が正負の電荷で引き合う。','ion,charge,salt,molecule','bonding','ion'),
 oxygen:item('呼吸した酸素も酸素イオンになる？','普段吸う空気中の酸素は、主に電荷0の酸素分子 O₂。酸素原子 O が2個結びついたものだよ。','O²⁻ は酸素原子1個が電子2個分多く持つ酸化物イオンで、酸素分子O₂とは別物。空気中の酸素が普通に単独のO²⁻として漂っているわけではない。金属などと反応した化合物（例：酸化マグネシウムMgO）では、酸化物イオンが存在する。','吸い込んだ酸素の一部は、肺から血液に入り、細胞へ。ミトコンドリアで電子や水素イオンを受け取って水になるよ。この反応は体が活動に必要なエネルギーを取り出す仕組みの一部。','molecule,ion,formation,electron-transfer,hydrogen-ion,mitochondria,superoxide','oxygen','oxygen'),
 'hydrogen-ion':item('水素イオン H⁺とは？','最も一般的な水素原子が電子を1個失うと、陽子1個の水素イオン H⁺になる。','水の中でH⁺は単独で漂うのではなく、水分子などと結びついた状態で存在する。反応式では簡単にH⁺と書くよ。','ミトコンドリアではH⁺が電子とともに酸素から水を作る反応に使われる。','proton,charge,oxygen','respiration_flow'),
 mitochondria:item('ミトコンドリアとは？','多くの細胞の中にある、活動に必要なエネルギーを取り出す仕組みを持つ小さな器官。','食べ物から取り出した電子が電子伝達系を通り、最後に酸素へ渡される。酸素は水になり、その一連の反応でATP（体が利用できるエネルギーの受け渡し役）を作る仕組みが働く。','筋肉を動かすときも、この仕組みは活躍するよ。','oxygen,electron,hydrogen-ion','respiration_flow'),
 superoxide:item('スーパーオキシドとは？','酸素分子O₂が電子を1個受け取った分子イオン O₂•⁻。活性酸素の一種。','体内の細胞呼吸などで一部の酸素分子に電子が渡ると生じる。酸素原子1個のO²⁻とは別物で、体内では酵素によって他の物質に変えられる。','通常の呼吸で生じることもある。体はこれらの反応を調整する仕組みを持っている。','oxygen,ion,molecule','respiration'),
 'ion-not-element':item('元素が同じでも性質は違う？','何の元素かは陽子で決まり、どんな電気的・化学的なふるまいをするかには電子が大きく関わる。','同じ11個の陽子を持つNa原子とNa⁺はどちらもナトリウムだけど、電子数と電荷が違う。Na⁺はほかのイオンや水分子と違った引き合い方をする。','金属ナトリウムと、食塩中のナトリウムイオンは同じナトリウム元素を含むが同じ物質ではない。食塩の性質はNa⁺とCl⁻が集まった化合物によって決まる。','number,ion,salt','bonding','ion'),
 salt:item('食塩とイオン','食塩（塩化ナトリウム）はNa⁺とCl⁻というイオンが集まった結晶。','結晶ではプラスとマイナスが引き合って並んでいる。水に溶けると、水分子がイオンを囲んで結晶から分かれ、移動できるようになる。イオン自体が初めて生まれるわけではない。','固体の食塩ではイオンが動きにくく電気を通しにくいが、食塩水はイオンが動くので電気を運べる。身の回りで起こるイオンの例だよ。','charge,ion,body,formation','salt','salt'),
 body:item('神経や筋肉とイオン','体の中には水に溶けたNa⁺、K⁺、Ca²⁺、Cl⁻などのイオンがあり、電解質と呼ばれる。','細胞の膜にはイオンが通れる場所がある。その開閉や移動で細胞の内外の電圧が変わり、神経の信号が伝わる。カルシウムイオンは筋肉が収縮するときの合図にもなる。','指を曲げたり心臓が動いたりするときにも、イオンの移動が関わっている。スポーツ飲料で補う電解質も身近なイオンの例。','ion,charge,salt','body','body'),
 atom:item('原子とは？','元素の種類を保つ基本的な粒。目で直接見えるような大きさではない。','中心の原子核には陽子と通常は中性子があり、その周囲には電子が広がる。陽子数で元素の名前が決まる。','水分子H₂Oは水素原子2個と酸素原子1個が結びついたもの。原子と分子は区別しよう。','nucleus,number,molecule','structure'),
 molecule:item('原子と分子の違い','原子は元素の基本の粒。分子は2個以上の原子が結びついたひとまとまり（希ガスは単原子で存在する）。','Oは酸素原子1個を表し、O₂は酸素原子2個が結びついた酸素分子。H₂Oは水素2個と酸素1個が結びついた水分子。分子にも電荷を持つものがあり、分子イオンなどと呼ぶ。','空気の酸素は主にO₂、水はH₂O。食塩は独立したNaCl分子ではなく多数のイオンが並ぶ結晶として考える。','atom,oxygen,ion,salt,compound','molecule','oxygen'),
 'simple-substance':item('単体（たんたい）','1種類の元素だけからできた物質。','何個の原子が結びつくかではなく、何種類の元素を含むかを見る。酸素分子O₂は酸素原子が2個で、元素は1種類。','酸素O₂、鉄Fe、炭素Cなど。水H₂Oは水素と酸素の2種類を含む化合物。','compound,molecule,atom','classification'),
 compound:item('化合物（かごうぶつ）','2種類以上の元素が一定の割合で化学的に結びついた物質。','元素の種類は陽子の数で変わらないけれど、原子どうしの組み合わせや結びつき方が変わると、物質の性質も変わる。','水はH₂O、二酸化炭素はCO₂、食塩はNaCl。酸素分子O₂は酸素だけからなる単体。','molecule,salt,atom,simple-substance','compound'),
 nucleus:item('原子核（げんしかく）','原子の中心にある、とても小さくて重い部分。陽子と中性子が集まっている。','プラスの陽子が含まれるので原子核はプラスの電荷を持ち、電子と引き合う。原子の質量のほとんどは原子核にある。普通の水素の原子核は陽子1個だけ。','酸素16の原子核には陽子8個・中性子8個。酸素18なら陽子8個・中性子10個。どちらも元素は酸素。','proton,neutron,electron,isotope','structure'),
 proton:item('陽子（ようし）','プラスの電荷を1つ分持つ、原子核をつくる粒。','陽子の個数＝原子番号。陽子の数が変わると別の元素になる。通常の化学反応で陽子数は変化しない。','水素は1個、酸素は8個、鉄は26個。','charge,number,nucleus','structure'),
 neutron:item('中性子（ちゅうせいし）','原子核にある電荷0の粒。陽子とほぼ同じくらい重い。','中性子が増減しても陽子数は同じなので元素の種類は同じ。中性子数の違いは質量や原子核の安定性に関わる。','軽水素は中性子0個、重水素は1個、三重水素は2個。どれも水素だよ。','neutral,isotope,mass,nucleus','structure'),
 electron:item('電子（でんし）','マイナスの電荷を1つ分持つ、原子核の周囲に広がって存在する粒。陽子よりずっと軽い。','プラスの原子核と引き合う。電子の数や配置は、原子がどんな相手と結びつくかや、電気的な性質に関係している。','別の物質へ電子が移ると、元の原子は陽イオンになることがある。金属の電線では動ける電子の移動が電流になる。','charge,ion,shell,orbital','structure'),
 number:item('原子番号（げんしばんごう）','原子核に含まれる陽子の数。その元素の番号。','同じ元素なら陽子の数は同じ。中性の原子の場合だけ、電子の数も原子番号と一致する。イオンでは電子数が変わる。','酸素 O は8番。酸素原子でもO²⁻でも、陽子8個は変わらない。','proton,neutral,ion','structure'),
 energy:item('電子のエネルギー','電子がどんな状態にあるかを表す量。高い・低い状態があり、原子に束縛された電子には取りうる状態が決まっている。','電子は低いエネルギーの状態の方が通常安定。光などからエネルギーを受け取って別の状態へ移ったり、低い状態に戻るときに光を出すことがある。','花火の色やネオンの光などにも、原子などの電子の状態が変化して光を出す現象が関係する。','shell,orbital,subshell','electron'),
 shell:item('電子殻（でんしかく）','原子の電子の状態を、主なエネルギーの段階（第1殻・第2殻…）ごとにまとめたもの。','第1殻に入れる電子は最大2個、第2殻は8個。電子は決まった円を回っているわけではないが、段階を輪っかで表すと配置を数えやすい。','酸素は2・6で2段、カリウムは2・8・8・1で4段。','energy,capacity,orbital,subshell,period','electron'),
 capacity:item('2n²（電子殻の最大数）','第n殻に入れる電子の最大数は2n²。nに1、2、3、4を入れると2、8、18、32になる。','電子殻には複数の種類の電子の状態（軌道）があり、それぞれ最大2個の電子が入る。第n殻にはn²個の軌道があるので、最大数は2n²。','第3殻には18個まで入るけれど、K（19番）では2・8・8・1。先に第4殻の4sに電子が入るので「最大数」と「入る順番」は別。','shell,subshell,orbital','electron'),
 orbital:item('電子は本当に輪っかを回っている？','いいえ。輪っかは初心者が電子の数を数えるための模型。実際の電子は決まった円形の道を回り続ける粒ではない。','電子がどのあたりに見つかりやすいかを確率で表した「軌道（オービタル）」という考え方を使う。軌道には球に近い形や、左右にふくらんだ形などがある。','原子核の周りの「電子雲」として考えると現実に近い。まずは輪っかで数と段数を理解し、次に軌道の形や記号を学べば大丈夫。','shell,energy,subshell','electron'),
 subshell:item('4s・3dって何？','電子殻の中にある電子の状態の分類。最初の数字は殻の段数、sやdは軌道の種類を表す。','sには最大2個、pには6個、dには10個の電子が入る。すべての殻が完全に埋まる順番ではなく、エネルギーの低い状態から占有される。KとCaでは3dより先に4sが占有される。','第3殻は3s・3p・3dを合わせて最大18個。第4殻の4sが先に入る場合があるのが、カリウムの配置2・8・8・1の理由。','capacity,shell,energy,orbital','electron'),
 period:item('周期（しゅうき）','周期表の横一列。第1周期、第2周期……と数える。','主族元素では、周期と電子が入った最も外側の殻の段数が対応する。周期が進むと新しい段が使われる。','第2周期の酸素は2段、第3周期のナトリウムは3段。より重い元素や特殊な配置では、より詳しい電子配置のルールが必要。','group,shell','electron'),
 group:item('族（ぞく）','周期表の縦一列。同じ族の元素は性質が似る傾向がある。','代表的な主族元素では外側の電子の数が似ているため、他の元素との結びつき方も似ることが多い。','LiとNaは1族のアルカリ金属で外側に1個。FとClは17族のハロゲンで外側に7個。','period,halogen,noble,transition','electron'),
 halogen:item('ハロゲン','周期表17族の仲間。フッ素F、塩素Cl、臭素Brなど。','代表的なハロゲン原子は外側の電子が7個で、電子1個を受け取ると安定な陰イオンになりやすい。ただし実際の反応は相手や条件による。','塩素は食塩のCl⁻として身近にある。元素としての塩素を含んでいても、塩素ガスCl₂とは別の性質を持つ。','group,ion,salt','bonding'),
 noble:item('希ガス（貴ガス）','周期表18族。ヘリウムHe、ネオンNe、アルゴンArなど。','外側の電子殻が安定な配置なので化学反応しにくい。Heは第1殻が2個で満たされ、NeやArは最外殻に8個ある。','ヘリウムは風船、アルゴンは溶接用の保護ガスなどに使われる。反応しにくいが全く反応しないわけではない。','group,shell','electron'),
 transition:item('遷移元素（せんいげんそ）','周期表の中央付近にある金属の仲間。鉄、銅、ニッケルなど。','d軌道の電子も化学反応に関係するため、主族元素のように最外殻の電子数だけで説明するのは難しい。','鉄にはFe²⁺やFe³⁺など複数の電荷を持つイオンがある。','group,subshell,ion','electron'),
 isotope:item('同位体（どういたい）','同じ元素で、中性子の数が異なる原子の仲間。','陽子数は同じなので元素は同じ。一方、中性子数の差で質量や原子核の安定性が変わる。','軽水素・重水素・三重水素はすべて陽子1個。','number,neutron,mass,radioactive','structure'),
 mass:item('質量数（しつりょうすう）','陽子と中性子を合わせた個数。','質量数は粒の個数なので整数。周期表に小数で載る原子量とは違う。原子量は同位体の存在割合なども反映した量。','酸素16は陽子8＋中性子8＝16。酸素18は8＋10＝18。','isotope,neutron,number','structure'),
 radioactive:item('放射性（ほうしゃせい）','不安定な原子核が自発的に変化して、粒子や電磁波などを出す性質。','化学反応による電子の移動とは違って、原子核そのものが変化する現象。','三重水素は放射性の同位体。普通の水素や重水素は安定な同位体。','isotope,nucleus','structure')
};
const dialog=document.getElementById('term-dialog'),title=document.getElementById('term-title'),content=document.getElementById('term-content'),related=document.getElementById('term-related'),back=document.getElementById('term-back');let trail=[],origin=null;
const p=(cls,t)=>{const e=document.createElement('p');e.className=cls||'';e.textContent=t;return e};
function particles(host,vals){const group=document.createElement('div');group.className='at-gloss-particles';for(const val of vals){const span=document.createElement('span');span.className=val==='+'?'at-p p':val==='−'?'at-p e':val==='0'?'at-p n':'at-charge-arrow';span.textContent=val;group.append(span)}host.append(group)}
// Conceptual diagrams, not literal electron orbits; O₂ uses a Lewis-style valence diagram.
function oxygenArt(mode){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 160 140');svg.setAttribute('role','img');
 svg.setAttribute('aria-label',mode==='molecule'?'酸素原子2個を二重結合で結んだ図。共有電子2組。':mode==='oxide'?'陽子8個、電子10個。第1殻2個、第2殻8個。増えた2個は橙色。':'陽子8個、電子8個。第1殻2個、第2殻6個。');
 svg.classList.add('at-oxygen-art');
 const add=(tag,attrs,txt)=>{const a=document.createElementNS(svg.namespaceURI,tag);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,v);if(txt)a.textContent=txt;svg.append(a);return a};
 const circle=(cx,cy,r,fill,stroke,cls)=>add('circle',{cx,cy,r,fill,stroke:stroke||'none',...(cls?{class:cls}:{})});
 const label=(x,y,txt,size=14,fill='#243c56')=>add('text',{x,y,'text-anchor':'middle','dominant-baseline':'middle','font-size':size,'font-weight':'750',fill},txt);
 if(mode==='molecule'){
  for(const y of [65,75])add('line',{x1:61,y1:y,x2:99,y2:y,stroke:'#234d75','stroke-width':3,'stroke-linecap':'round'});
  for(const x of [47,113]){circle(x,70,20,'#fde1d1','#d46a4b');label(x,70,'O',20,'#a83324');for(const y of [40,100])for(const dx of [-5,5])circle(x+dx,y,3.4,'#246eb3');}
  label(80,124,'共有電子 2 組',13,'#174f9b');
 }else{
  for(const radius of [25,50])circle(80,68,radius,'none','#8faec8');
  circle(80,68,19,'#fde1d1','#d46a4b');label(80,62,'陽子',11,'#a83324');label(80,75,'8個',12,'#a83324');
  for(const x of [55,105])circle(x,68,4.3,'#246eb3');
  // Six original electrons; preserve their positions when two are added.
  for(const deg of [-90,-45,0,90,135,180]){const a=deg*Math.PI/180;circle(80+50*Math.cos(a),68+50*Math.sin(a),4.3,'#246eb3');}
  if(mode==='oxide'){for(const deg of [45,225]){const a=deg*Math.PI/180;circle(80+50*Math.cos(a),68+50*Math.sin(a),5.2,'#e89728','#935315','at-added-electron');}}
  label(80,132,mode==='oxide'?'電子 2 ＋ 8':'電子 2 ＋ 6',13,'#174f9b');
 }
 return svg;
}
function oxygenVisual(){
 const wrap=document.createElement('div');wrap.className='at-oxygen-compare';
 const grid=document.createElement('div');grid.className='at-gloss-visual oxygen';
 const cards=[['酸素原子','O','atom','原子核1個・電子8個','+8 −8 ＝ 0'],['酸素分子','O₂','molecule','酸素原子2個・電子16個','+16 −16 ＝ 0'],['酸化物イオン','O²⁻','oxide','原子核1個・電子10個','+8 −10 ＝ −2']];
 for(const [name,formula,mode,desc,charge] of cards){
  const card=document.createElement('div'),title=document.createElement('strong'),symbol=document.createElement('span'),detail=document.createElement('small'),net=document.createElement('b');
  title.textContent=name;symbol.className='at-oxygen-sign';symbol.textContent=formula;detail.textContent=desc;net.className='at-oxygen-net';net.textContent=charge;
  card.append(title,symbol,oxygenArt(mode),detail,net);grid.append(card);
 }
 const legend=p('at-oxygen-legend','🔵 電子　🟠 増えた電子　／　酸素分子は外側の電子だけを表示');wrap.append(grid,legend);
 const replay=document.createElement('button');replay.type='button';replay.className='at-oxygen-replay';replay.textContent='電子が2個増える様子を見る';
 const status=p('at-oxygen-status','');status.setAttribute('role','status');
 replay.addEventListener('click',()=>{const dots=grid.querySelectorAll('.at-added-electron');for(const dot of dots){dot.getAnimations().forEach(a=>a.cancel());if(!matchMedia('(prefers-reduced-motion: reduce)').matches)dot.animate([{opacity:0,transform:'translate(18px, -18px)'},{opacity:1,transform:'translate(0, 0)'}],{duration:850,easing:'ease-out'});}status.textContent='電子が8個から10個へ。陽子は8個のままなので、電荷は−2。';});
 wrap.append(replay,status,p('at-oxygen-note','図はしくみを覚えるための模型。分子の二重線は共有電子2組を表す。酸化物イオンは金属との反応などで生じ、3つが順番に変化するわけではありません。'));
 return wrap;
}
function visual(kind){if(!kind)return null;if(kind==='oxygen')return oxygenVisual();const el=document.createElement('div');el.className='at-gloss-visual'+(kind==='oxygen'?' oxygen':'');const configs={
 charge:[['同じ電荷は反発',['+','↔','+'],'+ と + は離れようとする'],['反対の電荷は引き合う',['+','→←','−'],'+ と − は引き合う']],
 neutral:[['電荷を持つ粒がある',['+','−'],'+1 −1 = 0'],['電荷0の粒そのもの',['0'],'中性子は最初から0']],
 ion:[['中性',['+','−'],'＋と−が同数'],['陰イオンの例',['+','−','−'],'電子が1個多いので−1']],
 salt:[['食塩の結晶',['+','−','+','−'],'Na⁺ と Cl⁻ が並ぶ'],['水に溶ける',['+','←','→','−'],'イオンが離れ、水中を移動']],
 body:[['細胞の外',['+','+','+'],'Na⁺などのイオン'],['膜を通過',['+','→','+'],'電圧が変化']]
 };for(const [head,vals,tail] of configs[kind]||[]){const box=document.createElement('div'),b=document.createElement('strong'),s=document.createElement('small');b.textContent=head;s.textContent=tail;box.append(b);if(Array.isArray(vals))particles(box,vals);else{const sign=document.createElement('span');sign.className='at-oxygen-sign';sign.textContent=vals;box.append(sign)}box.append(s);el.append(box)}return el}
// Four-stage visual explanation: no automatic movement until the viewer starts it.
function respirationVisual(){
 const el=document.createElement('section');el.className='at-respiration';el.setAttribute('aria-label','呼吸で酸素から水ができるアニメーション');
 const heading=document.createElement('h4');heading.textContent='吸った酸素は、どこへ行く？';el.append(heading);
 const stages=[
  ['肺に入る','息を吸うと、空気中の酸素分子 O₂ が肺に入る。肺の奥にある小さな袋（肺胞）から血液へ移るよ。'],
  ['血液で運ぶ','酸素は主に赤血球のヘモグロビンに結びつき、血液の流れで体中へ。必要な場所で細胞に渡される。'],
  ['細胞で反応','細胞のミトコンドリアで、食べ物の分解から取り出した電子が順に運ばれ、酸素に渡る。水素イオン H⁺ も使うよ。'],
  ['水2分子へ','酸素分子1個に水素イオン4個と電子4個。酸素原子2個がそれぞれ水素原子2個と結びつき、水分子2個になる。']
 ];
 const nav=document.createElement('div');nav.className='at-resp-steps';nav.setAttribute('role','group');nav.setAttribute('aria-label','反応の段階');
 const buttons=stages.map(([name],i)=>{const b=document.createElement('button');b.type='button';b.textContent=(i+1)+' '+name;b.setAttribute('aria-pressed','false');nav.append(b);return b});el.append(nav);
 const stage=document.createElement('div');stage.className='at-resp-stage';el.append(stage);
 const caption=p('at-resp-caption','');caption.setAttribute('aria-live','polite');el.append(caption);
 const control=document.createElement('div');control.className='at-resp-controls';const play=document.createElement('button');play.type='button';play.textContent='最初から再生';const prev=document.createElement('button');prev.type='button';prev.textContent='前へ';const next=document.createElement('button');next.type='button';next.textContent='次へ';control.append(prev,play,next);el.insertBefore(control,stage);
 const formula=p('at-resp-formula','O₂ ＋ 4 H⁺ ＋ 4 e⁻ → 2 H₂O');el.append(formula,p('at-resp-note','図は反応全体をまとめた模型だよ。電子・水素イオンは段階的に渡される。一部の電子が酸素分子へ漏れるとスーパーオキシドが生じることもあるけれど、通常の水生成は酸化物イオン O²⁻ が血液に流れるという意味ではない。'));
 let i=0,timer=null;
 const oxygen=(x,y,r=16)=>'<g transform="translate('+x+' '+y+')"><line x1="-12" y1="0" x2="12" y2="0" stroke="#ad493b" stroke-width="6"/><circle cx="-13" r="'+r+'" fill="#df6b4e" stroke="#ad493b" stroke-width="1.5"/><circle cx="13" r="'+r+'" fill="#df6b4e" stroke="#ad493b" stroke-width="1.5"/><text x="-13" y="4" fill="#fff" text-anchor="middle" font-weight="800" font-size="13">O</text><text x="13" y="4" fill="#fff" text-anchor="middle" font-weight="800" font-size="13">O</text></g>';
 const lungs='<g fill="#f9b8b1" stroke="#aa514d" stroke-width="2.6"><path d="M178 139 C157 139 138 129 137 104 C136 76 151 49 168 53 C182 57 190 67 192 88 L192 128 Q188 140 178 139Z"/><path d="M222 139 C243 139 262 129 263 104 C264 76 249 49 232 53 C218 57 210 67 208 88 L208 128 Q212 140 222 139Z"/></g><g fill="none" stroke="#ad6257" stroke-width="6" stroke-linecap="round"><path d="M200 24V78M200 72L177 91M200 72L223 91"/></g><g fill="none" stroke="#c8786b" stroke-width="2.5"><path d="M177 91L161 106M177 91L181 117M223 91L239 106M223 91L219 117"/></g><text x="200" y="156" class="at-resp-svg-label">肺</text>';
 const rbc='<g><ellipse cx="190" cy="100" rx="55" ry="27" fill="#e86a65" stroke="#a53a42" stroke-width="3"/><ellipse cx="190" cy="100" rx="26" ry="12" fill="#f5a8a0" stroke="#cf5755" stroke-width="1.5"/></g>';
 const mito='<g fill="#ffe2ae" stroke="#ca803f" stroke-width="3"><rect x="142" y="58" width="130" height="72" rx="36"/><path d="M156 94 Q167 64 180 94T203 94T226 94T253 94" fill="none" stroke="#ca803f" stroke-width="4" stroke-linecap="round"/></g>';
 const water=(x,y)=>'<g transform="translate('+x+' '+y+')"><path d="M0 0L-29 25M0 0L29 25" stroke="#5b788e" stroke-width="7" stroke-linecap="round"/><circle r="23" fill="#df6b4e" stroke="#ad493b" stroke-width="2"/><circle cx="-29" cy="25" r="16" fill="#e1eef7" stroke="#729cad" stroke-width="2"/><circle cx="29" cy="25" r="16" fill="#e1eef7" stroke="#729cad" stroke-width="2"/><text y="6" class="at-resp-atom-white">O</text><text x="-29" y="30" class="at-resp-atom-dark">H</text><text x="29" y="30" class="at-resp-atom-dark">H</text><text y="62" class="at-resp-svg-label">H₂O</text></g>';
 const scene=idx=>{
  let art='';
  if(idx===0){art='<path d="M57 22 Q96 0 136 22 T200 22" fill="none" stroke="#90b9d4" stroke-width="3" stroke-dasharray="6 7"/>'+lungs+'<g class="at-resp-motion resp-inhale">'+oxygen(60,28,13)+'</g><g opacity=".85"><path d="M263 104Q305 104 322 131" fill="none" stroke="#6c9ab5" stroke-width="3" stroke-dasharray="6 7"/><ellipse cx="320" cy="131" rx="31" ry="14" fill="#e86a65" stroke="#a53a42" stroke-width="2"/><ellipse cx="320" cy="131" rx="15" ry="6" fill="#f5a8a0"/><text x="321" y="156" class="at-resp-svg-label">血液</text></g>';}
  if(idx===1){art='<rect x="12" y="45" width="286" height="102" rx="51" fill="#fce6e1" stroke="#e2a49c" stroke-width="2"/><path d="M30 73H273M30 127H273" stroke="#e9c1bc" stroke-width="2"/><g opacity=".45" transform="translate(-111 -15) scale(.8)">'+rbc+'</g><g class="at-resp-motion resp-blood">'+rbc+'<g class="resp-bound">'+oxygen(190,100,13)+'</g></g><ellipse cx="343" cy="96" rx="48" ry="60" fill="#e6f4e8" stroke="#7aae89" stroke-width="3"/><ellipse cx="348" cy="100" rx="16" ry="23" fill="#b0d7b1"/><path d="M272 96H303" stroke="#3675a2" stroke-width="3" stroke-dasharray="5 4"/><g class="at-resp-motion resp-release">'+oxygen(252,96,11)+'</g><text x="152" y="160" class="at-resp-svg-label">赤血球が運ぶ</text><text x="343" y="166" class="at-resp-svg-label">細胞へ</text>';}
  if(idx===2){art='<ellipse cx="200" cy="92" rx="118" ry="77" fill="#e7f4e9" stroke="#7aae89" stroke-width="2.5"/>'+mito+'<text x="207" y="163" class="at-resp-svg-label">ミトコンドリア</text>'+oxygen(205,93,15)+'<g class="at-resp-motion resp-h">'+[30,61,92,123].map((y)=>'<g><circle cx="34" cy="'+y+'" r="13" fill="#e1eef7" stroke="#729cad" stroke-width="2"/><text x="34" y="'+(y+5)+'" class="at-resp-particle">H⁺</text></g>').join('')+'</g><g class="at-resp-motion resp-e">'+[30,61,92,123].map(y=>'<g><circle cx="366" cy="'+y+'" r="13" fill="#d9eaff" stroke="#3479be" stroke-width="2"/><text x="366" y="'+(y+5)+'" class="at-resp-particle">e⁻</text></g>').join('')+'</g><text x="38" y="157" class="at-resp-svg-label">4 H⁺</text><text x="365" y="157" class="at-resp-svg-label">4 e⁻</text>';}
  if(idx===3){art='<g class="at-resp-motion resp-water">'+water(130,58)+water(270,58)+'</g><text x="200" y="151" class="at-resp-svg-label">水分子が2個できた！</text>';}
  return '<svg viewBox="0 0 400 180" role="img" aria-label="'+stages[idx][0]+'の模式図" xmlns="http://www.w3.org/2000/svg">'+art+'</svg>';
 };
 function show(n){i=n;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));stage.innerHTML=scene(i);caption.textContent=stages[i][1];prev.disabled=i===0;next.disabled=i===3;}
 function stop(){if(timer!==null){clearTimeout(timer);timer=null;}play.textContent='最初から再生';}
 function advance(){if(!el.isConnected||!dialog.open){stop();return;}if(i===3){stop();return;}show(i+1);timer=setTimeout(advance,5600);}
 buttons.forEach((b,j)=>b.addEventListener('click',()=>{stop();show(j)}));
 prev.addEventListener('click',()=>{stop();show(Math.max(0,i-1))});next.addEventListener('click',()=>{stop();show(Math.min(3,i+1))});
 play.addEventListener('click',()=>{if(timer!==null){stop();return;}show(0);play.textContent='再生を止める';timer=setTimeout(advance,5600)});
 show(0);return el;
}
function render(key){const t=terms[key];title.textContent=t.title;content.replaceChildren(p('at-meaning',t.meaning));const v=visual(t.visual);if(v)content.append(v);for(const [head,body] of [['なぜ？',t.why],['身近な例',t.example]]){const h=document.createElement('h3');h.textContent=head;content.append(h,p('',body));if(key==='oxygen'&&head==='身近な例')content.append(respirationVisual())}const src=p('at-term-source','参考：');const a=document.createElement('a');a.href=sources[t.source][1];a.textContent=sources[t.source][0];a.target='_blank';a.rel='noopener noreferrer';src.append(a);if(key==='oxygen'){const extra=document.createElement('a');extra.href=sources.respiration[1];extra.textContent=sources.respiration[0];extra.target='_blank';extra.rel='noopener noreferrer';src.append(document.createTextNode(' ／ '),extra);for(const k of ['respiration_flow','respiration_blood']){const ref=document.createElement('a');ref.href=sources[k][1];ref.textContent=sources[k][0];ref.target='_blank';ref.rel='noopener noreferrer';src.append(document.createTextNode(' ／ '),ref)}}content.append(src);related.replaceChildren();const heading=document.createElement('strong');heading.textContent='つながる疑問';related.append(heading);for(const k of t.related.split(',')){const b=document.createElement('button');b.type='button';b.dataset.term=k;b.setAttribute('aria-haspopup','dialog');b.textContent=terms[k].title;related.append(b)}back.hidden=trail.length<2;dialog.scrollTop=0;}
function open(key,trigger){if(!terms[key])return;if(!dialog.open){origin=trigger;trail=[key];render(key);dialog.showModal();document.getElementById('term-close').focus();}else if(trail[trail.length-1]!==key){trail.push(key);render(key);document.getElementById('term-close').focus();}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-term]');if(b)open(b.dataset.term,b)});
back.onclick=()=>{if(trail.length>1){trail.pop();render(trail[trail.length-1]);document.getElementById('term-close').focus();}};
for(const id of ['term-close','term-done'])document.getElementById(id).onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{trail=[];if(origin){origin.focus({preventScroll:true});origin=null;}});
})();
