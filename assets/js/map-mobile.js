/* Compact mobile map presentation. All changes go through the existing
   controls so the map's URL, history, search and analytics remain canonical. */
(() => {
  'use strict';
  const root = document.documentElement;
  const nav = document.querySelector('.site-nav');
  const menu = nav?.querySelector('.site-nav-menu');
  if (menu) {
    document.addEventListener('click', e => {
      if (menu.open && !menu.contains(e.target)) menu.open = false;
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.open) {
        menu.open = false; menu.querySelector('summary')?.focus();
      }
    });
  }
  if (!root.classList.contains('map-only')) return;
  const $ = id => document.getElementById(id);
  const frame = document.querySelector('.map-frame');
  const search = frame?.querySelector('.search-toolbar');
  const details = frame?.querySelector('.filters06');
  const viewport = $('viewport'), zoom = frame?.querySelector('.zoom-controls');
  const header = document.querySelector('.site-nav');
  const category = $('categories'), density = $('story-density'), japan = $('japan-only');
  const timeline = [...document.querySelectorAll('[data-timeline]')];
  if (!frame || !search || !details || !viewport || !zoom || !header || !category || !density || !japan ||
      !('ResizeObserver' in window) || typeof window.HTMLDialogElement?.prototype?.showModal !== 'function') return;
  const mq = matchMedia('(max-width:740px)');
  const ce = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  // Reuse the same search input, nodes, zoom buttons and filter panel (no
  // doubled IDs or a second set of application state).
  const controls = ce('div','map-compact-controls');
  search.before(controls); controls.append(search);
  const launch = ce('button','map-compact-filter','絞り込み');
  launch.type = 'button'; launch.disabled = true;
  launch.setAttribute('aria-haspopup','dialog'); launch.setAttribute('aria-controls','map-compact-dialog');
  const filterIcon = document.createElementNS('http://www.w3.org/2000/svg','svg');
  filterIcon.setAttribute('viewBox','0 0 24 24');filterIcon.setAttribute('aria-hidden','true');
  filterIcon.innerHTML='<path d="M5 6h14M5 12h14M5 18h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="6" r="2" fill="white" stroke="currentColor" stroke-width="1.6"/><circle cx="15" cy="12" r="2" fill="white" stroke="currentColor" stroke-width="1.6"/><circle cx="9" cy="18" r="2" fill="white" stroke="currentColor" stroke-width="1.6"/>';
  launch.prepend(filterIcon); search.append(launch);
  const quick = ce('div','map-quick-filters');
  quick.setAttribute('role','group');quick.setAttribute('aria-label','地図の絞り込み');
  const makeSelect = (name,options=[]) => {
    const s = ce('select','map-quick-select');
    s.setAttribute('aria-label', name);s.disabled = true;
    for (const [value,label] of options) s.add(new Option(label,value));
    quick.append(s);return s;
  };
  const qCategory = makeSelect('カテゴリ',[['all','全カテゴリ']]);
  const qDensity = makeSelect('地図に出す話',[['major','主要だけ'],['detail','細かい話'],['all','すべて']]);
  const qTimeline = makeSelect('年表の区切り',[['standard','標準'],['detailed','細かい区分'],['japan','日本史']]);
  const qRegion = makeSelect('地域',[['all','全地域'],['japan','日本のみ']]);
  const quickStatus = ce('p','map-quick-status');quickStatus.setAttribute('aria-live','polite');
  controls.append(quick,quickStatus);

  const modal = ce('dialog','map-compact-dialog');
  modal.id = 'map-compact-dialog';modal.setAttribute('aria-labelledby','map-compact-title');
  const heading = ce('header','map-compact-dialog-head');
  const title = ce('h2','', '絞り込み');title.id='map-compact-title';
  const close = ce('button','map-compact-close','閉じる');close.type='button';
  const hint = ce('p','map-compact-hint','条件を変えると地図にすぐ反映されます。');
  heading.append(title,close);
  const filterBody = ce('div','map-compact-dialog-body');
  const bottom = ce('footer','map-compact-dialog-foot');
  const done = ce('button','map-compact-done','地図を見る');done.type='button';
  bottom.append(done); modal.append(heading,hint,filterBody,bottom);frame.append(modal);
  const filterParts = [...details.children].filter(n => n.tagName !== 'SUMMARY');
  launch.onclick = () => { if (!modal.open) modal.showModal(); };
  close.onclick = done.onclick = () => modal.close();
  modal.addEventListener('close',() => { if (mq.matches) launch.focus({preventScroll:true}); });

  // Put the actual two zoom buttons above the viewport, with accessible
  // reset/help shortcuts below the map in the compact view.
  const stage = ce('div','map-compact-stage');
  viewport.before(stage);stage.append(viewport);
  const originalZoomPosition = document.createComment('zoom-controls original position');
  zoom.before(originalZoomPosition);
  const actions = ce('div','map-compact-actions');
  const reset = ce('button','map-compact-reset','全体表示');reset.type='button';reset.disabled=true;
  const help = ce('button','map-compact-help','？ 使い方');help.type='button';
  actions.append(reset,help);frame.querySelector('.legend').after(actions);
  reset.onclick = () => $('reset').click();
  help.onclick = () => $('map-help-open').click();
  $('map-help').addEventListener('close',()=>{if(mq.matches)help.focus({preventScroll:true})});

  const active = set => set.find(n => n.getAttribute('aria-pressed')==='true');
  let categorySignature = '';
  const sync = () => {
    const cats = [...category.querySelectorAll('[data-category]')];
    if (cats.length) {
      const options = cats.map(b => [b.dataset.category,b.dataset.category==='all'?'全カテゴリ':b.textContent.trim()]);
      const signature = JSON.stringify(options);
      if (categorySignature !== signature) {
        categorySignature = signature;
        qCategory.replaceChildren(...options.map(([v,t])=>new Option(t,v)));
      }
      qCategory.value = active(cats)?.dataset.category || 'all';
    }
    qDensity.value = density.value;
    qTimeline.value = active(timeline)?.dataset.timeline || 'standard';
    qRegion.value = japan.getAttribute('aria-checked')==='true'?'japan':'all';
    const enabled = cats.length>0 && !density.disabled;
    [qCategory,qDensity,qTimeline,qRegion,launch,reset].forEach(n=>n.disabled=!enabled);
    for(const s of [qCategory,qDensity,qTimeline,qRegion]){
      s.title=s.selectedOptions[0]?.textContent??'';
      s.dataset.active = String(s.value!==({'カテゴリ':'all','地図に出す話':'major','年表の区切り':'standard','地域':'all'}[s.getAttribute('aria-label')]));
    }
    const count=$('density-count').textContent;
    const searching=Boolean($('story-search').value.trim());
    const note=searching?'検索結果：'+count:count?count+'を表示中':'';
    if(quickStatus.textContent!==note)quickStatus.textContent=note;
  };
  qCategory.onchange=()=>{
    const value=qCategory.value;
    [...category.querySelectorAll('[data-category]')].find(b=>b.dataset.category===value)?.click();
    sync();qCategory.focus({preventScroll:true});
  };
  qDensity.onchange=()=>{density.value=qDensity.value;density.dispatchEvent(new Event('change',{bubbles:true}));sync()};
  qTimeline.onchange=()=>{timeline.find(b=>b.dataset.timeline===qTimeline.value)?.click();sync()};
  qRegion.onchange=()=>{if((japan.getAttribute('aria-checked')==='true')!==(qRegion.value==='japan'))japan.click();sync()};

  const mo=new MutationObserver(sync);
  for(const e of [category,density,japan,$('density-count'),...timeline])
    mo.observe(e,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','aria-checked','disabled']});
  window.addEventListener('history-map-ready',sync);
  const originalPlaceholder = $('story-search').getAttribute('placeholder');
  const eraOverview = $('era-overview');
  const sizes = new ResizeObserver(()=>{
    if(!mq.matches)return;
    root.style.setProperty('--compact-nav-h',Math.ceil(header.getBoundingClientRect().height)+'px');
    root.style.setProperty('--compact-controls-h',Math.ceil(controls.getBoundingClientRect().height)+'px');
    root.style.setProperty('--compact-era-h',Math.ceil(eraOverview.getBoundingClientRect().height)+(eraOverview.hidden?0:6)+'px');
  });
  sizes.observe(header);sizes.observe(controls);sizes.observe(eraOverview);
  function responsive(){
    if(mq.matches){
      root.classList.add('map-compact');
      $('story-search').placeholder='人物・出来事を探す';
      filterBody.append(...filterParts);
      stage.append(zoom);
    }else{
      if(modal.open)modal.close();
      details.append(...filterParts);
      originalZoomPosition.after(zoom);
      root.classList.remove('map-compact');
      $('story-search').placeholder=originalPlaceholder;
    }
    sync();
  }
  mq.addEventListener('change',responsive);responsive();
})();
