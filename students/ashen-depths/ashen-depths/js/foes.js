// ===== Обитатели подземелья: упырь, гнездо костяных пауков, рогатый зверь =====
// Каждый рисуется по параметрам позы. Ярус меняет цвет кожи и глаз.
const FOE_TONE = [
  { skin: C('#9a957b'), dark: C('#4f4c3d'), eye: [255, 48, 28], glow: [1, 0.2, 0.1], rim: [96, 60, 40], fur: C('#3a2c26'), blood: ['#8a1a15', '#5a1111', '#c0392b'], hot: '255,70,40', lvl: 0 },
  { skin: C('#8799a0'), dark: C('#3f4c55'), eye: [110, 225, 255], glow: [0.3, 0.8, 1], rim: [50, 80, 100], fur: C('#262f3a'), blood: ['#2c6a80', '#153c4c', '#7fd8ee'], hot: '110,210,255', lvl: 1 },
  { skin: C('#b07a68'), dark: C('#5c2f2a'), eye: [214, 255, 70], glow: [0.7, 0.95, 0.25], rim: [96, 78, 30], fur: C('#3c2020'), blood: ['#6e7a38', '#8a1a15', '#b8c25a'], hot: '200,240,70', lvl: 2 },
];
const J = (S, x, y) => ({ at: (a, b) => [x - a, y + b], P: q => q.map(([a, b]) => [x - a, y + b]) }); // все смотрят влево, на героя

