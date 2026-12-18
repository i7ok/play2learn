// ===== Жребий: лента героев крутится, останавливается на одном, и он выходит из ворот =====
// Кого послать вниз, решает случай. Здесь только показ: сам выбор сделан в js/game.js ещё до вращения.
const GRADE_TONE = [
  { rgb: '214,140,84', css: '#d08a54', dark: '#3a2114' },
  { rgb: '172,196,222', css: '#acc4de', dark: '#1d2733' },
  { rgb: '255,200,92', css: '#ffc85c', dark: '#3a2a0c' },
];
function sceneGate() {
  const S = new Scene(VIEW.x, VIEW.y), FY = 150, stone = C('#4a4148');
  S.ambient = [0.3, 0.27, 0.32]; S.vignette = 0.8;
  bricks(S, S.x0, S.y0, S.x1, FY, stone, 17, 16, 8);
  fillTex(S, S.x0, FY, S.x1, S.y1, (x, y) => shade(C('#5a4e4c'), 0.55 + fbm(x * 0.12, y * 0.5, 9) * 0.6 - (y - FY) / 80)); S.line(S.x0, FY, S.x1, FY, C('#7c6c66'));
  for (let x = S.x0 - (S.x0 % 24); x < S.x1; x += 24) S.line(x, FY, x + (x - 96) * 0.5, S.y1, C('#2a2325'), 0.6);
  for (const x of [-70, -14, 158, 214, 270, 326, 382]) { // колонны и знамёна
    fillTex(S, x, S.y0, x + 14, FY, (q, y) => shade(stone, 0.75 + fbm(q * 0.3, y * 0.06, 5) * 0.6 + (q === x + 1 ? 0.5 : 0) - (q > x + 10 ? 0.3 : 0))); S.rect(x - 3, FY - 6, 20, 6, shade(stone, 1.15));
    const b = x + 35; S.poly([[b - 9, 14], [b + 9, 14], [b + 9, 70], [b, 82], [b - 9, 70]], C('#5e1a18'), 1, false, (p, q) => shade(C('#6e1f1b'), 0.5 + fbm(p * 0.2, q * 0.06, 8) * 0.7)); skull(S, b, 46, BONE2);
  }
  // ворота: каменная арка, внутри темнота
  S.poly([[62, FY], [62, 92], [70, 76], [84, 67], [96, 64], [108, 67], [122, 76], [130, 92], [130, FY]], C('#6f6366'), 1, false, (x, y) => shade(C('#766a6c'), 0.65 + hash(x >> 2, y >> 2, 3) * 0.5));
  S.poly([[70, FY], [70, 94], [77, 81], [87, 74], [96, 72], [105, 74], [115, 81], [122, 94], [122, FY]], C('#060507'));
  skull(S, 96, 68, BONE); for (const d of [-26, 26]) skull(S, 96 + d, 92, BONE2);
  for (const x of [46, 146]) { S.rect(x - 1, FY - 24, 3, 24, C('#2c2624')); S.poly([[x - 7, FY - 30], [x + 7, FY - 30], [x + 4, FY - 23], [x - 4, FY - 23]], C('#4a403a')); flame(S, x, FY - 30, 7, 20, x, 0.9, 110); }
  return S;
}

