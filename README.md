# OKUMA SERÜVENİM · v0.2.1
**Her sözcük, yeni bir keşif.** Türkçede doğru ve anlayarak okumaya odaklanan, NOVA-07'den bağımsız deneysel eğitim platformu. İlk hedef 2. sınıf. TYMM temaları destekleyici içerik çerçevesidir.

## İlk çalıştırma
Node.js 22+ ve Python 3 ile `npm test` ardından `npm start`. Tarayıcıda http://localhost:8080 açılır. Dosyaya doğrudan çift tıklamak yerine HTTP sunucusu gerekir. Üretimde HTTPS kullanın.

## GitHub Pages
Yeni, bağımsız `okuma-seruvenim` deposu oluşturun; ZIP içindeki proje dosyalarını deponun köküne aktarın. Varsayılan dal main, Mevcut Pages ayarınız Deploy from a branch → main → /(root) ise değiştirmeden devam edin. Alternatif olarak GitHub Actions dağıtımı için dahil edilen CI iş akışını kullanabilirsiniz. Depoya öğrenci yedeği yüklemeyin. Bu paket yayımlanmış bir site değildir.

## Özellikler
10 çalışma alanı, 107 özgün örnek etkinlik, çoklu yerel profil, altı renk ve açık/koyu/sistem görünümü, okuma ayarları, JSON paket doğrulama, yedekleme ve geri yükleme, uyarlanabilir modül seçimi, yetişkin gözlem kaydı, yazdırılabilir gelişim özeti ve çevrim dışı önbellek.
Mikrofon, kamera, hesap, sunucuya öğrenci verisi gönderme yok. Gözlem, sesli okuma becerisini otomatik ölçmez. Uygulama içi etkinlik sonuçları bir klinik tanı veya normlu okuma puanı değildir. İçerik uzman incelemesinden geçmemiş taslak örneklerdir.

## Veli modu
Alt menüde Veli’ye girip ilk kullanımda 6 haneli PIN belirleyin. Ayrıntılı raporlar, PDF yazdırma, profil ve paket yönetimi PIN’le açılır. PIN cihazda saklanır ve yedekte bulunmaz. Bu yerel erişim engeli veri şifrelemesi değildir.

## Serüvenim (v0.1.4)
Öğrenci etkinlik doğruluğunu, farklı etkinlikleri, çalışma günlerini ve 12 kişisel rozeti PIN olmadan görebilir. Veli ayrıntılı analizleri PIN korumasında kalır. Rozetler geçmiş kayıtlardan hesaplanır; tekrar edilen aynı etkinlik farklı bir etkinlik sayılmaz.

## Tablet arayüzü (v0.1.5)
Dört ana keşif alanı ve destekleyici Türkçe Dünyası, tutarlı SVG simgeler, geniş dokunma alanları, yatay kısa seçenek yerleşimi, isteğe bağlı satır kılavuzu, tema ön izlemesi ve öğretici bir tekrar hakkı. İlk cevap kaydedilir; öğretici tekrar analiz ve rozetlere yeni olay eklemez. Veri şeması ve 67 içerik korunmuştur.

## İçerik altyapısı (v0.2.0)
67 başlangıç ve 40 yeni pilot etkinliği, katalog üzerinden yüklenir; ikisi de uzman incelemesi bekleyen editoryal taslaklardır. Veli modu → Profil, paket ve yedekleme yönetimi → İçerik kütüphanesi bölümünde yeni JSON paketini seçin, otomatik denetim sonucunu görüntüleyin, ardından bilinçli yerel onayla yükleyin. Yapısal/cevap eşleştirme hataları ve kesin yinelenen etkinlikler yüklemeyi engeller; sınırlı sözcük listesi, otomatik hece önerisi ve noktalama uyarıları elle incelenir. Otomatik denetim TDK sözlüğünün tam doğrulaması veya uzman onayı değildir. Katalog ve içerikler uygulama sürümüyle birlikte paketlenir; bağımsız otomatik senkronizasyon v0.2.2 hedefidir.

## v0.2.1 — Uygulama deneyimi
Kurulu PWA açılışta, yeniden çevrim içi olduğunda, görünür olduğunda ve görünürken beş dakikada bir güncellemeleri denetler. Yeni önbellek tamamen hazır olduğunda sağ üstte Güncelle görünür. Kullanıcı onayı ve yerel kayıt kuyruğunun tamamlanması sonrasında etkinleştirilir; aktif çalışma otomatik yeniden yüklenmez. v0.2.0 bu özelliği içermediğinden v0.2.1 ilk geçişinde uygulamanın bütün açık pencerelerini kapatıp yeniden açmak gerekebilir. Tek dosyalık demo PWA güncellemesini desteklemez. Çalışma Takvimi, Son 7 günüm, Keşif haritam ve Bir sonraki keşfim geçmiş verilerden hesaplanır. Profil simgeleri 48 adettir, eski indeksler korunur. 107 örnek etkinlik ve 12 rozet değişmedi.
