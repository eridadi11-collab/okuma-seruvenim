# v0.8.0 · Yeni atölyeler ve haftalık rapor

- Ek Dedektifi ile Afiş ve Tabela Atölyesi için 24’er adım ve iki öğretici eklendi. İlk okumadan sonra seçenekler açılır.
- Veli gözleminde ilk söylenen sözcük, harf veya ek ipucu, örnekten sonra yeniden okuma ve yalnızca onaylama ayrı kaydedilir.
- Haftalık rapor seçilen haftayı önceki haftayla karşılaştırır. Rapor ekranından günlük hayatta karşılaşılan bir sözcük de eklenebilir.
- Çevrim dışı çalışma, yedekleme ve Düzeltme Defteri yeni adımları destekler.

# v0.7.2 · Birleşik sürüm

- v0.6.1 kapsamındaki mavi Düzeltme Defteri, eski ilk yanıtları ve atölye sonuçlarını kullanır. Bir doğru çözümle kart kapanır. Yeni bir hata aynı kartı tekrar açar.
- v0.7.0 kapsamında Kendimi Kontrol Ediyorum atölyesi, öğretici, isteğe bağlı hece desteği ve PIN ile sözcük gözlemi eklendi.
- v0.7.1 kapsamında ekli sözcükler, hece karşılaştırmaları ve sözcük büyütme basamakları eklendi.
- v0.7.2 kapsamında yeni cümlede anlama, metinden kanıt seçme, cümle karşılaştırmaları ve anlam çalışmaları eklendi.
- Beş çalışma türünde 12'şer yeni adım var. Karışık tur her türden bir adım sunar. Öncelik henüz çözülmemiş adımlardadır.
- Normal serüvenlerde ilk denemeden sonra iki kez daha denenebilir. Tekrarlar ilk deneme sayısını, rozetleri ve tamamlanan serüvenleri değiştirmez.
- Yeni yedekler için arayüz altı rakam ister. Eski parolalar geri yükleme ekranında geçerlidir. Şifreleme biçimi ve profil kimlikleri korundu.
- Çevrim dışı dosyalar ve güncelleme bildirimi yeni sürüme taşındı.

# v0.6.0
- Altı yeni beceri atölyesi, 135 özgün adım; 60 Türkçe sözlük sıralama çalışması.
- Animasyonlu öğreticiler, rehberli/bağımsız çalışmalar, düzey seçimi, yeni içerik önceliği ve hatalı adım pekiştirmesi.
- Atölye ilk yanıtları, öğrenciye özel ilerleme, veli analizi, şifreli yedek uyumu.
- Çalışma alanı, geri bildirim ve kontrol düğmeleri ayrı bölgeler; mevcut modül ve içerik kimlikleri değişmedi.
- PWA çevrim dışı önbelleği ve uygulama sürümü v0.6.0.

# v0.4.0
- Günlük Serüvenim: 12 adıma kadar, anlama ağırlıklı, profile özel plan; yarım bırakılan günlük adımlar kayıt üzerinden sürdürülür.
- Uyarlanabilir Öğrenme Motoru: farklı ilk cevaplar, ihtiyaca göre alan ve zorluk, tekrar eden görev/cevap örüntüleri; veli raporunda açıklamalar.
- Profil, yedek, bildirim, içerik ve manuel çalışma uyumluluğu korunur.

# v0.3.3
- Yedek parolası en az 6 karakter olmak üzere yalnızca rakamlardan da oluşabilir. Veli PIN’i, şifreleme ve eski yedekler değişmedi.

# v0.3.2
- Yedek parolası için alt sınır 6 karakter; daha uzun parolalar geçerli. Şifreleme, PIN ve eski yedek uyumluluğu korunur.

# v0.3.1
- 207 adımda editoryal inceleme; 29 adımda hayalî sözcük, soru, seçenek veya açıklama revizyonu.
- Aynı adım/paket kimlikleri ve öğrenci geçmişi korunur. Tanınan özgün genişleme paketi güncellenir; özel paketlere dokunulmaz.
- Ses uyumu ve bilinen gerçek sözcük uyarıları güçlendirildi.

# v0.3.0
- Tablet yatay/dikey çalışma düzeni; sabit, çakışmayan geri bildirim ve işlem alanı.
- Serüvenim, veli paneli ve ayarlarda sadeleşme; ayrı profil simgesi seçimi.
- Mevcut içerik, ilerleme, bildirim, yedek ve paket akışları korunur.

