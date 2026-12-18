// ===== Рука: карты, из которых строится подземелье =====
// Карту можно перетащить в пещеру или выбрать щелчком и щёлкнуть по пещере.
const Hand = (() => {
  const CW = 132, CH = 228, K = 0.86, TOP = 516, RIGHT = 1264, SPAN = 392; // карта рисуется 132x228 и ужимается в K раз
  const root = document.querySelector('#hand');
  const art = {}, frames = {};
  const casting = new Set(); // карты, которые прямо сейчас летят в пещеру
  let o = null, items = [], sel = null, drag = null, down = null;

  // ---------- рамки карт: пиксель-арт 44x76, на экране ×3 ----------
  function frame(kind) {
    if (frames[kind]) return frames[kind];
    const c = document.createElement('canvas'); c.width = 44; c.height = 76; const g = c.getContext('2d');
    const P = { room: ['#1b100d', '#6b4230', '#b3764a', '#2a1813'], elite: ['#1f0b0a', '#8a261c', '#e0664a', '#34110d'], tool: ['#101216', '#4d5a66', '#93a5b0', '#1b2026'], dig: ['#141410', '#5f5a40', '#b0a878', '#22211a'], mark: ['#130f1a', '#57467a', '#a893d6', '#211a2e'], back: ['#120c0b', '#5b4a3e', '#b8894e', '#1c1311'] }[kind];
    const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    r(1, 0, 42, 76, P[1]); r(0, 1, 44, 74, P[1]); r(1, 1, 42, 74, P[0]); r(2, 2, 40, 72, P[3]);
    for (let y = 2; y < 74; y++) for (let x = 2; x < 42; x++) if (hash(x, y, 5) > 0.82) r(x, y, 1, 1, P[0]); // зерно
    r(1, 1, 42, 1, P[2]); r(1, 1, 1, 74, P[2]); // свет сверху и слева
    if (kind === 'back') {
      r(4, 4, 36, 68, P[1]); r(5, 5, 34, 66, P[0]);
      for (let y = 6; y < 70; y++) for (let x = 6; x < 38; x++) if ((x + y) % 8 === 0 || (x - y + 80) % 8 === 0) r(x, y, 1, 1, '#2c1d18');
      for (let j = -9; j <= 9; j++) r(22 - (9 - Math.abs(j)), 38 + j, (9 - Math.abs(j)) * 2 + 1, 1, '#1c1110');
      [[19, 33, 7, 5], [18, 34, 9, 3], [20, 38, 5, 3]].forEach(q => r(...q, '#c9bda3')); r(20, 35, 2, 2, '#120c0b'); r(23, 35, 2, 2, '#120c0b'); r(21, 40, 1, 1, '#120c0b'); r(23, 40, 1, 1, '#120c0b');
    } else {
      r(1, 46, 42, 10, P[1]); r(2, 47, 40, 8, P[0]); r(1, 46, 42, 1, P[2]); // табличка с названием
      for (const [x, y] of [[0, 0], [41, 0], [0, 73], [41, 73], [0, 49], [41, 49]]) { r(x, y, 3, 3, P[1]); r(x + 1, y + 1, 1, 1, P[2]); }
    }
    return (frames[kind] = c.toDataURL());
  }
  const kindOf = t => (t === 'elite' ? 'elite' : RULES.CARDS[t].kind);

  // ---------- раскладка ----------
  function slot(i, n) {
    const w = CW * K, step = n > 1 ? Math.min(w + 4, (SPAN - w) / (n - 1)) : 0, x = RIGHT - SPAN + (SPAN - step * (n - 1) - w) / 2 + step * i, u = n > 1 ? i / (n - 1) * 2 - 1 : 0;
    return { x: x - CW * (1 - K) / 2, y: TOP - CH * (1 - K) / 2 + Math.abs(u) * 4, r: u * (n > 3 ? 3 : 2) };
  }
  const put = (it, x, y, r, sc = 1) => { it.x = x; it.y = y; it.el.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg) scale(${sc * K})`; };
  function layout() {
    items.forEach((it, i) => {
      if (it === drag) return;
      const p = slot(i, items.length), up = it.card === sel ? 24 : 0;
      put(it, p.x, p.y - up, up ? 0 : p.r, up ? 1.05 : 1); it.el.style.zIndex = up ? 40 : i + 1; it.el.classList.toggle('sel', !!up);
    });
  }
  const front = card => `<div class="cf front" style="background-image:url(${frame(kindOf(card.type))})">
        <div class="art" style="background-image:url(${art[card.type]})"><i></i></div>
        <div class="nm ${RULES.CARDS[card.type].name.length > 11 ? 'long' : ''}">${RULES.CARDS[card.type].name}</div><div class="ln">${o.line(card)}</div><div class="shine"></div><div class="sweep"><b></b></div></div>`;
  // карта лицом вверх для окон и списков
  const face = (type, k = 1) => `<div class="card still k-${kindOf(type)}" style="width:${CW * k}px;height:${CH * k}px"><div class="ci" style="width:${CW}px;height:${CH}px;transform:scale(${k});transform-origin:0 0">${front({ type, value: 100 })}</div></div>`;
  function make(card, i, n) {
    const kind = kindOf(card.type), el = document.createElement('div');
    el.className = `card k-${kind}`; el.style.width = CW + 'px'; el.style.height = CH + 'px';
    el.innerHTML = `<div class="ci">${front(card)}<div class="cf back" style="background-image:url(${frame('back')})"></div></div>`;
    const it = { card, el, ci: el.querySelector('.ci') };
    el.onpointerdown = e => { if (e.button || it.busy) return; e.preventDefault(); down = { it, x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); };
    el.onpointermove = e => { if (down && down.it === it) move(e); else tilt(it, e); };
    el.onpointerup = e => release(e);
    el.onpointercancel = () => { if (drag) cancel(); down = null; };
    el.onpointerleave = () => { it.ci.style.transform = ''; };
    el.onpointerenter = () => { if (!drag && !it.busy) { el.style.zIndex = 30; Sound.play('hover'); } };
    root.appendChild(el);
    // раздача: карта вылетает рубашкой вверх и переворачивается
    // и ложится на место, а по лицу один раз пробегает свет
    const p = slot(i, n), d = 120 * i, to = (x, y, r, s) => `translate(${x}px, ${y}px) rotate(${r}deg) scale(${s * K})`; it.busy = true;
    put(it, p.x, p.y, p.r);
    el.animate([{ transform: to(1270, 640, 46, 0.55), opacity: 0 }, { transform: to(p.x + 150, p.y - 74, 14, 0.86), opacity: 1, offset: 0.4, easing: 'cubic-bezier(.3,0,.3,1)' }, { transform: to(p.x, p.y - 26, p.r - 2, 1.07), offset: 0.74, easing: 'cubic-bezier(.5,0,.6,1)' }, { transform: to(p.x, p.y + 3, p.r, 0.99), offset: 0.92 }, { transform: to(p.x, p.y, p.r, 1) }], { duration: 720, delay: d, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.3,1)' });
    it.ci.animate([{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(180deg)', offset: 0.3 }, { transform: 'rotateY(-14deg)', offset: 0.72 }, { transform: 'rotateY(0)' }], { duration: 860, delay: d, fill: 'backwards', easing: 'ease-in-out' }).finished.then(() => { it.busy = false; }, () => {});
    el.querySelector('.sweep b').animate([{ transform: 'translateX(-160%) skewX(-18deg)' }, { transform: 'translateX(260%) skewX(-18deg)' }], { duration: 620, delay: d + 560, fill: 'both', easing: 'ease-out' });
    setTimeout(() => Sound.play('deal'), d + 90);
    return it;
  }
  function tilt(it, e) { // карта наклоняется к курсору, по ней бежит блик
    if (it.busy || drag) return;
    const r = it.el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    it.ci.style.transform = `translateY(-10px) scale(1.06) rotateY(${(x - 0.5) * 24}deg) rotateX(${(0.5 - y) * 18}deg)`;
    it.el.style.setProperty('--mx', x * 100 + '%'); it.el.style.setProperty('--my', y * 100 + '%');
  }

  // ---------- перетаскивание ----------
  function move(e) {
    const it = down.it;
    if (!drag) {
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 7) return;
      drag = it; sel = null; it.vx = 0; it.el.classList.add('drag'); it.el.style.zIndex = 60; it.ci.style.transform = ''; layout(); o.onPick(it.card); Sound.play('click');
    }
    const [x, y] = Screen.toStage(e.clientX, e.clientY), cave = o.caveAt(x, y);
    it.vx = it.vx * 0.7 + (x - (it.lx === undefined ? x : it.lx)) * 0.3; it.lx = x;
    const over = !!cave; it.el.classList.toggle('over', over);
    // карта висит рядом с курсором и не закрывает пещеру
    put(it, x - CW / 2 + (over ? 78 : 0), y - CH / 2 - (over ? 56 : 0), Math.max(-14, Math.min(14, it.vx * 1.2)), over ? 0.5 : 0.86);
    o.onHover(cave);
  }
  function cancel() { const it = drag; drag = null; if (it) { it.lx = undefined; it.el.classList.remove('drag', 'over'); } o.onPick(null); layout(); }
  function release(e) {
    if (!down) return; const it = down.it; down = null;
    if (drag) {
      const cave = o.caveAt(...Screen.toStage(e.clientX, e.clientY));
      if (cave && o.allowed(it.card, cave)) { drag = null; play(it, cave); } else { if (cave) { o.refuse(it.card, cave); Sound.play('bad'); } cancel(); }
      return;
    }
    if (it.busy) return;
    sel = sel === it.card ? null : it.card; Sound.play('click'); layout(); o.onPick(sel);
  }
  // карта плавно опускается в пещеру и сжимается до её размера; дальше комната проявляется на карте сама
  function play(it, cave) {
    const [x, y] = o.cavePos(...cave); sel = null;
    it.busy = true; casting.add(it.card); items = items.filter(q => q !== it); it.el.classList.remove('drag', 'over', 'sel'); it.el.classList.add('cast'); it.el.style.zIndex = 70; it.ci.style.transform = '';
    layout(); o.onPick(null); Sound.play('card');
    const from = it.el.style.transform, tx = x - CW / 2, ty = y - CH / 2;
    it.el.animate([{ transform: from, opacity: 1 }, { transform: `translate(${tx}px, ${ty - 34}px) rotate(0deg) scale(0.46)`, opacity: 1, offset: 0.6, easing: 'cubic-bezier(.5,0,.8,.6)' }, { transform: `translate(${tx}px, ${ty}px) rotate(0deg) scale(0.2)`, opacity: 0 }], { duration: 400, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'forwards' })
      .finished.then(() => { it.el.remove(); if (casting.delete(it.card)) o.onPlay(it.card, cave); }, () => {});
  }
  return {
    art, face, init(opts) { o = opts; },
    get card() { return drag ? drag.card : sel; },
    // привести карты на столе к списку: новые раздаются, лишние уходят
    sync(all) {
      const cards = all.filter(c => !casting.has(c));
      items.filter(it => !cards.includes(it.card)).forEach(it => it.el.remove());
      const have = new Map(items.map(it => [it.card, it])); let fresh = 0;
      const isNew = cards.filter(c => !have.has(c)).length;
      items = cards.map((c, i) => have.get(c) || make(c, isNew === cards.length ? i : fresh++, cards.length));
      root.classList.toggle('tight', items.length > 3); layout();
    },
    clear() { root.innerHTML = ''; items = []; casting.clear(); sel = drag = down = null; },
    unselect() { sel = null; layout(); o.onPick(null); },
    playSelected(cave) { const it = items.find(q => q.card === sel); if (it && !it.busy) { if (o.allowed(it.card, cave)) play(it, cave); else { o.refuse(it.card, cave); Sound.play('bad'); } } },
  };
})();
