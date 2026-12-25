// Reklam kuralları. Kurallar saf fonksiyondur ve test edilir; gösterimi Android tarafındaki window.KuzeyReklam köprüsü yapar.
// Köprü: hazir(tur) -> boolean, goster(tur, no). Bitince window.kuzeyReklamBitti(no, izlendiMi) çağrılmalıdır. tur: 'gecis' | 'odullu'
export const EN_AZ_ARA = 120, HER = 3;
export const odulluAcik = b => !!b && b.reklam.odullu && b.bolum > 5;
// normal bölüm zaferinden sonra çağrılır; durum = { sayac, son }
export function zaferKaydet(durum, b) { if (b.bolum > 5 && !b.boss && b.reklam.gecis) durum.sayac++; }
export function gecisGerekli(durum, { b, sonraki, zafer, savasta, simdi }) {
  if (!zafer || savasta || !b || b.bolum <= 5 || b.boss || !b.reklam.gecis) return false; // ilk 5, yenilgi, boss zaferi
  if (sonraki?.boss) return false;                                                       // boss öncesi
  return durum.sayac >= HER && simdi - (durum.son ?? -1e9) >= EN_AZ_ARA;
}
let no = 0; const bekleyen = {};
if (typeof window !== 'undefined') window.kuzeyReklamBitti = (n, ok) => { bekleyen[n]?.(ok); delete bekleyen[n]; };
export const hazir = tur => { try { return !!window.KuzeyReklam?.hazir(tur); } catch { return false; } };
// Hazır değilse hemen false döner; oyun akışı hiçbir zaman beklemez.
export const goster = tur => new Promise(r => { if (!hazir(tur)) return r(false); const n = ++no; bekleyen[n] = r; setTimeout(() => window.kuzeyReklamBitti(n, false), 90000); try { window.KuzeyReklam.goster(tur, n); } catch { window.kuzeyReklamBitti(n, false); } });
