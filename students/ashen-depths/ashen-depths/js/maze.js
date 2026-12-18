// ===== Карта лабиринта: где стоят пещеры, как идут ходы и как выглядит разрез яруса =====
const ROCK_BY_TIER = [C('#3b312c'), C('#2f3236'), C('#3d2a28')];
const RIM_BY_TIER = [C('#5a483c'), C('#48545e'), C('#64403a')];
const GROUND = 17, HALL = 158; // уровень земли и потолок зала с кузницей

// ---------- где стоит каждая пещера ----------
// Пещеры одного уровня стоят на разной высоте: боковой ход всегда ведёт под уклон
const MAP = { M: null, hw: 20, up: 10, fl: 7, pitch: 67, X: [], Y: [] };
function layMaze(M) {
  const { L, C: n } = M, p = 202 / n, big = L <= 5;
  Object.assign(MAP, { M, pitch: p, hw: n <= 3 ? 20 : n === 4 ? 19 : n === 5 ? 16 : 13, up: big ? 10 : 9, fl: big ? 7 : 6, X: [], Y: [] });
  for (let l = 0; l < L; l++) {
    const low = new Array(n).fill(0), step = n > 4 ? 2 : 3;
    for (let k = 0; k < n; k++) for (let c = 0; c < n; c++) for (const [a, b] of M.links[l][c]) if (a === l) low[b] = Math.max(low[b], low[c] + step);
    const top = Math.max(...low), mid = Math.round(top / 2), y = (big ? 40 : 37) + l * ((big ? 106 : 110) / (L - 1)), wild = n > 3;
    MAP.X.push(low.map((_, c) => Math.round(6 + p * (c + 0.5) + (wild ? (hash(l, c, 71) - 0.5) * (n > 5 ? 2 : 4) : 0))));
    MAP.Y.push(low.map((v, c) => Math.round(y + Math.max(-4, Math.min(4, v - mid)) + (wild && !top ? (hash(l, c, 72) - 0.5) * 3 : 0))));
  }
}
const cavePos = (l, c) => [MAP.X[l][c], MAP.Y[l][c]];
// ход между двумя точками графа ломаной линией; 'S' — вход, 'G' или [L, 0] — ворота, иначе [l, c]
function segment(a, b) {
  const { hw, up, fl, pitch, M } = MAP, L = M.L;
  if (a === 'S') { const [x, y] = cavePos(b[0], b[1]); return [[107, GROUND + 2], [107, GROUND + 7], [x, GROUND + 7], [x, y - up]]; }
  const [x0, y0] = cavePos(a[0], a[1]), side = x0 + hw + Math.round((pitch - 2 * hw) / 2);
  if (b === 'G' || b[0] >= L) return a[0] === L - 1 ? [[x0, y0 + fl], [x0, HALL + 2]] : [[x0 + hw, y0 + 3], [side, y0 + 5], [side, HALL + 2]];
  const [x1, y1] = cavePos(b[0], b[1]), s = Math.sign(x1 - x0);
  if (b[0] === a[0]) return [[x0 + s * hw, y0 + 2], [x1 - s * hw, y1 + 2]];
  if (b[0] === a[0] + 2) return M.cells[a[0] + 1][a[1]].type === 'rock' ? [[x0, y0 + fl], [x1, y1 - up]] : [[x0 + hw, y0 + 3], [side, y0 + 5], [side, y1 - 3], [x1 + hw, y1 - 1]];
  if (b[1] === a[1]) return [[x0, y0 + fl], [x1, y1 - up]];
  return [[x0 + s * (hw - 1), y0 + fl - 2], [x1 - s * (hw - 1), y1 - 2]];
}
const kindOfLink = (a, b) => (a === 'S' ? 'hall' : b === 'G' || b[0] >= MAP.M.L ? (a[0] === MAP.M.L - 1 ? 'drop' : 'shaft') : b[0] === a[0] ? 'side' : b[0] === a[0] + 2 ? 'shaft' : b[1] === a[1] ? 'drop' : 'stairs');
function allEdges(M) { // проходы мимо заваленных пещер
  const E = [], ok = (l, c) => l >= M.L || !RULES.solid(M.cells[l][c]);
  for (const c of M.starts) if (ok(0, c)) E.push(['S', [0, c]]);
  for (let l = 0; l < M.L; l++) for (let c = 0; c < M.C; c++) if (ok(l, c)) for (const b of M.links[l][c]) if (ok(b[0], b[1])) E.push([[l, c], b]);
  return E;
}
function roomShape(cx, cy) {
  const { hw, up, fl } = MAP, pts = [[cx - hw, cy + fl], [cx - hw, cy - 3]];
  for (let a = Math.PI; a <= Math.PI * 2; a += 0.2) pts.push([cx + Math.cos(a) * hw, cy - 3 + Math.sin(a) * (up - 3)]);
  pts.push([cx + hw, cy - 3], [cx + hw, cy + fl]);
  return pts;
}

