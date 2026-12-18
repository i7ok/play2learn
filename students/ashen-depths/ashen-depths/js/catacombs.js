// ===== Содержимое пещер на карте, кузница и дверь босса, картинки карт =====
const TUN = C('#0c0808'), WOOD = C('#5a4632');
function chestSprite(S, x, y, s = 1) {
  const wood = C('#5b3b22'), wd2 = C('#3b2414'), iron = C('#6a6a70');
  S.rect(x - 5 * s, y - 5 * s, 10 * s, 5 * s, wood);
  S.rect(x - 5 * s, y - 7 * s, 10 * s, 2 * s, wd2);
  S.rect(x - 5 * s, y - 5 * s, 10 * s, 1, iron); S.rect(x - 1, y - 6 * s, 2, 2 * s, C('#b39a50'));
  S.rect(x - 4 * s, y - 7 * s, 1, 7 * s, iron); S.rect(x + 3 * s, y - 7 * s, 1, 7 * s, iron);
}
function spikes(S, x0, x1, y) { for (let x = x0; x <= x1; x += 2) { S.px(x, y - 1, C('#8a8780')); S.px(x, y - 2, C('#b4b1a8')); } }
function miniAnvil(S, x, y) {
  const c = C('#4a494e');
  S.rect(x - 4, y - 5, 9, 1, c); S.px(x - 5, y - 5, c); S.px(x - 6, y - 5, c);
  S.rect(x - 3, y - 4, 7, 1, c); S.rect(x - 1, y - 3, 3, 1, c); S.rect(x - 3, y - 2, 7, 2, c);
  for (let i = -3; i <= 3; i++) S.ex(x + i, y - 6, [255, 150, 60], 0.8);
  S.light(x, y - 6, 22, 0.55, [1, 0.5, 0.2]);
}
function oreSprite(S, x, y, big) {
  const k = big ? 1.6 : 1;
  S.poly([[x - 5 * k, y], [x - 3 * k, y - 5 * k], [x, y - 8 * k], [x + 3 * k, y - 4 * k], [x + 5 * k, y]], C('#3a3434'));
  for (const [dx, dy] of [[-2, -3], [0, -6], [2, -2], [1, -4], [-1, -1]]) S.ex(x + dx * k, y + dy * k, [255, 120, 50], 0.9);
  S.light(x, y - 4 * k, big ? 26 : 18, 0.5, [1, 0.45, 0.2]);
}
function vaultSprite(S, x, y, big) {
  const k = big ? 1.5 : 1, iron = C('#6a6a70');
  S.rect(x - 5 * k, y - 8 * k, 10 * k, 8 * k, C('#3a2a1e'));
  S.rect(x - 5 * k, y - 8 * k, 10 * k, 1, iron); S.rect(x - 5 * k, y - 4 * k, 10 * k, 1, iron); S.rect(x - 5 * k, y - 1, 10 * k, 1, iron);
  S.rect(x - 5 * k, y - 8 * k, 1, 8 * k, iron); S.rect(x + 5 * k - 1, y - 8 * k, 1, 8 * k, iron);
  S.rect(x - 1, y - 6 * k, 2, 2, C('#c9a54e'));
}
const TOOL_TONE = { anvil: [255, 170, 70], ore: [255, 110, 60], vault: [230, 200, 120], hide: [214, 150, 96], herbs: [140, 220, 110] };
const MARK_TONE = { curse: [255, 70, 60], ward: [120, 190, 255], plenty: [255, 214, 100], horn: [236, 224, 196] };
const GLYPH = { // значки инструментов и знаков 5×5
  anvil: ['.....', '#####', '.###.', '..#..', '.###.'], ore: ['..#..', '.###.', '##.##', '.###.', '..#..'], vault: ['#####', '#...#', '#.#.#', '#...#', '#####'], hide: ['#.#.#', '#####', '.###.', '.###.', '#.#.#'], herbs: ['..#..', '#.#.#', '.###.', '..#..', '..#..'],
  curse: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], ward: ['.###.', '#...#', '#.#.#', '#...#', '.###.'], plenty: ['..#..', '.#.#.', '#.#.#', '.#.#.', '..#..'], horn: ['#...#', '#...#', '##.##', '.###.', '..#..'],
};
function badge(S, x, y, k) { // инструмент в круге, знак в ромбе
  const tone = TOOL_TONE[k] || MARK_TONE[k];
  if (TOOL_TONE[k]) { S.circ(x, y, 4.6, C('#0e0a0a')); S.circ(x, y, 3.8, C('#2a1810')); } else S.poly([[x, y - 5], [x + 5, y], [x, y + 5], [x - 5, y]], C('#0e0a0a'));
  GLYPH[k].forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '#') S.ex(x - 2.5 + i, y - 2.5 + j, tone, 0.95); }));
  S.light(x, y, 12, 0.35, tone.map(v => v / 255));
}
function hideSprite(S, x, y, k = 1) { // шкура на раме
  for (const d of [-7, 7]) S.line(x + d * k, y, x + d * k, y - 10 * k, WOOD); S.line(x - 8 * k, y - 10 * k, x + 8 * k, y - 10 * k, WOOD);
  S.poly([[-5, -10], [5, -10], [4, -6], [6, -2], [2, -3], [0, -1], [-2, -3], [-6, -2], [-4, -6]].map(([a, b]) => [x + a * k, y + b * k]), C('#9a6c46'), 1, false, (a, b) => shade(C('#9a6c46'), 0.7 + hash(a, b, 4) * 0.5));
}
function herbSprite(S, x, y, k = 1) { // пучки трав
  for (let i = -3; i <= 3; i++) {
    const h = (7 + hash(i, 5, 2) * 5) * k, dx = i * 2.2 * k; S.line(x + i * k, y, x + dx, y - h, C('#4f7a3a'));
    for (let j = 2; j < h; j += 3) { const q = x + i * k + (dx - i * k) * j / h; S.px(q - 1, y - j, C('#7fae54')); S.px(q + 1, y - j - 1, C('#6a9a48')); }
    if (i % 2) S.ex(x + dx, y - h, [210, 240, 140], 0.9);
  }
}
function miniGhoul(S, x, y) {
  const sk = C('#9a957b'), dk = C('#57533f');
  S.line(x + 3, y, x + 4, y - 3, dk); S.line(x - 1, y, x + 1, y - 3, dk); S.ell(x + 1, y - 5, 4, 3, dk); S.ell(x + 1, y - 5.6, 3.4, 2.4, sk);
  S.line(x - 2, y - 5, x - 4, y, sk); S.ell(x - 4, y - 7, 2.6, 2.2, sk); S.rect(x - 6, y - 6, 3, 1, C('#0d0909')); S.ex(x - 6, y - 8, RED_EYE); S.ex(x - 4, y - 8, RED_EYE);
}
function roomContents(S, cx, cy, cell, seed) {
  const fl = cy + MAP.fl, big = MAP.hw >= 19, k = MAP.hw / 20;
  if (cell.type === 'den') {
    bonePile(S, cx - 16 * k, fl, 12, seed, 0.8); if (big) { ghoul(S, cx + 4, fl, -1); eyesInDark(S, cx - 14, cy - 2); } else { miniGhoul(S, cx + 4, fl); eyesInDark(S, cx - 9, cy - 3, RED_EYE, 2); }
    S.light(cx, cy, 30, 0.55, [1, 0.35, 0.2]);
  } else if (cell.type === 'nest') {
    const web = C('#a8a294');
    for (let a = 0; a < 6; a++) S.line(cx, cy - 8, cx + Math.cos(a * 0.52 + 0.3) * 17 * k, cy - 8 + Math.sin(a * 0.52 + 0.3) * 12, web, 0.35);
    for (const [x, y] of [[-11, 0], [0, 0], [11, 0], [5, -8]].slice(0, big ? 4 : 3)) miniSpider(S, cx + x * (big ? 1 : 0.72), fl + y);
    S.light(cx, cy, 30, 0.6, [1, 0.45, 0.35]);
  } else if (cell.type === 'elite') {
    for (const x of [-17, -9, 11, 18]) { S.line(cx + x * k, cy - 7, cx + x * k, cy - 2, C('#7a1a14')); S.px(cx + x * k, cy - 1, C('#5a1410')); }
    miniHorned(S, cx + 1, fl, big); if (big) bonePile(S, cx - 18, fl, 12, seed, 0.7);
    S.light(cx, cy, 34, 0.85, [1, 0.25, 0.14], 0.15);
  } else if (cell.type === 'hoard') {
    chestSprite(S, cx + 6 * k, fl); spikes(S, cx - 15 * k, cx - 3 * k, fl);
    for (let i = 0; i < 12; i++) { const x = cx - 2 + hash(i, seed, 4) * 18 * k; S.px(x, fl - 1 + (i & 1), C('#c9a23a')); if (i % 3 === 0) S.ex(x, fl - 1, [255, 210, 90], 0.7); }
    if (big) candle(S, cx + 15, fl, 3, true, 0.3); S.light(cx + 6 * k, cy, 26, 0.6, [1, 0.72, 0.35]);
  } else if (cell.type === 'shrine') {
    S.rect(cx - 6, fl - 4, 12, 4, C('#5a5048')); candles(S, cx - 6, fl - 4, 5, seed, 0.4); if (big) skull(S, cx + 10, fl, BONE2);
    S.light(cx, cy - 2, 34, 0.85, [1, 0.66, 0.36], 0.1);
  } else if (cell.type === 'trap') { // копья из пола, лезвие под потолком
    const st = C('#9a9aa4'), hi = C('#e6e4dc');
    for (let x = -12; x <= 12; x += 4) { const h = 4 + Math.floor(hash(x, seed, 2) * 3); S.line(cx + x * k, fl, cx + x * k, fl - h, st); S.px(cx + x * k, fl - h - 1, hi); }
    S.line(cx, cy - MAP.up + 1, cx, cy - 5, C('#6a6468')); S.poly([[cx - 6, cy - 6], [cx + 6, cy - 6], [cx + 4, cy - 3], [cx, cy - 2], [cx - 4, cy - 3]], st); S.line(cx - 4, cy - 3, cx + 4, cy - 3, hi);
    blood(S, cx - 5, fl, 4, seed, BLOOD2); S.light(cx, cy, 26, 0.6, [0.9, 0.85, 1]);
  } else if (cell.type === 'spring') { // чаша, над которой поднимаются души
    S.ell(cx, fl - 1, 10 * k + 2, 3, C('#4e4a48')); S.ell(cx, fl - 2, 9 * k + 1, 2, C('#1c4a4c')); for (let i = -6; i <= 6; i += 2) S.ex(cx + i * k, fl - 2, [120, 235, 215], 0.8);
    for (let i = 0; i < 9; i++) { const x = cx + (hash(i, seed, 1) - 0.5) * 16 * k, y = fl - 4 - hash(i, seed, 2) * 9; S.ex(x, y, [170, 255, 235], 0.9); S.ex(x, y + 1, [60, 150, 140], 0.7); }
    S.light(cx, fl - 5, 32, 0.95, [0.4, 1, 0.9], 0.18);
  } else if (cell.type === 'crypt') { // два гроба, из них встают мертвецы
    for (const d of [-1, 1]) {
      const x = Math.round(cx + d * (big ? 9 : 6.5)); S.rect(x - 5, fl - 4, 10, 4, C('#57504c')); S.rect(x - 5, fl - 5, 10, 1, C('#8a8078')); S.rect(x - 4, fl - 4, 8, 1, C('#120d0d'));
      S.rect(x - 1, fl - 7, 3, 2, BONE2); skull(S, x, fl - 7, BONE); S.ex(x - 1, fl - 9, [150, 200, 255], 0.9); S.ex(x + 1, fl - 9, [150, 200, 255], 0.9);
    }
    S.light(cx, cy, 30, 0.75, [0.62, 0.72, 1], 0.08);
  } else if (cell.type === 'altar') { // каменный стол в крови
    S.rect(cx - 8, fl - 5, 16, 2, C('#7a6a64')); S.rect(cx - 6, fl - 3, 12, 3, C('#453a38')); for (const x of [-6, -2, 3, 5]) S.line(cx + x, fl - 4, cx + x, fl - 2 + (x & 1), BLOOD2);
    S.line(cx, fl - 11, cx, fl - 6, C('#d8d4cc')); S.line(cx - 2, fl - 9, cx + 2, fl - 9, C('#b39a50')); S.ex(cx, fl - 12, [255, 60, 50]);
    for (const d of [-1, 1]) { S.rect(cx + d * 6, fl - 8, 1, 3, C('#7a2a22')); S.ex(cx + d * 6, fl - 9, [255, 90, 60]); } S.light(cx, fl - 8, 32, 0.95, [1, 0.2, 0.16], 0.18);
  }
}
function miniSpider(S, x, y) {
  const leg = C('#6a5a50'); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { S.line(x + d, y - 3, x + d * (3 + i), y - 5 + i, leg); S.line(x + d * (3 + i), y - 5 + i, x + d * (4 + i), y, leg); }
  S.circ(x, y - 3.5, 1.9, BONE); S.ex(x - 1, y - 4, RED_EYE); S.ex(x + 1, y - 4, RED_EYE);
}
function miniHorned(S, x, y, big) {
  if (!big) { // низкая пещера: зверь стоит на четвереньках
    const fur = C('#5a4036'), bone = C('#d8ccae');
    for (const a of [-1, 2, 5]) S.line(x + a, y, x + a, y - 4, shade(fur, 0.7)); S.ell(x + 2, y - 5.5, 5, 3, fur); S.ell(x - 4, y - 7, 2.4, 2, bone); S.rect(x - 7, y - 7, 3, 2, bone); S.ex(x - 5, y - 8, RED_EYE);
    for (const d of [-1, 1]) { S.line(x - 4 + d, y - 9, x - 4 + d * 4, y - 12, bone); S.px(x - 4 + d * 2, y - 12, bone); } S.ex(x + 2, y - 6, [255, 150, 60]); S.ex(x + 3, y - 5, [255, 90, 40]); return;
  }
  const fur = C('#4a342c'), bone = C('#d8ccae');
  S.line(x - 2, y, x - 2, y - 5, shade(fur, 0.7)); S.line(x + 2, y, x + 3, y - 5, shade(fur, 0.7)); S.ell(x + 0.5, y - 7, 4, 4.5, fur); S.line(x - 3, y - 8, x - 6, y - 3, fur); S.line(x + 4, y - 8, x + 6, y - 3, fur);
  S.ell(x - 1, y - 12, 2.4, 2, bone); S.rect(x - 4, y - 12, 3, 2, bone); S.ex(x - 2, y - 13, RED_EYE); S.ex(x, y - 7, [255, 150, 60]); S.ex(x + 1, y - 6, [255, 90, 40]);
  for (const d of [-1, 1]) { S.line(x - 1 + d, y - 14, x - 1 + d * 4, y - 17, bone); S.px(x - 1 + d * 2, y - 17, bone); S.px(x - 1 + d * 5, y - 15, bone); }
}
// завал: пещера забита камнями
function rubbleCave(S, cx, cy, seed) {
  const k = MAP.hw / 20;
  S.poly(roomShape(cx, cy).map(([x, y]) => [x + (x < cx ? -1 : 1), y + (y < cy ? -1 : 1)]), C('#2a221e'));
  for (let i = 0; i < 34; i++) {
    const x = cx + (hash(i, seed, 1) - 0.5) * 34 * k, y = cy + MAP.fl - 1 - hash(i, seed, 2) * 13 * (1 - Math.abs(x - cx) / 60), r = (2 + hash(i, seed, 3) * 3) * Math.max(0.8, k), c = shade(C('#7a6a5c'), 0.6 + hash(i, seed, 4) * 0.5);
    S.ell(x, y, r, r * 0.8, shade(c, 0.5)); S.ell(x - 0.5, y - 0.6, r * 0.8, r * 0.6, c);
  }
  S.tline(cx - 15 * k, cy + 5, cx + 11 * k, cy - 6, 1.6, WOOD); S.tline(cx - 9 * k, cy - 6, cx + 15 * k, cy + 5, 1.6, shade(WOOD, 0.8)); S.light(cx, cy, 24, 0.3, [1, 0.8, 0.6]);
}
// сундук с оковами: на цепях, золотой
function relicSprite(S, x, y) {
  S.rect(x - 7, y - 6, 14, 6, C('#7a5a24')); S.rect(x - 7, y - 10, 14, 4, C('#a07a30')); S.rect(x - 7, y - 6, 14, 1, C('#e8c060')); for (const d of [-6, 5]) S.rect(x + d, y - 10, 2, 10, C('#e8c060')); S.rect(x - 1, y - 7, 3, 3, C('#fff0b0'));
  for (let i = -7; i <= 7; i++) { S.px(x + i, y - 5 + i * 0.5, C('#b8b2aa')); S.px(x + i, y - 5 - i * 0.5, C('#b8b2aa')); }
  S.ex(x, y - 6, [255, 230, 140]); S.light(x, y - 5, 26, 0.9, [1, 0.85, 0.4], 0.2);
}
function forgeArch(S) {
  const stone = C('#5a4a3e'), B = 181;
  S.poly([[86, S.y1], [86, 167], [93, 160], [107, 157], [121, 160], [128, 167], [128, S.y1]], stone, 1, false, (x, y) => shade(stone, 0.7 + hash(x >> 2, y >> 1, 3) * 0.5));
  S.poly([[89, B], [89, 168], [95, 162], [107, 160], [119, 162], [125, 168], [125, B]], C('#2a1710'));
  S.rect(110, 173, 13, 8, C('#4a3a30')); S.rect(112, 175, 9, 4, C('#120a08')); // горн
  for (let y = 163; y < 179; y++) { const w = y > 173 ? 4 : Math.max(0, (y - 162) * 0.32); for (let x = -w; x <= w; x++) if (hash(x | 0, y, 5) > 0.15) S.ex(116 + x, y, y < 169 ? [255, 110, 40] : [255, 205, 110], 0.95); }
  miniAnvil(S, 98, B);
  S.line(92, 164, 92, 170, WOOD); S.rect(90, 169, 5, 3, C('#6a6a70')); S.line(104, 162, 104, 167, C('#6a6a70')); // молот и клещи на стене
  S.light(114, 170, 54, 1, [1, 0.58, 0.25], 0.25);
}
function bossDoor(S) {
  const rim = C('#4a1a15'), iron = C('#2c2224'), band = C('#6a4a42'), T = 162;
  S.poly([[84, S.y1], [84, 166], [92, 158], [107, 154], [122, 158], [130, 166], [130, S.y1]], rim, 1, false, (x, y) => shade(rim, 0.6 + hash(x >> 1, y >> 1, 3) * 0.7));
  S.poly([[88, S.y1], [88, 168], [95, 161], [107, 158], [119, 161], [126, 168], [126, S.y1]], iron, 1, false, (x, y) => shade(iron, 0.7 + hash(x, y, 8) * 0.5));
  for (const y of [168, 177]) { S.rect(89, y, 37, 1, band); for (let x = 91; x < 126; x += 5) S.px(x, y - 1, C('#a08070')); }
  for (let y = T - 2; y < S.y1; y++) { S.ex(106, y, [255, 60, 25], 1); S.ex(107, y, [255, 150, 70], 1); if (hash(y, 2) > 0.5) { S.ex(105, y, [200, 30, 15], 0.6); S.ex(108, y, [200, 30, 15], 0.6); } }
  for (const x of [97, 116]) { S.rect(x - 1, 171, 4, 4, C('#8a7258')); S.rect(x, 172, 2, 2, iron); } // кольца
  for (let x = 88; x <= 126; x += 6) { S.px(x, 156 + Math.abs(x - 107) * 0.3, C('#a08070')); S.px(x, 155 + Math.abs(x - 107) * 0.3, C('#c9b09a')); } // шипы
  skull(S, 107, 155, BONE); skull(S, 81, 166, BONE2); skull(S, 133, 166, BONE2);
  for (let x = 20; x < 196; x++) for (let y = 160; y < S.y1; y++) if ((x < 84 || x > 130) && hash(x, y, 9) > 0.975) S.ex(x, y, [200, 40, 20], 0.35);
  S.light(107, 172, 70, 1, [1, 0.18, 0.1], 0.25);
}
// Картинка карты 40×52
function sceneCard(type) {
  const S = new Scene(-140, -64), X = 140, FL = 108, x0 = X; // окно 40×52 посреди обычной сцены
  S.ambient = ['den', 'nest', 'elite', 'shrine', 'spring', 'altar', 'crypt', 'curse', 'ward', 'plenty', 'horn'].includes(type) ? [0.42, 0.37, 0.35] : [0.8, 0.72, 0.66]; S.vignette = 0;
  for (let y = 64; y < 116; y++) for (let x = X; x < X + 40; x++) { const d = Math.hypot((x - X - 20) / 22, (y - 92) / 32); S.px(x, y, shade(C('#3a2f2a'), Math.max(0.2, 1 - d * 0.7) * (0.8 + fbm(x * 0.3, y * 0.3, 21) * 0.4))); }
  for (let x = X; x < X + 40; x++) { S.px(x, FL, C('#54463c')); for (let y = FL + 1; y < 116; y++) S.px(x, y, shade(C('#241b18'), 1 - (y - FL) / 12)); }
  const T = FOE_TONE[0], red = () => S.light(X + 20, 86, 40, 0.9, [1, 0.35, 0.2], 0.15);
  if (type === 'den') { bonePile(S, X, FL, 40, 9, 0.9); red(); S.light(X + 12, 84, 30, 0.8, [1, 0.8, 0.6]); stalkerPose(S, X + 24, FL, STALKER.crouch, T); eyesInDark(S, X + 8, 74); eyesInDark(S, X + 29, 72); }
  if (type === 'nest') { const w = C('#b9b2a6'); for (let a = 0; a < 12; a++) { const t = a / 12 * 6.28; S.line(X + 20, 78, X + 20 + Math.cos(t) * 24, 78 + Math.sin(t) * 22, w, 0.35); for (let q = 1; q < 5; q++) { const u = t + 0.52, z = q * 5; S.line(X + 20 + Math.cos(t) * z, 78 + Math.sin(t) * z, X + 20 + Math.cos(u) * z, 78 + Math.sin(u) * z, w, 0.3); } } red(); skitterPose(S, X + 31, FL - 13, { ph: 0.6 }, T); skitterPose(S, X + 9, FL - 8, { ph: 0.1 }, T); skitterPose(S, X + 22, FL + 2, { ph: 0.35 }, T); }
  if (type === 'elite') { for (const x of [4, 36]) { S.poly([[X + x - 4, 64], [X + x + 4, 64], [X + x + 4, 82], [X + x, 88], [X + x - 4, 82]], C('#7a1a14')); } S.light(X + 20, 80, 44, 1.1, [1, 0.3, 0.16], 0.2); S.light(X + 20, 84, 30, 0.8, [1, 0.8, 0.6]); hornedPose(S, X + 26, FL + 48, HORNED.idle2, T); }
  if (type === 'hoard') { chestSprite(S, X + 20, FL, 2); spikes(S, X + 2, X + 38, FL + 6); for (let i = 0; i < 40; i++) { const x = X + 2 + hash(i, 3, 1) * 36, y = FL + hash(i, 3, 2) * 5; S.px(x, y, C('#d9b04a')); if (i % 3 === 0) S.ex(x, y, [255, 210, 90], 0.7); } S.line(X + 20, 64, X + 20, 72, C('#7a7478')); S.poly([[X + 9, 72], [X + 31, 72], [X + 27, 79], [X + 20, 82], [X + 13, 79]], C('#8a858c')); S.line(X + 12, 78, X + 20, 82, C('#f4e7cf')); S.line(X + 20, 82, X + 28, 78, C('#f4e7cf')); S.light(X + 20, 94, 34, 0.9, [1, 0.78, 0.4], 0.2); }
  if (type === 'shrine') { S.rect(X + 10, 102, 20, 6, C('#6a6056')); candles(S, X + 10, 102, 7, 12, 0.5); skull(S, X + 20, 95, BONE); for (let a = 0; a < 6.28; a += 0.1) S.ex(X + 20 + Math.cos(a) * 9, 91 + Math.sin(a) * 9, [255, 200, 110], 0.7); S.light(X + 20, 94, 34, 0.9, [1, 0.7, 0.4]); }
  if (type === 'rubble') { for (let i = 0; i < 46; i++) { const x = X + hash(i, 5, 1) * 40, y = FL + 3 - hash(i, 5, 2) * 34 * (1 - Math.abs(x - X - 20) / 34), r = 3 + hash(i, 5, 3) * 5, c = shade(C('#8a7868'), 0.6 + hash(i, 5, 4) * 0.5); S.ell(x, y, r, r * 0.8, shade(c, 0.45)); S.ell(x - 0.6, y - 0.9, r * 0.8, r * 0.6, c); } S.tline(X + 4, 104, X + 33, 78, 2.6, WOOD); S.tline(X + 8, 78, X + 36, 104, 2.6, shade(WOOD, 0.8)); S.light(X + 20, 84, 34, 0.5, [1, 0.8, 0.6]); }
  if (type === 'pick') { S.tline(X + 9, 106, X + 29, 76, 2.6, WOOD); S.tline(X + 10, 78, X + 22, 74, 3, C('#8f929c')); S.tline(X + 22, 74, X + 36, 86, 3, C('#8f929c')); S.line(X + 8, 80, X + 22, 72, C('#e8e6e0')); S.line(X + 22, 72, X + 37, 87, C('#e8e6e0')); for (let i = 0; i < 12; i++) S.ell(X + 4 + hash(i, 6, 1) * 32, FL + hash(i, 6, 2) * 4, 2.5, 2, C('#7a6a5c')); for (let i = 0; i < 9; i++) S.ex(X + 30 + hash(i, 7, 1) * 9, 84 + hash(i, 7, 2) * 12, [255, 200, 110], 0.9); S.light(X + 24, 84, 32, 0.7, [1, 0.75, 0.45]); }
  if (type === 'anvil') { anvil(S, x0 + 22, FL); S.line(x0 + 6, FL, x0 + 12, FL - 14, WOOD); S.rect(x0 + 10, FL - 17, 5, 4, C('#6a696e')); const r = rng(5); for (let k = 0; k < 14; k++) S.ex(x0 + 12 + r() * 20, FL - 30 + r() * 14, [255, 170 + r() * 60, 70], 0.9); S.light(X + 22, 94, 34, 0.7, [1, 0.6, 0.3]); }
  if (type === 'ore') { oreSprite(S, x0 + 20, FL, true); oreSprite(S, x0 + 9, FL, false); oreSprite(S, x0 + 31, FL, false); S.light(x0 + 20, FL - 14, 30, 0.6, [1, 0.45, 0.2]); }
  if (type === 'vault') { vaultSprite(S, x0 + 20, FL, true); vaultSprite(S, x0 + 8, FL, false); S.rect(x0 + 26, FL - 10, 10, 10, C('#33261c')); S.rect(x0 + 26, FL - 10, 10, 1, C('#6a6a70')); S.light(x0 + 20, FL - 18, 30, 0.7, [1, 0.7, 0.4]); }
  if (type === 'trap') {
    const st = C('#8f8f9a'), hi = C('#f0ece0');
    for (let i = 0; i < 8; i++) { const x = X + 3 + i * 5, h = 14 + hash(i, 4, 1) * 14; S.poly([[x - 2, FL + 4], [x + 2, FL + 4], [x + 0.5, FL - h]], st); S.line(x - 1, FL + 2, x, FL - h, hi); }
    for (let i = 0; i < 26; i++) S.px(X + hash(i, 5, 1) * 40, FL + 3 - hash(i, 5, 2) * 22, BLOOD2);
    S.line(X + 22, 64, X + 15, 74, C('#6a6468')); S.poly([[X + 3, 72], [X + 26, 77], [X + 20, 84], [X + 12, 85], [X + 5, 79]], C('#77727a')); S.line(X + 5, 79, X + 12, 85, hi); S.line(X + 12, 85, X + 20, 84, hi); S.light(X + 20, 88, 36, 0.7, [0.9, 0.85, 1], 0.1);
  }
  if (type === 'spring') {
    S.ell(X + 20, FL - 1, 17, 6, C('#5a5654')); S.ell(X + 20, FL - 3, 14, 4, C('#123c40')); for (let i = -12; i <= 12; i += 2) S.ex(X + 20 + i, FL - 3 + (i & 2 ? 1 : 0), [110, 230, 215], 0.85);
    for (let i = 0; i < 5; i++) { const x = X + 6 + i * 7, y = 95 - hash(i, 8, 1) * 20; S.ell(x, y, 2.4, 3.2, C('#bff5ea')); S.ex(x, y - 1, [200, 255, 245], 0.8); for (let j = 1; j < 9; j++) S.ex(x + Math.sin(j) * 1.2, y + 2 + j, [90, 210, 195], 0.85 - j * 0.09); }
    S.light(X + 20, FL - 12, 40, 1.1, [0.4, 1, 0.9], 0.25);
  }
  if (type === 'crypt') {
    const hole = C('#0c0a0d');
    for (const [x, d] of [[10, 0], [30, 3]]) {
      const q = X + x; S.poly([[q - 9, FL + 2], [q - 9, 78], [q - 5, 70], [q + 5, 70], [q + 9, 78], [q + 9, FL + 2]], C('#6a625c')); S.poly([[q - 7, FL], [q - 7, 79], [q - 4, 73], [q + 4, 73], [q + 7, 79], [q + 7, FL]], C('#0e0b0c'));
      S.line(q, 88, q, 105, BONE2); for (let k = 0; k < 4; k++) S.line(q - 4, 91 + d + k * 3, q + 4, 91 + d + k * 3, k % 2 ? BONE2 : BONE);
      S.circ(q, 82 + d, 4, BONE); S.rect(q - 2, 85 + d, 5, 3, BONE2); for (const e of [-2, 1]) { S.rect(q + e, 81 + d, 2, 2, hole); S.ex(q + e + (e < 0 ? 1 : 0), 82 + d, [150, 200, 255]); }
    }
    S.light(X + 20, 86, 40, 1.1, [0.62, 0.72, 1], 0.15);
  }
  if (type === 'altar') {
    S.rect(X + 4, 98, 32, 4, C('#8a7a74')); S.rect(X + 8, 102, 24, 8, C('#4a3e3c')); for (let i = 0; i < 9; i++) S.line(X + 6 + i * 3.4, 99, X + 6 + i * 3.4, 100 + hash(i, 2, 2) * 8, BLOOD2);
    S.line(X + 20, 76, X + 20, 97, C('#e8e4dc')); S.line(X + 21, 78, X + 21, 96, C('#8f8c88')); S.rect(X + 15, 79, 11, 2, C('#b39a50')); S.rect(X + 19, 71, 3, 8, C('#5a2a20')); S.ex(X + 20, 71, [255, 60, 50]);
    for (const x of [8, 32]) { S.rect(X + x - 1, 90, 3, 8, C('#8a2a22')); S.ex(X + x, 88, [255, 220, 140]); S.ex(X + x, 87, [255, 120, 60]); } S.light(X + 20, 92, 42, 1.2, [1, 0.2, 0.15], 0.25);
  }
  if (type === 'burrow') {
    const rim = C('#7a6452'), hole = C('#0a0707'), to = [[4, 114], [20, 116], [36, 114]];
    for (const [x, y] of to) S.tline(X + 20, 82, X + x, y, 8, rim); S.ell(X + 20, 78, 16, 10, rim); S.ell(X + 20, 78, 14, 8, hole); for (const [x, y] of to) S.tline(X + 20, 82, X + x, y, 5.4, hole);
    for (const [x, y] of to) for (let i = 2; i < 8; i++) S.rect(X + 20 + (x - 20) * i / 8 - 2, 82 + (y - 82) * i / 8, 4, 1, C('#a07c54')); emberOnGround(S, X + 20, 80, 0.9, 40); S.light(X + 20, 96, 36, 0.5, [1, 0.7, 0.4]);
  }
  if (type === 'shaft') {
    S.rect(X + 10, 64, 20, 52, C('#7a6452')); S.rect(X + 12, 64, 16, 52, C('#0a0707')); for (let y = 64; y < 92; y++) S.rect(X + 19 + (y & 1), y, 2, 1, C('#c9ad6a'));
    S.rect(X + 13, 92, 14, 11, C('#5a4632')); S.rect(X + 13, 92, 14, 1, C('#b08c5c')); for (const y of [96, 100]) S.rect(X + 13, y, 14, 1, C('#3b2c20')); S.ex(X + 20, 90, [255, 220, 140]); S.ex(X + 20, 91, [255, 150, 60]);
    for (const y of [72, 88, 104]) for (const x of [4, 36]) { S.rect(X + x - 5, y, 10, 5, C('#120d0c')); S.ex(X + x, y + 3, [255, 160, 70], 0.8); } S.light(X + 20, 92, 38, 1, [1, 0.75, 0.45], 0.15);
  }
  if (MARK_TONE[type]) { // знак выжжен на каменной плите
    const tone = MARK_TONE[type], stone = C('#6e6662'), edge = C('#a39a92');
    S.poly([[X + 5, 112], [X + 4, 78], [X + 12, 69], [X + 28, 69], [X + 36, 78], [X + 35, 112]], stone, 1, false, (x, y) => shade(stone, 0.6 + fbm(x * 0.2, y * 0.2, 9) * 0.6)); S.line(X + 4, 78, X + 12, 69, edge); S.line(X + 12, 69, X + 28, 69, edge);
    GLYPH[type].forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '#') return; S.rect(X + 10 + i * 4, 79 + j * 4, 4, 4, shade(tone, 0.3)); for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (hash(i * 4 + a, j * 4 + b, 7) > 0.22) S.ex(X + 10 + i * 4 + a, 79 + j * 4 + b, tone, 0.85); }));
    for (let i = 0; i < 12; i++) S.ex(X + 4 + hash(i, 9, 1) * 32, 72 + hash(i, 9, 2) * 34, tone, 0.5); S.light(X + 20, 90, 38, 1, tone.map(v => v / 255), 0.25);
  }
  if (type === 'hide') { hideSprite(S, X + 20, FL, 2.4); S.light(X + 20, 92, 34, 0.5, [1, 0.75, 0.5]); }
  if (type === 'herbs') { S.ell(X + 20, FL + 1, 14, 4, C('#5a4632')); herbSprite(S, X + 20, FL, 2); S.light(X + 20, 90, 34, 0.6, [0.7, 1, 0.5], 0.1); }
  return S;
}
