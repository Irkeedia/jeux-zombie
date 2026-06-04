let actx = null;
let SND = true;

function aInit() {
  if (!actx) {
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {}
  }
  if (actx && actx.state === 'suspended') actx.resume();
}

function tone(ty, f, dur, vol, slide) {
  if (!SND || !actx) return;
  const t = actx.currentTime,
    o = actx.createOscillator(),
    g = actx.createGain();
  o.type = ty;
  o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(1, slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(actx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function nz(dur, vol, filt) {
  if (!SND || !actx) return;
  const t = actx.currentTime,
    len = Math.max(1, (actx.sampleRate * dur) | 0),
    b = actx.createBuffer(1, len, actx.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const n = actx.createBufferSource();
  n.buffer = b;
  const fl = actx.createBiquadFilter();
  fl.type = 'lowpass';
  fl.frequency.value = filt || 1200;
  const g = actx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(fl).connect(g).connect(actx.destination);
  n.start(t);
  n.stop(t + dur + 0.02);
}

function vib(ms) {
  try {
    if (navigator.vibrate) navigator.vibrate(ms);
  } catch (e) {}
}

function sfx(k) {
  if (!SND || !actx) return;
  if (k === 'laser') tone('square', 900, 0.1, 0.1, 260);
  else if (k === 'sniper') {
    tone('sawtooth', 320, 0.28, 0.16, 60);
    nz(0.12, 0.12, 1800);
  } else if (k === 'smg') tone('square', 520, 0.04, 0.05, 300);
  else if (k === 'axe') nz(0.09, 0.16, 2600);
  else if (k === 'bombthrow') tone('sine', 220, 0.12, 0.08, 120);
  else if (k === 'explode') {
    nz(0.4, 0.32, 700);
    tone('sine', 90, 0.4, 0.18, 28);
  } else if (k === 'pickup') tone('triangle', 520, 0.12, 0.12, 1100);
  else if (k === 'dash') tone('sine', 320, 0.12, 0.1, 760);
  else if (k === 'hurt') {
    nz(0.12, 0.1, 500);
    tone('sawtooth', 140, 0.13, 0.09, 70);
  } else if (k === 'boss') {
    tone('sawtooth', 58, 0.9, 0.26, 38);
    nz(0.6, 0.14, 300);
  } else if (k === 'over') tone('sawtooth', 300, 0.7, 0.2, 50);
  else if (k === 'wave') {
    tone('triangle', 440, 0.12, 0.12);
    setTimeout(() => tone('triangle', 660, 0.14, 0.12), 130);
  } else if (k === 'win')
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone('triangle', f, 0.18, 0.14), i * 120));
  else if (k === 'up')
    [440, 587, 784].forEach((f, i) => setTimeout(() => tone('triangle', f, 0.14, 0.13), i * 90));
  else if (k === 'kill') tone('square', 170, 0.05, 0.05, 80);
}
