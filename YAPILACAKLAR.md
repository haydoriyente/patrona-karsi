# Yapılacaklar

Sürüm 3 (beş bölüm) oynandı ve beğenildi. Sıradaki işler, 25 Aralık 2026 notu:

- [ ] **Dükkâna yeni özellikler ekle.** Şu an dört ürün var (Demli çay, Ağır zımba, Güçlü mıknatıs, Hazır klasör). Hepsi toplam 4.300 jetona bitiyor, sonra jeton harcanacak yer kalmıyor. Haydar hepsini aldı, 2.262 jetonu boşta.
- [ ] **Yeni görevler ekle.** Şu an 22 görev var, aynı anda üçü görünüyor.

## Yapıldı

- [x] **"Arkadaşına gönder" düğmesi** (25 Aralık 2026). Ana menüde sol üstte. Telefonun paylaşım ekranını açar, açılamazsa linki kopyalar. Link hep temizdir, arkadaş sıfırdan başlar.

## Yapılmayacak

- **"Sıfırdan başla" düğmesi:** Bütün ilerlemeyi yanlışlıkla silmeye yol açabilir (Haydar'ın kararı, 25 Aralık 2026).

## Kodda dikkat

- Dükkân: `js/save.js` içindeki `UPGRADES`, etkileri `js/game.js` içinde `up('…')` ile okunur.
- Görevler: `js/save.js` içindeki `M` listesi. Oyuncu kaydı görevin sırasını tutar, bu yüzden yeni görevler listenin **sonuna** eklenmeli. Araya eklenirse telefondaki ilerleme karışır.
