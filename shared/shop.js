/* The Final Touch Fragrance: shared demo shop. Catalog, bag, product sheet, checkout and intro.
   Scent names, notes, copy and prices are SAMPLES for the pitch. Nothing is sent or charged. */
(() => {
  const A = '../assets/';
  const NOTES = { bergamot:'Bergamot', pepper:'Black pepper', lavender:'Lavender', fig:'Fig', jasmine:'Jasmine', rose:'Rose', cedar:'Cedar', vanilla:'Vanilla', amber:'Amber', leather:'Leather', vetiver:'Vetiver', cardamom:'Cardamom', oud:'Oud', cherry:'Cherry', salt:'Sea salt', saffron:'Saffron' };
  const S = [
    ['goodbye','Slow Goodbye','both','Still talking at the door.',['cardamom'],['amber','oud'],['vanilla'],'#5a1f12','#f9dfb4'],
    ['razor','Straight Razor','him','Hot towel, clean collar, nowhere to be yet.',['bergamot','pepper'],['vetiver'],['leather'],'#dde2b2','#2c3512'],
    ['cherry','Sunday Cherry','her','Sweet, with its shoes off.',['cherry'],['rose'],['vanilla'],'#f1b5b1','#560a1b'],
    ['cold','Cold Open','him','First breath out the door in January.',['bergamot','salt'],['lavender'],['vetiver'],'#0f4a55','#daf1ef'],
    ['silk','Silk Hour','her','Skin, warmed by the window.',['bergamot'],['jasmine'],['amber','vanilla'],'#1b4637','#f6dfa2'],
    ['shirt','Borrowed Shirt','both','Yours now. Still smells like them.',['lavender'],['salt','cedar'],['vanilla'],'#d6d1ea','#2a2350'],
    ['round','Second Round','him','The drink you stayed for.',['pepper','saffron'],['oud'],['amber'],'#efb06e','#3a1405'],
    ['dance','Last Dance','her','The lights come up. You stay.',['saffron'],['rose','jasmine'],['vanilla'],'#571030','#fad3d5'],
    ['salt','Salt Line','both','Where the tide stopped.',['salt','bergamot'],['jasmine'],['cedar'],'#c4dee4','#0f3a48'],
    ['booth','Corner Booth','him','Worn leather and a low voice.',['cardamom'],['leather'],['cedar','amber'],'#dab591','#361607'],
    ['garden','Wet Garden','her','Ten minutes after the rain.',['bergamot'],['fig','jasmine'],['vetiver'],'#1f5639','#edf2ba'],
    ['keys','House Keys','both','The smell of getting home.',['cardamom'],['fig'],['cedar','leather'],'#38281e','#f1d6b0'],
  ].map(([id,name,who,line,top,heart,base,field,ink]) => ({ id,name,who,line,top,heart,base,field,ink, notes:[...top,...heart,...base], dark: parseInt(ink.slice(1,3),16) > 128 }));
  const SIZES = [['10','10 ml roll-on',18],['30','30 ml',38],['50','50 ml',58]];
  const WHO = { him:'For him', her:'For her', both:'For both' };
  const by = id => S.find(s => s.id === id);
  const img = (id, h = 760, dark = document.documentElement.dataset.ground === 'dark') => `${A}bottles/${dark ? 'n' : 'd'}-${id}-${h}.webp`;
  const note = n => `${A}notes/${n}.webp`;
  const money = n => '$' + n;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];

  /* ---------- bag ---------- */
  const KEY = 'tft-bag'; let bag = [];
  try { bag = (JSON.parse(localStorage.getItem(KEY)) || []).filter(l => by(l.id) && SIZES.some(s => s[0] === l.size)); } catch {}
  const price = size => SIZES.find(s => s[0] === size)[2];
  const count = () => bag.reduce((n, l) => n + l.qty, 0), total = () => bag.reduce((n, l) => n + l.qty * price(l.size), 0);
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch {}
    $$('[data-count]').forEach(e => { e.textContent = count(); });
    $$('[data-bag]').forEach(e => e.setAttribute('aria-label', `Bag, ${count()} item${count() === 1 ? '' : 's'}`));
    drawBag(); document.dispatchEvent(new CustomEvent('bag'));
  }
  function add(id, size = '30', qty = 1) {
    const l = bag.find(l => l.id === id && l.size === size); l ? l.qty += qty : bag.push({ id, size, qty });
    step = 'bag'; undo = null; save();
  }

  /* ---------- dialogs ---------- */
  const sheet = document.createElement('dialog'), side = document.createElement('dialog');
  sheet.className = 'tft-sheet'; side.className = 'tft-bag'; sheet.setAttribute('aria-label', 'Fragrance details'); side.setAttribute('aria-label', 'Your bag');
  document.body.append(sheet, side);
  // Once something is in the bag and the header has scrolled away, the bag follows along
  const pill = document.createElement('button'); pill.className = 'tft-btn tft-float'; pill.dataset.bag = ''; pill.hidden = true; pill.innerHTML = 'Bag<span data-count>0</span>';
  const head = $('[data-bag]'); let headSeen = true; const drawPill = () => { pill.hidden = headSeen || !count(); }; document.body.append(pill);
  if (head) new IntersectionObserver(e => { headSeen = e[0].isIntersecting; drawPill(); }).observe(head); document.addEventListener('bag', () => drawPill());
  let size = '30', step = 'bag', undo = null, method = 'ship';
  const X = '<button class="tft-x" data-close aria-label="Close"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg></button>';
  const sizes = (name, cur) => `<fieldset class="tft-sizes"><legend>Size</legend>${SIZES.map(([k,l,p]) => `<label><input type="radio" name="${name}" value="${k}" ${k === cur ? 'checked' : ''}><span><b>${l}</b><i>${money(p)}</i></span></label>`).join('')}</fieldset>`;

  function open(id) {
    const s = by(id); if (!s) return; size = '30';
    const like = S.filter(o => o.id !== id).map(o => [o, o.notes.filter(n => s.notes.includes(n)).length]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(o => o[0]);
    const row = (t, a) => `<div class="tft-row"><dt>${t}</dt><dd>${a.map(n => `<span><img src="${note(n)}" alt="" width="56" height="56">${NOTES[n]}</span>`).join('')}</dd></div>`;
    sheet.style.setProperty('--field', s.field); sheet.style.setProperty('--fink', s.ink);
    sheet.innerHTML = `${X}<div class="tft-stage"><img src="${img(id,1240,s.dark)}" alt="${s.name}, The Final Touch bottle" width="608" height="1240"></div>
      <div class="tft-info"><p class="tft-who">${WHO[s.who]}</p><h2>${s.name}</h2><p class="tft-line">${s.line}</p>
      <dl class="tft-notes">${row('First', s.top)}${row('Then', s.heart)}${row('What stays', s.base)}</dl>
      ${sizes('sheet-size', size)}
      <button class="tft-btn" data-sheet-add="${id}">Add to bag<span data-price>${money(price(size))}</span></button>
      <p class="tft-small">Organic perfume oil. Ships nationwide, or pick up in Sacramento.</p>
      <div class="tft-like"><h3>Shares notes with</h3>${like.map(o => `<button data-open="${o.id}"><img src="${img(o.id)}" alt="" width="372" height="760"><span>${o.name}</span></button>`).join('')}</div></div>`;
    if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; const i = $('.tft-info', sheet); if (i) i.scrollTop = 0;
  }
  function drawBag() {
    if (step === 'done') { side.innerHTML = `${X}<div class="tft-done"><h2>That is the whole order flow.</h2><p>On the live shop this is where the customer gets a confirmation and tracking. This was a preview, so nothing was charged or sent.</p><button class="tft-btn" data-close>Keep browsing</button></div>`; return; }
    if (step === 'pay') {
      side.innerHTML = `${X}<h2>Checkout</h2><form class="tft-form" novalidate>
        <fieldset class="tft-sizes two"><legend>How would you like it?</legend>
        <label><input type="radio" name="m" value="ship" ${method === 'ship' ? 'checked' : ''}><span><b>Ship it</b><i>Nationwide</i></span></label>
        <label><input type="radio" name="m" value="pick" ${method === 'pick' ? 'checked' : ''}><span><b>Pick it up</b><i>Sacramento</i></span></label></fieldset>
        <label class="tft-f">Name<input name="name" autocomplete="off" required></label>
        <label class="tft-f">Email<input name="email" type="email" autocomplete="off" required></label>
        ${method === 'ship' ? '<label class="tft-f">Address<input name="address" autocomplete="off" required></label>' : '<p class="tft-pick"><b>The Tonsorium</b><br>Inside The Gentlemen\u2019s Cutlery<br>815 16th Street, Unit 4, Sacramento</p>'}
        <p class="tft-sum"><span>Total</span><b>${money(total())}</b></p>
        <button class="tft-btn">Place preview order</button><button type="button" class="tft-link" data-step="bag">Back to bag</button>
        <p class="tft-small">Preview only. Card payment goes here on the live shop.</p></form>`; return;
    }
    const lines = bag.map((l, i) => { const s = by(l.id), z = SIZES.find(z => z[0] === l.size);
      return `<li><button class="tft-thumb" data-open="${l.id}" aria-label="View ${s.name}"><img src="${img(l.id)}" alt="" width="372" height="760"></button><div><b>${s.name}</b><span>${z[1]}</span><div class="tft-qty"><button data-q="${i},-1" aria-label="${l.qty > 1 ? 'One less' : 'Remove'} ${s.name}">\u2212</button><output>${l.qty}</output><button data-q="${i},1" aria-label="One more ${s.name}">+</button></div></div><b class="tft-p">${money(l.qty * z[2])}</b></li>`; }).join('');
    side.innerHTML = `${X}<h2>Your bag</h2>${undo ? `<p class="tft-undo" role="status">${by(undo.line.id).name} removed. <button data-undo>Undo</button></p>` : ''}
      ${bag.length ? `<ul class="tft-lines">${lines}</ul><div class="tft-foot"><p class="tft-sum"><span>Total</span><b>${money(total())}</b></p><button class="tft-btn" data-step="pay">Check out</button></div>`
      : `<div class="tft-empty"><p>Nothing in here yet.</p><button class="tft-btn" data-close>Find a scent</button></div>`}`;
  }
  const openBag = () => { if (step === 'done') step = 'bag'; drawBag(); if (sheet.open) sheet.close(); if (!side.open) side.showModal(); };

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-close],[data-open],[data-add],[data-bag],[data-sheet-add],[data-q],[data-undo],[data-step],[data-replay]');
    if (!t) { if (e.target === sheet || e.target === side) { const r = e.target.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close(); } return; }
    const d = t.dataset;
    if ('close' in d) t.closest('dialog').close();
    else if (d.open) { if (side.open) side.close(); open(d.open); }
    else if (d.add) { add(d.add, d.size || '30'); openBag(); }
    else if ('bag' in d) openBag();
    else if (d.sheetAdd) { add(d.sheetAdd, size); openBag(); }
    else if (d.q) { const [i, n] = d.q.split(',').map(Number); bag[i].qty += n; undo = null; if (bag[i].qty < 1) { undo = { line: { ...bag[i], qty: 1 }, i }; bag.splice(i, 1); } save(); const b = $(`[data-q="${i},${n}"]`, side) || $('[data-undo]', side); b && b.focus(); }
    else if ('undo' in d) { bag.splice(undo.i, 0, undo.line); undo = null; save(); }
    else if (d.step) { step = d.step; undo = null; drawBag(); $('h2', side).scrollIntoView(); }
    else if ('replay' in d) { e.preventDefault(); location.href = location.pathname; }
  });
  sheet.addEventListener('change', e => { if (e.target.name === 'sheet-size') { size = e.target.value; $('[data-price]', sheet).textContent = money(price(size)); } });
  side.addEventListener('change', e => { if (e.target.name === 'm') { method = e.target.value; const f = Object.fromEntries(new FormData(e.target.form)); drawBag(); for (const k of ['name','email','address']) { const n = $(`[name=${k}]`, side); if (n && f[k]) n.value = f[k]; } $(`[name=m][value=${method}]`, side).focus(); } });
  side.addEventListener('submit', e => { e.preventDefault(); const bad = $$('input[required]', side).find(i => { const ok = i.checkValidity(); i.setAttribute('aria-invalid', !ok); let m = i.parentNode.querySelector('em'); if (!ok && !m) { m = document.createElement('em'); i.parentNode.append(m); } if (m) m.textContent = ok ? '' : i.type === 'email' && i.value ? 'Check the email address' : 'Please fill this in'; return !ok; }); if (bad) return bad.focus(); bag = []; step = 'done'; save(); });

  /* Bag drawer: drag it away. Tracks the finger 1:1, resists the wrong way, and uses release speed to decide. */
  { let x0 = null, y0, hist = [], on = false;
    side.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || e.target.closest('input,button')) return; x0 = e.clientX; y0 = e.clientY; hist = [[e.timeStamp, x0]]; on = false; });
    side.addEventListener('pointermove', e => { if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; if (!on) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { x0 = null; return; } if (Math.abs(dx) < 10) return; on = true; side.setPointerCapture(e.pointerId); side.style.transition = 'none'; } hist.push([e.timeStamp, e.clientX]); hist = hist.slice(-5); side.style.transform = `translateX(${dx > 0 ? dx : dx * 200 * .55 / (200 - .55 * dx) * .5}px)`; });
    const end = e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (!on) return; const [t, x] = hist[0], v = (e.clientX - x) / Math.max(1, e.timeStamp - t) * 1000; side.style.transition = ''; side.style.transform = ''; if (dx + v * .25 > side.offsetWidth * .45) side.close(); };
    side.addEventListener('pointerup', end); side.addEventListener('pointercancel', end); }

  /* ---------- intro: small bottle, changing oils, counter; then it grows into the page ---------- */
  function intro({ bottle, seq, label = 'Filling the bottles', small = .25, ms = 2500, onStep = () => {}, onProgress = () => {}, onGrow = () => {} }) {
    const root = document.documentElement, done = () => { root.classList.remove('intro-on'); root.classList.add('intro-done'); };
    if (reduce || /[?&]skip/.test(location.search) || location.hash || !root.classList.contains('intro-on')) { onStep(seq[seq.length - 1], true); onProgress(1); onGrow(true); done(); return; }
    history.scrollRestoration = 'manual'; scrollTo(0, 0);
    const ui = document.createElement('div'); ui.className = 'tft-intro'; ui.innerHTML = `<span>${label}</span><span class="n">000%</span><i></i>`; document.body.append(ui);
    const n = $('.n', ui), bar = $('i', ui), els = [].concat(bottle);
    const place = els.map(el => { const r = el.getBoundingClientRect(), k = innerHeight * small / r.height; return `translate(${innerWidth / 2 - r.left - r.width / 2}px,${innerHeight / 2 - r.top - r.height / 2}px) scale(${k})`; });
    els.forEach((el, i) => { el.style.transform = place[i]; });
    let loaded = 0, last = -1, over = false; const srcs = $$('img').filter(i => i.loading !== 'lazy'); const each = 1 / Math.max(1, srcs.length);
    srcs.forEach(i => i.complete ? loaded += each : ['load', 'error'].forEach(k => i.addEventListener(k, () => { loaded += each; }, { once: true })));
    const t0 = performance.now();
    const finish = fast => { if (over) return; over = true; ['pointerdown', 'wheel', 'keydown', 'touchmove'].forEach(k => removeEventListener(k, skip)); onStep(seq[seq.length - 1], true); onProgress(1); ui.classList.add('out'); setTimeout(() => ui.remove(), 500);
      onGrow(false); root.classList.add('intro-grow');
      Promise.all(els.map((el, i) => { el.style.transform = ''; return el.animate([{ transform: place[i] }, { transform: 'none' }], { duration: fast ? 600 : 1250, easing: 'cubic-bezier(.7,0,.12,1)' }).finished; })).catch(() => {}).then(() => { root.classList.remove('intro-grow'); done(); }); };
    const skip = () => finish(true); ['pointerdown', 'wheel', 'keydown', 'touchmove'].forEach(k => addEventListener(k, skip, { passive: true }));
    (function tick(t) { if (over) return; const time = (t - t0) / ms, p = Math.min(1, Math.max(0, Math.min(time, time > 2 ? 1 : loaded + .001)));
      const i = Math.min(seq.length - 1, Math.floor(p * seq.length)); if (i !== last) { last = i; onStep(seq[i], false); }
      n.textContent = String(Math.round(p * 100)).padStart(3, '0') + '%'; bar.style.transform = `scaleX(${p})`; onProgress(p);
      p >= 1 ? setTimeout(finish, 180) : requestAnimationFrame(tick); })(t0);
  }
  /* A stack of the same bottle in every oil: swapping reads as the oil changing colour. */
  const stack = (ids, h = 1240) => ids.map((id, i) => `<img src="${img(id, h)}" data-oil="${id}" alt="${i ? '' : 'The Final Touch perfume bottle'}" width="608" height="1240">`).join('');
  const show = (el, id) => $$('[data-oil]', el).forEach(i => i.classList.toggle('on', i.dataset.oil === id));
  const LOGO = `<svg class="tft-logo" viewBox="85 115 1730 1179" role="img" aria-label="The Final Touch"><use href="#tft-mark"/></svg>`;

  window.TFT = { S, NOTES, SIZES, WHO, by, img, note, money, price, sizes, add, open, openBag, intro, stack, show, reduce, $, $$, LOGO, bag: () => bag, count, total };
  save();
})();
