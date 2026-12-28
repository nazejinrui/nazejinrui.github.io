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
10:['光る看板','ガラスの管の中にネオンという気体が入っています。電気を流すと赤みのあるオレンジ色に光ります。LEDで光る看板とは仕組みが異なります。'],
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
function groupInfo(e,all,position){
 const [r,c]=position(e.z),below=r>=9;
 const members=all.filter(n=>{const [nr,nc]=position(n.z);return below?nr===r:nr<=7&&nc===c;});
 const period=below?r-3:r;
 const title=below?(r===9?'ランタノイド':'アクチノイド'):'第'+c+'族';
 return {r,c,below,members,period,title};
}
function miniMap(e,all,position){
 const {r,c,below,period,title,members}=groupInfo(e,all,position);
 const groupLabel=below?title:'第'+c+'族（縦'+c+'列目）';
 const svg=makeSvg('0 0 310 192',e.name+'は第'+period+'周期、'+groupLabel+'。濃い青は'+e.symbol+'、薄い青は'+title+'の元素。');
 const cellX=col=>25+(col-1)*15.3,cellY=row=>30+(row-1)*15.2;
 const activeColor='#174f9b',familyColor='#b9d6f5';
 // Axis numbers identify every column; the selected column label is enlarged in a separate caption.
 svg.append(svgNode('text',{x:160,y:10,'font-size':10,'font-weight':700,fill:'#42617f','text-anchor':'middle'},'族（縦の列）'));
 svg.append(svgNode('text',{x:3,y:22,'font-size':8.5,'font-weight':700,fill:'#42617f'},'周期'));
 for(let n=1;n<=18;n++){
  const same=!below&&n===c,x=cellX(n);
  if(same)svg.append(svgNode('rect',{x:x-1,y:13,width:15.1,height:13,rx:2.4,fill:activeColor}));
  svg.append(svgNode('text',{x:x+6.55,y:23.7,'text-anchor':'middle','font-size':9.7,'font-weight':same?800:600,fill:same?'#fff':'#354c68',class:same?'ed-map-group-label ed-map-axis-active':'ed-map-group-label'},String(n)));
 }
 for(let n=1;n<=7;n++){
  const same=n===period,y=cellY(n);
  if(same)svg.append(svgNode('rect',{x:5,y:y,width:14,height:13.1,rx:2.3,fill:activeColor}));
  svg.append(svgNode('text',{x:12,y:y+9.8,'text-anchor':'middle','font-size':10,'font-weight':same?800:600,fill:same?'#fff':'#354c68',class:same?'ed-map-axis-active':'ed-map-period-label'},String(n)));
 }
 if(!below){
  const x=cellX(c);
  svg.append(svgNode('rect',{x:x-1.3,y:28,width:15.7,height:107.5,rx:3,fill:'#e4f0ff',stroke:'#83a8d7','stroke-width':.7,class:'ed-map-column'}));
 }else{
  const y=cellY(r);
  svg.append(svgNode('rect',{x:cellX(3)-1.3,y:y-1.3,width:229.6,height:15.7,rx:3,fill:'#e4f0ff',stroke:'#83a8d7','stroke-width':.7,class:'ed-map-family-row'}));
 }
 for(const n of all){
  const [nr,nc]=position(n.z),selected=n.z===e.z,related=members.some(m=>m.z===n.z),x=cellX(nc),y=cellY(nr);
  svg.append(svgNode('rect',{x:x.toFixed(1),y:y.toFixed(1),width:13.1,height:13.1,rx:1.7,fill:selected?activeColor:related?familyColor:'#e2e9f4',stroke:selected?'#0c3268':related?'#6395cb':'#bac9dc','stroke-width':selected?1.5:related?.8:.5,class:selected?'ed-current-element':related?'ed-map-cell ed-map-family-cell':'ed-map-cell'}));
  if(selected||related)svg.append(svgNode('text',{x:(x+6.55).toFixed(1),y:(y+9.3).toFixed(1),'font-size':n.symbol.length===1?8.5:7.2,'font-weight':800,fill:selected?'#fff':'#25466c','text-anchor':'middle'},n.symbol));
 }
 const fig=el('figure','ed-explain-map');
 const direction=el('div','ed-map-direction');
 direction.append(el('strong','ed-map-badge',groupLabel),el('span','','第'+period+'周期（横'+period+'段目）'));
 const legend=el('div','ed-map-legend');
 legend.append(el('span','ed-map-current-key',e.symbol+'（今回）'),el('span','ed-map-family-key',below?'同じ系列':'同じ'+title));
 fig.append(direction,svg,legend,el('figcaption','ed-explain-caption',below?'下の別枠は、第'+period+'周期の一部を見やすく並べたものです。':'族＝縦の列。周期＝横の段。番号を数えなくても、青い縦の列で仲間がわかります。'));
 return fig;
}
function groupExplanation(e,all,position,family,learning){
 const {r,c,below,members,title}=groupInfo(e,all,position);
 const block=el('div','ed-group-explanation');
 const intro=el('p','',below?'周期表の下段に並ぶ'+title+'の仲間です。':'周期表の縦の列を「族」と呼びます。'+e.name+'（'+e.symbol+'）は'+title+'、上から下に並ぶ次の元素が同じ族です。');
 block.append(intro);
 // Show element names in readable cards independent of the small overview map.
 const row=el('div','ed-group-members');row.setAttribute('aria-label',title+'の元素（周期表の順）');
 for(const n of members){
  const card=el('span','ed-group-member'+(n.z===e.z?' ed-group-selected':''));
  card.append(el('b','',n.symbol),el('small','',n.name));
  if(n.z===e.z)card.setAttribute('aria-current','true');
  row.append(card);
 }
 block.append(row);
 const g=family(e),group=learning.groups[g];
 let reason;
 if(below)reason=group.reason;
 else if(e.z===1)reason='水素は外側の電子が1個なので1族の位置にあります。ただし、水素は気体の非金属で、リチウムやナトリウムなどのアルカリ金属とは性質が異なります。';
 else if(e.z===2)reason='ヘリウムは最初の電子殻が2個で満たされ、ほかの希ガスと同様に反応しにくいので18族に並びます。';
 else if(e.z>=104)reason='周期表の位置はこの列にあります。短寿命の原子では性質の研究が進行中のものもあり、同族の軽い元素と同じ反応をするとは限りません。';
 else if(c>=13&&c<=16){
  const examples={13:'ホウ素（B）とアルミニウム（Al）は、外側に電子が3個あります。ガリウム（Ga）も3個です。',14:'炭素（C）・ケイ素（Si）などは外側に電子が4個あります。',15:'窒素（N）・リン（P）などは外側に電子が5個あります。',16:'酸素（O）・硫黄（S）などは外側に電子が6個あります。'};
  reason=examples[c]+' このような電子配置の共通点が、同じ族で性質が似る理由の一つです。元素ごとの性質には違いもあります。';
  const dots=el('div','ed-group-dots');
  dots.setAttribute('aria-label','外側の電子'+(c-10)+'個の模式図');
  for(let i=0;i<c-10;i++)dots.append(el('span','','●'));
  dots.append(el('b','','外側の電子 '+(c-10)+'個'));
  block.append(dots);
 }else reason=group.reason;
 block.append(el('p','',reason));
 return block;
}
function topicSection(title,body){const section=el('section','ed-explain-block');section.append(el('h4','',title));if(typeof body==='string')section.append(el('p','',body));else section.append(body);return section;}
function waterFigure(){
 const svg=makeSvg('0 0 223 96','水分子 H₂O の構成。中央のOにHが2個つながる。');
 svg.append(svgNode('path',{d:'M55 32 L111 61 L168 32',stroke:'#859db7','stroke-width':7,fill:'none','stroke-linecap':'round'}));
 for(const [x,y,r,s,color] of [[55,32,20,'H','#52a7c1'],[168,32,20,'H','#52a7c1'],[111,61,27,'O','#c75d55']]){
 svg.append(svgNode('circle',{cx:x,cy:y,r,fill:color,stroke:'#fff','stroke-width':2}));svg.append(svgNode('text',{x,y:y+5,'text-anchor':'middle','font-size':16,fill:'#fff','font-weight':800},s));}
 return svg;
}

