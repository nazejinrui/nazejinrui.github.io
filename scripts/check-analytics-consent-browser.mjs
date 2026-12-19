/* Run with $env:NZ_QA_PLAYWRIGHT pointing to a local playwright-core package. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, statSync } from 'node:fs';
import { resolve, sep } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NZ_QA_PLAYWRIGHT || 'playwright-core');
const origin = 'https://nazejinrui.github.io';
const root = process.cwd();
const gaKey = 'nazejinrui.analytics.v1';
const cfKey = 'nazejinrui.cloudflare-analytics.disabled.v1';
const cfScript = 'script[data-cf-beacon]';
const gaScript = 'script[src^="https://www.googletagmanager.com/gtag/js"]';
const banner = '.nz-consent-banner';
const types = {html:'text/html', css:'text/css', js:'application/javascript', mjs:'application/javascript',
  json:'application/json', svg:'image/svg+xml', png:'image/png', jpg:'image/jpeg', webp:'image/webp'};
const browser = await chromium.launch({headless: true, channel: 'chrome'});
const policyPath = '/privacy.html';
const reports = [];
async function run(label, setup, work) {
  const {width = 390, init, before} = setup;
  const context = await browser.newContext({viewport: {width, height: 740}, serviceWorkers: 'block'});
  const blocked = [];
  // The exact production origin is presented to the app, but every request is intercepted.
  // Public assets are fulfilled from the working tree. Real vendor scripts and events never leave this browser.
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) { blocked.push(url.hostname); return route.abort(); }
    let file = resolve(root, '.' + decodeURIComponent(url.pathname));
    if (file !== root && !file.startsWith(root + sep)) return route.abort();
    try {
      if (statSync(file).isDirectory()) file = resolve(file, 'index.html');
      return route.fulfill({body:readFileSync(file), contentType:types[file.split('.').at(-1)] || 'application/octet-stream'});
    } catch { return route.fulfill({status:404, body:'Not found'}); }
  });
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  const goto = (path = '/') => page.goto(origin + path, {waitUntil:'load'});
  if (before) await before(page);
  try {
    await work({context,page,goto,blocked});
    reports.push(label);
  } finally { await context.close(); }
}

try {
  for (const width of [320, 390, 1280]) await run('initial/reject keyboard on map @ ' + width, {width}, async ({page,goto,blocked}) => {
    await goto('/?view=map');
    assert.equal(await page.locator(banner).count(), 1);
    assert.equal(await page.locator(gaScript).count(), 0);
    assert.equal(await page.locator(cfScript).count(), 1);
    const bounds = await page.locator(banner).boundingBox();
    assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width);
    assert.ok(bounds.height < 255);
    const a = page.locator(banner + ' [data-nz-choice=grant]');
    const d = page.locator(banner + ' [data-nz-choice=deny]');
    assert.deepEqual(await a.evaluate(e => [getComputedStyle(e).color,getComputedStyle(e).backgroundColor]), await d.evaluate(e => [getComputedStyle(e).color,getComputedStyle(e).backgroundColor]));
    await a.focus();
    await page.keyboard.press('Tab');
    assert.equal(await d.evaluate(e => e === document.activeElement), true);
    await page.keyboard.press('Enter');
    assert.equal(await page.locator(banner).count(), 0);
    assert.equal(await page.evaluate(k => localStorage.getItem(k), gaKey), 'deny');
    assert.equal(await page.evaluate(k => localStorage.getItem(k), cfKey), '1');
    assert.ok(await page.locator('#map-help-open').isEnabled());
    await page.locator('#map-help-open').click();
    assert.equal(await page.locator('#map-help').evaluate(e => e.open), true);
    await page.reload();
    assert.equal(await page.locator(banner).count(), 0);
    assert.equal(await page.locator(gaScript).count(), 0);
    assert.equal(await page.locator(cfScript).count(), 0);
    assert.ok(blocked.includes('static.cloudflareinsights.com'));
    assert.ok(!blocked.includes('www.googletagmanager.com'));
  });

  await run('direct story, linked policy grant, GA/CF withdrawal, other open tab, history navigation', {}, async ({context,page,goto,blocked}) => {
    await goto('/stories/story-98/');
    assert.equal(await page.locator(banner).count(), 1);
    assert.equal(await page.locator(gaScript).count(), 0);
    await page.locator(banner + ' a[href="/privacy.html#analytics"]').click();
    assert.equal(new URL(page.url()).pathname, policyPath);
    assert.equal(await page.locator(banner + ',' + gaScript + ',' + cfScript).count(), 0);
    await page.locator('[data-nz-analytics-policy] [data-nz-choice=grant]').click();
    assert.match(await page.locator('[data-nz-policy-status]').textContent(), /Google アナリティクス：許可/);
    assert.equal(await page.locator(gaScript+','+cfScript).count(), 0);
    const measured = await context.newPage();
    await measured.goto(origin + '/people.html');
    assert.equal(await measured.locator(gaScript).count(), 1);
    assert.equal(await measured.locator(cfScript).count(), 1);
    assert.equal(await measured.locator(banner).count(), 0);
    const other = await context.newPage();
    await other.goto(origin + '/people.html');
    await other.locator('footer a[href="/privacy.html"]').click();
    await other.locator('[data-nz-analytics-policy] [data-nz-choice=deny]').click();
    assert.match(await other.locator('[data-nz-policy-status]').textContent(), /Google アナリティクス：無効。Cloudflare Web Analytics：無効/);
    await measured.waitForFunction(g => !document.querySelector(g) && window.nzAnalytics, gaScript);
    assert.equal(await measured.locator(cfScript).count(), 0);
    await other.goBack();
    assert.equal(await other.locator(gaScript+','+cfScript).count(), 0);
    assert.ok(blocked.includes('www.googletagmanager.com'));
  });

  await run('legacy GA grant plus standalone CF opt-out', {before: async page => {
    await page.goto(origin + policyPath);
    await page.evaluate(([ga,cf]) => { localStorage.setItem(ga,'grant'); localStorage.setItem(cf,'1'); }, [gaKey,cfKey]);
  }}, async ({page,goto}) => {
    await goto('/people.html');
    assert.equal(await page.locator(banner+','+cfScript).count(), 0);
    assert.equal(await page.locator(gaScript).count(), 1);
    await goto(policyPath);
    assert.match(await page.locator('[data-nz-policy-status]').textContent(), /Google アナリティクス：許可。Cloudflare Web Analytics：無効/);
  });

  await run('same-origin policy referrer retains CF allowlist', {}, async ({page,goto}) => {
    await goto(policyPath);
    await page.locator('[data-nz-analytics-policy] [data-nz-choice=grant]').click();
    await page.locator('nav.site-nav a[href="/"]').click();
    assert.equal(await page.locator(gaScript).count(), 1);
    assert.equal(await page.locator(cfScript).count(), 0);
  });

  await run('GPC suppresses prompt and vendor scripts', {init: () => {
    Object.defineProperty(navigator,'globalPrivacyControl',{get:()=>true});
  }}, async ({page,goto}) => {
    await goto('/');
    assert.equal(await page.locator(banner+','+gaScript+','+cfScript).count(), 0);
    await goto(policyPath);
    assert.ok(await page.locator('[data-nz-analytics-policy] [data-nz-choice=grant]').isDisabled());
  });

  await run('DNT suppresses only CF, as before', {init: () => {
    Object.defineProperty(navigator,'doNotTrack',{get:()=> '1'});
  }}, async ({page,goto}) => {
    await goto('/');
    assert.equal(await page.locator(banner).count(), 1);
    assert.equal(await page.locator(cfScript).count(), 0);
    await page.locator(banner + ' [data-nz-choice=grant]').click();
    assert.equal(await page.locator(gaScript).count(), 1);
  });

  await run('blocked storage: both off and no misleading grant', {init: () => {
    Object.defineProperty(window,'localStorage',{get:()=>{throw Error('blocked');}});
  }}, async ({page,goto}) => {
    await goto('/');
    assert.equal(await page.locator(banner+','+gaScript+','+cfScript).count(), 0);
    await goto(policyPath);
    assert.match(await page.locator('[data-nz-policy-status]').textContent(), /保存できません/);
    assert.ok(await page.locator('[data-nz-analytics-policy] [data-nz-choice=grant]').isDisabled());
  });
  for (const line of reports) console.log('PASS', line);
} finally { await browser.close(); }
