# Patrona Karşı

Tek dokunuşla oynanan, tarayıcıda çalışan ofis macerası. Kurulum ve derleme yok: `index.html` doğrudan açılır.

- Oyna: https://haydoriyente.github.io/patrona-karsi/
- Doğrudan patrona git (test için): https://haydoriyente.github.io/patrona-karsi/#patron

## Dosyalar

| Dosya | Görev |
| --- | --- |
| `js/game.js` | Oyun kuralları. Denge ayarları en üstteki `CFG` içinde |
| `js/level.js` | Engel ve jeton kalıpları |
| `js/street.js`, `street-back.js`, `street-props.js` | 1. bölüm: İstanbul sokağı, engeller, toplananlar |
| `js/drinks.js` | Iced latte, Americano ve matcha |
| `js/hero.js` | Kahraman ve yangın tüpü |
| `js/boss/analyse.js` | Fotoğraftan yüz okuma (tamamen cihazda) |
| `js/boss/face.js`, `portrait.js`, `trace.js`, `pen.js` | Patronun çizilen yüzü: portre izleme, ifadeler, düzenleyici |
| `js/boss/monster.js` | Ofis canavarı gövdesi ve saldırılar |
| `js/audio.js` | Müzik ve sesler (dosyasız, WebAudio) |
| `js/ui.js`, `js/save.js` | Menüler, görevler, dükkân, kayıt |
| `vendor/` | MediaPipe yüz algılama (Apache 2.0) |

Fotoğraf hiçbir sunucuya gönderilmez ve kaydedilmez; yalnızca ondan çıkarılan çizim ölçüleri bu cihazda saklanır.
Yazı tipleri: Paytone One, Baloo 2 (SIL Open Font License).
