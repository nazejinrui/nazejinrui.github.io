(() => {
'use strict';
const $=id=>document.getElementById(id);
const NS='http://www.w3.org/2000/svg';
const c={O:'#d86b56',H:'#f8fcff',C:'#607589',Na:'#a49ad6',Cl:'#77bda6'};
const label={O:'酸素',H:'水素',C:'炭素',Na:'ナトリウム',Cl:'塩素'};
const records={
 O:{title:'O｜酸素原子',kind:'元素1種類・原子1個',reading:'酸素を構成する基本の粒。陽子8個を持つ。',counts:[['O',1]],example:'空気中の酸素は、この酸素原子が主に2個結びついたO₂として存在する。',desc:'酸素原子1個',nodes:[['O',170,100]]},
 O2:{title:'O₂｜酸素分子',kind:'元素1種類・原子2個の分子',reading:'Oの右下に2があるので、酸素原子が2個。',counts:[['O',2]],example:'空気の中の酸素。血液が細胞に運び、呼吸で使われる。',desc:'酸素原子2個と二重結合',nodes:[['O',120,100],['O',220,100]],lines:[[120,100,220,100,2]]},
 H2O:{title:'H₂O｜水分子',kind:'元素2種類・原子3個の分子',reading:'H₂は水素原子2個、Oは酸素原子1個。',counts:[['H',2],['O',1]],example:'飲み水、雨、氷。状態が違っても水分子の組み合わせはH₂O。',desc:'酸素を中心に曲がった形で水素原子が2個結合した水分子',nodes:[['O',170,73],['H',104,124],['H',236,124]],lines:[[170,73,104,124,1],[170,73,236,124,1]]},
 CO2:{title:'CO₂｜二酸化炭素分子',kind:'元素2種類・原子3個の分子',reading:'Cは炭素原子1個、O₂は酸素原子2個。ここでのO₂は個数を示す。',counts:[['C',1],['O',2]],example:'吐く息や炭酸水の泡に含まれる。炭素1個と酸素2個が一直線に結びつく。',desc:'炭素を中心に左右に酸素原子2個が二重結合した直線形の分子',nodes:[['O',65,100],['C',170,100],['O',275,100]],lines:[[65,100,170,100,2],[170,100,275,100,2]]},
 NaCl:{title:'NaCl｜塩化ナトリウム',kind:'元素2種類・イオンの比1:1',reading:'Na⁺とCl⁻の個数の比が1対1。分子1個の図ではなく結晶の一部。',counts:[['Na','1の比'],['Cl','1の比']],example:'食塩の結晶。プラスとマイナスのイオンの引き合いが、規則的な並びを保つ。',desc:'ナトリウムイオンと塩化物イオンが交互に並ぶ結晶の断面模式図',crystal:true}
};
function node(parent,tag,attrs={},text=''){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(text)n.textContent=text;parent.append(n);return n}
function txt(p,x,y,t,attrs={}){return node(p,'text',{x,y,'text-anchor':'middle',fill:'#28465c','font-size':13,'font-weight':700,...attrs},t)}
function line(p,x1,y1,x2,y2,attrs={}){return node(p,'line',{x1,y1,x2,y2,stroke:'#52768a','stroke-width':4,'stroke-linecap':'round',...attrs})}
function atom(p,k,x,y,r=29,charge=''){const g=node(p,'g',{'data-atom':k});node(g,'circle',{cx:x,cy:y,r,fill:c[k],stroke:'#4d748c','stroke-width':2});txt(g,x,y+5,k+charge,{'font-size':r<25?13:18,fill:k==='C'?'#fff':'#1a344b'});return g;}
function draw(key){const r=records[key],svg=$('am-svg');svg.replaceChildren();svg.setAttribute('aria-label',r.desc);document.querySelectorAll('[data-am]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.am===key)));$('am-name').textContent=r.title;$('am-class').textContent=r.kind;$('am-reading').textContent=r.reading;$('am-example').textContent=r.example;$('am-ion-help').hidden=key!=='NaCl';const counts=$('am-counts'),legend=$('am-legend');counts.replaceChildren();legend.replaceChildren();for(const [k,n] of r.counts){const span=document.createElement('span');span.textContent=label[k]+' '+n+(r.crystal?'':'個');counts.append(span);const item=document.createElement('span'),mark=document.createElement('i');mark.style.background=c[k];item.append(mark,document.createTextNode(label[k]));legend.append(item);}
 if(r.crystal){for(let y=0;y<3;y++){for(let x=0;x<4;x++){const k=(x+y)%2?'Cl':'Na';atom(svg,k,65+x*70,34+y*63,24,k==='Na'?'⁺':'⁻');}}txt(svg,170,194,'結晶の一部（2次元の模式図）',{'font-size':12});return;}
 for(const [x1,y1,x2,y2,n] of r.lines||[]){if(n===2){line(svg,x1,y1-5,x2,y2-5);line(svg,x1,y1+5,x2,y2+5)}else line(svg,x1,y1,x2,y2);}
 for(const [k,x,y] of r.nodes)atom(svg,k,x,y,k==='H'?23:31);
 txt(svg,170,188,r.crystal?'':r.nodes.length===1?'原子1個':r.nodes.length+'個の原子が1つに',{'font-size':14});
}
document.querySelectorAll('[data-am]').forEach(b=>b.addEventListener('click',()=>draw(b.dataset.am)));draw('O');
let bond='share',epoch=0,timer=0;const captions={share:'H原子は電子を1個ずつ持つ。2個を共有することで、それぞれの原子核が共有電子を引きつけ、安定なH₂分子となる。',transfer:'NaからClへ電子1個が移ると、Na⁺とCl⁻になる。反対の電荷のイオンが引き合う。食塩では多くのイオンが結晶を作る。'};
const shell=(svg,x,y,color,r=32)=>node(svg,'circle',{cx:x,cy:y,r,fill:color,'fill-opacity':'.18',stroke:'#6794ae','stroke-width':1.8});
const electron=(svg,x,y,fill='#2368a9')=>node(svg,'circle',{cx:x,cy:y,r:5.7,fill,stroke:'#fff','stroke-width':1});
function drawBond(run=false){const myEpoch=++epoch;clearTimeout(timer);const svg=$('am-bond');svg.replaceChildren();const cap=$('am-bond-caption');document.querySelectorAll('[data-bond]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bond===bond)));svg.setAttribute('aria-label',bond==='share'?'水素原子2個が共有電子1組を持つ結合モデル':'ナトリウムの電子1個が塩素へ移る模式図。ナトリウム陽イオンと塩化物陰イオンになる。');
const sharing=bond==='share',left=sharing?'H':'Na',right=sharing?'H':'Cl',lx=83,rx=257,ly=69,rr=35;
txt(svg,170,17,sharing?'結合前：水素原子2個':'電子が移る前：Na原子・Cl原子',{'font-size':13});
shell(svg,lx,ly,sharing?'#fff':c.Na,rr);shell(svg,rx,ly,sharing?'#fff':c.Cl,rr);
txt(svg,lx,ly+5,left,{'font-size':16});txt(svg,rx,ly+5,right,{'font-size':16});
electron(svg,lx+rr,ly);if(sharing){electron(svg,rx-rr,ly)}else {for(let i=0;i<7;i++){const a=-Math.PI/2+i*Math.PI/4;electron(svg,rx+rr*Math.cos(a),ly+rr*Math.sin(a));}}
node(svg,'path',{d:'M170 108 v20 m-7 -7 7 7 7-7',stroke:'#526c85','stroke-width':2.5,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'});
const label2=txt(svg,170,143,sharing?'結合後：電子2個を共有':'電子が移った後：プラスとマイナス',{'font-size':13});
let moving=[];
if(sharing){
 shell(svg,144,191,'#d4e8ff',33);shell(svg,196,191,'#d4e8ff',33);txt(svg,130,196,'H',{'font-size':16});txt(svg,210,196,'H',{'font-size':16});
 moving.push([electron(svg,170,181),lx+rr-170,ly-181],[electron(svg,170,201),rx-rr-170,ly-201]);
 txt(svg,170,239,'共有電子のペア（2個）',{'font-size':12});
}else{
 shell(svg,83,191,c.Na,27);shell(svg,257,191,c.Cl,35);txt(svg,83,196,'Na⁺',{'font-size':16});txt(svg,257,196,'Cl⁻',{'font-size':16});for(let i=0;i<7;i++){const a=-Math.PI/2+i*Math.PI/4;electron(svg,257+35*Math.cos(a),191+35*Math.sin(a));}const a=-Math.PI/2+7*Math.PI/4,ex=257+rr*Math.cos(a),ey=191+rr*Math.sin(a);
 moving.push([electron(svg,ex,ey,'#b46c17'),lx+rr-ex,ly-ey]);
 line(svg,116,191,217,191,{'stroke-width':2,'stroke-dasharray':'5 5'});txt(svg,167,183,'引き合う',{'font-size':12});txt(svg,170,239,'Na⁺は内側の電子を持つ。Cl⁻の外側は8個。',{'font-size':11});
}
cap.textContent=captions[bond];const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;if(run&&!reduced&&moving[0][0].animate){cap.textContent=sharing?'2つの電子が、結びついた原子核の間の共有領域へ。':'Naの外側の電子1個が、Cl側へ移る。';for(const [dot,dx,dy] of moving)dot.animate([{transform:'translate('+dx+'px,'+dy+'px)',opacity:0},{transform:'translate('+dx+'px,'+dy+'px)',opacity:1,offset:.12},{transform:'translate(0,0)',opacity:1}],{duration:1600,easing:'ease-in-out'});timer=setTimeout(()=>{if(epoch===myEpoch)cap.textContent=captions[bond]},1650);}
}
document.querySelectorAll('[data-bond]').forEach(b=>b.addEventListener('click',()=>{bond=b.dataset.bond;drawBond(false)}));$('am-replay').addEventListener('click',()=>drawBond(true));drawBond();
})();
