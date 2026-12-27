(() => {
  const { S, NOTES, WHO, by, img, note, $, $$, intro, reduce } = TFT;
  const OIL = { goodbye:'#b9650f', razor:'#87904a', cherry:'#99182c', cold:'#7fb8b6', silk:'#d9a02a', shirt:'#9088b4', round:'#9c4418', dance:'#c96a74', salt:'#5f95a6', booth:'#8a4a24', garden:'#c3bf55', keys:'#b67f42' };
  // Intro: one empty bottle fills with oil as the page loads
  const b = $('#bottle');
  b.innerHTML = `<img src="${img('clear', 1240)}" alt="" width="608" height="1240"><img class="full" src="${img('goodbye', 1240)}" alt="The Final Touch perfume bottle filled with amber oil" width="608" height="1240">`;
  document.fonts.ready.then(() => intro({ bottle: b, seq: ['goodbye'], label: 'Filling the bottle', small: .4, ms: 2700, onProgress: p => { b.style.setProperty('--fill', (.09 + p * .91).toFixed(3)); $('#glow').style.setProperty('--g', p < 1 ? (p * .45).toFixed(2) : 1); } }));

  // The shelf: drag, flick, arrow keys. Position is a spring that keeps the finger's speed.
  const rail = $('#rail'), card = $('#card'); let list = S, pos = 0, vel = 0, target = 0, raf = 0, active = -1, size = '30';
  const arrow = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="${d}"/></svg>`;
  const gap = () => Math.min(rail.offsetHeight * .43, innerWidth * .4);
  function fill() { rail.innerHTML = list.map((s, i) => `<button tabindex="-1" data-i="${i}" aria-label="${s.name}"><img src="${img(s.id, 760)}" alt="" width="372" height="760" draggable="false"></button>`).join(''); active = -1; paint(); }
  function paint() {
    const g = gap(); $$('button', rail).forEach((el, i) => { const d = i - pos, a = Math.abs(d), k = Math.max(.5, 1 - Math.min(a, 1) * .34 - Math.max(0, a - 1) * .05); el.style.transform = `translate3d(${(Math.sign(d) * Math.min(a, 1) * .28 + d) * g}px,0,0) scale(${k})`; el.style.zIndex = 50 - Math.round(a * 4); el.style.opacity = a > 5 ? 0 : 1; el.style.filter = a < .5 ? 'none' : `brightness(${Math.max(.42, 1 - a * .3)})`; });
    const n = Math.max(0, Math.min(list.length - 1, Math.round(pos))); if (n !== active) { active = n; info(list[n]); }
  }
  function info(s) {
    $('#shelf').style.setProperty('--c', OIL[s.id]); const foc = card.contains(document.activeElement) && document.activeElement.dataset.go;
    card.innerHTML = `<div class="arrows"><button data-go="-1" aria-label="Previous scent">${arrow('M15 5l-7 7 7 7')}</button><button data-go="1" aria-label="Next scent">${arrow('M9 5l7 7-7 7')}</button></div>
      <div class="t" aria-live="polite"><p>${WHO[s.who]}</p><h3>${s.name}</h3></div><div class="t"><p class="ln">${s.line}</p><div class="nt">${s.notes.map(n => `<span><img src="${note(n)}" alt="" width="44" height="44">${NOTES[n]}</span>`).join('')}</div></div>
      <div class="buy"><button class="tft-btn" data-add="${s.id}" data-size="30">Add 30 ml<span>$38</span></button><button class="tft-link" data-open="${s.id}">Sizes and details</button></div>`;
    card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap'); if (foc) $(`[data-go="${foc}"]`, card).focus();
  }
  let lastT = 0;
  function run(t) { const dt = Math.min(.032, (t - lastT) / 1000 || .016); lastT = t; const w = 2 * Math.PI / .55, z = .9; vel += (-w * w * (pos - target) - 2 * z * w * vel) * dt; pos += vel * dt; paint(); if (Math.abs(vel) < .002 && Math.abs(pos - target) < .001) { pos = target; vel = 0; paint(); raf = 0; } else raf = requestAnimationFrame(run); }
  const go = i => { target = Math.max(0, Math.min(list.length - 1, i)); if (reduce) { pos = target; paint(); } else if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(run); } };
  let drag = null;
  rail.addEventListener('pointerdown', e => { if (e.button) return; cancelAnimationFrame(raf); raf = 0; vel = 0; drag = { x: e.clientX, p: pos, h: [[e.timeStamp, e.clientX]], moved: false, el: e.target.closest('[data-i]') }; rail.setPointerCapture(e.pointerId); });
  rail.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) drag.moved = true; if (!drag.moved) return; let p = drag.p - dx / (gap() * 1.1); const m = list.length - 1; if (p < 0) p = p * .35; if (p > m) p = m + (p - m) * .35; pos = p; drag.h.push([e.timeStamp, e.clientX]); drag.h = drag.h.slice(-5); paint(); });
  const up = e => { if (!drag) return; const d = drag; drag = null; if (!d.moved) { if (e.type === 'pointerup' && d.el) { const i = +d.el.dataset.i; i === Math.round(pos) ? TFT.open(list[i].id) : go(i); } else go(Math.round(pos)); return; } const [t, x] = d.h[0], v = -(e.clientX - x) / Math.max(8, e.timeStamp - t) * 1000 / (gap() * 1.1); vel = Math.max(-14, Math.min(14, v)); go(Math.round(pos + vel * .22)); };
  rail.addEventListener('pointerup', up); rail.addEventListener('pointercancel', up);
  rail.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); go(Math.round(target) + k); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); TFT.open(list[active].id); } });
  let wheel = 0; rail.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); wheel += e.deltaX; if (Math.abs(wheel) > 60) { go(Math.round(target) + Math.sign(wheel)); wheel = 0; } }, { passive: false });
  card.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) go(Math.round(target) + +g.dataset.go); });
  $('#who').addEventListener('click', e => { const t = e.target.closest('[data-who]'); if (!t) return; $$('#who button').forEach(b => b.setAttribute('aria-pressed', b === t)); list = t.dataset.who === 'all' ? S : S.filter(s => s.who === t.dataset.who); cancelAnimationFrame(raf); raf = 0; vel = 0; pos = target = 0; fill(); if (list.length > 1) { pos = list.length > 6 ? 0 : 0; } go(list.length > 6 ? 3 : 1); });
  addEventListener('resize', paint); fill(); pos = target = 3; paint();

  // Trio
  let trio = []; const btn = $('#addtrio');
  $('#rack').innerHTML = S.map(s => `<button data-t="${s.id}" aria-pressed="false"><img src="${img(s.id)}" alt="" loading="lazy" width="372" height="760">${s.name}</button>`).join('');
  function tray() { $('#tray').innerHTML = [0, 1, 2].map(i => trio[i] ? `<button data-t="${trio[i]}" aria-label="Take ${by(trio[i]).name} out"><img src="${img(trio[i])}" alt="" width="372" height="760">${by(trio[i]).name}</button>` : `<div>${['First', 'Second', 'Third'][i]}</div>`).join(''); $$('#rack button').forEach(b => b.setAttribute('aria-pressed', trio.includes(b.dataset.t))); const n = 3 - trio.length; btn.setAttribute('aria-disabled', n > 0); btn.innerHTML = n ? `Pick ${n === 3 ? 'three' : n === 2 ? 'two more' : 'one more'}` : 'Add the trio<span>$54</span>'; $('#cleartrio').hidden = !trio.length; }
  $('#trio').addEventListener('click', e => { const t = e.target.closest('[data-t]'); if (t) { const id = t.dataset.t; trio = trio.includes(id) ? trio.filter(x => x !== id) : trio.length < 3 ? [...trio, id] : [...trio.slice(0, 2), id]; tray(); } if (e.target.closest('#cleartrio')) { trio = []; tray(); } if (e.target.closest('#addtrio') && trio.length === 3) { trio.forEach(id => TFT.add(id, '10')); trio = []; tray(); TFT.openBag(); } });
  tray();
})();
