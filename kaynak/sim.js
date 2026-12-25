// Oyun mantığı (görselden bağımsız). Koordinatlar: x -139..139, y 0 (uzak) .. 640 (birlik)
const { min, max, abs, sin, floor, sign } = Math;
export const SON_BOLUM = 20;

// Zorluk ayarları: ilk 5 bölüm özellikle kolay.
export function ayar(n) {
  if (n <= 5) return {
    kolay: true, ordu: 5, dalga: 4 + Math.ceil(n / 2), hiz: 54 + n * 2, ara: 3.1,
    dusman: () => [1, 2, 2, 3, 3][n - 1], dusmanCan: () => (n < 3 ? 1 : 2),
    ficiVar: () => true, ficiCan: w => 2 + floor(w / 2), kazanc: w => 4 + w % 3,
    temas: 3, kayip: 0, takip: 28, nisan: 100,
    kralCan: a => 40 + n * 20 + a * 24, tasAra: 3.6, tasHiz: 150, tasHasar: 6,
  };
  return {
    kolay: false, ordu: 2, dalga: 8 + floor(n / 2), hiz: 77 + n * 1.5, ara: 2.48 - n * .035,
    dusman: w => (w < 2 ? 3 : 4 + floor(n / 7)),
    dusmanCan: w => (w < 2 ? 3 : 3 + floor(n / 5) + floor(w / 4)),
    ficiVar: w => w % 2 === 0, ficiCan: w => (w < 2 ? 6 : 6 + w + floor(n / 2)), kazanc: w => 3 + w % 3,
    temas: 10 + floor(n / 5), kayip: 1, takip: 62, nisan: 64,
    kralCan: a => 80 + n * 12 + a * 21, tasAra: 1.85, tasHiz: 225, tasHasar: 18,
  };
}

export function yeniOyun(n, olay = () => {}) {
  const a = ayar(n);
  const g = { bolum: n, a, can: 100, ordu: a.ordu, x: 0, hedef: 0, sure: 0, yol: 0, nesne: [], ok: [], kral: null, bitti: false, ilerleme: 0 };
  let atis = 0, tas = .6, kimlik = 0;
  const ekle = (tip, x, y, can, kazanc = 0) => {
    const o = { id: ++kimlik, tip, x, y, can, tam: can, kazanc, parla: 0 };
    g.nesne.push(o); return o;
  };
  // Bütün dalgalar baştan yerleştirilir; uzaktan sis içinden yaklaşırlar.
  const son = 2.35 + (a.dalga - 3) * a.ara;
  for (let w = 0; w < a.dalga; w++) {
    const y = w === 0 ? 416 : w === 1 ? 259 : -30, t = w < 2 ? 0 : 2.35 + (w - 2) * a.ara;
    const serit = (w * 2 + n - 1) % 3;
    if (a.ficiVar(w)) ekle('fici', [-115, 0, 115][serit], y - a.hiz * t, a.ficiCan(w), a.kazanc(w));
    for (let i = 0; i < a.dusman(w); i++) {
      const s = (serit + 1 + i % 2) % 3;
      ekle('dusman', (s - 1) * 115 + (i % 3 - 1) * 16, y - 56 * floor(i / 2) - a.hiz * 1.28 * t, a.dusmanCan(w));
    }
  }
  const vur = (o, d) => {
    o.can -= d; o.parla = .09;
    olay('isabet', o);
    if (o.can <= 0) {
      if (o.tip === 'fici') g.ordu += o.kazanc;
      olay('yikildi', o);
      if (o === g.kral) { g.bitti = true; olay('zafer'); }
    }
  };
  g.adim = dt => {
    if (g.bitti) return;
    g.sure += dt;
    if (!g.kral) g.yol += a.hiz * dt;
    g.x += max(-dt * 610, min(dt * 610, g.hedef - g.x));
    g.ilerleme = min(1, g.sure / (son + 7));
    if (!g.kral && !g.nesne.length) { g.kral = ekle('kral', 0, -45, a.kralCan(g.ordu)); olay('kral', g.kral); }
    for (const o of g.nesne) {
      o.parla -= dt;
      if (o === g.kral) {
        o.y = min(253, o.y + 104 * dt); o.x = sin(g.sure * 1.6) * 98;
        if (o.y >= 250 && (tas -= dt) < 0) { tas = a.tasAra; olay('tas', ekle('tas', o.x, o.y, 1)); }
        continue;
      }
      o.y += dt * (o.tip === 'tas' ? a.tasHiz : o.tip === 'fici' ? a.hiz : a.hiz * 1.28);
      if (o.tip === 'dusman' && o.y > 335) o.x += sign(g.x - o.x) * min(abs(g.x - o.x), dt * a.takip);
      if (o.y >= 639 && o.tip !== 'fici') {
        if (o.tip === 'dusman' || abs(g.x - o.x) < 52) {
          g.can -= o.tip === 'tas' ? a.tasHasar : a.temas;
          g.ordu = max(2, g.ordu - a.kayip);
          olay('hasar', o);
        } else olay('iska', o);
        o.can = 0;
      }
      if (o.y > 693) o.can = 0;
    }
    if (g.can <= 0) { g.bitti = true; olay('yenilgi'); return; }
    if ((atis -= dt) <= 0) {
      atis = .165;
      let h = null, en = 1e9;
      for (const o of g.nesne) if (o.can > 0 && o.y > 0 && o.y < 641 && o.tip !== 'tas') {
        const p = abs(o.x - g.x) - o.y * .22; if (p < en) { en = p; h = o; }
      }
      const nisan = h && (abs(h.x - g.x) < a.nisan || h === g.kral || h.y > 526), k = min(g.ordu, 14);
      for (let i = 0; i < k; i++) {
        const dx = (i - (k - 1) / 2) * 7;
        g.ok.push({ x: g.x + dx, y: 612, v: nisan ? (h.x - g.x - dx) * 865 / max(100, 612 - h.y + 20) : dx * .45, d: i ? 1 : 1 + max(0, g.ordu - 14) });
      }
      olay('atis');
    }
    for (const s of g.ok) {
      s.y -= dt * 865; s.x += s.v * dt;
      for (const o of g.nesne) {
        const b = o === g.kral;
        if (o.can > 0 && o.tip !== 'tas' && (!b || o.y > 165) && abs(o.x - s.x) < (b ? 49 : 23) && abs(s.y - o.y + (b ? 45 : 19)) < (b ? 55 : 25)) {
          vur(o, s.d); s.y = -100; break;
        }
      }
      if (g.bitti) break;
    }
    g.nesne = g.nesne.filter(o => o.can > 0);
    g.ok = g.ok.filter(s => s.y > -20);
  };
  return g;
}
