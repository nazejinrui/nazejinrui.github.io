/* Public, cookie-free Cloudflare Web Analytics; independent of opt-in GA4. */
(() => {
  'use strict';
  const origin = 'https://nazejinrui.github.io';
  const beacon = 'https://static.cloudflareinsights.com/beacon.min.js';
  const ga4Choice = 'nazejinrui.analytics.v1';
  const optOut = 'nazejinrui.cloudflare-analytics.disabled.v1';

  function privacySignal() {
    return navigator.globalPrivacyControl === true
      || [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack]
        .some(value => value === '1' || value === 'yes');
  }

  function publicRoute(url) {
    if (url.origin !== origin || url.username || url.password) return false;
    if (!['/', '/index.html', '/nande.html', '/people.html'].includes(url.pathname)
        && !/^\/person-[a-z0-9-]+\.html$/.test(url.pathname)
        && !/^\/stories\/(?:[a-z0-9-]+\/)?(?:index\.html)?$/.test(url.pathname)) return false;

    // Only public navigation and campaign keys. Never start from a token, e-mail,
    // settings, payment, preview or another unrecognized URL.
    for (const [key, value] of url.searchParams) {
      if (key === 'view' && value === 'map' && ['/', '/index.html'].includes(url.pathname)) continue;
      if (/^utm_(?:source|medium|campaign|content|term|id)$/.test(key) && /^[a-zA-Z0-9._-]{1,64}$/.test(value)) continue;
      return false;
    }
    return !url.hash;
  }

  function publicReferrer() {
    if (!document.referrer) return true;
    try {
      const url = new URL(document.referrer);
      if (url.origin === origin) return publicRoute(url);
      // Do not collect a full external referrer path, credentials or parameters.
      return url.protocol === 'https:' && url.pathname === '/' && !url.search && !url.hash
        && !url.username && !url.password;
    } catch {
      return false;
    }
  }

  const current = new URL(location.href);
  function publicNavigationEntry() {
    const original = performance.getEntriesByType?.('navigation')?.[0]?.name;
    try { return !original || publicRoute(new URL(original)); }
    catch { return false; }
  }
  if (current.origin !== origin) return;

  // Persist an explicit rejection even if the GA4 script is unavailable.
  const panel = document.querySelector('[data-ga4-settings]');
  panel?.querySelector('[data-ga4-reject]')?.addEventListener('click', () => {
    try { localStorage.setItem(optOut, '1'); } catch {}
  }, true);
  panel?.querySelector('[data-ga4-allow]')?.addEventListener('click', () => {
    try { localStorage.removeItem(optOut); } catch {}
  }, true);

  if (privacySignal() || !publicRoute(current) || !publicNavigationEntry() || !publicReferrer()) return;
  try {
    if (localStorage.getItem(ga4Choice) === 'deny' || localStorage.getItem(optOut) === '1') return;
  } catch {
    return;
  }

  if (document.querySelector('script[data-cf-beacon]')) return;
  const script = document.createElement('script');
  script.type = 'module';
  script.src = beacon;
  script.referrerPolicy = 'no-referrer';
  // Only count document loads, not filter changes or history-map interactions.
  script.setAttribute('data-cf-beacon', JSON.stringify({ token: '6b45d199283d4470a9cc9fe4daa007ab', spa: false }));
  document.head.appendChild(script);
})();