const Draft = (() => {
  const $ = s => document.querySelector(s), out3 = t => 1 - (1 - t) ** 3, lerp = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t));
  const CW = 150, GAP = 12, FY = 150, N = 46, STOP = 40;
  let D = null;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bg = () => Sprites.get('gate', () => { const S = sceneGate(), c = document.createElement('canvas'); c.width = S.w; c.height = S.h; render(S, c); return { c, x: S.x0, y: S.y0 }; });

  // ---------- портрет героя в карточке ----------
  function portrait(cv, who, pose = 'idle0') {
    const g = cv.getContext('2d'), s = pose === 'kneel' ? Sprites.kneel(who) : Sprites.pilgrim(pose, who), t = GRADE_TONE[RULES.WILLS[who].grade], w = cv.width, h = cv.height;
    g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; glowDisc(g, w / 2 - 2, h / 2, Math.round(h * 0.52), t.rgb, 0.32); g.globalCompositeOperation = 'source-over';
    g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(w / 2 - 12, h - 5, 24, 2); g.drawImage(s.c, Math.round(w / 2) + s.ox, h - 4 + s.oy);
  }

  // o: { who, kept — тот же путник, что и в прошлый раз (он ещё не спускался), lines(who) -> { goal, about, stats: [[имя, значение]] }, onGo(), onBack() }
  function start(o) {
    const all = Object.keys(RULES.WILLS), strip = []; let last = '';
    while (strip.length < N) { const k = all[Math.floor(Math.random() * all.length)]; if (k !== last) strip.push(last = k); }
    strip[STOP] = o.who; for (const d of [-1, 1]) while (strip[STOP + d] === o.who) strip[STOP + d] = all[Math.floor(Math.random() * all.length)];
    D = { o, strip, who: o.who, G: RULES.WILLS[o.who], tone: GRADE_TONE[RULES.WILLS[o.who].grade], t: 0, phase: 'spin', x: 0, tick: -1, fx: new FX(), gate: 0, beam: 0, hero: 0, flash: 0, zoom: 0, aim: (Math.random() - 0.5) * CW * 0.6 };
    $('#ui').innerHTML = `<div class="draft"><div class="dr-t"><div class="big">${o.kept ? 'Путник ещё ждёт' : 'К воротам пришёл путник'}</div><div>${o.kept ? 'Жребий уже брошен: этот путник не спускался ни разу, и пока он не спустится, другой не придёт.' : 'Подземелье придётся строить под того, кто пришёл.'}</div></div>
      <div class="dr-win"><div class="dr-strip">${strip.map(k => `<div class="dr-card g${RULES.WILLS[k].grade}"><canvas width="36" height="44" data-k="${k}"></canvas><span>${RULES.WILLS[k].name}</span></div>`).join('')}</div><i class="dr-mark"></i></div></div>`;
    $('#ui').querySelectorAll('.dr-card canvas').forEach(c => portrait(c, c.dataset.k));
    D.strip = $('.dr-strip'); D.end = STOP * (CW + GAP) + D.aim; place(0);
    $('.draft').onpointerdown = skip; Sound.play('chain');
    if (calm()) { D.phase = 'out'; reveal(); D.gate = D.hero = D.zoom = 1; D.beam = 0.5; card(); D.phase = 'done'; }
  }
  const place = x => { D.x = x; D.strip.style.transform = `translate3d(${-x}px, 0, 0)`; };
  const stop = () => { D = null; };
  function skip() { if (!D) return; if (D.phase === 'spin') D.t = Math.max(D.t, 4.9); else if (D.phase === 'out' && D.t > 0.3) D.t = Math.max(D.t, 2.2); }
  const SPIN = 5;

  function update(dt) {
    if (!D) return; D.t += dt; D.flash = Math.max(0, D.flash - dt * 2.2);
    if (D.phase === 'spin') {
      const k = clamp(D.t / SPIN), e = 1 - (1 - k) ** 4.2; place(D.end * e);
      const i = Math.floor((D.x + CW / 2 + GAP / 2) / (CW + GAP)); if (i !== D.tick) { D.tick = i; Sound.play('tick'); }
      if (k >= 1) { D.phase = 'snap'; D.t = 0; }
    } else if (D.phase === 'snap') { // доводим выпавшую карточку ровно до середины
      const k = clamp(D.t / 0.35); place(lerp(D.end, STOP * (CW + GAP), out3(k)));
      if (k >= 1 && !D.won) { D.won = 1; const c = D.strip.children[STOP]; c.classList.add('won'); D.strip.classList.add('picked'); Sound.play('bell'); }
      if (D.t > 1.15) { D.phase = 'out'; D.t = 0; reveal(); }
    } else if (D.phase === 'out') { // ворота поднимаются, герой выходит из света
      D.gate = out3(clamp(D.t / 0.7)); D.beam = clamp((D.t - 0.15) / 0.6); D.hero = clamp((D.t - 0.45) / 1.25); D.beam *= 1 - 0.5 * out3(clamp((D.t - 1.5) / 0.5)); D.zoom = out3(clamp((D.t - 0.5) / 1.5));
      if (D.t > 0.5 && (D.step = (D.step || 0) + dt) > 0.3 && D.hero < 1) { D.step = 0; Sound.play('step'); }
      if (Math.random() < dt * 40 * D.beam) D.fx.add({ x: 72 + Math.random() * 48, y: FY - Math.random() * 60, vx: (Math.random() - 0.5) * 14, vy: -6 - Math.random() * 16, life: 1.4, color: D.tone.css, add: 1 });
      if (D.hero >= 1) { D.phase = 'done'; D.t = 0; card(); }
    } else act(dt);
    D.fx.update(dt);
  }
  function reveal() {
    $('.draft').classList.add('gone'); Sound.play('chain'); setTimeout(() => D && Sound.play('doom'), 150);
  }

  // ---------- карточка героя ----------
  function card() {
    const w = D.G, t = D.tone, L = D.o.lines(D.who); D.flash = 1; Sound.play(w.grade === 2 ? 'win' : 'good'); D.fx.ring(96, FY, 70, { color: t.rgb, life: 0.8 }); D.fx.burst(96, FY - 16, 50, { speed: 90, g: 60, colors: [t.css, '#fff4d8'], add: 1, life: 1 });
    $('#ui').innerHTML = `<div class="dr-name g${w.grade}"><div class="big">${w.name}</div></div>
      <div class="dr-full g${w.grade}"><div class="dr-in"><div class="gr">${RULES.GRADES[w.grade]}</div><div class="goal">${w.goal[0].toUpperCase() + w.goal.slice(1)}</div><div class="tie">${w.tie}</div><div class="ab">${L.about}</div>
      <div class="sts">${L.stats.map(([a, b]) => `<div class="st"><span>${a}</span><b>${b}</b></div>`).join('')}</div>
      <button class="primary" id="dGo">Спуститься</button></div><div class="sweep"><b></b></div></div>`;
    const f = $('.dr-full'); if (!calm()) {
      f.animate([{ transform: 'translateX(130px) rotateY(96deg)', opacity: 0 }, { transform: 'translateX(-8px) rotateY(-8deg)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 760, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' });
      f.querySelector('.sweep b').animate([{ transform: 'translateX(-160%) skewX(-18deg)' }, { transform: 'translateX(320%) skewX(-18deg)' }], { duration: 900, delay: 520, fill: 'both', easing: 'ease-out' });
      f.querySelectorAll('.dr-in > *, .st').forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 340, delay: 380 + i * 70, fill: 'backwards', easing: 'ease-out' }));
    }
    $('#dGo').onclick = () => { const go = D.o.onGo; Sound.play('heavy'); D = null; go(); }; $('#dGo').focus({ preventScroll: true });
  }

  // ---------- герой показывает характер ----------
  const ACTS = {
    coward: ['guard', 'guard', 'hurt', 'guard'], brave: ['wind', 'strike', 'strike', 'idle0'], greedy: ['drink', 'idle0', 'drink', 'idle1'], lazy: ['kneel', 'kneel', 'kneel', 'idle1'],
    pilgrim: ['kneel', 'kneel', 'idle0', 'idle1'], crafter: ['heavyWind', 'heavyWind', 'heavyHit', 'heavyHit'], merchant: ['drink', 'idle0', 'drink', 'idle0'], paranoid: ['guard', 'idle0', 'guard', 'idle0'],
  };
  function act() {
    const i = Math.floor(D.t * 1.7), p = ACTS[D.who][i % 4]; if (i === D.beat) return; D.beat = i; const f = D.fx;
    if (D.who === 'brave' && p === 'strike' && i % 4 === 1) { f.arc(106, FY - 18, 27, -2.3, 0.7, { life: 0.25, w: 7 }); Sound.play('swing'); }
    if (D.who === 'crafter' && i % 4 === 2) { f.burst(114, FY - 2, 26, { dir: -1.5, spread: 2, speed: 80, add: 1 }); Sound.play('anvil'); }
    if ((D.who === 'greedy' || D.who === 'merchant') && p === 'drink') f.burst(103, FY - 22, 8, { dir: -1.57, spread: 0.7, speed: 60, colors: ['#ffe08a', '#c9a54e'], floor: FY, life: 1.1 });
    if (D.who === 'pilgrim') f.glow(96, FY - 22, 26, '255,220,140', 0.6, 0.3);
    if (D.who === 'lazy' && p === 'kneel') for (let k = 0; k < 3; k++) f.add({ x: 102 + k * 3, y: FY - 22 - k * 4, vx: 5, vy: -8, life: 1.3, color: '#c9bfe6', delay: k * 0.15 });
    if (D.who === 'coward') f.add({ x: 103, y: FY - 26, vx: 10, vy: -14, g: 60, life: 0.8, color: '#9fd0ff' });
  }
  function draw(g) {
    if (!D) return; const b = bg(), t = D.t, T = D.tone, z = 1 + D.zoom, busy = D.phase === 'spin' || D.phase === 'snap';
    g.save(); g.imageSmoothingEnabled = false;
    if (z > 1) { g.translate(100, 140); g.scale(z, z); g.translate(-100, -140); }
    g.drawImage(b.c, b.x, b.y);
    if (D.beam > 0) { // свет из ворот
      g.save(); g.beginPath(); g.moveTo(70, FY); [[70, 94], [77, 81], [87, 74], [96, 72], [105, 74], [115, 81], [122, 94], [122, FY]].forEach(p => g.lineTo(...p)); g.closePath(); g.clip();
      g.fillStyle = `rgba(${T.rgb},${0.8 * D.beam})`; g.fillRect(68, 70, 58, 82); g.globalCompositeOperation = 'lighter'; glowDisc(g, 96, 118, 44, '255,246,220', 0.8 * D.beam); g.restore();
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) { // лучи веером
        const a = -Math.PI / 2 + (i - 4) * 0.34 + Math.sin(D.fx.rot = (D.fx.rot || 0) + 0.0006) * 0.2 + Math.sin(i * 2.1) * 0.06, r = 190, w = 0.055 + 0.02 * Math.sin(t * 1.7 + i);
        g.fillStyle = `rgba(${T.rgb},${0.085 * D.beam})`; g.beginPath(); g.moveTo(96, 122); g.lineTo(96 + Math.cos(a - w) * r, 122 + Math.sin(a - w) * r); g.lineTo(96 + Math.cos(a + w) * r, 122 + Math.sin(a + w) * r); g.fill();
      }
      glowDisc(g, 96, 120, 78, T.rgb, 0.42 * D.beam); g.fillStyle = `rgba(${T.rgb},${0.11 * D.beam})`; for (let y = 0; y < 30; y++) g.fillRect(Math.round(70 - y * 1.5), FY + y, Math.round(52 + y * 3), 1);
      g.globalCompositeOperation = 'source-over';
    }
    if (D.gate < 1) { // решётка
      const up = Math.round(D.gate * 80); g.save(); g.beginPath(); g.rect(70, 72, 53, FY - 72); g.clip(); g.fillStyle = '#3b373c'; for (let x = 72; x < 122; x += 6) g.fillRect(x, 70 - up, 2, 80); for (let y = 80; y < FY; y += 12) g.fillRect(70, y - up, 53, 2); g.fillStyle = '#77727a'; for (let x = 72; x < 122; x += 6) g.fillRect(x, 70 - up, 1, 80); g.restore();
    }
    if (D.hero > 0) {
      const k = D.hero, s = D.phase === 'done' ? pose() : Sprites.pilgrim('walk' + Math.floor(t * 7) % 4, D.who), sc = 0.62 + 0.38 * k, y = FY - 8 * (1 - k), o = { sx: sc, sy: sc };
      g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(86, y, 20, 2);
      const x = 96 + (D.who === 'coward' && D.phase === 'done' ? Math.floor(t * 16) % 2 : 0), turn = D.who === 'paranoid' && D.phase === 'done' && Math.floor(t * 0.85) % 2 ? -1 : 1; o.sx *= turn;
      drawSprite(g, s, x, y, o);
      if (k < 1) { const img = dark(s); drawSprite(g, s, x, y, Object.assign({ img, alpha: 1 - Math.max(0, k - 0.75) * 4 }, o)); } // пока он в воротах, виден только силуэт
      else if (D.flash > 0.55) drawSprite(g, s, x, y, Object.assign({ img: s.white, alpha: (D.flash - 0.55) * 2.2 }, o));
    }
    D.fx.draw(g); g.restore();
    if (busy) { g.fillStyle = 'rgba(5,3,5,0.5)'; g.fillRect(-VIEW.x, -VIEW.y, VIEW.w, VIEW.h); }
    if (D.flash > 0) { g.globalAlpha = D.flash * 0.3; g.fillStyle = `rgb(${T.rgb})`; g.fillRect(-VIEW.x, -VIEW.y, VIEW.w, VIEW.h); g.globalAlpha = 1; }
  }
  function pose() { const p = ACTS[D.who][Math.floor(D.t * 1.7) % 4]; return p === 'kneel' ? Sprites.kneel(D.who) : Sprites.pilgrim(p, D.who); }
  function dark(s) { if (!s.dark) { const c = document.createElement('canvas'); c.width = s.w; c.height = s.h; const q = c.getContext('2d'); q.drawImage(s.c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#0a0708'; q.fillRect(0, 0, s.w, s.h); s.dark = c; } return s.dark; }
  return { start, stop, update, draw, skip, portrait, resize() { delete Sprites.store.gate; }, get on() { return !!D; }, get state() { return D; } };
})();
