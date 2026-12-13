/* なぜ人類 GA4 pilot: never set an ID until the property and consent UI are approved. */
(() => {
  'use strict';
  const origin = 'https://nazejinrui.github.io';
  const pages = {'/':'map','/index.html':'map','/people.html':'people','/book-galois.html':'galois','/book-pythagoras.html':'pythagoras'};
  const page = pages[location.pathname];
  const id = document.currentScript?.dataset.measurementId || '';
  if (location.origin !== origin || !page || !/^G-[A-Z0-9]+$/.test(id) || window.nzAnalytics || navigator.globalPrivacyControl === true || window.gtag || window.dataLayer) return;
  const book = ['galois','pythagoras'].includes(page);
  const canonical = origin + (page === 'map' ? '/' : location.pathname);
  let active = false, loaded = false, viewed = false, stage = 0, finished = false;
  let purchased = false, started = false;
  const layer = window.dataLayer = window.dataLayer || [];
  function gtag() { layer.push(arguments); }
  function emit(name, params={}) {
    if (!active) return;
    gtag('event', name, {...params, send_to:id, page_location:canonical, page_referrer:''});
  }
  function consent(choice) {
    if (choice !== true) {
      // No Google interaction on first-load denial. Stop new GA events after withdrawal.
      active = false;
      stage = 0;
      window['ga-disable-' + id] = true;
      // Basic Consent Mode: do not send a denial ping.
      return;
    }
    if (active) return;
    window['ga-disable-' + id] = false;
    active = true;
    if (!loaded) {
      loaded = true;
      gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      gtag('consent','update',{analytics_storage:'granted'});
      gtag('js',new Date());
      gtag('config',id,{send_page_view:false,page_location:canonical,page_referrer:'',
        allow_google_signals:false,allow_ad_personalization_signals:false});
      const script = document.createElement('script');
      script.async = true;
      script.referrerPolicy = 'no-referrer';
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      document.head.appendChild(script);
    } else {
      gtag('consent','update',{analytics_storage:'granted'});
    }
    if (!viewed) {
      viewed = true;
      emit('page_view');
    }
  }
  function settled(from, to, last) {
    if (!active || !book || finished || last !== 8 || !Number.isInteger(to) || to < 1 || to > last) return;
    if (from === 0 && to === 1) {
      if (!started) {
        started = true;
        emit('book_trial_start',{book_id:page});
      }
      stage = 1;
      return;
    }
    if (stage && from === to - 1 && to === stage + 1) stage = to;
    if (stage === last) {
      finished = true;
      emit('book_trial_complete',{book_id:page});
    }
  }
  // Purchase measurement remains off without an audited exact destination.
  const purchaseUrl = ''; // Set to an approved static HTTPS product URL only after the actual CTA exists.
  if (purchaseUrl && book) document.addEventListener('click', e => {
    if (!active || purchased || !e.isTrusted || e.defaultPrevented || e.button !== 0) return;
    const anchor = e.target.closest?.('a[data-nz-purchase]');
    if (!anchor || anchor.href !== purchaseUrl) return;
    const target = new URL(anchor.href);
    if (target.protocol !== 'https:' || target.origin === origin) return;
    purchased = true;
    emit('book_purchase_link_click',{book_id:page});
  });
  window.nzAnalytics = Object.freeze({consent, settled});
  const key = 'nazejinrui.analytics.v1';
  const panel = document.querySelector('[data-ga4-settings]');
  if (panel) {
    const status = panel.querySelector('[data-ga4-status]');
    const render = () => { status.textContent = active ? 'アクセス解析：許可しています' : 'アクセス解析：無効です'; };
    function change(next) {
      let saved = false;
      try { localStorage.setItem(key, next ? 'grant' : 'deny'); saved = true; } catch {}
      consent(next);
      render();
      if (!next && loaded && saved) location.reload();
    }
    panel.querySelector('[data-ga4-allow]').addEventListener('click', () => change(true));
    panel.querySelector('[data-ga4-reject]').addEventListener('click', () => change(false));
    try { if (localStorage.getItem(key) === 'grant') consent(true); } catch {}
    addEventListener('storage', e => {
      if (e.key !== key && e.key !== null) return;
      const next = e.key === key && e.newValue === 'grant';
      consent(next);
      render();
      if (!next && loaded) location.reload();
    });
    render();
  }

})();
