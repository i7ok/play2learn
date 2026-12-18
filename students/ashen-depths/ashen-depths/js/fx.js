// ===== Частицы, дуги ударов, вспышки света — всё в той же сетке 320×180 =====
class FX {
  constructor() { this.p = []; this.arcs = []; this.rings = []; this.glows = []; this.shakeT = 0; this.shakeA = 0; this.tint = null; }
  clear() { this.p.length = this.arcs.length = this.rings.length = this.glows.length = 0; this.shakeT = 0; this.tint = null; }
  add(o) { if (this.p.length < 1800) this.p.push(Object.assign({ vx: 0, vy: 0, g: 0, life: 1, age: 0, size: 1, drag: 0, color: '#fff' }, o)); }
  // брызги из точки: dir — угол, spread — разброс
  burst(x, y, n, o = {}) {
    const cols = o.colors || ['#ffb45a', '#ff7a2a', '#ffe6a8'];
    for (let i = 0; i < n; i++) {
      const a = (o.dir ?? -Math.PI / 2) + (Math.random() - 0.5) * (o.spread ?? Math.PI * 2), v = (o.speed ?? 60) * (0.3 + Math.random());
      this.add({ x: x + (Math.random() - 0.5) * (o.area || 2), y: y + (Math.random() - 0.5) * (o.area || 2), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 160, life: (o.life ?? 0.6) * (0.5 + Math.random()), size: Math.random() < (o.big ?? 0.2) ? 2 : 1, color: cols[Math.floor(Math.random() * cols.length)], drag: o.drag ?? 0.5, floor: o.floor, add: o.add });
    }
  }
  // стягивание искр к точке: заряд тяжёлого удара
  gather(x, y, n, r, color) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, d = r * (0.6 + Math.random() * 0.5), l = 0.22 + Math.random() * 0.2; this.add({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: -Math.cos(a) * d / l, vy: -Math.sin(a) * d / l, life: l, color, add: 1 }); } }
  arc(x, y, r, a0, a1, o = {}) { this.arcs.push({ x, y, r, a0, a1, age: 0, life: o.life ?? 0.2, w: o.w ?? 4, color: o.color || '255,238,214', sy: o.sy ?? 1 }); }
  ring(x, y, r, o = {}) { this.rings.push({ x, y, r, age: 0, life: o.life ?? 0.45, color: o.color || '255,180,90', sy: o.sy ?? 0.28 }); }
  glow(x, y, r, color, life, a = 0.7) { this.glows.push({ x, y, r, color, life, age: 0, a }); }
  shake(a, t = 0.3) { if (a >= this.shakeA * (this.shakeT > 0 ? 1 : 0)) { this.shakeA = a; this.shakeT = this.shakeL = t; } }
  offset() { if (this.shakeT <= 0) return [0, 0]; const k = this.shakeA * this.shakeT / this.shakeL; return [Math.round((Math.random() - 0.5) * 2 * k), Math.round((Math.random() - 0.5) * 2 * k)]; }
  update(dt) {
    this.shakeT = Math.max(0, this.shakeT - dt);
    for (const q of this.p) {
      q.age += dt; if (q.delay > 0) { q.delay -= dt; q.age = 0; continue; }
      q.vy += q.g * dt; const k = Math.max(0, 1 - q.drag * dt); q.vx *= k; q.vy *= k; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.floor && q.y > q.floor) { q.y = q.floor; q.vy *= -0.25; q.vx *= 0.5; }
    }
    this.p = this.p.filter(q => q.age < q.life);
    for (const k of ['arcs', 'rings', 'glows']) { this[k].forEach(q => q.age += dt); this[k] = this[k].filter(q => q.age < q.life); }
  }
  draw(g) {
    for (const q of this.p) {
      if (q.delay > 0 && !q.show) continue;
      const k = 1 - q.age / q.life; g.globalAlpha = k < 0.35 ? k / 0.35 : 1;
      if (q.add) g.globalCompositeOperation = 'lighter';
      g.fillStyle = q.color; g.fillRect(Math.round(q.x), Math.round(q.y), q.size, q.size);
      if (q.add) g.globalCompositeOperation = 'source-over';
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
    for (const a of this.arcs) {
      // дуга: ведущая кромка белая, хвост гаснет; рисуем точками, чтобы остаться в пиксельной сетке
      const t = a.age / a.life, head = Math.min(1, t * 2.2), tail = Math.max(0, t * 1.6 - 0.6), n = Math.ceil(a.r * Math.abs(a.a1 - a.a0));
      for (let i = Math.floor(n * tail); i < n * head; i++) {
        const u = i / n, an = a.a0 + (a.a1 - a.a0) * u, f = (u - tail) / Math.max(0.01, head - tail), w = a.w * Math.sin(Math.min(1, u * 1.15) * Math.PI) * (0.4 + f * 0.6);
        for (let j = 0; j < w; j++) { g.fillStyle = `rgba(${a.color},${(0.25 + 0.75 * f) * (1 - t * 0.6) * (1 - j / (w + 1))})`; g.fillRect(Math.round(a.x + Math.cos(an) * (a.r - j)), Math.round(a.y + Math.sin(an) * (a.r - j) * a.sy), 1, 1); }
      }
    }
    for (const r of this.rings) {
      const t = r.age / r.life, R = r.r * (1 - (1 - t) ** 2), n = Math.ceil(R * 5);
      g.fillStyle = `rgba(${r.color},${0.9 * (1 - t)})`;
      for (let i = 0; i < n; i++) { const a = i / n * 6.283; g.fillRect(Math.round(r.x + Math.cos(a) * R), Math.round(r.y + Math.sin(a) * R * r.sy), 1, 1); }
    }
    for (const l of this.glows) glowDisc(g, l.x, l.y, l.r, l.color, l.a * (1 - l.age / l.life));
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
}
// свет с дизерингом: картинка для каждого радиуса и цвета готовится один раз
const glowCache = new Map();
function glowDisc(g, x, y, r, color, a) {
  r = Math.round(r); if (a <= 0.01 || r < 1) return;
  const key = r + '|' + color; let c = glowCache.get(key);
  if (!c) {
    c = document.createElement('canvas'); c.width = c.height = r * 2 + 1;
    const q = c.getContext('2d'), img = q.createImageData(c.width, c.width), [cr, cg, cb] = color.split(',').map(Number);
    for (let j = 0; j <= 2 * r; j++) for (let i = 0; i <= 2 * r; i++) {
      const d = Math.hypot(i - r, j - r) / r; if (d >= 1) continue;
      const t = (BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16, v = Math.floor((1 - d) ** 1.7 * 10 + t) / 10, k = (j * c.width + i) * 4;
      img.data[k] = cr; img.data[k + 1] = cg; img.data[k + 2] = cb; img.data[k + 3] = v * 170;
    }
    q.putImageData(img, 0, 0); glowCache.set(key, c);
  }
  const old = g.globalAlpha; g.globalAlpha = old * Math.min(1, a); g.drawImage(c, Math.round(x) - r, Math.round(y) - r); g.globalAlpha = old;
}
function drawSprite(g, s, x, y, o = {}) {
  g.save(); g.globalAlpha = o.alpha ?? 1;
  g.translate(Math.round(x), Math.round(y)); if (o.rot) g.rotate(o.rot); if (o.sx || o.sy) g.scale(o.sx || 1, o.sy || 1);
  g.imageSmoothingEnabled = false; g.drawImage(o.img || s.c, s.ox, s.oy); g.restore();
}
