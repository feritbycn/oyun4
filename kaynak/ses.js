// Bütün sesler anlık üretilir (WebAudio).
let ac, ana, gur, sonAtis = 0; export let acik = true;
try { acik = localStorage.kuzeySes !== '0'; } catch {}
export function sesDegistir() { acik = !acik; try { localStorage.kuzeySes = acik ? '1' : '0'; } catch {} if (ana) ana.gain.value = acik ? .5 : 0; return acik; }
export function hazirla() {
  if (ac) { ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); const k = ac.createDynamicsCompressor(); ana = ac.createGain(); ana.gain.value = acik ? .5 : 0; ana.connect(k); k.connect(ac.destination);
    gur = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = gur.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const r = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
    r.buffer = gur; r.loop = true; f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .7; g.gain.value = .07; l.frequency.value = .13; lg.gain.value = 220; l.connect(lg); lg.connect(f.frequency); r.connect(f); f.connect(g); g.connect(ana); r.start(); l.start();
  } catch { ac = null; }
}
export function durdur() { ac?.suspend(); }
function hisirti(sure, frek, q, guc, son = frek, tip = 'bandpass') { if (!ac || !acik) return; const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = gur; f.type = tip; f.Q.value = q; f.frequency.setValueAtTime(frek, t); f.frequency.exponentialRampToValueAtTime(son, t + sure); g.gain.setValueAtTime(guc, t); g.gain.exponentialRampToValueAtTime(.001, t + sure); s.connect(f); f.connect(g); g.connect(ana); s.start(t, Math.random()); s.stop(t + sure); }
function ton(frek, sure, guc, son = frek, tip = 'sine', gec = 0) { if (!ac || !acik) return; const t = ac.currentTime + gec, o = ac.createOscillator(), g = ac.createGain(); o.type = tip; o.frequency.setValueAtTime(frek, t); o.frequency.exponentialRampToValueAtTime(son, t + sure); g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(guc, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + sure); o.connect(g); g.connect(ana); o.start(t); o.stop(t + sure); }
export const cal = {
  atis() { const n = performance.now(); if (n - sonAtis < 150) return; sonAtis = n; hisirti(.09, 2600, 1.4, .1, 900); ton(190, .06, .05, 120, 'triangle'); },
  isabet() { hisirti(.05, 1400, 2, .07, 500); },
  dusman() { hisirti(.16, 600, 1, .28, 160); ton(120, .15, .2, 55); },
  fici() { hisirti(.3, 900, .8, .5, 180); ton(150, .18, .3, 60, 'triangle'); [523, 659, 784].forEach((f, i) => ton(f, .3, .1, f, 'triangle', .05 + i * .07)); },
  hasar() { ton(95, .3, .5, 40); hisirti(.2, 400, 1, .3, 120); },
  tas() { hisirti(.6, 300, 1, .3, 900); }, patla() { hisirti(.5, 700, .7, .5, 90, 'lowpass'); ton(80, .4, .5, 30); },
  kral() { ton(74, 1.5, .4, 46, 'sawtooth'); ton(111, 1.5, .25, 68, 'sawtooth'); hisirti(1.3, 260, 1, .4, 120); },
  zafer() { [[294, 0], [440, .16], [587, .32], [740, .5], [880, .68]].forEach(([f, t]) => { ton(f, .8, .15, f, 'triangle', t); ton(f / 2, .8, .1, f / 2, 'sawtooth', t); }); },
  yenilgi() { [330, 294, 247, 196].forEach((f, i) => ton(f, .7, .16, f * .97, 'triangle', i * .24)); },
};
