# Veri modeli
IndexedDB: okuma-seruvenim / state / app. version, activeId, profiles[], packages[]. Profil UUID, takma ad, grade 2, createdAt, settings, events[] içerir. Dijital olay: activityId, module, at, correct, elapsedMs, response. Manuel gözlem: activityId, module, at, substitutions, omissions, additions, selfCorrections. Ayrı türler; karıştırılmaz. Yedek: format okuma-seruvenim-backup, version 1, state. Geri yükleme tüm yerel durumu değiştirir; onay gerekir. Tarayıcı verileri silinebilir; düzenli dışa aktarma önerilir.

## Veli PIN’i (v0.1.3)
Cihazda parentPin alanı; açık PIN saklanmaz, sadece tuz ve türetilmiş özet. Eski v1 verilerinde varsayılan null. PIN yedeğe dahil edilmez, geri yükleme cihazın mevcut PIN’ini korur. Unutulan PIN’i sunucu üzerinden sıfırlamak mümkün değildir. Verilerinizi düzenli yedekleyin.

## v0.2.2 yedek zarfı
Yeni dosya formatı okuma-seruvenim-encrypted-backup, version 1, kdf PBKDF2-SHA256, iterations 600000, cipher AES-256-GCM, salt (16 bayt), iv (12 bayt), ciphertext (Base64, GCM etiketi dahil). Başlık AAD olarak doğrulanır. İçeride önceki version 1 yedek formatı bulunur; parentPin dışarıda bırakılır. Anahtar/parola kalıcı olarak saklanmaz. 20 MiB açık içerik ve 28 MiB dosya üst sınırı vardır. Eski açık yedeklerde açık uyarı verilir.

## v0.2.3 bildirim geçmişi
Profilde isteğe bağlı completedSessions[] (id, at, module, completed: 1–6) ve notificationsSeenAt tarih alanı. Eski profillere boş geçmiş ve null okunma tarihi eklenir. Etkinlik ve rozet bildirimleri mevcut olaylardan türetilir; yeni serüven özetleri tamamlandığında ayrı kaydedilir. Şifreli yedek tüm bu alanları içerir. IndexedDB şema sürümü 1 korunur.

## v0.2.4 bildirim tüketimi
Profilde isteğe bağlı dismissedNotificationIds[] alanı, tıklamayla başarıyla açılan badge-* ve session-* bildirimlerinin kalıcı kimliklerini saklar. Yeni bildirim sayısı filtrelenmiş listenin uzunluğudur; menü açmak tüketim sayılmaz. Önceki notificationsSeenAt alanı eski yedek uyumluluğu için kabul edilir, yeni sayaç bunu kullanmaz. Etkinlik ve gözlem olayları artık bildirim üretmez; öğrenme kayıtları korunur.

## v0.4.0 günlük serüven
Profilde isteğe bağlı `dailyPlan: {date, groups:[{module,reason,items}]}` kaydı: yerel tarih (YYYY-AA-GG), en çok üç farklı dijital modül ve en çok 12 benzersiz UID. Plan ilk açıldığında kaydedilir ve o gün değişmez; yüklü olmayan adımlar çıkarılır. Dijital olayda isteğe bağlı `dailyPlanDate` plan tarihini saklar; tekrar yanıt yeni olay oluşturmaz. İlerleme UID'ler üzerinden türetilir. Ertesi gün yeni plan için önceki yanıtlar kullanılır; eski çalışma olayları korunur. Eski v1 yedeklerde alanların olmaması geçerlidir. Şifreli yedek planı ve ilgili olayları içerir; veritabanı ve JSON içerik şeması değişmedi.


## v0.6.0 atölye geçmişi
İsteğe bağlı `profile.workshopProgress = {tutorials: string[], attempts: [...]}` alanında bağımsız ve rehberli ilk cevaplar (workshop, id, level, mode, correct, phase, at) tutulur. Kanıt hatasının türü answer/evidence/both, diğerlerinde null. Son 10.000 kayıt saklanır; eski profillerde alan yoksa boş kabul edilir. Mevcut events, günlük plan, paket şeması ve rozet ölçüleri değişmez. Yedek doğrulayıcısı alanı tanır.

## v0.7.2

`correctionBook` sürüm 1 kart listesi, kayıt sırasındaki ilk dijital sonuçlardan ve eski atölye kayıtlarından bir kez oluşturulur. Sonraki değişiklikler aynı profil anlık görüntüsüne yazılır. Anahtarlar serüven, eski atölye, yeni atölye ve hedefli sesli okuma için ayrıdır. Defter tekrarı yeni bir serüven, ilk cevap veya rozet olayı üretmez.

`readingLab` öğreticinin tamamlanma durumunu, son 10.000 dijital ilk denemeyi ve son 10.000 yetişkin gözlemini ayrı dizilerde saklar. Anlam ve kanıt seçimleri ile isteğe bağlı ipucu kullanımı ayrı alanlardadır. Hedefli gözlemler ilk ve yeni cümleye göre ayrılır. Yedek şeması mevcut sürüm 1 biçiminde geriye uyumludur.
