// ===== Пиксель-арт: движок, реквизит, сцены (сгенерировано из макетов) =====
// Мини-движок пиксель-арта 320x180: базовый цвет + свечение + свет с дизерингом + туман
const W = 320, H = 180;
// Экран бывает шире и выше, чем 16:9. Основная сцена всегда 320x180, а VIEW — сколько пикселей дорисовать вокруг неё
const VIEW = { x: 0, y: 0, get w() { return W + 2 * this.x; }, get h() { return H + 2 * this.y; } };
const C = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
function hash(x, y, s = 0) {
  let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, y, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, s = 0, o = 4) {
  let f = 0, a = 0.5, fr = 1;
  for (let i = 0; i < o; i++) { f += a * vnoise(x * fr, y * fr, s + i * 17); a *= 0.5; fr *= 2; }
  return f / 0.9375;
}
function rng(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

class Scene {
  constructor(padX = 0, padY = 0) {
    this.x0 = -padX; this.y0 = -padY; this.x1 = W + padX; this.y1 = H + padY; this.w = W + 2 * padX; this.h = H + 2 * padY;
    this.col = new Float32Array(this.w * this.h * 3);
    this.emi = new Float32Array(this.w * this.h * 3);
    this.fog = new Float32Array(this.w * this.h);
    this.lights = [];
    this.ambient = [0.05, 0.05, 0.07];
    this.fogColor = [70, 74, 88];
    this.vignette = 0.45;
  }
  px(x, y, c, a = 1) {
    x = Math.floor(x); y = Math.floor(y);
    if (x < this.x0 || y < this.y0 || x >= this.x1 || y >= this.y1) return;
    const i = ((y - this.y0) * this.w + x - this.x0) * 3, s = this.col;
    s[i] += (c[0] - s[i]) * a; s[i + 1] += (c[1] - s[i + 1]) * a; s[i + 2] += (c[2] - s[i + 2]) * a;
  }
  ex(x, y, c, a = 1) {
    x = Math.floor(x); y = Math.floor(y);
    if (x < this.x0 || y < this.y0 || x >= this.x1 || y >= this.y1) return;
    const i = ((y - this.y0) * this.w + x - this.x0) * 3, s = this.emi;
    s[i] += c[0] * a; s[i + 1] += c[1] * a; s[i + 2] += c[2] * a;
  }
  put(e, x, y, c, a) { if (e) this.ex(x, y, c, a); else this.px(x, y, c, a); }
  rect(x, y, w, h, c, a = 1, e = false) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(e, x + i, y + j, c, a); }
  circ(cx, cy, r, c, a = 1, e = false) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) this.put(e, x, y, c, a);
  }
  ell(cx, cy, rx, ry, c, a = 1, e = false) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) this.put(e, x, y, c, a);
  }
  poly(pts, c, a = 1, e = false, tex = null) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const px = x + 0.5, py = y + 0.5;
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) this.put(e, x, y, tex ? tex(x, y) : c, a);
      }
  }
  line(x0, y0, x1, y1, c, a = 1, e = false, dash = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      if (dash && Math.floor(i / dash) % 2) continue;
      this.put(e, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, a);
    }
  }
  tline(x0, y0, x1, y1, w, c, a = 1, e = false) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) this.circ(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w / 2, c, a, e);
  }
  light(x, y, r, i, c = [1, 0.6, 0.3], glow = 0) { this.lights.push({ x, y, r, i, c, glow }); }
  fogAt(x, y, d) { x = Math.floor(x); y = Math.floor(y); if (x < this.x0 || y < this.y0 || x >= this.x1 || y >= this.y1) return; this.fog[(y - this.y0) * this.w + x - this.x0] += d; }
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function render(S, canvas) {
  const ctx = canvas.getContext('2d');
  const w = S.w, h = S.h, img = ctx.createImageData(w, h), d = img.data;
  const LV = 8;
  // свет копим заранее: каждый источник трогает только свой круг, поэтому даже сотня факелов не тормозит
  const lit = new Float32Array(w * h * 3), halo = new Float32Array(w * h * 3);
  for (const L of S.lights) {
    const X0 = Math.max(S.x0, Math.floor(L.x - L.r)), X1 = Math.min(S.x1, Math.ceil(L.x + L.r)), Y0 = Math.max(S.y0, Math.floor(L.y - L.r)), Y1 = Math.min(S.y1, Math.ceil(L.y + L.r));
    for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) {
      const dx = x + 0.5 - L.x, dy = y + 0.5 - L.y, dd = Math.sqrt(dx * dx + dy * dy); if (dd >= L.r) continue;
      const k = ((y - S.y0) * w + x - S.x0) * 3, f = Math.pow(1 - dd / L.r, 1.6) * L.i; lit[k] += f * L.c[0]; lit[k + 1] += f * L.c[1]; lit[k + 2] += f * L.c[2];
      if (L.glow && dd < L.r * 0.45) { let g = 1 - dd / (L.r * 0.45); g = g * g * g * L.glow * 0.55; halo[k] += g * L.c[0]; halo[k + 1] += g * L.c[1]; halo[k + 2] += g * L.c[2]; }
    }
  }
  for (let y = S.y0; y < S.y1; y++) for (let x = S.x0; x < S.x1; x++) {
    const i = (y - S.y0) * w + x - S.x0, i3 = i * 3;
    const lr = S.ambient[0] + lit[i3], lg = S.ambient[1] + lit[i3 + 1], lb = S.ambient[2] + lit[i3 + 2], gr = halo[i3], gg = halo[i3 + 1], gb = halo[i3 + 2];
    const t = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16, td = 0.5 + (t - 0.5) * 0.55;
    const q = v => Math.floor(Math.min(1.7, v) * LV + td) / LV;
    const gq = v => Math.floor(Math.min(1, v) * LV + td) / LV * 255;
    const lum = (lr + lg + lb) / 3;
    const fd = Math.min(1, S.fog[i]);
    const fq = Math.floor(fd * (0.18 + Math.min(1, lum) * 0.75) * 6 + td) / 6;
    let r = S.col[i3] * q(lr) + S.emi[i3] + gq(gr) + S.fogColor[0] * fq * (0.5 + lr);
    let g = S.col[i3 + 1] * q(lg) + S.emi[i3 + 1] + gq(gg) + S.fogColor[1] * fq * (0.5 + lg);
    let b = S.col[i3 + 2] * q(lb) + S.emi[i3 + 2] + gq(gb) + S.fogColor[2] * fq * (0.5 + lb);
    const vx = (x - S.x0) / w - 0.5, vy = (y - S.y0) / h - 0.5;
    const v = Math.max(0.25, 1 - S.vignette * (vx * vx * 1.5 + vy * vy * 2) * 1.4);
    const n = (hash(x, y, 99) - 0.5) * 4;
    d[i * 4] = Math.max(0, Math.min(255, r * v + 5 + n));
    d[i * 4 + 1] = Math.max(0, Math.min(255, g * v + 5 + n));
    d[i * 4 + 2] = Math.max(0, Math.min(255, b * v + 9 + n));
    d[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

// Пропсы и персонажи
const BONE = C('#c9bda3'), BONE2 = C('#8c816d'), BLOOD = C('#5a1111'), BLOOD2 = C('#8a1a15');
const EMBER = [255, 150, 55], EMBER_HOT = [255, 228, 160];
const RED_EYE = [255, 45, 30];

function rockTex(base, s, sc = 0.08) {
  return (x, y) => {
    const n = fbm(x * sc, y * sc, s), n2 = vnoise(x * 0.4, y * 0.4, s + 5);
    let k = 0.6 + n * 0.55 + (n2 - 0.5) * 0.2;
    if (fbm(x * 0.22, y * 0.11, s + 9) > 0.68) k *= 0.55;
    return shade(base, k);
  };
}
function fillTex(S, x0, y0, x1, y1, tex) {
  for (let y = Math.max(S.y0, y0); y < Math.min(S.y1, y1); y++)
    for (let x = Math.max(S.x0, x0); x < Math.min(S.x1, x1); x++) { const c = tex(x, y); if (c) S.px(x, y, c); }
}
function bricks(S, x0, y0, x1, y1, base, seed, bw = 14, bh = 7) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const row = Math.floor(y / bh), off = row % 2 ? bw >> 1 : 0;
    const bx = (x + off) % bw, by = y % bh;
    const id = hash(Math.floor((x + off) / bw), row, seed);
    let k = 0.7 + id * 0.35 + (fbm(x * 0.2, y * 0.2, seed) - 0.5) * 0.35;
    if (bx === 0 || by === 0) k = 0.35;
    if (fbm(x * 0.3, y * 0.3, seed + 4) > 0.7) k *= 0.6;
    S.px(x, y, shade(base, k));
  }
}
function skull(S, x, y, c = BONE, f = 1) {
  S.circ(x, y - 3, 2.3, c);
  S.rect(x - 1, y - 1, 3, 1, shade(c, 0.85));
  S.px(x - 1, y - 3, C('#120c0c')); S.px(x + 1, y - 3, C('#120c0c'));
  S.px(x, y - 2, shade(c, 0.5));
}
function bone(S, x, y, len, ang, c = BONE) {
  const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
  S.line(x, y, x2, y2, c);
  S.px(x - 1, y, c); S.px(x2 + 1, y2, c);
}
function ribcage(S, x, y, c = BONE2) {
  S.line(x, y - 1, x + 9, y - 1, c);
  for (let k = 0; k < 5; k++) { S.line(x + 1 + k * 2, y - 1, x + 2 + k * 2, y - 5 + Math.abs(k - 2) * 0.5, c); }
}
function bonePile(S, x, y, w, seed, dim = 1) {
  const r = rng(seed);
  for (let i = 0; i < w * 0.5; i++) {
    const bx = x + r() * w, c = shade(r() > 0.5 ? BONE : BONE2, dim * (0.7 + r() * 0.3));
    const t = r();
    if (t < 0.25) skull(S, bx, y + 1 - r() * 2, c);
    else if (t < 0.4) ribcage(S, bx, y, shade(BONE2, dim));
    else bone(S, bx, y - r() * 2, 3 + r() * 5, (r() - 0.5) * 1.2, c);
  }
}
function blood(S, x, y, r, seed, c = BLOOD) {
  const g = rng(seed);
  S.ell(x, y, r, r * 0.35, c, 0.9);
  for (let i = 0; i < r * 2; i++) S.px(x + (g() - 0.5) * r * 3.2, y + (g() - 0.5) * r * 0.9, c, 0.8);
}
function candle(S, x, y, h, on = true, li = 0.5) {
  S.rect(x, y - h, 2, h, C('#cfc2a2'));
  S.px(x + 2, y - h + 1, C('#cfc2a2')); S.px(x - 1, y - 1, C('#cfc2a2'));
  if (!on) return;
  S.ex(x, y - h - 1, [255, 200, 110]); S.ex(x + 1, y - h - 1, [255, 160, 60], 0.9);
  S.ex(x, y - h - 2, [255, 230, 160]); S.ex(x, y - h - 3, [255, 140, 50], 0.6);
  S.light(x + 1, y - h - 2, 44, li * 1.3, [1, 0.62, 0.3], 0.16);
}
function candles(S, x, y, n, seed, li = 0.35) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) candle(S, x + i * 3 + Math.floor(r() * 2), y, 2 + Math.floor(r() * 6), r() > 0.12, li);
}
function chain(S, x, y0, y1, c = C('#3e3b3c')) {
  for (let y = y0; y < y1; y++) {
    const k = (y - y0) % 4;
    if (k === 0 || k === 2) S.px(x, y, c);
    else if (k === 1) { S.px(x - 1, y, c); S.px(x + 1, y, c); }
    else S.px(x, y, shade(c, 0.7));
  }
}
function hanged(S, x, ytop, len, c = C('#2a2220'), sway = 0) {
  S.line(x, ytop, x + sway, ytop + len, C('#3a2f25'));
  const hx = x + sway, hy = ytop + len;
  S.circ(hx + 1, hy + 2, 2.2, c);
  S.poly([[hx - 2, hy + 3], [hx + 3, hy + 3], [hx + 3, hy + 13], [hx - 2, hy + 13]], c);
  S.line(hx - 2, hy + 4, hx - 3, hy + 11, c); S.line(hx + 3, hy + 4, hx + 4, hy + 11, c);
  S.line(hx - 1, hy + 13, hx - 1, hy + 21, c); S.line(hx + 2, hy + 13, hx + 2, hy + 20, c);
}
function cage(S, x, ytop, len, withBody = true) {
  const iron = C('#3a3638');
  S.line(x, ytop, x, ytop + len, iron);
  const cy = ytop + len;
  for (let i = 0; i <= 4; i++) S.line(x - 5 + i * 2.5, cy, x - 5 + i * 2.5, cy + 16, iron);
  S.line(x - 5, cy, x + 5, cy, iron); S.line(x - 5, cy + 16, x + 5, cy + 16, iron);
  S.ell(x, cy, 5, 2, iron);
  if (withBody) {
    const b = C('#2c2422');
    S.circ(x + 1, cy + 5, 2, BONE2); S.px(x, cy + 5, C('#100b0b')); S.px(x + 2, cy + 5, C('#100b0b'));
    S.rect(x - 1, cy + 7, 4, 6, b); S.line(x + 2, cy + 8, x + 4, cy + 13, BONE2); S.line(x - 1, cy + 13, x - 3, cy + 16, BONE2);
  }
}
function flame(S, cx, by, w, h, seed, li = 1.1, lr = 120) {
  for (let y = Math.floor(by - h); y <= by; y++) for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
    const u = (x + 0.5 - cx) / w, v = (by - y) / h;
    const n = fbm(x * 0.25, y * 0.18 + seed, seed) - 0.5;
    const f = (1 - v) - Math.abs(u + n * 0.5 * v) * (1.15 + v * 1.4) + n * 0.55;
    if (f > 0.62) S.ex(x, y, [255, 240, 190]);
    else if (f > 0.42) S.ex(x, y, [255, 196, 90]);
    else if (f > 0.24) S.ex(x, y, [245, 120, 40]);
    else if (f > 0.1) S.ex(x, y, [170, 45, 20], 0.9);
  }
  const r = rng(seed + 3);
  for (let i = 0; i < 18; i++) S.ex(cx + (r() - 0.5) * w * 2.5, by - h - r() * h * 1.2, r() > 0.5 ? [255, 170, 70] : [255, 110, 40], 0.5 + r() * 0.5);
  S.light(cx, by - h * 0.4, lr, li, [1, 0.58, 0.28], 0.45);
}
function emberOnGround(S, x, y, li = 0.95, lr = 46) {
  S.ex(x, y, EMBER_HOT); S.ex(x + 1, y, EMBER); S.ex(x - 1, y, [220, 90, 30]);
  S.ex(x, y - 1, EMBER); S.ex(x + 1, y - 1, [255, 120, 40], 0.7);
  const r = rng(Math.floor(x * 13 + y));
  for (let i = 0; i < 5; i++) S.ex(x + (r() - 0.5) * 6, y - 2 - r() * 8, [255, 140, 50], 0.35 + r() * 0.4);
  S.light(x, y - 2, lr, li, [1, 0.55, 0.25], 0.4);
}
function eyesInDark(S, x, y, c = RED_EYE, gap = 3) { S.ex(x, y, c); S.ex(x + gap, y, c); }
function lantern(S, x, y, li = 0.9, lr = 70) {
  const fr = C('#241d1a');
  S.px(x, y - 4, fr); S.rect(x - 2, y - 3, 5, 1, fr); S.rect(x - 2, y + 2, 5, 1, fr);
  S.px(x - 2, y - 2, fr); S.px(x + 2, y - 2, fr); S.px(x - 2, y + 1, fr); S.px(x + 2, y + 1, fr);
  S.ex(x - 1, y - 2, [255, 210, 120]); S.ex(x, y - 2, [255, 230, 160]); S.ex(x + 1, y - 2, [255, 180, 80]);
  S.ex(x - 1, y - 1, [255, 170, 70]); S.ex(x, y - 1, [255, 220, 140]); S.ex(x + 1, y - 1, [255, 150, 60]);
  S.ex(x - 1, y, [240, 120, 40]); S.ex(x, y, [255, 160, 60]); S.ex(x + 1, y, [230, 110, 40]);
  S.ex(x, y + 1, [200, 90, 30]);
  S.light(x, y - 1, lr, li, [1, 0.64, 0.36], 0.3);
}