// ---------- ходы ----------
function tunnels(S, M, rim) {
  const E = allEdges(M), live = (l, c) => !RULES.solid(M.cells[l][c]);
  // крест-накрест: один ход идёт мостом над другим
  const over = ([a, b]) => a !== 'S' && b[0] < M.L && b[0] === a[0] + 1 && b[1] > a[1] && RULES.hasLink(M, [a[0], b[1]], [b[0], a[1]]) && live(a[0], b[1]) && live(b[0], a[1]);
  const each = (e, fn) => { const p = segment(...e); for (let i = 0; i + 1 < p.length; i++) fn(p[i], p[i + 1]); };
  const carve = list => { for (const e of list) each(e, (p, q) => S.tline(...p, ...q, 5, rim)); for (const e of list) each(e, (p, q) => S.tline(...p, ...q, 3.2, TUN)); };
  carve(E.filter(e => kindOfLink(...e) === 'shaft')); carve(E.filter(e => kindOfLink(...e) !== 'shaft' && !over(e)));
  for (const e of E.filter(over)) carve([e]);
  for (const e of E) {
    const k = kindOfLink(...e);
    if (k === 'stairs') each(e, ([x0, y0], [x1, y1]) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2.6); for (let i = 1; i < n; i++) { const t = i / n; S.rect(x0 + (x1 - x0) * t - 1, y0 + (y1 - y0) * t + 1, 2, 1, WOOD); } });
    if (k === 'drop' || k === 'shaft') each(e, ([x0, y0], [x1, y1]) => {
      if (Math.abs(x1 - x0) > 2) return;
      for (let y = Math.ceil(Math.min(y0, y1)); y < Math.max(y0, y1); y++) if (k === 'shaft') S.px(x0 + (y & 1), y, C('#b39a62')); else { S.px(x0 - 1, y, WOOD); S.px(x0 + 1, y, WOOD); if (y % 3 === 0) S.px(x0, y, shade(WOOD, 1.25)); } // шахта — цепь, обычный спуск — лестница
    });
    if (k === 'side') each(e, ([x0, y0], [x1, y1]) => { const s = Math.sign(x1 - x0), x = Math.round((x0 + x1) / 2) + (s > 0 ? 1 : -1), y = Math.round((y0 + y1) / 2); for (const [a, b] of [[0, 0], [-1, -1], [-1, 1]]) S.ex(x + a * s, y + b, [235, 170, 80], 0.95); }); // стрелка: вбок можно только под уклон
  }
}

// ---------- скала между пещерами: у каждого яруса свои находки ----------
function crystals(S, x, y, tier, seed, n = 5) {
  const tone = [[255, 150, 70], [110, 210, 255], [200, 235, 90]][tier];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.42, h = 5 + hash(i, seed, 2) * 6, sx = x + (i - n / 2) * 1.4, ex = x + Math.cos(a) * h, ey = y + Math.sin(a) * h;
    S.tline(sx, y, ex, ey, 2, shade(tone, 0.32)); S.line(sx, y, ex, ey, tone, 0.5, true); S.ex(ex, ey, tone, 0.9);
  }
  S.light(x, y - 4, 24, 0.5, tone.map(v => v / 255), 0.08);
}
function rockDecor(S, x, y, tier, seed) {
  const k = Math.floor(hash(seed, 3, 8) * 3), old = shade(BONE2, 0.75), hole = C('#0c0808');
  if (k === 0) { // череп великана
    S.ell(x, y - 1, 7, 6, old); S.rect(x - 4, y + 3, 8, 4, old); for (const d of [-3, 3]) S.ell(x + d, y - 1, 2, 2, hole); S.rect(x - 1, y + 2, 2, 2, hole); for (let i = -3; i <= 3; i += 2) S.line(x + i, y + 5, x + i, y + 7, hole);
  } else if (k === 1) { // хребет
    S.line(x - 9, y, x + 9, y - 1, old); for (let i = -8; i <= 8; i += 3) { S.line(x + i, y, x + i + 1, y + 5, old); S.line(x + i + 1, y + 5, x + i + 3, y + 6, shade(old, 0.8)); } S.ell(x - 11, y, 3, 2.4, old);
  } else crystals(S, x, y + 5, tier, seed);
}

