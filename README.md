# OKUMA SERÜVENİM · v0.6.0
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

## v0.2.2 — Şifreli yedekler
Veli → Profil, paket ve yedekleme yönetimi → Yedekleme ve aktarım. Yeni yedek dosyaları AES-256-GCM (128 bit doğrulama etiketi) ile şifrelenir. Parola PBKDF2-HMAC-SHA256, 600.000 tur, her dosyaya ayrı 128 bit rastgele salt ile anahtara dönüştürülür; 96 bit IV ayrı üretilir. En az 12 karakterli (v0.3.2 itibarıyla 6), yalnızca rakamlardan oluşmayan parola (v0.3.3 itibarıyla rakamlar da kabul edilir) ve tekrar girişi gerekir. Parola/PIN dosyada saklanmaz. Yanlış parola veya değiştirilmiş şifreli içerik geri yüklenmez. Eski açık JSON yedekleri uyarı ve açık onayla geri yüklenebilir. Mevcut IndexedDB kayıtları şifreli değildir; bu sürüm taşınabilir yedek dosyasını korur. Daha önce dışa aktarılan açık dosyalar otomatik şifrelenmez. Parola unutulursa uygulama dosyayı kurtaramaz.

## v0.2.3 — Güvenli profil yönetimi ve bildirimler
Profil silmek için veli modu, ilk onay, doğru veli PIN’i ve son onay gerekir. Kalıcı kayıt yazımı başarılı olmadan bellek durumu değiştirilmez. Sağ üst profil menüsü son 12 bildirimi, profil değiştirme, ayarlar ve Serüvenim kısayollarını gösterir. Yeni bildirim noktası açıldığında okunmuş sayılır. Tüm bildirimler ekranında daha eski kayıtlar görülebilir; rozetler ilgili karta, çalışma kayıtları ilgili takvim gününe bağlanır. Eski dijital/gözlem olaylarından geçmiş bildirimleri oluşturulur; tamamlanan serüvenlerin özeti bu sürümden itibaren kaydedilir. Yanıt sonrası alt eylem çubuğu görünür kalır; uzun metin gerektiğinde kaydırılabilir.

## v0.2.4 — Bildirim merkezi
Soru ve gözlem bazlı bildirimler kaldırıldı; yeni bildirimler yalnızca tamamlanmış serüven ve kazanılmış rozet için gösterilir. Sağ üst profil kartında kontrastlı zil ve bekleyen bildirim sayısı vardır. Menü açmak sayıyı değiştirmez; bildirimin bağlantısı başarıyla açıldığında o kayıt listeden kalkar. Rozetler ilgili koleksiyon kartına, serüvenler ilgili konuya özel tamamlanma özetine gider. Açılan bildirim kimlikleri profil bazlı saklanır ve şifreli yedeğe dahildir; gelişim geçmişi silinmez. Önceki sürümdeki açılmış menüler, tek tek tüketilmiş bildirim bilgisi içermediği için eski rozet ve serüvenler ilk geçişte listelenebilir.

## v0.2.5 — Sabit soru yerleşimi
Kelime Dedektifi ve Uzay Kelimeleri eşleştirme sorularında hedef, şıklar, başlık ve ilerleme çubuğu aynı DOM düğümlerinde kalır; yanıt ve tekrar sırasında yalnız durum güncellenir. Alt eylem alanı sorunun başından itibaren ayrılır ve sonraki etkinlik düğmesi cevap öncesinde pasiftir. Doğruluk ve tekrar geri bildirimi alt alanda özetlenir, ayrıntılı sözcük karşılaştırması şıkların altında kalır. Yanıta basınca otomatik kaydırma yapılmaz; uzun içerikler gerektiğinde elle kaydırılabilir.

## v0.2.6 — Tüm modüllerde sabit soru düzeni
10 çalışma alanında dört etkinlik türü (seçenek, hece sıralama, yazma ve yetişkin gözlemi) ortak sabit alt eylem alanını kullanır. Cevap öncesi sonraki düğmesi pasiftir; yanıt sonrası otomatik kaydırma yapılmaz. Başlık, okuma metni, seçenekler ve tamamlanmış form yerinde kalır. Uzun metinlerde ve küçük ekranlarda gerektiğinde öğrenci elle kaydırabilir.

## v0.2.7 — Terminoloji
Modül → Serüven → Adım. Bir adım, serüvendeki bir soru veya görevdir. Öğrenci ekranları, bildirimler, rozet açıklamaları, takvim ve veli raporları bu terimi kullanır. JSON `activities`, etkinlik kimlikleri, kayıt ve yedek şemaları geriye dönük uyumluluk için değişmedi. Özgün soruların metni değiştirilmedi.

## v0.2.8 — Üst üste binmeyen çalışma ekranı
Soru ve seçenekler kaydırılabilir ayrı bir üst bölgede, ayrıntılı geri bildirim ve sonraki adım düğmeleri ayrı iki alt bölgede tutulur. Geri bildirim alt çubuğun altında kalmaz; önceki yinelenen kısa durum bandı kaldırıldı. Cevap değiştiğinde bölgelerin yüksekliği korunur. Uzun açıklamalar kendi alanında kaydırılır; soru otomatik kaymaz.

