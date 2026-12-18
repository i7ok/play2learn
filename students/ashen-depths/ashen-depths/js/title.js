// ===== Главное меню: из бездны поднимается Хозяин глубин, за его головой затмение, перед ним один герой =====
// Сцена собрана из слоёв. Каждый слой печётся один раз, а кадр только двигает их, поэтому живая картинка ничего не стоит.
class LayerScene extends Scene {
  constructor(px, py) { super(px, py); this.mask = new Uint8Array(this.w * this.h); }
  px(x, y, c, a = 1) {
    super.px(x, y, c, a); x = Math.floor(x); y = Math.floor(y);
    if (a > 0.3 && x >= this.x0 && y >= this.y0 && x < this.x1 && y < this.y1) this.mask[(y - this.y0) * this.w + x - this.x0] = 1;
  }
}
const Title = (() => {
  const CX = 92, SUN = [92, 52], SR = 37, GY = 138, HX = 38; // ось колосса, солнце, край утёса, место героя
  const clamp = t => Math.max(0, Math.min(1, t)), smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); }, out3 = t => 1 - (1 - clamp(t)) ** 3;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bay = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  let L = null, A = null, mouse = [0, 0];

  // ---------- слой на прозрачном фоне; кромку подсвечивает затмение, а на вспышке молнии — небо (edge) ----------
  function bake(draw, o = {}) {
    const S = new LayerScene(VIEW.x + 12, VIEW.y + 6); S.ambient = o.ambient || [0.42, 0.37, 0.4]; draw(S);
    const { w, h, x0, y0 } = S, lit = new Float32Array(w * h * 3), c = canvas(w, h), e = canvas(w, h), g = c.getContext('2d'), q = e.getContext('2d'), I = g.createImageData(w, h), E = q.createImageData(w, h);
    for (const K of S.lights) for (let y = Math.max(0, Math.floor(K.y - K.r - y0)); y < Math.min(h, K.y + K.r - y0); y++) for (let x = Math.max(0, Math.floor(K.x - K.r - x0)); x < Math.min(w, K.x + K.r - x0); x++) {
      const d = Math.hypot(x + x0 + 0.5 - K.x, y + y0 + 0.5 - K.y); if (d >= K.r) continue; const f = (1 - d / K.r) ** 1.6 * K.i, k = (y * w + x) * 3; for (let j = 0; j < 3; j++) lit[k + j] += f * K.c[j];
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, i3 = i * 3, k = i * 4, X = x + x0, Y = y + y0, em = Math.max(S.emi[i3], S.emi[i3 + 1], S.emi[i3 + 2]), b = bay(X, Y);
      if (!S.mask[i]) { if (em > 30) { for (let j = 0; j < 3; j++) I.data[k + j] = S.emi[i3 + j] * 255 / em; I.data[k + 3] = Math.min(255, em); } continue; }
      if (o.fade && (Y - o.fade[0]) / (o.fade[1] - o.fade[0]) > b) continue;
      const open = (x && !S.mask[i - 1]) || (x < w - 1 && !S.mask[i + 1]) || (y && !S.mask[i - w]), up = y && !S.mask[i - w], td = 0.5 + (b - 0.5) * 0.55;
      const r = open ? (o.rim ?? 1) * Math.max(0, 1 - Math.hypot(X - SUN[0], Y - SUN[1]) / (o.rimR || 105)) ** 1.1 : 0, rim = [235, 120, 58];
      for (let j = 0; j < 3; j++) I.data[k + j] = Math.min(255, S.col[i3 + j] * Math.floor(Math.min(1.7, S.ambient[j] + lit[i3 + j]) * 8 + td) / 8 + S.emi[i3 + j] + rim[j] * Math.floor(r * 5 + b) / 5);
      I.data[k + 3] = 255;
      const s = open ? (up ? 1 : 0.6) : 0.16; E.data[k] = 196; E.data[k + 1] = 214; E.data[k + 2] = 255; E.data[k + 3] = 255 * s;
    }
    g.putImageData(I, 0, 0); q.putImageData(E, 0, 0); return { c, e, x: x0, y: y0 };
  }

  // ---------- Хозяин глубин ----------
  const BN = C('#a89a86'), BN2 = C('#5e5048'), HB = C('#c2b49c'), CLOTH = C('#40343a'), VOID = C('#060406');
  const both = (pts, f) => { f(pts); f(pts.map(([x, y]) => [2 * CX - x, y])); };
  function body(S) {
    const half = [[92, 60], [72, 80], [60, 93], [40, 99], [20, 111], [6, 131], [-2, 160], [-4, 184], [92, 184]];
    both(half, p => S.poly(p, CLOTH, 1, false, (x, y) => { const u = (x - CX) / (y - 10), n = vnoise(u * 15 + 40, y * 0.022, 31); return shade(CLOTH, 0.35 + n * 0.95 + (fbm(x * 0.2, y * 0.2, 7) - 0.5) * 0.3); }));
    both([[60, 93], [40, 99], [20, 111], [6, 131]], p => { for (let i = 0; i < 3; i++) S.line(...p[i], ...p[i + 1], shade(CLOTH, 1.5)); });
    // на плечах стоят руины: по ним видно, какой он огромный
    const st = C('#2b2326'), tower = (x, y, w, h, roof) => { S.rect(x, y - h, w, h + 5, st); if (roof) S.poly([[x - 1, y - h], [x + w / 2, y - h - roof], [x + w + 1, y - h]], shade(st, 0.8)); else for (let i = 0; i < w; i += 2) S.rect(x + i, y - h - 1, 1, 1, st); };
    tower(50, 96, 5, 12, 6); tower(56, 94, 4, 6, 0); tower(43, 98, 4, 7, 3); tower(132, 96, 5, 10, 0); tower(138, 98, 4, 15, 7); tower(144, 100, 6, 6, 3); tower(157, 107, 3, 9, 4);
    for (const [x, y] of [[33, 102], [152, 103], [166, 112]]) { S.line(x, y, x + 1, y - 8, st); S.line(x + 1, y - 5, x + 4, y - 9, st); S.line(x + 1, y - 4, x - 2, y - 8, st); }
    both([[58, 96], [66, 108], [74, 128], [76, 150]], p => { for (let i = 0; i < 3; i++) S.tline(...p[i], ...p[i + 1], 2, shade(CLOTH, 0.45)); });
    S.ell(CX, 119, 19, 26, VOID); S.light(CX, 120, 62, 1.25, [1, 0.5, 0.24]); S.light(CX, 96, 34, 0.5, [1, 0.5, 0.24]);
  }
  function ribs(S) {
    for (let k = 0; k < 6; k++) { const y = 99 + k * 7, w = 17 - Math.abs(k - 2) * 1.6; both([[91, y], [CX - w * 0.6, y - 1], [CX - w, y + 4], [CX - w - 1, y + 9]], p => limb(S, p, 3, 1.6, BN, BN2)); }
    S.tline(CX, 95, CX, 137, 2.6, BN2); for (let y = 96; y < 138; y += 4) S.rect(CX - 2, y, 4, 2, BN);
    S.light(CX, 120, 46, 1.1, [1, 0.52, 0.24]);
  }
  function hood(S) {
    both([[92, 19], [79, 23], [70, 36], [66, 58], [68, 78], [58, 95], [78, 98], [92, 94]], p => S.poly(p, CLOTH, 1, false, (x, y) => shade(CLOTH, 0.45 + vnoise((x - CX) * 0.35 / (1 + (y - 20) * 0.012), y * 0.04, 17) * 0.9)));
    S.ell(CX, 60, 20, 29, VOID); both([[80, 33], [74, 44], [72, 60], [74, 76], [80, 86]], p => { for (let i = 0; i < 4; i++) S.line(...p[i], ...p[i + 1], shade(CLOTH, 1.75)); });
    S.ambient = [0.72, 0.62, 0.66]; S.light(CX, 104, 40, 0.8, [1, 0.5, 0.25]);
  }
  const HORNS = [[[83, 40], [71, 30], [59, 26], [47, 16], [42, 6]], [[71, 30], [66, 18], [68, 8]], [[59, 26], [50, 28], [40, 25], [33, 17]], [[47, 16], [39, 14], [32, 7]], [[66, 18], [60, 12]], [[40, 25], [33, 27]]];
  function skullTop(S) {
    const horn = C('#54463c'), horn2 = C('#231b19'); HORNS.forEach((h, i) => both(h, p => limb(S, p, i ? 2.6 : 5, i > 3 ? 1 : 1.5, horn, horn2)));
    const tex = (x, y) => shade(BN, 0.72 + fbm(x * 0.16, y * 0.16, 3) * 0.5 - Math.abs(x - CX) * 0.018);
    S.poly([[CX - 14, 50], [CX - 13, 43], [CX - 8, 37], [CX, 35], [CX + 8, 37], [CX + 13, 43], [CX + 14, 50], [CX + 13, 60], [CX + 10, 66], [CX + 7, 77], [CX - 7, 77], [CX - 10, 66], [CX - 13, 60]], BN, 1, false, tex);
    both([[CX - 14, 52], [CX - 2, 56], [CX - 2, 54], [CX - 12, 48]], p => S.poly(p, shade(BN, 1.15)));
    both([[CX - 11.5, 54.5], [CX - 3, 57.5], [CX - 3.5, 62], [CX - 8, 64.5], [CX - 11.5, 61]], p => S.poly(p, VOID)); // глазницы
    S.poly([[CX, 62], [CX - 3, 69.5], [CX - 0.5, 68.5], [CX + 0.5, 68.5], [CX + 3, 69.5]], VOID);
    both([[CX - 9, 66], [CX - 6, 71], [CX - 6, 75]], p => { S.line(...p[0], ...p[1], BN2); S.line(...p[1], ...p[2], BN2); });
    for (let x = -6; x <= 6; x += 2) { S.rect(CX + x - 0.5, 75, 1, 4, shade(BN, 1.12)); S.px(CX + x + 0.5, 76, VOID); }
    S.line(CX + 3, 36, CX + 5, 42, BN2); S.line(CX + 5, 42, CX + 3, 47, BN2); S.line(CX + 5, 42, CX + 9, 45, BN2); S.line(CX - 6, 40, CX - 8, 46, BN2);
    S.light(CX, 92, 46, 1.15, [1, 0.5, 0.24]); S.light(CX, 59, 20, 0.35, [1, 0.35, 0.16]);
  }
  function jaw(S) {
    S.poly([[CX - 11, 66], [CX - 9, 79], [CX - 6, 87], [CX + 6, 87], [CX + 9, 79], [CX + 11, 66], [CX + 7, 80], [CX - 7, 80]], BN, 1, false, (x, y) => shade(BN, 0.62 + fbm(x * 0.2, y * 0.2, 13) * 0.45));
    for (let x = -5; x <= 5; x += 2) S.rect(CX + x - 0.5, 78, 1, 3, BN); S.light(CX, 96, 40, 1.1, [1, 0.5, 0.24]);
  }
  // рука на краю утёса: предплечье с ладонью и четыре пальца, каждый отдельно, чтобы они могли постукивать
  function palm(S) { S.tline(118, 176, 111, 158, 14, VOID); limb(S, [[128, 290], [120, 190], [109, 158]], 8, 6, HB, BN2); limb(S, [[136, 290], [127, 190], [114, 158]], 4, 4, BN2, shade(BN2, 0.6)); S.poly([[99, 143], [110, 143], [118, 153], [116, 166], [104, 168], [98, 158]], VOID); S.poly([[100, 145], [109, 144], [116, 154], [114, 164], [104, 166], [99, 157]], HB, 1, false, (x, y) => shade(HB, 0.6 + fbm(x * 0.25, y * 0.25, 9) * 0.6)); for (let i = 0; i < 4; i++) S.line(103, 148 + i * 5, 112, 151 + i * 3.4, BN2); S.light(70, 124, 80, 0.65, [1, 0.6, 0.36]); }
  function finger(S, i, up) {
    const b = [102 - i * 0.4, 147 + i * 5.4], m = [90 - i * 1.4, 141 + i * 5.8 - up * 0.6], t = [79 + i * 0.4, 147.5 + i * 5.6 - up * 4];
    S.tline(...b, ...m, 7, VOID); S.tline(...m, ...t, 5.6, VOID); S.tline(...t, t[0] - 3, t[1] + 3, 3, VOID); // тёмная обводка отделяет пальцы друг от друга
    limb(S, [b, m], 4.6, 3.8, HB, BN2); limb(S, [m, t], 3.8, 2.2, HB, BN2); S.circ(...b, 2.5, shade(HB, 1.15)); S.circ(...m, 2.2, shade(HB, 1.15)); S.line(...t, t[0] - 3, t[1] + 3, shade(BN2, 0.8)); S.light(64, 124, 60, 0.75, [1, 0.62, 0.38]);
  }

  // ---------- утёс, собор, небо, туман ----------
  function cliff(S) {
    const X0 = S.x0, B = S.y1, rock = C('#3b302e');
    S.poly([[X0, B], [X0, 134], [-30, 136], [0, 140], [16, GY], [52, GY + 1], [70, GY], [82, GY + 2], [92, GY + 7], [88, 156], [95, 168], [88, 184], [93, 210], [84, B]], rock, 1, false, (x, y) => shade(rock, (0.5 + fbm(x * 0.09, y * 0.13, 103) * 0.85) * (y < GY + 4 ? 1.25 : 1) * (1 - clamp((y - 150) / 90) * 0.6) * (fbm(x * 0.05 + 9, y * 0.3, 12) > 0.6 ? 0.6 : 1)));
    const wood = C('#2e2320'), iron = C('#6c6a70'), grave = C('#4c4341');
    S.rect(9, 84, 3, 57, wood); S.rect(7, 84, 20, 2, wood); S.line(11, 95, 19, 86, wood); // виселица
    for (const [x, h, r] of [[62, 15, 0.12], [68, 11, -0.2], [57, 9, 0.3], [-18, 13, 0.1], [-34, 16, -0.15]]) { const y = GY + 1, a = [x + r * h, y - h]; S.line(x, y, ...a, iron); S.line(a[0] - 2, a[1] + 3, a[0] + 3, a[1] + 3 + r * 4, shade(iron, 0.7)); S.px(...a, C('#b39a50')); } // мечи тех, кто был до нас
    for (const x of [-6, -48, -70]) { S.rect(x, GY - 9, 7, 11, grave); S.rect(x + 1, GY - 10, 5, 1, grave); S.rect(x + 3, GY - 7, 1, 5, shade(grave, 0.5)); S.rect(x + 2, GY - 6, 3, 1, shade(grave, 0.5)); }
    bonePile(S, 44, GY + 3, 34, 8, 0.6); skull(S, 73, GY + 1, shade(BONE2, 0.9)); S.light(HX - 12, 108, 66, 1.15, [1, 0.62, 0.34]); S.light(CX, 122, 52, 0.6, [1, 0.45, 0.22]);
  }
  function cathedral(S) {
    const c = C('#1b1416'), P = [[168, 166], [168, 106], [176, 106], [176, 84], [180, 68], [184, 84], [184, 106], [200, 106], [200, 92], [214, 76], [232, 40], [250, 76], [264, 92], [264, 106], [280, 106], [280, 84], [284, 68], [288, 84], [288, 106], [298, 106], [298, 166]];
    S.poly(P, c, 1, false, (x, y) => shade(c, 0.8 + vnoise(x * 0.4, y * 0.1, 5) * 0.4)); for (const x of [190, 207, 256, 273]) { S.rect(x, 98, 2, 60, shade(c, 0.6)); S.poly([[x - 1, 98], [x + 1, 90], [x + 3, 98]], c); }
    for (let x = S.x0; x < S.x1; x++) { const n = 124 - fbm(x * 0.035, 3, 61) * 22; for (let y = Math.floor(n); y < 166; y++) if (x > 296 || x < 170) S.px(x, y, shade(c, 0.85)); } // гряда на горизонте
  }
  function sky(win) {
    const w = VIEW.w, h = VIEW.h, c = canvas(w, h), g = c.getContext('2d'), I = g.createImageData(w, h), r = rng(5);
    const R = win ? [[10, 9, 16], [44, 24, 34], [118, 56, 40], [206, 122, 66]] : [[7, 6, 10], [24, 13, 20], [62, 24, 23], [134, 46, 24]];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = x - VIEW.x, Y = y - VIEW.y, d = Math.hypot(X - SUN[0], (Y - SUN[1]) * 1.15), v = clamp(Math.exp(-Math.max(0, d - 26) / 54) * 2.05 + clamp((Y - 60) / 80) * 0.55 + (fbm(X * 0.018, Y * 0.07, 41) - 0.5) * 1.5 - (Y > 140 ? (Y - 140) / 30 : 0)) * 2.99 * 0.98;
      const q = Math.floor(v * 4 + bay(X, Y)) / 4, i = Math.min(2, Math.floor(q)), f = Math.min(1, q - i), k = (y * w + x) * 4; for (let j = 0; j < 3; j++) I.data[k + j] = R[i][j] + (R[i + 1][j] - R[i][j]) * f; I.data[k + 3] = 255;
    }
    g.putImageData(I, 0, 0); for (let i = 0; i < w * h / 900; i++) { const x = Math.floor(r() * w), y = Math.floor(r() * h * 0.5), X = x - VIEW.x, Y = y - VIEW.y; if (Math.hypot(X - SUN[0], Y - SUN[1]) < 95) continue; g.fillStyle = `rgba(214,204,220,${0.15 + r() * 0.5})`; g.fillRect(x, y, 1, 1); }
    return c;
  }
  // туман и тучи: полоса, которая бесшовно повторяется по ширине
  const TW = 512;
  function strip(h, seed, sx, sy, dens, rgb, lit) {
    const c = canvas(TW, h), g = c.getContext('2d'), I = g.createImageData(TW, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < TW; x++) {
      const u = x / TW, n = fbm(x * sx, y * sy, seed) * (1 - u) + fbm((x - TW) * sx, y * sy, seed) * u, v = clamp((n - 0.5) * 3.2 / (0.75 + Math.abs(u - 0.5) * 0.5) + dens(y / h)), q = Math.floor(v * 4 + bay(x, y)) / 4, k = (y * TW + x) * 4, e = lit ? 0.75 + n * 0.6 : 1;
      I.data[k] = rgb[0] * e; I.data[k + 1] = rgb[1] * e; I.data[k + 2] = rgb[2] * e; I.data[k + 3] = Math.min(1, q) * 235;
    }
    g.putImageData(I, 0, 0); return c;
  }
  function tile(g, c, off, y, a = 1) { g.globalAlpha = a; let x = -VIEW.x - 12 - ((Math.round(off) % TW) + TW) % TW; for (; x < W + VIEW.x + 12; x += TW) g.drawImage(c, x, Math.round(y)); g.globalAlpha = 1; }
  function shadeLayer(fn, rgb) { // затемнение с дизерингом: бездна снизу, тень под текстом
    const w = VIEW.w + 24, h = VIEW.h + 12, c = canvas(w, h), g = c.getContext('2d'), I = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x - VIEW.x - 12, Y = y - VIEW.y - 6, k = (y * w + x) * 4; I.data[k] = rgb[0]; I.data[k + 1] = rgb[1]; I.data[k + 2] = rgb[2]; I.data[k + 3] = 255 * Math.floor(clamp(fn(X, Y)) * 8 + bay(X, Y)) / 8; }
    g.putImageData(I, 0, 0); return { c, x: -VIEW.x - 12, y: -VIEW.y - 6 };
  }

  // ---------- затмение: корона считается по пикселям десять раз в секунду ----------
  const CR = 92, corona = (() => {
    const n = CR * 2 + 1, c = canvas(n, n), g = c.getContext('2d'), I = g.createImageData(n, n), D = new Float32Array(n * n), U = new Float32Array(n * n), V = new Float32Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, d = Math.hypot(x - CR, y - CR) || 1; D[i] = d; U[i] = (x - CR) / d; V[i] = (y - CR) / d; }
    const PAL = [[0, 0, 0, 0], [112, 34, 20, 90], [170, 58, 26, 150], [222, 104, 42, 200], [250, 176, 92, 235], [255, 240, 204, 255]];
    return (t, power, win) => {
      for (let i = 0; i < n * n; i++) {
        const d = D[i], k = i * 4, b = bay(i % n, (i / n) | 0); let p;
        if (d < SR - 1) { p = win ? [255, 226 - (d / SR) * 40, 150 - (d / SR) * 60, 255] : [6, 4, 6, 255]; }
        else if (d > CR) p = PAL[0];
        else { const r = vnoise(U[i] * 3.1 + 9, V[i] * 3.1 + 9 + t * 0.16, 2) * 0.62 + vnoise(U[i] * 8.5 + 30 - t * 0.12, V[i] * 8.5 + 30, 4) * 0.38, reach = (5 + r * r * r * 118) * power, v = clamp(1 - (d - SR) / reach) ** 1.5 + clamp(1 - (d - SR) / 4) * 0.6; p = PAL[Math.min(5, Math.floor(clamp(v) * 5 + b * 0.95))]; }
        I.data[k] = p[0]; I.data[k + 1] = p[1]; I.data[k + 2] = p[2]; I.data[k + 3] = p[3];
      }
      g.putImageData(I, 0, 0); return c;
    };
  })();

  function build() {
    if (L && L.vx === VIEW.x && L.vy === VIEW.y) return; const red = [66, 34, 32], ash = [78, 60, 58];
    L = {
      vx: VIEW.x, vy: VIEW.y,
      sky: sky(false), skyWin: sky(true), cath: bake(cathedral, { ambient: [0.75, 0.7, 0.72], rim: 0.55, rimR: 200 }), cliff: bake(cliff, { rim: 0.8, rimR: 130 }),
      body: bake(body, { rimR: 130 }), ribs: bake(ribs, { rim: 0 }), hood: bake(hood, { rimR: 80, fade: [88, 99] }), skull: bake(skullTop, { rimR: 100 }), jaw: bake(jaw, { rim: 0 }), palm: bake(palm, { rim: 0.6 }), fingers: [0, 1, 2, 3].map(i => [0, 0.5, 1].map(u => bake(S => finger(S, i, u), { rim: 0.6 }))),
      hang: [-2, -1, 0, 1, 2].map(s => bake(S => hanged(S, 24, 86, 9, C('#2c2220'), s), { rim: 0.6 })), fire: [0, 1, 2, 3, 4, 5].map(i => bake(S => flame(S, CX, 141, 10, 34, 4 + i * 3.7, 0), {})),
      storm: strip(64 + VIEW.y, 71, 0.016, 0.05, v => 0.5 - v * 1.15, [38, 24, 30], 1), far: strip(58, 72, 0.022, 0.07, v => 0.42 - Math.abs(v - 0.55) * 1.7, red, 1), mid: strip(60, 73, 0.026, 0.08, v => 0.45 - Math.abs(v - 0.6) * 1.8, ash, 1), near: strip(70 + VIEW.y, 74, 0.018, 0.06, v => -0.35 + v * 0.75, [52, 42, 44], 1),
      abyss: shadeLayer((X, Y) => (Y - 126) / 26, [20, 13, 15]), text: shadeLayer((X, Y) => smooth((X - 130) / 80) * 0.6 * (1 - smooth((X - 300) / 60)), [5, 3, 5]),
    };
  }

  // o: { who, mode: 'menu' | 'win' | 'lose' }
  function start(o) {
    build(); const first = !A, all = Object.keys(LOOKS);
    A = { mode: o.mode || 'menu', who: o.who || all[Math.floor(Math.random() * all.length)], t: A ? A.t : 0, rise: first && !calm() && o.mode === 'menu' ? 0 : 1, hand: 0, m: [0, 0], roar: 0, next: 9 + Math.random() * 5, bolt: null, flash: 0, storm: 4 + Math.random() * 3, blink: 3, fx: new FX(), tap: -1, birds: Array.from({ length: 9 }, (_, i) => ({ a: i * 0.7 + Math.random() * 0.4, r: 46 + (i * 17) % 42, h: 30 + (i * 13) % 34, s: 0.28 + (i % 4) * 0.05, f: i * 1.7 })), wide: 0, corona: 0, pose: 0 };
    if (A.rise === 1) A.hand = 1; return A.mode === 'win' ? L.skyWin : L.sky;
  }
  function roar(loud) { if (!A || A.mode === 'win' || A.rise < 1 || A.roar > 0) return; A.roar = 2.6; A.next = 18 + Math.random() * 12; A.wide = 1; A.pose = 2.6; if (loud) Sound.play('titan'); if (!calm()) A.fx.shake(2, 1.6); }
  function strike() { // молния; при вспышке на утёсе оказывается другой герой
    const x0 = 120 + Math.random() * 150, pts = [[x0, -VIEW.y]]; while (pts[pts.length - 1][1] < 92) { const [x, y] = pts[pts.length - 1]; pts.push([x + (Math.random() - 0.5) * 16, y + 5 + Math.random() * 9]); }
    const k = 2 + Math.floor(Math.random() * 4), fork = [pts[k]]; for (let i = 0; i < 5; i++) { const [x, y] = fork[i]; fork.push([x + 3 + Math.random() * 8, y + 4 + Math.random() * 5]); }
    A.bolt = [pts, fork]; A.flash = 1; A.storm = 10 + Math.random() * 9; Sound.play('thunder');
    if (A.mode === 'menu' && !A.keep) { const all = Object.keys(LOOKS).filter(k => k !== A.who); A.who = all[Math.floor(Math.random() * all.length)]; }
  }

  function update(dt) {
    if (!A) return; A.t += dt; const f = A.fx, still = calm(), win = A.mode === 'win', t = A.t;
    for (const i of [0, 1]) A.m[i] += ((still ? 0 : mouse[i]) - A.m[i]) * Math.min(1, dt * 2.5);
    if (A.rise < 1) { A.rise = Math.min(1, A.rise + dt / 3.4); if (Math.random() < dt * 30) f.add({ x: 40 + Math.random() * 110, y: 140, vx: (Math.random() - 0.5) * 20, vy: -10 - Math.random() * 25, life: 1.6, color: '#6a5450' }); }
    else if (A.hand < 1) { A.hand = Math.min(1, A.hand + dt / 0.5); if (A.hand >= 1) { f.shake(2, 0.4); f.burst(84, GY + 3, 46, { dir: -1.57, spread: 2.6, speed: 46, g: 70, colors: ['#8a7468', '#5e4c46', '#b09a88'], life: 1.4 }); Sound.play('slam'); } }
    if (!win) {
      if ((A.next -= dt) < 0) roar(true); if (!still && (A.storm -= dt) < 0) strike();
      A.roar = Math.max(0, A.roar - dt); A.pose = Math.max(0, A.pose - dt); if ((A.blink -= dt) < -0.16) A.blink = 2.5 + Math.random() * 5;
      const o = open(); if (o > 0.4) for (let i = Math.random() < 0.5 ? 2 : 1; i < 3; i++) f.add({ x: CX - 4 + Math.random() * 8, y: 82, vx: (Math.random() - 0.5) * 60, vy: 8 + Math.random() * 26, g: -60, life: 1.1, color: ['#ffd08a', '#ff8a3a', '#c9482a'][i], add: 1 });
      if (Math.random() < dt * 9 * A.rise) f.add({ x: CX - 12 + Math.random() * 24, y: 134 - Math.random() * 24, vx: (Math.random() - 0.5) * 8, vy: -12 - Math.random() * 18, life: 2.6, color: Math.random() < 0.5 ? '#ff9a45' : '#d8582a', add: 1 });
      if (A.tap < 0 && A.hand >= 1 && Math.random() < dt * 0.22) A.tap = 0; if (A.tap >= 0 && (A.tap += dt) > 1.6) A.tap = -1;
    }
    A.wide += ((A.roar > 0 ? 1 : 0) - A.wide) * Math.min(1, dt * (A.roar > 0 ? 4 : 0.5)); A.flash = Math.max(0, A.flash - dt * 1.7); for (const b of A.birds) b.a += b.s * dt * (1 + A.wide * 3);
    if (Math.random() < dt * 16 * VIEW.w / W) f.add({ x: Math.random() * (VIEW.w + 60) - VIEW.x, y: -2 - VIEW.y, vx: -7 - Math.random() * 12, vy: 8 + Math.random() * 12, life: 13 + VIEW.y / 6, color: win ? '#e8c890' : Math.random() < 0.14 ? '#c9703a' : '#7a6e6a' });
    if (Math.random() < dt * 5) f.add({ x: 96 + Math.random() * (W + VIEW.x - 96), y: 182 + VIEW.y, vx: -3, vy: -14 - Math.random() * 12, life: 5, color: '#d8582a', add: 1 });
    f.update(dt);
  }
  const open = () => (A.roar > 0 ? smooth((2.6 - A.roar) / 0.35) * smooth(A.roar / 0.7) : 0);

  function draw(g) {
    if (!A) return; const t = A.t, win = A.mode === 'win', f = A.fx, [sx, sy] = f.offset(), mx = A.m[0], my = A.m[1];
    const P = d => [Math.round(-mx * d), Math.round(-my * d * 0.5)], put = (l, d, x = 0, y = 0) => { const [a, b] = P(d); g.drawImage(l.c, l.x + a + Math.round(x), l.y + b + Math.round(y)); }, flashOn = (l, d, x, y) => { if (A.flash <= 0) return; const [a, b] = P(d); g.globalAlpha = A.flash ** 1.5 * 0.8; g.drawImage(l.e, l.x + a + Math.round(x || 0), l.y + b + Math.round(y || 0)); g.globalAlpha = 1; };
    g.save(); g.translate(sx, sy); g.imageSmoothingEnabled = false;
    const o = win ? 0 : open(), power = (win ? 1.25 : 0.86 + 0.1 * Math.sin(t * 0.9)) * (1 + o * 0.5) * (0.35 + 0.65 * smooth(A.rise * 1.6));
    if (!A.sun || t - A.corona > 0.1) { A.sun = corona(t, power, win); A.corona = t; }
    tile(g, L.storm, t * 3.2 + mx * 2, -VIEW.y - 4, win ? 0.5 : 0.95);
    const [ax, ay] = P(1); g.drawImage(A.sun, SUN[0] - CR + ax, SUN[1] - CR + ay);
    tile(g, L.far, t * 2 + 90 + mx * 2, 84, win ? 0.6 : 0.9);
    if (A.flash > 0) { g.fillStyle = `rgba(150,170,230,${0.2 * A.flash ** 2})`; g.fillRect(-VIEW.x, -VIEW.y, VIEW.w, VIEW.h); if (A.flash > 0.45) A.bolt.forEach((q, i) => { for (let j = 1; j < q.length; j++) { const a = q[j - 1], b = q[j], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); g.fillStyle = i ? 'rgba(170,190,255,0.8)' : '#eef2ff'; for (let k = 0; k < n; k++) g.fillRect(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), 1, 1); } }); }
    put(L.cath, 2); flashOn(L.cath, 2);
    [[190, 112], [207, 112], [232, 96], [231, 104], [256, 112], [273, 112], [232, 66]].forEach(([x, y], i) => { const [a, b] = P(2), v = 0.35 + 0.4 * vnoise(t * 2.2, i * 7, 3); g.fillStyle = `rgba(255,150,64,${v})`; g.fillRect(x + a, y + b, 1, 2); });
    birds(g, false);
    if (!win) colossus(g, put, flashOn, P, o);
    put(L.abyss, 3); tile(g, L.mid, t * 5 + mx * 4, 112, 0.75);
    const h = A.who, [cx, cy] = P(6);
    put(L.cliff, 6); flashOn(L.cliff, 6); if (!win) hand(g, put, flashOn);
    put(L.hang[2 + Math.round(Math.sin(t * 1.1) * 1.4 + Math.sin(t * 0.37) * 0.6)], 6);
    hero(g, h, cx, cy, o);
    birds(g, true); tile(g, L.near, t * 9 + mx * 9, 144, 0.6); f.draw(g);
    put(L.text, 0); g.restore();
    if (A.rise < 0.3) { g.fillStyle = `rgba(3,2,4,${1 - A.rise / 0.3})`; g.fillRect(-VIEW.x, -VIEW.y, VIEW.w, VIEW.h); }
  }

  function colossus(g, put, flashOn, P, o) {
    const t = A.t, up = out3(A.rise), dy = (1 - up) * 96 + Math.sin(t * 0.8) * 1.3, dx = Math.sin(t * 0.31) * 1.2, look = A.m[0] * 2.4 + Math.sin(t * 0.23) * 1.6, hx = dx + look, hy = dy + Math.sin(t * 0.8 - 0.7) * 1.5 + A.m[1] * 1.2 - o * 2, [px, py] = P(3), hot = 0.6 + 0.25 * Math.sin(t * 1.6) + 0.12 * vnoise(t * 7, 1, 2) + o * 0.5;
    put(L.body, 3, dx, dy); flashOn(L.body, 3, dx, dy);
    [[52, 88], [140, 88], [140, 93], [146, 97], [45, 94], [158, 101]].forEach(([x, y], i) => { if (vnoise(t * 0.5, i * 5, 8) < 0.3) return; g.fillStyle = `rgba(255,186,92,${0.55 + 0.35 * vnoise(t * 3, i * 3, 9)})`; g.fillRect(Math.round(x + dx) + px, Math.round(y + dy) + py, 1, 1); });
    // сердце-горн: пламя за рёбрами
    g.globalCompositeOperation = 'lighter'; glowDisc(g, CX + dx + px, 122 + dy + py, 34, '255,104,40', hot); g.globalAlpha = Math.min(1, 0.6 + hot * 0.4); put(L.fire[Math.floor(t * 9) % 6], 3, dx, dy); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    put(L.ribs, 3, dx, dy); put(L.hood, 3, dx + look * 0.45, dy + (hy - dy) * 0.6); flashOn(L.hood, 3, dx + look * 0.45, dy + (hy - dy) * 0.6);
    if (o > 0.05) { g.globalCompositeOperation = 'lighter'; glowDisc(g, CX + hx + px, 82 + hy + py, 22, '255,120,46', o); g.globalCompositeOperation = 'source-over'; }
    put(L.jaw, 3, hx, hy + 1 + o * 7 + (A.roar > 0 ? Math.sin(t * 40) * 0.6 * o : 0)); put(L.skull, 3, hx, hy); flashOn(L.skull, 3, hx, hy);
    const shut = A.blink < 0 && !o, wake = smooth((A.rise - 0.75) / 0.2);
    if (wake > 0) for (const s of [-1, 1]) { const ex = Math.round(CX + s * 7 + hx + A.m[0] * 1.3) + px - (s > 0 ? 1 : 0), ey = Math.round(60 + hy + A.m[1]) + py; if (shut) { g.fillStyle = '#7a2414'; g.fillRect(ex - 1, ey + 1, 3, 1); continue; } g.globalCompositeOperation = 'lighter'; glowDisc(g, ex, ey, 9 + Math.round(o * 2), '255,84,34', wake * (0.7 + 0.2 * Math.sin(t * 3 + s))); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#ff7a35'; g.fillRect(ex - 1, ey - 1, 3, 3); g.fillStyle = '#fff0c4'; g.fillRect(ex, ey, 1, 1); if (o > 0.3) g.fillRect(ex - 1, ey, 3, 1); }
    // клетки на цепях висят на рогах и отстают от движения головы
    for (const [x, y, n, k] of [[40, 26, 20, 0], [144, 26, 15, 1], [60, 28, 9, 2]]) { const w = Math.sin(t * 1.3 + k * 2) * 2 - look * 0.5 + o * Math.sin(t * 18 + k) * 1.5; for (let i = 0; i <= n; i++) { g.fillStyle = i % 2 ? '#3a2f2c' : '#1c1515'; g.fillRect(Math.round(x + hx + w * (i / n) ** 2) + px, Math.round(y + hy + i) + py, 1, 1); } const q = Math.round(x + hx + w) + px, b = Math.round(y + hy + n) + py; g.fillStyle = '#1c1515'; g.fillRect(q - 2, b, 5, 1); g.fillRect(q - 2, b + 6, 5, 1); for (let i = -2; i <= 2; i += 2) g.fillRect(q + i, b, 1, 7); g.fillStyle = k === 1 ? '#ffb45a' : '#6a5a4c'; g.fillRect(q, b + 3, 1, 2); }
  }
  function hand(g, put, flashOn) {
    if (A.hand <= 0) return; const t = A.t, y = A.hand < 1 ? (A.hand < 0.7 ? 46 - 60 * out3(A.hand / 0.7) : -14 + 14 * ((A.hand - 0.7) / 0.3) ** 2) : Math.sin(t * 0.8) * 0.6, grip = open();
    put(L.palm, 6, 0, y); flashOn(L.palm, 6, 0, y);
    for (let i = 3; i >= 0; i--) { const q = A.tap >= 0 ? clamp(1 - Math.abs(A.tap - 0.25 - i * 0.14 - (A.tap > 0.85 ? 0.75 : 0)) / 0.12) : 0, u = A.hand < 1 ? 2 : Math.round(q * 2); put(L.fingers[i][u], 6, -grip * 2, y); }
  }
  function hero(g, who, cx, cy, o) {
    const t = A.t, lose = A.mode === 'lose', brace = A.pose > 0.2, k = Math.floor(t * 1.5) % 2, s = lose ? Sprites.kneel(who) : Sprites.pilgrim(brace ? 'guard' : 'idle' + k, who), x = HX + cx - (brace && A.pose > 1 ? 1 + Math.floor(t * 20) % 2 : 0), y = GY + 1 + cy;
    g.globalCompositeOperation = 'lighter'; glowDisc(g, x - 11, y - 28, 34 + Math.round(Math.sin(t * 9) + Math.sin(t * 5.3)), '255,150,70', 0.5 + 0.06 * Math.sin(t * 12)); g.globalCompositeOperation = 'source-over';
    g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(x - 10, y, 22, 1); g.fillRect(x - 7, y + 1, 16, 1); drawSprite(g, s, x, y); if (A.flash > 0.5) drawSprite(g, s, x, y, { img: s.white, alpha: (A.flash - 0.5) * 1.4 });
  }
  function birds(g, front) { // вороньё кружит вокруг рогов, от рёва разлетается шире
    const t = A.t, win = A.mode === 'win'; if (!win && A.rise < 0.5) return; const [px, py] = [Math.round(-A.m[0] * 3.5), Math.round(-A.m[1] * 2)];
    for (const b of A.birds) { const z = Math.sin(b.a); if (z > 0 !== front) continue; const r = b.r * (1 + A.wide * 0.8), x = Math.round(CX + Math.cos(b.a) * r) + px, y = Math.round(b.h + z * r * 0.22 + Math.sin(t * 1.3 + b.f) * 3 - A.wide * 10) + py, h = [-2, -1, 1, 0][Math.floor(t * (7 + A.wide * 5) + b.f) % 4], big = front ? 3 : 2; g.fillStyle = front ? '#080506' : '#1a1012'; g.fillRect(x - 1, y, 3, 1); for (const s of [-1, 1]) for (let i = 1; i <= big; i++) g.fillRect(x + s * (i + 1), y + Math.round(h * i / big), 1, 1); }
  }
  addEventListener('pointermove', e => { mouse = [clamp(e.clientX / innerWidth) * 2 - 1, clamp(e.clientY / innerHeight) * 2 - 1]; });
  return { start, update, draw, roar, strike, resize() { build(); return A && A.mode === 'win' ? L.skyWin : L.sky; }, over: (x, y) => !!A && A.mode !== 'win' && Math.abs(x - CX) < 60 && y > 6 && y < 136, get state() { return A; } };
})();
