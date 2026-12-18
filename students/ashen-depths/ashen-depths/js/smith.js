// ===== Кузнец: седой старец. Поза собирается из чисел, между позами он движется плавно =====
// Координаты считаются от ступней, вперёд — к наковальне (на экране влево).
const SMITH_POSE = {
  //        рука с молотом, угол рукояти, рука у наковальни, голова, наклон тела, борода
  rest:   { hand: [14, -23], ham: 84, off: [17, -21], head: [8, -43], lean: 0, sway: 0 },
  breath: { hand: [14, -24], ham: 84, off: [17, -22], head: [8, -44], lean: 0, sway: 0.7 },
  beard:  { hand: [16, -35], ham: null, off: [17, -21], head: [7, -44], lean: -1, sway: 0 },
  beard2: { hand: [17, -25], ham: null, off: [17, -21], head: [8, -43], lean: -1, sway: 1.4 },
  brow:   { hand: [13, -49], ham: null, off: [15, -20], head: [5, -44], lean: -2, sway: -1 },
  raise:  { hand: [-3, -55], ham: 236, off: [20, -19], head: [7, -44], lean: -3, sway: -2 },
  lift:   { hand: [12, -38], ham: 300, off: [20, -19], head: [9, -42], lean: 0, sway: 0 },
  strike: { hand: [21, -23], ham: 12, off: [21, -18], head: [12, -38], lean: 5, sway: 2.5 },
  bounce: { hand: [19, -30], ham: -24, off: [21, -18], head: [11, -39], lean: 4, sway: 1 },
  nod:    { hand: [14, -23], ham: 84, off: [17, -21], head: [10, -40], lean: 2, sway: 1.5 },
  left:   { hand: [14, -23], ham: 84, off: [17, -21], head: [5, -43], lean: -1, sway: -2 },
  right:  { hand: [14, -23], ham: 84, off: [17, -21], head: [10, -43], lean: 0, sway: 2 },
  show:   { hand: [14, -23], ham: 84, off: [15, -50], head: [5, -46], lean: -2, sway: -1, blade: 1 },
  look:   { hand: [14, -23], ham: 84, off: [17, -44], head: [7, -45], lean: -1, sway: 0.6, blade: 1 },
};
function smithPose(S, x, y, p) {
  const at = (a, b) => [x - a, y + b], P = q => q.map(([a, b]) => at(a, b)), skin = C('#c08a66'), sk2 = C('#7e523a'), shirt = C('#6a5648'), sh2 = C('#3c2f28'), apron = C('#6b4426'), ap2 = C('#3d2614'), white = C('#e6e0d4'), grey = C('#a79f96'), iron = C('#62646e'), ironHi = C('#c0c4ce'), dark = C('#140e0c'), wood = C('#6e4c2c');
  const l = p.lean, [hx, hy] = p.head;
  const elbow = (a, b, k) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(22.5, Math.hypot(dx, dy)) || 1, h = Math.sqrt(Math.max(0, 11.5 * 11.5 - d * d / 4)), m = [a[0] + dx / 2, a[1] + dy / 2]; return [m[0] - dy / d * h * k, m[1] + dx / d * h * k]; };
  const arm = (a, b, k, s) => { const e = elbow(a, b, k); limb(S, [at(...a), at(...e)], 7, 5.5, shade(shirt, s), shade(sh2, s)); limb(S, [at(...e), at(...b)], 4.6, 3.6, shade(skin, s), shade(sk2, s)); S.circ(...at(...b), 2.3, shade(skin, s * 1.05)); };
  // дальняя рука: клещи или готовый клинок
  arm([5 + l, -34], p.off, 1, 0.72);
  if (p.blade) {
    const [a, b] = p.off; S.line(...at(a - 1, b + 2), ...at(a + 1, b - 1), wood); S.line(...at(a - 3, b - 2), ...at(a + 5, b - 4), C('#c9a54e')); S.tline(...at(a + 1, b - 3), ...at(a + 6, b - 22), 2, ironHi); S.line(...at(a + 2, b - 4), ...at(a + 7, b - 23), C('#ffffff'));
    for (let i = 0; i < 18; i += 3) S.ex(...at(a + 1.6 + i * 0.28, b - 4 - i), [255, 190, 110], 0.5); S.light(...at(a + 4, b - 12), 20, 0.5, [1, 0.85, 0.6]);
  } else { const [a, b] = p.off; S.line(...at(a, b), ...at(a + 11, b + 4), iron); S.line(...at(a, b + 1), ...at(a + 11, b + 3), ironHi); }
  // ноги в сапогах
  for (const [q, s] of [[-5, 0.7], [5, 1]]) { limb(S, [at(q * 0.8, -17), at(q * 1.3, -9), at(q, -1)], 7, 5.5, shade(sh2, s * 1.2), shade(dark, s * 1.4)); S.rect(...at(q + 5, -5), 8, 4, shade(ap2, s)); S.rect(...at(q + 7, -2), 11, 2, shade(dark, 1.5)); S.line(...at(q + 4, -5), ...at(q - 3, -5), shade(wood, s)); }
  // сгорбленная спина, рубаха, фартук
  S.ell(...at(-4 + l * 0.6, -32), 9, 8.5, sh2); S.ell(...at(0, -22), 9.5, 10, sh2); S.ell(...at(1 + l * 0.4, -24), 9, 10, shirt); S.ell(...at(2 + l, -32), 9, 7.5, shirt); S.ell(...at(-4 + l * 0.6, -34), 7.5, 6, shirt);
  for (let k = 0; k < 4; k++) S.line(...at(-9 + k * 2 + l * 0.5, -36 + k * 5), ...at(-6 + k * 2 + l * 0.3, -31 + k * 5), sh2);
  S.poly(P([[-1 + l, -35], [9 + l, -35], [11 + l * 0.5, -22], [12, -8], [9, -5], [-4, -6], [-6, -18]]), apron, 1, false, (a, b) => shade(apron, 0.75 + fbm(a * 0.3, b * 0.15, 15) * 0.6));
  S.line(...at(-6, -19), ...at(11 + l * 0.4, -20), ap2); S.rect(...at(5, -21), 3, 3, C('#c9a54e')); S.rect(...at(8, -15), 6, 5, ap2); S.line(...at(8, -15), ...at(3, -15), wood); S.line(...at(6, -19), ...at(5, -13), ironHi);
  S.line(...at(-1 + l, -35), ...at(-5 + l, -39), ap2); S.line(...at(-5, -18), ...at(-9, -19), ap2);
  // голова: лысина, седые космы, нос картошкой
  limb(S, [at(3 + l, -36), at(hx - 2, hy + 3)], 7, 6, skin, sk2);
  S.ell(...at(hx - 5, hy + 1.5), 4, 5, grey); S.ell(...at(hx - 5.6, hy + 1), 3, 4.4, white); S.line(...at(hx - 8, hy + 3), ...at(hx - 10 - p.sway * 0.4, hy + 8), white); S.line(...at(hx - 6, hy + 4), ...at(hx - 7 - p.sway * 0.4, hy + 10), grey);
  S.circ(...at(hx, hy), 6.2, sk2); S.circ(...at(hx + 0.5, hy - 0.6), 5.6, skin); S.ell(...at(hx + 1, hy - 4), 3, 1.4, shade(skin, 1.25)); S.ell(...at(hx - 2.5, hy + 1), 1.5, 2, shade(skin, 1.1)); S.px(...at(hx - 2.5, hy + 1), sk2);
  S.line(...at(hx + 0.5, hy + 3), ...at(hx + 5, hy + 2), shade(sk2, 1.1)); S.px(...at(hx + 1, hy - 2), sk2); S.line(...at(hx - 1, hy - 3), ...at(hx + 3, hy - 3), shade(skin, 0.82)); // морщины
  if (p.shut) S.line(...at(hx + 2, hy), ...at(hx + 4, hy), dark); else { S.rect(...at(hx + 4, hy - 1), 2, 2, dark); S.ex(...at(hx + 4, hy - 1), [255, 190, 110], 0.75); }
  S.tline(...at(hx + 1, hy - 2.4), ...at(hx + 6, hy - 1.8), 1.7, white); S.ell(...at(hx + 6.6, hy + 1.4), 2.4, 1.9, C('#cf8468')); S.px(...at(hx + 7, hy + 0.4), C('#f0b090'));
  // борода до пояса: пряди качаются вслед за телом
  const w = p.sway, root = [hx + 2.5, hy + 4], tip = [hx + 4 + w * 1.6 - l * 0.4, hy + 24];
  S.poly(P([[hx - 3.5, hy + 2], [hx + 6.5, hy + 2.5], [hx + 9 + w * 0.5, hy + 8], [hx + 8 + w, hy + 15], [tip[0] + 1, tip[1]], [tip[0] - 2, tip[1] - 3], [hx - 1 + w * 0.8, hy + 14], [hx - 4 + w * 0.3, hy + 8]]), white, 1, false, (a, b) => shade(white, 0.78 + hash(a, b >> 2, 5) * 0.32));
  for (let k = -3; k <= 4; k += 1.6) S.line(...at(root[0] + k, root[1] + 2), ...at(tip[0] + k * 0.25, tip[1] - 2 - Math.abs(k)), grey, 0.75);
  S.poly(P([[hx + 0.5, hy + 3], [hx + 8, hy + 2.6], [hx + 10.5, hy + 6], [hx + 5, hy + 5.4], [hx + 1, hy + 7]]), C('#f6f1e6')); // усы
  S.rect(...at(tip[0] + 1, tip[1] - 7), 4, 2, C('#c9a54e')); S.ex(...at(tip[0] - 0.5, tip[1] - 7), [255, 214, 110], 0.7);
  // ближняя рука с молотом
  if (p.ham !== null) {
    const a = p.ham * Math.PI / 180, [q, r] = p.hand, u = [Math.cos(a), Math.sin(a)], T = k => [q + u[0] * k, r + u[1] * k]; // рукоять и боёк
    S.tline(...at(...T(-4)), ...at(...T(14)), 1.8, wood); const [c, d] = T(15); S.tline(...at(c - u[1] * 5, d + u[0] * 5), ...at(c + u[1] * 5, d - u[0] * 5), 6, iron); S.line(...at(c - u[1] * 5 - u[0] * 2, d + u[0] * 5 - u[1] * 2), ...at(c + u[1] * 5 - u[0] * 2, d - u[0] * 5 - u[1] * 2), ironHi); S.circ(...at(c, d), 1.2, dark);
  }
  arm([-2 + l, -35], p.hand, 1, 1);
}

