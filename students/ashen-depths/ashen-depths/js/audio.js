// ===== Звук: всё синтезируется на месте через Web Audio, файлов нет =====
const Sound = (() => {
  let ac = null, master = null, noiseBuf = null, drone = null, muted = false, oscs = [], filt = null, mood = 0;
  try { muted = localStorage.getItem('ashen-muted') === '1'; } catch (e) { /* хранилище недоступно */ }
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.gain.value = muted ? 0 : 0.5;
    const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    startDrone();
  }
  function env(g, t, a, v, d) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function tone(f0, f1, dur, vol, type = 'sine', delay = 0, attack = 0.004) {
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    env(g, t, attack, vol, dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + attack + 0.05);
  }
  function noise(dur, vol, f0, f1, q = 1, type = 'bandpass', delay = 0, attack = 0.003) {
    const t = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    env(g, t, attack, vol, dur); s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + dur + attack + 0.05);
  }
  function startDrone() {
    const g = ac.createGain(); g.gain.value = 0.05; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220;
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 90; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    for (const [f, v] of [[55, 1], [55.4, 0.8], [82.4, 0.5], [110.3, 0.25]]) { const o = ac.createOscillator(), og = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f; og.gain.value = v; o.connect(og); og.connect(lp); o.start(); oscs.push(o); }
    lp.connect(g); g.connect(master); drone = g; filt = lp; tune(mood);
  }
  // у каждого яруса свой гул: катакомбы тянут квинту, оссуарий — холодную кварту, собор — тритон, интервал дьявола
  const MOODS = [[55, 55.4, 82.4, 110.3, 220], [49, 49.6, 65.4, 98.2, 170], [41.2, 41.9, 58.3, 82.6, 140]];
  function tune(k) { mood = k; if (!ac) return; const m = MOODS[k] || MOODS[0], t = ac.currentTime; oscs.forEach((o, i) => o.frequency.setTargetAtTime(m[i], t, 1.5)); filt.frequency.setTargetAtTime(m[4], t, 1.5); }
  const FX = {
    heart: () => { tone(62, 40, 0.16, 0.35, 'sine'); tone(58, 38, 0.2, 0.28, 'sine', 0.24); },
    whisper: () => { for (let i = 0; i < 3; i++) noise(0.5 + Math.random() * 0.4, 0.05, 900 + Math.random() * 1600, 500 + Math.random() * 900, 7, 'bandpass', i * 0.32, 0.12); },
    drip: () => tone(1200 + Math.random() * 500, 420, 0.12, 0.05, 'sine'),
    quake: () => { tone(48, 26, 1.1, 0.7, 'sine', 0, 0.08); noise(1.1, 0.45, 380, 60, 0.6, 'lowpass', 0, 0.06); for (let i = 0; i < 5; i++) noise(0.06, 0.12, 900 + i * 200, 400, 1.2, 'bandpass', 0.2 + i * 0.13); },
    click: () => tone(420, 300, 0.05, 0.12, 'triangle'),
    tick: () => { tone(1150, 720, 0.035, 0.1, 'square'); noise(0.025, 0.12, 3200, 1600, 1.4); },
    place: () => { tone(150, 62, 0.2, 0.34); noise(0.16, 0.2, 520, 140, 0.7, 'lowpass'); tone(640, 720, 0.22, 0.045, 'sine', 0.1, 0.03); },
    tap: () => { for (const [f, v] of [[1040, 0.07], [1760, 0.05], [2790, 0.03]]) tone(f, f * 0.995, 0.35, v, 'sine'); },
    titan: () => { tone(62, 31, 2.2, 0.5, 'sawtooth', 0, 0.25); tone(67, 33, 2.1, 0.35, 'sawtooth', 0.05, 0.3); tone(41, 24, 2.6, 0.8, 'sine', 0, 0.2); noise(2, 0.4, 420, 90, 1.1, 'bandpass', 0.05, 0.3); },
    thunder: () => { noise(0.25, 0.14, 1800, 300, 0.5, 'lowpass', 0.25); noise(2.8, 0.3, 190, 45, 0.5, 'lowpass', 0.35, 0.12); },
    card: () => { noise(0.12, 0.25, 900, 300, 0.8); tone(130, 80, 0.12, 0.25); },
    hover: () => tone(520, 560, 0.035, 0.035, 'triangle'),
    deal: () => { noise(0.09, 0.2, 2600, 900, 0.9); tone(210, 130, 0.07, 0.1, 'triangle'); },
    build: () => { tone(95, 34, 0.32, 0.7); noise(0.3, 0.45, 900, 120, 0.6, 'lowpass'); for (let i = 0; i < 4; i++) noise(0.05, 0.14, 700 + i * 250, 300, 1.4, 'bandpass', 0.1 + i * 0.06); },
    chest: () => { tone(90, 190, 0.35, 0.12, 'sawtooth', 0, 0.05); tone(140, 260, 0.3, 0.07, 'sawtooth', 0.08, 0.05); noise(0.12, 0.3, 500, 200, 0.8, 'lowpass', 0.28); },
    mark: () => { tone(660, 640, 0.12, 0.1, 'triangle'); },
    raven: () => { tone(500, 280, 0.18, 0.14, 'sawtooth'); tone(470, 250, 0.2, 0.14, 'sawtooth', 0.22); },
    step: () => noise(0.05, 0.06, 500, 200, 1.2),
    swing: () => noise(0.16, 0.22, 700, 2600, 1.6, 'bandpass', 0, 0.05),
    bigswing: () => noise(0.32, 0.38, 250, 1500, 1.2, 'bandpass', 0, 0.12),
    hit: () => { noise(0.12, 0.55, 2400, 500, 0.7); tone(190, 70, 0.14, 0.5, 'triangle'); },
    heavy: () => { noise(0.35, 0.7, 1600, 120, 0.5, 'lowpass'); tone(120, 34, 0.45, 0.9); tone(900, 300, 0.12, 0.12, 'square'); },
    hurt: () => { noise(0.16, 0.45, 900, 200, 0.8); tone(110, 50, 0.2, 0.5, 'triangle'); },
    block: () => { for (const f of [1240, 1870, 2630]) tone(f, f * 0.97, 0.28, 0.12, 'triangle'); noise(0.06, 0.3, 4000, 2000, 1); },
    slam: () => { tone(80, 24, 0.7, 1); noise(0.6, 0.7, 700, 60, 0.4, 'lowpass'); },
    roar: () => { tone(95, 48, 0.9, 0.35, 'sawtooth', 0, 0.12); tone(101, 43, 0.95, 0.3, 'sawtooth', 0, 0.15); noise(0.9, 0.3, 300, 120, 1.5, 'bandpass', 0, 0.15); },
    rot: () => noise(0.9, 0.35, 200, 900, 0.9, 'bandpass', 0, 0.25),
    drink: () => { for (let i = 0; i < 3; i++) tone(260 + i * 70, 420 + i * 80, 0.09, 0.16, 'sine', i * 0.1); tone(520, 780, 0.35, 0.1, 'triangle', 0.3); },
    chain: () => { for (let i = 0; i < 6; i++) { tone(1500 + Math.random() * 900, 900, 0.07, 0.1, 'square', i * 0.045); noise(0.05, 0.16, 3500, 1800, 2, 'bandpass', i * 0.045); } tone(140, 60, 0.3, 0.5, 'triangle', 0.26); },
    anvil: () => { for (const [f, v] of [[820, 0.2], [1390, 0.16], [2210, 0.12], [3470, 0.07]]) tone(f, f * 0.995, 0.6, v, 'sine'); noise(0.04, 0.4, 5000, 3000, 0.7); },
    soul: () => tone(700 + Math.random() * 250, 1200, 0.16, 0.07, 'sine'),
    good: () => [392, 494, 587, 784].forEach((f, i) => tone(f, f, 0.45, 0.11, 'triangle', i * 0.09)),
    bad: () => { tone(220, 208, 0.4, 0.13, 'triangle'); tone(185, 174, 0.6, 0.13, 'triangle', 0.16); },
    doom: () => { tone(52, 40, 1.4, 0.8, 'sine', 0, 0.2); tone(311, 293, 1.2, 0.08, 'sawtooth', 0, 0.3); tone(330, 320, 1.2, 0.08, 'sawtooth', 0, 0.3); },
    win: () => { tone(60, 22, 2, 0.9); noise(2.2, 0.4, 900, 80, 0.5, 'lowpass'); [196, 294, 392, 494, 587].forEach((f, i) => tone(f, f, 1.8, 0.1, 'triangle', 0.8 + i * 0.16)); },
    lose: () => [330, 294, 247, 165].forEach((f, i) => tone(f, f * 0.985, 1.1, 0.13, 'triangle', i * 0.34)),
    bell: () => { for (const [f, v] of [[98, 0.5], [196, 0.22], [247, 0.16], [392, 0.1], [523, 0.05]]) tone(f, f * 0.998, 2.6, v, 'sine'); },
  };
  return {
    init, get muted() { return muted; },
    play(n) { if (!ac || muted || !FX[n]) return; try { FX[n](); } catch (e) { /* звук не должен ломать игру */ } },
    intensity(v) { if (drone) drone.gain.setTargetAtTime(v, ac.currentTime, 0.8); },
    mood: tune,
    toggle() { muted = !muted; try { localStorage.setItem('ashen-muted', muted ? '1' : '0'); } catch (e) { /* пусто */ } init(); if (master) master.gain.value = muted ? 0 : 0.5; return muted; },
  };
})();
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => Sound.init(), { capture: true }));
