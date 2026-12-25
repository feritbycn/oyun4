// Zorluğu otomatik oyuncularla hedef eğriye oturtur ve JSON dosyalarına yazar: node denge.mjs
import { writeFileSync } from 'fs'; import { yukle, oyna } from './otomatik.mjs';
const hedef = n => n <= 5 ? 0 : n < 10 ? .1 : n < 20 ? .2 : n < 30 ? .3 : n < 40 ? .4 : .5; // acemi oyuncunun kayıp oranı
const tavan = n => 1 + (n - 1) * .62, yaz = b => writeFileSync(`bolumler/${String(b.bolum).padStart(2, '0')}.json`, JSON.stringify(b, null, 1) + '\n');
const B = yukle(), ad = b => oyna(b, 'acemi'), nr = b => oyna(b, 'normal'); let onceki = 1;
const sadece = process.argv.slice(2).map(Number);
for (const b of B) {
  if (sadece.length && !sadece.includes(b.bolum)) { onceki = b.zorluk; continue; }
  const n = b.bolum; b.hasarK = n <= 5 ? .8 : +(1 + (n - 6) * .02).toFixed(2);
  if (n <= 5) b.zorluk = +(1 + n * .08).toFixed(2);
  else if (!b.boss) {
    let en = null; const tab = Math.max(1.2, 1 + n * .07);
    for (let i = 0; i <= 22; i++) { b.zorluk = tab + (tavan(n) - tab) * i / 22; const r = ad(b), q = nr(b); if (!r.z || !q.z || q.oran > .42 || q.t > (n > 20 ? 104 : 78)) { if (!en) continue; break; } const f = Math.abs(r.oran - hedef(n)); if (!en || f < en.f) en = { f, z: b.zorluk }; if (r.oran > hedef(n) + .12) break; }
    b.zorluk = +(en?.z ?? tab).toFixed(2); onceki = b.zorluk;
  } else {
    b.zorluk = +(onceki * .8).toFixed(2); let en = null; const isH = { 10: .3, 20: .42, 30: .5, 40: .6, 50: .72 }[n];
    for (const sure of [40, 50, 60, 70, 80, 95, 110]) for (let k = .3; k <= 1.6; k += .1) { b.hasarK = +k.toFixed(2); b.boss.sure = sure; delete b.boss.beklenen; b.boss.beklenen = Math.round(nr(b).basGuc); const q = nr(b), r = ad(b); if (!q.z || !r.z || q.bossT < 62 || q.bossT > 105 || r.bossT > 175) continue; const f = Math.abs(r.oran - isH) + Math.abs(q.bossT - (70 + n * .5)) / 90; if (!en || f < en.f) en = { f, k: b.hasarK, sure, bek: b.boss.beklenen }; }
    if (en) { b.hasarK = en.k; b.boss.sure = en.sure; b.boss.beklenen = en.bek; } else console.log('AYARLANAMADI', n);
  }
  yaz(b); const f = r => `${r.z ? 'Z' : 'KAYIP'} ${r.t.toFixed(0)}sn ordu ${r.top} kayıp %${(r.oran * 100).toFixed(0)} ${'★'.repeat(r.yildiz)}${r.bossT ? ' boss ' + r.bossT.toFixed(0) + 'sn' : ''}${r.neden || ''}`; console.log(n, b.zorluk, b.hasarK, '| acemi', f(ad(b)), '| normal', f(nr(b)));
}
