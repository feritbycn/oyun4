// Bütün otomatik testler: npm test
import { yukle, oyna } from './otomatik.mjs'; import { savasKur, SINIR } from './savas.js'; import { gecisGerekli, zaferKaydet, odulluAcik } from './reklam.js'; import { birlestir } from './kayit.js'; import { sonsuzBolum } from './sonsuz.js'; import { DUSMAN, ASKER, BOSS } from './birimler.js';
let hata = 0, say = 0; const bekle = (k, m) => { say++; if (!k) { hata++; console.log('HATA:', m); } }; const B = yukle();
// 1) veri dosyaları
const ALAN = ['bolum', 'dunya', 'ad', 'gorev', 'harita', 'tehlikeler', 'dusmanlar', 'dalgalar', 'askerNoktalari', 'gucler', 'boss', 'kazanma', 'kaybetme', 'odul', 'muzik', 'ortam', 'reklam'];
B.forEach((b, i) => { bekle(b.bolum === i + 1, 'sıra ' + i); for (const a of ALAN) bekle(a in b, `${b.bolum}: ${a} alanı yok`); bekle(!!b.boss === (b.bolum % 10 === 0), `${b.bolum}: boss yalnız 10'un katında olmalı`); if (i) bekle(b.gorev !== B[i - 1].gorev, `${b.bolum}: aynı görev art arda (${b.gorev})`); for (const d of b.dusmanlar) bekle(DUSMAN[d], d); for (const n of b.askerNoktalari) if (n.asker) bekle(ASKER[n.asker], n.asker); });
bekle(new Set(B.map(b => JSON.stringify([b.dalgalar, b.askerNoktalari]))).size === 50, 'yerleşimler özgün değil');
// 2) kazanılabilirlik, süre, tek darbe sınırı
for (const b of B) {
  const a = oyna(b, 'acemi'), n = oyna(b, 'normal'), k = b.bolum; bekle(a.z, `${k}: acemi oyuncu kazanamıyor`); bekle(n.z, `${k}: normal oyuncu kazanamıyor`);
  if (k <= 5) { const h = oyna(b, 'hareketsiz'); bekle(h.z, `${k}: hareketsiz oyuncu bile kazanmalı`); bekle(a.oran < .1, `${k}: ilk 5 bölüm çok kolay olmalı`); }
  const [en, cok] = b.boss ? [60, 120] : k <= 5 ? [30, 48] : k <= 20 ? [45, 80] : [60, 108], t = b.boss ? n.bossT : n.t; bekle(t >= en - 2 && t <= cok, `${k}: süre ${t.toFixed(0)} sn, hedef ${en}-${cok}`);
}
// 3) saldırılar önceden görünür, güvenli alan kalır, tek darbe ordunun üçte birini geçmez
for (const b of B.filter(b => b.boss)) {
  let enAz = 9, kapali = 0, enCok = 0; const g = savasKur(b); const uyar = g.uyar; g.uyar = t => { const s = uyar(t); if (s) enAz = Math.min(enAz, s.sure); return s; };
  while (!g.bitti && g.sure < 150) { const once = g.toplam(); g.hedef = Math.sin(g.sure) * 3; g.adim(1 / 60); const top = g.toplam(); if (once - top > 1) enCok = Math.max(enCok, (once - top) / once * (once > 12 ? 1 : 0)); const yakinda = g.tehlike.filter(t => !t.yer && !t.patladi && t.sure - t.t < .05); if (yakinda.length) { let bos = 0; for (let x = -SINIR; x <= SINIR; x += .1) if (yakinda.every(t => Math.abs(t.x - x) > t.r + .2)) bos++; if (bos < 5) kapali++; } }
  bekle(enAz >= 1.2, `${b.bolum}: uyarı ${enAz} sn`); bekle(!kapali, `${b.bolum}: güvenli alan kapandı`); bekle(enCok <= .34, `${b.bolum}: tek darbede %${(enCok * 100).toFixed(0)} kayıp`);
}
// 4) reklam kuralları
{ const d = { sayac: 9, son: -1e9 }, g = (b, ek = {}) => gecisGerekli(d, { b: B[b - 1], sonraki: B[b], zafer: true, savasta: false, simdi: 1000, ...ek });
  for (let i = 1; i <= 5; i++) { bekle(!g(i), `${i}: geçiş reklamı`); bekle(!odulluAcik(B[i - 1]), `${i}: ödüllü teklif`); } bekle(g(7), '7. bölümden sonra çıkmalı'); bekle(!g(9), 'boss öncesi'); bekle(!g(10), 'boss zaferi'); bekle(!g(7, { zafer: false }), 'yenilgi'); bekle(!g(7, { savasta: true }), 'savaşta'); d.son = 900; bekle(!g(7), '120 sn dolmadan'); d.son = 880; bekle(g(7), '120 sn dolunca'); const e = { sayac: 0 }; [3, 5, 6, 7, 10, 11].forEach(n => zaferKaydet(e, B[n - 1])); bekle(e.sayac === 3, 'yalnız 6+ normal bölümler sayılır'); }
// 5) kayıt taşıma
{ const a = birlestir(null, '12'); bekle(a.acilan === 12 && a.yildiz[11] === 1 && a.ozel.includes('buzokcu'), 'eski kayıt taşınmadı'); const c = birlestir({ acilan: 33, yeniAlan: 7, ayar: { muzik: false } }, '4'); bekle(c.acilan === 33 && c.yeniAlan === 7 && c.ayar.muzik === false && c.ayar.efekt === true, 'yeni kayıt korunmadı'); bekle(birlestir(null, null).acilan === 1, 'boş kayıt'); }
// 6) sonsuz mod
for (let n = 51; n <= 60; n++) { const b = sonsuzBolum(n), r = oyna(b, 'normal'); bekle(!!b.boss === (n % 10 === 0), 'sonsuz boss ' + n); bekle(r.t < 399, 'sonsuz takıldı ' + n); if (n < 55) bekle(r.z, 'sonsuz ' + n + ' kazanılamıyor'); }
console.log(`${say} kontrol, ${hata} hata`); process.exit(hata ? 1 : 0);
