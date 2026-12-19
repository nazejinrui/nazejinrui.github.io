/* Same-origin consent UI; independent of both analytics loaders. */
(() => {
  'use strict';
  const key = 'nazejinrui.analytics.v1';
  const cfOptOut = 'nazejinrui.cloudflare-analytics.disabled.v1';
  const policy = document.querySelector('[data-nz-analytics-policy]');
  const policyPage = location.pathname === '/privacy.html';
  const gpc = () => navigator.globalPrivacyControl === true;
  const dnt = () => [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack]
    .some(value => value === '1' || value === 'yes');
  let failedToSave = false;
  let banner, previousFocus;

  function read() {
    try {
      return {choice: localStorage.getItem(key), cfDenied: localStorage.getItem(cfOptOut) === '1'};
    } catch {
      return null;
    }
  }

  function hideBanner() {
    if (!banner) return;
    const focusWasInside = banner.contains(document.activeElement);
    banner.remove();
    banner = undefined;
    if (!focusWasInside) return;
    if (previousFocus?.isConnected && previousFocus !== document.body) {
      previousFocus.focus({preventScroll: true});
    } else {
      const main = document.querySelector('main');
      if (main && !main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
      main?.focus({preventScroll: true});
    }
  }

  function render() {
    const current = read();
    if (policy) {
      const status = policy.querySelector('[data-nz-policy-status]');
      if (failedToSave || !current) {
        status.textContent = 'ブラウザーに設定を保存できませんでした。ブラウザーの保存設定をご確認ください。';
      } else {
        const ga = gpc() || current.choice !== 'grant' ? '無効' : '許可';
        const cf = gpc() || dnt() || current.choice === 'deny' || current.cfDenied
          ? '無効' : '有効（対象ページのみ）';
        status.textContent = 'Google アナリティクス：' + ga + '。Cloudflare Web Analytics：' + cf + '。';
      }
      policy.querySelector('[data-nz-choice="grant"]').disabled = !current || gpc();
      policy.querySelector('[data-nz-choice="deny"]').disabled = !current;
    }
    if (banner && (!current || current.choice === 'grant' || current.choice === 'deny' || current.cfDenied || gpc())) {
      if (!failedToSave) hideBanner();
    }
  }

  function choose(choice) {
    if (choice !== 'grant' && choice !== 'deny') return;
    const allow = choice === 'grant';
    if (allow && gpc()) return;
    try {
      // The existing site choice and the existing CF-only opt-out retain their meaning.
      localStorage.setItem(key, choice);
      if (allow) localStorage.removeItem(cfOptOut);
      else localStorage.setItem(cfOptOut, '1');
      failedToSave = false;
    } catch {
      failedToSave = true;
      if (banner) banner.querySelector('[data-nz-banner-status]').hidden = false;
      if (!allow) window.nzAnalytics?.consent(false);
      render();
      return;
    }
    window.nzAnalytics?.consent(allow);
    render();
  }

  function wire(container) {
    container?.querySelectorAll('button[data-nz-choice]').forEach(button => {
      button.addEventListener('click', () => choose(button.dataset.nzChoice));
    });
  }

  // Don't prompt again for a stored decision, including the older CF-only opt-out.
  const current = read();
  if (!policyPage && current && !['grant', 'deny'].includes(current.choice) && !current.cfDenied && !gpc()) {
    previousFocus = document.activeElement;
    banner = document.createElement('section');
    banner.className = 'nz-consent-banner';
    banner.setAttribute('aria-labelledby', 'nz-consent-title');
    banner.innerHTML = `
      <div class="nz-consent-copy">
        <h2 id="nz-consent-title">アクセス解析について</h2>
        <p>Google アナリティクスは、許可した場合のみ使います。Cookie を使わない集計は、選択前にも行います。</p>
        <a href="/privacy.html#analytics">プライバシーポリシー</a>
        <p data-nz-banner-status role="status" hidden>設定を保存できませんでした。ブラウザーの保存設定をご確認ください。</p>
      </div>
      <div class="nz-consent-actions">
        <button type="button" data-nz-choice="grant">許可する</button>
        <button type="button" data-nz-choice="deny">許可しない</button>
      </div>`;
    document.body.appendChild(banner);
    wire(banner);
  }
  wire(policy);
  addEventListener('storage', event => {
    if (event.key !== null && event.key !== key && event.key !== cfOptOut) return;
    failedToSave = false;
    render();
  });
  // A page restored from bfcache must not keep the old GA preference.
  addEventListener('pageshow', event => {
    if (!event.persisted) return;
    const next = read();
    const allowsGa = !gpc() && next?.choice === 'grant';
    if (!allowsGa && document.querySelector('script[src^="https://www.googletagmanager.com/gtag/js"]')) {
      window.nzAnalytics?.consent(false);
      location.reload();
      return;
    }
    window.nzAnalytics?.consent(allowsGa);
    render();
  });
  render();
})();
