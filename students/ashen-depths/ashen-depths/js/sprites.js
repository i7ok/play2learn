// ===== Спрайты боя: те же примитивы, что и в сценах, но на прозрачном фоне и по позам =====
class SpriteScene extends Scene {
  constructor() { super(); this.mask = new Uint8Array(W * H); }
  px(x, y, c, a = 1) {
    super.px(x, y, c, a);
    x = Math.floor(x); y = Math.floor(y);
    if (a > 0.3 && x >= 0 && y >= 0 && x < W && y < H) this.mask[y * W + x] = 1;
  }
}
const SPR_X = 170, SPR_Y = 174; // точка опоры при отрисовке

// draw(S, x, y) -> { c: canvas, ox, oy, white: canvas }
function bakeSprite(draw, o = {}) {
  const S = new SpriteScene();
  S.ambient = o.ambient || [0.5, 0.47, 0.5];
  draw(S, SPR_X, SPR_Y);
  (o.lights || []).forEach(([x, y, r, i, c]) => S.light(SPR_X + x, SPR_Y + y, r, i, c));
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (S.mask[i] || S.emi[i * 3] + S.emi[i * 3 + 1] + S.emi[i * 3 + 2] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  }
  const w = Math.max(1, x1 - x0 + 1), h = Math.max(1, y1 - y0 + 1);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h), d = img.data;
  const rim = o.rim || [70, 52, 40], rx = o.rimSide || -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = x + x0, Y = y + y0, i = Y * W + X, i3 = i * 3, k = (y * w + x) * 4;
    const e0 = S.emi[i3], e1 = S.emi[i3 + 1], e2 = S.emi[i3 + 2];
    if (S.mask[i]) {
      let lr = S.ambient[0], lg = S.ambient[1], lb = S.ambient[2];
      for (const L of S.lights) {
        const dd = Math.hypot(X + 0.5 - L.x, Y + 0.5 - L.y);
        if (dd < L.r) { const f = Math.pow(1 - dd / L.r, 1.6) * L.i; lr += f * L.c[0]; lg += f * L.c[1]; lb += f * L.c[2]; }
      }
      const td = 0.5 + ((BAYER[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 - 0.5) * 0.55;
      const q = v => Math.floor(Math.min(1.7, v) * 8 + td) / 8;
      const edge = X + rx >= 0 && X + rx < W && !S.mask[i + rx] ? 1 : Y > 0 && !S.mask[i - W] ? 0.7 : 0;
      d[k] = Math.min(255, S.col[i3] * q(lr) + e0 + rim[0] * edge);
      d[k + 1] = Math.min(255, S.col[i3 + 1] * q(lg) + e1 + rim[1] * edge);
      d[k + 2] = Math.min(255, S.col[i3 + 2] * q(lb) + e2 + rim[2] * edge);
      d[k + 3] = 255;
    } else {
      const m = Math.max(e0, e1, e2);
      if (m > 30) { const s = 255 / m; d[k] = e0 * s; d[k + 1] = e1 * s; d[k + 2] = e2 * s; d[k + 3] = Math.min(255, m); }
    }
  }
  g.putImageData(img, 0, 0);
  const tint = color => { const t = document.createElement('canvas'); t.width = w; t.height = h; const q = t.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = color; q.fillRect(0, 0, w, h); return t; };
  return { c, ox: x0 - SPR_X, oy: y0 - SPR_Y, w, h, white: tint('#fff3dc'), ghost: tint('#a8382a') };
}

