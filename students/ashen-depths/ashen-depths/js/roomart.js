// ===== Фоны комнат: по одному на вид пещеры и ярус =====
const ROOM_FLOOR = 150;

function roomScene(type, tier) {
  const S = new Scene(VIEW.x + 8, VIEW.y + 8), FY = ROOM_FLOOR, T = FOE_TONE[tier], rock = mix(shade(ROCK_BY_TIER[tier], 1.75), [[120, 84, 60], [70, 100, 128], [140, 66, 56]][tier], 0.28), R = rng(31 + tier * 7 + type.length);
  const built = ['elite', 'shrine', 'crypt', 'altar', 'trap'].includes(type), banner = C(T.blood[0]);
  S.ambient = [[0.34, 0.29, 0.28], [0.27, 0.32, 0.38], [0.36, 0.27, 0.28]][tier]; S.vignette = 0.5; // у каждого яруса свой цвет
  if (built) bricks(S, S.x0, S.y0, S.x1, FY, shade(rock, 1.05), 5 + tier, 16, 8);
  else {
    fillTex(S, S.x0, S.y0, S.x1, FY, rockTex(shade(rock, 1.15), 61 + tier, 0.05));
    for (let x = S.x0; x < S.x1; x++) { // сталактиты сверху, осыпь снизу
      const a = S.y0 + 14 + fbm(x * 0.05, 3, 12) * 26 + Math.max(0, fbm(x * 0.22, 8, 5) - 0.55) * 90;
      for (let y = S.y0; y < a; y++) S.px(x, y, shade(rock, 0.4));
      S.px(x, a, shade(rock, 1.5));
      const b = FY - Math.max(0, fbm(x * 0.06, 9, 14) - 0.45) * 40;
      for (let y = b; y < FY; y++) S.px(x, y, shade(rock, 0.62));
      S.px(x, b, shade(rock, 1.3));
    }
  }
  fillTex(S, S.x0, FY, S.x1, S.y1, (x, y) => shade(rock, 0.75 + fbm(x * 0.16, y * 0.42, 9) * 0.6 - (y - FY) / 90));
  S.line(S.x0, FY, S.x1, FY, shade(rock, 1.9));

  if (type === 'den') {
    for (const x of [-70, 26, 118, 196, 250, 300, 372]) hanged(S, x, S.y0, 26 - S.y0 + R() * 26, shade(T.fur, 0.7), R() * 3 - 1);
    S.ell(190, FY - 12, 26, 18, C('#0c0808')); S.ell(190, FY - 4, 30, 8, C('#0c0808')); // нора
    bonePile(S, S.x0, FY + 2, S.w, 12, 0.75); bonePile(S, 120, FY + 1, 110, 14, 1);
    for (const x of [96, 150, 204]) blood(S, x, FY + 9, 10, x, BLOOD);
    for (let k = 0; k < 5; k++) { const x = -20 + k * 84, y = 78 + R() * 30; S.ell(x, y, 8, 6, C('#0a0707')); eyesInDark(S, x - 2, y, T.eye.map(v => v * 0.7), 4); }
    S.light(190, FY - 18, 150, 1.3, T.glow, 0.25); S.light(60, 100, 120, 0.6, [1, 0.62, 0.36]);
    for (const x of [60, 138, 262]) { S.rect(x - 1, FY - 30, 3, 30, C('#3a2a1e')); skull(S, x, FY - 30, BONE); flame(S, x, FY - 34, 6, 17, x, 0.7, 90); } // факелы на кольях
  } else if (type === 'nest') {
    const web = C('#b9b2a6');
    for (const [x, y, r] of [[150, 46, 62], [40, 60, 40], [236, 70, 46], [-60, 60, 50], [360, 60, 50]]) {
      const pt = (a, z) => { const t = a / 12 * 6.283 + 0.2; return [x + Math.cos(t) * z, y + Math.sin(t) * z * 0.8]; };
      for (let a = 0; a < 12; a++) { S.line(x, y, ...pt(a, r), web, 0.3); for (let q = 1; q < 6; q++) S.line(...pt(a, r * q / 6), ...pt(a + 1, r * q / 6), web, 0.26); }
    }
    for (let k = 0; k < 13; k++) { // яйца
      const x = -60 + k * 34 + R() * 12, y = FY - 2 - R() * 8, r = 5 + R() * 5;
      S.ell(x, y, r, r * 1.2, C('#8f8672')); S.ell(x - 1, y - 2, r * 0.6, r * 0.8, C('#c4baa0'), 0.7); S.ex(x, y, T.eye, 0.5); S.light(x, y, 34, 0.7, T.glow, 0.2);
    }
    for (const x of [78, 214, 286]) { // коконы
      const y = 62 + R() * 20; S.line(x, S.y0, x, y, web, 0.7); S.ell(x, y + 10, 6, 13, C('#a59c88')); S.ell(x - 1, y + 8, 3, 9, C('#cfc6ae'), 0.7);
      for (let j = 0; j < 8; j++) S.line(x - 6, y + j * 3, x + 6, y + j * 3 + 2, shade(web, 0.6), 0.5);
    }
    for (let k = 0; k < 14; k++) eyesInDark(S, S.x0 + R() * S.w, 24 + R() * 60, T.eye.map(v => v * 0.6), 2);
    S.light(150, 70, 170, 1, T.glow, 0.2);
  } else if (type === 'elite') {
    for (const x of [-128, -44, 40, 124, 208, 292, 376]) {
      fillTex(S, x, S.y0, x + 18, FY, (q, y) => shade(rock, 0.9 + fbm(q * 0.25, y * 0.05, 5) * 0.6 + (q === x + 2 ? 0.5 : 0) - (q > x + 13 ? 0.35 : 0)));
      S.rect(x - 3, FY - 7, 24, 7, shade(rock, 1.1)); S.rect(x - 3, 20, 24, 5, shade(rock, 1.1));
      const b = x + 42; // знамя с черепом
      S.poly([[b - 10, 24], [b + 10, 24], [b + 10, 78], [b, 92], [b - 10, 78]], banner, 1, false, (px, py) => shade(banner, 0.5 + fbm(px * 0.2, py * 0.06, 8) * 0.6));
      S.line(b - 6, 60, b + 6, 48, BONE2); S.line(b + 6, 60, b - 6, 48, BONE2); skull(S, b, 55, BONE);
    }
    for (const x of [8, 100, 260]) {
      S.rect(x - 1, FY - 26, 3, 26, C('#2c2624')); S.poly([[x - 8, FY - 32], [x + 8, FY - 32], [x + 5, FY - 25], [x - 5, FY - 25]], C('#4a403a')); flame(S, x, FY - 32, 9, 27, x, 1.05, 130);
    }
    for (const x of [70, 178, 230]) chain(S, x, S.y0, 40 + R() * 24);
    bonePile(S, 130, FY + 2, 90, 23, 0.9); for (const x of [120, 170]) blood(S, x, FY + 10, 14, x, BLOOD2);
    S.light(165, 80, 160, 0.9, T.glow, 0.2);
  } else if (type === 'hoard') {
    for (let k = 0; k < 8; k++) { const x = -40 + k * 48; S.poly([[x, 96], [x, 70], [x + 8, 62], [x + 16, 70], [x + 16, 96]], C('#100c0b')); S.ell(x + 8, 90, 5, 6, C('#8a7a62')); S.rect(x + 5, 82, 6, 2, C('#6a5c48')); S.ex(x + 8, 88, [120, 170, 220], 0.4); }
    S.rect(140, FY - 8, 60, 8, shade(rock, 1.5)); S.rect(146, FY - 12, 48, 4, shade(rock, 1.7)); S.line(140, FY - 8, 200, FY - 8, shade(rock, 2.3));
    for (let k = 0; k < 110; k++) { const x = 150 + (R() + R() + R() - 1.5) * 90, y = FY - 1 + R() * 12; S.px(x, y, C('#c9a23a')); if (R() > 0.7) S.ex(x, y, [255, 210, 90], 0.7); } // монеты
    for (const x of [112, 226]) { S.rect(x - 1, FY - 22, 3, 22, C('#3a2a1e')); flame(S, x, FY - 22, 6, 16, x, 0.9, 110); }
    S.light(170, FY - 22, 130, 1.3, [1, 0.8, 0.4], 0.35);
  } else if (type === 'trap') { // коридор с прорезями: стрелковые бойницы, старая кровь
    for (let k = 0; k < 9; k++) { const x = -100 + k * 52; S.rect(x, 40, 10, 66, C('#0c0a0b')); S.rect(x - 2, 38, 14, 2, shade(rock, 1.5)); S.rect(x + 4, 60 + (k % 3) * 12, 2, 10, C('#8a8790')); }
    for (let x = S.x0; x < S.x1; x += 12) S.rect(x, FY + 1, 4, 1, C('#0c0a0b')); S.rect(84, FY, 12, 2, shade(rock, 1.9)); // плита
    for (const x of [112, 150, 190]) { blood(S, x, FY + 8, 10, x, BLOOD2); S.line(x, 120, x + 3, FY, BLOOD); } bonePile(S, 120, FY + 2, 90, 41, 0.8); skull(S, 206, FY + 1);
    for (const x of [30, 250]) { S.rect(x - 1, FY - 34, 3, 12, C('#3a2a1e')); flame(S, x, FY - 34, 6, 17, x + 60, 0.95, 120); } S.light(150, FY - 20, 130, 0.8, [0.85, 0.85, 1], 0.15);
  } else if (type === 'spring') { // грот с каменной чашей
    for (const [x, y, n] of [[60, FY, 6], [226, FY, 7], [276, FY, 5], [-30, FY, 6], [350, FY, 6]]) for (let i = 0; i < n; i++) { const a = -1.57 + (i - n / 2) * 0.3, h = 12 + hash(i, x, 2) * 20; S.tline(x + i * 2, y, x + Math.cos(a) * h, y + Math.sin(a) * h, 3, C('#1d4a4a')); S.line(x + i * 2, y, x + Math.cos(a) * h, y + Math.sin(a) * h, [110, 235, 212], 0.5, true); }
    S.ell(168, FY + 2, 36, 8, C('#5e5a58')); S.ell(168, FY, 32, 6, C('#7a7470')); S.ell(168, FY, 28, 4.6, C('#0e3638')); for (let k = 0; k < 40; k++) S.ex(142 + R() * 52, FY - 3 + R() * 6, [110, 235, 212], 0.5 + R() * 0.4);
    for (let k = 0; k < 26; k++) { const x = 130 + R() * 76, y = 40 + R() * 96; S.ex(x, y, [170, 255, 238], 0.8); S.ex(x, y + 1, [70, 170, 155], 0.6); }
    S.light(168, FY - 8, 150, 1.4, [0.4, 1, 0.9], 0.35); S.light(60, FY - 8, 50, 0.6, [0.4, 1, 0.9]); S.light(236, FY - 8, 60, 0.6, [0.4, 1, 0.9]);
  } else if (type === 'crypt') { // усыпальница: ниши с урнами, два открытых гроба
    for (let k = 0; k < 11; k++) { const x = -110 + k * 44; for (const y of [34, 78]) { S.poly([[x, y + 30], [x, y + 8], [x + 8, y], [x + 18, y], [x + 26, y + 8], [x + 26, y + 30]], C('#0d0b0f')); S.rect(x - 2, y + 30, 30, 2, shade(rock, 1.5)); if ((k + y) % 3) skull(S, x + 13, y + 29, shade(BONE2, 0.8)); else S.ell(x + 13, y + 23, 5, 6, C('#6a5c50')); } }
    for (const x of [138, 196]) { S.rect(x - 17, FY - 10, 34, 10, C('#4c4645')); S.rect(x - 17, FY - 10, 34, 1, C('#a39a92')); S.rect(x - 14, FY - 9, 28, 2, C('#08070a')); for (let i = -12; i <= 12; i += 8) S.rect(x + i - 1, FY - 6, 3, 4, shade(C('#4c4645'), 1.4)); }
    for (const x of [100, 167, 232]) { S.rect(x - 1, FY - 30, 3, 30, C('#2c2a30')); for (let y = 0; y < 14; y++) { const w = (14 - y) * 0.24; for (let q = -w; q <= w; q++) S.ex(x + q, FY - 31 - y, y < 5 ? [220, 240, 255] : [90, 150, 255], 0.85); } S.light(x, FY - 36, 110, 0.85, [0.5, 0.68, 1], 0.3); } // синие огни
    S.light(168, 90, 160, 0.5, [0.7, 0.75, 1], 0.1);
  } else if (type === 'altar') { // красный зал с жертвенным камнем
    for (const x of [-70, 20, 108, 228, 316]) { fillTex(S, x, S.y0, x + 14, FY, (q, y) => shade(rock, 0.8 + fbm(q * 0.3, y * 0.05, 5) * 0.6 + (q === x + 1 ? 0.5 : 0))); chain(S, x + 30, S.y0, 46 + R() * 20); }
    const st = C('#7c6e6a'); S.rect(136, FY - 22, 64, 6, st); S.rect(136, FY - 22, 64, 1, shade(st, 1.5)); S.rect(144, FY - 16, 48, 16, shade(st, 0.6)); for (let k = 0; k < 5; k++) skull(S, 149 + k * 9.5, FY - 3, shade(BONE2, 0.9)); for (let k = 0; k < 16; k++) { const x = 138 + R() * 60; S.line(x, FY - 20, x, FY - 14 + R() * 10, BLOOD2); }
    S.line(168, FY - 58, 168, FY - 23, C('#e0dcd2')); S.line(169, FY - 56, 169, FY - 23, C('#8f8c88')); S.rect(161, FY - 52, 16, 2, C('#b39a50')); S.rect(167, FY - 62, 3, 9, C('#5a2a20')); S.ex(168, FY - 63, [255, 60, 50]); // вонзённый клинок
    blood(S, 168, FY + 9, 26, 7, BLOOD); blood(S, 150, FY + 12, 12, 9, BLOOD2); for (const [x, n] of [[96, 7], [214, 8], [40, 6], [262, 6]]) candles(S, x, FY, n, x + 9, 0.34); candles(S, 140, FY - 22, 3, 4, 0.2); candles(S, 188, FY - 22, 3, 6, 0.2);
    S.light(168, FY - 40, 140, 1.15, [1, 0.24, 0.16], 0.35);
  } else if (type === 'shrine') {
    S.poly([[132, 84], [132, 30], [146, 12], [160, 6], [174, 12], [188, 30], [188, 84]], C('#0d1018')); // окно
    for (let y = 8; y < 84; y++) for (let x = 134; x < 187; x++) if (hash(x, y, 9) > 0.5 && Math.abs(x - 160) < 28 - Math.max(0, 30 - y) * 0.8) S.ex(x, y, [90, 80, 60], 0.3);
    S.line(160, 8, 160, 84, C('#2a2627')); S.line(133, 46, 187, 46, C('#2a2627'));
    for (let y = 30; y < S.y1; y++) for (let x = 60; x < 260; x++) { const w = 24 + (y - 30) * 0.4; if (Math.abs(x - 160) < w) S.fogAt(x, y, 0.16 * (1 - Math.abs(x - 160) / w)); }
    const st = C('#8a8278'); S.rect(142, FY - 22, 36, 22, shade(st, 0.55)); S.rect(139, FY - 25, 42, 3, shade(st, 0.8)); // статуя в капюшоне
    S.poly([[144, FY - 25], [176, FY - 25], [170, FY - 48], [172, FY - 60], [166, FY - 70], [154, FY - 70], [148, FY - 60], [150, FY - 48]], st, 1, false, (x, y) => shade(st, 0.65 + fbm(x * 0.35, y * 0.1, 31) * 0.5 - (x > 162 ? 0.2 : 0)));
    S.ell(160, FY - 74, 7, 8, st); S.ell(161, FY - 72, 4, 5, C('#141010')); S.ex(160, FY - 73, [255, 220, 150]); S.ex(163, FY - 73, [255, 220, 150]);
    for (let a = 0; a < 6.28; a += 0.06) S.ex(160 + Math.cos(a) * 15, FY - 76 + Math.sin(a) * 15, [255, 200, 110], 0.8);
    for (const [x, n] of [[84, 8], [118, 6], [184, 7], [214, 8], [-30, 6], [270, 7]]) candles(S, x, FY, n, x + 50, 0.3);
    candles(S, 143, FY - 25, 4, 3, 0.2); candles(S, 167, FY - 25, 4, 5, 0.2);
    S.light(160, FY - 70, 110, 0.9, [1, 0.85, 0.5], 0.3);
  } else { // пустая пещера: инструмент или сундук
    bonePile(S, S.x0, FY + 2, S.w, 18, 0.5);
    for (const x of [-40, 30, 120, 232, 310]) { S.rect(x - 1, FY - 34, 3, 12, C('#3a2a1e')); flame(S, x, FY - 34, 6, 17, x + 60, 0.85, 110); }
    S.light(165, FY - 14, 120, 0.9, [1, 0.7, 0.4], 0.2);
  }
  for (let y = 90; y < S.y1; y++) for (let x = S.x0; x < S.x1; x++) S.fogAt(x, y, Math.max(0, fbm(x * 0.035, y * 0.09, 81, 3) - 0.42) * 1.3 * (y - 90) / 70);
  return S;
}