// ---------- Пилигрим (игрок) ----------
// у каждого характера свой вид: трус с щитом на спине, храбрец в рогатом шлеме, алчный в шляпе и с мешком золота,
// ленивец в ночном колпаке и с подушкой, паломник с нимбом, мастер в очках и с молотом, торговец в тюрбане, параноик в ведре вместо шлема
const LOOKS = {
  coward: { cloak: '#43536e', hi: '#8aa3c8', mask: '#e6edf2', rag: '#5b86b8', rag2: '#34527a', steel: '#b9bec6', blade: 11 },
  brave: { cloak: '#5c2a24', hi: '#c9745a', mask: '#e8dabd', rag: '#d23a24', rag2: '#84190f', steel: '#eceae2', blade: 21 },
  greedy: { cloak: '#5d4726', hi: '#cfa450', mask: '#f2c24c', rag: '#3f7d52', rag2: '#24503a', steel: '#e6cf8a', blade: 16 },
  lazy: { cloak: '#54496f', hi: '#a597cc', mask: '#eadccb', rag: '#8f79c4', rag2: '#58478a', steel: '#b4b0c0', blade: 12 },
  pilgrim: { cloak: '#9c9480', hi: '#f6eed6', mask: '#d9b48a', rag: '#d8ae4a', rag2: '#8f6c22', steel: '#f4ecd0', blade: 15 },
  crafter: { cloak: '#73482a', hi: '#dc9654', mask: '#d8a27c', rag: '#c65c24', rag2: '#7c3412', steel: '#8d8f98', blade: 13 },
  merchant: { cloak: '#23514f', hi: '#74c8b8', mask: '#d9a878', rag: '#b03a5a', rag2: '#6c1f38', steel: '#d8dcd8', blade: 14 },
  paranoid: { cloak: '#3c4638', hi: '#93a67c', mask: '#e8e6d0', rag: '#7a9440', rag2: '#47591f', steel: '#a9b0a4', blade: 18 },
};
// голова и ноша: общие для стоячих поз и для отдыха у костра; hx, hy — центр капюшона
function heroBack(S, x, y, who, bx, by) {
  heroBack2(S, x, y, who, bx, by);
  if (who === 'coward') { S.ell(x + bx, y + by, 4.6, 6.4, C('#3a2a1c')); S.ell(x + bx, y + by, 3.6, 5.4, C('#7a5532')); S.line(x + bx, y + by - 5, x + bx, y + by + 5, C('#553a22')); S.circ(x + bx, y + by, 1.4, C('#a9adb6')); }
  if (who === 'greedy') {
    S.ell(x + bx, y + by + 1, 6, 6.4, C('#5a3f22')); S.ell(x + bx - 1, y + by, 4.6, 5, C('#8a6436')); S.rect(x + bx - 1, y + by - 7, 4, 2, C('#c9a23a'));
    for (const [a, b] of [[-2, -7], [0, -8], [2, -7], [3, -8], [1, -9]]) S.ex(x + bx + a, y + by + b, [255, 205, 80], 0.85);
  }
}
function heroBack2(S, x, y, who, bx, by) { // ноша новых героев
  const X = x + bx, Y = y + by;
  if (who === 'lazy') { // подушка и свёрнутое одеяло
    S.ell(X, Y + 1, 5, 6.4, C('#b9b0c8')); S.ell(X - 0.6, Y, 3.8, 5, C('#ece6f2')); S.line(X - 3, Y + 4, X + 3, Y + 5, C('#8d83a6')); S.ell(X, Y - 6, 4.6, 2.4, C('#6a5a9a')); S.px(X, Y - 6, C('#c4b8e4'));
  }
  if (who === 'pilgrim') { // деревянный крест за спиной
    S.tline(X + 2, Y - 14, X - 3, Y + 7, 1.6, C('#7a5a36')); S.tline(X - 4, Y - 10, X + 5, Y - 8, 1.6, C('#8f6c42')); S.ex(X + 1, Y - 9, [255, 220, 140], 0.9);
  }
  if (who === 'crafter') { // короб с инструментом
    S.rect(X - 4, Y - 4, 8, 10, C('#5a3c22')); S.rect(X - 4, Y - 4, 8, 1, C('#a9794a')); S.rect(X - 4, Y, 8, 1, C('#3a2614')); S.line(X - 2, Y - 5, X - 4, Y - 11, WOODEN); S.rect(X - 7, Y - 13, 6, 3, C('#8d8f98')); S.line(X + 2, Y - 5, X + 3, Y - 10, WOODEN); S.line(X, Y - 10, X + 5, Y - 11, C('#b4b6be'));
  }
  if (who === 'merchant') { // тюк и счётная книга
    S.ell(X - 1, Y + 1, 5.6, 6, C('#6c3a2a')); S.ell(X - 1.6, Y, 4.2, 4.6, C('#a8563c')); S.line(X - 6, Y + 1, X + 4, Y + 1, C('#e0b040')); S.rect(X - 4, Y - 9, 7, 4, C('#d8c69a')); S.rect(X - 4, Y - 9, 7, 1, C('#7a1f34')); S.rect(X - 4, Y - 6, 7, 1, C('#7a1f34'));
  }
  if (who === 'paranoid') { // ростовой щит с глазом
    S.poly([[X - 5, Y - 9], [X + 4, Y - 10], [X + 5, Y + 6], [X, Y + 9], [X - 5, Y + 6]], C('#4c5648')); S.poly([[X - 4, Y - 8], [X + 3, Y - 9], [X + 4, Y + 5], [X, Y + 7], [X - 4, Y + 5]], C('#6f7d62')); S.ell(X - 0.5, Y - 1, 2.6, 1.8, C('#e8e6d0')); S.ex(X - 1, Y - 1, [150, 230, 80], 0.9);
  }
}
const WOODEN = C('#7a5a36');
function heroHead2(S, x, y, who, hx, hy) { // головы новых героев
  const k = LOOKS[who], cloak = C(k.cloak), hi = C(k.hi), dark = C('#151011'), skin = C(k.mask), X = x + hx, Y = y + hy;
  const face = () => { S.circ(X + 0.6, Y + 0.6, 3.8, skin); S.circ(X - 1.4, Y + 1, 3, shade(skin, 0.75)); };
  if (who === 'lazy') { // ночной колпак с помпоном, глаза закрыты
    const cap = C(k.rag), c2 = C(k.rag2); face(); S.rect(X + 1, Y + 1, 2, 1, dark); S.rect(X + 4, Y + 1, 1, 1, dark); S.px(X + 3, Y + 3, C('#8a4a44'));
    S.poly([[X - 5, Y - 1], [X + 4, Y - 2], [X + 1, Y - 7], [X - 5, Y - 9], [X - 10, Y - 5], [X - 7, Y - 5]], cap); S.line(X - 5, Y - 9, X - 10, Y - 4, c2); S.rect(X - 5, Y - 2, 10, 2, C('#ece6f2')); S.circ(X - 10.5, Y - 2.5, 1.9, C('#f6f2fa'));
  }
  if (who === 'pilgrim') { // капюшон, борода и нимб
    for (let a = 0; a < 6.28; a += 0.09) S.ex(X + Math.cos(a) * 8, Y - 2 + Math.sin(a) * 8, [255, 214, 120], 0.75); S.light(X, Y - 2, 22, 0.5, [1, 0.85, 0.5]);
    S.circ(X, Y + 0.5, 4.5, cloak); S.poly([[X - 4, Y - 1], [X - 1, Y - 6], [X + 4, Y - 2]], hi); S.circ(X + 1.6, Y + 0.6, 2.8, skin); S.px(X + 2, Y, dark); S.px(X + 4, Y, dark); S.poly([[X, Y + 2], [X + 5, Y + 2], [X + 3, Y + 8]], C('#d8d2c2'));
  }
  if (who === 'crafter') { // лысина, бакенбарды, очки-гогглы
    face(); S.line(X - 3, Y - 2, X - 3, Y + 3, C('#5a2e14')); S.rect(X, Y + 3, 5, 2, C('#7c4420')); S.rect(X - 4, Y - 1, 9, 2, C('#3a2a20'));
    for (const a of [1, 4]) { S.rect(X + a, Y - 2, 2, 3, C('#b4b6be')); S.ex(X + a, Y - 1, [255, 180, 70], 0.95); } S.line(X - 2, Y - 3, X + 2, Y - 3, shade(skin, 1.2));
  }
  if (who === 'merchant') { // тюрбан с камнем, усы
    face(); S.px(X + 2, Y + 1, dark); S.px(X + 4, Y + 1, dark); S.line(X + 1, Y + 3, X + 6, Y + 2, dark); S.px(X + 7, Y + 1, dark);
    S.ell(X - 0.5, Y - 4, 6, 3.6, C('#e6dcc0')); S.line(X - 6, Y - 3, X + 3, Y - 6, C('#b0a584')); S.line(X - 5, Y - 2, X + 5, Y - 4, C('#b0a584')); S.ell(X - 1, Y - 7, 3, 1.8, C('#f4ecd6')); S.ex(X + 3, Y - 4, [255, 60, 110], 0.95); S.line(X + 3, Y - 6, X + 5, Y - 11, C('#74c8b8')); S.poly([[X - 6, Y - 2], [X - 4, Y - 1], [X - 8, Y + 6]], C('#e6dcc0'));
  }
  if (who === 'paranoid') { // перевёрнутое ведро с прорезью, глаза навыкате
    const st = C('#7c8478'), st2 = C('#c0c8b8'); S.poly([[X - 5, Y + 5], [X - 4, Y - 6], [X + 4, Y - 6], [X + 5, Y + 5]], st); S.line(X + 4, Y - 6, X + 5, Y + 4, st2); S.rect(X - 4, Y - 6, 8, 1, st2); S.rect(X - 4, Y - 3, 9, 1, shade(st, 0.6)); S.rect(X - 5, Y + 4, 10, 1, shade(st, 0.6));
    S.rect(X, Y - 1, 6, 2, dark); for (const a of [1, 4]) { S.ex(X + a, Y - 1, [235, 255, 210], 0.95); S.ex(X + a, Y, [235, 255, 210], 0.6); } for (const [a, b] of [[-3, -7], [0, -8], [3, -7]]) S.line(X + a, Y - 6, X + a, Y + b, st2);
  }
}
function heroHead(S, x, y, who, hx, hy) {
  if (who !== 'coward' && who !== 'brave' && who !== 'greedy') { heroHead2(S, x, y, who, hx, hy); return; }
  const k = LOOKS[who], cloak = C(k.cloak), hi = C(k.hi), dark = C('#151011'), mask = C(k.mask), at = (a, b) => [x + a, y + b], P = q => q.map(([a, b]) => at(a, b));
  if (who === 'brave') {
    const st = C('#8d939e'), st2 = C('#d6dae0'), bone = C('#e6d9b8');
    S.poly(P([[hx - 2, hy - 4], [hx - 9, hy - 7], [hx - 12, hy - 3], [hx - 7, hy - 4], [hx - 3, hy - 1]]), C(k.rag)); // плюмаж
    S.circ(...at(hx, hy), 4.4, st); S.rect(...at(hx - 4, hy), 8, 4, st); S.line(...at(hx - 2, hy - 4), ...at(hx + 3, hy - 3), st2);
    S.rect(...at(hx + 1, hy), 4, 1, dark); S.px(...at(hx + 3, hy + 2), dark); S.px(...at(hx + 3, hy + 3), dark);
    for (const [a, b, c, d, e, f] of [[-2, -4, -4, -7, -3, -10], [3, -4, 6, -6, 6, -10]]) { S.line(...at(hx + a, hy + b), ...at(hx + c, hy + d), bone); S.line(...at(hx + c, hy + d), ...at(hx + e, hy + f), bone); }
    S.ex(...at(hx + 3, hy), [255, 120, 50], 0.9); return;
  }
  S.circ(...at(hx, hy + 0.5), 4.3, cloak);
  if (who === 'coward') S.poly(P([[hx - 5, hy + 1], [hx - 3, hy - 6], [hx + 2, hy - 6], [hx + 5, hy - 1]]), cloak); else S.poly(P([[hx - 4, hy - 1], [hx - 1, hy - 7], [hx + 3, hy - 2]]), cloak);
  S.circ(...at(hx + 1.6, hy + 1), 2.6, dark);
  for (const [a, b] of [[2, 0], [3, 0], [2, 1], [3, 1], [4, 1], [2, 2], [3, 2]]) S.px(...at(hx + a, hy + b), mask);
  if (who === 'coward') { // круглые испуганные глаза и капля пота
    S.ex(...at(hx + 2, hy), [235, 245, 255], 0.9); S.ex(...at(hx + 4, hy), [235, 245, 255], 0.9); S.px(...at(hx + 3, hy + 2), dark); S.ex(...at(hx + 7, hy - 4), [120, 180, 240], 0.8); S.ex(...at(hx + 7, hy - 3), [160, 210, 255], 0.9);
  } else {
    const hat = C('#3b2c18'), band = C('#e0b040');
    S.rect(...at(hx - 7, hy - 3), 15, 2, hat); S.rect(...at(hx - 4, hy - 8), 8, 5, hat); S.rect(...at(hx - 4, hy - 4), 8, 1, band); S.line(...at(hx - 7, hy - 3), ...at(hx + 7, hy - 3), C('#6e5430')); S.line(...at(hx - 2, hy - 8), ...at(hx - 5, hy - 13), C('#d8cdb0')); S.px(...at(hx - 4, hy - 10), C('#f0e6cc'));
    S.ex(...at(hx + 3, hy), [255, 225, 120], 0.9);
  }
}
function pilgrim(S, x, y, f = 1, pose = 'stand', o = {}) {
  const cloak = C('#4a3e37'), hi = C('#7a6555'), dark = C('#151011'), mask = C('#e2d4b8'), rag = C('#9a2620'), steel = C('#c2beb3'), leather = C('#33281f');
  const at = (dx, dy) => [x + dx * f, y + dy];
  const P = pts => pts.map(([a, b]) => at(a, b));
  const lean = pose === 'attack' ? 2 : pose === 'dodge' ? 5 : pose === 'throw' ? 1 : 0;
  const dy0 = pose === 'dodge' ? 5 : 0;
  // ноги
  if (pose === 'attack') {
    S.tline(...at(-1, -8), ...at(-6, 0), 2, leather); S.tline(...at(1, -8), ...at(5, 0), 2, leather);
    S.rect(...at(-7, -1), 3, 1, dark); S.rect(...at(4, -1), 3, 1, dark);
  } else if (pose === 'dodge') {
    S.tline(...at(-2, -4), ...at(-8, 0), 2, leather); S.tline(...at(2, -4), ...at(6, -1), 2, leather);
  } else {
    S.rect(x - 3, y - 8, 2, 8, leather); S.rect(x + 1, y - 8, 2, 8, leather);
    S.rect(x - 4, y - 1, 3, 1, dark); S.rect(x + 1, y - 1, 3, 1, dark);
  }
  // посох с фонарём за спиной
  if (!o.noLantern) {
    S.line(...at(-2 + lean, -13 + dy0), ...at(-9 + lean, -31 + dy0), C('#4a3a2a'));
    lantern(S, ...at(-10 + lean, -29 + dy0), o.li ?? 1.05, o.lr ?? 95);
  }
  // плащ
  S.poly(P([[-4 + lean, -20 + dy0], [4 + lean, -20 + dy0], [6 + lean, -12 + dy0], [7, -5], [5, -3], [3, -5], [1, -2], [-1, -4], [-3, -2], [-5, -4], [-9, -3], [-6 + lean * 0.5, -12 + dy0]]), cloak);
  S.line(...at(4 + lean, -20 + dy0), ...at(6 + lean, -12 + dy0), hi);
  S.line(...at(6 + lean, -12 + dy0), ...at(7, -5), hi);
  S.line(...at(-5 + lean, -11 + dy0), ...at(5 + lean, -11 + dy0), C('#1d1613'));
  // красный шарф
  S.poly(P([[-2 + lean, -19 + dy0], [-9, -18 + dy0], [-15, -14 + dy0], [-12, -13 + dy0], [-6, -15 + dy0], [-3 + lean, -17 + dy0]]), rag);
  // капюшон и маска
  const hx = lean, hy = -23 + dy0;
  S.circ(...at(hx, hy + 0.5), 4.3, cloak);
  S.poly(P([[hx - 4, hy - 1], [hx - 1, hy - 7], [hx + 3, hy - 2]]), cloak);
  S.circ(...at(hx + 1.6, hy + 1), 2.6, dark);
  S.px(...at(hx + 2, hy), mask); S.px(...at(hx + 3, hy), mask); S.px(...at(hx + 2, hy + 1), mask);
  S.px(...at(hx + 3, hy + 1), mask); S.px(...at(hx + 4, hy + 1), mask); S.px(...at(hx + 2, hy + 2), mask);
  S.px(...at(hx + 3, hy), C('#0a0606'));
  // руки и меч
  if (pose === 'attack') {
    S.tline(...at(3 + lean, -17), ...at(9, -21), 1.6, cloak);
    S.line(...at(9, -21), ...at(23, -29), steel); S.line(...at(10, -20), ...at(23, -28), shade(steel, 0.6));
    S.line(...at(8, -23), ...at(10, -19), C('#5a4630'));
  } else if (pose === 'throw') {
    S.tline(...at(3 + lean, -17), ...at(7, -23), 1.6, cloak);
    S.line(...at(3, -15), ...at(11, -6), steel);
  } else if (pose === 'dodge') {
    S.tline(...at(3 + lean, -12 + dy0), ...at(8, -8), 1.6, cloak);
    S.line(...at(8, -8), ...at(15, -3), steel);
  } else {
    S.tline(...at(3 + lean, -17), ...at(6 + lean, -11), 1.6, cloak);
    S.line(...at(6 + lean, -11), ...at(13 + lean, -2), steel);
  }
}
function pilgrimSitting(S, x, y, f = 1, who = 'coward') {
  const k = LOOKS[who], cloak = C(k.cloak), hi = C(k.hi), rag = C(k.rag);
  const at = (dx, dy) => [x + dx * f, y + dy];
  const P = pts => pts.map(([a, b]) => at(a, b));
  heroBack(S, x, y, who, who === 'greedy' ? -11 : -7, who === 'greedy' ? -5 : -7);
  S.poly(P([[-7, 0], [8, 0], [7, -5], [3, -13], [-3, -13], [-8, -5]]), cloak);
  S.line(...at(3, -13), ...at(7, -5), hi);
  S.poly(P([[-2, -12], [-9, -10], [-12, -6], [-7, -8]]), rag);
  heroHead(S, x, y, who, 1, -16);
  S.tline(...at(3, -9), ...at(8, -6), 1.5, cloak);
  S.line(...at(-6, -14), ...at(-12, -1), C('#4a3a2a'));
  lantern(S, ...at(-13, -2), 0.5, 40);
}