// ---------- Пилигрим: поза собирается из параметров ----------
const PIL = {
  idle0: { hand: [6, -11], sword: 52 }, idle1: { hand: [6, -10], sword: 54, breath: 1, wave: 1 },
  walk0: { hand: [6, -11], sword: 60, legs: 'a', wave: 0 }, walk1: { hand: [6, -11], sword: 56, legs: 'p', breath: -1, wave: 1 },
  walk2: { hand: [6, -11], sword: 60, legs: 'b', wave: 2 }, walk3: { hand: [6, -11], sword: 56, legs: 'p', breath: -1, wave: 1 },
  wind: { hand: [-6, -19], sword: 205, lean: -1, legs: 'b', wave: 1 },
  strike: { hand: [12, -17], sword: -8, lean: 4, legs: 'lunge', wave: 3 },
  heavyWind: { hand: [-1, -29], sword: 235, lean: -2, legs: 'b', two: 1, wave: 1 },
  air: { hand: [2, -30], sword: 262, lean: 2, legs: 'air', two: 1, wave: 3 },
  heavyHit: { hand: [12, -9], sword: 32, lean: 6, dy: 3, legs: 'lunge', two: 1, wave: 3 },
  guard: { hand: [9, -13], sword: -78, lean: -1, dy: 3, legs: 'crouch', two: 1 },
  drink: { hand: [5, -21], flask: 1, lean: -1, breath: 1 },
  hurt: { hand: [3, -12], sword: 78, lean: -5, dy: 1, legs: 'b', wave: 2 },
};
function pilgrimPose(S, x, y, p, who = 'coward') {
  const k = LOOKS[who], cloak = C(k.cloak), hi = C(k.hi), dark = C('#151011'), rag = C(k.rag), rag2 = C(k.rag2), steel = C(k.steel), leather = C('#3a2d23');
  const L = (p.lean || 0) + (who === 'coward' ? 1 : 0), D = (p.dy || 0) - (p.breath || 0) * 0.6 + (who === 'coward' ? 1 : 0); // трус сутулится
  const at = (a, b) => [x + a, y + b], P = a => a.map(([q, r]) => at(q, r));
  const foot = (a, b) => S.rect(x + a, y + b - 1, 3, 1, dark);
  const g = p.legs;
  if (g === 'lunge') { S.tline(...at(-1, -8), ...at(-8, -1), 2, leather); S.tline(...at(2, -8), ...at(8, -1), 2, leather); foot(-10, 0); foot(8, 0); }
  else if (g === 'crouch') { S.tline(...at(-2, -6), ...at(-6, -1), 2, leather); S.tline(...at(2, -6), ...at(5, -1), 2, leather); foot(-7, 0); foot(5, 0); }
  else if (g === 'air') { S.tline(...at(-2, -7), ...at(-7, -5), 2, leather); S.tline(...at(2, -7), ...at(5, -3), 2, leather); foot(-9, -4); foot(5, -2); }
  else if (g === 'a') { S.tline(...at(-1, -8), ...at(-5, -1), 2, leather); S.tline(...at(1, -8), ...at(4, -1), 2, leather); foot(-6, 0); foot(4, 0); }
  else if (g === 'b') { S.tline(...at(-1, -8), ...at(4, -2), 2, leather); S.tline(...at(1, -8), ...at(-4, -1), 2, leather); foot(3, -1); foot(-5, 0); }
  else { S.rect(x - 3, y - 8, 2, 8, leather); S.rect(x + 1, y - 8, 2, 8, leather); foot(-4, 0); foot(1, 0); }
  // посох с фонарём
  S.line(...at(-2 + L, -13 + D), ...at(-9 + L * 0.7, -31 + D), C('#5a4632'));
  lantern(S, ...at(-10 + L * 0.7, -29 + D), 0.5, 40);
  heroBack(S, x, y, who, (who === 'greedy' ? -9 : -8) + L, (who === 'greedy' ? -13 : -10) + D);
  // плащ
  S.poly(P([[-4 + L, -20 + D], [4 + L, -20 + D], [6 + L, -12 + D], [7, -5], [5, -3], [3, -5], [1, -2], [-1, -4], [-3, -2], [-5, -4], [-9, -3], [-6 + L * 0.5, -12 + D]]), cloak);
  S.poly(P([[-4 + L, -19 + D], [-1 + L, -19 + D], [-3, -4], [-9, -3], [-6 + L * 0.5, -12 + D]]), shade(cloak, 0.72));
  S.line(...at(4 + L, -20 + D), ...at(6 + L, -12 + D), hi); S.line(...at(6 + L, -12 + D), ...at(7, -5), hi);
  S.line(...at(-5 + L, -11 + D), ...at(5 + L, -11 + D), C('#1d1613')); S.px(...at(3 + L, -11 + D), C('#c9a54e'));
  if (who === 'brave') { // латы
    const st = C('#8d939e'), st2 = C('#d6dae0');
    S.rect(...at(-2 + L, -18 + D), 6, 6, st); S.line(...at(3 + L, -18 + D), ...at(3 + L, -13 + D), st2); S.ell(...at(-4 + L, -18 + D), 2.6, 2.2, shade(st, 0.8)); S.ell(...at(4 + L, -18 + D), 2.8, 2.4, st2);
  }
  if (who === 'greedy') for (const [a, b] of [[-1, -18], [0, -17], [1, -16], [2, -16], [3, -17], [4, -18]]) S.ex(...at(a + L, b + D), [255, 205, 80], 0.8); // золотая цепь
  if (who === 'crafter') { S.poly(P([[-3 + L, -17 + D], [5 + L, -17 + D], [6, -6], [-2, -5]]), C('#a0673a')); S.line(...at(-3 + L, -17 + D), ...at(-2, -5), C('#5a3418')); S.rect(...at(0 + L, -9 + D), 4, 2, C('#6b4024')); }
  if (who === 'pilgrim') { S.line(...at(1 + L, -18 + D), ...at(2, -5), C('#d8ae4a')); S.line(...at(-1 + L, -14 + D), ...at(4 + L, -14 + D), C('#d8ae4a')); }
  if (who === 'merchant') { S.rect(...at(-4 + L, -12 + D), 10, 2, C('#b03a5a')); S.ell(...at(6 + L, -9 + D), 2.2, 2.6, C('#c9a23a')); S.ex(...at(6 + L, -10 + D), [255, 214, 100], 0.8); }
  if (who === 'paranoid') for (const [a, b] of [[-1, -17], [1, -15], [3, -14], [5, -16]]) { S.ex(...at(a + L, b + D), [150, 230, 80], 0.9); S.px(...at(a + L, b - 1 + D), C('#c9c2a4')); } // связка амулетов
  if (who === 'lazy') for (let k = 0; k < 4; k++) S.px(...at(-3 + k * 2 + L * 0.5, -16 + k * 3 + D), C('#d8cff0')); // звёзды на халате
  // шарф на ветру
  const w = p.wave || 0, wy = [0, 1.5, -1.5, -3][w], wl = (w === 3 ? 6 : 0) + (who === 'brave' ? 4 : 0);
  S.poly(P([[-2 + L, -19 + D], [-9, -18 + D + wy * 0.5], [-15 - wl, -14 + D + wy], [-12 - wl, -13 + D + wy], [-6, -15 + D], [-3 + L, -17 + D]]), rag);
  if (who === 'brave') S.poly(P([[-3 + L, -18 + D], [-10, -16 + D + wy * 0.5], [-15 - wl, -8 + D + wy], [-11, -5 + wy * 0.5], [-6, -8]]), rag2); // плащ храбреца шире
  S.line(...at(-4 + L, -17 + D), ...at(-13 - wl, -13 + D + wy), rag2);
  // капюшон и маска
  heroHead(S, x, y, who, L, -23 + D);
  // рука, меч или фляга
  const [a, b] = [p.hand[0], p.hand[1] + D * 0.5];
  S.tline(...at(3 + L, -17 + D), ...at(a, b), 1.8, cloak);
  if (p.two) S.tline(...at(-1 + L, -16 + D), ...at(a - 1, b), 1.6, shade(cloak, 0.8));
  if (p.flask) {
    S.rect(x + a, y + b - 3, 3, 4, C('#5a2020')); S.ex(x + a + 1, y + b - 2, [255, 60, 50]); S.ex(x + a + 1, y + b - 1, [220, 40, 35]); S.px(x + a + 1, y + b - 4, BONE);
  } else if (p.sword !== undefined) {
    const t = p.sword * Math.PI / 180, cx = Math.cos(t), sy = Math.sin(t), n = k.blade;
    S.line(...at(a + cx * 2, b + sy * 2), ...at(a + cx * n, b + sy * n), steel);
    S.line(...at(a + cx * 2 - sy, b + sy * 2 + cx), ...at(a + cx * (n - 2) - sy, b + sy * (n - 2) + cx), shade(steel, 0.55));
    S.line(...at(a + cx * 2 - sy * 2, b + sy * 2 + cx * 2), ...at(a + cx * 2 + sy * 2, b + sy * 2 - cx * 2), C(who === 'greedy' ? '#e0b040' : '#7a5f3c'));
    if (who === 'brave') S.line(...at(a + cx * 3 + sy, b + sy * 3 - cx), ...at(a + cx * (n - 4) + sy, b + sy * (n - 4) - cx), shade(steel, 0.8));
    if (who === 'crafter') { // боёк молота
      const hx = a + cx * n, hy = b + sy * n; S.tline(...at(hx + sy * 4, hy - cx * 4), ...at(hx - sy * 4, hy + cx * 4), 5, C('#5c5e68')); S.line(...at(hx + sy * 4 + cx * 2, hy - cx * 4 + sy * 2), ...at(hx - sy * 4 + cx * 2, hy + cx * 4 + sy * 2), C('#c8cad2'));
    }
    S.px(...at(a, b), C('#2b2018'));
  }
}

