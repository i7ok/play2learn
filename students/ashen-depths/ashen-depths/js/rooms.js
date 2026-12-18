// ===== Сцены комнат: герой входит в пещеру, и на весь экран показывается, что там происходит =====
const Rooms = (() => {
  const HOME = 62, FY = ROOM_FLOOR;
  const lerp = (a, b, t) => a + (b - a) * t, out3 = t => 1 - (1 - t) ** 3, io = t => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2), snd = n => Sound.play(n);
  let A = null;
  const bgOf = (type, tier) => Sprites.get(`room:${type}:${tier}`, () => { const S = roomScene(type, tier), c = document.createElement('canvas'); c.width = S.w; c.height = S.h; render(S, c); return { c, x: S.x0, y: S.y0 }; });
  const resize = () => { for (const k of Object.keys(Sprites.store)) if (k.startsWith('room:')) delete Sprites.store[k]; if (A) A.bg = bgOf(A.type, A.o.tier); };
  // всё тяжёлое готовим заранее, по одной картинке за раз
  function warm(tier) {
    const list = ['cave'].concat(RULES.deck(tier).filter(k => RULES.CARDS[k].kind === 'room')).map(k => () => bgOf(k, tier));
    for (const p in STALKER) list.push(() => Foes.stalker(p, tier));
    for (const p of [0, 1, 2, 3, 'leap']) list.push(() => Foes.skitter(p, tier));
    for (const p in HORNED) list.push(() => Foes.horned(p, tier));
    if (tier) for (const p in BONES) list.push(() => Foes.bones(p, tier));
    return list;
  }

  // o: { type, tool, mark, relic, tier, dmg, gain, heal, dies, from: [x, y], speed(), pop(text, x, y, color, size), onHp(n), onSouls(n), onHeal(n), onTool(), onRelic(), onEnd() }
  function start(o) {
    const type = o.type === 'empty' ? 'cave' : o.type;
    A = { o, type, T: FOE_TONE[o.tier], bg: bgOf(type, o.tier), fx: new FX(), t: 0, waits: [], slow: 1, iris: 0, zoom: 1, zx: 120, zy: 100, dark: 0, red: 0, back: [], foes: [], props: [], hero: { x: -16 - VIEW.x, y: 0, pose: 'walk', flash: 0, trail: 0, alpha: 1, f: 1 }, left: o.dmg };
    play(A);
  }
  const stop = () => { A = null; };
  // проматывает сцену: итоги комнаты игра засчитает сама в onEnd
  function skip() { if (!A) return; const o = A.o; A = null; o.onEnd(); }
  const wait = s => new Promise(res => { if (A) A.waits.push({ left: s, res }); });
  const tween = (s, fn) => new Promise(res => { if (A) A.waits.push({ left: s, total: s, fn, res }); });
  const freeze = async k => { A.slow = k; await wait(0.012); A.slow = 1; };

  function update(dt0) {
    if (!A) return;
    const a = A, dt = dt0 * a.o.speed() * a.slow; a.t += dt;
    const ws = a.waits; a.waits = [];
    for (const w of ws) { w.left -= dt; if (w.fn) w.fn(Math.min(1, 1 - w.left / w.total)); if (w.left <= 0) w.res(); else a.waits.push(w); }
    a.hero.flash -= dt; a.red = Math.max(0, a.red - dt * 2.6); a.foes.forEach(f => { f.flash = (f.flash || 0) - dt; });
    if (Math.random() < dt * 12) a.fx.add({ x: Math.random() * VIEW.w - VIEW.x, y: FY + 16, vx: (Math.random() - 0.5) * 8, vy: -9 - Math.random() * 14, life: 4, color: Math.random() < 0.5 ? '#ff9a45' : '#7a4a30', add: 1 });
    a.fx.update(dt);
  }

  // ---------- рисование ----------
  function ring(g, x, y, r) { // круг ступеньками, в пиксельной сетке
    x = Math.round(x); y = Math.round(y); g.beginPath();
    for (let j = -Math.floor(r); j <= r; j++) { const yy = y + j; if (yy < -VIEW.y - 1 || yy > 181 + VIEW.y) continue; const w = Math.round(Math.sqrt(r * r - j * j)); g.rect(x - w, yy, w * 2 + 1, 1); }
  }
  function draw(g) {
    if (!A || A.iris <= 0) return;
    const h = A.hero, t = A.t, [sx, sy] = A.fx.offset(), [cx, cy] = A.o.from;
    g.save();
    if (A.iris < 1) { const r = 4 + Math.hypot(VIEW.w, VIEW.h) * A.iris * A.iris; ring(g, cx, cy, r + 2); g.fillStyle = '#ffb45a'; g.fill(); ring(g, cx, cy, r); g.clip(); }
    g.fillStyle = '#050406'; g.fillRect(-VIEW.x, -VIEW.y, VIEW.w, VIEW.h); g.imageSmoothingEnabled = false;
    if (A.zoom !== 1) { g.translate(A.zx, A.zy); g.scale(A.zoom, A.zoom); g.translate(-A.zx, -A.zy); }
    g.translate(sx, sy); g.drawImage(A.bg.c, A.bg.x, A.bg.y);
    g.globalCompositeOperation = 'lighter'; glowDisc(g, h.x - 8, FY - 28 + h.y, 62 + Math.sin(t * 11) * 2, '255,150,70', 0.34 * h.alpha); g.globalCompositeOperation = 'source-over';
    for (const f of A.back) f(g, t);
    for (const p of A.props) prop(g, p, t);
    const shadow = (x, w) => { g.fillStyle = 'rgba(0,0,0,0.45)'; for (let j = -2; j <= 2; j++) { const k = Math.round(w * Math.sqrt(1 - j * j / 7)); g.fillRect(Math.round(x) - k, FY + 2 + j, k * 2, 1); } };
    for (const f of A.foes) if (!f.gone) { if ((f.y || 0) > -70) shadow(f.x, f.kind === 'horned' ? 24 : f.kind === 'skitter' ? 9 : f.kind === 'bones' ? 10 : 14); foe(g, f, t); }
    if (h.alpha > 0.4) shadow(h.x, 10);
    hero(g, h, t); A.fx.draw(g); g.restore();
    if (A.iris < 1) return;
    if (A.dark > 0) {
      g.fillStyle = `rgba(4,2,4,${A.dark})`; g.fillRect(-VIEW.x, -VIEW.y, VIEW.w, VIEW.h); g.fillStyle = `rgb(${A.T.eye})`;
      for (const f of A.foes) for (const [a, b] of f.eyes || []) g.fillRect(Math.round(f.x + a), Math.round(FY + (f.y || 0) + b), 2, 1);
    }
    if (A.red > 0.01) { g.globalAlpha = Math.min(0.5, A.red * 0.4); g.drawImage(Battle.redEdge(), -VIEW.x, -VIEW.y); g.globalAlpha = 1; }
  }
  function hero(g, h, t) {
    let p = h.pose;
    if (p === 'idle0') p = Math.sin(t * 3) > 0 ? 'idle0' : 'idle1';
    if (p === 'walk') p = 'walk' + Math.floor(t * 9) % 4;
    const s = p === 'kneel' ? Sprites.kneel() : Sprites.pilgrim(p);
    if (h.trail) for (let i = 1; i <= 5; i++) drawSprite(g, s, h.x - h.trail * i * 6, FY + h.y, { img: s.ghost, alpha: 0.36 - i * 0.06, sx: h.f });
    drawSprite(g, s, h.x, FY + h.y, { img: h.flash > 0 ? s.white : s.c, alpha: h.alpha, sx: h.f });
  }
  function foe(g, f, t) {
    let p = f.pose;
    if (p === 'idle') p = Math.sin(t * 3.4 + f.x) > 0 ? 'idle' : 'idle2';
    if (p === 'run') p = Math.floor(t * 14 + f.x) & 3;
    const s = Foes.get(f.kind, p, A.o.tier), y = FY + (f.y || 0), X = Math.round(f.x + s.ox), Y = Math.round(y + s.oy);
    if (f.thread) { g.fillStyle = 'rgba(200,192,176,0.6)'; g.fillRect(Math.round(f.x), -VIEW.y, 1, Math.max(0, y - 12 + VIEW.y)); }
    if (f.cut !== undefined) { // разрублен: верх улетает, низ падает
      const k = f.cut, m = Math.round(s.h * 0.45); g.globalAlpha = 1 - Math.max(0, k - 0.45) / 0.55;
      g.save(); g.translate(X + s.w / 2 + k * 26, Y + m / 2 - Math.sin(k * 3.1) * 22 + k * k * 46); g.rotate(k * 1.5); g.drawImage(s.c, 0, 0, s.w, m, -s.w / 2, -m / 2, s.w, m); g.restore();
      g.save(); g.translate(X + s.w / 2 - k * 4, Y + s.h); g.rotate(-k * 0.5); g.drawImage(s.c, 0, m, s.w, s.h - m, -s.w / 2, m - s.h, s.w, s.h - m); g.restore();
      g.globalAlpha = 1; return;
    }
    if (f.rise !== undefined && f.rise < 1) { const n = Math.round(s.h * f.rise); if (n > 0) g.drawImage(s.c, 0, 0, s.w, n, X, FY - n, s.w, n); return; } // встаёт из гроба
    if (f.ash !== undefined) { const c = Math.floor(f.ash); if (c < s.h) g.drawImage(s.c, 0, c, s.w, s.h - c, X, Y + c, s.w, s.h - c); return; }
    if (f.trail) for (let i = 1; i <= 4; i++) drawSprite(g, s, f.x + f.trail * i * 8, y, { img: s.ghost, alpha: 0.34 - i * 0.07 });
    if (f.rot) { g.save(); g.translate(Math.round(f.x), Math.round(y - 9)); g.rotate(f.rot); g.drawImage(f.flash > 0 ? s.white : s.c, s.ox, s.oy + 9); g.restore(); return; }
    drawSprite(g, s, f.x + (f.shake ? Math.sin(t * 60) * f.shake : 0), y, { img: f.flash > 0 ? s.white : s.c });
  }
  const toolSprite = k => Sprites.get('tool:' + k, () => bakeSprite((S, x, y) => {
    if (k === 'anvil') { anvil(S, x, y); S.light(x, y - 12, 30, 0.6, [1, 0.6, 0.3]); }
    else if (k === 'ore') { oreSprite(S, x, y, true); oreSprite(S, x + 12, y, false); oreSprite(S, x - 11, y, false); }
    else if (k === 'hide') hideSprite(S, x, y, 2);
    else if (k === 'herbs') { herbSprite(S, x, y, 1.7); S.light(x, y - 10, 26, 0.4, [0.6, 1, 0.5]); }
    else { vaultSprite(S, x, y, true); vaultSprite(S, x + 14, y, false); }
  }, { ambient: [0.85, 0.75, 0.65], rim: [120, 84, 40] }));
  function prop(g, p, t) {
    const glow = (x, y, r, a) => { g.globalCompositeOperation = 'lighter'; glowDisc(g, x, y, r, '255,200,110', a); g.globalCompositeOperation = 'source-over'; };
    if (p.kind === 'chest') {
      const x = p.x + (p.dx || 0), y = FY + (p.y || 0);
      if (p.k === 2) glow(x, y - 14, 40, 0.5 + 0.1 * Math.sin(t * 6));
      drawSprite(g, Sprites.chest(p.k), x, y);
      if (p.chain) {
        for (let i = -13; i <= 13; i++) for (const s of [1, -1]) { g.fillStyle = i & 1 ? '#a8a29c' : '#55504e'; g.fillRect(Math.round(x + i), Math.round(y - 8 + s * i * 0.5), 1, 2); }
        g.fillStyle = '#c9a54e'; g.fillRect(Math.round(x) - 3, Math.round(y) - 10, 6, 6); g.fillStyle = '#2a1c18'; g.fillRect(Math.round(x), Math.round(y) - 8, 1, 3);
      }
    } else if (p.kind === 'icon') { glow(p.x, p.y, 22, 0.7); g.drawImage(Sprites.icon(p.icon), Math.round(p.x - 12), Math.round(p.y + Math.sin(t * 4) * 1.5 - 12), 24, 24); }
    else if (p.kind === 'tool') drawSprite(g, toolSprite(p.tool), p.x, FY, { alpha: p.alpha });
    else if (p.kind === 'spear') { // копьё из пола
      const n = Math.round(34 * p.k); if (n < 1) { g.fillStyle = '#1a1413'; g.fillRect(p.x - 2, FY, 5, 1); return; }
      g.fillStyle = '#5a4632'; g.fillRect(p.x, FY - n, 2, n); g.fillStyle = '#9a9aa4'; g.fillRect(p.x - 1, FY - n - 5, 4, 5); g.fillStyle = '#f0ece0'; g.fillRect(p.x, FY - n - 9, 2, 5); g.fillRect(p.x - 1, FY - n - 5, 1, 4);
    } else if (p.kind === 'lid') { g.save(); g.translate(Math.round(p.x + p.k * 16), Math.round(FY - 11 + p.k * p.k * 9)); g.rotate(p.k * 0.9); g.fillStyle = '#4a4442'; g.fillRect(-15, -3, 30, 4); g.fillStyle = '#938a82'; g.fillRect(-15, -4, 30, 1); g.restore(); }
    else if (p.kind === 'blade') { // маятник
      const L = 112 + VIEW.y, x = p.x + Math.sin(p.a) * L, y = -VIEW.y + 16 + Math.cos(p.a) * L;
      g.fillStyle = '#6a6468'; for (let i = 0; i < 50; i++) g.fillRect(Math.round(lerp(p.x, x, i / 50)), Math.round(lerp(-VIEW.y, y - 8, i / 50)), i & 1 ? 1 : 2, 2);
      g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(-p.a); g.fillStyle = '#4c4a50'; g.fillRect(-4, -10, 8, 8);
      for (let j = 0; j < 14; j++) { const w = Math.round(17 - Math.abs(j - 5) * 0.7 - (j > 8 ? (j - 8) * 1.8 : 0)); g.fillStyle = j > 10 ? '#f4e7cf' : j > 8 ? '#b8b2aa' : '#77727a'; g.fillRect(-w, -3 + j, w * 2, 1); }
      g.restore();
    }
  }

  // ---------- общие движения ----------
  const dust = (x, n = 16) => A.fx.burst(x, FY, n, { spread: 2.2, speed: 60, colors: ['#8a7a68', '#5a4d42', '#3f352e'], life: 0.8, floor: FY + 3 });
  const gore = (x, y, n, dir = -0.4) => {
    A.fx.burst(x, y, n, { dir, spread: 2, speed: 120, colors: A.T.blood, floor: FY + 5, big: 0.4, life: 0.9 });
    A.fx.burst(x, y, n / 3, { speed: 90, add: 1, g: 60, life: 0.35, colors: ['#fff0c8', '#ffb45a'] });
  };
  function hitFoe(f, big) {
    f.flash = 0.09; snd(big ? 'heavy' : 'hit'); gore(f.x - 6, FY + (f.y || 0) - (f.kind === 'horned' ? 42 : f.kind === 'skitter' ? 10 : 26), big ? 46 : 22);
    A.fx.shake(big ? 6 : 3, big ? 0.35 : 0.16); A.fx.glow(f.x, FY - 26, big ? 44 : 26, '255,225,180', 0.14, 1);
  }
  function hurt(n, big) { // герой получает часть урона пещеры
    const h = A.hero; n = Math.min(A.left, n); A.left -= n;
    h.flash = 0.1; h.pose = 'hurt'; A.red = big ? 1.6 : 1; snd('hurt');
    A.fx.burst(h.x, FY - 16 + h.y, big ? 40 : 22, { dir: Math.PI, spread: 1.7, speed: 100, colors: ['#8a1a15', '#5a1111', '#c0392b'], floor: FY + 4, life: 0.9 }); A.fx.shake(big ? 7 : 4, big ? 0.4 : 0.22);
    if (n > 0) { A.o.pop('−' + n, h.x, FY - 48, '#f0705a', big ? 52 : 38); A.o.onHp(n); }
  }
  const slash = (x, big, flip) => { snd(big ? 'bigswing' : 'swing'); A.fx.arc(x, FY - 20, big ? 36 : 27, flip ? 0.9 : -2.3, flip ? -2.1 : 0.7, { life: big ? 0.3 : 0.2, w: big ? 13 : 7, color: big ? '255,214,150' : '255,240,220' }); };
  const charge = n => A.fx.gather(A.hero.x - 6, FY - 36, n, 30, '#ffc070');
  function souls(x0, y0 = FY - 24) { // души летят в фонарь
    const h = A.hero, n = A.o.gain; if (n <= 0) return; snd('soul');
    for (let i = 0; i < Math.min(70, 14 + n / 5); i++) {
      const x = x0 + (Math.random() - 0.5) * 40, y = y0 + (Math.random() - 0.5) * 34, l = 0.5 + Math.random() * 0.5;
      A.fx.add({ x, y, vx: (h.x - 9 - x) / l, vy: (FY - 30 - y) / l, life: l, color: ['#ffd080', '#fff0c8', '#ffb45a'][i % 3], add: 1, size: i % 4 ? 1 : 2 });
    }
    A.fx.glow(h.x - 9, FY - 30, 34, '255,200,110', 0.8, 0.7); A.o.pop('+' + n, h.x + 26, FY - 72, '#f0c07a', 44); A.o.onSouls(n);
  }
  const zoomOut = (z, d) => tween(d, k => { A.zoom = 1 + z * (1 - k); });
  async function cutDown(f) { // добивание: разрубает пополам, потом остаётся пепел
    f.cut = 0; A.slow = 0.22; A.zx = f.x; A.zy = FY - 30; snd('heavy'); gore(f.x, FY - 26, 60, -0.8); A.fx.ring(f.x, FY + 2, 60, { life: 0.6 });
    await tween(0.07, k => { A.zoom = 1 + 0.12 * k; }); A.slow = 1; zoomOut(0.12, 0.4);
    tween(0.85, k => { f.cut = k; f.gone = k === 1; });
    for (let i = 0; i < 26; i++) A.fx.add({ x: f.x - 16 + Math.random() * 32, y: FY - Math.random() * 40, vx: Math.random() * 30, vy: -12 - Math.random() * 26, life: 0.9 + Math.random(), color: Math.random() < 0.25 ? '#ffb45a' : '#5a4d42', delay: 0.2 });
    await wait(0.3);
  }
  const go = (x, d, pose = 'walk') => { const h = A.hero, x0 = h.x, run = pose !== 'walk'; h.pose = pose; h.trail = run ? Math.sign(x - x0) : 0; return tween(d, k => { h.x = lerp(x0, x, run ? out3(k) : k); if (k === 1) h.trail = 0; }); };
  const move = (f, x, y, d, e = io) => { const a = f.x, b = f.y || 0; return tween(d, k => { f.x = lerp(a, x, e(k)); f.y = lerp(b, y, e(k)); }); };

  // ---------- комнаты ----------
  async function den() { // упырь прыгает из норы или с потолка
    const h = A.hero, n = A.left, top = Math.random() < 0.45, f = { kind: 'stalker', x: 196, pose: 'crouch', eyes: [[-18, -25], [-14, -25]] };
    if (top) Object.assign(f, { y: -190, x: 128, pose: 'leap', eyes: null });
    A.foes.push(f); A.dark = 0.6;
    await go(HOME, 0.5); h.pose = 'guard'; snd('roar');
    if (top) {
      await wait(0.2); tween(0.2, k => { A.dark = 0.6 * (1 - k); }); await move(f, 104, 0, 0.26, k => k * k);
      snd('slam'); dust(f.x, 30); A.fx.shake(6, 0.3); f.pose = 'roar'; await wait(0.22);
    } else {
      f.pose = 'roar'; f.eyes = [[-13, -48], [-9, -48]]; A.fx.shake(3, 0.5); await tween(0.42, k => { A.dark = 0.6 * (1 - k); }); f.eyes = null;
      f.pose = 'crouch'; await wait(0.12); f.pose = 'leap'; f.trail = 1; await tween(0.26, k => { f.x = lerp(196, 92, k); f.y = -40 * Math.sin(k * 3.14); }); f.trail = 0;
    }
    f.pose = 'claw'; f.y = 0; A.fx.arc(f.x - 18, FY - 22, 26, -1.2, -4, { life: 0.22, w: 6, color: A.T.hot }); hurt(n, n > 20); await freeze(0.15); await go(HOME - 14, 0.12, 'hurt');
    h.pose = 'wind'; await wait(0.12); await go(f.x - 24, 0.12, 'wind'); h.pose = 'strike'; slash(h.x + 10); hitFoe(f); f.pose = 'hurt'; await freeze(0.12); await move(f, f.x + 12, 0, 0.12); await wait(0.08);
    await go(f.x - 22, 0.12, 'wind'); h.pose = 'strike'; slash(h.x + 10, false, true); hitFoe(f); await freeze(0.12); await move(f, f.x + 10, 0, 0.12); await wait(0.08);
    h.pose = 'heavyWind'; charge(24); await wait(0.24); await go(f.x - 20, 0.1, 'heavyWind'); h.pose = 'heavyHit'; slash(h.x + 8, true); await cutDown(f);
    h.pose = 'idle0'; souls(f.x); await wait(0.5);
  }
  async function nest() { // три костяных паука спускаются с потолка
    const h = A.hero, n = A.left, third = Math.ceil(n / 3), xs = [118, 152, 184], F = xs.map((x, i) => ({ kind: 'skitter', x, y: -160 - i * 22, pose: 'run', thread: 1 })), [f, a, b] = F;
    A.foes.push(...F); await go(HOME, 0.5); h.pose = 'guard'; snd('chain');
    await Promise.all(F.map((q, i) => move(q, q.x, 0, 0.36 + i * 0.1, k => k * k).then(() => { q.thread = 0; dust(q.x, 8); snd('step'); }))); await wait(0.12);
    // первый прыгает и получает встречный удар
    f.pose = 'leap'; f.trail = 1; await tween(0.2, k => { f.x = lerp(xs[0], h.x + 14, k); f.y = -26 * Math.sin(k * 3.1) - 8 * k; }); f.trail = 0; hurt(third); await freeze(0.14);
    h.pose = 'strike'; slash(h.x + 8); hitFoe(f); await tween(0.24, k => { f.x = lerp(h.x + 14, 250, k); f.y = -8 - 60 * k; f.rot = k * 7; f.gone = k === 1; });
    // двое разом, герой отвечает круговым ударом
    snd('rot'); await Promise.all([move(a, h.x + 26, 0, 0.26, k => k), move(b, h.x + 46, 0, 0.3, k => k)]);
    a.pose = 'leap'; await tween(0.13, k => { a.x = lerp(h.x + 26, h.x + 10, k); a.y = -14 * k; }); hurt(third);
    b.pose = 'leap'; await tween(0.14, k => { b.x = lerp(h.x + 46, h.x + 18, k); b.y = -22 * k; }); hurt(n); await freeze(0.16);
    h.pose = 'heavyWind'; charge(26); await wait(0.2); h.pose = 'heavyHit'; snd('bigswing');
    A.fx.arc(h.x, FY - 14, 38, -3.1, 3.1, { life: 0.4, w: 13, color: '255,224,160', sy: 0.5 }); A.fx.ring(h.x, FY, 70, { life: 0.5 }); hitFoe(a, true); hitFoe(b, true);
    A.slow = 0.25; await wait(0.05); A.slow = 1; const ax = a.x, bx = b.x;
    await tween(0.46, k => { a.x = lerp(ax, 170, out3(k)); a.y = -14 - 50 * Math.sin(k * 3.14); a.rot = k * 9; b.x = lerp(bx, 214, out3(k)); b.y = -20 - 70 * Math.sin(k * 3.14); b.rot = k * 11; });
    for (const q of [a, b]) { q.gone = true; A.fx.burst(q.x, FY - 8, 26, { speed: 80, colors: ['#d2c6a8', '#8c816d', ...A.T.blood], floor: FY + 3, life: 0.9 }); }
    snd('hit'); h.pose = 'idle0'; souls(180); await wait(0.5);
  }
  async function elite() { // рогатый зверь: рёв, два размашистых удара, прыжок героя
    const h = A.hero, n = A.left, f = { kind: 'horned', x: 172, pose: 'fall', eyes: [[-24, -45], [-19, -45]] };
    A.foes.push(f); A.dark = 0.75; snd('doom');
    await go(HOME, 0.55); h.pose = 'guard'; await wait(0.2); f.pose = 'idle'; f.eyes = [[-16, -73], [-11, -73]]; snd('step'); await wait(0.25);
    f.pose = 'roar'; f.shake = 1; f.eyes = [[-6, -79], [-1, -79]]; snd('roar'); A.fx.shake(6, 0.7); A.zx = 172; A.zy = 80;
    tween(0.6, k => { A.dark = 0.75 * (1 - k); A.zoom = 1 + 0.16 * Math.sin(k * Math.PI); });
    for (let i = 0; i < 3; i++) { A.fx.ring(164, FY - 72, 60 + i * 26, { life: 0.5, color: A.T.hot, sy: 0.9 }); await wait(0.16); }
    A.fx.burst(160, FY - 70, 30, { dir: Math.PI, spread: 1, speed: 120, g: 0, colors: ['#8a7a64', '#6a5a4a'], life: 0.8 }); await wait(0.2); f.shake = 0; f.eyes = null; A.zoom = 1;
    const claw = () => { f.pose = 'swing'; snd('bigswing'); A.fx.arc(f.x - 14, FY - 46, 58, -1.4, -4.3, { life: 0.3, w: 15, color: A.T.hot }); };
    f.pose = 'wind'; await move(f, 132, 0, 0.26); A.fx.gather(f.x + 14, FY - 88, 18, 24, '#ff7a4a'); await wait(0.16); claw(); hurt(Math.ceil(n / 2), true); dust(h.x, 24); await freeze(0.12);
    await tween(0.22, k => { h.x = lerp(HOME, 34, out3(k)); h.y = -16 * Math.sin(k * Math.PI); }); h.y = 0; h.pose = 'kneel'; await wait(0.16);
    f.pose = 'wind'; await move(f, 106, 0, 0.2); claw(); hurt(n); await freeze(0.16);
    h.pose = 'guard'; h.trail = 1; await tween(0.2, k => { h.x = lerp(34, 150, k); }); h.trail = 0; f.pose = 'idle'; // проскальзывает за спину
    h.f = -1; h.pose = 'strike'; snd('swing'); A.fx.arc(h.x - 10, FY - 24, 27, -0.8, -3.8, { life: 0.2, w: 7, color: '255,240,220' }); hitFoe(f); f.pose = 'hurt'; await freeze(0.12); await wait(0.1);
    h.trail = -1; h.pose = 'air'; snd('bigswing'); await tween(0.28, k => { h.x = lerp(150, 66, k); h.y = -84 * Math.sin(k * Math.PI); if (k > 0.5) h.f = 1; }); h.trail = 0; h.y = 0; dust(h.x, 18); f.pose = 'idle';
    h.pose = 'heavyWind'; charge(44); A.fx.glow(h.x, FY - 30, 40, '255,190,110', 0.4, 0.8); await wait(0.3);
    h.trail = 1; h.pose = 'air'; await tween(0.2, k => { h.x = lerp(66, 80, k); h.y = -58 * Math.sin(k * Math.PI / 2); }); await tween(0.09, k => { h.y = -58 * (1 - k); h.x = 80 + 6 * k; }); h.y = 0; h.trail = 0;
    h.pose = 'heavyHit'; slash(h.x + 4, true); hitFoe(f, true); f.pose = 'fall'; A.fx.ring(h.x + 14, FY + 2, 90, { life: 0.6 }); dust(h.x + 16, 40);
    A.slow = 0.2; A.zx = f.x; A.zy = FY - 36; await tween(0.07, k => { A.zoom = 1 + 0.18 * k; }); A.slow = 1; A.fx.glow(f.x, FY - 40, 120, '255,240,210', 0.16, 1);
    const s = Foes.horned('fall', A.o.tier), d = s.c.getContext('2d').getImageData(0, 0, s.w, s.h).data; let row = 0; f.ash = 0; snd('win'); // рассыпается пеплом
    await tween(0.95, k => {
      A.zoom = 1.18 - 0.18 * k; f.ash = k * s.h;
      for (; row < f.ash && row < s.h; row++) for (let x = row % 2; x < s.w; x += 2) {
        const i = (row * s.w + x) * 4;
        if (d[i + 3] > 80) A.fx.add({ x: f.x + s.ox + x, y: FY + s.oy + row, vx: 6 + Math.random() * 30, vy: -12 - Math.random() * 34, g: -8, life: 0.6 + Math.random(), color: Math.random() < 0.2 ? '#ffb45a' : `rgb(${d[i]},${d[i + 1]},${d[i + 2]})` });
      }
    });
    A.zoom = 1; f.gone = true; h.pose = 'idle0'; souls(f.x, FY - 40); await wait(0.55);
  }
  async function hoard() { // тайник под маятником
    const h = A.hero, c = { kind: 'chest', x: 170, y: -12, k: 0 }, b = { kind: 'blade', x: 128, a: -1.5 }; A.props.push(c, b);
    await go(144, 0.85); h.pose = 'kneel'; await wait(0.2); c.k = 1; snd('chest'); await wait(0.18); snd('chain'); snd('bigswing');
    await tween(0.3, k => { b.a = lerp(-1.5, 0.12, k * k); }); hurt(A.left); await freeze(0.14); tween(0.6, k => { b.a = lerp(0.12, 1.5, out3(k)); }); await go(130, 0.18, 'hurt'); await wait(0.12);
    c.k = 2; snd('good'); A.fx.burst(170, FY - 28, 60, { dir: -1.57, spread: 1.5, speed: 95, colors: ['#ffe08a', '#ffb45a', '#c9a54e', '#fff4d0'], add: 1, floor: FY + 4, life: 1.1 });
    A.fx.ring(170, FY - 24, 46, { color: '255,210,120', sy: 0.8 }); A.fx.glow(170, FY - 24, 60, '255,210,120', 0.7, 1); h.pose = 'idle0'; souls(170, FY - 34); await wait(0.65);
  }
  async function shrine() {
    const h = A.hero; let on = 0;
    A.back.push((g, t) => { // лучи из окна
      g.globalCompositeOperation = 'lighter'; glowDisc(g, 160, FY - 76, 46, '255,210,130', (0.45 + 0.05 * Math.sin(t * 3)) * on);
      for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(255,214,130,${0.09 * on})`; const x = 138 + i * 7 + Math.sin(t + i) * 4; for (let y = -VIEW.y; y < FY; y++) g.fillRect(Math.round(x - (y + 40) * 0.16), y, 3, 1); }
      g.globalCompositeOperation = 'source-over';
    });
    await go(122, 0.8); h.pose = 'kneel'; snd('bell'); await tween(0.4, k => { on = k; }); snd('drink');
    tween(0.8, () => { for (let i = 0; i < 2; i++) A.fx.add({ x: h.x - 16 + Math.random() * 32, y: FY, vy: -34 - Math.random() * 20, life: 1.1, color: Math.random() < 0.5 ? '#ffe6a8' : '#a8d48f', add: 1 }); });
    await wait(0.35); if (A.o.heal > 0) { A.o.pop('+' + A.o.heal, h.x, FY - 46, '#a8d48f', 46); A.o.onHeal(A.o.heal); } else A.o.pop('здоров', h.x, FY - 46, '#a8d48f', 30);
    A.fx.glow(h.x, FY - 14, 44, '190,235,150', 0.8, 0.9); await wait(0.6); h.pose = 'idle0';
  }
  async function trap() { // плита под ногой, и по полу бежит волна копий
    const h = A.hero, n = A.left, sp = Array.from({ length: 9 }, (_, i) => ({ kind: 'spear', x: 100 + i * 12, k: 0 })); A.props.push(...sp);
    await go(88, 0.75); snd('click'); h.pose = 'guard'; A.fx.shake(2, 0.2); dust(h.x, 8); A.zx = h.x; A.zy = FY - 10; tween(0.3, k => { A.zoom = 1 + 0.1 * k; }); await wait(0.34); snd('chain'); zoomOut(0.1, 0.25);
    const wave = (async () => { for (const s of sp) { tween(0.1, k => { s.k = k; }); dust(s.x, 5); snd('swing'); await wait(0.055); } })();
    h.pose = 'air'; h.trail = 1; const x0 = h.x; tween(0.5, k => { h.x = lerp(x0, 150, k); h.y = -62 * Math.sin(k * Math.PI * 0.82); }); await wave; await wait(0.03);
    hurt(n, n > 22); await freeze(0.16); h.trail = 0; const y1 = h.y; await tween(0.2, k => { h.x = lerp(150, 214, k); h.y = lerp(y1, 0, k * k); }); h.y = 0; snd('slam'); dust(h.x, 22); h.pose = 'kneel'; A.fx.shake(3, 0.2);
    await wait(0.25); snd('chain'); await tween(0.35, k => { sp.forEach(s => { s.k = 1 - k; }); }); h.pose = 'idle0'; await wait(0.2);
  }
  async function spring() { // чаша с душами: они кружат вокруг героя и входят в фонарь
    const h = A.hero; let on = 0;
    A.back.push((g, t) => { g.globalCompositeOperation = 'lighter'; glowDisc(g, 168, FY - 8, 58, '90,230,205', (0.3 + 0.06 * Math.sin(t * 2.4)) * (0.5 + on)); for (let i = 0; i < 9; i++) { const a = t * (0.9 + i * 0.07) + i * 0.7, r = 10 + i * 2 + on * 14; g.fillStyle = i % 2 ? '#bff5ea' : '#6ad8c4'; const x = lerp(168, h.x, on * 0.7) + Math.cos(a) * r, y = FY - 16 - on * 10 + Math.sin(a) * r * 0.42 - i; g.fillRect(Math.round(x), Math.round(y), 2, 2); g.globalAlpha = 0.4; g.fillRect(Math.round(x - Math.sin(a) * -3), Math.round(y + 1), 1, 2); g.globalAlpha = 1; } g.globalCompositeOperation = 'source-over'; });
    await go(136, 0.9); h.pose = 'kneel'; snd('bell'); await tween(0.7, k => { on = k; if (Math.random() < 0.6) A.fx.add({ x: 150 + Math.random() * 36, y: FY - 6, vy: -20 - Math.random() * 26, life: 1, color: '#8df0dc', add: 1 }); });
    A.fx.glow(h.x, FY - 18, 50, '120,240,215', 0.8, 0.9); A.fx.ring(h.x, FY, 56, { color: '140,240,220', life: 0.7 }); souls(160, FY - 22); tween(0.4, k => { on = 1 - k; }); await wait(0.55); h.pose = 'idle0'; await wait(0.25);
  }
  async function crypt() { // крышки сползают, из гробов встают двое костяных стражей
    const h = A.hero, n = A.left, half = Math.ceil(n / 2), L = [{ kind: 'lid', x: 138, k: 0 }, { kind: 'lid', x: 196, k: 0 }], a = { kind: 'bones', x: 138, pose: 'idle', rise: 0 }, b = { kind: 'bones', x: 196, pose: 'idle', rise: 0 };
    A.props.push(...L); A.foes.push(a, b); A.dark = 0.35; await go(HOME, 0.55); h.pose = 'guard'; snd('slam'); A.fx.shake(3, 0.4);
    await Promise.all(L.map((q, i) => wait(i * 0.16).then(() => tween(0.32, k => { q.k = k; }))).concat([a, b].map((f, i) => wait(0.2 + i * 0.16).then(() => tween(0.5, k => { f.rise = out3(k); if (Math.random() < 0.4) dust(f.x, 2); })))));
    a.rise = b.rise = undefined; tween(0.3, k => { A.dark = 0.35 * (1 - k); }); snd('roar'); a.pose = b.pose = 'wind'; await wait(0.24);
    await move(a, 88, 0, 0.26); a.pose = 'strike'; A.fx.arc(a.x - 12, FY - 24, 26, -1, -3.8, { life: 0.2, w: 6, color: '200,225,255' }); snd('block'); A.fx.burst(h.x + 9, FY - 20, 26, { dir: 0, spread: 1.6, speed: 90, colors: ['#fff4d8', '#b8d4ff'], add: 1, life: 0.35 }); await freeze(0.12); // первый удар герой отбивает
    h.pose = 'strike'; slash(h.x + 10); hitFoe(a); a.pose = 'hurt'; await freeze(0.1); await move(a, 108, 0, 0.14);
    b.trail = 1; b.pose = 'wind'; await move(b, h.x + 24, 0, 0.26); b.trail = 0; b.pose = 'strike'; A.fx.arc(b.x - 14, FY - 24, 28, -1, -4, { life: 0.22, w: 7, color: '200,225,255' }); hurt(half); await freeze(0.14);
    a.pose = 'wind'; await go(HOME - 12, 0.12, 'hurt'); await move(a, h.x + 34, 0, 0.16); a.pose = 'strike'; hurt(n, n > 24); await freeze(0.14);
    h.pose = 'heavyWind'; charge(34); await wait(0.28); await go(h.x + 12, 0.1, 'heavyWind'); h.pose = 'heavyHit'; A.fx.arc(h.x + 12, FY - 18, 44, -2.4, 1, { life: 0.34, w: 14, color: '255,226,170' }); snd('bigswing'); hitFoe(b, true); b.gone = true; scatter(b); await cutDown(a); scatter(a);
    h.pose = 'idle0'; souls(120); await wait(0.5);
  }
  const scatter = f => { for (let i = 0; i < 34; i++) A.fx.add({ x: f.x - 8 + Math.random() * 16, y: FY - Math.random() * 38, vx: 20 + Math.random() * 90, vy: -40 - Math.random() * 90, g: 260, life: 1.1, size: i % 3 ? 1 : 2, color: ['#d8ccb0', '#a89d84', '#8c816d'][i % 3], floor: FY + 4 }); };
  async function altar() { // герой платит кровью, камень отдаёт души
    const h = A.hero; let on = 0;
    A.back.push((g, t) => { if (on <= 0) return; g.globalCompositeOperation = 'lighter'; glowDisc(g, 168, FY - 24, 60, '255,50,30', 0.5 * on); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + t * 0.6, r = 30; g.fillStyle = `rgba(255,90,60,${0.9 * on})`; g.fillRect(Math.round(168 + Math.cos(a) * r), Math.round(FY - 44 + Math.sin(a) * r * 0.9), i % 3 ? 1 : 2, i % 3 ? 1 : 2); } for (let y = -VIEW.y; y < FY - 22; y++) { const w = 3 + 3 * Math.sin(y * 0.3 + t * 9); g.fillStyle = `rgba(255,70,40,${0.16 * on})`; g.fillRect(Math.round(168 - w), y, Math.round(w * 2), 1); } g.globalCompositeOperation = 'source-over'; });
    await go(132, 0.9); h.pose = 'kneel'; snd('bell'); await wait(0.35); h.pose = 'guard'; await wait(0.18); hurt(A.left); h.pose = 'kneel';
    for (let i = 0; i < 46; i++) { const l = 0.4 + Math.random() * 0.4, x = h.x + Math.random() * 8, y = FY - 8 - Math.random() * 14; A.fx.add({ x, y, vx: (168 - x) / l, vy: (FY - 26 - y) / l, life: l, color: ['#e0402c', '#8a1a15', '#ff7a5a'][i % 3], size: i % 4 ? 1 : 2, delay: i * 0.006 }); }
    await wait(0.45); snd('doom'); A.fx.shake(3, 0.5); await tween(0.45, k => { on = k; }); A.fx.ring(168, FY - 24, 70, { color: '255,90,60', sy: 0.8 }); souls(168, FY - 40); tween(0.5, k => { on = 1 - k; }); await wait(0.7); h.pose = 'idle0';
  }
  async function tool(k) {
    const h = A.hero, x = Math.max(h.x + 34, 150), p = { kind: 'tool', tool: k, x, alpha: 0 }; A.props.push(p);
    tween(0.3, q => { p.alpha = q; }); await go(x - 26, Math.abs(x - 26 - h.x) / 110 + 0.1); h.pose = k === 'anvil' ? 'heavyHit' : 'kneel';
    snd('anvil'); A.fx.burst(x, FY - 14, 46, { dir: -1.4, spread: 2.2, speed: 100, colors: ['#ffe6a8', '#ffb45a', '#ff7a2a'], add: 1, floor: FY + 3 }); A.fx.glow(x, FY - 14, 50, '255,190,110', 0.5, 1); A.fx.shake(3, 0.2); A.fx.gather(h.x, FY - 18, 30, 34, '#ffc070');
    A.o.pop({ anvil: 'время +1', ore: 'клинок −20%', vault: 'вес +2', hide: 'щит легче', herbs: 'фляги без времени' }[k], x, FY - 44, '#f0c07a', 32); A.o.onTool(); await wait(0.75); h.pose = 'idle0';
  }
  async function relic() { // сундук на цепях: падает, цепи рвутся, оковы взлетают
    const h = A.hero, x = 190, y0 = -130 - VIEW.y, c = { kind: 'chest', x, y: y0, k: 0, chain: 1 }; A.props = [c]; snd('chain');
    await tween(0.3, k => { c.y = y0 * (1 - k * k); }); snd('slam'); A.fx.shake(6, 0.3); dust(x, 36);
    await go(x - 24, Math.abs(x - 24 - h.x) / 120 + 0.1); h.pose = 'heavyWind'; await wait(0.14); h.pose = 'heavyHit'; slash(h.x + 8, true); snd('chain'); c.chain = 0;
    A.fx.burst(x, FY - 9, 40, { speed: 110, colors: ['#a8a29c', '#c9a54e', '#55504e'], floor: FY + 3 }); await freeze(0.14); for (const d of [2, -2, 1, 0]) { c.dx = d; await wait(0.04); }
    h.pose = 'kneel'; c.k = 1; snd('chest'); await wait(0.28); c.k = 2; snd('good'); A.zx = x; A.zy = FY - 30; tween(0.5, k => { A.zoom = 1 + 0.12 * Math.sin(k * Math.PI); if (k === 1) A.zoom = 1; });
    A.fx.glow(x, FY - 18, 90, '255,210,120', 0.9, 1); A.fx.ring(x, FY - 16, 70, { color: '255,220,140', sy: 0.7, life: 0.7 }); A.fx.burst(x, FY - 14, 90, { dir: -1.57, spread: 1.8, speed: 110, colors: ['#ffe6a8', '#ffb45a', '#fff4d0'], add: 1, floor: FY + 3, life: 1.2 });
    const i = { kind: 'icon', icon: 'omen', x, y: FY - 12 }; A.props.push(i); tween(0.5, k => { i.y = FY - 12 - 38 * out3(k); });
    A.o.pop(A.o.relicText, x, FY - 76, '#ffe0a0', 36); A.o.onRelic(); h.pose = 'idle0'; await wait(1.1);
  }
  async function dies() {
    const h = A.hero; h.pose = 'kneel'; snd('lose');
    for (let i = 0; i < 80; i++) A.fx.add({ x: h.x - 10 + Math.random() * 20, y: FY - Math.random() * 26, vx: -6 - Math.random() * 20, vy: -10 - Math.random() * 24, life: 1 + Math.random() * 1.4, color: Math.random() < 0.2 ? '#ff9a45' : '#5a5048' });
    await tween(1.4, k => { h.alpha = 1 - k; A.dark = k * 0.8; });
  }
  async function play(a) {
    const o = a.o, part = { den, nest, elite, hoard, shrine, trap, spring, crypt, altar }[o.type];
    tween(0.42, k => { a.iris = Math.max(0.01, k); }); snd('bigswing'); await wait(0.2);
    if (o.mark) o.pop({ curse: 'проклятие: урон ×2', ward: 'оберег: урон ×½', plenty: 'жила: души ×2', horn: 'рог: +2 врага' }[o.mark], 190, 34, { curse: '#ff7a66', ward: '#9fc8ff', plenty: '#ffd67a', horn: '#ece0c4' }[o.mark], 30);
    if (part) await part(); else await go(HOME, 0.4);
    if (o.dies) await dies(); else { if (o.tool) await tool(o.tool); if (o.relic) await relic(); }
    await tween(0.34, k => { a.iris = Math.max(0.01, 1 - k); });
    if (A === a) { A = null; o.onEnd(); }
  }
  return { start, stop, skip, warm, resize, update, draw, get on() { return !!A; }, get state() { return A; } };
})();