const Smith = (() => {
  const X = 170, FY = 152, K = 4, ease = t => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2), fall = t => t * t * t;
  let A = null;
  const mix2 = (a, b, t) => a + (b - a) * t;
  const blend = (a, b, t) => ({ hand: a.hand.map((v, i) => mix2(v, b.hand[i], t)), off: a.off.map((v, i) => mix2(v, b.off[i], t)), head: a.head.map((v, i) => mix2(v, b.head[i], t)), lean: mix2(a.lean, b.lean, t), sway: mix2(a.sway, b.sway, t), ham: a.ham === null || b.ham === null ? (t < 0.5 ? a.ham : b.ham) : mix2(a.ham, b.ham, t), blade: t < 0.5 ? a.blade : b.blade });
  // кадры между позами печём один раз и держим в памяти
  const sprite = (a, b, i, shut) => Sprites.get(`smith:${a}:${b}:${i}:${shut ? 1 : 0}`, () => bakeSprite((S, x, y) => smithPose(S, x, y, Object.assign(blend(SMITH_POSE[a], SMITH_POSE[b], i / K), { shut })), { ambient: [0.5, 0.45, 0.46], rim: [150, 84, 40], lights: [[-64, -22, 120, 0.95, [1, 0.62, 0.34]], [-30, -18, 40, 0.4, [1, 0.5, 0.25]]] }));
  const PAIRS = [['rest', 'breath'], ['rest', 'beard'], ['beard', 'beard2'], ['beard2', 'rest'], ['rest', 'lift'], ['rest', 'raise'], ['raise', 'strike'], ['strike', 'bounce'], ['bounce', 'raise'], ['bounce', 'rest'], ['rest', 'nod'], ['rest', 'left'], ['left', 'right'], ['rest', 'show'], ['show', 'look']];
  const warm = () => { const out = []; for (const [a, b] of PAIRS) for (let i = 0; i <= K; i++) out.push(() => sprite(a, b, i)); for (let i = 0; i < 6; i++) out.push(() => fire(i)); return out; };
  const fire = i => Sprites.get('fire:' + i, () => bakeSprite((S, x, y) => flame(S, x, y, 11, 28, 2 + i * 3.7, 0), {}));

  function start() { A = { at: 'rest', to: 'rest', t: 0, d: 1, queue: [], wait: 1.2, blink: 2, clock: 0, busy: 0 }; }
  const stop = () => { A = null; };
  // [поза, за сколько секунд, что сделать в конце, ускорение]
  function act(list, now) { if (!A) return; if (now) A.queue = []; A.queue.push(...list); A.busy = 1; }
  const back = (d = 0.3) => ['rest', d];
  const API = {
    start, stop, warm, get on() { return !!A; },
    // полный удар: замах, паузa наверху, удар, отскок
    hit(fn) { act([['raise', 0.24], ['raise', 0.06], ['strike', 0.09, fn, fall], ['bounce', 0.14], back(0.3)], true); },
    nod(fn) { act([['nod', 0.2], back(0.2), ['nod', 0.2], back(0.24), ['show', 0.5, fn], ['show', 0.5], ['look', 0.5], ['look', 1.4], ['show', 0.4], back(0.5)]); },
    shake() { act([['left', 0.2], ['right', 0.22], ['left', 0.22], ['right', 0.22], back(0.2), ['beard', 0.4], ['beard2', 0.6], ['beard', 0.5], ['beard2', 0.6], back(0.4)]); },
    update(dt) {
      if (!A) return; A.clock += dt; A.blink -= dt; if (A.blink < -0.12) A.blink = 2 + Math.random() * 3;
      A.t += dt;
      while (A.t >= A.d) {
        A.t -= A.d; A.at = A.to; const f = A.done; A.done = null; if (f) f();
        if (!A) return;
        if (!A.queue.length) { // сам по себе: дышит, гладит бороду, проверяет клинок, легонько стучит
          A.busy = 0; const r = Math.random();
          if (A.at === 'rest' && A.rested > 2 && r < 0.55) { A.rested = 0; A.queue = r < 0.24 ? [['beard', 0.5], ['beard2', 0.7], ['beard', 0.5], ['beard2', 0.7], back(0.5)] : r < 0.38 ? [['show', 0.6], ['look', 0.7], ['look', 0.9], ['show', 0.6], back(0.6)] : [['lift', 0.3], ['strike', 0.12, tap, fall], ['lift', 0.22], ['strike', 0.12, tap, fall], ['bounce', 0.18], back(0.4)]; }
          else { A.rested = (A.rested || 0) + 1; A.queue = A.at === 'rest' ? [['breath', 1.1], ['rest', 1.2]] : [back(0.4)]; }
        }
        const [to, d, fn, e] = A.queue.shift(); A.to = to; A.d = d; A.done = fn; A.e = e || ease;
      }
    },
    draw(g) {
      if (!A) return; const k = Math.round((A.e || ease)(Math.min(1, A.t / A.d)) * K), shut = A.blink < 0, s = sprite(A.at, A.to, k, shut);
      const f = fire(Math.floor(A.clock * 9) % 6); g.globalCompositeOperation = 'lighter'; drawSprite(g, f, 84, FY - 3); g.globalCompositeOperation = 'source-over';
      g.fillStyle = 'rgba(0,0,0,0.4)'; for (let j = -1; j <= 1; j++) g.fillRect(X - 14 + Math.abs(j) * 3, FY + 1 + j, 28 - Math.abs(j) * 6, 1);
      drawSprite(g, s, X, FY);
    },
    onTap: null,
  };
  const tap = () => { if (API.onTap) API.onTap(); };
  return API;
})();
