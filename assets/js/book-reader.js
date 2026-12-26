(() => {
  const book = document.querySelector('.book');
  const rail = document.querySelector('.book-rail');
  const ui = document.querySelector('.book-reader-ui');
  if (!book || !rail || !ui || !('ResizeObserver' in window)) return;
  const slides = [...rail.children];
  const prev = document.getElementById('reader-prev');
  const next = document.getElementById('reader-next');
  const status = document.getElementById('reader-status');
  // A numbered PDF-style cover is page 1; unnumbered HTML covers remain separate.
  const countCover = rail.dataset.countCover === 'true';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, timer, pending = null;
  // Read events use physical snap position, not render()'s optimistic index.
  let readingFrom = null, readingTarget = null, swipe = false;
  const beginSwipe = e => {
    if (!e.isTrusted) return;
    if (!swipe) readingFrom = index;
    readingTarget = null;
    swipe = true;
  };
  const reportSettled = i => {
    if (readingFrom === null || (!swipe && readingTarget !== i)) return;
    if (!rail.clientWidth || Math.abs(rail.scrollLeft - i * rail.clientWidth) > 2) return;
    const from = readingFrom;
    readingFrom = readingTarget = null;
    swipe = false;
    const box = rail.getBoundingClientRect();
    if (from === i || document.visibilityState !== 'visible' || box.bottom <= 0 || box.top >= innerHeight) return;
    window.nzAnalytics?.settled(from, i, slides.length - 2);
  };

  const find = () => {
    const id = location.hash.slice(1);
    return Math.max(0, slides.findIndex(s => s.id === id ||
      (id && [...s.querySelectorAll('[id]')].some(node => node.id === id))));
  };
  const size = () => {
    // Allow the note to grow when its source disclosure is opened.
    rail.style.height = Math.ceil(slides[index].getBoundingClientRect().height) + 'px';
  };
  function render(i, updateHash) {
    index = i;
    slides.forEach((s, k) => {
      s.inert = k !== i;
      if (k !== i) s.setAttribute('aria-hidden','true');
      else s.removeAttribute('aria-hidden');
    });
    prev.disabled = i === 0;
    next.disabled = i === slides.length - 1;
    next.textContent = i === 0 ? '読む →' : 'つぎ →';
    status.textContent = i === slides.length - 1 ? (rail.dataset.lastLabel || 'おわりに') : countCover ? (i + 1) + ' / ' + (slides.length - 1) : i === 0 ? '表紙' : i + ' / ' + (slides.length - 2);
    size();
    const hash = '#' + slides[i].id;
    if (updateHash && location.hash !== hash) history.replaceState(history.state, '', hash);
  }
  function go(i, smooth = true, updateHash = true, intentional = false) {
    if (i < 0 || i >= slides.length) return;
    const focused = document.activeElement;
    if (slides[index].contains(focused)) rail.focus({preventScroll:true});
    readingFrom = intentional && !document.hidden ? index : null;
    readingTarget = intentional ? i : null;
    swipe = false;
    pending = smooth && !motion.matches ? i : null;
    render(i, updateHash);
    rail.scrollTo({left: i * rail.clientWidth, behavior: pending === null ? 'auto' : 'smooth'});
    if (pending === null && intentional) requestAnimationFrame(() => reportSettled(i));
    if ((focused === prev && prev.disabled) || (focused === next && next.disabled)) {
      (prev.disabled ? next : prev).focus({preventScroll:true});
    }
  }
  book.classList.add('is-reader');
  ui.hidden = false;
  go(find(), false, false);
  const observer = new ResizeObserver(entries => {
    if (entries.some(entry => entry.target === slides[index])) size();
  });
  slides.forEach(slide => observer.observe(slide));
  prev.addEventListener('click', e => go(index - 1, true, true, e.isTrusted));
  next.addEventListener('click', e => go(index + 1, true, true, e.isTrusted));
  rail.addEventListener('touchstart', e => { pending = null; beginSwipe(e); }, {passive:true});
  rail.addEventListener('wheel', e => { pending = null; beginSwipe(e); }, {passive:true});
  rail.addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!rail.clientWidth) return;
      const target = Math.max(0, Math.min(slides.length - 1, Math.round(rail.scrollLeft / rail.clientWidth)));
      if (pending !== null && target !== pending) return;
      pending = null;
      reportSettled(target);
      if (target !== index) {
        if (slides[index].contains(document.activeElement)) rail.focus({preventScroll:true});
        render(target, true);
      }
    }, 105);
  }, {passive:true});
  addEventListener('resize', () => go(index, false, false), {passive:true});
  addEventListener('hashchange', () => go(find(), false, false));
  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
        e.target.closest?.('input,textarea,select,[contenteditable]') ||
        (e.target !== document.body && !rail.contains(e.target) && !ui.contains(e.target))) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      go(index + (e.key === 'ArrowRight' ? 1 : -1), true, true, e.isTrusted);
    }
  });
  book.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const i = slides.findIndex(slide => '#' + slide.id === a.getAttribute('href'));
    if (i < 0) return;
    e.preventDefault();
    go(i, true, true, e.isTrusted);
  });
})();