## v0.2.9 — Son şık görünürlüğü
Çalışma ekranı artık soru alanını sınırlı bir iç kaydırma kutusuna sıkıştırmaz. Geri bildirim ve düğmeler sorudan sonra normal akışta kalır; dar veya kısa ekranda gerekirse sayfanın tamamı kaydırılır. Kelime Dedektifi ve Uzay Kelimeleri’nde kısa şıklar ekran genişliğine göre yan yana dizilir; hedef kartı ve çevresindeki boşluklar sıkılaştırılır. Kullanıcının okuma yazı boyutu korunur. Yanıt sonrası otomatik kaydırma yoktur.

## v0.2.10 — Sabit sonraki adım ve kısa seçim düzeni
Kelime İnşası, Cümle Dedektifi ve diğer kısa seçimli adımlar, Kelime Dedektifi ile ortak sıkı kart ve seçenek ızgarasını kullanır. Alttaki geri bildirim alanı daha az yer kullanır; sonraki adım düğmesi soru alanından ayrılmış ve ekranda kalır. Genişliğe göre iki/üç sütun; dar ekranda bağımsız soru alanı kaydırılabilir, düğme kaybolmaz. Font tercihi korunur.

## v0.2.11 — Android JSON dosya seçimi
İçerik paketi dosya seçicisi veli ekranının yeniden çizilmesinden bağımsız çalışır. Sistem dosya seçicisi uygulamayı gizlediğinde veli oturumu yine kilitlenir. Seçilen dosya geçici olarak bellekte tutulur; doğru PIN ile yeniden girişten sonra denetim ekranı açılır. Açık onay olmadan paket yüklenmez. İptal veya başka ekrana geçiş bekleyen dosyayı temizler.

## v0.3.0 — Tablet ve arayüz düzeni
- Yatay çalışma ekranında hedef/metin ve seçenekler ayrı sütunlarda; geri bildirim ve düğmeler bağımsız bölgede. Dikeyde tek sütun.
- Serüvenim: genel bakış, rozetler, keşif haritası; veli panelinde dört yönetim alanı.
- Profil simgeleri ayrı seçim ekranında. İçerik ve kayıt biçimleri değişmedi.

## v0.3.1 — İçerik kalite revizyonu
- 107 yerleşik ve 100 isteğe bağlı adım korunur. 29 adımın içeriği düzenlendi; kimlikler değişmedi.
- Yüklü özgün genişleme paketi SHA-256 ile tam eşleşirse revizyon 2’ye yükseltilir; özel paketler değiştirilmez, kurulu olmayan genişleme paketi kendiliğinden eklenmez. Önceki yanıtlar olduğu gibi saklanır.
- Genel sözlük taraması ve uzman doğrulaması tamamlanmadığından içerik editoryal taslak durumunda kalır.

## v0.3.2 — Yedek parolası
Yedek parolasının alt sınırı 6 karakterdir; daha uzun parolalar da kabul edilir. Yalnızca rakamlardan oluşan parolalar kabul edilmez. Veli PIN’i, şifreli dosya biçimi ve önceki yedeklerle uyumluluk değişmedi. Daha uzun parolalar önerilir.

## v0.3.3 — Sayısal yedek parolaları
En az 6 karakterlik sayısal yedek parolaları da kabul edilir. Başında sıfır olan parolalar metin olarak korunur. Önceki parolalar geçerlidir; kısa sayısal parolalar daha kolay tahmin edilebilir, uzun ve karışık parolalar önerilir.

## v0.4.0 — Uyarlanabilir Öğrenme Motoru
Ana sayfadan Günlük Serüvenim: 12 adıma kadar, 3 küçük serüven, anlama ağırlıklı kişiselleştirilmiş plan. Aynı gün ilerleme saklanır; yeni gün için yeni plan hazırlanır. Veli → Gelişim raporları → Uyarlanabilir Öğrenme bölümünde öneriler, farklı adım kanıtı, tekrar eden yanıt örüntüleri ve önerilen düzey görülebilir. Mikrofon kullanılmaz; süre, yetişkin gözlemi ve öğretici tekrarlar uyarlama başarısına dahil edilmez. Bkz. docs/ADAPTIVE_LEARNING.md.


## v0.6.0 — Beceri Atölyeleri
Ana sayfa ve Çalışmalar üzerinden altı bağımsız atölye: Sözlük (60 adım, 6 düzey), Harf Merceği, Ek, Hece Laboratuvarı, Anlam Merceği, Kanıt (15'er adım, 3 düzey). Toplam 135 yeni adım; mevcut 107 serüven adımı ve dışarıdan yüklenen paketler değişmedi. İlk girişte animasyonlu öğretici, tekrar izleme, duraklatma, hız seçimi, ileri/geri, atlama; azaltılmış hareket tercihiyle otomatik oynatma kapalı. Rehberli ve bağımsız beş adımlık çalışmalar ayrı kayıtlanır, her adımın ilk cevabı saklanır. Doğrudan düzey seçilebilir. Sözlük Türkçe harf sıralamasını ve ortak öneki dikkate alır, kanıt çalışmasında yanıt ve kanıt birlikte değerlendirilir. Veli → Gelişim raporları ve Serüvenim → Keşif haritam atölye ilerlemesini gösterir. Yeni kayıtlar mevcut şifreli yedeklere dahildir. Atölyeler yerel ve çevrim dışı çalışır. İçerik editoryal olarak gözden geçirilmiştir; bağımsız dil uzmanı veya MEB onayı anlamına gelmez.
