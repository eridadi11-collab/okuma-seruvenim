# OKUMA SERÜVENİM · v0.1.3
**Her sözcük, yeni bir keşif.** Türkçede doğru ve anlayarak okumaya odaklanan, NOVA-07'den bağımsız deneysel eğitim platformu. İlk hedef 2. sınıf. TYMM temaları destekleyici içerik çerçevesidir.

## İlk çalıştırma
Node.js 22+ ve Python 3 ile `npm test` ardından `npm start`. Tarayıcıda http://localhost:8080 açılır. Dosyaya doğrudan çift tıklamak yerine HTTP sunucusu gerekir. Üretimde HTTPS kullanın.

## GitHub Pages
Yeni, bağımsız `okuma-seruvenim` deposu oluşturun; ZIP içindeki proje dosyalarını deponun köküne aktarın. Varsayılan dal main, Settings → Pages → Source → GitHub Actions. Dahil edilen CI iş akışı testlerden sonra Pages dağıtımı yapar. Depoya öğrenci yedeği yüklemeyin. Bu paket yayımlanmış bir site değildir.

## Özellikler
10 çalışma alanı, 67 özgün örnek etkinlik, çoklu yerel profil, altı renk ve açık/koyu/sistem görünümü, okuma ayarları, JSON paket doğrulama, yedekleme ve geri yükleme, uyarlanabilir modül seçimi, yetişkin gözlem kaydı, yazdırılabilir gelişim özeti ve çevrim dışı önbellek.
Mikrofon, kamera, hesap, sunucuya öğrenci verisi gönderme yok. Gözlem, sesli okuma becerisini otomatik ölçmez. Uygulama içi etkinlik sonuçları bir klinik tanı veya normlu okuma puanı değildir. İçerik uzman incelemesinden geçmemiş taslak örneklerdir.

## Veli modu
Alt menüde Veli’ye girip ilk kullanımda 6 haneli PIN belirleyin. Ayrıntılı raporlar, PDF yazdırma, profil ve paket yönetimi PIN’le açılır. PIN cihazda saklanır ve yedekte bulunmaz. Bu yerel erişim engeli veri şifrelemesi değildir.