// ---------- Гнилой (упырь) ----------
function ghoul(S, x, y, f = 1, o = {}) {
  const skin = C('#8e8a72'), sk2 = C('#5e5b4b'), dark = C('#191612'), tooth = C('#ddd3b6');
  const at = (dx, dy) => [x + dx * f, y + dy];
  const P = pts => pts.map(([a, b]) => at(a, b));
  const rec = o.recoil ? -2 : 0;
  S.tline(...at(-5, -8), ...at(-9, -3), 2, sk2); S.tline(...at(-9, -3), ...at(-6, 0), 1.6, sk2);
  S.tline(...at(-3, -8), ...at(-5, -2), 2, skin); S.tline(...at(-5, -2), ...at(-2, 0), 1.6, skin);
  S.tline(...at(3 + rec, -12), ...at(8, -6), 1.4, sk2); S.tline(...at(8, -6), ...at(10, 0), 1.2, sk2);
  S.ell(...at(-1 + rec, -11), 7, 5, skin);
  S.ell(...at(1 + rec, -13), 5, 4, skin);
  for (let k = -5; k <= 3; k += 2) S.px(...at(k + rec, -16 + Math.abs(k + 1) * 0.35), sk2);
  for (let k = -4; k <= 1; k += 2) S.line(...at(k + rec, -11), ...at(k + 1 + rec, -8), sk2);
  S.circ(...at(7 + rec, -11), 3, skin);
  S.poly(P([[6 + rec, -10], [10 + rec, -10], [11 + rec, -6], [7 + rec, -8]]), dark);
  S.px(...at(8 + rec, -10), tooth); S.px(...at(10 + rec, -9), tooth); S.px(...at(9 + rec, -7), tooth);
  S.ex(...at(8 + rec, -12), RED_EYE); S.ex(...at(9 + rec, -12), [200, 30, 20], 0.7);
  S.tline(...at(4 + rec, -11), ...at(9, -5), 1.6, skin); S.tline(...at(9, -5), ...at(13, 0), 1.4, skin);
  S.px(...at(14, 0), tooth); S.px(...at(14, -1), tooth);
  S.line(...at(6 + rec, -14), ...at(3 + rec, -9), dark); S.line(...at(7 + rec, -14), ...at(5 + rec, -10), dark);
  S.light(...at(8, -12), 10, 0.25, [1, 0.2, 0.1]);
}
// ---------- Пепельный бес ----------
function imp(S, x, y, f = 1, air = false, seed = 1) {
  const body = C('#231817'), horn = C('#b6a68a');
  const at = (dx, dy) => [x + dx * f, y + dy];
  if (air) { S.tline(...at(-1, -5), ...at(-5, -3), 1.6, body); S.tline(...at(1, -5), ...at(4, -1), 1.6, body); }
  else { S.tline(...at(-1, -5), ...at(-3, 0), 1.6, body); S.tline(...at(1, -5), ...at(3, 0), 1.6, body); }
  for (let t = 0; t <= 1; t += 0.06) S.px(...at(-3 - t * 9, -6 + Math.sin(t * 5) * 3), body);
  S.px(...at(-13, -8), body); S.px(...at(-12, -9), body);
  S.ell(...at(0, -9), 4, 5.5, body);
  S.circ(...at(1, -16), 3.3, body);
  S.line(...at(-1, -18), ...at(-3, -22), horn); S.px(...at(-4, -23), horn); S.px(...at(-2, -21), horn);
  S.line(...at(3, -18), ...at(4, -22), horn); S.px(...at(5, -23), horn);
  S.tline(...at(3, -12), ...at(8, -17), 1.4, body); S.px(...at(9, -18), horn); S.px(...at(9, -16), horn);
  S.tline(...at(-3, -12), ...at(-7, -8), 1.4, body);
  const r = rng(seed);
  for (let k = 0; k < 6; k++) {
    const sx = (r() - 0.5) * 6, sy = -6 - r() * 8;
    S.ex(...at(sx, sy), [255, 110, 30], 0.9); S.ex(...at(sx + (r() > 0.5 ? 1 : -1), sy + 1), [200, 60, 20], 0.8);
  }
  S.ex(...at(2, -17), [255, 225, 100]); S.ex(...at(3, -17), [255, 160, 40]);
  S.ex(...at(2, -15), [255, 90, 30], 0.8); S.ex(...at(3, -15), [255, 90, 30], 0.8);
  S.light(...at(0, -11), 26, 0.4, [1, 0.42, 0.15], 0.25);
}
// ---------- Ползун ----------
function crawler(S, x, y, f = 1) {
  const skin = C('#857868'), dark = C('#271f1b'), cloth = C('#3e3631');
  const at = (dx, dy) => [x + dx * f, y + dy];
  S.line(...at(-24, 0), ...at(-7, 0), C('#4b0f0f'));
  S.tline(...at(-15, -1), ...at(-6, -2), 2, cloth); S.tline(...at(-14, 0), ...at(-6, -1), 2, dark);
  S.ell(...at(-2, -3), 6, 3, cloth);
  S.circ(...at(5, -6), 2.6, skin);
  S.line(...at(3, -8), ...at(6, -9), dark); S.px(...at(6, -5), dark);
  S.ex(...at(6, -7), [190, 210, 200], 0.8);
  S.tline(...at(3, -4), ...at(9, -2), 1.4, skin); S.tline(...at(9, -2), ...at(12, 0), 1.2, skin);
  S.tline(...at(1, -3), ...at(6, 0), 1.2, skin);
}
// ---------- Глухой кузнец ----------
function limb(S, pts, w0, w1, c, cd) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const wa = w0 + (w1 - w0) * (i / n), wb = w0 + (w1 - w0) * ((i + 1) / n);
    const m = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let k = 0; k <= m; k++) {
      const t = k / m, w = wa + (wb - wa) * t, cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      S.circ(cx, cy + w * 0.18, w / 2, cd); S.circ(cx, cy - w * 0.08, w / 2 * 0.8, c);
    }
  }
}
function anvil(S, x, y) {
  const iron = C('#38373b'), hi = C('#6a6a70');
  S.poly([[x - 14, y - 14], [x + 12, y - 14], [x + 16, y - 11], [x + 6, y - 9], [x + 5, y - 3], [x + 9, y], [x - 11, y], [x - 7, y - 3], [x - 8, y - 9], [x - 14, y - 11]], iron);
  S.line(x - 14, y - 14, x + 12, y - 14, hi);
  for (let i = 0; i < 22; i++) {
    const t = i / 22, c = t < 0.3 ? [255, 235, 170] : t < 0.6 ? [255, 160, 60] : [200, 60, 25];
    S.ex(x - 10 + i, y - 16 - t * 1.5, c); S.ex(x - 10 + i, y - 15 - t * 1.5, shade(c, 0.7));
  }
  S.light(x - 2, y - 17, 50, 0.7, [1, 0.45, 0.2], 0.35);
}

