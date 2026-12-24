import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.NZ_QA_PLAYWRIGHT||'playwright-core');
const root=fileURLToPath(new URL('..',import.meta.url)).replace(/\/$/,'');
const types={html:'text/html',js:'text/javascript',css:'text/css',jpg:'image/jpeg',svg:'image/svg+xml'};
const browser=await chromium.launch(process.env.NZ_QA_CHROMIUM?{executablePath:process.env.NZ_QA_CHROMIUM,headless:true,args:['--no-sandbox','--disable-setuid-sandbox','--disable-gpu','--single-process','--no-zygote']}:{headless:true,channel:'chrome'});
const width=Number(process.argv[2]||390);
try{
  const page=await browser.newPage({viewport:{width,height:844}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!=='http://dojo.test')return r.abort();const p=root+u.pathname;try{return r.fulfill({body:fs.readFileSync(p),contentType:types[p.split('.').pop()]||'application/octet-stream'});}catch{return r.fulfill({status:404,body:'Not found'});}});
  // Isolated test fixture reproduces the user's pictured Na prompt, never touches user storage.
  await page.addInitScript(()=>{if(localStorage.getItem('nz-element-dojo-v1'))return;localStorage.setItem('nz-element-dojo-v1',JSON.stringify({stats:{},settings:{range:'20',mode:'number',length:'10',typed:false},round:{questions:[{z:11,mode:'number',options:['1','11','15','7'],answer:null,correct:null},{z:10,mode:'symbol',options:['Ne','N','Na','Cl'],answer:null,correct:null}],i:0,typed:false,review:false}}));});
  await page.goto('http://dojo.test/element-dojo.html');
  if(await page.locator('[data-nz-choice=deny]').count())await page.locator('[data-nz-choice=deny]').first().click();
  await page.locator('#resume').click();assert.equal(await page.locator('#prompt').textContent(),'Na');
  await page.getByRole('button',{name:'1',exact:true}).click();
  assert.match(await page.locator('.ed-memory-tip').innerText(),/Ne＝10.*Na＝11/);
  assert.match(await page.locator('.ed-memory-contrast').innerText(),/1番 H（水素）/);
  assert.equal(await page.locator('.ed-memory-cell').count(),3);
  assert.match(await page.locator('.ed-memory-cell.active').innerText(),/11/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  await page.locator('#feedback').scrollIntoViewIfNeeded();
  if(width===390)await page.screenshot({path:'/tmp/element-hint-na.png'});
  await page.locator('#next').click();await page.getByRole('button',{name:'Ne',exact:true}).click();assert.equal(await page.locator('.ed-memory-tip').count(),0);
  await page.locator('[data-tab=table]').click();
  assert.equal(await page.locator('[data-family]').count(),7);
  for(const [input,z] of [['さんそ',8],['ｻﾝｿ',8],['硼素',5],['すいそ',1],['プラチナ',78],['錫',50],['１１',11],['Og',118]]) {await page.locator('#element-search').fill(input);assert.equal(await page.locator('[data-z="'+z+'"]').evaluate(x=>x.classList.contains('filtered')),false,input);}
  await page.locator('#element-search').fill('');
  for(const key of ['alkali','earth','d','main','halogen','noble','f']){
    const btn=page.locator('[data-family='+key+']');
    assert.ok((await btn.boundingBox()).height>=44);
    await btn.click();
    assert.equal(await page.locator('#family-dialog').evaluate(x=>x.open),true);
    assert.ok((await page.locator('#family-reason').innerText()).length>20);
    assert.ok((await page.locator('#family-feature').innerText()).length>12);
    assert.ok((await page.locator('#family-example').innerText()).length>10);
    const box=await page.locator('#family-dialog').boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width&&box.height<=844);
    if(key==='earth')assert.match(await page.locator('#family-note').innerText(),/BeとMgを除く/);
    if(key==='noble')assert.equal(await page.locator('#family-title').innerText(),'希ガス（貴ガス）');
    if(key==='halogen'){assert.equal(await page.locator('.ed-electron-slots .filled').count(),7);assert.match(await page.locator('#family-title').innerText(),/ハロゲン/);assert.match(await page.locator('#family-reason').innerText(),/7個/);if(width===390)await page.screenshot({path:'/tmp/element-halogen-dialog.png'});}
    await page.getByRole('button',{name:'閉じる',exact:true}).click();assert.equal(await page.locator('#family-dialog').evaluate(x=>x.open),false);
  }
  assert.equal(await page.locator('#periodic button').count(),118);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  assert.deepEqual(errors,[]);console.log('PASS',width,'Na screenshot reproduction, mode-specific tip, confusion contrast, correct hides tip, all 7 dialogs, valence example, close and no overflow');
}finally{await browser.close();}
