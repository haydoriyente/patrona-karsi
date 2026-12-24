# Patrona Karşı

Tek dokunuşla oynanan, tarayıcıda çalışan ofis macerası. Kurulum ve derleme yok: `index.html` doğrudan açılır.

- Oyna: https://haydoriyente.github.io/patrona-karsi/

## Test kısayolları

Adresin sonuna eklenir, sonra "Mesaiye başla"ya basılır.

| Ek | Ne yapar |
| --- | --- |
| `#hepsi` | Bölümler ekranındaki bütün kilitleri açar |
| `#bolum1` … `#bolum5` | O bölümden başlatır |
| `#patron1`, `#patron3`, `#patron5` | O bölümün patronuna götürür |
| `#final` | Son patronun dev haline götürür |

## Bölümler

1. Sokak: KURYE motoru ve uçan dolmuş, sonunda takım elbiseli patron
2. Metrobüs ve köprü: turnikeler, otobüs çatıları, sarı taksi
3. Marmaray: karanlık tünel, tren, sonunda kablolu patron
4. Vapur: dalgalı zemin, martılar, yunuslar, dolmuş
5. Ofis ve patron katı: uzaylı patron, dev hali ve bitiş filmi. Sonra oyun hızlanarak başa döner

## Dosyalar

| Dosya | Görev |
| --- | --- |
| `js/config.js` | Denge ayarları ve araç sürüşleri |
| `js/chapters.js` | Beş bölümün tarifi: süre, hız, engel kalıpları, araçlar, patron |
| `js/level.js` | Kalıp kurucuları ve jeton harfleri |
| `js/game.js` | Oyun kuralları |
| `js/fight.js` | Patron dövüşleri: can, saldırı sırası, hasar |
| `js/render.js` | Sahnenin ve göstergelerin çizimi |
| `js/street*.js`, `js/worlds/` | Bölüm dünyaları: arka plan, engeller, insanlar, platformlar |
| `js/vehicles.js` | Dolmuş, taksi, KURYE motoru, müşteriler, bölüm geçişi |
| `js/drinks.js`, `js/hero.js` | İçecekler, kahraman ve yangın tüpü |
| `js/boss/analyse.js` | Fotoğraftan yüz okuma (tamamen cihazda) |
| `js/boss/face.js`, `portrait.js`, `trace.js`, `pen.js` | Patronun çizilen yüzü: portre izleme, ifadeler, düzenleyici |
| `js/boss/monster*.js` | Üç patronun gövdesi, saldırılar, bitiş filmi |
| `js/audio*.js` | Müzik ve sesler (dosyasız, WebAudio) |
| `js/ui.js`, `js/save.js` | Menüler, bölümler, görevler, dükkân, kayıt |
| `vendor/` | MediaPipe yüz algılama (Apache 2.0) |

Fotoğraf hiçbir sunucuya gönderilmez ve kaydedilmez; yalnızca ondan çıkarılan çizim ölçüleri bu cihazda saklanır.
Yazı tipleri: Paytone One, Baloo 2 (SIL Open Font License).