// ---------- Гнилой Пастырь (босс) ----------
function boss(S, x, y, o = {}) {
  const flesh = C('#85766a'), f2 = C('#594d44'), f3 = C('#b3a189'), dark = C('#120d0d'), robe = C('#3a2d2a'), iron = C('#4a474a');
  // нимб из свечей
  const hx = x + 2, hy = y - 118;
  for (let a = Math.PI * 1.05; a <= Math.PI * 1.95; a += 0.02) S.px(hx + Math.cos(a) * 30, hy + Math.sin(a) * 30, iron);
  for (let a = Math.PI * 1.05; a <= Math.PI * 1.95; a += 0.02) S.px(hx + Math.cos(a) * 31, hy + Math.sin(a) * 31, shade(iron, 0.6));
  for (let k = 0; k < 9; k++) {
    const a = Math.PI * (1.1 + k * 0.1);
    const cx = hx + Math.cos(a) * 31, cy = hy + Math.sin(a) * 31;
    S.rect(cx - 1, cy - 4, 2, 4, C('#d2c5a5'));
    S.ex(cx - 1, cy - 5, [255, 220, 140]); S.ex(cx - 1, cy - 6, [255, 150, 60], 0.8);
    S.light(cx, cy - 5, 40, 0.42, [1, 0.6, 0.3], 0.12);
  }
  // балахон-основание
  const rob = [[x - 52, y], [x - 44, y - 3], [x - 38, y], [x - 30, y - 4], [x - 20, y], [x - 8, y - 3], [x + 6, y], [x + 18, y - 4], [x + 30, y], [x + 42, y - 3], [x + 56, y], [x + 40, y - 52], [x - 36, y - 56]];
  S.poly(rob, robe, 1, false, (px, py) => shade(robe, 0.7 + fbm(px * 0.15, py * 0.08, 3) * 0.6));
  // тело из сросшихся тел
  S.ell(x, y - 72, 34, 38, flesh, 1, false);
  S.poly([[x - 34, y - 72], [x + 34, y - 72], [x + 30, y - 40], [x - 30, y - 40]], flesh);
  fillTex(S, x - 36, y - 112, x + 36, y - 36, (px, py) => {
    const ex = (px - x) / 34, ey = (py - (y - 72)) / 38, e = Math.sqrt(ex * ex + ey * ey);
    const inE = e <= 1 || (py > y - 72 && py < y - 40 && Math.abs(px - x) < 31);
    if (!inE) return null;
    const n = fbm(px * 0.14, py * 0.14, 7);
    let k = 0.72 + n * 0.45;
    k *= 1 - 0.5 * Math.max(0, Math.min(1, (e - 0.55) / 0.45));
    if (ex + ey < -0.7) k *= 1.15;
    const c = n > 0.64 ? f3 : n < 0.36 ? f2 : flesh;
    return shade(c, k);
  });
  // лица в теле
  const faces = [[-17, -88, 1], [13, -95, 0.8], [-5, -71, 1.1], [21, -68, 0.9], [-23, -56, 0.8], [5, -52, 1], [-12, -102, 0.7], [16, -48, 0.7]];
  for (const [dx, dy, sc] of faces) {
    const fx = x + dx, fy = y + dy;
    S.ell(fx, fy, 3.2 * sc, 4.4 * sc, f3);
    S.ell(fx, fy + 0.5, 2.6 * sc, 3.6 * sc, shade(f3, 0.85));
    S.rect(fx - 2 * sc, fy - 1.5 * sc, 1, 2, dark); S.rect(fx + 1 * sc, fy - 1.5 * sc, 1, 2, dark);
    S.ell(fx, fy + 2 * sc, 1 * sc, 1.5 * sc, dark);
    if (sc > 0.9) { S.px(fx - 2 * sc, fy + 1, BLOOD2); S.px(fx - 2 * sc, fy + 2, BLOOD); }
  }
  // рёбра
  for (let k = 0; k < 5; k++) { const yy = y - 92 + k * 6; S.line(x - 8, yy, x - 2, yy + 3, C('#bcae92')); S.line(x + 8, yy, x + 2, yy + 3, C('#bcae92')); }
  S.line(x, y - 96, x, y - 62, C('#bcae92'));
  // цепи поперёк
  for (let i = 0; i < 70; i++) { const t = i / 70; S.px(x - 34 + i, y - 80 + Math.sin(t * Math.PI) * 9, i % 3 ? iron : C('#6a666a')); }
  // капюшон и голова-маска
  S.poly([[x - 14, y - 104], [x + 2, y - 136], [x + 18, y - 104], [x + 12, y - 98], [x - 8, y - 98]], robe);
  S.ell(x + 2, y - 112, 7, 13, C('#cdbf9f'));
  S.ell(x + 2, y - 110, 6, 11, C('#b8aa8c'));
  for (let k = 0; k < 3; k++) {
    const ey = y - 124 + k * 4;
    S.rect(x - 2, ey, 2, 2, dark); S.rect(x + 5, ey, 2, 2, dark);
    S.ex(x - 2, ey + 1, RED_EYE, 0.9); S.ex(x + 6, ey + 1, RED_EYE, 0.9);
  }
  S.ell(x + 2, y - 104, o.open ? 5 : 3, o.open ? 9 : 6, dark);
  for (let k = 0; k < 3; k++) { S.px(x + 1 + k, y - 109, C('#e8dfc5')); S.px(x + 1 + k, y - 99, C('#e8dfc5')); }
  S.line(x + 2, y - 98, x + 2, y - 92, BLOOD2);
  // рука с тесаком (замах — телеграф)
  if (!o.noArm) {
  limb(S, [[x - 26, y - 92], [x - 44, y - 98], [x - 56, y - 106]], 8, 5, flesh, f2);
  for (let k = 0; k < 3; k++) S.line(x - 56, y - 106, x - 60 + k * 2, y - 112, f3);
  const G = [x - 64, y - 118];
  S.tline(x - 56, y - 106, G[0], G[1], 2, C('#3b2a1e'));
  const bl = [[0, 0], [-1.5, -9], [-4.5, -18], [-9, -27], [-15, -33], [-19.5, -25.5], [-18.8, -16.5], [-15.8, -7.5], [-10.5, 0]].map(([a, b]) => [G[0] + a, G[1] + b]);
  S.poly(bl, C('#5a4a40'), 1, false, (px, py) => shade(C('#6a5a4e'), 0.5 + fbm(px * 0.35, py * 0.35, 11) * 0.7));
  for (let i = 4; i < bl.length - 1; i++) { S.line(bl[i][0], bl[i][1], bl[i + 1][0], bl[i + 1][1], [255, 45, 30], 1, true); S.line(bl[i][0] - 1, bl[i][1], bl[i + 1][0] - 1, bl[i + 1][1], [170, 20, 15], 0.7, true); }
  S.line(bl[0][0], bl[0][1], bl[4][0], bl[4][1], C('#8a7a6a'));
  S.light(G[0] - 14, G[1] - 16, 60, 0.6, [1, 0.15, 0.1], 0.25);
  }
  // нижняя рука тянется к земле
  limb(S, [[x - 28, y - 66], [x - 52, y - 44], [x - 66, y - 18], [x - 70, y - 3]], 6, 3.5, f2, shade(f2, 0.6));
  for (let k = 0; k < 4; k++) S.line(x - 70, y - 3, x - 78 + k * 3, y, f3);
  // правые руки
  limb(S, [[x + 28, y - 90], [x + 50, y - 74], [x + 58, y - 46]], 7, 4.5, flesh, f2);
  hanged(S, x + 58, y - 46, 6, C('#2e2522'), 0);
  limb(S, [[x + 30, y - 62], [x + 46, y - 38], [x + 42, y - 14]], 5, 3, f2, shade(f2, 0.6));
  // мелкие красные глаза по телу
  const r = rng(42);
  for (let i = 0; i < 10; i++) S.ex(x + (r() - 0.5) * 50, y - 50 - r() * 50, [220, 40, 30], 0.8);
}

