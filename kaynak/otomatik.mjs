// Otomatik oyuncular: hareketsiz | acemi (geç tepki, güç kullanmaz) | normal (tepki .3 sn, güç kullanır)
import { savasKur, orduGucu, SINIR } from './savas.js';
import { readFileSync } from 'fs';
export const yukle = () => Array.from({ length: 50 }, (_, i) => JSON.parse(readFileSync(new URL(`./bolumler/${String(i + 1).padStart(2, '0')}.json`, import.meta.url))));
export function oyna(b, mod, sec) {
  const say = {}; const g = savasKur(b, sec, a => say[a] = (say[a] || 0) + 1); let sonraki = 0, bossBas = 0, basGuc = 0; const dt = 1 / 60;
  const tepki = mod === 'normal' ? .3 : .75, rast = (s => () => (s = Math.sin(s * 91.7 + 3.1) * 4371.3, s -= Math.floor(s)))(b.bolum + .3);
  while (!g.bitti && g.sure < 400) {
    if (mod !== 'hareketsiz' && g.sure >= sonraki) {
      sonraki = g.sure + tepki;
      const teh = g.tehlike.filter(t => t.yer ? t.z > -7.5 && t.z < 1.5 && t.gor !== 'bataklik' : !t.patladi || t.kalici), puan = x => {
        let p = Math.abs(x - g.x) * .12; for (const t of teh) if (Math.abs((t.yer ? t.x : t.x) - x) < t.r + .35 && (mod === 'normal' || rast() < .55)) p += 6;
        for (const o of g.varlik) { if (o.oldu) continue; const ox = Math.max(-SINIR, Math.min(SINIR, o.x)), d = Math.abs(ox - x);
          if (o.tip === 'kapilar' && o.z > -9) { const s = o.secenek[x < 0 ? 0 : 1]; if (s && o.secenek.length > 1) p -= (s.carp ? 14 : s.arti || 4) * .1; }
          else if (o.tip === 'kure' && o.z > -8) p -= d < 1 ? 1 : 0;
          else if (o === g.boss) p -= d < 1.4 ? .5 : 0;
          else if (o.dusman && o.z > -16 && !(o.gizli > 0)) p -= (d < 1.5 ? 1.4 : 0) * (g.koru && o.z > -9 ? 2.5 : 1);
          else if (o.kazanc && o.z > -21 && o.z < -1) p -= d < 1.4 ? 2 : 0; else if ((o.uret || o.tip === 'kule' || o.koruyucu) && o.z > -20) p -= d < 1.4 ? 1.7 : 0; }
        return p; };
      let en = 1e9, hx = g.x; for (let x = -3.3; x <= 3.31; x += .3) { const p = puan(x) + (mod === 'acemi' ? rast() * .8 : 0); if (p < en) { en = p; hx = x; } } g.hedef = hx;
      if (mod === 'normal') { const d = g.varlik.filter(o => o.dusman && !o.oldu && o.z > -14).length; if (d >= 5 || g.boss) { g.gucKullan('okyagmuru'); g.gucKullan('meteor'); } if (g.yara > 6 && teh.length > 1) g.gucKullan('kalkan'); }
    }
    g.adim(dt); if (g.boss && !bossBas) { bossBas = g.sure; basGuc = orduGucu(g.ordu); }
  }
  return { z: g.bitti === 'zafer', t: g.sure, bossT: bossBas && !say.yenilgi ? g.sure - bossBas : 0, basGuc, top: g.toplam(), kayip: g.kayip, oran: g.kayip / Math.max(1, g.toplanan + Object.values(b.baslangic).reduce((a, c) => a + c, 0)), yildiz: g.yildiz(), neden: g.neden, say, yol: g.yol / b.uzunluk };
}
