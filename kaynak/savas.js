// Savaş motoru: görselden tamamen bağımsızdır, testler de bunu çalıştırır.
// Ordu z=0 çizgisinde, x -3.4..3.4 arasında durur; düşman -z yönünden gelir.
import { ASKER, DUSMAN, GUC, BOSS } from './birimler.js';
import { bossAdim } from './bosslar.js';
const { min, max, abs, floor, ceil, sin, sign, hypot } = Math;
export const SINIR = 3.4, YARA = 10, ORDU_SINIR = 150;
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const YAPI = { fici: 1, kafes: 1, sandik: 1, varil: 1, kule: 1, barikat: 1, kapi: 1, cadir: 1, kristal: 1, portal: 1 };

export function orduGucu(ordu) { let d = 0; for (const t in ordu) { const a = ASKER[t]; d += ordu[t] * a.guc / a.vurus * (a.yakin ? .35 : a.hucum ? .8 : 1) * (a.buyuk ? 2.4 : 1); } return d; }

export function savasKur(b, sec = {}, olay = () => {}) {
  const rast = rng(b.bolum * 977 + 13), z0 = b.zorluk, kolay = b.bolum <= 5 && !b.sonsuz;
  const g = {
    b, olay, rast, x: 0, hedef: 0, sure: 0, yol: 0, hiz: b.hiz, durdu: false, ordu: { ...b.baslangic }, yara: 0, kayip: 0, toplanan: 0, oldurulen: 0, altin: 0,
    varlik: [], mermi: [], tehlike: [], boss: null, eskort: null, koru: null, enerji: 40, kalkan: 0, don: 0, tut: 0, yavas: 0, gucSure: 0, orduZehir: 0, soguma: {}, bitti: null, gorus: 1, bossAra: b.bolum <= 10 ? 1.15 : b.bolum <= 20 ? 1.05 : 1, savunma: null,
    toplam() { let n = 0; for (const t in g.ordu) n += g.ordu[t]; return n; },
  };
  for (const t in sec.ek || {}) g.ordu[t] = (g.ordu[t] || 0) + sec.ek[t];
  const guclen = 1 + (sec.saldiri || 0) * .06, dayan = 1 - (sec.dayanik || 0) * .04;
  let kimlik = 0; const vur = {}, isler = [], akis = [];
  for (const [ad, tur] of [['askerNoktalari', 'nokta'], ['tehlikeler', 'tehlike'], ['dalgalar', 'dalga'], ['yapilar', 'yapi'], ['gucler', 'guc'], ['duraklar', 'durak']]) for (const o of b[ad] || []) akis.push({ ...o, tur });
  akis.sort((p, q) => p.m - q.m); let sira = 0;
  g.uzunluk = b.uzunluk; g.sonra = (t, f) => isler.push([g.sure + t, f]);

  // ---- ekleme ----
  g.koy = o => { const v = { id: ++kimlik, x: 0, z: -30, parla: 0, yavas: 0, sabit: 0, zehir: 0, don: 0, bek: 0, ...o }; v.can = max(1, v.can ?? 1); v.tam = v.can; g.varlik.push(v); return v; };
  g.dusman = (tip, x, z, ek = {}) => {
    const d = DUSMAN[tip], olc = d.elit ? .5 + z0 * .5 : z0;
    const o = g.koy({ dusman: 1, tip, d, x, z, can: d.can * olc, kalkan: (d.kalkan || 0) * olc, hiz: d.hiz, canlar: d.dirilis || 0, cik: d.gomulu ? .9 : 0, faz: rast() * 6, ...ek });
    o.kalkanTam = o.kalkan; return o;
  };
  g.cagir = (tip, n) => { olay('cagir', { tip }); for (let i = 0; i < n; i++) g.dusman(tip, (i - (n - 1) / 2) * 1.9, -9 - rast() * 2, { cagrilan: 1, cik: .8 }); };
  // güvenli alan kuralı: aynı anda bütün yol kapatılamaz
  g.uyar = t => {
    const T = { id: ++kimlik, z: 0, t: 0, ...t }, aktif = g.tehlike.filter(q => !q.yer && abs((q.sure - q.t) - T.sure) < .9).concat(T);
    let bos = 0, enBos = 0; for (let x = -SINIR; x <= SINIR; x += .1) { if (aktif.every(q => abs(q.x - x) > q.r + .25)) { bos += .1; enBos = max(enBos, bos); } else bos = 0; }
    if (enBos < .5) { if (!t.zorla) return null; }
    g.tehlike.push(T); return T;
  };
  g.askerEkle = (tip, n, x = g.x, z = 0) => { n = min(n, ORDU_SINIR - g.toplam()); if (n <= 0) return; g.ordu[tip] = (g.ordu[tip] || 0) + n; g.toplanan += n; olay('asker', { tip, n, x, z }); };

  // ---- hasar ----
  g.hasarAl = (yara, neden, o) => {
    if (g.bitti) return; if (g.kalkan > 0) { olay('engellendi', o); return; }
    const top = g.toplam(), kal = min(.5, (g.ordu.kalkan || 0) / max(6, top) * 1.4);
    yara = min(yara * (1 - kal) * dayan * (kolay ? .5 : 1), top * YARA * .25 + YARA); // tek darbede en çok dörtte bir
    g.yara += yara; olay('hasar', { ...o, neden, yara });
    while (g.yara >= YARA) {
      if (kolay && g.toplam() <= 2) { g.yara = 0; break; }
      g.yara -= YARA; let sec2 = null, en = -1; for (const t in g.ordu) if (g.ordu[t] > 0) { const p = g.ordu[t] * (ASKER[t].ozel ? .2 : 1) * (t === 'kalkan' ? 1.5 : 1); if (p > en) { en = p; sec2 = t; } }
      if (!sec2) break; g.ordu[sec2]--; g.kayip++; olay('sehit', { tip: sec2 });
      if (g.toplam() <= 0) { son('yenilgi', 'Ordun dağıldı.'); return; }
    }
  };
  const oran = o => g.toplam() * YARA * o + 4;
  const yokEt = o => {
    if (o.oldu) return; o.oldu = 1; o.can = 0;
    if (o.dusman) {
      if (o.canlar > 0) { o.canlar--; o.oldu = 0; o.can = o.tam * .5; o.bek = 0; o.cik = 1.6; olay('dirildi', o); return; }
      g.oldurulen++; g.enerji = min(100, g.enerji + (o.d.elit ? 25 : 3.2)); olay('oldu', o);
      if (o.d.patlar) { olay('patla', { x: o.x, z: o.z, r: 2.2 }); alan(o.x, o.z, 2.2, 5 * z0, 'patla'); }
      const buyu = g.varlik.find(q => q.d?.is === 'dirilt' && !q.oldu); if (buyu && !o.dirildi && !o.d.elit && o.d.is !== 'dirilt') g.sonra(2.6, () => { if (!buyu.oldu && !g.bitti) { const y = g.dusman(o.tip, o.x, min(o.z, -7), { dirildi: 1, cik: .8 }); y.can = y.tam = y.tam * .6; olay('dirildi', y); } });
    } else if (o === g.boss) { olay('bossOldu', o); for (const q of g.varlik) if (q !== o && q.dusman) { q.oldu = 1; q.can = 0; olay('oldu', q); } g.tehlike = []; g.sonra(3.6, () => son('zafer')); g.bossBitti = 1; }
    else {
      olay('kirildi', o); g.enerji = min(100, g.enerji + 2);
      if (o.kazanc) g.askerEkle(o.asker || 'okcu', o.kazanc, o.x, o.z);
      if (o.altin) { g.altin += o.altin; olay('altin', o); }
      if (o.tip === 'varil') { olay('patla', { x: o.x, z: o.z, r: 3.2 }); alan(o.x, o.z, 3.2, 16 * z0, 'patla'); }
      if (o.tip === 'kapi' && o.son) son('zafer');
    }
  };
  const isabet = (o, h, tip) => {
    if (o.oldu || o.gizli > 0 || o.cik > 0) return; const a = ASKER[tip];
    if (o.d?.buyuk || o === g.boss) h *= a?.buyuk || 1;
    if (o.d?.zirh) h *= 1 - o.d.zirh;
    if (o === g.boss) { h *= abs(g.x - (o.x + o.zayif)) < 1.5 ? 1.25 : .75; if (o.havada > 0 && !a?.buyuk) h *= tip === 'okcu' || a?.etki ? .6 : .3; if (o.giris > 0) return; }
    o.parla = .1;
    if (o.kalkan > 0) { o.kalkan -= h; olay('kalkanVur', o); if (o.kalkan <= 0) olay('kalkanKir', o); return; }
    o.can -= h; olay('isabet', { o, tip });
    if (a?.etki && o !== g.boss) { if (a.etki === 'yavas') o.yavas = 1.6; if (a.etki === 'sabit' && !o.d?.elit) o.sabit = 1; }
    if (a?.etki === 'zehir') { o.zehir = 3; o.zehirGuc = max(o.zehirGuc || 0, h * .22); }
    if (o.can <= 0) yokEt(o);
  };
  const alan = (x, z, r, h, tip) => { for (const o of [...g.varlik]) if (!o.oldu && hypot(o.x - x, o.z - z) < r + (o === g.boss ? 2 : .4)) isabet(o, h, tip); };
  const son = (s, m = '') => { if (g.bitti) return; g.bitti = s; g.neden = m; olay(s); };
  g.vazgec = () => son('yenilgi', '');
  g.canlan = n => { g.bitti = null; g.ordu.okcu = (g.ordu.okcu || 0) + n; g.yara = 0; g.kalkan = 4; g.tehlike = []; for (const k of ['eskort', 'koru']) if (g[k] && g[k].can <= 0) g[k].can = g[k].tam * .5; for (const o of g.varlik) if (o.dusman && o !== g.boss && o.z > -9) o.z -= 9; };

  // ---- özel güçler ----
  g.gucKullan = ad => {
    const p = GUC[ad]; if (g.bitti || !p || (g.soguma[ad] || 0) > 0 || g.enerji < p.enerji) return false;
    g.enerji -= p.enerji; g.soguma[ad] = p.bekleme; const d = max(14, orduGucu(g.ordu)) * guclen, h = hedefler(99)[0], hx = h ? h.x : g.x, hz = h ? max(-16, min(-4, h.z)) : -11;
    olay('guc', { ad, x: hx, z: hz });
    if (ad === 'okyagmuru') for (let i = 0; i < 6; i++) g.sonra(.45 + i * .22, () => alan(hx, hz, 3.6, d * .32, 'guc'));
    if (ad === 'meteor') g.sonra(.85, () => { olay('patla', { x: hx, z: hz, r: 4.4, buyuk: 1 }); alan(hx, hz, 4.4, d * 2.6, 'guc'); });
    if (ad === 'kalkan') g.kalkan = 5;
    if (ad === 'dondurma') for (const o of g.varlik) if (o.dusman) o.don = o === g.boss ? 1.5 : 3;
    if (ad === 'takviye') g.askerEkle('okcu', 5 + ceil(g.toplam() * .1));
    if (ad === 'sifa') { g.yara = 0; g.orduZehir = 0; const n = min(g.kayip, ceil(g.kayip * .35)); if (n) { g.kayip -= n; g.toplanan -= n; g.askerEkle('okcu', n); } }
    return true;
  };

  // ---- hedef seçimi ve saldırı ----
  const serit = kolay ? 2.5 : 1.75;
  function hedefler(uz, genis = serit, ucan = true) {
    const l = []; for (const o of g.varlik) { if (o.oldu || o.gizli > 0 || o.cik > 0 || o.z > .8 || -o.z > uz || (o.d?.ucar && !ucan) || o.kapali) continue; const ox = max(-SINIR, min(SINIR, o.x)); if (abs(ox - g.x) < genis + (o.gen || 0)) l.push(o); }
    const p = o => o.z + (o === g.boss ? -14 : o.dusman ? 0 : o.tip === 'varil' ? -1 : -.5); return l.sort((a, b) => p(b) - p(a));
  }
  function saldir(dt) {
    const hizK = (g.don > 0 ? .5 : 1) * (g.gucSure > 0 ? 1.8 : 1);
    for (const t in g.ordu) {
      const n = g.ordu[t]; if (!n) continue; const a = ASKER[t];
      if (a.sifa) g.yara = max(0, g.yara - a.sifa * min(n, 12) * dt * .55);
      vur[t] = (vur[t] ?? rast() * a.vurus) - dt * hizK; if (vur[t] > 0) continue; vur[t] += a.vurus;
      const hs = hedefler(a.menzil, a.yakin ? 2.4 : serit, !a.yakin), h = n * a.guc * guclen;
      if (!hs.length) { if (a.mermi && !a.alan && !a.delici) olay('bosAtis', { tip: t }); vur[t] = min(vur[t], a.vurus * .4); continue; }
      if (a.yakin) { olay('savur', { tip: t, o: hs[0] }); isabet(hs[0], h * .7, t); if (hs[1]) isabet(hs[1], h * .3, t); continue; }
      if (a.hucum) { olay('hucum', { tip: t, z: hs[0].z }); hs.slice(0, 5).forEach((o, i) => g.sonra(.35 + i * .06, () => isabet(o, h * (i ? .55 : 1), t))); continue; }
      if (a.delici) { olay('dalgaAt', { x: g.x }); for (const o of hs.slice(0, 8)) g.sonra(-o.z / 24, () => isabet(o, h / min(3, hs.length) + h * .2, t)); continue; }
      const k = a.alan ? min(n, 3) : min(n, 9);
      for (let i = 0; i < k; i++) { const o = hs.find(q => q.can + max(0, q.kalkan || 0) - q.bek > 0) || hs[i % hs.length]; o.bek += h / k; g.mermi.push({ id: ++kimlik, tip: a.mermi, a: t, x: g.x + (i - (k - 1) / 2) * .34, z: -.6 - rast() * .8, o, h: h / k, alan: a.alan, hiz: a.alan ? 15 : 27, y: 1, t: 0 }); }
      olay('atis', { tip: t });
    }
  }

  // ---- bölüm akışı ----
  function dalgaKoy(o, z) {
    const n = o.n || 1, dz = o.dizi || 'sira';
    for (let i = 0; i < n; i++) {
      let x = o.x ?? 0, y = z; const k = min(n, o.en || 4), c = i % k, s = floor(i / k);
      if (dz === 'sira') { x += (c - (min(k, n - s * k) - 1) / 2) * 1.15; y -= s * 1.5; }
      else if (dz === 'v') { const j = ceil(i / 2) * (i % 2 ? 1 : -1); x += j * 1; y -= abs(j) * 1.2; }
      else if (dz === 'yan') { const y2 = i % 2 ? 1 : -1; x = y2 * (o.gen || 7.5); y += -floor(i / 2) * 2.6; }
      else if (dz === 'zikzak') { x = (i % 2 ? 1 : -1) * 2.1 + (o.x || 0); y -= i * 2.3; }
      else if (dz === 'tek') { x = [-2.6, 0, 2.6][(i + (o.k || 0)) % 3]; y -= i * 2; }
      else if (dz === 'sacik') { x = (rast() * 2 - 1) * 3; y -= rast() * n * .9; }
      g.dusman(o.dusman, max(-8, min(8, x)), y, { dizi: dz, eskortaMi: o.eskort && i % 2 === 0 });
    }
  }
  const YON = { on: [0, -30], sol: [-11, -13], sag: [11, -13], solon: [-3, -30], sagon: [3, -30] };
  function ekle(o) {
    const z = -(o.m - g.yol);
    if (o.tur === 'dalga') return dalgaKoy(o, z);
    if (o.tur === 'tehlike') { g.tehlike.push({ id: ++kimlik, yer: 1, t: rast() * 0, r: 1, oran: .06, ...o, z, vuruldu: 0 }); return; }
    if (o.tur === 'durak') { g.varlik.push({ id: ++kimlik, durak: o, tip: 'durak', x: 0, z, gizli: 9e9, can: 1, tam: 1, parla: 0 }); return; }
    const c = { ...o, z }; delete c.m; delete c.tur;
    if (o.can) c.can = o.can * z0; c.nesne = 1; if (o.tip === 'kapilar') { c.gizli = 9e9; } if (o.tur === 'guc') { c.tip = 'kure'; c.gizli = 9e9; }
    if (o.tip === 'madenci') c.tip = 'kafes', c.lav = 1;
    g.koy(c);
  }
  function durakBasla(v) {
    const d = v.durak; g.savunma = { d, w: -1, bekle: 1, v }; v.basladi = 1; if (d.koru) { g.koru = { ...d.koru, can: d.koru.can, tam: d.koru.can }; } olay('durak', d);
  }
  if (b.eskort) g.eskort = { ...b.eskort, tam: b.eskort.can, x: b.eskort.x || 0, z: -3 };
  const donustur = k => { const n = g.toplam(); if (k.carp) { const ek = min(k.sinir || 40, n * (k.carp - 1)); let en = 'okcu', m = -1; for (const t in g.ordu) if (!ASKER[t].ozel && g.ordu[t] > m) { m = g.ordu[t]; en = t; } g.askerEkle(k.asker || en, ek); } else if (k.arti) g.askerEkle(k.asker || 'okcu', k.arti); if (k.guc) gucTopla(k.guc); if (k.altin) { g.altin += k.altin; olay('altin', { x: g.x, z: 0, altin: k.altin }); } if (k.yol) for (const y of k.yol) akis.push({ ...y, m: y.m + g.yol, tur: y.tur }), akis.sort((p, q) => p.m - q.m); };
  const gucTopla = t => { olay('kure', { tur: t }); if (t === 'ofke') g.gucSure = 7; if (t === 'enerji') g.enerji = min(100, g.enerji + 50); if (t === 'kalkan') g.kalkan = max(g.kalkan, 5); if (t === 'sifa') g.yara = 0; };

  // ---- ana adım ----
  g.adim = dt => {
    if (g.bitti) return; g.sure += dt;
    for (let i = 0; i < isler.length; i++) if (isler[i][0] <= g.sure) { const f = isler.splice(i--, 1)[0][1]; f(); if (g.bitti) return; }
    for (const k of ['kalkan', 'don', 'tut', 'yavas', 'gucSure']) g[k] = max(0, g[k] - dt); for (const k in g.soguma) g.soguma[k] = max(0, g.soguma[k] - dt); g.enerji = min(100, g.enerji + dt * .8);
    if (g.orduZehir > 0) { g.orduZehir -= dt; g.yara += min(4, g.toplam() * .12) * dt; if (g.yara >= YARA) g.hasarAl(0, 'zehir'); if (g.bitti) return; }
    const mh = (g.tut > 0 ? 1.2 : g.yavas > 0 ? 4 : 15) * dt; g.x += max(-mh, min(mh, max(-SINIR, min(SINIR, g.hedef)) - g.x));
    // ilerleme
    g.durdu = !!g.savunma || !!(g.boss) || g.varlik.some(o => !o.oldu && ((o.dur && o.z >= -o.dur) || (o.durak && !o.bitti && o.z >= 0))) || g.yol >= g.uzunluk;
    if (!g.durdu) g.yol += g.hiz * dt; const kay = g.durdu ? 0 : g.hiz * dt;
    while (sira < akis.length && akis[sira].m - g.yol < 62) ekle(akis[sira++]);
    if (b.sis) g.gorus = .5 + .5 * Math.cos(g.sure * .55) > .45 ? 1 : .35;
    if (b.gokyuzu && g.yol > b.gokyuzu.bas && g.yol < b.gokyuzu.bit && (g.gokT = (g.gokT ?? 1) - dt) <= 0) { const q = b.gokyuzu; g.gokT = q.ara; g.uyar({ x: rast() < .55 ? g.x : (rast() * 2 - 1) * SINIR, r: q.r || 1, sure: 1.6, oran: q.oran || .06, gor: q.gor }); }
    // duraklı savunma
    const S = g.savunma;
    if (S) { const canli = g.varlik.some(o => o.dusman && !o.oldu);
      if (!canli && (S.bekle -= dt) <= 0) { S.w++; S.bekle = 1.3; if (S.w >= S.d.dalgalar.length) { S.v.bitti = 1; S.v.oldu = 1; g.savunma = null; olay('durakBitti', S.d); g.koruBitti = 1; } else { olay('dalga', { no: S.w + 1, top: S.d.dalgalar.length }); for (const q of S.d.dalgalar[S.w]) { const [x, z] = YON[q.yon || 'on']; g.sonra(q.t || 0, () => { for (let i = 0; i < q.n; i++) g.dusman(q.dusman, x + (q.yon?.length === 3 && q.yon !== 'on' ? 0 : ((i % 3) - 1) * 1.05 + (q.x || 0)), z - floor(i / (YON[q.yon || 'on'][0] ? 1 : 3)) * 1.7, { yon: q.yon || 'on', seritX: { sol: -2.7, sag: 2.7, solon: -2.7, sagon: 2.7 }[q.yon] }); }); } S.bekle = 1.5 + max(...S.d.dalgalar[S.w].map(q => q.t || 0)); } } }
    // varlıklar
    for (const o of g.varlik) {
      if (o.oldu) continue; o.parla = max(0, o.parla - dt); o.bek = max(0, o.bek - o.tam * dt * .8);
      if (o.durak) { o.z += kay; if (o.z >= 0 && !o.basladi) durakBasla(o); continue; }
      if (o.zehir > 0) { o.zehir -= dt; o.can -= o.zehirGuc * dt * 3; if (o.can <= 0) { yokEt(o); continue; } }
      if (o.don > 0) { o.don -= dt; if (o !== g.boss) { o.z += kay; continue; } }
      if (o === g.boss) { if (o.giris > 0) { o.giris -= dt; o.z += (BOSS[o.id2].z - o.z) * min(1, dt * 1.6); if (o.giris <= 0) olay('bossBasla', o); } else bossAdim(g, o, dt); continue; }
      if (o.dusman) {
        if (o.cik > 0) { o.cik -= dt; o.z += kay; continue; }
        const d = o.d, hk = o.sabit > 0 ? 0 : o.yavas > 0 ? .45 : 1; o.sabit = max(0, o.sabit - dt); o.yavas = max(0, o.yavas - dt);
        if (d.gizli) { const f = (g.sure + o.faz * .3) % 4; o.gizli = f > 2.7 ? .05 : 0; }
        const uyan = o.yon || o.cagrilan || o.z > -30; o.z += kay;
        if (!uyan) continue;
        if (d.dav === 'menzil') { const dz = -12.5; if (o.z < dz) o.z += min(dz - o.z, o.hiz * hk * dt); else o.z = max(dz, o.z - kay - dt * 2); o.x = max(-3, min(3, o.x + sin(g.sure * .8 + o.faz) * dt)); o.isT = (o.isT ?? 2) - dt * hk;
          if (o.isT <= 0 && o.z > -20) { if (d.is === 'iyilestir') { o.isT = 2.2; const y = g.varlik.filter(q => q.dusman && q !== o && !q.oldu && q.can < q.tam); y.slice(0, 3).forEach(q => { q.can = min(q.tam, q.can + q.tam * .45); }); olay('buyu', { o, y }); } else { o.isT = d.elit ? 2.4 : 3.6; olay('buyu', { o, y: [] }); g.uyar({ x: g.x, r: 1, sure: 1.4, oran: d.elit ? .09 : .055, gor: d.is === 'ates' ? 'meteor' : 'karanlik' }); } }
          continue; }
        if (d.dav === 'hucum') { if (!o.basla) { if (o.z > -22) { o.basla = 1; o.hx = max(-3, min(3, g.x + (rast() - .5) * 2 + (o.x > 0 ? .6 : -.6))); o.uy = 1.2; g.tehlike.push({ id: ++kimlik, x: o.hx, z: 0, r: .75, serit: 1, sure: 1.5, t: 0, oran: 0, gor: 'hucum', yok: 1 }); } else if (g.durdu) o.z += 5 * dt; continue; } o.x += (o.hx - o.x) * min(1, dt * 4); if ((o.uy -= dt) > 0) { o.z -= kay; continue; } o.z += o.hiz * hk * dt; }
        else {
          const uc = d.dav === 'uc'; let hx = g.koru ? (o.seritX ?? max(-3, min(3, o.x))) : g.x + (g.eskort && o.eskortaMi && g.eskort.can > 0 ? g.eskort.x - g.x : 0) + sin(o.faz * 5) * .8;
          if (uc) hx = g.x + sin(g.sure * 2 + o.faz) * 2.4;
          const yatay = o.z > -13 || o.yon ? (o.yon && abs(o.x) > 3.4 ? 4 : uc ? 3 : kolay ? 1 : 1.6) : 0, dx = hx - o.x; o.x += sign(dx) * min(abs(dx), yatay * hk * dt * (o.hiz > 4 ? 1.7 : 1));
          const tut2 = o.yon && abs(o.x) > 5 ? .35 : 1; o.z += o.hiz * hk * tut2 * dt;
          if (d.ag && !o.agAt && o.z > -13) { o.agAt = 1; g.uyar({ x: g.x, r: 1.1, sure: 1.3, oran: .02, gor: 'ag', etki: 'yavas' }); }
        }
        const E = g.eskort;
        if (E && E.can > 0 && o.z > E.z - .7 && abs(o.x - E.x) < 1.2) { E.can -= d.hasar; olay('eskortHasar', o); o.oldu = 1; o.can = 0; olay('oldu', o); if (E.can <= 0) { son('yenilgi', E.ad + ' yok edildi.'); return; } continue; }
        if (o.z >= -.5) {
          if (g.koru && abs(o.x - g.x) > 1.7) { if (o.z < 2) continue; g.koru.can -= d.hasar; olay('koruHasar', o); o.oldu = 1; o.can = 0; olay('oldu', o); if (g.koru.can <= 0) { son('yenilgi', g.koru.ad + ' düştü.'); return; } continue; }
          if (d.dav === 'hucum' && abs(o.x - g.x) > 1.35) { if (o.z > 5) { o.oldu = 1; } continue; }
          if (d.dav === 'uc' && abs(o.x - g.x) > 1.6) { if (o.z > 4) { o.oldu = 1; } continue; }
          if (d.agir) { o.z = -.9; if ((o.vurT = (o.vurT ?? .2) - dt * hk) <= 0) { o.vurT = 1.3; olay('dusmanVur', o); g.hasarAl(d.hasar * b.hasarK, o.tip, o); if (g.bitti) return; } continue; }
          if (d.patlar) olay('patla', { x: o.x, z: o.z, r: 2 }); if (d.zehir) g.orduZehir = min(5, g.orduZehir + 2.5);
          o.oldu = 1; o.can = 0; olay('carpti', o); g.hasarAl(d.hasar * b.hasarK, o.tip, o); if (g.bitti) return;
        }
        continue;
      }
      // nesneler
      o.z += kay + (o.akis || 0) * dt;
      if (o.gez) { o.faz = (o.faz || 0) + dt; o.x = o.x0 !== undefined ? o.x0 + sin(o.faz * o.gez) * (o.gezGen || 2.4) : (o.x0 = o.x, o.x); }
      if (o.tip === 'kapilar' && o.z >= 0) { const s = o.secenek.length === 1 ? (abs(g.x - (o.secenek[0].x || 0)) < .95 ? o.secenek[0] : null) : g.x < 0 ? o.secenek[0] : o.secenek[1]; o.oldu = 1; o.can = 0; if (s) { olay('kapiGec', { ...s, x: g.x, z: 0 }); donustur(s); } continue; }
      if (o.tip === 'kure') { if (o.z > -.7 && abs(o.x - g.x) < 1.2) { o.oldu = 1; gucTopla(o.guc); } }
      if (o.uret && o.z > -28) { o.ut = (o.ut ?? o.uret.ilk ?? 1.2) - dt; if (o.ut <= 0) { o.ut = o.uret.ara; const l = o.uret.tipler || [o.uret.tip]; o.us = (o.us || 0) + 1; if (g.varlik.filter(q => q.dusman && !q.oldu).length < 14 && (!o.uret.max || o.us <= o.uret.max)) { g.dusman(l[o.us % l.length], o.x * .8, o.z + .6, { cagrilan: 1, cik: .4 }); olay('uretti', o); } } }
      if (o.tip === 'kule' && o.z > -24 && o.z < -1) { o.at = (o.at ?? 1.2) - dt; if (o.at <= 0) { o.at = o.ara || 2.8; g.uyar({ x: g.x, r: .95, sure: 1.35, oran: o.oran || .045, gor: o.ates ? 'meteor' : 'oklar', kx: o.x, kz: o.z }); olay('kuleAt', o); } }
      if (o.z > 7) o.oldu = 1;
    }
    // koçbaşı kapıya vurur
    const E = g.eskort; if (E?.koc && !g.bitti) { const k = g.varlik.find(o => o.tip === 'kapi' && !o.oldu && o.z > -(o.dur + .4)); if (k) { E.z += (k.z + 2.2 - E.z) * min(1, dt); E.kt = (E.kt ?? 1) - dt; if (E.kt <= 0) { E.kt = 1.6; olay('koc', k); k.can -= k.tam * .045; k.parla = .2; if (k.can <= 0) yokEt(k); } } }
    if (g.bitti) return;
    // tehlikeler
    for (const t of g.tehlike) {
      if (t.yer) {
        t.z += kay; t.t += dt; if (t.gez) t.x = (t.x0 ??= t.x) + sin(g.sure * t.gez) * (t.gezGen || 2); const acik = !t.periyot || (t.t + (t.faz || 0)) % t.periyot < t.periyot * (t.oranAcik || .5); if (acik && !t.acik && t.z > -26) olay('tehlikeAc', t); t.acik = acik;
        const dz = t.derin ?? t.r; if (t.gor === 'bataklik') { if (abs(t.z) < dz && abs(t.x - g.x) < t.r + .3) g.yavas = .3; }
        else if (acik && !t.vuruldu && abs(t.z) < dz && abs(t.x - g.x) < t.r + .3) { t.vuruldu = 1; if (t.gor === 'mantar') g.orduZehir = min(5, g.orduZehir + 2); olay('tehlikeVur', t); g.hasarAl(oran(t.oran) * b.hasarK, t.gor, t); if (g.bitti) return; }
        if (t.z > 9) t.bitti = 1; continue;
      }
      t.t += dt; if (!t.patladi && t.t >= t.sure) { t.patladi = 1; if (!t.yok) olay('tehlikeVur', t);
        if (abs(t.x - g.x) < t.r + .2 && !t.yok) { if (g.kalkan <= 0) { if (t.etki === 'don') g.don = 2.6; if (t.etki === 'tut') g.tut = 1.4; if (t.etki === 'yavas') g.yavas = 2; } g.hasarAl(oran(t.oran) * b.hasarK, t.gor, t); if (g.bitti) return; } }
      else if (t.patladi && t.kalici) { if (t.t < t.sure + t.kalici) { if (abs(t.x - g.x) < t.r) g.orduZehir = max(g.orduZehir, .6); } else t.bitti = 1; } else if (t.patladi) t.bitti = 1;
    }
    saldir(dt); if (g.bitti) return;
    // mermiler
    for (const m of g.mermi) { m.t += dt; const o = m.o; if (o.oldu && !m.bos) { m.bos = 1; m.hx = o.x; m.hz = o.z; } const hx = m.bos ? m.hx : o.x, hz = m.bos ? m.hz : o.z, kz = hz - m.z, d = hypot(hx - m.x, kz); if (m.t0 == null) m.t0 = d; const ad = m.hiz * dt; m.ilerle = 1 - d / max(.1, m.t0); if (d <= ad + .3) { m.bitti = 1; if (m.alan) { olay('alanVur', { x: hx, z: hz, r: m.alan, tip: m.tip }); alan(hx, hz, m.alan, m.h * .8, m.a); } else if (!m.bos) isabet(o, m.h, m.a); if (g.bitti) return; } else { m.dx = (hx - m.x) / d; m.x += m.dx * ad; m.z += kz / d * ad; } if (m.t > 3) m.bitti = 1; }
    g.mermi = g.mermi.filter(m => !m.bitti); g.varlik = g.varlik.filter(o => !o.oldu); g.tehlike = g.tehlike.filter(t => !t.bitti);
    // boss girişi ve bitiş
    const canli = g.varlik.some(o => (o.dusman && o !== g.boss) || (o.zorunlu && !o.oldu));
    if (b.boss && !g.boss && !g.bossBitti && g.yol >= g.uzunluk && !canli) {
      const B = BOSS[b.boss.id], guc = max(8, orduGucu(g.ordu) * guclen), can = b.boss.sure * Math.sqrt(guc * (b.boss.beklenen || guc));
      g.boss = g.koy({ id2: b.boss.id, tip: 'boss', dusmanBoss: 1, x: 0, z: -34, can, asama: 0, sira: 0, bekle: 1, giris: 4.2, zayif: 0, sinirlar: B.asamalar, gen: 9, d: { buyuk: 1 }, poz(p) { this.pozAd = p; this.pozT = 0; } });
      olay('boss', g.boss);
    }
    if (g.boss && !g.bossBitti && !g.boss.giris > 0) { g.destekT = (g.destekT ?? 9) - dt; if (g.destekT <= 0) { g.destekT = 13; g.koy({ tip: 'fici', nesne: 1, x: (rast() - .5) * 5.4, z: -26, akis: 3.4, can: max(6, orduGucu(g.ordu) * .7), kazanc: 5 + floor(b.bolum / 8), asker: b.boss.asker || 'okcu' }); } }
    if (!b.boss && g.yol >= g.uzunluk && !canli && !g.savunma && sira >= akis.length && !g.varlik.some(o => o.tip === 'kapi' && o.son)) son('zafer');
    if (g.sure > 400) son('yenilgi', 'Süre doldu.');
  };
  g.ilerleme = () => { const S = g.savunma; return min(1, (g.yol / g.uzunluk) * (S ? .9 : 1)); };
  g.yildiz = () => { const k = g.kayip / max(1, g.toplanan + Object.values(b.baslangic).reduce((a, c) => a + c, 0)); return g.bitti !== 'zafer' ? 0 : k < .15 ? 3 : k < .4 ? 2 : 1; };
  return g;
}