// ================== Сцена 1: Бездна — поиск угольками (метод ломаных) ==================
function sceneAbyss() {
  const S = new Scene();
  S.ambient = [0.1, 0.1, 0.13];
  S.fogColor = [58, 60, 76];
  const L = 0.8;
  const yf = new Float32Array(W);
  for (let x = 0; x < W; x++) {
    yf[x] = 134 + 7 * Math.sin(x * 0.04 + 0.6) + 4 * Math.sin(x * 0.09 + 1.7) + 1.5 * Math.sin(x * 0.21 + 0.3)
      + 26 * Math.exp(-(((x - 226) / 30) ** 2)) - 7 * Math.exp(-(((x - 120) / 22) ** 2));
  }
  for (let p = 0; p < 4; p++) {
    for (let x = 1; x < W; x++) yf[x] = Math.min(Math.max(yf[x], yf[x - 1] - L), yf[x - 1] + L);
    for (let x = W - 2; x >= 0; x--) yf[x] = Math.min(Math.max(yf[x], yf[x + 1] - L), yf[x + 1] + L);
  }
  // задняя стена пещеры
  fillTex(S, 0, 0, W, H, rockTex(C('#241f1d'), 1, 0.05));
  // сталактиты и потолок
  const ceil = x => 12 + 5 * fbm(x * 0.08, 0, 4) + (hash(Math.floor(x / 5), 1, 4) > 0.75 ? 8 * hash(Math.floor(x / 5), 2, 4) : 0);
  for (let x = 0; x < W; x++) for (let y = 0; y < ceil(x); y++) S.px(x, y, rockTex(C('#3a312c'), 6)(x, y));
  // пол (скала)
  const rockF = rockTex(C('#3f3530'), 2, 0.07);
  for (let x = 0; x < W; x++) for (let y = Math.floor(yf[x]); y < H; y++) S.px(x, y, rockF(x, y));
  for (let x = 0; x < W; x++) { S.px(x, yf[x], C('#5b4d43')); S.px(x, yf[x] + 1, C('#4a3f37')); }
  // мост
  for (let x = 0; x < W; x++) {
    if (x > 122 && x < 131) continue;
    for (let y = 42; y < 49; y++) S.px(x, y, shade(C('#4a423d'), 0.7 + fbm(x * 0.3, y * 0.3, 8) * 0.5 - (y === 42 ? -0.25 : 0)));
    if (x % 16 === 0) S.line(x, 43, x, 48, C('#221c1a'));
  }
  for (let x = 4; x < W; x += 12) { if (x > 116 && x < 136) continue; S.rect(x, 36, 2, 6, C('#3d3632')); if (hash(x, 3) > 0.4) S.line(x, 36, x + 12, 36, C('#35302d')); }
  for (let k = 0; k < 6; k++) { const bx = 121 + k * 1.5; S.px(bx, 49 + k, C('#3a332f')); }
  // цепи с потолка
  for (const cx of [30, 98, 186, 250, 300]) chain(S, cx, 14, 42);
  // клетки и повешенные под мостом
  cage(S, 44, 49, 10); cage(S, 158, 49, 22, false); hanged(S, 92, 49, 14); hanged(S, 284, 49, 9, C('#2a2220'), 2); cage(S, 312, 49, 30);
  // кости и трупы на дне
  bonePile(S, 8, yf[14], 16, 3); bonePile(S, 56, yf[66], 22, 5); bonePile(S, 112, yf[120], 18, 7);
  bonePile(S, 160, yf[172], 22, 9); bonePile(S, 252, yf[262], 20, 11); bonePile(S, 296, yf[306], 18, 13);
  ribcage(S, 70, yf[72]); skull(S, 124, yf[124]); skull(S, 176, yf[176]); ribcage(S, 266, yf[268]);
  S.line(116, yf[116] - 1, 112, yf[116] - 13, C('#8d8a84')); S.line(110, yf[116] - 11, 114, yf[116] - 11, C('#5a4632'));
  S.ex(226, yf[226] - 1, [120, 150, 170], 0.5);
  // огибающая (ломаная) из конусов угольков
  const xs = [14, 66, 120, 172, 262, 306];
  const U = x => Math.min(...xs.map(xi => yf[xi] + L * Math.abs(x - xi)));
  let bx = 0, by = 0;
  for (let x = xs[0]; x <= xs[xs.length - 1]; x++) if (U(x) > by) { by = U(x); bx = x; }
  for (let x = 0; x < W; x++) {
    const u = U(x);
    for (let y = Math.ceil(u) + 1; y < H; y++) {
      S.ex(x, y, [16, 6, 4]);
      if ((x + 2 * y) % 6 === 0) S.ex(x, y, [44, 16, 9]);
    }
    const near = Math.min(...xs.map(xi => Math.abs(x - xi)));
    const k = Math.max(0.35, 1 - near / 60);
    if (x % 2 === 0 || near < 12) S.ex(x, u, [255, 130, 50], k);
    S.ex(x, u + 1, [150, 50, 20], k * 0.5);
  }
  // угольки на дне
  for (const xi of xs) emberOnGround(S, xi, yf[xi] - 1, 1.0, 56);
  // маркер «здесь тьма глубже всего»
  for (let y = 56; y < by - 6; y += 3) S.ex(bx, y, [150, 190, 210], 0.35);
  for (let k = 0; k < 5; k++) { S.ex(bx - k, by - 3 - k, [190, 225, 240], 0.9); S.ex(bx + k, by - 3 - k, [190, 225, 240], 0.9); }
  S.ex(bx, by - 2, [220, 240, 255]);
  // летящий уголёк
  const ex0 = 213, ey0 = 22;
  for (let t = 0; t <= 1; t += 0.02) {
    const px = ex0 + (bx - ex0) * t, py = ey0 + (96 - ey0) * t - 26 * Math.sin(t * Math.PI) * 0.6;
    if (t > 0.55) S.ex(px, py, [255, 120, 40], (t - 0.55) * 1.4);
  }
  emberOnGround(S, bx, 96, 0.7, 34);
  // игрок на мосту
  pilgrim(S, 206, 42, 1, 'throw', { lr: 80 });
  // упырь ползёт по мосту к игроку
  ghoul(S, 150, 42, 1);
  // глаза во тьме
  eyesInDark(S, 30, 96); eyesInDark(S, 188, 108, [200, 40, 30], 2); eyesInDark(S, 292, 88); eyesInDark(S, 96, 120, [170, 30, 25], 2);
  // туман
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = fbm(x * 0.03, y * 0.08, 21);
    const band = Math.max(0, (y - 60) / 100);
    S.fogAt(x, y, Math.max(0, n - 0.42) * 1.6 * band);
  }
  return { S, marker: { x: bx, y: by } };
}

