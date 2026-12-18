// ===== Экран: подгоняет сцену под любое окно =====
// Интерфейс живёт в блоке 1280x720 по центру, а пиксель-арт (320x180) дорисовывается вокруг него до краёв окна.
// Картинка сначала увеличивается в целое число раз без сглаживания, а потом плавно до нужного размера:
// так пиксели одинаковые и на дробном масштабе нет полос.
const Screen = (() => {
  const stage = document.querySelector('#stage'), bgC = document.querySelector('#bg'), fxC = document.querySelector('#fx');
  const low = document.createElement('canvas'), fx = low.getContext('2d'); // сюда рисуется кадр в исходном разрешении
  const bgG = bgC.getContext('2d'), fxG = fxC.getContext('2d');
  let s = 1, left = 0, top = 0, k = 1, bg = null, onChange = null, timer = 0;

  function place() {
    const vw = innerWidth, vh = innerHeight;
    s = Math.min(vw / 1280, vh / 720);
    left = Math.round((vw - 1280 * s) / 2); top = Math.round((vh - 720 * s) / 2);
    stage.style.transform = `translate(${left}px, ${top}px) scale(${s})`;
    stage.style.setProperty('--ox', left / s + 'px'); stage.style.setProperty('--oy', top / s + 'px');
    // +2 пикселя запаса: тряска экрана не открывает край
    const x = Math.min(180, Math.ceil(left / s / 4)) + 2, y = Math.min(110, Math.ceil(top / s / 4)) + 2;
    const changed = x !== VIEW.x || y !== VIEW.y;
    VIEW.x = x; VIEW.y = y;
    const real = 4 * s * (window.devicePixelRatio || 1), whole = Math.abs(real - Math.round(real)) < 0.02;
    k = whole ? 1 : Math.min(8, Math.ceil(real));
    if (low.width !== VIEW.w || low.height !== VIEW.h) { low.width = VIEW.w; low.height = VIEW.h; }
    for (const c of [bgC, fxC]) {
      c.width = VIEW.w * k; c.height = VIEW.h * k;
      c.style.cssText = `left:${-4 * x}px;top:${-4 * y}px;width:${4 * VIEW.w}px;height:${4 * VIEW.h}px;image-rendering:${k === 1 ? 'pixelated' : 'auto'}`;
    }
    if (!changed) drawBg();
    return changed;
  }
  function drawBg() { if (!bg) return; bgG.imageSmoothingEnabled = false; bgG.drawImage(bg, 0, 0, bgC.width, bgC.height); }
  addEventListener('resize', () => {
    const changed = place();
    if (changed) { clearTimeout(timer); timer = setTimeout(() => onChange && onChange(), 120); } // сцену перерисовываем, когда окно перестали тянуть
  });
  place();
  return {
    fx, fxC, get scale() { return s; }, set onChange(f) { onChange = f; },
    setBg(canvas) { bg = canvas; drawBg(); },
    begin() { fx.setTransform(1, 0, 0, 1, 0, 0); fx.globalAlpha = 1; fx.clearRect(0, 0, VIEW.w, VIEW.h); fx.setTransform(1, 0, 0, 1, VIEW.x, VIEW.y); fx.imageSmoothingEnabled = false; },
    end() { fxG.clearRect(0, 0, fxC.width, fxC.height); fxG.imageSmoothingEnabled = false; fxG.drawImage(low, 0, 0, fxC.width, fxC.height); },
    toStage(cx, cy) { return [(cx - left) / s, (cy - top) / s]; }, // окно -> координаты интерфейса 1280x720
    paint(S) { const c = document.createElement('canvas'); c.width = S.w; c.height = S.h; render(S, c); return c; },
  };
})();
