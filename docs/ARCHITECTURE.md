# Mimari ve sınırlar
Statik, bağımsız, derleme gerektirmeyen ES module PWA. `src/core` uygulama akışı, `src/ui` tasarım, `src/engines` saf fonksiyonlar, `src/storage` IndexedDB erişimi. İçerik JSON'dur.
- Paket kimliği + etkinlik kimliği kalıcı anahtar; eski içerikle aynı kimlik çakışması reddedilir.
- `registry.js`: modül/tema/etkinlik kayıtları; daha sonra yeni renderer ile etkinlik türü eklenebilir.
- `language.js`: Türkçe Unicode ve düzenli sözcükler için sınırlı hece önerisi; sözlük veya tam biçimbilim çözümleyici değildir.
- `validator.js`: programatik biçim denetimi, HTML ve geçersiz alan kontrolü. Dil/pedagoji hakemliği ayrıdır.
- `progress.js`: ilk cevap doğruluğu, son 12 denemeye göre öneri; en az 3 örnek toplanana dek yakın modülleri deneme. Bu kural pedagojik pilotla ayarlanacaktır.
- `db.js`: IndexedDB v1, durum sürümü 1, kayıt kuyruğu ve geri yükleme; çok sekmeli eşzamanlı düzenleme desteklenmez. Yedek alın.
- `sw.js`: sabit sürüme ait dosyaları önbelleğe alır; sürümde dosya listesi ve CACHE adı güncellenmelidir. İlk başarılı çevrim içi açılıştan sonra offline.
- Haricî bağımlılık ve uzaktan veri işleme yok.

- Veli erişim katmanı: parent.js, 6 haneli PIN için tuzlu PBKDF2-SHA256; cihaz içi, aşılabilir arayüz engelidir. Veli oturumu bellek içindedir, sekme gizlenmesinde veya 5 dakika işlemsizlikte kapanır.

- achievements.js: profil olaylarından türetilen 12 kişisel rozet ve öğrenci Serüvenim ekranı. Yetişkin gözlemleri ve süre rozet hesaplamasına dahil değildir. Eski kayıtlarla uyumlu, veri tabanı geçişi gerekmez.

v0.1.5: görsel simgeler ve çalışma grupları arayüz katmanındadır; modül kimlikleri değişmez. feedback.js sözcük farklılıklarını ve tek ilk-yanıt kaydını yönetir. Öğretici tekrar oturum içidir ve geçmiş olay modelini değiştirmez.

v0.2.0: quality.js, catalog.js ve progress.js bağımsız motorlardır. Katalog yerleşik paketleri listeler. Kalite denetimi ve veli yerel onayı paketi eklemeden çalışır. Tarihsel olaylar aynı etkinlik UID üzerinden okunur; daha önceki paket ve profil kayıtları silinmez.

## v0.4.0 — Uyarlanabilir Öğrenme Motoru
`adaptive.js` saf, açıklanabilir yerel karar fonksiyonlarını içerir. Her modül için en güncel 8 farklı karşılaştırılabilir dijital adım, örnek sayısı, doğru/yanlış dağılımı ve tekrarlanan görev/cevap örüntüleri kullanılır. Veli gözlemleri, süre ve öğretici tekrar puanlamaya katılmaz. Değişmiş eski sorular ve yüklü olmayan içerik uyarlama kanıtı olarak kullanılmaz. Eşikler standart test normları değil, pilot uygulamayla değerlendirilecek tasarım kurallarıdır.
`buildDailyPlan` bir sözcük çözümleme alanı ile iki anlama alanından, mevcut havuza göre 12 adıma kadar plan üretir. Yeni içerik öncelikli, uygun eski yanlışlar en az bir gün sonra pekiştirme için seçilebilir. `dailyPlanProgress` yalnızca günlük plana ait farklı ilk yanıtları sayar. Manuel modül seçimi ve yetişkin gözlemi korunur.


## v0.6.0 atölye katmanı
`workshop-content.js` sabit içerik kayıtlarını; `workshops.js` saf Türkçe sıralama, doğrulama, düzey önerisi ve analiz işlevlerini; `ui/workshops.js` animasyon, etkileşim ve çalışmayı yönetir. Main adaptörü ortak gezinme, kaydetme ve tema bileşenlerini sağlar. Atölye kimlikleri mevcut içerik şemasından ayrıdır. Servis çalışanı üç yeni modülü de önbelleğe alır.
