// Her boss kendi saldırı döngüsüne sahiptir. Bütün saldırılar g.uyar ile 1,2-2 sn önceden gösterilir.
// s: boss nesnesi, g: savaş. Dönen değer: sonraki saldırıya kadar bekleme (sn).
const r = (g, a, b) => a + g.rast() * (b - a), SINIR = 3.4;
const yakin = g => Math.max(-SINIR, Math.min(SINIR, g.x));

const YETENEK = {
  // --- Buz Kralı ---
  buzDalgasi(g, s) { s.poz('vur'); g.uyar({ x: yakin(g), r: 1.15, serit: 1, sure: 1.5, oran: .13, gor: 'buzdalga' }); return 2.6; },
  buzYagmuru(g, s) { s.poz('kaldir'); for (let i = 0; i < 3; i++) g.uyar({ x: i ? r(g, -SINIR, SINIR) : yakin(g), r: 1, sure: 1.5 + i * .35, oran: .09, gor: 'buztas' }); return 3; },
  dondur(g, s) { s.poz('kaldir'); g.uyar({ x: yakin(g), r: 1.6, sure: 1.7, oran: .04, gor: 'don', etki: 'don' }); return 2.8; },
  buzMuhafiz(g, s) { s.poz('kaldir'); g.cagir('buzmuhafiz', 3); return 3; },
  // --- Ağaç devi ---
  kok(g, s) { s.poz('vur'); const x = yakin(g); g.uyar({ x, r: .95, serit: 1, sure: 1.5, oran: .1, gor: 'kok' }); g.uyar({ x: x > 0 ? x - 2.7 : x + 2.7, r: .95, serit: 1, sure: 2, oran: .1, gor: 'kok' }); return 3.1; },
  sarmasik(g, s) { s.poz('kaldir'); g.uyar({ x: yakin(g), r: 1.4, sure: 1.6, oran: .05, gor: 'sarmasik', etki: 'tut' }); return 2.6; },
  fidan(g, s) { s.poz('kaldir'); g.cagir('fidan', 4); return 3; },
  // --- Akrep ---
  gomul(g, s) { s.poz('gomul'); s.gizli = 2.6; g.olay('gomul', s); s.hedefX = r(g, -2.4, 2.4); g.uyar({ x: yakin(g), r: 1.5, sure: 2, oran: .13, gor: 'kum' }); return 3.6; },
  zehir(g, s) { s.poz('kuyruk'); g.uyar({ x: yakin(g), r: 1.2, sure: 1.4, oran: .07, gor: 'zehir', kalici: 3.2 }); return 2.4; },
  kiskac(g, s) { s.poz('vur'); const y = g.x >= 0 ? 1 : -1; g.uyar({ x: y * 2, r: 1.9, serit: 1, sure: 1.7, oran: .15, gor: 'kiskac' }); return 2.8; },
  akrepler(g, s) { s.poz('kaldir'); g.cagir('akrep', 4); return 3; },
  // --- Ejderha ---
  puskurt(g, s) { s.poz('puskurt'); const y = g.x >= 0 ? 1 : -1; g.uyar({ x: y * 2.1, r: 1.8, serit: 1, sure: 1.6, oran: .13, gor: 'alev' }); g.uyar({ x: -y * 2.1, r: 1.8, serit: 1, sure: 3.4, oran: .13, gor: 'alev', zorla: 1 }); return 4.8; },
  havalan(g, s) { s.poz('uc'); s.havada = 6.4; g.olay('havalan', s); for (let i = 0; i < 6; i++) g.sonra(.7 + i * .75, () => !s.oldu && g.uyar({ x: i % 2 ? r(g, -SINIR, SINIR) : yakin(g), r: 1, sure: 1.35, oran: .08, gor: 'meteor' })); g.sonra(5.2, () => !s.oldu && g.uyar({ x: 0, r: 1.8, sure: 1.5, oran: .14, gor: 'sok' })); return 7.4; },
  kanat(g, s) { s.poz('vur'); g.uyar({ x: yakin(g), r: 1.2, serit: 1, sure: 1.4, oran: .11, gor: 'alev' }); return 2.4; },
  // --- İmparator ---
  kilic(g, s) { s.poz('vur'); const x = yakin(g); g.uyar({ x, r: 1.1, serit: 1, sure: 1.3, oran: .12, gor: 'kilic' }); return 2.2; },
  ciftKilic(g, s) { s.poz('vur'); const b = r(g, -1, 1); g.uyar({ x: b - 2.1, r: .95, serit: 1, sure: 1.5, oran: .12, gor: 'kilic' }); g.uyar({ x: b + 2.1, r: .95, serit: 1, sure: 1.5, oran: .12, gor: 'kilic' }); return 2.7; },
  karaAsker(g, s) { s.poz('kaldir'); g.cagir('golge', 4); return 3; },
  karanlik(g, s) { s.poz('kaldir'); for (let i = 0; i < 4; i++) g.uyar({ x: i % 2 ? r(g, -SINIR, SINIR) : yakin(g), r: 1.05, sure: 1.3 + i * .55, oran: .09, gor: 'karanlik' }); return 3.7; },
};
// aşamaya göre saldırı sırası
const DONGU = {
  buzkral: [['buzDalgasi', 'buzYagmuru', 'dondur'], ['buzYagmuru', 'buzDalgasi', 'buzDalgasi', 'dondur'], ['buzMuhafiz', 'buzYagmuru', 'buzDalgasi', 'dondur', 'buzDalgasi']],
  agac: [['kok', 'sarmasik', 'kok', 'fidan'], ['sarmasik', 'kok', 'fidan', 'kok'], ['kok', 'fidan', 'sarmasik', 'kok', 'kok']],
  akrepimp: [['zehir', 'kiskac', 'gomul'], ['gomul', 'zehir', 'akrepler', 'kiskac'], ['kiskac', 'zehir', 'gomul', 'zehir', 'akrepler']],
  lavejder: [['kanat', 'puskurt', 'kanat', 'havalan'], ['puskurt', 'kanat', 'havalan', 'kanat'], ['havalan', 'puskurt', 'kanat', 'kanat', 'puskurt']],
  imparator: [['kilic', 'ciftKilic', 'kilic'], ['karaAsker', 'kilic', 'ciftKilic', 'karanlik'], ['buzYagmuru', 'kok', 'zehir', 'puskurt', 'dondur', 'kiskac'], ['karanlik', 'ciftKilic', 'karaAsker', 'kilic', 'buzDalgasi', 'karanlik']],
};
export function bossAdim(g, s, dt) {
  s.gizli = Math.max(0, (s.gizli || 0) - dt); s.havada = Math.max(0, (s.havada || 0) - dt);
  if (s.don > 0) return;
  const oran = s.can / s.tam, a = s.sinirlar.filter(k => oran <= k).length;
  if (a !== s.asama) {
    s.asama = a; s.sira = 0; g.olay('asama', s);
    // Ağaç devi: koruyucu kristaller yok edilene kadar can yeniler
    if (s.id2 === 'agac') for (const y of [-1, 1]) g.koy({ tip: 'kristal', x: y * 2.7, z: -8.5, can: s.tam * .035, koruyucu: 1 });
    if (s.id2 === 'imparator' && a === 3) { g.olay('donusum', s); s.karanlik = 1; s.bekle = 2.5; }
  }
  if (s.id2 === 'agac' && g.varlik.some(o => o.koruyucu && o.can > 0)) s.can = Math.min(s.tam * (s.sinirlar[a - 1] ?? 1), s.can + s.tam * .008 * dt);
  // ejderhada hedef bölge aşamaya göre değişir: sol kanat, sağ kanat, göğüs
  s.zayif = s.id2 === 'lavejder' ? [-2, 2, 0][a] : 0;
  const hizli = (s.id2 === 'buzkral' && a >= 1) || (s.id2 === 'lavejder' && a >= 2) ? 1.3 : 1;
  const gez = s.id2 === 'agac' ? .5 : s.id2 === 'lavejder' ? .8 : 1.9, hx = s.hedefX ?? Math.sin(g.sure * .55 * hizli) * gez;
  s.x += (hx - s.x) * Math.min(1, dt * (s.gizli ? 3 : 1.6)); if (s.hedefX != null && !s.gizli) s.hedefX = null;
  if ((s.bekle -= dt * hizli) <= 0) { const d = DONGU[s.id2][a]; const ad = d[s.sira++ % d.length]; s.son = ad; s.bekle = YETENEK[ad](g, s) * g.bossAra; }
}
