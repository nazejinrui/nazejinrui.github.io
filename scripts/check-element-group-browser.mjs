import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url);
const { chromium }=require('playwright');
const root=fileURLToPath(new URL('..',import.meta.url)).replace(/\/$/,'');
const types={html:'text/html',js:'text/javascript',css:'text/css',jpg:'image/jpeg',svg:'image/svg+xml',json:'application/json',webp:'image/webp'};
const browser=await chromium.launch({executablePath:process.env.NZ_QA_CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-gpu','--no-zygote']});
const cases=[{z:13,mode:'number',options:['3','13','23','33'],answer:null,correct:null},{z:5,mode:'symbol',options:['C','B','Be','He'],answer:null,correct:null},{z:9,mode:'symbol',options:['F','H','N','C'],answer:null,correct:null},{z:2,mode:'symbol',options:['He','H','Ne','Li'],answer:null,correct:null},{z:26,mode:'symbol',options:['Fe','Co','Ni','C'],answer:null,correct:null},{z:57,mode:'symbol',options:['La','Na','Lu','Al'],answer:null,correct:null},{z:89,mode:'symbol',options:['Ac','Al','Cu','Ar'],answer:null,correct:null},{z:118,mode:'symbol',options:['Og','O','Ne','He'],answer:null,correct:null}];
try{
 for(const width of [320,390,1280]){
  const page=await browser.newPage({viewport:{width,height:844}}),errors=[],failed=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.url().startsWith('http://dojo.test')&&r.status()>=400)failed.push(r.url());});
  await page.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!=='http://dojo.test')return r.abort();const p=root+u.pathname;try{return r.fulfill({body:fs.readFileSync(p),contentType:types[p.split('.').pop()]||'application/octet-stream'});}catch{return r.fulfill({status:404,body:'Not found'});}});
  await page.addInitScript(questions=>{localStorage.setItem('nz-element-dojo-v1',JSON.stringify({stats:{},settings:{range:'118',mode:'mixed',length:'10',typed:false},round:{questions,i:0,typed:false,review:false}}));},cases);
  await page.goto('http://dojo.test/element-dojo.html');
  if(await page.locator('[data-nz-choice=deny]').count())await page.locator('[data-nz-choice=deny]').first().click();
  await page.locator('#resume').click();
  for(let i=0;i<cases.length;i++){
   const {z,options}=cases[i];
   await page.locator('#choices button').filter({hasText:new RegExp('^'+options[i===0?1:0]+'$')}).click();
   const map=page.locator('.ed-explain-map');
   assert.equal(await map.locator('.ed-map-group-label').count(),18);
   assert.equal(await map.locator('.ed-current-element').count(),1);
   if(z===13||z===5){assert.match(await map.innerText(),/第13族（縦13列目）/);assert.match(await page.locator('.ed-group-explanation').innerText(),/外側の電子 3個/);assert.equal(await page.locator('.ed-group-member').count(),6);assert.equal(await map.locator('.ed-map-family-cell').count(),5);}
   if(z===13){assert.match(await page.locator('.ed-group-explanation').innerText(),/ホウ素.*アルミニウム.*ガリウム/s);if(width===390)await page.locator('.ed-explain-map').screenshot({path:'/tmp/element-group-al-map.png'});if(width===390)await page.locator('.ed-group-explanation').screenshot({path:'/tmp/element-group-al-members.png'});}
   if(z===9)assert.match(await map.innerText(),/第17族/);
   if(z===2)assert.match(await page.locator('.ed-group-explanation').innerText(),/電子殻が2個/);
   if(z===57||z===89){assert.equal(await map.locator('.ed-map-family-row').count(),1);assert.equal(await map.locator('.ed-map-column').count(),0);assert.match(await map.innerText(),/下の別枠/);}
   if(z===118)assert.match(await page.locator('.ed-group-explanation').innerText(),/限りません/);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
   assert.equal(await page.locator('.ed-group-selected').count(),1);
   await page.locator('#next').click();
  }
  await page.locator('[data-tab=table]').click();
  assert.equal(await page.locator('#periodic button[data-z]').count(),118);
  if(width===390){
   const result=await page.evaluate(()=>{
    const cells=[...document.querySelectorAll('#periodic button[data-z]')],all=cells.map(x=>({z:Number(x.dataset.z),symbol:x.querySelector('.symbol').textContent,name:x.querySelector('.name').textContent}));
    const position=z=>[parseInt(cells[z-1].style.gridRow)-1,parseInt(cells[z-1].style.gridColumn)-1],family=e=>cells[e.z-1].className.match(/c-(\w+)/)[1];
    let n=0;
    for(const e of all)for(const mode of ['name','number','symbol'])for(const correct of [true,false]){
     const node=ElementExplanation.explain(e,mode,all,position,family,correct);
     const [r,c]=position(e.z),members=all.filter(m=>{const [mr,mc]=position(m.z);return r>=9?mr===r:mr<=7&&mc===c});
     if(node.querySelectorAll('.ed-map-group-label').length!==18||node.querySelectorAll('.ed-current-element').length!==1||node.querySelectorAll('.ed-group-member').length!==members.length||node.querySelectorAll('.ed-group-selected').length!==1||node.querySelectorAll('.ed-map-family-cell').length!==members.length-1)throw Error('group fixture '+e.z+' '+mode);
     if(node.textContent.includes('undefined'))throw Error('undefined explanation '+e.z);
     n++;
    }return n;
   });assert.equal(result,708);
  }
  await page.locator('.ed-shape-guide summary').click();
  assert.equal(await page.locator('.ed-shape-guide').evaluate(x=>x.open),true);
  assert.match(await page.locator('.ed-shape-guide').innerText(),/f：14個/);
  assert.equal(await page.locator('.ed-shape-row').count(),5);
  const modalResult=await page.evaluate(()=>{
   const before=localStorage.getItem('nz-element-dojo-v1'),dlg=document.getElementById('element-dialog');
   for(let z=1;z<=118;z++){
    document.querySelector('#periodic button[data-z="'+z+'"]').click();
    if(!dlg.open||!dlg.textContent.includes('原子番号 '+z+' は')||dlg.querySelectorAll('.ed-map-group-label').length!==18||dlg.scrollWidth>dlg.clientWidth)throw Error('popup '+z);
    dlg.close();
   }
   return localStorage.getItem('nz-element-dojo-v1')===before;
  });
  assert.equal(modalResult,true);
  await page.locator('#periodic button[data-z="13"]').press('Enter');
  assert.equal(await page.locator('#element-dialog-title').innerText(),'アルミニウム（Al）');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#element-dialog').evaluate(x=>x.open),false);
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.z),'13');
  await page.locator('#periodic button[data-z="11"]').click();
  await page.locator('#element-dialog [aria-label="元素の説明を閉じる"]').click();
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.z),'11');
  assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
  console.log('PASS width',width,'8 actual answer flows, 118 table buttons, no overflow/errors; '+(width===390?'all 708 explanation combinations':''));
  await page.close();
 }
}finally{await browser.close();}