// Упырь: тощий, сгорбленный, руки до земли, пасть до груди
const STALKER = {
  idle:  { hip: [-6, -20], chest: [4, -34], head: [13, -38], jaw: 3, near: [[14, -20], [17, -3]], far: [[12, -22], [10, -4]], fl: [[-12, -11], [-8, 0]], fr: [[1, -12], [-2, 0]] },
  idle2: { hip: [-6, -19], chest: [4, -32], head: [13, -36], jaw: 5, near: [[15, -19], [18, -2]], far: [[12, -20], [10, -3]], fl: [[-12, -11], [-8, 0]], fr: [[1, -12], [-2, 0]] },
  crouch:{ hip: [-9, -14], chest: [3, -22], head: [13, -23], jaw: 7, near: [[10, -12], [16, 0]], far: [[7, -13], [10, 0]], fl: [[-15, -12], [-11, 0]], fr: [[-1, -10], [-6, 0]] },
  roar:  { hip: [-6, -21], chest: [1, -38], head: [8, -46], jaw: 12, near: [[14, -44], [24, -54]], far: [[-10, -46], [-18, -56]], fl: [[-13, -11], [-10, 0]], fr: [[3, -12], [3, 0]] },
  leap:  { hip: [-10, -22], chest: [5, -28], head: [16, -30], jaw: 12, near: [[18, -38], [31, -34]], far: [[16, -24], [29, -22]], fl: [[-20, -16], [-28, -9]], fr: [[-12, -12], [-22, -4]] },
  claw:  { hip: [-4, -20], chest: [8, -31], head: [17, -32], jaw: 10, near: [[19, -18], [26, -4]], far: [[20, -26], [28, -14]], fl: [[-13, -11], [-15, 0]], fr: [[6, -12], [5, 0]] },
  hurt:  { hip: [-6, -20], chest: [-6, -35], head: [-4, -44], jaw: 9, near: [[6, -42], [17, -48]], far: [[-14, -32], [-22, -24]], fl: [[-8, -11], [-4, 0]], fr: [[4, -12], [8, 0]] },
};
function stalkerPose(S, x, y, p, t) {
  const { at, P } = J(S, x, y), sk = t.skin, dk = t.dark, black = C('#0d0909'), tooth = C('#e6dcc0');
  const claw = ([a, b], s) => { for (const k of [-1.6, 0, 1.6]) S.line(...at(a, b), ...at(a + 4.5, b + k * 1.6 + 1.5), shade(tooth, s)); };
  limb(S, [at(p.hip[0] - 2, p.hip[1]), at(...p.fl[0]), at(...p.fl[1])], 5, 2.6, dk, shade(dk, 0.6)); S.rect(...at(p.fl[1][0] + 4, p.fl[1][1] - 1), 6, 1, shade(dk, 0.8));
  limb(S, [at(p.chest[0] - 2, p.chest[1] + 1), at(...p.far[0]), at(...p.far[1])], 3.8, 2.2, dk, shade(dk, 0.6)); claw(p.far[1], 0.6);
  // торс: спина дугой, рёбра и позвонки
  const [hx, hy] = p.hip, [cx, cy] = p.chest, n = 12;
  for (let i = 0; i <= n; i++) { const u = i / n, bx = hx + (cx - hx) * u - Math.sin(u * Math.PI) * 4, by = hy + (cy - hy) * u, r = 4.2 + Math.sin(u * 2.6) * 3.4; S.circ(...at(bx, by + 1.5), r, dk); S.circ(...at(bx + 0.8, by), r * 0.86, sk); }
  for (let i = 1; i < 6; i++) { const u = 0.45 + i * 0.1, bx = hx + (cx - hx) * u - Math.sin(u * Math.PI) * 4, by = hy + (cy - hy) * u; S.line(...at(bx + 6, by + 2), ...at(bx - 1, by + 4), shade(dk, 0.75)); S.px(...at(bx - 7, by - 2), tooth); S.px(...at(bx - 8, by - 3), shade(tooth, 0.8)); }
  S.poly(P([[hx - 5, hy + 1], [hx + 5, hy], [hx + 6, hy + 8], [hx + 2, hy + 6], [hx, hy + 11], [hx - 3, hy + 7], [hx - 6, hy + 9]]), t.fur); // лохмотья
  limb(S, [at(hx + 1, hy), at(...p.fr[0]), at(...p.fr[1])], 5.4, 2.8, sk, dk); S.rect(...at(p.fr[1][0] + 4, p.fr[1][1] - 1), 6, 1, dk);
  // голова: вытянутый череп, разорванная пасть
  const [qx, qy] = p.head; limb(S, [at(cx + 3, cy - 1), at(qx - 3, qy + 2)], 5, 4, sk, dk);
  S.ell(...at(qx - 1, qy - 1), 6.4, 5, sk); S.ell(...at(qx + 3, qy), 4.4, 3.4, sk); S.ell(...at(qx - 3, qy + 1.5), 4, 3, dk);
  S.poly(P([[qx - 2, qy + 2], [qx + 8, qy + 1], [qx + 7, qy + 2 + p.jaw], [qx + 1, qy + 3 + p.jaw]]), black);
  S.poly(P([[qx - 2, qy + 2 + p.jaw * 0.6], [qx + 7, qy + 2 + p.jaw], [qx + 5, qy + 5 + p.jaw], [qx, qy + 4 + p.jaw]]), dk);
  for (let k = 0; k < 5; k++) { S.px(...at(qx + k * 1.7, qy + 2), tooth); if (k % 2) S.px(...at(qx + k * 1.7, qy + 3), tooth); S.px(...at(qx + 1 + k * 1.4, qy + 1.4 + p.jaw), tooth); }
  S.circ(...at(qx + 3, qy - 1.5), 1.9, black); S.ex(...at(qx + 3, qy - 2), t.eye); S.ex(...at(qx + 4, qy - 2), t.eye); S.ex(...at(qx - 1, qy - 2), t.eye, 0.6);
  for (let k = 0; k < 6; k++) S.line(...at(qx - 4 - k * 0.6, qy - 4 + k), ...at(qx - 10 - (k % 3) * 2, qy - 1 + k * 1.8), shade(t.fur, 0.8)); // волосы
  S.light(...at(qx + 4, qy - 2), 13, 0.3, t.glow);
  if (t.lvl) { // глубже у упыря прорезаются лишние глаза, а по хребту растут костяные шипы
    S.ex(...at(qx + 1, qy - 4), t.eye); S.ex(...at(qx + 6, qy - 4), t.eye, 0.8); S.ex(...at(qx - 2, qy - 5), t.eye, 0.6); S.ex(...at(qx + 4, qy - 6), t.eye, 0.5);
    for (let i = 1; i < 6; i++) { const u = i / 6, bx = hx + (cx - hx) * u - Math.sin(u * Math.PI) * 4, by = hy + (cy - hy) * u; S.tline(...at(bx - 5, by - 1), ...at(bx - 9 - (i % 2) * 2, by - 5 - (i % 2) * 3), 1.3, shade(tooth, 0.85)); }
  }
  if (t.lvl > 1) { // в соборе на брюхе открывается вторая пасть, с челюсти течёт гниль
    const mx = (hx + cx) / 2 + 3, my = (hy + cy) / 2 + 2; S.ell(...at(mx, my), 2.6, 4.6, black); for (let k = -3; k <= 3; k += 2) { S.px(...at(mx + 2, my + k), tooth); S.px(...at(mx - 2, my + k + 1), tooth); } S.ex(...at(mx, my), t.eye, 0.5);
    for (let k = 0; k < 3; k++) S.line(...at(qx + 2 + k * 2, qy + 4 + p.jaw), ...at(qx + 2 + k * 2, qy + 7 + p.jaw + k * 2), C(t.blood[k % 2 ? 0 : 2]));
  }
  limb(S, [at(cx + 2, cy + 2), at(...p.near[0]), at(...p.near[1])], 4.4, 2.6, sk, dk); claw(p.near[1], 1);
}