// ---------- Боссы: th — угол замаха в градусах (0 — оружие поднято, ~120 — удар в землю) ----------
const spin = (p, c, deg) => { const t = deg * Math.PI / 180, dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * Math.cos(t) - dy * Math.sin(t), c[1] + dx * Math.sin(t) + dy * Math.cos(t)]; };

// Страж оссуария: костяной рыцарь с пленённым огнём в рёбрах
function wardenPose(S, x, y, th, o = {}) {
  const b1 = C('#cfc4aa'), b2 = C('#8f8570'), b3 = C('#5b5347'), iron = C('#4c5059'), ironHi = C('#8f96a3'), cape = C('#2a2c38'), dark = C('#0c0a0d');
  const f = -1, at = (a, b) => [x + a * f, y + b], P = q => q.map(([a, b]) => at(a, b));
  const st = o.stagger ? 6 : 0;
  // плащ
  S.poly(P([[-12, -78 + st], [8, -80 + st], [14, -50], [10, -6], [2, -10], [-6, -2], [-14, -8], [-24, -1], [-30, -8], [-24, -50]]), cape, 1, false, (px, py) => shade(cape, 0.55 + fbm(px * 0.2, py * 0.06, 23) * 0.9));
  // ноги
  for (const [hx, kx, fx, k] of [[-7, -12, -10, 0.7], [7, 12, 8, 1]]) {
    limb(S, [at(hx, -40 + st * 0.5), at(kx, -21), at(fx, -2)], 6, 4.5, shade(b1, k), shade(b2, k));
    S.poly(P([[kx - 5, -26], [kx + 5, -27], [kx + 4, -17], [kx - 4, -17]]), shade(iron, k)); S.line(...at(kx - 5, -26), ...at(kx + 5, -27), shade(ironHi, k));
    S.poly(P([[fx - 5, -5], [fx + 4, -6], [fx + 11, 0], [fx - 6, 0]]), shade(iron, k * 0.9));
  }
  // таз и позвоночник
  S.ell(...at(0, -42 + st * 0.5), 11, 6, b2); S.ell(...at(0, -43 + st * 0.5), 7, 3, dark);
  S.tline(...at(0, -44 + st * 0.5), ...at(1, -80 + st), 4, b3);
  // огонь в груди
  for (let k = 0; k < 46; k++) { const a = hash(k, 1, 3) * 6.28, r = hash(k, 2, 3) * 9; S.ex(...at(1 + Math.cos(a) * r, -64 + st + Math.sin(a) * r * 1.2), r < 4 ? [255, 236, 190] : r < 7 ? [255, 160, 60] : [200, 70, 30], 0.9); }
  S.light(...at(1, -64 + st), 48, 1.1, [1, 0.6, 0.3]);
  // рёбра
  for (let k = 0; k < 6; k++) {
    const yy = -78 + k * 6 + st, w = 17 - Math.abs(k - 1.5) * 1.6;
    for (let t = 0; t <= 1; t += 0.03) { const a = Math.PI * t; S.px(...at(Math.cos(a) * w + 1, yy + Math.sin(a) * 5), b1); S.px(...at(Math.cos(a) * w + 1, yy + 1 + Math.sin(a) * 5), b2); }
  }
  // дальняя рука со щитом из черепов
  limb(S, [at(-16, -80 + st), at(-25, -64 + st), at(-20, -48 + st)], 5, 4, b2, b3);
  // наплечники
  S.ell(...at(-15, -82 + st), 9, 7, shade(iron, 0.8)); S.ell(...at(17, -83 + st), 10, 8, iron);
  for (const s of [-18, -12, 13, 19, 24]) S.poly(P([[s - 2, -87 + st], [s + 2, -87 + st], [s + 1, -96 + st]]), b1);
  S.line(...at(8, -86 + st), ...at(26, -85 + st), ironHi);
  // череп в короне
  const hx = 5, hy = -97 + st;
  S.ell(...at(hx, hy), 9, 9, b1); S.ell(...at(hx - 2, hy + 1), 7, 8, b2); S.ell(...at(hx + 1, hy - 1), 7.5, 7.5, b1);
  S.poly(P([[hx - 4, hy + 5], [hx + 8, hy + 5], [hx + 7, hy + (o.open ? 14 : 11)], [hx - 2, hy + (o.open ? 13 : 10)]]), b2);
  S.rect(...at(hx + 7, hy + 6), 9, o.open ? 4 : 1, dark);
  for (let k = 0; k < 5; k++) S.px(...at(hx - 1 + k * 2, hy + 6), b1);
  S.circ(...at(hx + 5, hy), 2.4, dark); S.circ(...at(hx - 1, hy), 2.2, dark); S.rect(...at(hx + 3, hy + 3), 2, 2, dark);
  S.ex(...at(hx + 5, hy), [255, 190, 90]); S.ex(...at(hx + 4, hy), [255, 120, 40]); S.ex(...at(hx - 1, hy), [255, 150, 60]);
  S.poly(P([[hx - 10, hy - 5], [hx + 10, hy - 6], [hx + 9, hy - 10], [hx - 9, hy - 9]]), iron);
  for (const [k, h] of [[-8, 8], [-3, 12], [2, 15], [7, 10]]) S.poly(P([[hx + k - 2, hy - 8], [hx + k + 2, hy - 8], [hx + k + 1, hy - 8 - h]]), iron);
  S.line(...at(hx - 9, hy - 9), ...at(hx + 9, hy - 10), ironHi);
  // рука с костяной палицей, вращается вокруг плеча
  const sh = [17, -80 + st], R = (a, b) => at(...spin([a, b], sh, th));
  limb(S, [at(...sh), R(24, -96), R(20, -112)], 6.5, 5, b1, b2);
  const g0 = R(20, -106), g1 = R(8, -150);
  S.tline(...g0, ...g1, 3, C('#5a4632')); S.tline(...R(22, -114), ...R(19, -106), 4.5, b2);
  const m = [8, -150];
  S.circ(...R(...m), 11, b2); S.circ(...R(m[0] + 1, m[1] - 1), 9, b1);
  for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; S.poly([R(m[0] + Math.cos(a - 0.25) * 9, m[1] + Math.sin(a - 0.25) * 9), R(m[0] + Math.cos(a + 0.25) * 9, m[1] + Math.sin(a + 0.25) * 9), R(m[0] + Math.cos(a) * 16, m[1] + Math.sin(a) * 16)], iron); }
  const [mx, my] = R(...m); skull(S, mx, my + 2, b1);
}

