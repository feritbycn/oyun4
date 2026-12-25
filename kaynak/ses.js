// Müzik, ortam sesi ve efektler WebAudio ile anlık üretilir; hazır kayıt kullanılmaz.
import { K, kaydet } from './kayit.js';
let ac, muzikG, efektG, ortamG, gur, tema = null, ritim = null, adim = 0, sonraki = 0, ortamlar = []; const son = {}; const MF = n => 440 * 2 ** ((n - 69) / 12), rast = Math.random;
const TEMA = {
  donmus: { bpm: 92, kok: 50, dizi: [0, 2, 3, 7, 8], tel: 'triangle', akor: [0, -4, 3, -2], davul: 'x..o..x.x..o..o.', nota: '1.3.2...4.3.1...' },
  orman: { bpm: 100, kok: 45, dizi: [0, 2, 3, 6, 7, 10], tel: 'sine', akor: [0, 1, 0, -2], davul: 'x..x..o...x.o...', nota: '1..2..3.4..3..2.' },
  col: { bpm: 104, kok: 50, dizi: [0, 1, 4, 5, 7, 8, 11], tel: 'sawtooth', akor: [0, 1, 0, -2], davul: 'x.ox.xo.x.ox..o.', nota: '1232.4.3.2321...' },
  ates: { bpm: 120, kok: 43, dizi: [0, 1, 3, 5, 7, 8], tel: 'sawtooth', akor: [0, 0, 1, -2], davul: 'x.x.o..xx.x.o.o.', nota: '1..1.3..2..2.4..' },
  karanlik: { bpm: 112, kok: 41, dizi: [0, 2, 3, 6, 7, 8, 11], tel: 'square', akor: [0, -4, 1, -1], davul: 'x...o.x.x..xo...', nota: '1...4..3.2..6..5' },
  boss: { bpm: 140, kok: 38, dizi: [0, 1, 3, 5, 6, 7, 10], tel: 'sawtooth', akor: [0, 3, 1, -2], davul: 'x.xxo.x.xxx.o.oo', nota: '11.31.4.11.36.53' },
  harita: { bpm: 80, kok: 50, dizi: [0, 2, 4, 7, 9], tel: 'triangle', akor: [0, -3, 5, -5], davul: '................', nota: '1..3..5..4..2...' },
};
export function ayarla() { if (!ac) return; const t = ac.currentTime; muzikG.gain.setTargetAtTime(K.ayar.muzik ? .34 : 0, t, .1); ortamG.gain.setTargetAtTime(K.ayar.efekt ? .5 : 0, t, .1); efektG.gain.setTargetAtTime(K.ayar.efekt ? .6 : 0, t, .05); }
export function ayarDegistir(k) { K.ayar[k] = !K.ayar[k]; kaydet(); ayarla(); return K.ayar[k]; }
export function hazirla() {
  if (ac) { ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); c.threshold.value = -18; c.ratio.value = 6; c.connect(ac.destination);
    [muzikG, efektG, ortamG] = [0, 0, 0].map(() => { const g = ac.createGain(); g.gain.value = 0; g.connect(c); return g; });
    gur = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = gur.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rast() * 2 - 1;
    ayarla(); const t = tema; tema = null; if (t) muzik(...t); setInterval(planla, 90);
  } catch { ac = null; }
}
export const durdur = () => ac?.suspend(), devam = () => ac?.resume();
function hisirti(sure, frek, q, guc, sonF = frek, tip = 'bandpass', gec = 0, cik = efektG) { if (!ac) return; const t = ac.currentTime + gec, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = gur; s.loop = true; f.type = tip; f.Q.value = q; f.frequency.setValueAtTime(frek, t); f.frequency.exponentialRampToValueAtTime(sonF, t + sure); g.gain.setValueAtTime(guc, t); g.gain.exponentialRampToValueAtTime(.001, t + sure); s.connect(f); f.connect(g); g.connect(cik); s.start(t, rast()); s.stop(t + sure); }
function ton(frek, sure, guc, sonF = frek, tip = 'sine', gec = 0, cik = efektG, kesim) { if (!ac) return; const t = ac.currentTime + gec, o = ac.createOscillator(), g = ac.createGain(); o.type = tip; o.frequency.setValueAtTime(frek, t); if (sonF !== frek) o.frequency.exponentialRampToValueAtTime(sonF, t + sure); g.gain.setValueAtTime(.0005, t); g.gain.linearRampToValueAtTime(guc, t + .015); g.gain.exponentialRampToValueAtTime(.0008, t + sure); if (kesim) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = kesim; o.connect(f); f.connect(g); } else o.connect(g); g.connect(cik); o.start(t); o.stop(t + sure + .02); }
// ortam: dünya sesleri
function ortamKur(ad) {
  ortamlar.forEach(o => { try { o.stop(); } catch {} }); ortamlar = []; const O = { donmus: [480, .7, .1, .13], orman: [300, .5, .05, .07], col: [900, .5, .1, .2], ates: [110, 1, .3, .3], karanlik: [150, .8, .16, .09] }[ad]; if (!ac || !O) return;
  const r = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); r.buffer = gur; r.loop = true; f.type = 'bandpass'; f.frequency.value = O[0]; f.Q.value = O[1]; g.gain.value = O[2]; l.frequency.value = O[3]; lg.gain.value = O[0] * .45; l.connect(lg); lg.connect(f.frequency); r.connect(f); f.connect(g); g.connect(ortamG); r.start(); l.start(); ortamlar = [r, l];
}
const OLAY = { donmus: () => hisirti(.12, 3200, 6, .1, 1800, 'bandpass', 0, ortamG), orman: () => { hisirti(.5, 2400, 1, .05, 1200, 'bandpass', 0, ortamG); const f = 900 + rast() * 900; ton(f, .12, .03, f * 1.3, 'sine', .2, ortamG); ton(f * 1.2, .1, .03, f, 'sine', .36, ortamG); }, col: () => hisirti(1.6, 1500, 1.5, .08, 500, 'bandpass', 0, ortamG), ates: () => { for (let i = 0; i < 4; i++) ton(70 + rast() * 60, .16, .16, 160 + rast() * 90, 'sine', i * .13, ortamG); }, karanlik: () => { hisirti(2.2, 220, .6, .5, 50, 'lowpass', 0, ortamG); } };
export function muzik(ad, ortam) { if (tema && tema[0] === ad && tema[1] === ortam && ritim) return; const eski = tema?.[1]; tema = [ad, ortam]; if (!ac) return; ritim = TEMA[ad]; adim = 0; sonraki = ac.currentTime + .15; if (eski !== ortam || !ortamlar.length) ortamKur(ortam); }
function planla() {
  if (!ac || ac.state !== 'running' || !ritim) return; if (tema[1] && OLAY[tema[1]] && rast() < .018) OLAY[tema[1]]();
  if (sonraki < ac.currentTime - .5) sonraki = ac.currentTime + .05; const on = 60 / ritim.bpm / 4;
  while (sonraki < ac.currentTime + .25) {
    const T = ritim, i = adim % 16, olcu = Math.floor(adim / 16), a = T.akor[Math.floor(olcu / 2) % 4], g = sonraki - ac.currentTime, b = T.kok + a, dz = n => { const m = T.dizi.length; return T.dizi[((n % m) + m) % m] + 12 * Math.floor(n / m); };
    if (K.ayar.muzik) {
      if (i === 0) for (const [n, v] of [[0, .13], [7, .08], [12, .06]]) ton(MF(b + n), on * 17, v, MF(b + n), 'sawtooth', g, muzikG, 420);
      if (T.davul[i] === 'x') { ton(120, .22, .5, 42, 'sine', g, muzikG); hisirti(.05, 300, 1, .2, 120, 'lowpass', g, muzikG); }
      if (T.davul[i] === 'o') { hisirti(.14, 1500, .8, .16, 700, 'bandpass', g, muzikG); ton(190, .1, .14, 110, 'triangle', g, muzikG); }
      if (i % 4 === 2 && T.bpm > 95) hisirti(.03, 7000, 2, .05, 6000, 'highpass', g, muzikG);
      if (i % 4 === 0 || (T.bpm > 110 && i % 2 === 0)) ton(MF(b), on * 1.8, .2, MF(b), 'triangle', g, muzikG, 500);
      const c = T.nota[i]; if (c !== '.' && olcu % 4 !== 3) { const n = dz(+c - 1 + [0, 2, 0, 1][olcu % 4]) + T.kok + 24; ton(MF(n), on * 3, .085, MF(n), T.tel, g, muzikG, 2200); if (olcu % 8 > 3) ton(MF(n + 12), on * 2, .03, MF(n + 12), 'sine', g + on * .5, muzikG); }
    }
    sonraki += on; adim++;
  }
}
// aynı efektin üst üste binmesini önler
const tek = (ad, ms, f) => (...a) => { if (!ac || !K.ayar.efekt) return; const n = performance.now(); if (n - (son[ad] || 0) < ms) return; son[ad] = n; f(...a); };
export const cal = Object.fromEntries(Object.entries({
  atis: [140, () => { hisirti(.09, 2600, 1.4, .1, 900); ton(190, .06, .05, 120, 'triangle'); }], kilic: [190, () => { ton(1900 + rast() * 700, .12, .05, 1500, 'square'); hisirti(.08, 5200, 3, .12, 3000); }], buyu: [260, () => { ton(520, .3, .08, 1100, 'sine'); ton(780, .25, .05, 1500, 'triangle', .04); }],
  isabet: [70, () => hisirti(.05, 1400, 2, .06, 500)], kalkanKir: [80, () => { hisirti(.22, 1800, 1, .4, 400); ton(420, .15, .16, 160, 'square'); }], dusman: [70, () => { hisirti(.15, 600, 1, .2, 160); ton(120, .13, .14, 55); }],
  fici: [60, () => { hisirti(.3, 900, .8, .45, 180); ton(150, .18, .3, 60, 'triangle'); }], asker: [120, () => [523, 659, 784].forEach((f, i) => ton(f, .28, .09, f, 'triangle', i * .06))], altin: [90, () => [1568, 2093].forEach((f, i) => ton(f, .16, .07, f, 'square', i * .06, efektG, 4000))], kapi: [150, () => [392, 523, 659, 1046].forEach((f, i) => ton(f, .3, .08, f, 'sine', i * .05))],
  hasar: [160, () => { ton(95, .3, .4, 40); hisirti(.2, 400, 1, .25, 120); }], patla: [110, () => { hisirti(.6, 700, .7, .6, 70, 'lowpass'); ton(80, .45, .5, 28); }], buz: [120, () => { hisirti(.25, 4200, 3, .22, 1600); [2100, 2800, 3400].forEach((f, i) => ton(f, .12, .035, f * .8, 'triangle', i * .03)); }], alev: [220, () => hisirti(.9, 500, .7, .4, 1400)], zehir: [200, () => { hisirti(.5, 900, 4, .16, 300); ton(160, .3, .1, 90, 'sawtooth', 0, efektG, 500); }], kok: [150, () => { hisirti(.4, 260, 1, .5, 90, 'lowpass'); ton(65, .4, .4, 40); }], uyari: [500, () => { ton(660, .1, .06, 660, 'square', 0, efektG, 1500); ton(660, .1, .06, 660, 'square', .16, efektG, 1500); }],
  kukre: [900, () => { ton(84, 1.7, .4, 44, 'sawtooth', 0, efektG, 900); ton(127, 1.6, .25, 62, 'sawtooth', 0, efektG, 900); hisirti(1.5, 300, 1, .5, 110); }], yik: [600, () => { hisirti(1.8, 500, .5, .7, 50, 'lowpass'); ton(60, 1.5, .5, 25); }], guc: [200, () => { ton(300, .5, .12, 1200, 'sawtooth', 0, efektG, 2500); hisirti(.5, 800, 1, .16, 4000); }], sandik: [300, () => { hisirti(.15, 700, 2, .3, 300); [659, 784, 988, 1318, 1568].forEach((f, i) => ton(f, .4, .08, f, 'triangle', .15 + i * .08)); }], tik: [40, () => ton(700, .05, .06, 500, 'triangle')], koc: [400, () => { ton(70, .5, .6, 35); hisirti(.25, 300, 1, .5, 90); }],
  zafer: [900, () => [[294, 0], [440, .16], [587, .32], [740, .5], [880, .68]].forEach(([f, t]) => { ton(f, .8, .14, f, 'triangle', t); ton(f / 2, .8, .09, f / 2, 'sawtooth', t, efektG, 1200); })], yenilgi: [900, () => [330, 294, 247, 196].forEach((f, i) => ton(f, .7, .15, f * .97, 'triangle', i * .24))],
}).map(([k, [ms, f]]) => [k, tek(k, ms, f)]));
export const titret = ms => { if (K.ayar.titresim) navigator.vibrate?.(ms); };