// ---------- одна пещера ----------
function cave(S, M, l, c, tier, relic) {
  const cell = M.cells[l][c], [cx, cy] = cavePos(l, c), { hw, fl } = MAP, seed = l * 7 + c * 13 + 4, F = cy + fl, gold = relic && relic[0] === l && relic[1] === c, rim = RIM_BY_TIER[tier];
  if (cell.type === 'rock') { if (l === 0 || !RULES.hasLink(M, [l - 1, c], [l + 1, c])) rockDecor(S, cx, cy - 1, tier, seed + tier * 31); return; }
  if (cell.type === 'rubble') { rubbleCave(S, cx, cy, seed); return; }
  const bare = cell.type === 'empty' && !gold && !cell.tool, wall = mix(C('#5a4a42'), shade(ROCK_BY_TIER[tier], 1.6), 0.5);
  S.poly(roomShape(cx, cy).map(([x, y]) => [x + (x < cx ? -1 : 1), y + (y < cy ? -1 : 1)]), shade(rim, bare ? 0.85 : 1.2));
  S.poly(roomShape(cx, cy), wall, 1, false, (x, y) => shade(wall, (bare ? 0.28 : 0.55) + fbm(x * 0.3, y * 0.3, 5) * 0.3 - (F - y) * 0.01));
  for (let x = cx - hw + 1; x < cx + hw; x++) { S.px(x, F, shade(rim, 0.9)); S.px(x, F + 1, shade(rim, 0.45)); }
  if (bare) { // пустая: кости, сталагмиты или лужа
    const k = Math.floor(hash(seed, 1, 6) * 3);
    if (k === 0) { bone(S, cx - 6, F - 1, 5, 0.1, shade(BONE2, 0.8)); skull(S, cx + 6, F, shade(BONE2, 0.75)); }
    if (k === 1) for (const x of [-8, -5, 7]) S.poly([[cx + x - 2, F], [cx + x + 2, F], [cx + x, F - 3 - hash(x, seed) * 4]], shade(rim, 0.7));
    if (k === 2) { S.ell(cx, F, 7, 1.4, C('#1d2a30')); S.ex(cx - 2, F, [60, 90, 100], 0.7); }
    return;
  }
  if (cell.type === 'empty') {
    const t = cell.tool;
    if (t === 'anvil') { miniAnvil(S, cx, F); S.light(cx, cy, 30, 0.5, [1, 0.5, 0.22]); }
    if (t === 'ore') oreSprite(S, cx, F, true);
    if (t === 'vault') { vaultSprite(S, cx, F, true); S.light(cx, cy, 26, 0.45, [1, 0.7, 0.4]); }
    if (t === 'hide') { hideSprite(S, cx, F); S.light(cx, cy, 26, 0.5, [1, 0.7, 0.45]); }
    if (t === 'herbs') { herbSprite(S, cx, F); S.light(cx, cy, 26, 0.6, [0.6, 1, 0.5]); }
  } else {
    roomContents(S, cx + (gold && hw < 19 ? 5 : 0), cy, cell, seed);
    if (cell.tool) badge(S, cx + hw - 4, cy - 4, cell.tool);
    if (cell.mark) badge(S, cx - hw + 4, cy - 4, cell.mark);
  }
  if (gold) relicSprite(S, cell.type === 'empty' && !cell.tool ? cx : cx - hw + 9, F);
}
// факелы висят у стен жилых пещер; сам огонь рисует игра, кадр за кадром
function torchAt(M, l, c) {
  const t = M.cells[l][c]; if (RULES.solid(t) || t.type === 'spring' || (t.mark && t.type !== 'empty') || hash(l, c, 19) < 0.45) return null;
  const [x, y] = cavePos(l, c); return [x - MAP.hw + 3, y - 4];
}