// Палач: тот же силуэт, что в зале казни, но топор ходит по дуге
function headsmanPose(S, x, y, th, o = {}) {
  const f = -1, skin = C('#a08672'), sk2 = C('#6e5b4b'), hood = C('#4a1c17'), hood2 = C('#7a322a'), apron = C('#4a3424'), iron = C('#4c4b50'), ironHi = C('#9a9aa2'), wood = C('#4a3626'), dark = C('#100b0b');
  const k = 1.28, st = o.stagger ? 5 : 0, at = (a, b) => [x + a * f * k, y + b * k], P = q => q.map(([a, b]) => at(a, b));
  limb(S, [at(-8, -26), at(-11, -13), at(-9, 0)], 11, 10, sk2, shade(sk2, 0.6)); limb(S, [at(7, -26), at(10, -13), at(9, 0)], 11, 10, sk2, shade(sk2, 0.6));
  S.rect(...at(-5, -3), 13, 4, dark); S.rect(...at(14, -3), 13, 4, dark);
  S.ell(...at(0, -46 + st), 22, 19, skin); S.ell(...at(0, -40 + st), 19, 14, shade(skin, 0.85));
  S.poly(P([[-14, -38 + st], [14, -38 + st], [17, -9], [-17, -9]]), apron, 1, false, (px, py) => shade(apron, 0.6 + fbm(px * 0.25, py * 0.1, 15) * 0.8));
  blood(S, ...at(-4, -22), 6, 17, BLOOD2); blood(S, ...at(6, -14), 5, 19, BLOOD);
  S.line(...at(-15, -38 + st), ...at(15, -38 + st), iron); S.line(...at(-15, -37 + st), ...at(15, -37 + st), ironHi);
  skull(S, ...at(-9, -31 + st), BONE2); skull(S, ...at(0, -30 + st), BONE); skull(S, ...at(9, -31 + st), BONE2);
  const c = [0, -55 + st], R = (a, b) => at(...spin([a, b + st], c, th));
  const axe = () => {
    S.tline(...R(1, -74), ...R(-14, -108), 2.8, wood);
    const ax = [[-18, -104], [-10, -122], [6, -126], [18, -114], [10, -103], [-6, -101]];
    S.poly(ax.map(q => R(...q)), iron, 1, false, (px, py) => shade(C('#66646b'), 0.55 + fbm(px * 0.4, py * 0.4, 13) * 0.6));
    for (let i = 1; i < 4; i++) { const [a0, b0] = R(...ax[i]), [a1, b1] = R(...ax[i + 1]); S.line(a0, b0, a1, b1, o.rage ? [255, 70, 40] : [210, 205, 200], o.rage ? 1 : 0.6, true); }
    if (o.rage) S.light(...R(2, -114), 50, 0.7, [1, 0.2, 0.1]);
  };
  axe();
  limb(S, [at(-13, -55 + st), R(-12, -70), R(-4, -80)], 10, 7, skin, sk2);
  S.poly(P([[-8, -57 + st], [8, -57 + st], [7, -70 + st], [2, -82 + st], [-4, -76 + st], [-8, -68 + st]]), hood, 1, false, (px, py) => shade(hood, 0.75 + fbm(px * 0.2, py * 0.15, 8) * 0.6));
  S.line(...at(7, -70 + st), ...at(2, -82 + st), hood2); S.line(...at(8, -57 + st), ...at(7, -70 + st), hood2);
  for (const ex of [3, 6]) { S.ex(...at(ex, -66 + st), [255, 60, 40]); S.ex(...at(ex, -65.2 + st), [255, 60, 40], 0.6); }
  S.light(...at(4, -66 + st), 16, 0.4, [1, 0.2, 0.1]);
  limb(S, [at(13, -55 + st), R(10, -70), R(2, -78)], 10, 7, skin, sk2);
}

