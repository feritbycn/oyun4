# Kuzey Birliği 3.0

Beş krallık, 50 bölüm ve beş büyük boss içeren 3B mobil savaş oyunu. Sürükleyerek ilerle, fıçı ve kafesleri kır, ordunu büyüt, Karanlık İmparator'u devir.

- **Oynamak için:** `index.html` dosyasını aç. Tek dosyadır, internet gerektirmez.
- **Kontrol:** Sağa sola sürükle, yetenek düğmelerine dokun. Klavyede yön tuşları, 1-2-3 ve Esc.

## Klasörler

| Yol | İçerik |
| --- | --- |
| `index.html` | Derlenmiş oyun |
| `android/` | Android Studio projesi (JDK 17, Gradle 8.9, SDK 35): `gradle :app:assembleDebug` |
| `kaynak/bolumler/01.json … 50.json` | Her bölümün ayrı veri dosyası |
| `kaynak/tasarim.mjs` | Bölüm tasarım defteri; 50 JSON dosyasını üretir |
| `kaynak/savas.js`, `birimler.js`, `bosslar.js` | Savaş motoru, birim değerleri, boss yapay zekâsı |
| `kaynak/birlikler.js`, `nesneler.js`, `modeller.js` | 3B modeller, dokular ve parça animasyonları (hepsi kodla üretilir) |
| `kaynak/dunyalar.js`, `sahne.js`, `gok.js`, `sinema.js` | Ortamlar, çizim, gökyüzü, sinematikler |
| `kaynak/ses.js` | Müzik, ortam sesi ve efektler (anlık üretilir, ses dosyası yoktur) |
| `kaynak/harita.js`, `main.js`, `sablon.html` | Dünya haritası, oyun akışı, arayüz |
| `kaynak/kayit.js`, `reklam.js`, `sonsuz.js` | Otomatik kayıt, reklam kuralları, sonsuz savaş |

## Geliştirme

```
cd kaynak
npm install
npm run build   # index.html ve Android kopyasını yeniler
npm test        # veri, kazanılabilirlik, süre, boss, reklam ve kayıt testleri
npm run denge   # zorluğu otomatik oyuncularla yeniden ayarlar
```

Bir bölümü değiştirmek için JSON dosyasını düzenleyip `npm run build` çalıştır. `tasarim.mjs` çalıştırılırsa JSON dosyalarının üzerine yazar.

## Reklamlar

Reklam kuralları `kaynak/reklam.js` içinde hazırdır, ancak pakette reklam SDK'sı yoktur. Android tarafında `KuzeyReklam` adıyla bir `JavascriptInterface` eklenince reklamlar çalışır:

- `boolean hazir(String tur)`: `tur` değeri `gecis` veya `odullu`
- `void goster(String tur, int no)`: bitince sayfada `kuzeyReklamBitti(no, izlendiMi)` çağrılır

Köprü yoksa reklam düğmeleri görünmez ve oyun normal akar.

3B çizim için [three.js](https://threejs.org) (MIT lisansı) kullanılır.