# Değişiklikler
## 0.2.11
- Android dosya seçicisi veli ekranından bağımsız hale getirildi; kilitlenme sonrası doğru PIN ile seçilen JSON denetimine dönülür.
- Dosya seçimi ve paket yükleme ayrı kalır; açık onay zorunlu.
## 0.2.10
- Tüm modüllerde sonraki adım kontrolü ekranın altındaki bağımsız alanda sabit.
- Kelime İnşası ve Cümle Dedektifi dahil kısa seçimli sorularda ortak kompakt yerleşim.
## 0.2.9
- Soru alanındaki yükseklik sınırı ve iç kırpılma kaldırıldı; son şıklar geri bildirimin önünde, normal belge akışında kalır.
- Kelime Dedektifi ve Uzay Kelimeleri’nde daha az boşluk, genişliğe göre yan yana şıklar; okuma yazı boyutu korunur.
## 0.2.8
- Tüm çalışma modüllerinde soru, ayrıntılı geri bildirim ve düğmeler ayrı, üst üste binmeyen bölgelerde.
- Yanıt sonrası yinelenen kısa durum bandı kaldırıldı; geri bildirim ve sonraki adım aynı anda erişilebilir.
## 0.2.7
- Kullanıcı arayüzü terminolojisi: Modül → Serüven → Adım.
- Soru/görev sayıları, ilerleme etiketi, sonraki adım, bildirimler, rozetler, takvim ve veli raporları uyumlu hale getirildi.
- İçerik, kimlik ve veri şemaları korunur.
## 0.2.6
- Sabit soru ve alt eylem alanı 10 modüle, dört etkinlik türüne genişletildi.
- Yanıt sonrası başlık, metin, seçenek ve doldurulan form korunur; otomatik kaydırma kaldırıldı.
## 0.2.5
- Kelime Dedektifi ve Uzay Kelimeleri: hedef ve seçenekler yanıt veya tekrar sırasında yeniden oluşturulmaz.
- Alt eylem alanı baştan sabit ayrılır; otomatik geri bildirim kaydırması kaldırıldı.
- Mevcut çalışma kayıtları, içerikler ve bildirimler korunur.
## 0.2.4
- Tek soru/gözlem bildirimleri kaldırıldı; yalnız tamamlanan serüvenler ve kazanılan rozetler bildirilir.
- Tıklanan bildirim listeden düşer, kalıcı profil bazlı sayaç azalır; kayıtlar korunur.
- Serüvenler konuya özel ayrıntı sayfasına, rozetler ilgili karta yönlenir.
- Temaya uyumlu profil adı, kontrastlı zil ve sayısal bildirim rozeti.
## 0.2.3
- Profil silmede ilk onay, veli PIN doğrulaması, ikinci onay ve işlemsel kayıt.
- Sağ üst profil menüsü, profil bazlı kronolojik bildirimler, okunmamış işareti, ilgili rozet/takvim bağlantıları.
- Etkinlik sonunda sabit alt eylem çubuğu; tekrar dene ve sonraki etkinlik erişilebilir.
- Eski veri modeli sürümü, 107 etkinlik, 12 rozet, şifreli yedek uyumluluğu korunur.
## 0.2.2
- Varsayılan ve tek yeni yedek biçimi AES-256-GCM ile şifreli JSON.
- PBKDF2-SHA256 600.000 tur, rastgele salt/IV, ayrı yedek parolası; yanlış parola, bozulma ve biçim denetimi.
- Eski açık JSON yedeklerini uyarı ve onayla geri yükleme, mevcut cihaz PIN’ini koruma.
- 107 içerik, 48 simge, 12 rozet ve IndexedDB şeması değişmedi.
## 0.2.1
- İsteğe bağlı PWA sürüm güncellemesi; otomatik algılama, sağ üstte Güncelle ve ayarlarda elle kontrol.
- 48 profil simgesi; ilk 8 indeks ve kayıtlar korunur.
- Aylık Çalışma Takvimi, gün ayrıntısı, son 7 gün, bir sonraki rozet ve modül keşif haritası.
- 107 içerik, 12 rozet ve veri şeması değişmedi.
## 0.2.0
- Beş seviyeli uyarlama, yeni içerik önceliği, aralıklı pekiştirme ve sınırlı havuzda eski etkinlik dönüşü.
- Katalog, 40 yeni özgün örnek etkinlik (107 toplam); önceki kimlikler ve veri şeması korunur.
- İçerik kalite denetimi, sınırlı yerel sözcük listesi, aynı soru ve benzer hedef denetimi, eşleşme ve heceleme kontrolü; veli ön inceleme ve JSON rapor indirme.
- İki başlangıç etkinliğinde dilsel düzeltme; tüm içerikler uzman incelemesi bekliyor.
## 0.1.5
- Dört ana keşif alanı ve TYMM desteği; özgün SVG simgeler, sade ana ekran, daha büyük dokunma alanları ve yatay tablet yerleşimi.
- Yanlış yanıtta sözcük karşılaştırması, bir öğretici tekrar hakkı; ilk yanıt analizi ve rozet ölçütleri değişmez.
- Satır kılavuzu, anlık tema ve yazı ön izlemesi, yenilenen rozetler, öğrenci gelişim görseli ve veli paneli düzeni.
- 67 içerik, profiller, ayarlar, veli PIN’i ve veri şeması korunur.
## 0.1.4
- Öğrenci Serüvenim ekranı, 12 kişisel rozet, kazanım bildirimi ve çalışma sonunda yeni rozet özeti.
- Ölçütler farklı dijital etkinlik, doğru cevap ve ayrı günler; hız veya rekabet yok.
- Veli PIN koruması ve mevcut kayıtlar korunur. Rozetler geçmiş olaylardan hesaplanır.
## 0.1.3
- 6 haneli cihaz içi veli PIN’i, otomatik kilit, veli paneli ve PIN değiştirme.
- Öğrenci bazlı ayrıntılı gelişim, son yanlış cevaplar, gün bazlı sonuçlar, yönetim ve PDF yazdırma.
- Manuel okuma gözlemi için yetişkin PIN doğrulaması; gözlemsiz geçme seçeneği.
## 0.1.2
- Uygulama sürümü üst başlıkta görünür; Ayarlar ekranında da gösterilir.
- Arayüz sürümü tek bir APP_VERSION sabitinden alınır.
## 0.1.1
- Kelime Dedektifi ve Uzay Kelimeleri: hedef sözcük etiketli, renkli ve ayrı kartta gösterilir; seçenekler ayrı başlık altında sunulur. Yönergeler netleştirildi.
- Önceki etkinlik ve profil kimlikleri korunmuştur.
## 0.1.0
- İlk çalışan statik PWA prototipi; 67 özgün taslak etkinlik, 10 çalışma alanı.
- Profil, tema, uyarlama, JSON içe aktarma, yedek, gelişim ve manuel gözlem.
- Şema doğrulama, birim testleri, Pages dağıtım iş akışı.