// Гнилой Пастырь: тело из art.js, рука с тесаком рисуется отдельно
function shepherdPose(S, x, y, th, o = {}) {
  boss(S, x, y, { noArm: true, open: o.open });
  const flesh = C('#85766a'), f2 = C('#594d44'), f3 = C('#b3a189');
  const sh = [x - 26, y - 92], R = (a, b) => spin([x + a, y + b], sh, -th);
  limb(S, [sh, R(-44, -98), R(-56, -106)], 8, 5, flesh, f2);
  for (let k = 0; k < 3; k++) S.line(...R(-56, -106), ...R(-60 + k * 2, -112), f3);
  S.tline(...R(-56, -106), ...R(-64, -118), 2, C('#3b2a1e'));
  const bl = [[0, 0], [-1.5, -9], [-4.5, -18], [-9, -27], [-15, -33], [-19.5, -25.5], [-18.8, -16.5], [-15.8, -7.5], [-10.5, 0]].map(([a, b]) => R(-64 + a, -118 + b));
  S.poly(bl, C('#5a4a40'), 1, false, (px, py) => shade(C('#7a6a5e'), 0.5 + fbm(px * 0.35, py * 0.35, 11) * 0.7));
  for (let i = 4; i < bl.length - 1; i++) S.line(...bl[i], ...bl[i + 1], [255, 45, 30], 1, true);
  S.line(...bl[0], ...bl[4], C('#8a7a6a'));
  S.light(...R(-76, -134), 50, 0.6, [1, 0.15, 0.1]);
}

