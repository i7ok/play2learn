// ===== Сцена боя с боссом: показывает план из js/duel.js и даёт тратить знамения =====
const ARENAS = [
  { scene: () => sceneFight(true), floor: 150, lights: [[18, 146, 20], [190, 146, 18], [304, 146, 20], [25, 100, 10], [117, 100, 10], [209, 100, 10]] },
  { scene: () => sceneElite(true), floor: 156, lights: [[14, 130, 34], [306, 130, 34]] },
  { scene: () => sceneBoss(true), floor: 160, lights: [[134, 156, 22], [160, 156, 16], [286, 156, 20], [306, 156, 18]] },
];

const Battle = (() => {
  let B = null;
  const HOME = 80; // где стоит герой
  const $ = s => document.querySelector(s);
  const lerp = (a, b, t) => a + (b - a) * t, easeOut = t => 1 - (1 - t) ** 3, easeIn = t => t * t * t, inOut = t => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
  const snd = n => Sound.play(n);

  // o: { tier, hero, boss, weak, moves, root, floats, omens(), onOmen(good), speed(), setSpeed(v), note(html), onPlan(), onEnd(win, timeout) }
  function start(o) {
    const st = DUEL.heroStats(o.hero, o.boss, o.weak), A = ARENAS[o.tier], art = BOSS_ART[o.tier];
    B = {
      o, st, A, art, FY: A.floor, cam: A.floor - 142 - VIEW.y + 2, fx: new FX(), moves: o.moves.slice(), shackled: {},
      hero: { x: -20, y: 0, pose: 'idle0', flash: 0, alpha: 1 }, boss: { x: art.x, y: 0, f: 0, mode: '', flash: 0, alpha: 1 },
      hp: 100, en: DUEL.STMAX, fl: st.charges, bhp: o.boss.hp, t: 0, phase: 'intro', note: '', clock: 0, waits: [], slow: 1, dark: 1, zoom: 1, zx: 160, zy: 90, red: 0,
    };
    B.arena = arena(o.tier);
    buildHud(); recount(); hud();
    intro(B);
    return B;
  }
  // арена чуть больше экрана, чтобы при тряске не было видно краёв
  function arena(tier) {
    return Sprites.get('arena:' + tier, () => { let S = ARENAS[tier].scene(); S = S.S || S; const c = document.createElement('canvas'); c.width = S.w; c.height = S.h; render(S, c); return { c, x: S.x0, y: S.y0 }; });
  }
  function resize() { // размер окна поменялся: фон и камеру пересчитать
    for (let t = 0; t < 3; t++) delete Sprites.store['arena:' + t];
    delete Sprites.store.redEdge;
    if (B) { B.arena = arena(B.o.tier); B.cam = B.A.floor - 142 - VIEW.y + 2; }
  }
  const stop = () => { B = null; };

  // ---------- время сцены: ожидания живут внутри кадра, поэтому ускорение и замедление действуют на всё ----------
  const wait = s => new Promise(res => B.waits.push({ left: s, res }));
  const tween = (s, fn) => new Promise(res => B.waits.push({ left: s, total: s, fn, res }));
  function update(dt0) {
    if (!B) return;
    const dt = dt0 * B.o.speed() * B.slow; B.clock += dt;
    const ws = B.waits; B.waits = [];
    for (const w of ws) {
      w.left -= dt;
      if (w.fn) w.fn(Math.min(1, 1 - w.left / w.total));
      if (w.left <= 0) w.res(); else B.waits.push(w);
    }
    B.hero.flash = Math.max(0, B.hero.flash - dt); B.boss.flash = Math.max(0, B.boss.flash - dt); B.red = Math.max(0, B.red - dt * 1.6);
    if (Math.random() < dt * 9) B.fx.add({ x: Math.random() * VIEW.w - VIEW.x, y: B.FY + 10, vx: (Math.random() - 0.5) * 10, vy: -12 - Math.random() * 16, life: 3 + Math.random() * 3, color: Math.random() < 0.5 ? '#ff9a45' : '#8a4a2a', add: 1 });
    B.fx.update(dt);
  }

  // ---------- рисование ----------
  function draw(g) {
    if (!B) return;
    const t = B.clock, [sx, sy] = B.fx.offset();
    g.imageSmoothingEnabled = false;
    g.fillStyle = '#050406'; g.fillRect(-VIEW.x, -VIEW.y, VIEW.w, VIEW.h);
    g.save();
    if (B.zoom !== 1) { g.translate(B.zx, B.zy); g.scale(B.zoom, B.zoom); g.translate(-B.zx, -B.zy); }
    g.translate(sx, sy - B.cam);
    g.drawImage(B.arena.c, B.arena.x, B.arena.y);
    g.globalCompositeOperation = 'lighter';
    for (const [x, y, r] of B.A.lights) glowDisc(g, x, y, r * (0.9 + 0.12 * Math.sin(t * 9 + x) + 0.08 * Math.sin(t * 23 + y)), '255,140,60', 0.28);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = 'rgba(0,0,0,0.45)';
    const shadow = (x, w) => { for (let j = -2; j <= 2; j++) { const k = Math.round(w * Math.sqrt(1 - j * j / 7)); g.fillRect(Math.round(x) - k, B.FY + 2 + j, k * 2, 1); } };
    if (B.hero.alpha > 0.4) shadow(B.hero.x, 11 * (1 + B.hero.y / 80));
    if (B.boss.alpha > 0.2 && B.cut === undefined) shadow(B.boss.x, 34);
    drawBoss(g, t); drawHero(g, t);
    B.fx.draw(g);
    g.restore();
    if (B.dark > 0) { g.fillStyle = `rgba(4,2,4,${B.dark})`; g.fillRect(-VIEW.x, -VIEW.y, VIEW.w, VIEW.h); if (B.eyes) bossEyes(g); }
    // красная кромка: свежая рана или мало здоровья
    const low = B.hp < 35 && B.phase !== 'over' ? 0.5 + 0.2 * Math.sin(t * 5) : 0, red = Math.max(B.red, low);
    if (red > 0.01) { g.globalAlpha = Math.min(0.75, red * 0.5); g.drawImage(redEdge(), -VIEW.x, -VIEW.y); g.globalAlpha = 1; }
  }
  // овальная кромка с дизерингом, рисуется один раз
  const redEdge = () => Sprites.get('redEdge', () => {
    const c = document.createElement('canvas'); const w = VIEW.w, h = VIEW.h; c.width = w; c.height = h; const q = c.getContext('2d'), img = q.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const d = Math.hypot((x - w / 2) / (w * 0.556), (y - h / 2 + 17) / (h * 0.511)), v = Math.max(0, Math.min(1, (d - 0.72) / 0.5)), t = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16, i = (y * w + x) * 4;
      img.data[i] = 150; img.data[i + 1] = 14; img.data[i + 2] = 10; img.data[i + 3] = Math.floor(v * 5 + t) / 5 * 255;
    }
    q.putImageData(img, 0, 0); return c;
  });
  function bossEyes(g) {
    const i = B.o.tier, y = [-97, -84, -120][i] + B.FY - B.cam, x = Math.round(B.boss.x - [10, 8, 1][i]);
    g.fillStyle = '#ff3a22'; g.fillRect(x, y, 2, 1); g.fillRect(x + 6, y, 2, 1);
  }
  function drawBoss(g, t) {
    const b = B.boss; if (b.alpha <= 0) return;
    const s = Sprites.boss(B.o.tier, b.f, b.mode), y = B.FY + b.y;
    if (B.cut !== undefined) { // осыпается пеплом сверху вниз
      const c = Math.floor(B.cut);
      if (c < s.h) g.drawImage(s.c, 0, c, s.w, s.h - c, Math.round(b.x + s.ox), Math.round(y + s.oy + c), s.w, s.h - c);
      return;
    }
    const breath = b.f === 0 && !b.mode ? 1 + Math.sin(t * 2.1) * 0.008 : 1;
    drawSprite(g, s, b.x + (b.mode === 'stagger' ? Math.round(Math.sin(t * 22) * 0.8) : 0), y, { img: b.flash > 0 ? s.white : s.c, alpha: b.alpha, sy: breath });
    if (b.chained) drawChains(g, t);
    if (b.charge) { g.globalCompositeOperation = 'lighter'; glowDisc(g, b.x - 20, y - 110, 26 + Math.sin(t * 30) * 3, '255,50,20', b.charge); g.globalCompositeOperation = 'source-over'; }
  }
  function drawChains(g, t) {
    const b = B.boss, n = 26;
    [[-46, 2, 8, -62], [44, 3, -8, -58], [-30, 4, 14, -92], [34, 2, -12, -88]].forEach(([x0, y0, x1, y1], i) => {
      for (let j = 0; j < n * b.chained; j++) {
        const u = j / n, sag = Math.sin(u * Math.PI) * 5 + Math.sin(t * 18 + i) * 0.6;
        g.fillStyle = j % 2 ? '#ffe2a0' : '#b8742c';
        g.fillRect(Math.round(b.x + lerp(x0, x1, u)), Math.round(B.FY + lerp(y0, y1, u) + sag), j % 2 ? 1 : 2, j % 2 ? 2 : 1);
      }
    });
  }
  function drawHero(g, t) {
    const h = B.hero; if (h.alpha <= 0) return;
    let pose = h.pose;
    if (pose === 'idle0') pose = Math.sin(t * 2.6) > 0 ? 'idle0' : 'idle1';
    if (pose === 'walk') pose = 'walk' + Math.floor(t * 8) % 4;
    const s = pose === 'kneel' ? Sprites.kneel() : Sprites.pilgrim(pose);
    if (h.trail) for (let i = 1; i <= 4; i++) drawSprite(g, s, h.x - h.trail * i * 7, B.FY + h.y, { img: s.ghost, alpha: 0.32 - i * 0.07 });
    if (h.alpha > 0.5) { g.globalCompositeOperation = 'lighter'; glowDisc(g, h.x - 10, B.FY + h.y - 29, 22 + Math.sin(t * 11) * 1.5, '255,160,70', 0.35); g.globalCompositeOperation = 'source-over'; }
    drawSprite(g, s, h.x, B.FY + h.y, { img: h.flash > 0 ? s.white : s.c, alpha: h.alpha });
  }

  // ---------- расчёт ----------
  const roundOf = t => Math.floor(t / DUEL.BEATS);
  function recount() {
    B.plan = DUEL.plan(B.st, B.moves, B.t, B.hp, B.en, B.fl);
    let left = B.bhp; B.kill = -1;
    for (const s of B.plan.steps) { left -= s.dmg; if (left <= 0) { B.kill = s.t; break; } }
    B.end = Math.max(0, left) / B.o.boss.hp * 100; // сколько процентов здоровья босса останется по его расчёту
  }
  function useOmen(t) {
    if (!B || B.phase !== 'plan' || B.o.omens() <= 0 || B.used >= DUEL.OMENS_A_ROUND || B.moves[t] === 'open') return;
    const rate = DUEL.bestOmen(B.st, B.moves, B.t, B.hp, B.en, B.fl), gain = rate.gains.find(q => q.t === t).gain, top = rate.gains.find(q => q.gain === rate.best);
    B.moves[t] = 'open'; B.shackled[t] = true; B.used++;
    const good = gain >= rate.best * 0.9;
    B.o.onOmen(good);
    recount(); snd('chain');
    B.note = `<b>Удар скован.</b> Герой пересчитал бой: <b>+${Math.round(gain)}</b> урона к концу боя.` + (good ? ' В этом раунде лучше выбрать было нельзя.' : ` Если сковать удар ${top.t % DUEL.BEATS + 1}, вышло бы +${Math.round(rate.best)}.`);
    hud();
  }

  // ---------- интерфейс ----------
  const omenText = n => `<div class="om">${icon('omen', 28)}оковы: <b>${n}</b></div>`;
  function buildHud() {
    const o = B.o;
    o.root.innerHTML = `
      <div class="bt-name" id="btName"><div class="sc">${o.boss.name}</div><div>${o.boss.title}</div></div>
      <div class="bt-hero"><div class="sc">${RULES.WILLS[Sprites.who] ? RULES.WILLS[Sprites.who].name : "Герой"}</div><div class="hpb"><i class="gh" id="hGh"></i><i class="fg" id="hFg"></i><span id="hTx"></span></div><div class="pips" id="hPips"></div></div>
      <div class="bt-boss"><div class="bt-bn"><span class="sc">${o.boss.name}</span><span id="bRound"></span></div><div class="hpb big"><i class="gh" id="bGh"></i><i class="fg" id="bFg"></i><u id="bMark" title="Сколько здоровья останется у босса по расчёту героя"></u><span id="bTx"></span></div><div class="bt-reck" id="bReck"></div></div>
      <div class="bt-panel"><div class="bt-side" id="btLeft"></div><div class="bt-line" id="btLine"></div><div class="bt-side right" id="btRight"></div></div>`;
  }
  function bars() {
    if (!B || !$('#hFg')) return;
    const hp = Math.max(0, B.hp), bhp = Math.max(0, Math.round(B.bhp));
    $('#hFg').style.width = $('#hGh').style.width = hp + '%'; $('#hTx').textContent = `${hp} / 100`;
    $('#bFg').style.width = $('#bGh').style.width = bhp / B.o.boss.hp * 100 + '%'; $('#bTx').textContent = `${bhp} / ${B.o.boss.hp}`;
    $('#hPips').innerHTML = `<span title="Выносливость. Атака стоит 1, мощная атака 3. Блок и фляга возвращают 2">${Array.from({ length: DUEL.STMAX }, (_, i) => `<i class="pip ${i < B.en ? 'on' : ''}"></i>`).join('')}</span><span class="fl" title="Фляги. Одна лечит ${Math.round(B.st.heal)} здоровья">${icon('flask', 22)} ${B.fl}</span>`;
  }
  function hud() {
    if (!B || !$('#hFg')) return;
    bars();
    const o = B.o, quiet = B.phase === 'over' || B.phase === 'intro';
    $('#bMark').style.left = B.end + '%'; $('#bMark').style.display = quiet ? 'none' : 'block';
    $('#bReck').textContent = quiet ? '' : B.kill >= 0 ? `Расчёт героя: победа в раунде ${roundOf(B.kill) + 1}` : `Расчёт героя: у босса останется ${Math.ceil(B.end)}% здоровья`;
    const r = Math.min(DUEL.ROUNDS - 1, roundOf(B.now !== undefined ? B.now : B.t)), t0 = r * DUEL.BEATS;
    $('#bRound').textContent = `раунд ${r + 1} из ${DUEL.ROUNDS}`;
    const planning = B.phase === 'plan', can = planning && o.omens() > 0 && B.used < DUEL.OMENS_A_ROUND;
    $('#btLine').innerHTML = Array.from({ length: DUEL.BEATS }, (_, i) => {
      const t = t0 + i, m = B.moves[t], M = DUEL.MOVES[m], s = B.plan.steps.find(q => q.t === t), dead = B.kill >= 0 && t > B.kill;
      const act = s && DUEL.ACTS.find(a => a.id === s.act);
      const cls = ['beat', B.now !== undefined && t < B.now ? 'done' : '', t === B.now ? 'now' : '', B.shackled[t] ? 'shk' : '', can && m !== 'open' ? 'can' : ''].join(' ');
      return `<div class="${cls}" data-t="${t}" title="${B.shackled[t] ? 'Удар скован: босс не бьёт, а урон по нему ×1,6' : M.name + ' — ' + M.line}">
        <div class="bm">${icon(B.shackled[t] ? 'omen' : m, 36)}<span>${B.shackled[t] ? 'скован' : m === 'open' ? 'открыт' : M.name.toLowerCase() + ' ' + DUEL.blowAt(B.st, m, t)}</span></div>
        <div class="ha">${s && !dead ? icon(s.act, 24) + `<span>${s.dmg ? s.dmg : act.name.toLowerCase()}</span>` : '<span>—</span>'}</div></div>`;
    }).join('');
    $('#btLine').querySelectorAll('.beat.can').forEach(el => { el.onclick = () => useOmen(+el.dataset.t); });
    const nx = B.moves.slice(t0 + DUEL.BEATS, t0 + 2 * DUEL.BEATS);
    $('#btLeft').innerHTML = `<div class="lb">Удары босса</div><div class="lb2">Ответ героя</div><div class="nx">${nx.length ? 'дальше' : 'последний раунд'}<div>${nx.map(m => icon(m, 17)).join('')}</div></div>`;
    $('#btRight').innerHTML = omenText(o.omens()) + (planning ? '<button class="primary" id="btGo">В бой</button>'
      : `<div class="btnrow">${[1, 2, 4].map(v => `<button class="btn ${o.speed() === v ? 'on' : ''}" data-v="${v}">×${v}</button>`).join('')}</div>`);
    const go = $('#btGo');
    if (go) go.onclick = () => { snd('click'); B.phase = 'fight'; B.note = ''; o.note(''); fightRound(B); };
    $('#btRight').querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { o.setSpeed(+b.dataset.v); hud(); }; });
    if (planning) o.note(B.note || (o.omens() > 0 ? 'Нажми на удар босса, чтобы сковать его. Можно до двух за раунд. Босс пропустит этот удар, а герой пересчитает весь бой. Самый сильный удар не всегда лучший выбор: от него герой мог и так закрыться.' : 'Оков не осталось. Они лежат в сундуке: приведи к нему героя.'));
  }
  function pop(text, x, y, color, size = 34) {
    const el = document.createElement('div'); el.className = 'float dmg'; el.textContent = text;
    el.style.cssText = `left:${x * 4 + (Math.random() - 0.5) * 24}px;top:${(y - B.cam) * 4}px;color:${color};font-size:${size}px;animation-duration:${1.1 / Math.min(2, B.o.speed())}s`;
    B.o.floats.appendChild(el); setTimeout(() => el.remove(), 1200);
  }

  // ---------- вступление ----------
  async function intro(b) {
    Sound.intensity(0.09);
    const h = B.hero; h.pose = 'walk'; B.eyes = true;
    tween(1.5, k => { h.x = lerp(-20, HOME, k); });
    await wait(0.7); snd('bell');
    await tween(0.8, k => { B.dark = 1 - 0.8 * k; });
    h.x = HOME; h.pose = 'idle0'; B.boss.mode = 'open'; snd('roar'); B.fx.shake(3, 0.9); $('#btName').classList.add('go');
    B.fx.burst(B.boss.x - 12, B.FY - 100, 40, { dir: Math.PI, spread: 1.2, speed: 90, g: 0, colors: ['#6a5a4a', '#8a7a64'], life: 0.9 });
    await tween(0.5, k => { B.dark = 0.2 * (1 - k); });
    B.eyes = false; B.dark = 0;
    await wait(0.9); B.boss.mode = '';
    if (B === b) planRound();
  }
  function planRound() { B.phase = 'plan'; B.used = 0; B.now = undefined; B.note = ''; recount(); hud(); B.o.onPlan(); }

  // ---------- раунд ----------
  async function fightRound(b) {
    const ACT = { strike, heavy, guard, flask }, BLOW = { slash, slam, rot, doom };
    for (const s of B.plan.steps.slice(0, DUEL.BEATS)) {
      B.now = s.t; hud();
      const m = B.moves[s.t];
      await ACT[s.act](s, m);
      if (B !== b) return;
      if (B.bhp <= 0) return bossDies(b);
      if (m !== 'open') await BLOW[m](s);
      if (B !== b) return;
      B.hp = s.hp; B.en = s.en; B.fl = s.fl; B.t = s.t + 1; bars();
      if (B.boss.mode === 'stagger') { B.boss.mode = ''; B.boss.f = 0; if (B.boss.chained) { B.boss.chained = 0; B.fx.burst(B.boss.x, B.FY - 40, 18, { colors: ['#b8742c', '#ffe2a0'], speed: 60, floor: B.FY + 2 }); } }
      if (B.hp <= 0) return heroDies(b);
      await wait(0.16);
    }
    if (B.t >= B.moves.length) return heroDies(b, true);
    planRound();
  }
  async function stagger(m, t) {
    if (m !== 'open') return;
    if (B.shackled[t]) { snd('chain'); await tween(0.28, k => { B.boss.chained = k; }); B.fx.shake(2, 0.2); }
    B.boss.mode = 'stagger'; B.boss.f = 2;
    B.fx.burst(B.boss.x - 10, B.FY, 18, { spread: 2.4, speed: 50, colors: ['#7a6a5a', '#5a4d42'] });
    await wait(0.16);
  }
  const freeze = async k => { B.slow = k; await wait(0.008); B.slow = 1; }; // короткая остановка времени в момент удара
  function hurtBoss(dmg, big, open) {
    const x = B.art.hitX, y = B.FY + B.art.hitY;
    B.bhp -= dmg; B.boss.flash = big ? 0.12 : 0.07;
    B.fx.burst(x, y, big ? 60 : 26, { dir: -0.5, spread: 2.2, speed: big ? 130 : 85, colors: B.art.tint, floor: B.FY + 3, big: 0.35, life: 0.8 });
    B.fx.burst(x, y, big ? 30 : 12, { speed: big ? 120 : 80, g: 40, add: 1, life: 0.35 });
    B.fx.glow(x, y, big ? 34 : 20, '255,220,170', 0.14, 1);
    B.fx.shake(big ? 5 : 2, big ? 0.35 : 0.16);
    pop('−' + dmg, x, y - 16, open ? '#ffd98a' : '#f4e7cf', big ? 56 : open ? 46 : 36);
    bars();
    tween(0.18, k => { B.boss.x = B.art.x + (big ? 5 : 2.5) * Math.sin(k * Math.PI); });
  }

  // ---------- действия героя ----------
  async function comeBack(x1, jump) {
    const h = B.hero; h.trail = -1; h.pose = 'guard';
    await tween(0.22, k => { h.x = lerp(x1, HOME, inOut(k)); h.y = -jump * Math.sin(k * Math.PI); });
    h.trail = 0; h.y = 0; h.x = HOME; h.pose = 'idle0';
  }
  async function strike(s, m) {
    await stagger(m, s.t);
    const h = B.hero, x1 = B.art.x - B.art.reach + 6;
    h.pose = 'wind'; await wait(0.1);
    h.trail = 1; B.fx.burst(h.x - 4, B.FY, 8, { dir: Math.PI, spread: 0.8, speed: 50, colors: ['#7a6a5a', '#4a3f36'] });
    await tween(0.13, k => { h.x = lerp(HOME, x1, easeOut(k)); });
    h.pose = 'strike'; snd('swing'); B.fx.arc(h.x + 8, B.FY - 18, 24, -2.2, 0.6, { life: 0.2, w: 6 });
    await wait(0.05); snd('hit'); hurtBoss(s.dmg, false, m === 'open');
    await freeze(0.12); await wait(0.12); await comeBack(x1, 10);
  }
  async function heavy(s, m) {
    await stagger(m, s.t);
    const h = B.hero, x1 = B.art.x - B.art.reach + 10;
    h.pose = 'heavyWind'; snd('bigswing');
    await tween(0.34, () => { if (Math.random() < 0.6) B.fx.gather(h.x - 8, B.FY - 34, 3, 24, '#ffc070'); });
    h.pose = 'air'; h.trail = 1;
    await tween(0.26, k => { h.x = lerp(HOME, x1, k); h.y = -46 * Math.sin(k * Math.PI); });
    h.pose = 'heavyHit'; h.y = 0; snd('heavy');
    B.fx.arc(h.x + 2, B.FY - 22, 34, -2.4, 1.0, { life: 0.28, w: 10, color: '255,214,150' });
    hurtBoss(s.dmg, true, m === 'open');
    B.fx.ring(h.x + 18, B.FY + 2, 46); B.fx.burst(h.x + 18, B.FY, 24, { spread: 2, speed: 80, colors: ['#8a7a68', '#5a4d42'], floor: B.FY + 2 });
    await freeze(0.07); await wait(0.26); await comeBack(x1, 12);
  }
  async function guard(s, m) {
    await stagger(m, s.t);
    B.hero.pose = 'guard'; B.guarding = true; B.fx.gather(B.hero.x + 8, B.FY - 18, 8, 14, '#9fc0e8');
    await wait(0.22);
    if (m === 'open') { await wait(0.2); B.guarding = false; B.hero.pose = 'idle0'; }
  }
  async function flask(s, m) {
    await stagger(m, s.t);
    const h = B.hero; h.pose = 'drink'; snd('drink');
    await tween(0.42, () => { if (Math.random() < 0.5) B.fx.add({ x: h.x - 8 + Math.random() * 16, y: B.FY - 2, vy: -38, life: 0.6, color: Math.random() < 0.5 ? '#ff6a50' : '#ffd9a0', add: 1 }); });
    B.hp = Math.min(100, B.hp + s.healed); B.fl = s.fl; bars();
    pop('+' + s.healed, h.x, B.FY - 48, '#a8d48f', 36); B.fx.glow(h.x, B.FY - 16, 26, '255,120,90', 0.4, 0.8);
    await wait(0.12); h.pose = 'idle0';
  }

  // ---------- удары босса ----------
  async function land(s, big, pierce) {
    const h = B.hero, x = h.x, y = B.FY - 18, guarded = B.guarding && !pierce; B.guarding = false;
    if (guarded) {
      snd('block'); B.fx.burst(x + 10, y, big ? 34 : 18, { dir: -0.4, spread: 1.8, speed: 120, colors: ['#fff3d0', '#ffd080', '#9fc0e8'], life: 0.35, add: 1 });
      B.fx.glow(x + 10, y, 20, '190,215,255', 0.16, 1); B.fx.shake(big ? 4 : 2, 0.2);
    } else {
      snd('hurt'); h.flash = 0.08; h.pose = 'hurt'; B.red = big ? 1.6 : 1;
      B.fx.burst(x, y, big ? 40 : 20, { dir: Math.PI, spread: 1.6, speed: 90, colors: ['#8a1a15', '#5a1111', '#c0392b'], floor: B.FY + 3, life: 0.9 }); B.fx.shake(big ? 6 : 3, big ? 0.4 : 0.22);
    }
    B.hp = s.hp; bars();
    pop('−' + s.blow, x, B.FY - 46, guarded ? '#b9cfe8' : '#f0705a', big ? 48 : 34);
    await freeze(0.12);
    const push = guarded ? 5 : big ? 16 : 8;
    await tween(0.12, k => { h.x = HOME - push * easeOut(k); });
    if (s.hp > 0) { await wait(0.1); h.pose = 'walk'; await tween(0.16, k => { h.x = HOME - push * (1 - k); }); h.x = HOME; h.pose = 'idle0'; }
  }
  const step = (to, d) => { const x0 = B.boss.x; return tween(d, k => { B.boss.x = lerp(x0, to, inOut(k)); }); };
  async function swingDown() { B.boss.f = 2; await wait(0.045); B.boss.f = 3; await wait(0.035); B.boss.f = 4; }
  async function slash(s) {
    const b = B.boss; b.f = 1; await step(B.art.x - 40, 0.2); snd('swing');
    B.fx.arc(b.x - 14, B.FY - 62, 74, -2.0, -4.2, { life: 0.24, w: 9, color: '255,120,90' });
    await swingDown(); await land(s, false); b.f = 0; await step(B.art.x, 0.2);
  }
  async function slam(s) {
    const b = B.boss; b.f = 1; snd('bigswing');
    await Promise.all([step(B.art.x - 44, 0.42), tween(0.42, k => { b.charge = k * 0.8; if (Math.random() < 0.5) B.fx.gather(b.x - 10, B.FY - 112, 2, 26, '#ff5a30'); })]);
    b.charge = 0; await swingDown(); snd('slam');
    B.fx.arc(b.x - 12, B.FY - 58, 78, -1.7, -4.4, { life: 0.28, w: 14, color: '255,90,60' }); B.fx.ring(b.x - 64, B.FY + 2, 70, { life: 0.6, color: '255,110,70' });
    B.fx.burst(b.x - 64, B.FY + 1, 50, { spread: 2.2, speed: 120, colors: ['#8a7a68', '#5a4d42', '#3a322c'], floor: B.FY + 3, life: 0.9, big: 0.4, area: 20 }); B.fx.shake(8, 0.5);
    await land(s, true); await wait(0.12); b.f = 0; await step(B.art.x, 0.28);
  }
  async function rot(s) {
    const b = B.boss, mx = b.x - 4, my = B.FY - [90, 80, 104][B.o.tier]; b.mode = 'open'; snd('rot');
    await tween(0.62, () => {
      for (let i = 0; i < 5; i++) {
        const l = 0.7 + Math.random() * 0.3;
        B.fx.add({ x: mx, y: my, vx: (B.hero.x - mx) / l + (Math.random() - 0.5) * 40, vy: (B.FY - 16 - my) / l + (Math.random() - 0.5) * 34, life: l, size: Math.random() < 0.5 ? 3 : 2, color: ['#6e7a38', '#8d9a4a', '#4a5226', '#a8a860'][Math.floor(Math.random() * 4)] });
      }
    });
    B.fx.burst(B.hero.x, B.FY - 14, 30, { speed: 40, g: -10, colors: ['#6e7a38', '#8d9a4a'], life: 1, big: 0.6 });
    await land(s, false, true); b.mode = ''; await wait(0.1);
  }
  async function doom(s) {
    const b = B.boss; snd('doom'); b.f = 1; B.eyes = true; B.zx = 150; B.zy = 96;
    await tween(0.75, k => { B.dark = 0.62 * Math.min(1, k * 2); b.charge = k; B.zoom = 1 + 0.14 * easeOut(k); });
    await tween(0.1, k => { b.x = lerp(B.art.x, B.art.x - 50, easeIn(k)); });
    B.dark = 0; B.eyes = false; b.charge = 0; snd('slam'); snd('bigswing');
    B.fx.glow(120, B.FY - 60, 120, '255,60,40', 0.25, 1); B.fx.arc(b.x - 10, B.FY - 60, 92, -1.2, -4.6, { life: 0.4, w: 22, color: '255,70,50' });
    await swingDown(); B.fx.shake(11, 0.6); B.fx.ring(B.hero.x, B.FY + 2, 90, { life: 0.7, color: '255,60,40' });
    await land(s, true); await tween(0.2, k => { B.zoom = 1.14 - 0.14 * k; }); B.zoom = 1; b.f = 0; await step(B.art.x, 0.3);
  }

  // ---------- развязка ----------
  async function bossDies(b) {
    B.phase = 'over'; hud();
    const bo = B.boss, h = B.hero, s = Sprites.boss(B.o.tier, 2, 'stagger');
    bo.mode = 'stagger'; bo.f = 2; bo.chained = 0; h.trail = 0; h.y = 0;
    B.slow = 0.25; B.fx.glow(bo.x, B.FY - 60, 150, '255,240,210', 0.12, 1); B.fx.shake(9, 0.3); B.zx = bo.x; B.zy = 80; snd('win');
    await tween(0.22, k => { B.zoom = 1 + 0.2 * easeOut(k); }); B.slow = 1;
    const hx = h.x; h.pose = 'walk'; tween(0.7, k => { h.x = lerp(hx, 96, k); if (k === 1) h.pose = 'idle0'; });
    for (let i = 0; i < 5; i++) { B.fx.burst(bo.x - 24 + Math.random() * 48, B.FY - 20 - Math.random() * 80, 22, { speed: 90, colors: ['#ffe6a8', '#ff9a45', ...B.art.tint], life: 0.9 }); B.fx.shake(4, 0.2); snd('hit'); await wait(0.16); }
    // тело осыпается пеплом строка за строкой: каждый пиксель спрайта становится частицей
    const d = s.c.getContext('2d').getImageData(0, 0, s.w, s.h).data; let row = 0; B.cut = 0; B.fx.p.length = 0;
    await tween(1.9, k => {
      B.zoom = 1.2 - 0.2 * k; B.cut = k * s.h;
      for (; row < B.cut && row < s.h; row++) for (let x = row % 2; x < s.w; x += 2) {
        const i = (row * s.w + x) * 4;
        if (d[i + 3] > 80 && Math.random() < 0.75) B.fx.add({ x: bo.x + s.ox + x, y: B.FY + s.oy + row, vx: 8 + Math.random() * 34, vy: -14 - Math.random() * 30, g: -8, life: 0.8 + Math.random() * 1.4, color: Math.random() < 0.14 ? '#ffb45a' : `rgb(${d[i] >> 1 | 40},${d[i + 1] >> 1 | 36},${d[i + 2] >> 1 | 36})` });
      }
    });
    bo.alpha = 0; B.zoom = 1;
    for (let i = 0; i < 40; i++) B.fx.add({ x: bo.x - 30 + Math.random() * 60, y: B.FY - Math.random() * 60, vx: (h.x - bo.x) * (0.5 + Math.random() * 0.4), vy: -10 + Math.random() * 30, life: 1.2, color: '#ffd080', add: 1, size: 2 });
    snd('good'); await wait(1.2);
    if (B === b) B.o.onEnd(true);
  }
  async function heroDies(b, timeout) {
    B.phase = 'over'; hud();
    const h = B.hero; h.pose = 'hurt'; h.trail = 0; snd('lose');
    B.slow = 0.4; await wait(0.2); B.slow = 1; h.pose = 'kneel'; B.fx.shake(2, 0.2);
    if (timeout) pop('время вышло', h.x + 12, B.FY - 50, '#c9bca2', 30);
    tween(0.9, k => { B.boss.x = B.art.x - 40 * k; });
    for (let i = 0; i < 70; i++) B.fx.add({ x: h.x - 10 + Math.random() * 20, y: B.FY - Math.random() * 24, vx: -6 - Math.random() * 20, vy: -10 - Math.random() * 22, life: 1 + Math.random() * 1.4, color: Math.random() < 0.2 ? '#ff9a45' : '#5a5048' });
    await tween(1.7, k => { h.alpha = 1 - k; B.dark = easeIn(k) * 0.95; });
    if (B === b) B.o.onEnd(false, timeout);
  }
  return { start, stop, resize, update, draw, useOmen, redEdge, get state() { return B; } };
})();
