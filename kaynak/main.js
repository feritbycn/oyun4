import { savasKur } from './savas.js'; import { ASKER, DUSMAN, GUC, BOSS } from './birimler.js'; import { BOLUMLER } from './bolumler/index.js'; import { sonsuzBolum } from './sonsuz.js';
import * as S3 from './sahne.js'; import { DUNYALAR } from './dunyalar.js'; import { K, kaydet, DUNYA_BITTI } from './kayit.js'; import * as Ses from './ses.js'; import * as Rk from './reklam.js'; import * as H from './harita.js'; import { GIRIS, DUNYA_SONU, sinemaOyna, sinemaBitir, sinemaAdim, sinemada, sinemaIlerle } from './sinema.js';
const { min, max, floor, ceil } = Math, $ = s => document.querySelector(s), simdi = () => performance.now() / 1000;
const DN = Object.keys(DUNYALAR); let durum = 'menu', g = null, b = null, bitisT = 0, zaman = 1, seciliGuc = [...K.guc], devamHakki = 1, odulCarpan = 1, sonOdul = 0, destek = {};
const ek = (ad, f) => window.addEventListener(ad, f);
const IK = { okyagmuru: '<path d="M7 3v11m0 0-3-3m3 3 3-3M14 6v11m0 0-3-3m3 3 3-3M20 3v9m0 0-2-2m2 2 2-2M5 20h15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>', meteor: '<circle cx="9" cy="15" r="6"/><path d="M13 9l7-7M16 12l6-6M10 6l5-5" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>', kalkan: '<path d="M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z"/>', dondurma: '<path d="M12 2v20M3.500 7l17 10M20.500 7l-17 10M9 3.500l3 3 3-3M9 20.500l3-3 3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>', takviye: '<circle cx="8" cy="7" r="3.500"/><path d="M1.500 20c0-5 3-7.500 6.500-7.500s6.500 2.500 6.500 7.500zM19 6v8m-4-4h8" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>', sifa: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>' };
const ik = k => `<svg viewBox="0 0 24 24" fill="currentColor">${IK[k]}</svg>`, ALT = '<svg class="alt" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#c98a1c"/><circle cx="10" cy="10" r="6.800" fill="#ffd35a"/></svg>';
const goster = d => { durum = d; document.body.dataset.durum = d; };
const kapat = () => { $('#pencere').hidden = true; }, pencere = (h, tur = '') => { $('#pencere').hidden = false; const k = $('#kart'); k.className = tur; k.innerHTML = h; k.scrollTop = 0; return k; };
let bannerT; const banner = (m, alt = '', ms = 2600) => { const e = $('#banner'); e.innerHTML = `<b>${m}</b>${alt ? `<span>${alt}</span>` : ''}`; e.hidden = false; e.getAnimations().forEach(a => a.cancel()); e.animate([{ opacity: 0, translate: '-50% -12px' }, { opacity: 1, translate: '-50% 0' }], 260); clearTimeout(bannerT); bannerT = setTimeout(() => e.hidden = true, ms); };

// ---- olaylar ----
const TANITIM = { kurt: 'Hızlıdır, yanlardan gelir.', kalkanli: 'Önce kalkanı kır.', orumcek: 'Ağı seni yavaşlatır.', saman: 'Diğerlerini iyileştirir, önce onu vur.', iskelet: 'Kumun altından çıkar.', akrep: 'Dokunuşu zehirler.', mumya: 'Bir kez yeniden kalkar.', atli: 'Kırmızı şeritten uzaklaş.', muhafiz: 'Ağır zırhlı ve kalkanlı.', cadi: 'Uzaktan ateş çağırır.', patlayan: 'Yaklaşmadan patlat.', demir: 'Zırhı hasarı azaltır.', ejder: 'Kılıç ulaşmaz, okçu gerekir.', golge: 'Çok hızlı hareket eder.', hayalet: 'Görünmezken vurulmaz.', olum: 'Ölenleri geri çağırır.', sovalye: 'Zırhlı ve hızlı hücum eder.', ates: 'Kalabalık gelir.', goblin: 'Hızlı ve kalabalık.', buzmuhafiz: 'Kralın çağırdığı muhafız.', fidan: 'Kristaller yok olana dek çoğalır.' };
function olay(ad, o) {
  S3.olay(ad, o);
  if (ad === 'zafer' || ad === 'yenilgi') { bitisT = ad === 'zafer' ? (b.boss ? .6 : 1.5) : .9; durum = 'bitis'; Ses.cal[ad](); Ses.titret(ad === 'zafer' ? [40, 40, 90] : 120); }
  else if (ad === 'durak') banner(o.koru ? `${o.koru.ad} savunması` : 'Düello', `${o.dalgalar.length} ${o.koru ? 'dalga' : 'komutan'} geliyor`); else if (ad === 'dalga') banner(b.gorev === 'duello' ? DUSMAN[g.savunma.d.dalgalar[o.no - 1][0].dusman].ad : `Dalga ${o.no} / ${o.top}`, '', 1800); else if (ad === 'durakBitti') banner(o.koru ? `${o.koru.ad} güvende` : 'Komutanlar yenildi');
  else if (ad === 'boss') { Ses.muzik('boss', b.ortam); $('#bossAd').textContent = BOSS[o.id2].ad; $('#bossGiris').hidden = false; $('#bossGiris').animate([{ opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, offset: .18 }, { opacity: 1, scale: 1, offset: .82 }, { opacity: 0, scale: .97 }], 4000).onfinish = () => $('#bossGiris').hidden = true; $('#kralBar b').textContent = BOSS[o.id2].ad; $('#kralBar i').innerHTML = '<u></u>' + o.sinirlar.map(s => `<s style="left:${s * 100}%"></s>`).join(''); }
  else if (ad === 'asama' && o.asama) banner(`Aşama ${o.asama + 1}`, { buzkral: ['Kral hızlandı', 'Buz muhafızları geliyor'], agac: ['Kristalleri kır, yoksa iyileşir', 'Dev köklerini saldı'], akrepimp: ['Küçük akrepler çağırıyor', 'Akrep öfkelendi'], lavejder: ['Sağ kanadı hedef al', 'Göğsü açık, oraya vur'], imparator: ['Karanlık askerler geliyor', 'Diğer bossların gücünü kullanıyor', 'Zırhı parçalandı'] }[o.id2][o.asama - 1], 2800);
  else if (ad === 'bossBasla' && o.id2 === 'lavejder') banner('Sol kanadı hedef al', 'Parlayan noktanın hizasında dur');
}
const tanit = () => { for (const o of g.varlik) if (o.dusman && o.z > -34 && TANITIM[o.tip] && !K.gorulen[o.tip]) { K.gorulen[o.tip] = 1; banner(DUSMAN[o.tip].ad, TANITIM[o.tip], 3000); break; } };

// ---- bölüm başlatma ----
const bolumAl = n => n <= 50 ? BOLUMLER[n - 1] : sonsuzBolum(n);
const donat = () => { const e = { ...destek }; if (K.secOzel && b.bolum > 5) e[K.secOzel] = (e[K.secOzel] || 0) + 3 + floor(b.bolum / 12); return { ek: e, saldiri: K.saldiri, dayanik: K.dayanik }; };
function hazirla(n) {
  b = bolumAl(n); g = savasKur(b, donat(), olay); S3.ortamSec(b); S3.savasSahne(g); devamHakki = 1; odulCarpan = 1; zaman = 1; kapat(); goster('hazir'); hudS = ''; $('#kralBar').hidden = $('#banner').hidden = $('#bossGiris').hidden = true; Ses.muzik(b.boss ? DN[floor((min(50, n) - 1) / 10)] : b.muzik, b.ortam);
  $('#hzDunya').textContent = n > 50 ? 'Sonsuz savaş' : `${DUNYALAR[b.dunya].ad}, bölüm ${n}`; $('#hzAd').textContent = b.ad; $('#hzGiris').textContent = b.giris; $('#bolumNo').textContent = n; $('#ilkIpucu').hidden = n > 2; gucSecCiz(); destekCiz();
}
function destekCiz() {
  const e = $('#destek'); e.innerHTML = ''; const kay = K.kayip[b.bolum] || 0;
  const dg = (m, f) => { const q = document.createElement('button'); q.innerHTML = m; q.onclick = f; e.append(q); };
  if (kay >= 3 && !destek.ucretsiz2) dg('Ücretsiz destek: +8 asker', () => { destek = { okcu: 5, kalkan: 3 }; Object.defineProperty(destek, 'ucretsiz2', { value: 1 }); hazirla(b.bolum); });
  if (Rk.odulluAcik(b) && Rk.hazir('odullu') && !destek.reklam) dg('Reklam izle: +6 okçu', async () => { if (await Rk.goster('odullu')) { destek = { ...destek, okcu: (destek.okcu || 0) + 6 }; Object.defineProperty(destek, 'reklam', { value: 1 }); hazirla(b.bolum); } });
}
function gucSecCiz() {
  const k = $('#gucSec'); k.hidden = b.bolum < 3 && !b.sonsuz; if (k.hidden) return; k.innerHTML = '<p>Üç yetenek seç</p><div></div>'; const l = k.querySelector('div');
  for (const ad in GUC) { const e = document.createElement('button'); e.innerHTML = ik(ad) + `<span>${GUC[ad].ad}</span>`; e.className = seciliGuc.includes(ad) ? 'secili' : ''; e.title = GUC[ad].tanim; e.onclick = () => { Ses.hazirla(); Ses.cal.tik(); if (seciliGuc.includes(ad)) { if (seciliGuc.length > 1) seciliGuc = seciliGuc.filter(q => q !== ad); } else { seciliGuc.push(ad); if (seciliGuc.length > 3) seciliGuc.shift(); } K.guc = [...seciliGuc]; kaydet(); gucSecCiz(); }; l.append(e); }
}
function basla() {
  if (durum !== 'hazir') return; Ses.hazirla(); Ses.muzik(b.boss ? b.dunya : b.muzik, b.ortam); goster('oyun'); const l = b.bolum < 3 && !b.sonsuz ? [] : seciliGuc, k = $('#gucler'); k.innerHTML = '';
  for (const ad of l) { const e = document.createElement('button'); e.dataset.g = ad; e.innerHTML = ik(ad) + '<i></i><b></b>'; e.setAttribute('aria-label', GUC[ad].ad); e.onpointerdown = q => { q.stopPropagation(); if (durum !== 'oyun') return; if (g.gucKullan(ad)) { Ses.titret(25); banner(GUC[ad].ad, '', 900); } else if (Rk.odulluAcik(b) && Rk.hazir('odullu') && g.soguma[ad] > 0 && !g.dolduruldu) { mola(); $('#kart .rk')?.focus(); } }; k.append(e); }
  if (b.bolum === 3 && !K.gorulen.guc) { K.gorulen.guc = 1; banner('Yeteneklerin açıldı', 'Alttaki düğmeler parlayınca dokun', 4200); }
}
// ---- ekranlar ----
function haritaAc(odak = min(K.acilan, 50), yumusak) {
  goster('menu'); g = null; kapat(); $('#banner').hidden = $('#kralBar').hidden = true; destek = {}; Ses.muzik('harita', null); H.haritaKur($('#harita'), (n, kilit) => { Ses.hazirla(); Ses.cal.tik(); if (kilit) banner('Bu bölüm kilitli', 'Önce ' + K.acilan + '. bölümü tamamla', 1600); else { destek = {}; hazirla(n); } }, id => S3.portre('b', id)); H.odakla(odak - 1, yumusak);
  $('#mAltin').innerHTML = ALT + K.altin; $('#mYildiz').textContent = '★ ' + Object.values(K.yildiz).reduce((a, c) => a + c, 0); $('#mSandik').hidden = !K.sandik; $('#mSandik').textContent = `Sandık aç (${K.sandik})`; $('#mSonsuz').hidden = !DUNYA_BITTI(4); $('#mSonsuz').textContent = 'Sonsuz savaş' + (K.sonsuz ? `, rekor ${K.sonsuz}` : ''); $('#mRozet').hidden = !K.rozet; $('#mOyna').textContent = K.acilan > 50 ? 'Bölüm 50' : 'Bölüm ' + K.acilan + ' oyna';
}
function ayarlar(geri) { const a = K.ayar, k = pencere(`<h2>Ayarlar</h2>${[['muzik', 'Müzik'], ['efekt', 'Ses efektleri'], ['titresim', 'Titreşim']].map(([q, m]) => `<label class="ayar"><span>${m}</span><input type="checkbox" data-a="${q}" ${a[q] ? 'checked' : ''}></label>`).join('')}<label class="ayar"><span>Düşük grafik (yavaş telefon)</span><input type="checkbox" data-a="kalite" ${a.kalite === 'dusuk' ? 'checked' : ''}></label><button class="ana">Tamam</button>`); k.querySelectorAll('input').forEach(e => e.onchange = () => { Ses.hazirla(); const q = e.dataset.a; if (q === 'kalite') { a.kalite = e.checked ? 'dusuk' : 'oto'; kaydet(); S3.boyut(); } else { a[q] = e.checked; kaydet(); Ses.ayarla(); if (q === 'titresim') Ses.titret(40); } }); k.querySelector('.ana').onclick = geri; }
const UCRET = s => 120 + s * 90, EN_SEV = 10;
function orduEkrani() {
  const k = pencere(`<h2>Ordu</h2><div class="para">${ALT}${K.altin}</div><div class="gel">${[['saldiri', 'Saldırı', 6], ['dayanik', 'Dayanıklılık', 4]].map(([q, m, y]) => `<button data-g="${q}" ${K[q] >= EN_SEV || K.altin < UCRET(K[q]) ? 'disabled' : ''}><b>${m} ${K[q]}</b><span>%${K[q] * y}${K[q] < EN_SEV ? ` → %${(K[q] + 1) * y}` : ''}</span><i>${K[q] >= EN_SEV ? 'En üst' : ALT + UCRET(K[q])}</i></button>`).join('')}</div><p>Boss ödülü askerlerden birini yanına al. 6. bölümden itibaren savaşa katılır.</p><div class="askerler"></div><button class="ana">Haritaya dön</button>`, 'genis');
  k.querySelectorAll('.gel button').forEach(e => e.onclick = () => { const q = e.dataset.g; K.altin -= UCRET(K[q]); K[q]++; kaydet(); Ses.cal.guc(); orduEkrani(); }); const l = k.querySelector('.askerler');
  for (const t in ASKER) { const a = ASKER[t], kilit = a.ozel && !K.ozel.includes(t), e = document.createElement(a.ozel ? 'button' : 'div'); e.className = (kilit ? 'kilit ' : '') + (K.secOzel === t ? 'secili' : ''); e.innerHTML = `<img alt=""><b>${a.ad}</b><span>${kilit ? `${a.ozel}. bölümdeki bossu yen` : a.tanim}</span>`; S3.portre('a', t, true).then(s => e.querySelector('img').src = s); if (a.ozel) { e.disabled = kilit; e.onclick = () => { K.secOzel = K.secOzel === t ? null : t; kaydet(); Ses.cal.tik(); orduEkrani(); }; } l.append(e); }
  k.querySelector('.ana').onclick = () => haritaAc();
}
function sandikAc(tur, bitince) { const m = tur === 'efsanevi' ? 420 : 180; K.altin += m; kaydet(); Ses.cal.sandik(); const k = pencere(`<h2>${tur === 'efsanevi' ? 'Efsanevi sandık' : 'Özel sandık'}</h2><div class="sandikR ${tur}"><i></i><u></u></div><p class="buyuk">${ALT}+${m}</p><button class="ana">Al</button>`, 'zafer'); k.querySelector('.ana').onclick = bitince; }
function mola() {
  if (durum !== 'oyun') return; goster('mola'); const rk = Rk.odulluAcik(b) && Rk.hazir('odullu') && !g.dolduruldu, k = pencere(`<h2>Mola</h2><p>${b.ad}. ${b.kazanma}.</p><button class="ana">Devam et</button>${rk ? '<button class="rk tam">Reklam izle: yetenekleri doldur</button>' : ''}<button data-k="y">Yeniden başla</button><button data-k="h">Harita</button><button data-k="a" class="tam">Ayarlar</button>`);
  const dv = () => { kapat(); goster('oyun'); Ses.hazirla(); }; k.querySelector('.ana').onclick = dv; k.querySelector('[data-k=y]').onclick = () => hazirla(b.bolum); k.querySelector('[data-k=h]').onclick = () => haritaAc(min(50, b.bolum)); k.querySelector('[data-k=a]').onclick = () => ayarlar(() => { durum = 'oyun'; mola(); }); if (rk) k.querySelector('.rk').onclick = async () => { if (await Rk.goster('odullu')) { g.soguma = {}; g.enerji = 100; g.dolduruldu = 1; } dv(); };
}
// ---- sonuç ----
function bitir() {
  goster('son'); const n = b.bolum, z = g.bitti === 'zafer'; if (!z) {
    K.kayip[n] = (K.kayip[n] || 0) + 1; kaydet(); const rk = devamHakki && Rk.odulluAcik(b) && Rk.hazir('odullu'), k = pencere(`<h2>Yenildin</h2><p>${g.neden || ''} ${K.kayip[n] >= 3 ? 'Bir sonraki denemede ücretsiz destek alabilirsin.' : b.boss ? 'Kırmızı alanlardan erken çık, parlayan noktaya nişan al.' : 'Önce fıçı ve kafesleri kır, sonra düşmana dön.'}</p>${rk ? '<button class="rk tam">Reklam izle: 12 askerle devam et</button>' : ''}<button class="ana">Tekrar dene</button><button data-k="h" class="tam">Harita</button>`, 'yenilgi');
    k.querySelector('.ana').onclick = () => { destek = {}; hazirla(n); }; k.querySelector('[data-k=h]').onclick = () => haritaAc(min(50, n)); if (rk) k.querySelector('.rk').onclick = async () => { if (await Rk.goster('odullu')) { devamHakki = 0; g.canlan(12); kapat(); goster('oyun'); } }; return;
  }
  const y = g.yildiz(), ilk = !K.yildiz[n], d = floor((n - 1) / 10), od = b.odul.altin + g.altin; K.kayip[n] = 0; let yeniAsker = null;
  if (b.sonsuz) K.sonsuz = max(K.sonsuz, n - 50); else { K.yildiz[n] = max(K.yildiz[n] || 0, y); K.acilan = max(K.acilan, min(51, n + 1)); }
  if (b.boss && ilk && n <= 50) { yeniAsker = BOSS[b.boss.id].odul; if (!K.ozel.includes(yeniAsker)) K.ozel.push(yeniAsker); K.secOzel = yeniAsker; if (n === 50) K.rozet = K.altinKomutan = true; }
  sonOdul = od; K.altin += od; const sandik = b.odul.sandik && (ilk || b.sonsuz) ? b.odul.sandik : null; Rk.zaferKaydet(K.reklam, b); kaydet();
  const rk = Rk.odulluAcik(b) && Rk.hazir('odullu'), k = pencere(`<h2>${b.boss ? BOSS[b.boss.id].ad + ' yenildi' : 'Zafer'}</h2><div class="yildizlar">${[1, 2, 3].map(i => `<span class="${i <= y ? 'dolu' : ''}">★</span>`).join('')}</div><p>${b.bitis}</p><div class="ozet"><span>${ALT}<b id="odA">+${od}</b></span><span>Ordu <b>${g.toplam()}</b></span><span>Yenilen <b>${g.oldurulen}</b></span></div>${yeniAsker ? `<div class="yeniA"><img alt=""><div><b>${ASKER[yeniAsker].ad} katıldı</b><span>${ASKER[yeniAsker].tanim}${n === 50 ? ' Sonsuz savaş, altın komutan ve zafer rozeti açıldı.' : ''}</span></div></div>` : ''}${rk ? '<button class="rk tam" data-r="x2">Reklam izle: altını ikiye katla</button><button class="rk tam" data-r="s">Reklam izle: özel sandık</button>' : ''}<button class="ana">${sandik ? 'Sandığı aç' : 'Devam'}</button><button data-k="h" class="tam">Harita</button>`, 'zafer');
  if (yeniAsker) S3.portre('a', yeniAsker, true).then(s => { const e = k.querySelector('.yeniA img'); if (e) e.src = s; });
  if (rk) { const x2 = k.querySelector('[data-r=x2]'), sn = k.querySelector('[data-r=s]'); x2.onclick = async () => { x2.disabled = true; if (await Rk.goster('odullu')) { K.altin += sonOdul; kaydet(); $('#odA').textContent = '+' + sonOdul * 2; } }; sn.onclick = async () => { sn.disabled = true; if (await Rk.goster('odullu')) { K.sandik++; kaydet(); sn.textContent = 'Sandık haritaya eklendi'; } }; }
  const ileri = harita => { const sonra = async () => { const s = b.sonsuz ? n + 1 : n < 50 ? n + 1 : null, sb = s && bolumAl(s); if (Rk.gecisGerekli(K.reklam, { b, sonraki: sb, zafer: true, savasta: durum === 'oyun', simdi: simdi() }) && Rk.hazir('gecis')) { K.reklam.sayac = 0; K.reklam.son = simdi(); kaydet(); await Rk.goster('gecis'); } destek = {}; if (harita || !s || (b.boss && !b.sonsuz)) haritaAc(min(50, s || n)); else hazirla(s); }; if (b.boss && n <= 50 && (ilk || !K.sinema['d' + d])) { K.sinema['d' + d] = 1; kaydet(); sinemaOyna(DUNYA_SONU(d), sonra); } else sonra(); };
  const cik = h => sandik ? sandikAc(sandik, () => ileri(h)) : ileri(h); k.querySelector('.ana').onclick = () => cik(false); k.querySelector('[data-k=h]').onclick = () => cik(true);
}
// ---- HUD ----
let hudS = '';
function hud() {
  if (!g) return; const n = g.toplam(), B = g.boss, kr = g.eskort || g.koru, s = [n, floor(g.yara), floor(g.ilerleme() * 100), B ? ceil(max(0, B.can) / B.tam * 300) : g.bossBitti ? 0 : -1, floor(g.enerji), ceil(Math.max(0, ...Object.values(g.soguma)) * 5), kr ? ceil(kr.can) : -1, durum].join(); if (s === hudS) return; hudS = s;
  $('#can b').textContent = n; $('#can').style.setProperty('--v', max(0, 1 - g.yara / 10)); $('#yol').style.setProperty('--v', g.ilerleme()); $('#kralBar').hidden = !B || g.bossBitti; if (B) $('#kralBar').style.setProperty('--v', max(0, B.can / B.tam));
  $('#koru').hidden = !kr || !!g.koruBitti; if (kr) { $('#koru span').textContent = kr.ad; $('#koru').style.setProperty('--v', max(0, kr.can / kr.tam)); }
  document.querySelectorAll('#gucler button').forEach(e => { const ad = e.dataset.g, p = GUC[ad], c = g.soguma[ad] || 0; e.style.setProperty('--c', c / p.bekleme); e.style.setProperty('--e', min(1, g.enerji / p.enerji)); e.className = c <= 0 && g.enerji >= p.enerji ? 'hazir' : ''; e.querySelector('b').textContent = c > 0 ? ceil(c) : ''; });
}
// ---- döngü ----
let son = 0, ort = 16, sayac = 0, tanT = 0;
function ilerlet(dt) {
  if (sinemada()) { sinemaAdim(dt); return; } if (durum === 'menu') return;
  if (g?.bossBitti) zaman += ((g.sure - (g.bossOlum ??= g.sure) < 1.1 ? .28 : 1) - zaman) * min(1, dt * 9); else zaman = durum === 'bitis' ? .5 : 1;
  if (durum === 'bitis' && (bitisT -= dt) <= 0) bitir();
  let k = durum === 'oyun' ? dt * zaman : 0; while (k > 0 && durum === 'oyun') { g.adim(min(k, 1 / 60)); k -= 1 / 60; }
  if (durum === 'oyun' && (tanT -= dt) < 0) { tanT = .4; tanit(); } S3.kur((durum === 'mola' ? 0 : dt) * zaman, durum); hud();
}
function kare(t) {
  requestAnimationFrame(kare); const ham = t - son; son = t; ilerlet(min(.07, max(0, ham / 1000))); if (durum !== 'menu' || sinemada()) S3.ciz();
  if (ham < 250 && durum !== 'menu') { ort += (ham - ort) * .05; if (++sayac > 70) { sayac = 0; if (ort > 24) { if (S3.coz() > .85) S3.cozAyarla(max(.85, S3.coz() - .3)); else if (S3.golgeBoy() > 800) S3.kalite.golgeDusur(); else S3.kalite.golgeKapat(); } } }
}
// ---- kontroller ----
let sur = null; const kis = v => max(-3.4, min(3.4, v)), alan = $('#sahne');
alan.onpointerdown = e => { if (sinemada()) return sinemaIlerle(); basla(); if (!g) return; try { alan.setPointerCapture(e.pointerId); } catch {} sur = [e.pointerId, e.clientX, g.hedef]; };
alan.onpointermove = e => { if (sur && sur[0] === e.pointerId && durum === 'oyun') g.hedef = kis(sur[2] + (e.clientX - sur[1]) * 12.5 / min(innerWidth, innerHeight * .62)); }; alan.onpointerup = alan.onpointercancel = () => sur = null;
$('#sAtla').onclick = sinemaBitir; $('#mola').onclick = mola; $('#mOyna').onclick = () => { Ses.hazirla(); hazirla(min(50, K.acilan)); }; $('#mOrdu').onclick = () => { Ses.hazirla(); orduEkrani(); }; $('#mAyar').onclick = () => ayarlar(() => haritaAc()); $('#mSonsuz').onclick = () => { Ses.hazirla(); hazirla(51 + K.sonsuz - (K.sonsuz % 10)); }; $('#mSandik').onclick = () => { Ses.hazirla(); K.sandik--; sandikAc('ozel', () => haritaAc()); }; $('#mArti').onclick = () => H.yak(1.25); $('#mEksi').onclick = () => H.yak(.8); $('#hzGeri').onclick = () => haritaAc(min(50, b.bolum)); $('#basla').onclick = basla; H.haritaKontrol($('#harita'));
ek('keydown', e => { if (e.key === 'Escape') { durum === 'oyun' ? mola() : sinemada() && sinemaBitir(); return; } if (durum === 'hazir' && (e.key === ' ' || e.key === 'Enter') && document.activeElement?.tagName !== 'BUTTON') basla(); if (e.key.startsWith('Arrow') && g && $('#pencere').hidden) { basla(); g.hedef = kis(g.hedef + (e.key === 'ArrowLeft' ? -1.15 : e.key === 'ArrowRight' ? 1.15 : 0)); } const i = +e.key - 1; if (durum === 'oyun' && i >= 0 && i < 3 && seciliGuc[i] && b.bolum > 2) g.gucKullan(seciliGuc[i]); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { mola(); Ses.durdur(); } else Ses.devam(); }); ek('resize', () => { S3.boyut(); if (durum === 'menu') H.odakla(min(50, K.acilan) - 1); });
// Android tarafı: arka plana geçiş ve geri tuşu
Object.defineProperty(window, 'state', { get: () => durum === 'oyun' ? 'play' : durum }); window.pause = () => { mola(); Ses.durdur(); }; window.geri = () => { if (sinemada()) { sinemaBitir(); return true; } if (durum === 'oyun') { mola(); return true; } if (durum !== 'menu') { haritaAc(b ? min(50, b.bolum) : undefined); return true; } if (!$('#pencere').hidden) { haritaAc(); return true; } return false; };
S3.boyut();
const acilis = () => { if (!K.sinema.giris) { K.sinema.giris = 1; kaydet(); sinemaOyna(GIRIS, () => { destek = {}; hazirla(1); }); } else haritaAc(); };
if (HATA_AYIKLA) { window.__t = { S3, Ses, H, K, ilerlet, hazirla, basla, haritaAc, orduEkrani, bitir, sinemaOyna, sinemaBitir, GIRIS, DUNYA_SONU, BOLUMLER, sonsuzBolum, get g() { return g; }, get durum() { return durum; } }; $('#yukle').remove(); }
else setTimeout(() => { acilis(); requestAnimationFrame(t => { son = t; kare(t); requestAnimationFrame(() => $('#yukle').remove()); }); }, 40);