// Гнездо: череп на паучьих ногах
function skitterPose(S, x, y, p, t) {
  const { at } = J(S, x, y), b = C('#d2c6a8'), b2 = C('#8c816d'), leg = shade(t.fur, 1.5), h = p.h || 9, black = C('#0d0909');
  for (let s = 0; s < 2; s++) for (let i = 0; i < 4; i++) {
    const dir = i < 2 ? 1 : -1, ph = Math.sin((p.ph || 0) * 6.28 + i * 1.6 + s * 3.1), k = s ? 1 : 0.6, reach = 9 + (i % 2) * 5, up = p.leap ? -8 : -h - 5 - (i % 2) * 2;
    const ex = dir * (reach + (p.leap ? 5 : 0)) + ph * 2.4, ey = p.leap ? -h + 8 + i : Math.min(0, -Math.max(0, ph) * 3);
    S.tline(...at(dir * 3, -h), ...at(dir * (reach * 0.6), up), 1.7, shade(leg, k)); S.tline(...at(dir * (reach * 0.6), up), ...at(ex, ey), 1.3, shade(leg, k)); S.px(...at(ex, ey), b2);
  }
  S.ell(...at(-4, -h - 2), 6, 5, shade(t.fur, 1.1)); for (let k = 0; k < 4; k++) S.ex(...at(-6 + k * 1.6, -h - 3 + (k % 2)), t.eye, 0.35);
  S.circ(...at(3, -h - 2), 5, b2); S.circ(...at(3.4, -h - 2.6), 4.6, b); S.rect(...at(8, -h + 1), 6, 2, b2);
  for (let k = 0; k < 3; k++) S.px(...at(3 + k * 2, -h + 3), b);
  S.line(...at(7, -h + 3), ...at(9, -h + 6), b); S.line(...at(4, -h + 3), ...at(5, -h + 6), b); // жвалы
  S.circ(...at(5.5, -h - 2.5), 1.6, black); S.circ(...at(1.5, -h - 2.5), 1.5, black); S.ex(...at(5.5, -h - 3), t.eye); S.ex(...at(1.5, -h - 3), t.eye); S.ex(...at(3.5, -h - 6), t.eye, 0.5);
  S.light(...at(5, -h - 3), 12, 0.4, t.glow);
  if (t.lvl) { S.ex(...at(1, -h - 6), t.eye, 0.8); S.ex(...at(6.5, -h - 5.5), t.eye, 0.8); S.ex(...at(-1, -h - 1), t.eye, 0.6); } // глаза по всему черепу
  if (t.lvl > 1) { S.circ(...at(-8, -h - 6), 3.4, b2); S.circ(...at(-7.6, -h - 6.4), 3, b); S.circ(...at(-7, -h - 6.5), 0.9, black); S.ex(...at(-7, -h - 7), t.eye); S.ex(...at(-9, -h - 6.5), t.eye, 0.7); S.light(...at(-7, -h - 6), 9, 0.3, t.glow); } // второй череп растёт на спине
}

