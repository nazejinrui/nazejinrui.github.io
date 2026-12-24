import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, statSync } from 'node:fs';
import { resolve, sep } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NZ_QA_PLAYWRIGHT || 'playwright-core');
const live = process.argv.includes('--live');
const origin = 'https://nazejinrui.github.io';
const root = process.cwd();
const types = {html:'text/html', css:'text/css', js:'application/javascript', mjs:'application/javascript',
  json:'application/json', svg:'image/svg+xml', png:'image/png', jpg:'image/jpeg', webp:'image/webp'};
const browser = await chromium.launch({headless: true, channel: 'chrome'});
try {
  for (const width of [320,390,1280]) {
    const context = await browser.newContext({viewport:{width,height:760},serviceWorkers:'block',hasTouch:width<481});
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      if (live) return route.continue({headers:{...route.request().headers(),'cache-control':'no-cache'}});
      let file = resolve(root,'.'+decodeURIComponent(url.pathname));
      if (file !== root && !file.startsWith(root+sep)) return route.abort();
      try {
        if (statSync(file).isDirectory()) file = resolve(file,'index.html');
        return route.fulfill({body:readFileSync(file),contentType:types[file.split('.').at(-1)] || 'application/octet-stream'});
      } catch { return route.fulfill({status:404,body:'Not found'}); }
    });
    const page = await context.newPage();
    for (const path of ['/', '/?view=map', '/stories/story-98/', '/people.html', '/nande.html', '/element-dojo.html']) {
      const response = await page.goto(origin+path);
      assert.equal(response.status(),200);
      const nav = page.locator('nav.site-nav');
      assert.equal(await nav.count(),1);
      const link = nav.getByRole('link',{name:'\u3053\u3069\u3082\u306e\u306a\u305c',exact:true});
      assert.equal(await link.getAttribute('href'),'/nande.html');
      assert.equal(await link.getAttribute('aria-current'), path==='/nande.html'?'page':null);
      assert.equal(await nav.locator(':scope > a').count(),7);
      const element = nav.getByRole('link',{name:'元素の暗記道場',exact:true});
      assert.equal(await element.getAttribute('href'),'/element-dojo.html');
      assert.equal(await element.getAttribute('aria-current'),path==='/element-dojo.html'?'page':null);
      const bought = nav.getByRole('link',{name:'購入した絵本',exact:true});
      assert.equal(await bought.count(),1);
      assert.equal(await bought.getAttribute('href'),'https://nazejinrui-newton-live.itzukan-official.workers.dev/book');
      const fits=await nav.evaluate(el => {
        const box=el.getBoundingClientRect();
        return [...el.querySelectorAll('a')].every(a=> {
          const r=a.getBoundingClientRect();
          return r.width > 0 && r.height>=44 && r.left>=box.left && r.right<=box.right;
        }) && el.scrollWidth===el.clientWidth;
      });
      assert.ok(fits, path+' @ '+width+'px: header links must fit');
      if (path!=='/nande.html') {
        if(width===320) await link.tap();
        else if (width===390) {
          await nav.locator('a[href="/?view=map"]').focus();
          await page.keyboard.press('Tab');
          assert.ok(await link.evaluate(e=>e===document.activeElement));
          await page.keyboard.press('Enter');
        } else await link.click();
        await page.waitForURL(origin+'/nande.html');
        assert.match(await page.title(),/\u3053\u3069\u3082\u306e\u306a\u3093\u3067/);
      }
      if (path==='/?view=map') {
        await page.goto(origin+path);
        await page.locator('#map-help-open').click();
        assert.ok(await page.locator('#map-help').evaluate(e=>e.open));
      }
      console.log('PASS',width,path);
    }
    await context.close();
  }
} finally { await browser.close(); }

