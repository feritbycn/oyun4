# Kuzey Birliği

Karlı bir geçitte geçen 3B okçu birliği oyunu. Fıçıları kır, okçuları birliğine kat, Buz Kralı'nı devir.

- **Oynamak için:** `index.html` dosyasını aç. Tek dosyadır, internet gerektirmez.
- **Kontrol:** Parmağını veya fareyi sağa sola sürükle; klavyede yön tuşları, mola için Esc.
- **Bölümler:** 20 bölüm. İlk 5 bölüm kolaydır.

## Klasörler

| Klasör | İçerik |
| --- | --- |
| `index.html` | Derlenmiş oyun |
| `android/` | Android Studio projesi (JDK 17, Gradle 8.9, SDK 35): `gradle :app:assembleDebug` |
| `kaynak/` | Oyunun kaynak kodu |

## Geliştirme

```
cd kaynak
npm install
npm run build
npm test
```

`npm run build` hem `index.html` dosyasını hem Android içindeki kopyayı yeniler. `npm test` 20 bölümü otomatik oyuncuyla oynatır. Zorluk ayarları `kaynak/sim.js` içindeki `ayar` fonksiyonundadır.

3B çizim için [three.js](https://threejs.org) (MIT lisansı) kullanılır.
