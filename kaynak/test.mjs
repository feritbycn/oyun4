// Zorluk testi: node test.mjs
import { yeniOyun } from './sim.js';
const oyna = (n, mod) => {
  const g = yeniOyun(n); let t = 0, sonraki = 0;
  while (!g.bitti && t < 200) {
    if (t >= sonraki) { sonraki = t + .3;
      if (mod === 'rastgele') g.hedef = Math.random() * 278 - 139;
      if (mod === 'normal') {
        const tas = g.nesne.find(o => o.tip === 'tas' && o.y > 380 && Math.abs(o.x - g.x) < 60);
        const f = g.nesne.filter(o => o.tip === 'fici' && o.y > 100 && o.y < 600).sort((a, b) => b.y - a.y)[0];
        const d = g.nesne.filter(o => o.tip === 'dusman' && o.y > 430).sort((a, b) => b.y - a.y)[0];
        g.hedef = Math.max(-139, Math.min(139, tas ? tas.x + (tas.x > 0 ? -75 : 75) : d ? d.x : f ? f.x : g.x));
      }
    }
    g.adim(1 / 90); t += 1 / 90;
  }
  return { z: g.can > 0 && g.kral && g.kral.can <= 0, can: Math.max(0, g.can), o: g.ordu, t };
};
for (let n = 1; n <= 20; n++) console.log(n, ...['hareketsiz', 'rastgele', 'normal'].map(m => {
  const r = Array.from({ length: m === 'rastgele' ? 60 : 1 }, () => oyna(n, m)), o = k => (r.reduce((s, q) => s + +q[k], 0) / r.length);
  return `| ${m}: zafer %${(o('z') * 100).toFixed(0)} can ${o('can').toFixed(0)} ordu ${o('o').toFixed(0)} ${o('t').toFixed(0)}sn`;
}));
