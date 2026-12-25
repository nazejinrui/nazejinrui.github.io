/* Original illustrated explanations for the element dojo.
   Atomic number: IUPAC Gold Book A00499. First 20 shell populations:
   OpenStax College Physics 2e §30.9, ground state configurations.
   Each element's reference links to its RSC element page.
   For larger elements avoid inferring shell populations from period. */
(() => {
'use strict';
const NS='http://www.w3.org/2000/svg';
const el=(tag,cls,t)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(t!==undefined)n.textContent=t;return n;};
function svgNode(tag,attrs,t){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(t!==undefined)n.textContent=t;return n;}
function makeSvg(view,label){return svgNode('svg',{viewBox:view,role:'img','aria-label':label,class:'ed-explain-svg'});}
const uses={
1:['コップの水','水分子 H₂O には水素原子が2個、酸素原子が1個あります。H は Hydrogen（水をつくるもの、の意味に由来）から。'],
2:['風船','ヘリウムは空気より軽く、燃えにくい気体。ヘリウム入りの風船が浮くのはこのためです。'],
3:['スマホの電池','リチウムイオン電池では Li⁺ が移動します。電池の中では水素のような単体の気体ではなく、イオンなどとして働きます。'],
4:['軽い合金','ベリリウムは軽くかたい金属で特殊な材料に使われます。粉末などは有害なので、身近な実験材料にはしません。'],
5:['耐熱ガラス','ホウ素の化合物を加えたホウケイ酸ガラスは、温度変化に強いガラスとして使われます。'],
6:['鉛筆の芯','鉛筆の芯の主な材料は黒鉛（炭素の一種）です。ダイヤモンドも炭素ですが、原子の並び方が違います。'],
7:['空気','私たちの周りの空気の約78%（乾燥空気の体積比）は窒素分子 N₂ です。'],
8:['呼吸する','空気中の酸素の多くは O₂。呼吸で取り入れた酸素は体内の細胞で水になる反応に関わります。O は酸素原子を表す記号です。'],
9:['歯みがき剤','虫歯予防に使われるのはフッ化物です。単体のフッ素 F₂ とは性質が異なります。'],
10:['光る看板','ネオンの気体に電気を流すと、赤橙色の光を出します。ネオンサインが覚えるヒントです。'],
11:['食塩','食塩 NaCl の Na。食塩の中にはナトリウムイオン Na⁺ があり、金属ナトリウムとは性質が異なります。'],
12:['植物の葉','植物の葉にある葉緑素（クロロフィル）にはマグネシウムが含まれています。'],
13:['アルミホイル','アルミニウムは薄い箔に加工でき、身近な容器やアルミホイルに利用されています。'],
14:['半導体','シリコン（ケイ素）は、コンピューターの半導体部品に使われる材料です。'],
15:['DNA','DNAの骨格を作るリン酸にはリンが含まれています。単体のリンとは性質が異なります。'],
16:['生き物の体','硫黄は一部のアミノ酸に含まれています。S は Sulfur から覚えましょう。'],
17:['食塩','食塩 NaCl の Cl。食塩に含まれる塩化物イオン Cl⁻ は、塩素の気体 Cl₂ とは別のものです。'],
18:['照明や加工','アルゴンは反応しにくいため、一部の電球や溶接時の保護ガスに使われます。'],
19:['食べ物','果物や野菜にはカリウムが含まれています。体内では K⁺ などとして役立ちます。金属カリウムを食べるわけではありません。'],
20:['骨や歯','骨や歯の硬い成分にはカルシウムの化合物が含まれています。Ca は Calcium の最初の2文字です。'],
21:['軽い合金','スカンジウムはアルミニウム合金の添加元素として、軽く強い材料に利用されます。'],
22:['軽く丈夫な材料','チタンは強さと軽さを生かして航空機部品などに使われます。'],
23:['鋼の材料','バナジウムは鋼に加え、強度を高めるために使われます。'],
24:['ステンレス鋼','クロムを加えることで鉄の合金はさびにくくなります。'],
25:['鋼の材料','マンガンは鉄鋼材料の製造に使われます。'],
26:['鉄製品','鉄は建物や道具の材料。Fe は Ferrum というラテン語に由来します。'],
27:['青い色','コバルトの化合物は青色の顔料に使われています。'],
28:['ステンレス鋼','ニッケルはステンレス鋼の材料の一つです。'],
29:['電線','銅は電気をよく通すため電線に使われます。Cu はラテン語 Cuprum 由来です。'],
30:['亜鉛めっき','鉄を亜鉛で覆うと、鉄がさびるのを抑えられます。'],
31:['LED','ガリウムの化合物を使った半導体は発光ダイオードなどに利用されています。'],
32:['光通信','ゲルマニウムは光学材料や一部の半導体に利用されています。'],
33:['半導体材料','ヒ素の化合物には半導体材料として使われるものがあります。有害性があるため取り扱いには専門的な管理が必要です。'],
34:['栄養素','セレンは生き物に微量で必要な元素ですが、過剰に摂ると有害です。'],
35:['写真の歴史','臭化銀は写真の感光材料として使われてきました。単体の臭素は有害です。'],
36:['照明','クリプトンは一部の照明器具の封入ガスに使われる希ガスです。'],
47:['銀製品','銀は装飾品や電子部品に使われます。Ag は Argentum に由来します。'],
50:['はんだ','スズは電子部品を接合するはんだの材料の一つです。Sn は Stannum に由来します。'],
53:['体の働き','ヨウ素は甲状腺ホルモンに必要な元素です。'],
54:['照明','キセノンは特殊な光源に使われます。'],
60:['磁石','ネオジムは強力な永久磁石の材料に使われます。'],
74:['硬い工具','タングステンの化合物は硬い切削工具に使われます。W は Wolfram という名に由来します。'],
78:['触媒','白金は化学反応を進める触媒や装飾品に使われます。'],
79:['金製品','金は装飾品だけでなく電子部品にも使われます。Au はラテン語 Aurum 由来です。'],
80:['昔の温度計','水銀はかつて温度計などに使われました。人体に有害なので、破損した製品には触れないようにします。'],
82:['昔の材料','鉛は重い金属です。有害性があり、身近な製品での使用は制限されることがあります。'],
113:['日本の研究','ニホニウムの名は日本にちなんでいます。研究で合成された元素で、日用品としての用途はありません。'],
118:['元素の研究','オガネソンは研究で合成された元素です。18族の位置ですが、身近な希ガスと同じ性質とは限りません。']
};
function shells(z){if(z<=2)return[z];if(z<=10)return[2,z-2];if(z<=18)return[2,8,z-10];return[2,8,8,z-18];}
function atom(e){
 const rings=shells(e.z);
 const center=[120,110],radius=[34,57,80,103],half=radius[rings.length-1]+22;
 const svg=makeSvg((center[0]-half)+' '+(center[1]-half)+' '+(half*2)+' '+(half*2),e.name+'の中性原子の模式図。陽子'+e.z+'個、電子'+e.z+'個。電子殻の内側から'+rings.join('、')+'個。');
 rings.forEach((num,i)=>{
   const r=radius[i];svg.append(svgNode('circle',{cx:120,cy:110,r,fill:'none',stroke:'#9cb9d9','stroke-width':1.7}));
   for(let j=0;j<num;j++){
     const a=-Math.PI/2+(Math.PI*2*j/num)+(i%2?0.2:0);
     svg.append(svgNode('circle',{cx:(120+r*Math.cos(a)).toFixed(2),cy:(110+r*Math.sin(a)).toFixed(2),r:5.3,fill:'#175fa5',stroke:'#fff','stroke-width':1.3,class:'ed-electron'}));
   }
 });
 svg.append(svgNode('circle',{cx:center[0],cy:center[1],r:22,fill:'#fbe4d6',stroke:'#b46a40','stroke-width':1.5}));
 svg.append(svgNode('text',{x:120,y:107,'text-anchor':'middle','font-size':9.5,fill:'#8b4928','font-weight':700},'原子核'));
 svg.append(svgNode('text',{x:120,y:120,'text-anchor':'middle','font-size':11,fill:'#8b4928','font-weight':800},'陽子 '+e.z));
 const fig=el('figure','ed-explain-figure');
 fig.append(svg);
 const key=el('div','ed-explain-key');
 key.append(el('span','ed-explain-proton','● 原子核の陽子：'+e.z+'個'),el('span','ed-explain-electron','● 電子：'+e.z+'個'));
 fig.append(key,el('figcaption','ed-explain-caption','内側から '+rings.join('・')+' 個。'+(e.z<=2?'第1殻には最大2個入ります。':e.z<=10?'第1殻には2個、第2殻には最大8個入ります。':e.z<=18?'第1・第2殻が満たされ、残りは第3殻に入っています。': '第3殻は最大18個ですが、K・Caではエネルギーの低い第4殻の4s軌道が先に埋まります。')+' 輪は電子の入る層を表す模式図です。実際の電子がこの線を回るという意味ではありません。中性子の数は省略しています。'));
 return fig;
}
function countDiagram(e){
 const svg=makeSvg('0 0 240 146',e.name+'の中性原子は陽子'+e.z+'個、電子'+e.z+'個で電荷の合計が0。数の比較図。');
 svg.append(svgNode('rect',{x:6,y:14,width:104,height:118,rx:16,fill:'#fbe4d6',stroke:'#b46a40'}),svgNode('rect',{x:130,y:14,width:104,height:118,rx:16,fill:'#e5efff',stroke:'#4276b2'}));
 for(const [x,color,label] of [[58,'#864b2b','陽子 ＋'],[182,'#175fa5','電子 −']]){
  svg.append(svgNode('text',{x,y:40,'text-anchor':'middle','font-size':14,fill:color,'font-weight':700},label));
  svg.append(svgNode('text',{x,y:87,'text-anchor':'middle','font-size':36,fill:color,'font-weight':800},String(e.z)));
  svg.append(svgNode('text',{x,y:111,'text-anchor':'middle','font-size':13,fill:color},'個'));
 }
 const fig=el('figure','ed-explain-figure');fig.append(svg,el('figcaption','ed-explain-caption','個数の比較図。実際の原子の形や電子の配置を表すものではありません。'));
 return fig;
}
function miniMap(e,all,position){
 const svg=makeSvg('0 0 284 156',e.name+'の周期表での位置。ほかの元素の名前・記号は表示していません。');
 for(const n of all){const [r,c]=position(n.z);const selected=n.z===e.z;const x=5+(c-1)*15.3,y=5+(r<=7?r-1:r-1)*15.2;svg.append(svgNode('rect',{x:x.toFixed(1),y:y.toFixed(1),width:13.1,height:13.1,rx:1.7,fill:selected?'#174f9b':'#e2e9f4',stroke:selected?'#0c3268':'#bac9dc','stroke-width':selected?1.6:.5,class:selected?'ed-current-element':'ed-map-cell'}));if(selected)svg.append(svgNode('text',{x:(x+6.55).toFixed(1),y:(y+9.3).toFixed(1),'font-size':e.symbol.length===1?7.5:6.4,'font-weight':800,fill:'#fff','text-anchor':'middle'},e.symbol));}
 const [r,c]=position(e.z);
 const desc=r===9?'第6周期・ランタノイド（下段に表示）':r===10?'第7周期・アクチノイド（下段に表示）':'第'+r+'周期・第'+c+'族';
 const fig=el('figure','ed-explain-map');fig.append(svg,el('figcaption','ed-explain-caption',desc+'。青いマスが '+e.symbol+' です。'));
 return fig;
}
function topicSection(title,body){const section=el('section','ed-explain-block');section.append(el('h4','',title));if(typeof body==='string')section.append(el('p','',body));else section.append(body);return section;}
function waterFigure(){
 const svg=makeSvg('0 0 223 96','水分子 H₂O の構成。中央のOにHが2個つながる。');
 svg.append(svgNode('path',{d:'M55 32 L111 61 L168 32',stroke:'#859db7','stroke-width':7,fill:'none','stroke-linecap':'round'}));
 for(const [x,y,r,s,color] of [[55,32,20,'H','#52a7c1'],[168,32,20,'H','#52a7c1'],[111,61,27,'O','#c75d55']]){
 svg.append(svgNode('circle',{cx:x,cy:y,r,fill:color,stroke:'#fff','stroke-width':2}));svg.append(svgNode('text',{x,y:y+5,'text-anchor':'middle','font-size':16,fill:'#fff','font-weight':800},s));}
 return svg;
}
function explain(e,mode,all,position,family,correct){
 const learning=globalThis.ElementLearning;
 const box=el('section','ed-explanation');
 box.append(el('h3','ed-explain-title','図でわかる '+e.name+'（'+e.symbol+'）'));
 const overview=el('div','ed-explain-overview');
 const tile=el('div','ed-explain-tile c-'+family(e));tile.append(el('small','',String(e.z)),el('b','',e.symbol),el('strong','',e.name));
 const intro=el('div','ed-explain-intro');intro.append(el('p','','原子番号 '+e.z+' は原子核の陽子が '+e.z+' 個という意味。'),el('p','','陽子（＋）と電子（－）が同じ数なら、電気のかたよりがない「中性」の原子になります。'));
 overview.append(tile,intro);box.append(overview);
 const figures=el('div','ed-explain-figures');
 const structure=topicSection('原子のしくみ',e.z<=20?atom(e):countDiagram(e));const onTable=topicSection('周期表のどこ？',miniMap(e,all,position));figures.append(structure,onTable);box.append(figures);
 const g=family(e),group=learning.groups[g],rare=e.z>=104||[85,87,89,91,93,96,97,99,100,101,102,103].includes(e.z);
 const groupText=e.z===1?'水素は第1族に置かれますが、アルカリ金属ではありません。中性の水素は電子1個で、第1殻の残り1個分の空きがあります。':e.z===2?'希ガスの仲間。いちばん内側の電子殻は電子2個で満たされます。':e.z>=104?'周期表での位置は決まっています。ただし、短寿命の原子を研究する段階の元素もあり、同じ族の軽い元素と実際の性質が同じとは限りません。':g==='main'?'縦の '+position(e.z)[1]+' 族に位置します。この色には性質の異なる元素も含まれ、ひとつの共通した性質だけでまとめた分類ではありません。':group.reason;
 box.append(topicSection('なぜその仲間？',groupText));
 const example=uses[e.z];
 if(example){const ex=topicSection(example[0],example[1]);if(e.z===1||e.z===8){const water=el('div','ed-explain-water');water.append(waterFigure(),el('p','','H₂O = H が2個 ＋ O が1個'));ex.append(water);}box.append(ex);}
 else {box.append(topicSection('もっと知りたい',rare?'身近な日用品として説明しにくい元素です。下の元素別資料で発見や性質がどこまでわかっているか調べられます。':'この元素の性質や利用例は下の元素別資料で確認できます。単体と化合物は異なる性質を持つことがあります。'));}
 if(correct){const memor=topicSection('覚え方のコツ',learning.hint(e,mode));if(mode!=='number'){memor.append(el('p','ed-explain-memory','番号を覚えるコツ：'+learning.hint(e,'number')));}box.append(memor);}
 const sources=el('p','ed-explain-sources','参考：');
 for(const [label,href] of [['IUPAC 原子番号','https://goldbook.iupac.org/terms/view/A00499'],['OpenStax 電子配置','https://openstax.org/books/college-physics-2e/pages/30-9-the-pauli-exclusion-principle'],['RSC '+e.symbol+' の資料','https://periodic-table.rsc.org/element/'+e.z+'/']]){const a=el('a','',label);a.href=href;a.target='_blank';a.rel='noopener noreferrer';sources.append(a,document.createTextNode('　'));}
 box.append(sources);return box;
}
globalThis.ElementExplanation=Object.freeze({explain});
})();