// ================== Сцена 2: Бой в крипте ==================
// bare — только фон арены, без персонажей (их рисует js/battle.js)
function sceneFight(bare) {
  const S = new Scene(VIEW.x + 12, VIEW.y * 2 + 12);
  S.ambient = [0.15, 0.14, 0.17];
  const FY = 150;
  bricks(S, S.x0, S.y0, S.x1, FY, C('#37322f'), 2, 16, 8);
  // ниши оссуария
  for (let i = -4; i < 11; i++) {
    const nx = 8 + i * 46, ny = 58;
    S.poly([[nx, ny + 46], [nx, ny + 10], [nx + 4, ny + 3], [nx + 13, ny], [nx + 22, ny + 3], [nx + 26, ny + 10], [nx + 26, ny + 46]], C('#120e0e'));
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) skull(S, nx + 4 + c * 4.5 + (r % 2) * 2, ny + 16 + r * 6, shade(BONE2, 0.55 + hash(c, r, i) * 0.4));
  }
  // колонны
  for (const cx of [-160, -58, 44, 146, 248, 350, 452]) {
    fillTex(S, cx, S.y0, cx + 20, FY, (x, y) => shade(C('#4b4541'), 0.55 + fbm(x * 0.25, y * 0.05, 5) * 0.55 + (x === cx + 3 ? 0.3 : 0) - (x > cx + 15 ? 0.25 : 0)));
    S.rect(cx - 3, 30, 26, 4, C('#3c3633')); S.rect(cx - 3, FY - 6, 26, 6, C('#3c3633'));
  }
  // повешенные
  hanged(S, 104, S.y0, 34 - S.y0, C('#211a19')); hanged(S, 112, S.y0, 22 - S.y0, C('#1d1716'), -1); hanged(S, 208, S.y0, 28 - S.y0, C('#211a19'));
  hanged(S, 292, S.y0, 40 - S.y0, C('#211a19'), 1); chain(S, 20, S.y0, 60); chain(S, 230, S.y0, 46);
  // пол
  for (let y = FY; y < S.y1; y++) for (let x = S.x0; x < S.x1; x++) {
    const row = Math.floor((y - FY) / 6), bx = (x + row * 9) % 22;
    let k = 0.6 + fbm(x * 0.2, y * 0.3, 9) * 0.5;
    if (bx === 0 || (y - FY) % 6 === 0) k = 0.35;
    S.px(x, y, shade(C('#3f3934'), k));
  }
  S.line(S.x0, FY, S.x1, FY, C('#5a5048'));
  blood(S, 172, FY + 6, 10, 4, BLOOD); blood(S, 60, FY + 10, 7, 6); blood(S, 250, FY + 4, 5, 8);
  bonePile(S, 0, FY + 2, 30, 21); bonePile(S, 200, FY + 3, 24, 23); bonePile(S, 280, FY + 4, 36, 25);
  // свечи
  for (const sx of [-34, -120, 344, 430]) { candles(S, sx, FY, 4, sx + 300, 0.4); bonePile(S, sx + 12, FY + 2, 26, sx + 301); }
  candles(S, 14, FY, 5, 2, 0.45); candles(S, 186, FY, 4, 3, 0.4); candles(S, 300, FY, 5, 4, 0.45);
  for (const nx of [17, 109, 201]) candle(S, nx + 8, 104, 4, true, 0.3);
  if (!bare) {
  // персонажи
  crawler(S, 82, FY, 1);
  pilgrim(S, 128, FY, 1, 'attack', { lr: 80 });
  ghoul(S, 168, FY, -1, { recoil: true });
  imp(S, 214, FY - 18, -1, true, 5);
  ghoul(S, 272, FY, -1);
  // дуга удара
  for (let a = -2.1; a <= 0.25; a += 0.015) {
    const t = (a + 2.1) / 2.35;
    for (let w = 0; w < 3; w++) {
      const r = 20 - w * 1.2;
      const c = t > 0.65 ? [255, 238, 225] : t > 0.3 ? [235, 150, 140] : [150, 40, 40];
      S.ex(138 + Math.cos(a) * r, FY - 18 + Math.sin(a) * r, c, (0.35 + t * 0.65) * (1 - w * 0.3));
    }
  }
  S.light(148, FY - 24, 40, 0.5, [1, 0.85, 0.8], 0.2);
  // брызги крови
  const r = rng(77);
  for (let i = 0; i < 40; i++) { const a = -0.5 - r() * 1.6, d = 3 + r() * 16; S.px(170 + Math.cos(a) * d * 0.9, FY - 14 + Math.sin(a) * d * 0.7, r() > 0.4 ? BLOOD2 : BLOOD); }
  // полоски здоровья врагов
  const bar = (x, y, w, p) => { S.ex(x - 1, y - 1, [0, 0, 0]); S.rect(x - 1, y - 1, w + 2, 4, C('#0a0808')); S.rect(x, y, Math.round(w * p), 2, [150, 20, 18], 1, true); };
  bar(158, FY - 24, 18, 0.35); bar(205, FY - 46, 16, 1); bar(262, FY - 24, 18, 1);
  }
  // глаза во тьме
  eyesInDark(S, 300, 120); eyesInDark(S, 6, 128, [170, 30, 25], 2);
  for (let y = S.y0; y < S.y1; y++) for (let x = S.x0; x < S.x1; x++) {
    const n = fbm(x * 0.04, y * 0.1, 31);
    S.fogAt(x, y, Math.max(0, n - 0.4) * 1.4 * Math.max(0, (y - 95) / 70));
  }
  return { S };
}

// ================== Сцена 3: Костёр и кузнец ==================
function sceneForge(who) {
  const S = new Scene(VIEW.x, VIEW.y);
  S.ambient = [0.2, 0.17, 0.18];
  const FY = 152;
  fillTex(S, S.x0, S.y0, S.x1, FY, rockTex(C('#2c2523'), 14, 0.05));
  // кузнечный горн в стене
  bricks(S, 196, 30, 250, FY, C('#41352e'), 3, 10, 5);
  S.poly([[204, FY], [204, 104], [212, 94], [234, 94], [242, 104], [242, FY]], C('#120c0b'));
  flame(S, 223, FY - 4, 8, 12, 5, 0.6, 60);
  // крюки с телами
  for (const [hx, hl] of [[16, 30], [36, 42], [118, 26], [262, 34], [292, 22], [310, 40]]) { S.line(hx, 0, hx, hl, C('#3a3638')); hanged(S, hx, hl, 2, C('#2b2321')); }
  // оружие на стене
  for (let k = 0; k < 4; k++) { S.line(262 + k * 12, 70, 266 + k * 12, 120, C('#5a5754')); S.rect(260 + k * 12, 84, 8, 1, C('#4a3a2a')); }
  // пол
  fillTex(S, S.x0, FY, S.x1, S.y1, rockTex(C('#3b322c'), 15, 0.09));
  S.line(S.x0, FY, S.x1, FY, C('#54473e'));
  bonePile(S, 120, FY + 1, 40, 31); bonePile(S, 250, FY + 2, 60, 33); bonePile(S, 0, FY + 2, 26, 35);
  blood(S, 160, FY + 8, 8, 9);
  for (const sx of [-60, -130, 344, 420]) { bonePile(S, sx, FY + 2, 44, sx + 300); hanged(S, sx + 20, S.y0, 34 - S.y0, C('#241d1b')); }
  // костёр из костей
  for (let k = 0; k < 7; k++) bone(S, 74 + k * 3, FY - 1 - (k % 3), 10, -0.4 + k * 0.13, shade(BONE, 0.8));
  skull(S, 72, FY + 1); skull(S, 96, FY + 1, BONE2);
  S.light(84, FY - 14, 200, 1.3, [1, 0.58, 0.28], 0.32); S.light(150, FY - 30, 90, 0.55, [1, 0.62, 0.36]); // сам огонь рисует js/smith.js кадр за кадром
  // игрок у костра
  pilgrimSitting(S, 50, FY, 1, who);
  // наковальня, бочка с водой, стойка с заготовками; сам кузнец живой, он в js/smith.js
  anvil(S, 138, FY);
  S.rect(184, FY - 14, 13, 14, C('#4a3322')); S.rect(183, FY - 11, 15, 1, C('#8a8a90')); S.rect(183, FY - 4, 15, 1, C('#8a8a90')); S.ell(190, FY - 14, 6.5, 2, C('#1c3038')); S.ex(188, FY - 14, [120, 150, 170], 0.6);
  S.line(150, 96, 196, 96, C('#5a4632')); for (let k = 0; k < 5; k++) { const x = 154 + k * 9; S.line(x, 96, x, 100, C('#3a3638')); S.line(x, 100, x + (k % 2), 116 + (k % 3) * 4, C(k % 2 ? '#8a8a90' : '#6a5a4a')); S.rect(x - 2, 101 + (k % 2) * 13, 5, 3, C('#62646e')); }
  for (let y = S.y0; y < S.y1; y++) for (let x = S.x0; x < S.x1; x++) {
    const n = fbm(x * 0.04, y * 0.08, 41);
    S.fogAt(x, y, Math.max(0, n - 0.45) * 1.2 * Math.max(0, (y - 70) / 90));
  }
  return { S };
}

