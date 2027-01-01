import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,statSync} from 'node:fs';
import {resolve,sep} from 'node:path';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.NZ_QA_PLAYWRIGHT || 'playwright-core');
const origin='https://nazejinrui.github.io',root=process.cwd();
const types={html:'text/html',css:'text/css',js:'application/javascript',json:'application/json',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',webp:'image/webp'};
const ids=['rachel-carson','makino','fabre'];
for(const width of [320,390,1280]){
 const browser=await chromium.launch({
  headless:true,
  ...(process.env.NZ_QA_CHROMIUM?{executablePath:process.env.NZ_QA_CHROMIUM,args:['--no-sandbox','--no-zygote','--single-process','--disable-gpu']}:{channel:'chrome'})
 });
 try{
  const ctx=await browser.newContext({viewport:{width,height:760},serviceWorkers:'block',hasTouch:width<481});
  let externalRequests=0;
  // Every request is either fulfilled from the isolated checkout or aborted.
  await ctx.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin!==origin){externalRequests++;return route.abort();}
   let path=resolve(root,'.'+decodeURIComponent(url.pathname));
   if(path!==root&&!path.startsWith(root+sep))return route.abort();
   try{
    if(statSync(path).isDirectory())path=resolve(path,'index.html');
    return route.fulfill({body:readFileSync(path),contentType:types[path.split('.').at(-1)]||'application/octet-stream'});
   }catch{return route.fulfill({status:404,body:'Not found'});}
  });
  const page=await ctx.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const cat=page.locator('#people-category'), count=page.locator('#people-count');
  const people=page.locator('#people-directory > li');
  const shelf=page.locator('#science-free-books'), pics=shelf.locator('img');
  const links=shelf.locator('a'), visibleLinks=shelf.locator('li:not([hidden]) > a');
  const filter=page.locator('#people-book-only'), search=page.locator('#people-search');
  async function countPeople(n){
   assert.equal(await people.count(),n,'profile panel count');
   if(n)assert.equal(await count.innerText(),n+'人','visible profile count');
  }
  async function scienceShelf(n){
   assert.equal(await shelf.isVisible(),n>0,'shelf visibility');
   if(n)assert.equal(await visibleLinks.count(),n,'visible separate free book links');
   assert.equal(await links.count(),3,'three existing books in static shelf');
   assert.equal(await shelf.locator('.person-card,.person-thumb,[data-has-book]').count(),0,'no portrait simulation');
  }
  async function fit(){
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'viewport overflow');
   if(await shelf.isVisible()){
    assert.ok(await shelf.evaluate(el=>{
     const box=el.getBoundingClientRect();
     return [...el.querySelectorAll('li:not([hidden]) a')].every(a=>{
      const r=a.getBoundingClientRect();
      return r.height>=44&&r.left>=box.left&&r.right<=box.right&&a.scrollWidth<=a.clientWidth;
     });
    }),'book links fit and remain comfortable tap targets');
    for(const p of await pics.all()){
     if(await p.isVisible()){
      await p.scrollIntoViewIfNeeded();
      await p.evaluate(img=>img.decode());
      assert.ok(await p.evaluate(img=>img.complete&&img.naturalWidth>0),'book cover loaded');
     }
    }
   }
  }
  assert.equal((await page.goto(origin+'/people.html')).status(),200);
  const deny=page.locator('.nz-consent-banner [data-nz-choice="deny"]');
  if(await deny.isVisible())await deny.click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('nazejinrui.analytics.v1')),'deny');
  assert.equal(await page.evaluate(()=>localStorage.getItem('nazejinrui.cloudflare-analytics.disabled.v1')),'1');
  await countPeople(123);await scienceShelf(0);await fit();
  assert.match(await cat.locator('option[value="science"]').innerText(),/27人/);
  assert.equal(await filter.getAttribute('aria-pressed'),'false');

  await cat.selectOption('science');
  await countPeople(27);await scienceShelf(3);await fit();
  assert.equal(new URL(page.url()).searchParams.get('category'),'science');
  assert.deepEqual(await links.evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href'))),ids.map(id=>'/book-'+id+'.html'));
  if(process.env.NZ_QA_SCREENSHOT_DIR){
   // Preserve the heading, filter, separate shelf and actual profile count.
   await shelf.evaluate(el=>window.scrollTo(0,Math.max(0,el.getBoundingClientRect().top+window.scrollY-300)));
   await page.screenshot({path:resolve(process.env.NZ_QA_SCREENSHOT_DIR,'science-'+width+'.png')});
  }
  await filter.click();await countPeople(9);await scienceShelf(3);await fit();
  assert.equal(new URL(page.url()).searchParams.get('books'),'1');
  for(const id of ids){
   await shelf.locator('a[href="/book-'+id+'.html"]').click();
   await page.waitForURL(origin+'/book-'+id+'.html');
   assert.match(await page.locator('.ns-tag').innerText(),/^全編無料・全[89]ページ$/);
   assert.ok(await page.locator('#book-rail .ns-page').count()>=8);
   await page.goBack();await countPeople(9);await scienceShelf(3);
   assert.equal(await filter.getAttribute('aria-pressed'),'true');
   assert.equal(await cat.inputValue(),'science');
  }
  await filter.click();
  await search.fill('ファーブル');await countPeople(0);await scienceShelf(1);
  assert.equal(await visibleLinks.getAttribute('href'),'/book-fabre.html');
  await search.fill('ガリレオ');await countPeople(1);await scienceShelf(0);
  await page.locator('#people-clear').click();await countPeople(27);await scienceShelf(3);
  await page.locator('#people-order').selectOption('newest');await countPeople(27);
  const years=await people.evaluateAll(rows=>rows.map(row=>Number(row.dataset.year)));
  assert.deepEqual(years,[...years].sort((a,b)=>b-a));
  await cat.selectOption('math');assert.ok(await people.count()>0);await scienceShelf(0);await fit();
  await cat.selectOption('all');await countPeople(123);await scienceShelf(0);
  await filter.click();await countPeople(14);await scienceShelf(0);

  assert.equal((await page.goto(origin+'/people.html?category=science&books=1')).status(),200);
  await countPeople(9);await scienceShelf(3);
  await people.locator('a[href="person-galileo.html"]').click();
  await page.waitForURL(origin+'/person-galileo.html');
  await page.goBack();await countPeople(9);await scienceShelf(3);
  await cat.selectOption('all');await filter.click();await countPeople(123);await scienceShelf(0);
  assert.equal((await page.goto(origin+'/books.html')).status(),200);
  assert.equal(await page.locator('.books-card').count(),39);
  assert.deepEqual(errors,[],'no browser exceptions');
  console.log('PASS',width,'123 profiles / 27 science / 9 science book profiles / 14 overall book profiles / 39 catalogue; separate 3 free books, all links/back/search/order/categories; external requests blocked:',externalRequests);
  await ctx.close();
 }finally{await browser.close();}
}