/* Compact original illustrative scenes. Existing uses entries supply the factual descriptions.
   SVGs show everyday objects or the research context, not experimental procedures. */
function exampleFigure(e,example){
 const z=e.z, svg=makeSvg('0 0 320 136',example?e.name+'：'+example[0]+'の模式図':e.name+'：元素の性質を調べる研究の模式図');
 const P='#3d566f',B='#75abcd',L='#e9f4fa',O='#eea460',G='#75bba0',Y='#f5cc74',D='#264661',W='#ffffff',S='#acbbc8';
 const add=(tag,attrs,t)=>svg.append(svgNode(tag,attrs,t));
 const rect=(x,y,w,h,fill,stroke=P,rx=5)=>add('rect',{x,y,width:w,height:h,rx,fill,stroke,'stroke-width':1.8});
 const circle=(x,y,r,fill,stroke=P)=>add('circle',{cx:x,cy:y,r,fill,stroke,'stroke-width':1.8});
 const path=(d,fill='none',stroke=P,w=2)=>add('path',{d,fill,stroke,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'});
 const line=(x,y,x2,y2,c=P,w=2)=>path('M'+x+' '+y+'L'+x2+' '+y2,'none',c,w);
 const txt=(x,y,t,size=12,fill=D)=>add('text',{x,y,'text-anchor':'middle','font-size':size,'font-weight':700,fill},t);
 const dot=(x,y,c=O)=>circle(x,y,3,c,c);
 const arrow=(x,y,xe,ye)=>{line(x,y,xe,ye,P,1.8);const a=Math.atan2(ye-y,xe-x);path('M'+(xe-7*Math.cos(a-.5))+' '+(ye-7*Math.sin(a-.5))+'L'+xe+' '+ye+'L'+(xe-7*Math.cos(a+.5))+' '+(ye-7*Math.sin(a+.5)));};
 const label=(x,y,t)=>{rect(x-43,y-14,86,21,W,'#c7d9e8',10);txt(x,y,t,11);};
 const table=()=>{line(32,107,288,107,'#a4bacb',2);};
 const bulb=(x,y,gas)=>{path('M'+(x-20)+' '+(y+14)+'Q'+(x-39)+' '+(y-12)+' '+(x-21)+' '+(y-30)+'Q'+x+' '+(y-49)+' '+(x+21)+' '+(y-30)+'Q'+(x+39)+' '+(y-12)+' '+(x+20)+' '+(y+14)+'Z','#fff2bd',P);rect(x-14,y+15,28,13,S);line(x-12,y+22,x+12,y+22);for(const j of [-1,1]){line(x+j*40,y-18,x+j*51,y-20,O,2);line(x+j*29,y-39,x+j*37,y-48,O,2);} txt(x,y-7,gas,12);};
 const chip=(x,y,mark)=>{rect(x-35,y-23,70,46,'#375b70',P,4);rect(x-19,y-13,38,26,'#a8d2c4',P,2);for(let i=-2;i<=2;i++){line(x+i*12,y-23,x+i*12,y-34,S,4);line(x+i*12,y+23,x+i*12,y+34,S,4);}txt(x,y+4,mark,12);};
 const alloy=(symbol,mat='金属材料')=>{rect(40,64,100,28,'#a7c1d5');path('M40 64L62 48H160L140 64Z','#e3eef4');path('M140 64L160 48V77L140 92Z','#8ea9bf');rect(59,72,62,12,'#c8dde8',P,3);txt(90,81,mat,10);arrow(170,72,205,72);circle(235,72,27,Y);txt(235,77,symbol,15);label(235,118,'合金の成分');};
 const research=(symbol,japan=false)=>{table();rect(44,93,107,14,'#9cb8ca');path('M87 92V83Q52 73 69 44L92 20L105 33L87 56Q78 71 100 77H130V92Z','#87b4d0');rect(89,18,31,16,'#36566e');rect(89,64,38,9,'#405d78');path('M190 35H280V90H190Z',W);line(193,79,277,79,S);line(201,42,201,79,S);path('M204 68L215 62L229 70L243 47L260 58L272 50','none','#669bba',2);txt(235,105,'研究データ',11);circle(155,48,18,Y);txt(155,53,symbol,13);if(japan){rect(246,11,32,24,W);circle(262,23,6,'#db655d','#db655d');} };
 rect(1,1,318,134,'#f2f8fc','#d6e3ec',12);
 switch(z){
 case 1:{table();path('M61 26H131L121 106H71Z',W);path('M67 56Q88 48 104 57T127 56L121 105H71Z','#9ad7e9','#4e97af');line(70,70,124,70,'#bcecf4',2);circle(96,37,4,B,B);arrow(149,70,185,70);circle(219,49,14,B);circle(274,49,14,B);circle(247,83,20,'#df7a6d');line(219,51,240,75,P,3);line(274,51,254,75,P,3);txt(219,53,'H');txt(274,53,'H');txt(247,88,'O');txt(247,118,'水分子 H₂O');break;}
 case 2:{line(151,71,151,116,P,1.4);path('M151 17Q109 15 107 46Q109 72 151 78Q193 72 194 44Q194 13 151 17Z','#b6dde6');path('M140 27Q122 30 121 44','none',W,4);path('M151 77L146 86H156Z','#b6dde6');arrow(219,78,219,31);label(248,99,'軽い気体 He');break;}
 case 3:{rect(60,15,78,103,'#31465c',P,12);rect(67,25,64,79,L,P,6);rect(80,51,38,23,G,P,3);rect(118,57,4,11,G);txt(99,67,'電池',11);arrow(146,65,182,65);rect(193,35,74,62,W,P,5);rect(207,42,16,48,Y);rect(241,42,16,48,B);line(230,43,230,90,S);txt(230,61,'Li⁺',12);arrow(221,75,242,75);label(232,111,'イオンの移動');break;}
 case 4:case 21:case 23:case 25:alloy(e.symbol,z===23||z===25?'鋼':'軽い合金');break;
 case 5:{table();path('M48 28H130L121 103H57Z',W);path('M54 76H124L121 102H57Z','#b9e2ec');path('M141 53Q153 43 141 33M151 53Q163 43 151 33','none','#ef9b54',2);circle(224,67,35,Y);txt(224,63,'B',18);txt(224,79,'ガラスの成分',10);arrow(175,69,185,69);break;}
 case 6:{table();path('M38 82L137 29L151 52L52 105Z',Y);path('M137 29L172 25L151 52Z','#e4c69d');path('M163 26L172 25L166 34Z','#354255');line(45,93,143,41,'#c58942',2);arrow(183,64,202,64);for(let i=0;i<3;i++){line(215+i*6,46+i*14,275+i*6,46+i*14,P,2);for(let j=0;j<4;j++)circle(216+j*20+i*6,46+i*14,4,'#7e96aa');}txt(249,110,'黒鉛の層');break;}
 case 7:{circle(116,67,45,'#deebf6');path('M116 67L116 22A45 45 0 1 1 72 59Z',B,P,1);txt(116,72,'約78%',18);txt(116,90,'窒素',10);circle(234,59,18,B);circle(264,59,18,B);txt(234,64,'N');txt(264,64,'N');txt(249,98,'窒素分子 N₂');break;}
 case 8:{path('M112 22V52M99 52Q87 30 71 55Q52 85 71 101Q94 113 112 78V52Q132 30 148 55Q167 85 148 101Q126 113 112 78','none',P,3);path('M101 55Q86 37 72 61Q58 87 75 97Q91 105 103 78Z','#e9a1a4');path('M122 55Q137 37 151 61Q165 87 148 97Q132 105 120 78Z','#e9a1a4');txt(112,115,'呼吸');arrow(174,66,206,66);circle(236,50,16,'#e18d80');circle(263,50,16,'#e18d80');txt(236,55,'O');txt(263,55,'O');arrow(249,70,249,83);path('M249 85Q228 109 249 115Q270 109 249 85Z',B);txt(249,110,'水',10);txt(205,89,'細胞で',9);break;}
 case 9:{rect(42,58,118,38,'#e8f3fb',P,8);path('M42 58L27 64V90L42 96Z','#8bc9c0');txt(104,80,'歯みがき剤');path('M195 44Q210 31 226 44Q245 31 259 44Q274 57 260 91Q254 112 246 88L228 70L210 89Q201 108 195 90Q181 58 195 44Z',W);circle(278,33,14,G);txt(278,37,'F⁻',12);label(232,119,'フッ化物');break;}
 case 10:{
 rect(15,12,165,90,'#24354b','#506684',10);
 const letters='M28 69V34L53 69V34 M63 34H87M63 34V69H87M63 51H84 M98 34H121V69H98Z M132 69V34L157 69V34';
 path(letters,'none','#673f38',11);
 path(letters,'none','#fa7638',6);path(letters,'none','#ffe0a1',2);
 txt(98,88,'ネオンサイン（看板）',10,'#e9edf5');
 circle(147,37,11,'none','#d7e5ee');path('M155 42L193 63','none','#9bb3c8',1.5);
 rect(194,34,108,55,'#fff0df','#b27d5a',14);
 rect(201,48,94,25,'#ffe0bd','#bc7750',12);
 for(let i=0;i<5;i++){circle(209+i*17,60,3.8,'#ef8d52','#dc6e3c');}
 for(let i=0;i<3;i++)path('M'+(219+i*28)+' 46V40M'+(219+i*28)+' 75V81','none','#eb8b45',2);
 txt(248,26,'ガラス管を拡大',10);txt(248,102,'ネオンガス Ne',11);
 txt(160,123,'電気が流れると赤橙色に光る',12);
 break;}
 case 11:case 17:{table();path('M69 30H117L129 92Q129 105 117 105H69Q57 105 57 92Z',W);rect(63,25,60,22,S);for(let i=0;i<4;i++)circle(74+i*13,32,2,P,P);txt(93,76,'塩',18);for(let i=0;i<4;i++)rect(137+i*8,96-i*4,6,6,'#eef7ff',S,1);arrow(173,65,192,65);circle(220,64,18,Y);circle(260,64,20,G);txt(220,69,'Na⁺');txt(260,69,'Cl⁻');txt(240,110,'食塩のイオン');break;}
 case 12:{path('M58 95Q40 38 145 20Q151 77 58 95Z',G);path('M43 110L122 41M78 79L72 50M101 59L127 67','none','#388568',2.5);arrow(162,65,189,65);circle(234,64,34,'#d4f0e1');circle(234,64,11,Y);txt(234,69,'Mg');for(let i=0;i<4;i++){let a=i*Math.PI/2;circle(234+23*Math.cos(a),64+23*Math.sin(a),7,'#509e75');}txt(234,117,'葉緑素の中心');break;}
 case 13:{table();rect(45,59,105,43,'#9db4c7',P,9);circle(150,80,22,'#d8e8ef');circle(150,80,10,'#a8a092');path('M45 59L111 37L240 49L183 79L150 58Z','#e1ebf2');line(111,40,183,79,S);txt(238,97,'Al',20);txt(232,118,'薄いアルミ箔');break;}
 case 14:case 33:{chip(97,66,z===14?'Si':'半導体');arrow(146,66,180,66);rect(184,26,93,64,'#405a70');rect(193,34,75,48,'#a7dce5');rect(222,91,16,13,S);rect(207,104,47,6,S);txt(231,58,'計算機',12);txt(230,124,e.symbol+' を含む材料',11);break;}
 case 15:{for(let y=25;y<=106;y+=18){let x=82+24*Math.sin(y/15);let x2=82-24*Math.sin(y/15);circle(x,y,5,B);circle(x2,y,5,G);line(x,y,x2,y,O,3);}path('M58 20Q130 57 58 103M106 20Q34 57 106 103','none',P,2);arrow(138,66,178,66);circle(229,64,31,Y);txt(229,69,'P',19);txt(230,115,'DNAのリン酸');break;}
 case 16:{path('M79 65L108 40L131 76L153 51L182 75','none',P,3);for(const [x,y,t,c] of [[79,65,'C',S],[108,40,'S',Y],[131,76,'C',S],[153,51,'N',B],[182,75,'C',S]]){circle(x,y,13,c);txt(x,y+4,t);}arrow(198,68,225,68);path('M239 49Q257 32 270 50Q281 64 269 82Q251 101 236 81Q224 64 239 49Z',G);txt(250,119,'体をつくる成分');break;}
 case 18:case 36:case 54:bulb(110,65,e.symbol);arrow(165,65,206,65);rect(215,39,67,53,L,P,8);for(let i=0;i<7;i++)dot(224+(i%3)*21,49+Math.floor(i/3)*16,B);txt(247,115,'封入ガス');break;
 case 19:{table();path('M43 43Q76 93 113 41Q126 84 101 99Q64 125 43 43Z',Y);path('M113 41L120 31','none','#7e9b61',5);path('M128 70Q163 73 177 95L136 103Z',O);circle(233,65,30,G);txt(233,71,'K⁺',19);label(235,114,'体内のイオン');break;}
 case 20:{path('M70 35Q83 20 97 35Q108 17 133 31Q150 44 136 66L121 101Q110 114 100 83L95 76L86 101Q77 117 70 94L56 60Q45 42 70 35Z',W);path('M181 36Q199 20 211 36L257 85Q276 79 282 94Q284 113 267 113Q250 122 242 106L195 57Q179 59 174 48Q170 39 181 36Z','#e6ecf1');circle(163,75,19,Y);txt(163,80,'Ca',14);txt(160,123,'硬い成分にカルシウム化合物');break;}
 case 22:{path('M36 70L133 62L185 27L207 29L178 61L272 62L285 70L179 79L200 108L177 108L132 79L36 76Z','#c9deed');path('M197 62L227 38L242 38L233 62Z','#a2bfd0');circle(152,70,13,Y);txt(152,75,'Ti');txt(160,121,'航空機にも使われる軽く強い材料');break;}
 case 24:case 28:{table();rect(53,43,39,65,'#d2e0e9',P,4);path('M53 43Q72 29 92 43Q73 57 53 43Z','#f2f6f9');path('M109 49H157V107H109Z','#8ba5ba');path('M118 49V107M148 49V107','none',W,2);circle(232,70,30,Y);txt(232,76,e.symbol,19);label(232,119,'ステンレスの成分');break;}
 case 26:{table();path('M35 104V48H128V104M44 104V57H119V104M44 70H119M44 93H119M61 57V104M102 57V104','none','#7895ab',6);path('M180 45L209 45L209 62L240 62L240 79L205 79L205 105H191V79L177 79V62H180Z','#9cb5c7');txt(229,118,'Fe 鉄');break;}
 case 27:{path('M58 38H154L146 97Q106 121 66 97Z','#f5f8fc');path('M61 64Q105 49 151 64L146 97Q106 121 66 97Z','#407bb9');path('M174 89L238 27L246 35L184 99Z',Y);path('M174 89L165 111L184 99Z','#3776b0');circle(253,75,21,'#6da5d3');txt(253,80,'Co');txt(160,123,'青い顔料');break;}
 case 29:{path('M34 43H160Q204 43 204 82V108','none','#375c77',25);path('M34 43H160Q204 43 204 82V108','none','#cae2f0',15);path('M204 108V118','none','#b77c51',11);for(let i=0;i<4;i++)path('M'+(199+i*3)+' 108L'+(196+i*6)+' 125','none','#cc8c58',3);circle(264,68,24,O);txt(264,74,'Cu',17);label(264,109,'電線の銅');break;}
 case 30:{rect(32,39,117,61,'#b7cbd8');rect(42,49,97,41,'#829bad');txt(91,74,'鉄');arrow(173,65,203,65);rect(210,33,80,72,Y);rect(221,44,58,50,'#a9bcca');txt(250,73,'鉄');txt(250,117,'Znで覆う');break;}
 case 31:{path('M82 80V48Q82 22 109 22Q136 22 136 48V80Z','#c1e2ca');rect(75,80,68,10,G);line(92,90,92,119,P,3);line(126,90,126,111,P,3);path('M100 73L115 52L122 73Z',Y);for(const a of [-1,1]){arrow(109+a*35,34,109+a*48,20);arrow(109+a*38,53,109+a*54,44);}arrow(154,68,194,68);chip(246,67,'Ga');txt(246,120,'半導体材料');break;}
 case 32:{rect(35,55,104,31,'#91b9cd');circle(139,70,15,'#d6f2f4');path('M142 70H238','none','#efb45e',5);path('M238 30L274 70L238 110L202 70Z','#c6e6e8');path('M142 70L238 70L278 52','none','#e4973f',2);txt(160,119,'光学材料・半導体');break;}
 case 34:{rect(44,46,112,47,L,P,12);circle(74,69,16,G);txt(74,73,'Se');path('M108 62L131 69L108 77Z',Y);arrow(167,66,199,66);circle(245,66,32,'#d8ece7');txt(245,70,'微量',12);txt(160,120,'必要な量はごくわずか');break;}
 case 35:{rect(39,31,98,77,'#405b70');rect(48,40,80,59,'#cadee9');path('M51 93L74 62L91 81L109 53L124 93Z','#7daaaa');circle(66,53,7,Y);for(let i=0;i<4;i++){rect(44+i*22,33,9,5,W,P,1);rect(44+i*22,101,9,5,W,P,1);}arrow(155,62,188,62);rect(199,45,73,50,'#d6e9f2');for(let j=0;j<3;j++)for(let i=0;i<4;i++)dot(209+i*17,55+j*14,Y);txt(235,118,'感光材料 AgBr');break;}
 case 47:case 79:{table();const c=z===47?'#c3d6e2':'#e7b85b';circle(109,72,33,c);circle(109,72,22,'#f2f8fc');path('M109 39L98 26L109 16L120 26Z','#cfe8f4');circle(235,67,30,c);txt(235,73,e.symbol,18);txt(160,123,z===47?'銀の装飾品':'金の装飾品');break;}
 case 50:{rect(43,75,230,31,'#91b99f');rect(75,48,45,28,'#42677c');rect(189,48,45,28,'#42677c');for(const x of [83,113,197,227]){path('M'+(x-9)+' 73Q'+x+' 60 '+(x+9)+' 73V84H'+(x-9)+'Z',S);}circle(158,34,23,Y);txt(158,39,'Sn',15);arrow(158,59,158,75);txt(160,123,'電子部品をはんだで接合');break;}
 case 53:{circle(111,39,23,'#f4d4b7');path('M96 60H126V85L150 101H72L96 85Z','#f4d4b7');path('M100 71Q88 62 90 79Q91 88 107 79H115Q132 88 132 79Q134 62 122 71Z','#c96f78');arrow(152,76,193,76);circle(236,69,30,G);txt(236,74,'I',18);txt(236,116,'甲状腺の働き');break;}
 case 60:{path('M78 34H110V69Q110 95 135 95Q160 95 160 69V34H192V69Q192 127 135 127Q78 127 78 69Z','#b4c8d9');rect(78,34,32,26,'#d77770');rect(160,34,32,26,'#6f9dc7');txt(94,51,'N');txt(176,51,'S');circle(253,67,24,Y);txt(253,73,'Nd',16);txt(253,111,'強力な磁石');break;}
 case 74:{path('M34 38H159L178 56L159 74H34Z','#8ca9bd');path('M178 56L208 41L227 56L208 71Z','#f2c467');rect(227,31,55,50,S,P,2);line(227,55,279,55,W,2);circle(146,100,15,Y);txt(146,105,'W');txt(218,110,'硬い切削工具');break;}
 case 78:{rect(34,35,252,62,L,P,8);for(let x=44;x<280;x+=15)line(x,40,x,92,'#afcbd7',1);for(let y=48;y<90;y+=14)line(39,y,281,y,'#afcbd7',1);circle(105,66,13,'#c4d2dc');txt(105,70,'Pt');circle(160,66,13,'#c4d2dc');txt(160,70,'Pt');circle(215,66,13,'#c4d2dc');txt(215,70,'Pt');txt(160,120,'反応を進める触媒');break;}
 case 80:{rect(84,16,35,75,W,P,12);circle(101,100,19,W);circle(101,100,12,S);rect(98,38,7,64,S,S,2);for(let i=0;i<6;i++)line(109,30+i*9,117,30+i*9,P,1);circle(225,65,31,'#f5cc74');txt(225,73,'Hg',19);txt(225,112,'昔の温度計');break;}
 case 82:{rect(67,53,90,49,'#9caec0');path('M67 53L89 35H179L157 53Z','#c8d4df');path('M157 53L179 35V83L157 102Z','#788c9f');txt(111,80,'Pb',18);path('M220 38L255 99H185Z','#f7d782');txt(220,83,'!',30);txt(160,121,'重い金属・有害性に注意');break;}
 case 113:research(e.symbol,true);break;
 default:research(e.symbol);
 }
 const fig=el('figure','ed-example-figure');
 const caption=example?example[0]+'（模式図）':'元素の性質を調べるイメージ。日用品としての用途を示す図ではありません。';
 fig.append(svg,el('figcaption','ed-explain-caption',caption));
 return fig;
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
 const rare=e.z>=104||[85,87,89,91,93,96,97,99,100,101,102,103].includes(e.z);
 box.append(topicSection('なぜその仲間？',groupExplanation(e,all,position,family,learning)));
 const example=uses[e.z];
 if(example){const ex=topicSection(example[0],example[1]);ex.append(exampleFigure(e,example));if(e.z===1||e.z===8){const water=el('div','ed-explain-water');water.append(waterFigure(),el('p','','H₂O = H が2個 ＋ O が1個'));ex.append(water);}box.append(ex);}
 else {const ex=topicSection('もっと知りたい',rare?'身近な日用品として説明しにくい元素です。下の元素別資料で発見や性質がどこまでわかっているか調べられます。':'この元素の性質や利用例は下の元素別資料で確認できます。単体と化合物は異なる性質を持つことがあります。');ex.append(exampleFigure(e,null));box.append(ex);}
 if(correct){const memor=topicSection('覚え方のコツ',learning.hint(e,mode));if(mode!=='number'){memor.append(el('p','ed-explain-memory','番号を覚えるコツ：'+learning.hint(e,'number')));}box.append(memor);}
 const sources=el('p','ed-explain-sources','参考：');
 for(const [label,href] of [['IUPAC 原子番号','https://goldbook.iupac.org/terms/view/A00499'],['OpenStax 電子配置','https://openstax.org/books/college-physics-2e/pages/30-9-the-pauli-exclusion-principle'],['RSC '+e.symbol+' の資料','https://periodic-table.rsc.org/element/'+e.z+'/']]){const a=el('a','',label);a.href=href;a.target='_blank';a.rel='noopener noreferrer';sources.append(a,document.createTextNode('　'));}
 if(e.z===10){const a=el('a','','Getty ネオンのしくみ');a.href='https://www.getty.edu/publications/neon/chapter-01/';a.target='_blank';a.rel='noopener noreferrer';sources.append(a);}box.append(sources);return box;
}
globalThis.ElementExplanation=Object.freeze({explain});
})();