// Рогатый зверь элитного зала: олений череп, горящие рёбра, когти до колен
const HORNED = {
  idle:  { c: [2, -56], h: [12, -72], near: [[18, -42], [17, -20]], far: [[-12, -42], [-10, -22]], jaw: 2 },
  idle2: { c: [2, -55], h: [12, -70], near: [[19, -41], [18, -19]], far: [[-12, -41], [-11, -21]], jaw: 4 },
  roar:  { c: [-2, -58], h: [2, -78], near: [[22, -62], [32, -80]], far: [[-20, -62], [-30, -78]], jaw: 11 },
  wind:  { c: [-4, -58], h: [8, -74], near: [[4, -78], [-12, -94]], far: [[-8, -76], [-22, -86]], jaw: 6 },
  swing: { c: [10, -50], h: [24, -62], near: [[30, -44], [42, -18]], far: [[24, -54], [38, -34]], jaw: 9 },
  hurt:  { c: [-8, -54], h: [-6, -72], near: [[10, -64], [22, -72]], far: [[-24, -48], [-32, -34]], jaw: 9 },
  fall:  { c: [8, -36], h: [20, -44], near: [[20, -22], [26, -2]], far: [[-4, -22], [2, -2]], jaw: 6, kneel: 1 },
};
function hornedPose(S, x, y, p, t) {
  const { at, P } = J(S, x, y), bone = C('#d8ccae'), b2 = C('#93866c'), fur = t.fur, fd = shade(fur, 0.55), black = C('#0b0808'), [cx, cy] = p.c, [hx, hy] = p.h, hipY = p.kneel ? -18 : -34;
  const claw = ([a, b], s) => { for (const k of [-3, -1, 1, 3]) S.tline(...at(a, b), ...at(a + 7, b + k * 1.4 + 4), 1.2, shade(bone, s)); };
  limb(S, [at(cx - 8, cy - 2), at(...p.far[0]), at(...p.far[1])], 8, 4.5, shade(fur, 0.75), fd); claw(p.far[1], 0.6);
  for (const [a, k, s] of [[-8, -13, 0.7], [5, 9, 1]]) { // козлиные ноги
    if (p.kneel) limb(S, [at(a, hipY), at(k + 8, -10), at(k - 4, -1)], 10, 5, shade(fur, s), shade(fd, s));
    else { limb(S, [at(a, hipY), at(k + 5, -20), at(k - 3, -9), at(k + 1, 0)], 11, 4, shade(fur, s), shade(fd, s)); S.rect(...at(k + 5, -2), 7, 2, black); }
  }
  // туловище: мех, в разрезе горят рёбра
  S.poly(P([[cx - 13, cy - 6], [cx + 10, cy - 9], [cx + 14, cy + 4], [9, hipY + 4], [-11, hipY + 5], [cx - 15, cy + 8]]), fur, 1, false, (px, py) => shade(fur, 0.6 + fbm(px * 0.5, py * 0.14, 31) * 0.95));
  for (let k = 0; k < 60; k++) { const a = hash(k, 1, 8) * 6.28, r = hash(k, 2, 8); S.ex(...at(cx + 3 + Math.cos(a) * r * 6, cy + 5 + Math.sin(a) * r * 10), r < 0.45 ? [255, 235, 190] : t.eye, 0.75); }
  for (let k = 0; k < 5; k++) { const yy = cy - 4 + k * 4.4; S.line(...at(cx - 4, yy + 2), ...at(cx + 4, yy), bone); S.line(...at(cx + 4, yy), ...at(cx + 10, yy + 2), b2); }
  S.light(...at(cx + 3, cy + 5), 34, 0.9, t.glow);
  for (let k = 0; k < 16; k++) { const a = cx - 15 + k * 1.7, h = 5 + hash(k, 4, 2) * 7; S.poly(P([[a - 2, cy - 4], [a + 2, cy - 5], [a - 3, cy - 5 - h]]), shade(fur, 0.8 + (k % 3) * 0.3)); } // загривок
  // шея и олений череп
  limb(S, [at(cx + 2, cy - 5), at(hx - 4, hy + 4)], 10, 7, fur, fd);
  S.ell(...at(hx - 1, hy), 6.5, 6, bone); S.poly(P([[hx, hy - 4], [hx + 9, hy + 1], [hx + 15, hy + 6], [hx + 14, hy + 9], [hx + 5, hy + 7], [hx - 2, hy + 5]]), bone); S.poly(P([[hx - 4, hy + 2], [hx + 5, hy + 6], [hx + 3, hy + 8], [hx - 4, hy + 6]]), b2);
  S.poly(P([[hx, hy + 6], [hx + 13, hy + 9], [hx + 11, hy + 9 + p.jaw], [hx + 1, hy + 8 + p.jaw * 0.8]]), black); S.poly(P([[hx - 1, hy + 7 + p.jaw * 0.8], [hx + 12, hy + 9 + p.jaw], [hx + 10, hy + 12 + p.jaw], [hx, hy + 11 + p.jaw * 0.8]]), b2);
  for (let k = 0; k < 6; k++) { S.px(...at(hx + 2 + k * 2, hy + 8 + k * 0.4), bone); S.px(...at(hx + 2 + k * 1.8, hy + 8 + p.jaw * 0.85), bone); }
  S.circ(...at(hx + 3, hy), 2.6, black); S.ex(...at(hx + 3, hy), t.eye); S.ex(...at(hx + 4, hy), t.eye); S.ex(...at(hx + 3, hy - 1), t.eye, 0.7); S.px(...at(hx + 12, hy + 5), black); S.light(...at(hx + 4, hy), 14, 0.25, t.glow);
  // рога
  const horn = (dx, dy, s) => { const c = shade(bone, s), q = [[hx + dx, hy - 4], [hx + dx - 5 + dy, hy - 13], [hx + dx - 2 + dy * 2, hy - 23], [hx + dx + 4 + dy * 2, hy - 31]]; for (let i = 0; i < 3; i++) S.tline(...at(...q[i]), ...at(...q[i + 1]), 2.2 - i * 0.5, c); S.tline(...at(...q[1]), ...at(q[1][0] + 8, q[1][1] - 6), 1.2, c); S.tline(...at(...q[2]), ...at(q[2][0] - 7, q[2][1] - 6), 1.1, c); S.line(...at(...q[2]), ...at(q[2][0] + 7, q[2][1] - 2), c); };
  horn(-4, -3, 0.65); horn(2, 1, 1);
  if (t.lvl) { horn(-8, -6, 0.45); S.ex(...at(hx + 1, hy - 3), t.eye); S.ex(...at(hx + 6, hy - 2.5), t.eye, 0.8); S.ex(...at(hx - 2, hy + 2), t.eye, 0.6); } // третий рог и ещё глаза
  if (t.lvl > 1) { // рёбра раздвигаются в пасть
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; S.px(...at(cx + 3 + Math.cos(a) * 5, cy + 5 + Math.sin(a) * 8), bone); }
    for (let k = 0; k < 4; k++) S.tline(...at(cx - 6 + k * 4, cy + 14), ...at(cx - 6 + k * 4 + 1, cy + 20 + (k % 2) * 4), 1.2, C(t.blood[k % 2 ? 0 : 2]));
  }
  limb(S, [at(cx + 8, cy - 2), at(...p.near[0]), at(...p.near[1])], 9, 5, shade(fur, 1.25), fur); claw(p.near[1], 1);
}