// ---------- вся сцена ----------
function sceneCatacombs(M, tierIdx, door, relic) {
  layMaze(M);
  const S = new Scene(VIEW.x, VIEW.y), T = [[1, 0.6, 0.35], [0.5, 0.75, 1], [1, 0.42, 0.3]][tierIdx], rim = RIM_BY_TIER[tierIdx];
  S.ambient = [[0.62, 0.54, 0.52], [0.44, 0.5, 0.62], [0.56, 0.4, 0.4]][tierIdx]; // с каждым ярусом темнее
  S.vignette = 0.42;
  for (let y = S.y0; y < 26; y++) for (let x = S.x0; x < S.x1; x++) S.px(x, y, mix(C('#1a1426'), C('#4a2426'), Math.max(0, y) / 26));
  S.circ(292, 10, 6, C('#8a2a20')); S.circ(291, 9, 4.5, C('#a8382a'));
  for (let a = 0; a < Math.PI * 2; a += 0.1) S.ex(292 + Math.cos(a) * 8, 10 + Math.sin(a) * 8, [160, 40, 30], 0.25);
  const ground = x => GROUND + (Math.abs(x - 107) < 12 ? 2 : Math.round(fbm(x * 0.05, 1, 3) * 3));
  const strata = rockTex(ROCK_BY_TIER[tierIdx], 41 + tierIdx, 0.07);
  for (let x = S.x0; x < S.x1; x++) for (let y = ground(x); y < S.y1; y++) { // слои породы
    let c = shade(strata(x, y), fbm(x * 0.01, y * 0.18, 47) > 0.62 ? 0.8 : 1); if (Math.sin(y * 0.5 + fbm(x * 0.03, y * 0.03, 12) * 9) > 0.93) c = shade(c, 1.28);
    S.px(x, y, shade(c, 1 - (y - 22) / 420));
  }
  for (let x = S.x0; x < S.x1; x++) { const g = ground(x); S.px(x, g, C('#4c3a30')); S.px(x, g + 1, C('#231b18')); if (hash(x, 4, 4) > 0.8) S.px(x, g - 1, C('#2c2420')); }
  const R = rng(7 + tierIdx);
  for (let k = 0; k < 18; k++) { // корни
    let x = S.x0 + R() * S.w, y = GROUND + 2, a = Math.PI / 2 + (R() - 0.5) * 0.8;
    for (let i = 0, n = 9 + R() * 14; i < n; i++) { const nx = x + Math.cos(a) * 1.3, ny = y + Math.sin(a) * 1.3; S.line(x, y, nx, ny, C('#1a1210')); x = nx; y = ny; a += (R() - 0.5) * 0.5; }
  }
  const B = rng(11 + tierIdx);
  for (let k = 0; k < 46 * S.w / W; k++) {
    const x = S.x0 + 6 + B() * (S.w - 12), y = 26 + B() * (S.y1 - 31), q = B();
    if (q < 0.25) skull(S, x, y, shade(BONE2, 0.55)); else if (q < 0.8) bone(S, x, y, 3 + B() * 4, B() * 3, shade(BONE2, 0.5)); else if (x > 216 || x < 0) crystals(S, x, y, tierIdx, k, 4);
  }
  const cath = C('#0a080c'), U = GROUND - 22;
  S.poly([[60, 23], [60, 12], [66, 6], [72, 12], [72, 17], [84, 17], [84, 8], [90, 1], [96, 8], [96, 14], [118, 14], [118, 8], [124, 0], [130, 8], [130, 17], [142, 17], [142, 11], [146, 7], [150, 11], [150, 23]].map(([x, y]) => [x, y + U]), cath);
  for (const [wx, wy] of [[90, 10], [124, 9]]) { S.ex(wx, wy + U, [190, 70, 40], 0.5); S.ex(wx, wy + U + 1, [150, 50, 30], 0.4); }
  S.rect(154, 15 + U, 3, 8, cath); S.rect(162, 18 + U, 2, 5, cath); S.rect(50, 17 + U, 3, 6, cath);
  // зал внизу: кузница, а когда босс в ярости — его дверь
  const hall = k => [[8 + k, S.y1], [12 + k, HALL + 4], [26 + k, HALL + k], [188 - k, HALL + k], [202 - k, HALL + 4], [206 - k, S.y1]], floor = door ? C('#190b0a') : C('#1d1511');
  S.poly(hall(0), shade(rim, 0.8)); S.poly(hall(1), floor, 1, false, (x, y) => shade(floor, 0.7 + fbm(x * 0.2, y * 0.3, 6) * 0.7));
  tunnels(S, M, rim);
  for (const x of [48, 166]) { S.rect(x - 1, HALL + 12, 3, S.y1 - HALL - 12, shade(rim, 0.6)); S.rect(x - 3, HALL + 10, 7, 3, shade(rim, 0.9)); flame(S, x, HALL + 10, 3, 6, x, 0.5, 40); } // жаровни
  if (door) bossDoor(S); else forgeArch(S);
  for (const x of [99, 115]) S.line(x, GROUND + 1, x, GROUND - 7, WOOD); S.line(97, GROUND - 7, 117, GROUND - 7, WOOD); S.line(98, GROUND - 8, 116, GROUND - 8, shade(WOOD, 0.7)); // ворот над входом
  emberOnGround(S, 107, GROUND + 3, 0.9, 40);
  for (let l = 0; l < M.L; l++) for (let c = 0; c < M.C; c++) cave(S, M, l, c, tierIdx, relic);
  for (let l = 0; l < M.L; l++) for (let c = 0; c < M.C; c++) { const q = torchAt(M, l, c); if (q) { S.rect(q[0], q[1], 1, 3, WOOD); S.light(q[0], q[1] - 1, 22, 0.6, T, 0.1); } }
  S.light(107, 20, 80, 0.3, [0.8, 0.5, 0.5]);
  return S;
}