// ================== Сцена 4: Босс ==================
function sceneBoss(bare) {
  const S = new Scene(VIEW.x + 12, VIEW.y * 2 + 12);
  S.ambient = [0.12, 0.13, 0.17];
  S.fogColor = [64, 70, 92];
  const FY = 160;
  bricks(S, S.x0, S.y0, S.x1, FY, C('#2f2c2d'), 7, 18, 9);
  // разбитая роза-окно с холодным светом
  const wx = 262, wy = 40, wr = 24;
  S.circ(wx, wy, wr + 3, C('#262324'));
  S.circ(wx, wy, wr, C('#0b0d14'));
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; S.line(wx, wy, wx + Math.cos(a) * wr, wy + Math.sin(a) * wr, C('#2a2627')); }
  for (let a = 0; a < Math.PI * 2; a += 0.02) S.px(wx + Math.cos(a) * wr * 0.5, wy + Math.sin(a) * wr * 0.5, C('#2a2627'));
  for (let y = wy - wr; y < wy + wr; y++) for (let x = wx - wr; x < wx + wr; x++)
    if ((x - wx) ** 2 + (y - wy) ** 2 < wr * wr && hash(x >> 1, y >> 1, 5) > 0.35 && x < wx + 12) S.ex(x, y, [60, 74, 104], 0.3);
  S.light(wx, wy, 80, 0.35, [0.45, 0.55, 0.85], 0.2);
  // лучи
  for (let y = S.y0; y < S.y1; y++) for (let x = S.x0; x < S.x1; x++) {
    const t = (y - wy) / 120, cx = wx - (y - wy) * 0.9;
    if (y > wy && Math.abs(x - cx) < 10 + t * 26) S.fogAt(x, y, 0.32 * (1 - Math.abs(x - cx) / (10 + t * 26)));
  }
  S.light(250, 70, 150, 0.3, [0.45, 0.55, 0.85]);
  S.light(214, 110, 90, 0.28, [1, 0.6, 0.35]);
  // дальние колонны
  for (const cx of [-160, -70, 20, 110, 340, 430]) fillTex(S, cx, S.y0, cx + 16, FY, (x, y) => shade(C('#3a3534'), 0.5 + fbm(x * 0.25, y * 0.05, 6) * 0.5));
  // пол
  fillTex(S, S.x0, FY, S.x1, S.y1, (x, y) => shade(C('#3a332f'), 0.55 + fbm(x * 0.15, y * 0.4, 51) * 0.5));
  S.line(S.x0, FY, S.x1, FY, C('#564b43'));
  bonePile(S, 120, FY + 2, 70, 41); bonePile(S, 240, FY + 3, 80, 43); bonePile(S, 0, FY + 3, 40, 45);
  blood(S, 150, FY + 8, 14, 3); blood(S, 260, FY + 12, 10, 5);
  // босс
  if (!bare) boss(S, 214, FY);
  for (const sx of [-30, -110, 350, 420]) { candles(S, sx, FY + 1, 4, sx + 300, 0.35); bonePile(S, sx + 10, FY + 2, 40, sx + 301); }
  // кольцо свечей
  for (const cx of [128, 140, 158, 280, 296, 310]) candles(S, cx, FY + 1, 3, cx, 0.35);
  if (!bare) {
  // телеграф удара на полу
  for (let x = 96; x <= 162; x++) {
    const t = (x - 96) / 66, a = Math.sin(t * Math.PI);
    S.ex(x, FY + 3 + Math.round(Math.sin(t * Math.PI) * 4), [220, 30, 25], 0.5 + a * 0.5);
    S.ex(x, FY + 3 - Math.round(Math.sin(t * Math.PI) * 4), [220, 30, 25], (0.5 + a * 0.5) * (x % 2));
  }
  S.light(129, FY, 40, 0.35, [1, 0.12, 0.08], 0.2);
  // игрок уворачивается
  pilgrim(S, 62, FY, 1, 'dodge', { lr: 70 });
  for (let k = 1; k < 5; k++) for (let i = 0; i < 6; i++) S.ex(48 - k * 4, FY - 6 - i * 2, [180, 190, 200], 0.08 * (5 - k));
  }
  for (let y = S.y0; y < S.y1; y++) for (let x = S.x0; x < S.x1; x++) {
    const n = fbm(x * 0.035, y * 0.09, 61);
    S.fogAt(x, y, Math.max(0, n - 0.42) * 1.3 * Math.max(0, (y - 100) / 70));
  }
  return { S };
}

// Новые комнаты: Headsman's Hall, Wax Shrine, Reliquary, Hollow Merchant, титульный экран
function headsman(S, x, y, f = -1) {
  const skin = C('#a08672'), sk2 = C('#6e5b4b'), hood = C('#3a1814'), hood2 = C('#6a2a22'), apron = C('#4a3424'), iron = C('#4c4b50'), ironHi = C('#9a9aa2'), wood = C('#4a3626'), dark = C('#100b0b');
  const at = (dx, dy) => [x + dx * f, y + dy];
  const P = pts => pts.map(([a, b]) => at(a, b));
  limb(S, [at(-8, -26), at(-11, -13), at(-9, 0)], 9, 8, sk2, shade(sk2, 0.6));
  limb(S, [at(7, -26), at(10, -13), at(9, 0)], 9, 8, sk2, shade(sk2, 0.6));
  S.rect(...at(-14, -3), 10, 3, dark); S.rect(...at(4, -3), 10, 3, dark);
  S.ell(...at(0, -46), 17, 15, skin);
  S.ell(...at(0, -40), 15, 11, shade(skin, 0.85));
  S.poly(P([[-14, -38], [14, -38], [17, -9], [-17, -9]]), apron);
  for (let k = -12; k <= 12; k += 6) S.line(...at(k, -37), ...at(k + 1, -10), shade(apron, 0.65));
  blood(S, ...at(-4, -22), 4, 17, BLOOD2); blood(S, ...at(6, -14), 3, 19, BLOOD);
  S.line(...at(-15, -38), ...at(15, -38), iron); S.line(...at(-15, -37), ...at(15, -37), ironHi);
  skull(S, ...at(-9, -31), BONE2); skull(S, ...at(8, -30), BONE2);
  // плечи и руки вверх к топору
  limb(S, [at(-13, -55), at(-12, -70), at(-4, -80)], 8, 6, skin, sk2);
  limb(S, [at(13, -55), at(10, -70), at(2, -78)], 8, 6, skin, sk2);
  // капюшон палача
  S.poly(P([[-8, -57], [8, -57], [7, -70], [2, -82], [-4, -76], [-8, -68]]), hood);
  S.line(...at(7, -70), ...at(2, -82), hood2); S.line(...at(8, -57), ...at(7, -70), hood2);
  S.ex(...at(3, -66), [255, 60, 40]); S.ex(...at(6, -66), [255, 60, 40]);
  S.light(...at(4, -66), 14, 0.3, [1, 0.2, 0.1]);
  // топор
  S.tline(...at(0, -78), ...at(-14, -108), 2.2, wood);
  const ax = [[-18, -104], [-8, -120], [6, -122], [14, -112], [8, -104], [-6, -102]];
  S.poly(P(ax), iron, 1, false, (px, py) => shade(C('#5a585e'), 0.55 + fbm(px * 0.4, py * 0.4, 13) * 0.6));
  for (let i = 1; i < 4; i++) { const [ax0, ay0] = at(...ax[i]), [ax1, ay1] = at(...ax[i + 1]); S.line(ax0, ay0, ax1, ay1, [255, 45, 30], 1, true); S.line(ax0, ay0 + 1, ax1, ay1 + 1, [170, 20, 15], 0.7, true); }
  S.light(...at(4, -114), 46, 0.5, [1, 0.15, 0.1], 0.25);
}

function brazier(S, x, y) {
  const iron = C('#3a383b');
  S.line(x, y, x - 4, y - 14, iron); S.line(x, y, x + 4, y - 14, iron); S.line(x, y - 6, x, y - 14, iron);
  S.poly([[x - 7, y - 18], [x + 7, y - 18], [x + 5, y - 13], [x - 5, y - 13]], iron);
  flame(S, x, y - 18, 6, 14, x, 0.85, 90);
}

function sceneElite(bare) {
  const S = new Scene(VIEW.x + 12, VIEW.y * 2 + 12);
  S.ambient = [0.14, 0.13, 0.15];
  const FY = 156;
  bricks(S, S.x0, S.y0, S.x1, FY, C('#332c29'), 9, 18, 9);
  // виселицы на заднем плане
  for (const gx of [-120, -48, 24, 96, 372, 440]) {
    S.rect(gx, 40, 3, FY - 40, C('#2a201a')); S.rect(gx, 40, 34, 3, C('#2a201a')); S.line(gx + 3, 52, gx + 12, 43, C('#2a201a'));
  }
  hanged(S, 46, 43, 14, C('#1f1918')); hanged(S, 118, 43, 10, C('#1f1918'), 1);
  cage(S, 176, S.y0, 26 - S.y0); cage(S, 262, S.y0, 18 - S.y0, false); chain(S, 230, S.y0, 40);
  // плаха
  S.rect(144, FY - 14, 20, 14, C('#4a3526')); S.rect(144, FY - 14, 20, 2, C('#5e4532'));
  blood(S, 154, FY - 14, 5, 21, BLOOD2); blood(S, 158, FY + 4, 10, 23, BLOOD);
  for (const k of [0, 1, 2]) S.line(148 + k * 5, FY - 14, 150 + k * 5, FY - 10, C('#2a1a12'));
  // черепа на пиках
  for (const [sx, sh] of [[86, 30], [250, 36], [300, 26]]) { S.line(sx, FY, sx, FY - sh, C('#5a5550')); skull(S, sx, FY - sh + 1, BONE); }
  // жаровни
  for (const bx of [-96, 14, 306, 416]) brazier(S, bx, FY);
  for (const bx of [-70, 340]) bonePile(S, bx, FY + 2, 40, bx + 200);
  // пол
  for (let y = FY; y < S.y1; y++) for (let x = S.x0; x < S.x1; x++) {
    const row = Math.floor((y - FY) / 6), bx = (x + row * 9) % 22;
    let k = 0.6 + fbm(x * 0.2, y * 0.3, 19) * 0.5;
    if (bx === 0 || (y - FY) % 6 === 0) k = 0.35;
    S.px(x, y, shade(C('#3d3632'), k));
  }
  S.line(S.x0, FY, S.x1, FY, C('#5a5048'));
  bonePile(S, 170, FY + 2, 40, 61); bonePile(S, 20, FY + 3, 40, 63);
  if (bare) S.light(200, 110, 80, 0.45, [1, 0.62, 0.35]);
  else {
  // персонажи
  pilgrim(S, 66, FY, 1, 'stand', { lr: 85 });
  ghoul(S, 116, FY, -1);
  headsman(S, 214, FY, -1);
  S.light(200, 110, 80, 0.45, [1, 0.62, 0.35]);
  ghoul(S, 276, FY, -1);
  // телеграф удара
  for (let x = 160; x <= 202; x++) {
    const t = (x - 160) / 42, a = Math.sin(t * Math.PI);
    S.ex(x, FY + 3 + Math.round(a * 3), [220, 30, 25], 0.5 + a * 0.5);
    if (x % 2) S.ex(x, FY + 3 - Math.round(a * 3), [220, 30, 25], 0.5 + a * 0.5);
  }
  }
  for (let y = S.y0; y < S.y1; y++) for (let x = S.x0; x < S.x1; x++) {
    const n = fbm(x * 0.04, y * 0.09, 71);
    S.fogAt(x, y, Math.max(0, n - 0.42) * 1.3 * Math.max(0, (y - 100) / 70));
  }
  return S;
}