// Костяной страж: скелет в обрывках кольчуги, с ржавым мечом
const BONES = {
  idle:  { c: [0, -27], h: [2, -38], hand: [9, -18], sw: 50, far: [-6, -18], legs: 0 },
  idle2: { c: [0, -26], h: [2, -37], hand: [9, -17], sw: 54, far: [-6, -17], legs: 0 },
  wind:  { c: [-2, -27], h: [0, -38], hand: [-8, -40], sw: 220, far: [8, -24], legs: 1 },
  strike:{ c: [5, -25], h: [9, -35], hand: [17, -20], sw: 10, far: [-4, -22], legs: 1 },
  hurt:  { c: [-5, -26], h: [-8, -37], hand: [4, -34], sw: -60, far: [-14, -28], legs: 0 },
};
function bonesPose(S, x, y, p, t) {
  const { at, P } = J(S, x, y), b = C('#d8ccb0'), b2 = C('#8f8570'), black = C('#0c0a0d'), mail = shade(t.fur, 1.3), steel = C('#9a8f86'), [cx, cy] = p.c, [hx, hy] = p.h;
  const seg = (a, q, c) => { S.tline(...at(...a), ...at(...q), 1.8, c); S.circ(...at(...q), 1.5, c); };
  seg([cx - 4, cy - 4], [cx - 8, cy + 4], b2); seg([cx - 8, cy + 4], p.far, b2);
  const k = p.legs ? 5 : 0; seg([cx - 2, -15], [-5 - k, -8], b2); seg([-5 - k, -8], [-5 - k * 1.6, 0], b2); seg([cx + 2, -15], [5 + k, -8], b); seg([5 + k, -8], [4 + k, 0], b); S.rect(...at(8 + k, -1), 5, 1, b); S.rect(...at(-2 - k * 1.6, -1), 5, 1, b2);
  S.tline(...at(0, -15), ...at(cx, cy - 5), 2, b2); S.ell(...at(0, -15), 4, 2.4, b);
  for (let i = 0; i < 4; i++) { const w = 6 - Math.abs(i - 1), yy = cy - 5 + i * 3; S.line(...at(cx - w, yy), ...at(cx + w, yy), b); S.line(...at(cx - w + 1, yy + 1), ...at(cx + w - 1, yy + 1), b2); }
  S.poly(P([[cx - 7, cy - 7], [cx + 3, cy - 8], [cx - 1, cy - 1], [cx - 4, cy + 6], [cx - 8, cy + 2]]), mail); S.poly(P([[-5, -16], [5, -16], [6, -9], [3, -11], [0, -7], [-3, -11], [-6, -8]]), mail); // кольчуга и лохмотья
  S.ell(...at(cx + 5, cy - 7), 3.4, 2.6, steel); S.line(...at(cx + 2, cy - 9), ...at(cx + 8, cy - 8), shade(steel, 1.4));
  S.tline(...at(cx, cy - 6), ...at(hx - 1, hy + 4), 1.8, b2); S.circ(...at(hx, hy), 4.6, b2); S.circ(...at(hx + 0.6, hy - 0.6), 4.2, b); S.rect(...at(hx + 5, hy + 3), 6, 3, b2); for (let i = 0; i < 3; i++) S.px(...at(hx + 4 - i * 2, hy + 3), b);
  S.circ(...at(hx + 2.6, hy), 1.6, black); S.circ(...at(hx - 1, hy), 1.4, black); S.ex(...at(hx + 2.6, hy), t.eye); S.ex(...at(hx - 1, hy), t.eye); S.light(...at(hx + 2, hy), 12, 0.35, t.glow);
  if (t.lvl) for (let i = 0; i < 4; i++) S.ex(...at(cx - 3 + i * 2, cy - 4 + i * 3), t.eye, 0.55); // в рёбрах тлеют руны
  if (t.lvl > 1) { S.line(...at(hx - 2, hy - 4), ...at(hx + 1, hy + 1), black); S.line(...at(hx + 1, hy + 1), ...at(hx, hy + 3), black); S.ex(...at(hx, hy - 1), t.eye, 0.8); S.light(...at(cx, cy), 18, 0.35, t.glow); } // череп треснул, внутри свет
  S.poly(P([[hx - 5, hy - 2], [hx + 5, hy - 2], [hx + 4, hy - 5], [hx, hy - 7], [hx - 4, hy - 5]]), steel); S.line(...at(hx + 5, hy - 2), ...at(hx + 5, hy + 2), steel); // шлем
  const e = [(cx + 5 + p.hand[0]) / 2 - 2, (cy - 5 + p.hand[1]) / 2 + 3]; seg([cx + 5, cy - 5], e, b); seg(e, p.hand, b);
  const a = p.sw * Math.PI / 180, u = [Math.cos(a), Math.sin(a)], [q, r] = p.hand; S.tline(...at(q + u[0] * 2, r + u[1] * 2), ...at(q + u[0] * 19, r + u[1] * 19), 2, shade(steel, 0.8)); S.line(...at(q + u[0] * 2, r + u[1] * 2 - 1), ...at(q + u[0] * 19, r + u[1] * 19 - 1), shade(steel, 1.5)); S.line(...at(q + u[0] * 2 - u[1] * 3, r + u[1] * 2 + u[0] * 3), ...at(q + u[0] * 2 + u[1] * 3, r + u[1] * 2 - u[0] * 3), C('#7a5f3c'));
}

const Foes = {
  make(key, fn, tier, rimK = 1) { return Sprites.get(`f:${key}:${tier}`, () => bakeSprite((S, x, y) => fn(S, x, y, FOE_TONE[tier]), { ambient: [0.66, 0.6, 0.6], rim: FOE_TONE[tier].rim.map(v => v * rimK) })); },
  stalker(pose, tier) { return this.make('s-' + pose, (S, x, y, t) => stalkerPose(S, x, y, STALKER[pose], t), tier); },
  skitter(pose, tier) { return this.make('k-' + pose, (S, x, y, t) => skitterPose(S, x, y, pose === 'leap' ? { leap: 1, h: 10 } : pose === 'curl' ? { h: 6, ph: 0.2 } : { ph: pose / 4 }, t), tier); },
  horned(pose, tier) { return this.make('h-' + pose, (S, x, y, t) => hornedPose(S, x, y, HORNED[pose], t), tier); },
  bones(pose, tier) { return this.make('b-' + pose, (S, x, y, t) => bonesPose(S, x, y, BONES[pose], t), tier); },
  get(kind, pose, tier) { return this[kind](pose, tier); },
};
