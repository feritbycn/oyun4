// Otomatik kayıt. Eski sürümün "kuzey2" anahtarı okunur ve korunur; bilinmeyen alanlar silinmez.
const bos = { v: 3, acilan: 1, yildiz: {}, altin: 0, ozel: [], secOzel: null, guc: ['okyagmuru', 'kalkan', 'sifa'], saldiri: 0, dayanik: 0, kayip: {}, gorulen: {}, sinema: {}, sandik: 0, rozet: false, altinKomutan: false, sonsuz: 0, ayar: { muzik: true, efekt: true, titresim: true, kalite: 'oto' }, reklam: { sayac: 0 } };
export function birlestir(eski, k2) {
  const o = { ...structuredClone(bos), ...(eski || {}) }; o.ayar = { ...bos.ayar, ...(eski?.ayar || {}) }; o.reklam = { ...bos.reklam, ...(eski?.reklam || {}) };
  const n = Math.min(20, Math.max(1, +k2 || 1));
  if (!eski && n > 1) { o.acilan = n; for (let i = 1; i < n; i++) o.yildiz[i] = 1; if (n > 10) o.ozel.push('buzokcu'); o.sinema.giris = 1; } // 1.0 / 2.0 kaydını taşı
  return o;
}
let ham = null, k2 = 1; try { ham = JSON.parse(localStorage.kuzey3 || 'null'); k2 = localStorage.kuzey2; } catch {}
export const K = birlestir(ham, k2);
export const kaydet = () => { try { localStorage.kuzey3 = JSON.stringify(K); } catch {} };
export const DUNYA_BITTI = d => (K.yildiz[(d + 1) * 10] || 0) > 0;
