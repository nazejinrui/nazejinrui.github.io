// Executes the actual dojo script in a minimal DOM harness; verifies state, not rendering.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const script=readFileSync(new URL('../assets/js/element-dojo.js',import.meta.url),'utf8');
const learning=readFileSync(new URL('../assets/js/element-learning.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../element-dojo.html',import.meta.url),'utf8');
function setup(saved={}){
  class El{
    constructor(){this.value='';this.checked=false;this.hidden=false;this.disabled=false;this.children=[];this.dataset={};this.style={};this.attrs={};this.listeners={};this.className='';this.textContent='';this.classList={add:(x)=>this.className+=' '+x};}
    append(...n){this.children.push(...n)}
    replaceChildren(...n){this.children=n}
    addEventListener(t,f){this.listeners[t]=f}
    setAttribute(k,v){this.attrs[k]=v}
    querySelector(q){if(q==='button')return this.submit??=(new El());const z=q.match(/data-z="(\d+)"/)?.[1];return this.children.find(x=>String(x.dataset.z)===z)}
    focus(){} scrollIntoView(){} click(){if(!this.disabled)(this.onclick||this.listeners.click)?.()}
  }
  const nodes=Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(x=>[x[1],new El()]));
  const tabs=['practice','table'].map(x=>Object.assign(new El(),{dataset:{tab:x}}));
  let confirmChoice=false,confirmCalls=[];
  const ctx={window:{confirm:(message)=>{confirmCalls.push(message);return confirmChoice;}},document:{getElementById:id=>nodes[id],querySelectorAll:()=>tabs,createElement:()=>new El()},localStorage:{getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v},console};
  vm.createContext(ctx);vm.runInContext(learning,ctx);vm.runInContext(script,ctx);
  const state=()=>JSON.parse(saved['nz-element-dojo-v1']);
  return {nodes,tabs,state,saved,confirmCalls,learning:ctx.ElementLearning,allowReplacement:()=>{confirmChoice=true;}};
}
const d=setup(),n=d.nodes;
const cells=n.periodic.children.filter(x=>x.dataset.z);
assert.equal(cells.length,118);
assert.equal(new Set(cells.map(x=>x.style.gridRow+':'+x.style.gridColumn)).size,118);
assert.equal(new Set(cells.map(x=>x.children[1].textContent)).size,118);
for(const cell of cells){const e={z:Number(cell.dataset.z),symbol:cell.children[1].textContent,name:cell.children[2].textContent};for(const mode of ['symbol','name','number'])assert.ok(d.learning.hint(e,mode).length>10);}
assert.equal(Object.keys(d.learning.groups).length,7);assert.match(d.learning.groups.halogen.reason,/7個/);assert.equal(d.learning.groups.halogen.dots,7);assert.match(d.learning.hint({z:11,symbol:'Na',name:'ナトリウム'},'number'),/Ne＝10.*Na＝11/);
const byZ=z=>cells[z-1];
for(const [z,row,col,sym] of [[1,2,2,'H'],[2,2,19,'He'],[13,4,14,'Al'],[57,10,4,'La'],[71,10,18,'Lu'],[89,11,4,'Ac'],[103,11,18,'Lr'],[118,8,19,'Og']]){const c=byZ(z);assert.deepEqual([c.style.gridRow,c.style.gridColumn,c.children[1].textContent],[row,col,sym]);}
n['hide-fields'].value='symbol';n['hide-fields'].onchange();assert.match(n.periodic.className,/hide-symbol/);n.periodic.children.find(x=>x.dataset.z===1).click();assert.match(n['element-detail'].children[0].textContent,/水素/);
for(const [input,z] of [['Og',118],['さんそ',8],['ｻﾝｿ',8],['硼素',5],['すいそ',1],['プラチナ',78],['錫',50],['１１',11]]){n['element-search'].value=input;n['element-search'].oninput();assert.ok(n.periodic.children.some(x=>x.dataset.z===z&&!x.className.includes('filtered')),input);}
n['element-search'].value='Og';n['element-search'].oninput();assert.equal(n.periodic.children.filter(x=>x.dataset.z&&!x.className.includes('filtered')).length,1);
assert.match(d.learning.groups.earth.note,/BeとMgを除く/);assert.equal(d.learning.groups.noble.title,'希ガス（貴ガス）');
n.range.value='20';n.mode.value='symbol';n.length.value='10';n.start.click();assert.equal(d.state().round.questions.length,10);
const q=d.state().round.questions[0];assert.equal(new Set(q.options).size,4);
const correct=byZ(q.z).children[1].textContent;
n.choices.children.find(x=>x.dataset.answer===correct).click();assert.equal(d.state().round.questions[0].correct,true);assert.equal(n.feedback.hidden,false);
n.pause.click();const resumed=setup(d.saved);resumed.nodes.resume.click();assert.equal(resumed.state().round.questions[0].answer,correct);assert.equal(resumed.nodes.feedback.hidden,false);assert.equal(resumed.state().stats[q.z].seen,1);
for(let i=0;i<10;i++){if(i>0){const cur=resumed.state().round.questions[i];resumed.nodes.choices.children.find(b=>b.dataset.answer===byZ(cur.z).children[1].textContent).click();}resumed.nodes.next.click();}
assert.equal(resumed.nodes.result.hidden,false);assert.equal(resumed.nodes.score.textContent,'10 / 10 問正解');
resumed.nodes.settings.click();resumed.nodes.typed.checked=true;resumed.nodes.mode.value='number';resumed.nodes.start.click();resumed.nodes.answer.value='999';resumed.nodes['type-form'].onsubmit({preventDefault(){}});assert.equal(resumed.state().round.questions[0].correct,false);const failed=resumed.state().round.questions[0].z;resumed.nodes.pause.click();assert.equal(resumed.nodes.review.disabled,false);const unfinished=resumed.state().round;
assert.equal(resumed.nodes.resume.className,'ed-primary');
assert.equal(resumed.nodes.resume.hidden,false);
resumed.nodes.review.click();
assert.deepEqual(resumed.state().round,unfinished);
assert.match(resumed.confirmCalls.at(-1),/復習/);
resumed.nodes.start.click();
assert.deepEqual(resumed.state().round,unfinished);
assert.match(resumed.confirmCalls.at(-1),/新しい練習/);
resumed.nodes.resume.click();
assert.equal(resumed.state().round.questions[0].answer,'999');
resumed.nodes.pause.click();
resumed.allowReplacement();
resumed.nodes.review.click();
assert.deepEqual(resumed.state().round.questions.map(x=>x.z),[failed]);assert.equal(resumed.state().round.questions[0].mode,'number');
console.log('PASS: 118 unique elements and positions, 8 reference coordinates, hide/reveal/search, randomized unique options, correct scoring, persistence and resume without double-count, typed answer, targeted mistake review, cancel replacement preserves the exact unfinished round and explicit confirmation replaces it.');