function sceneShrine() {
  const S = new Scene();
  S.ambient = [0.1, 0.1, 0.13];
  S.fogColor = [70, 66, 70];
  const FY = 150;
  bricks(S, 0, 0, W, FY, C('#3a3431'), 11, 16, 8);
  // высокое окно
  S.poly([[140, 70], [140, 26], [150, 12], [160, 8], [170, 12], [180, 26], [180, 70]], C('#0b0d13'));
  for (let y = 10; y < 70; y++) for (let x = 141; x < 180; x++) if (hash(x, y, 9) > 0.55) S.ex(x, y, [44, 54, 78], 0.25);
  S.line(160, 8, 160, 70, C('#2a2627')); S.line(140, 40, 180, 40, C('#2a2627'));
  for (let y = 70; y < H; y++) for (let x = 0; x < W; x++) {
    const cx = 160 + (y - 70) * 0.15, w = 22 + (y - 70) * 0.35;
    if (Math.abs(x - cx) < w) S.fogAt(x, y, 0.1 * (1 - Math.abs(x - cx) / w));
  }
  // статуя плачущей девы под вуалью
  const st = C('#6e6862'), st2 = C('#4c4743');
  S.rect(146, 112, 28, 24, C('#3e3936')); S.rect(144, 110, 32, 3, C('#4e4946'));
  const robe = [[146, 110], [174, 110], [170, 96], [168, 82], [171, 72], [166, 66], [154, 66], [149, 72], [152, 82], [150, 96]];
  S.poly(robe, st, 1, false, (px, py) => shade(px > 160 ? st2 : st, 0.75 + fbm(px * 0.3, py * 0.2, 31) * 0.35));
  for (const fx of [153, 158, 163, 167]) S.line(fx, 84, fx + (fx > 160 ? 1 : -1), 109, st2);
  S.ell(160, 60, 5, 6.5, st);
  S.poly([[154, 56], [166, 56], [171, 74], [168, 76], [160, 70], [152, 76], [149, 74]], shade(st, 0.85));
  S.rect(157, 61, 6, 2, C('#1c1616'));
  S.line(158, 63, 157, 74, C('#3a1414')); S.line(162, 63, 163, 72, C('#3a1414'));
  S.poly([[156, 80], [164, 80], [162, 86], [158, 86]], shade(st, 1.1));
  // алтарь и свечи
  S.rect(122, 136, 76, 4, C('#4e3a2c')); S.rect(126, 140, 4, 10, C('#3a2a20')); S.rect(190, 140, 4, 10, C('#3a2a20'));
  S.rect(122, 135, 76, 1, C('#7a2020'));
  candles(S, 124, 135, 8, 41, 0.35); candles(S, 170, 135, 9, 43, 0.35);
  candles(S, 100, FY, 6, 45, 0.4); candles(S, 202, FY, 7, 47, 0.4); candles(S, 146, 110, 4, 49, 0.3);
  // мёртвые паломники у стен
  for (const [dx, f] of [[30, 1], [292, -1]]) {
    S.poly([[dx - 8, FY], [dx + 8, FY], [dx + 6, FY - 12], [dx - 4, FY - 14]], C('#2c2522'));
    skull(S, dx + 2 * f, FY - 13, BONE2);
    S.line(dx + 4 * f, FY - 8, dx + 10 * f, FY - 2, BONE2);
  }
  // пол и воск
  fillTex(S, 0, FY, W, H, (x, y) => shade(C('#3b3430'), 0.55 + fbm(x * 0.15, y * 0.4, 33) * 0.5));
  S.line(0, FY, W, FY, C('#5a5048'));
  for (const [wx, wr] of [[112, 6], [214, 8], [150, 4]]) S.ell(wx, FY + 4, wr, 1.6, C('#b8ab8e'));
  // игрок на коленях и искры исцеления
  pilgrimSitting(S, 112, FY, 1);
  const r = rng(51);
  for (let i = 0; i < 26; i++) { const px = 104 + r() * 22, py = FY - 6 - r() * 34; S.ex(px, py, r() > 0.5 ? [255, 210, 120] : [255, 170, 80], 0.4 + r() * 0.6); }
  S.light(114, FY - 14, 40, 0.5, [1, 0.8, 0.45], 0.3);
  return S;
}

function sceneReliquary() {
  const S = new Scene();
  S.ambient = [0.17, 0.16, 0.18];
  const FY = 150;
  bricks(S, 0, 0, W, FY, C('#35302c'), 13, 20, 10);
  // ниши с урнами
  for (let i = 0; i < 6; i++) {
    const nx = 14 + i * 50, ny = 40;
    S.poly([[nx, ny + 30], [nx, ny + 6], [nx + 8, ny], [nx + 16, ny + 6], [nx + 16, ny + 30]], C('#120e0d'));
    S.ell(nx + 8, ny + 24, 4, 5, shade(C('#8a7a62'), 0.6 + hash(i, 1, 3) * 0.4)); S.rect(nx + 6, ny + 17, 5, 2, C('#6a5c48'));
  }
  // факелы
  for (const tx of [96, 236]) { S.rect(tx - 1, 76, 3, 10, C('#3a2a1e')); flame(S, tx, 76, 4, 10, tx, 0.75, 80); }
  // пол с ямой
  fillTex(S, 0, FY, W, H, (x, y) => shade(C('#3d3631'), 0.55 + fbm(x * 0.15, y * 0.4, 37) * 0.5));
  S.line(0, FY, W, FY, C('#5a5048'));
  fillTex(S, 104, FY, 164, H, (x, y) => shade(C('#0d0a0a'), 1));
  for (let k = 0; k < 9; k++) { const sx = 107 + k * 6.5; S.poly([[sx - 2, 178], [sx + 2, 178], [sx, 162 + (k % 3) * 2]], C('#c4bba8')); S.ex(sx, 163 + (k % 3) * 2, [120, 110, 100], 0.4); }
  S.line(130, 177, 128, 164, BONE2); skull(S, 131, 164, BONE); S.line(126, 168, 120, 172, BONE2); S.line(134, 168, 140, 171, BONE2);
  blood(S, 132, 172, 4, 41, BLOOD);
  // стреляющая ловушка в стене
  S.rect(196, 122, 4, 3, C('#0c0909')); S.rect(196, 132, 4, 3, C('#0c0909'));
  for (const [dy, dx0] of [[123, 168], [133, 150]]) { S.line(dx0, dy, dx0 + 10, dy, C('#8a7a62')); S.px(dx0 - 1, dy, C('#c9c3b5')); for (let k = 1; k < 7; k++) S.ex(dx0 + 10 + k * 2, dy, [200, 190, 170], 0.25 - k * 0.03); }
  S.light(150, 128, 50, 0.25, [1, 0.7, 0.4]);
  // нажимные плиты
  for (const px of [64, 190]) { S.rect(px, FY - 1, 14, 2, C('#6a6058')); S.line(px, FY - 1, px + 14, FY - 1, C('#8a7e72')); }
  // маятник
  S.line(222, 0, 232, 96, C('#4a474a'));
  S.poly([[220, 96], [244, 96], [240, 104], [232, 108], [224, 104]], C('#58565b'));
  for (let x = 220; x <= 244; x++) { const t = (x - 220) / 24; S.ex(x, 104 + Math.sin(t * Math.PI) * 4, [200, 40, 30], 0.6); }
  // сундук на помосте
  S.rect(258, FY - 6, 52, 6, C('#4a4540')); S.rect(264, FY - 10, 40, 4, C('#57514b'));
  const wood = C('#5a3d24');
  S.rect(270, FY - 26, 28, 16, wood); S.poly([[270, FY - 26], [298, FY - 26], [296, FY - 32], [272, FY - 32]], shade(wood, 1.15));
  for (const bx of [274, 284, 293]) S.rect(bx, FY - 32, 2, 22, C('#46454a'));
  S.rect(282, FY - 22, 4, 5, C('#c9a23a')); S.ex(283, FY - 20, [255, 210, 90], 0.8);
  S.light(284, FY - 22, 60, 0.55, [1, 0.8, 0.4], 0.35);
  for (let i = 0; i < 10; i++) S.ex(274 + hash(i, 2, 7) * 22, FY - 34 - hash(i, 3, 7) * 10, [255, 220, 130], 0.5);
  pilgrim(S, 40, FY, 1, 'stand', { lr: 80 });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = fbm(x * 0.04, y * 0.09, 81);
    S.fogAt(x, y, Math.max(0, n - 0.44) * 1.2 * Math.max(0, (y - 100) / 70));
  }
  return S;
}

function merchant(S, x, y) {
  const robe = C('#4e4037'), robe2 = C('#372c26'), skin = C('#c2b39a'), dark = C('#0e0a0a');
  S.ell(x + 14, y - 10, 10, 10, C('#4a3a28'));
  S.poly([[x - 18, y], [x + 16, y], [x + 12, y - 16], [x + 4, y - 30], [x - 8, y - 30], [x - 14, y - 14]], robe, 1, false, (px, py) => shade(robe, 0.75 + fbm(px * 0.2, py * 0.2, 91) * 0.5));
  S.poly([[x - 10, y - 28], [x + 6, y - 28], [x + 2, y - 44], [x - 6, y - 46], [x - 12, y - 38]], robe2);
  S.ell(x - 4, y - 34, 4.5, 5, dark);
  S.ex(x - 6, y - 35, [220, 200, 140], 0.7); S.ex(x - 3, y - 35, [220, 200, 140], 0.7);
  S.line(x - 9, y - 22, x - 16, y - 16, skin); S.line(x - 16, y - 16, x - 20, y - 15, skin); S.line(x - 16, y - 16, x - 19, y - 13, skin);
  S.line(x - 4, y - 31, x - 7, y - 26, skin);
}
function sceneMerchant() {
  const S = new Scene();
  S.ambient = [0.1, 0.095, 0.11];
  const FY = 152;
  fillTex(S, 0, 0, W, FY, rockTex(C('#2a2421'), 17, 0.05));
  // обереги с потолка
  for (const [cx, l] of [[40, 30], [70, 20], [150, 26], [240, 34], [280, 22], [300, 30]]) {
    S.line(cx, 0, cx, l, C('#3a3028'));
    bone(S, cx - 2, l + 1, 5, 1.2, BONE2); S.px(cx, l + 6, BONE);
  }
  S.poly([[180, 0], [214, 0], [212, 60], [204, 52], [196, 62], [188, 54], [182, 60]], C('#4a1a16'));
  fillTex(S, 0, FY, W, H, rockTex(C('#3b322c'), 18, 0.09));
  S.line(0, FY, W, FY, C('#54473e'));
  // ковёр
  for (let y = FY; y < FY + 10; y++) for (let x = 150; x < 262; x++) {
    const p = ((x >> 2) + (y >> 1)) % 4;
    S.px(x, y, p === 0 ? C('#6e1e18') : p === 2 ? C('#3e1210') : C('#56170f'));
  }
  // товар
  for (const [jx, hot] of [[160, 1], [170, 0], [180, 1], [244, 0], [252, 1]]) {
    S.ell(jx, FY - 4, 3.5, 4.5, C('#2e3a3a'));
    if (hot) { S.ex(jx, FY - 4, [255, 140, 50], 0.9); S.ex(jx - 1, FY - 3, [220, 90, 30], 0.8); S.light(jx, FY - 4, 20, 0.3, [1, 0.5, 0.2]); }
    S.rect(jx - 1, FY - 10, 3, 2, C('#5a4632'));
  }
  for (const bx of [190, 194, 236]) { S.rect(bx, FY - 6, 2, 6, C('#5e2a20')); S.px(bx, FY - 7, C('#3a2a20')); }
  skull(S, 228, FY, BONE); skull(S, 200, FY + 1, BONE2);
  // клетка с вороной
  S.rect(262, FY - 12, 16, 12, C('#3a2c20'));
  for (let i = 0; i < 5; i++) S.line(263 + i * 3.5, FY - 30, 263 + i * 3.5, FY - 13, C('#4a474a'));
  S.ell(270, FY - 30, 8, 3, C('#4a474a'));
  S.ell(270, FY - 19, 4, 3, C('#141114')); S.circ(267, FY - 22, 2, C('#141114')); S.ex(266, FY - 23, [255, 60, 40]);
  // фонарь на посохе
  S.line(232, FY, 230, FY - 46, C('#4a3a2a')); S.line(230, FY - 46, 222, FY - 44, C('#4a3a2a'));
  lantern(S, 221, FY - 40, 1.15, 120);
  merchant(S, 214, FY);
  candles(S, 140, FY, 4, 57, 0.4);
  pilgrim(S, 86, FY, 1, 'stand', { lr: 80 });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = fbm(x * 0.04, y * 0.09, 93);
    S.fogAt(x, y, Math.max(0, n - 0.45) * 1.2 * Math.max(0, (y - 100) / 70));
  }
  return S;
}

