(() => {
  const { S, NOTES, by, img, note, money, $, $$, intro, stack, show, reduce } = TFT;
  const TINT = { goodbye:'#f3dfc4', razor:'#e4e8cf', cherry:'#f3d6d8', cold:'#dfeeed', silk:'#f6e8c3', shirt:'#e3e0ef', round:'#f2d8c6', dance:'#f5dcdd', salt:'#d6e6eb', booth:'#ead9ca', garden:'#eeeecb', keys:'#efe2cf' };
  const SHAPE = ['16%', '999px', '50% 50% 17% 17% / 45% 45% 16% 16%', '16%'], BH = ['78%', '70%', '74%', '78%'];

  // Hero bottle, the notes that unpack from it, and scroll
  const bottle = $('#bottle'), burst = $('#burst'), stage = $('.stage'), open = $('.open');
  const seq = ['cold','razor','garden','dance','shirt','round','cherry','silk','goodbye'];
  bottle.innerHTML = stack(seq);
  const small = innerWidth < 700;
  const at = small
    ? [['bergamot',-30,-31,-20],['rose',28,-30,16],['leather',-33,-10,-12],['fig',33,-9,14],['cedar',-31,12,10],['amber',32,12,-8],['vanilla',-22,31,18],['cherry',22,31,-10]]
    : [['bergamot',-20,-29,-24],['rose',19,-30,18],['cedar',-37,-22,12],['fig',37,-20,-14],['leather',-25,2,-16],['amber',25,1,12],['cherry',-40,12,10],['lavender',40,13,-20],['vanilla',-20,30,16],['pepper',19,30,-8],['oud',-36,36,-14],['cardamom',36,37,14]];
  burst.innerHTML = at.map(([n, x, y, r]) => `<button data-note="${n}" style="--x:${x};--y:${y};--r:${r}"><img src="${note(n)}" alt="" width="300" height="300"><span>${NOTES[n]}</span></button>`).join('');
  let queued = false;
  const scroll = () => { queued = false; const p = Math.min(1, Math.max(0, scrollY / (open.offsetHeight - innerHeight))), q = Math.min(1, Math.max(0, (p - .04) / .66)), e = 1 - Math.pow(1 - q, 3);
    stage.style.setProperty('--p', p.toFixed(4)); stage.style.setProperty('--e', e.toFixed(4)); burst.classList.toggle('idle', p < .02); document.documentElement.classList.toggle('scrolled', p >= 1); };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(scroll); } }, { passive: true }); addEventListener('resize', scroll); scroll();
  document.fonts.ready.then(() => intro({ bottle, seq, onStep: id => show(bottle, id) }));

  // Shop
  let who = 'all', pick = null;
  const grid = $('#grid'), spot = [['-105%','-58%','-14deg'],['104%','-30%','12deg'],['-98%','66%','9deg']];
  $('#chips').innerHTML = Object.entries(NOTES).map(([k, v]) => `<button data-note="${k}" aria-pressed="false"><img src="${note(k)}" alt="" width="44" height="44" loading="lazy">${v}</button>`).join('');
  const card = (s, i) => `<article class="item" style="--t:${TINT[s.id]};--shape:${SHAPE[i % 4]};--bh:${BH[i % 4]};view-transition-name:s-${s.id}"><button class="pic" data-open="${s.id}" aria-label="${s.name}, see details">${s.notes.slice(0, 3).map((n, j) => `<img class="n" src="${note(n)}" alt="" loading="lazy" width="200" height="200" style="--nx:${spot[j][0]};--ny:${spot[j][1]};--nr:${spot[j][2]}">`).join('')}<img class="b" src="${img(s.id)}" alt="${s.name} bottle" loading="lazy" width="372" height="760"></button>
    <div class="cap"><h3>${s.name}</h3><p>${s.notes.map(n => NOTES[n]).slice(0, 3).join(', ')}</p><button class="plus" data-add="${s.id}" data-size="30" aria-label="Add ${s.name}, 30 ml, $38">Add $38</button></div></article>`;
  function draw() {
    const list = S.filter(s => (who === 'all' || s.who === who) && (!pick || s.notes.includes(pick))), all = who === 'all' && !pick;
    grid.innerHTML = list.length ? list.map((s, i) => card(s, i) + (all && i === 5 ? '<div class="wide"><img src="../assets/her.webp" alt="A woman in a gold slip with perfume oil on her collarbone" loading="lazy" width="1800" height="1208"></div>' : all && i === 11 ? '<div class="wide"><img src="../assets/macro.webp" alt="A drop of golden perfume oil hanging from the crystal cap" loading="lazy" width="2000" height="1116"></div>' : '')).join('') : `<p class="none">No ${who === 'both' ? 'shared' : who === 'him' ? 'men’s' : 'women’s'} scent uses ${NOTES[pick].toLowerCase()} yet. <button class="tft-link" style="display:inline;margin:0" data-who="all">Show everyone’s</button></p>`;
    $$('#who [data-who]').forEach(b => b.setAttribute('aria-pressed', b.dataset.who === who)); $$('#chips [data-note]').forEach(b => b.setAttribute('aria-pressed', b.dataset.note === pick));
    $('#say').textContent = all ? 'From $18 for a pocket roll-on. Tap a bottle to see what is inside.' : `${list.length} scent${list.length === 1 ? '' : 's'}${pick ? ' with ' + NOTES[pick].toLowerCase() : ''}`;
  }
  const change = () => document.startViewTransition && !reduce ? document.startViewTransition(draw) : draw();
  document.addEventListener('click', e => { const t = e.target.closest('[data-who],[data-note]'); if (!t) return;
    if (t.dataset.who) { who = t.dataset.who; if (t.tagName === 'A') pick = null; } else { pick = pick === t.dataset.note ? null : t.dataset.note; if (t.closest('#burst')) { who = 'all'; pick = t.dataset.note; $('#shop').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); } }
    change(); const c = pick && $(`#chips [data-note=${pick}]`); if (c) $('#chips').scrollTo({ left: c.offsetLeft - 40, behavior: 'smooth' }); });
  draw();

  // The receipt is the bag, printed
  const print = () => { const b = TFT.bag(); $('#receipt').innerHTML = `${TFT.LOGO}${b.length ? `<ul>${b.map(l => `<li><span>${l.qty > 1 ? l.qty + ' x ' : ''}${by(l.id).name}, ${l.size} ml</span><span>${money(l.qty * TFT.price(l.size))}</span></li>`).join('')}</ul><p class="sum"><span>Total</span><span>${money(TFT.total())}</span></p><button class="tft-btn" data-bag>Open your bag</button>` : '<p>A short receipt so far. Add a scent and it prints here.</p><a class="tft-btn" href="#shop">Back to the table</a>'}`; };
  document.addEventListener('bag', print); print();
})();