const BOSS_ART = [
  { idle: 152, draw: wardenPose, x: 222, hitX: 196, hitY: -62, hands: [17, -80], reach: 66, tint: ['#d8ccb0', '#8f8570', '#ffb060'], lights: [[-60, -60, 110, 0.5, [1, 0.62, 0.36]]] },
  { idle: -58, draw: headsmanPose, x: 222, hitX: 200, hitY: -58, hands: [0, -70], reach: 72, tint: ['#8a1a15', '#5a1111', '#b04030'], lights: [[-60, -50, 110, 0.55, [1, 0.6, 0.36]]] },
  { idle: 14, draw: shepherdPose, x: 226, hitX: 196, hitY: -70, hands: [26, -92], reach: 60, tint: ['#8a1a15', '#b3a189', '#4f5a30'], lights: [[-70, -50, 120, 0.5, [1, 0.6, 0.36]]] },
];
const SWING = [0, -28, 45, 95, 128]; // покой (свой у каждого босса), замах, дуга, дуга, удар

function chestOpen(S, x, y, k) {
  if (!k) { chestSprite(S, x, y, 2); S.light(x, y - 10, 30, 0.6, [1, 0.75, 0.45]); return; }
  const wood = C('#5b3b22'), lid = C('#3b2414'), iron = C('#6a6a70'), gold = C('#b39a50');
  if (k === 1) {
    S.poly([[x - 10, y - 12], [x + 10, y - 15], [x + 10, y - 19], [x - 10, y - 16]], lid); S.line(x - 10, y - 12, x + 9, y - 15, iron);
    for (let i = -9; i < 10; i++) S.ex(x + i, y - 11, [255, 200, 100], 0.9);
  } else {
    S.rect(x - 10, y - 21, 20, 9, lid); S.rect(x - 8, y - 19, 16, 6, C('#1c110a')); S.rect(x - 10, y - 21, 20, 1, iron); S.rect(x - 1, y - 22, 2, 2, gold); // крышка откинута назад
    for (let i = -8; i < 9; i++) for (let j = 0; j < 3; j++) if (hash(i, j, 4) > j * 0.3) S.ex(x + i, y - 11 - j, j ? [255, 170, 70] : [255, 225, 140], 0.95);
  }
  S.rect(x - 10, y - 10, 20, 10, wood); S.rect(x - 10, y - 10, 20, 1, iron); S.rect(x - 8, y - 10, 1, 10, iron); S.rect(x + 7, y - 10, 1, 10, iron); S.rect(x - 1, y - 9, 2, 3, gold);
  S.light(x, y - 14, 26, 0.6, [1, 0.75, 0.4]);
}
const Sprites = {
  store: {}, who: 'coward',
  get(key, make) { return this.store[key] || (this.store[key] = make()); },
  pilgrim(pose, who = this.who) { return this.get(`p:${who}:${pose}`, () => bakeSprite((S, x, y) => pilgrimPose(S, x, y, PIL[pose], who), { rim: [84, 56, 34], rimSide: 1, ambient: [0.62, 0.57, 0.58] })); },
  kneel(who = this.who) { return this.get(`p:${who}:kneel`, () => bakeSprite((S, x, y) => pilgrimSitting(S, x, y, 1, who), { ambient: [0.6, 0.55, 0.56] })); },
  // k: 0 — закрыт, 1 — приоткрыт, 2 — открыт
  chest(k = 0) { return this.get('chest' + k, () => bakeSprite((S, x, y) => chestOpen(S, x, y, k), { ambient: [1.1, 1, 0.9], rim: [130, 90, 44] })); },
  icon(name) { return this.get('ic:' + name, () => { const c = document.createElement('canvas'); c.width = c.height = 12; const g = c.getContext('2d'); ICONS[name].forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') { g.fillStyle = ICON_PAL[ch]; g.fillRect(x, y, 1, 1); } })); return c; }); },
  boss(tier, i, mode = '') {
    return this.get(`b:${tier}:${i}:${mode}`, () => bakeSprite((S, x, y) => BOSS_ART[tier].draw(S, x, y, i ? SWING[i] : BOSS_ART[tier].idle, { open: mode === 'open', stagger: mode === 'stagger', rage: i === 1 }),
      { ambient: [0.5, 0.48, 0.52], rim: [78, 52, 40], lights: BOSS_ART[tier].lights }));
  },
  warm(tier) { const list = []; for (let i = 0; i < SWING.length; i++) list.push(() => this.boss(tier, i)); list.push(() => this.boss(tier, 2, 'stagger'), () => this.boss(tier, 0, 'open')); Object.keys(PIL).forEach(k => list.push(() => this.pilgrim(k))); return list; },
};

// ---------- Пиксельные иконки боя ----------
const ICON_PAL = { r: '#e8523c', R: '#8e1e17', w: '#efe4ca', g: '#a3957e', o: '#f0b45a', O: '#b8742c', b: '#9fc0e8', B: '#4f6f9c', v: '#9db35a', V: '#55662c', k: '#2a1c18' };
const ICONS = {
  slash: ['.........rr.', '.......rrw..', '......rww...', '.....rww....', '....rww.....', '...rww......', '..rww.......', '..rw........', '.gg.........', 'gg..........', 'g...........', '............'],
  slam: ['....rrrr....', '...rwwwwr...', '...rwwwwr...', '...rwwwwr...', '....rrrr....', '.....gg.....', '.....gg.....', '.....gg.....', '............', 'r..r.rr.r..r', '.r.rrrrrr.r.', 'rrrrrrrrrrrr'],
  rot: ['....vv......', '..vvvvv.....', '.vvVvvvv....', '.vVVvvVvv...', '.vvvvvVVv...', '..vvvvvvvv..', '...vvVvvvvv.', '..vvvvvvVvv.', '.vvVvvvvvv..', '..vvv..vvV..', '...V....v...', '............'],
  doom: ['...rrrrrr...', '..rwwwwwwr..', '.rwwwwwwwwr.', '.rwkkwwkkwr.', '.rwkkwwkkwr.', '.rwwwkkwwwr.', '..rwwwwwwr..', '...rwkwkr...', '...rwwwwr...', '....rrrr....', '............', '............'],
  open: ['............', '..b......b..', '...b....b...', '....b..b....', '.....bb.....', '.b..bwwb..b.', '..b.bwwb.b..', '.....bb.....', '....b..b....', '...b....b...', '..b......b..', '............'],
  strike: ['..........w.', '.........ww.', '........ww..', '.......ww...', '......ww....', '.....ww.....', '.o..ww......', '.oooww......', '..oo........', '.gooo.......', 'gg..o.......', 'g...........'],
  heavy: ['.........www', '.......wwwww', '......wwwwww', '.....wwwwww.', '....wwwwww..', '...wwwwww...', 'oowwwwww....', '.ooowww.....', '..ooow......', '.gg.ooo.....', 'gg....o.....', 'g...........'],
  guard: ['.bbbbbbbbb..', '.bwwwwwwwb..', '.bwBBBBBwb..', '.bwBwwwBwb..', '.bwBwwwBwb..', '.bwBBBBBwb..', '.bwwBBBwwb..', '..bwwBwwb...', '...bwwwb....', '....bwb.....', '.....b......', '............'],
  flask: ['.....gg.....', '.....gg.....', '....gwwg....', '.....ww.....', '....rrrr....', '...rrrrrr...', '..rrwrrrrr..', '..rwrrrrRr..', '..rrrrrRRr..', '...rrRRRr...', '....rrrr....', '............'],
  omen: ['..oooo......', '.oOOOOo.....', '.oO..Oo.....', '.oO..OoOOO..', '.oOOOOooooO.', '..ooooO..oO.', '...OoOOOOoO.', '...OooooooO.', '....OOO.oO..', '....oO..oO..', '....oOOOOo..', '.....oooo...'],
};
const iconURL = {};
function icon(name, px = 36) {
  if (!iconURL[name]) {
    const c = document.createElement('canvas'); c.width = c.height = 12; const g = c.getContext('2d');
    ICONS[name].forEach((row, y) => [...row].forEach((ch, x) => { if (ICON_PAL[ch]) { g.fillStyle = ICON_PAL[ch]; g.fillRect(x, y, 1, 1); } }));
    iconURL[name] = c.toDataURL();
  }
  return `<img src="${iconURL[name]}" width="${px}" height="${px}" alt="${name}" style="image-rendering:pixelated;display:block">`;
}
