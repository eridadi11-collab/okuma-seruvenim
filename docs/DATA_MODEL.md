# Veri modeli
IndexedDB: okuma-seruvenim / state / app. version, activeId, profiles[], packages[]. Profil UUID, takma ad, grade 2, createdAt, settings, events[] içerir. Dijital olay: activityId, module, at, correct, elapsedMs, response. Manuel gözlem: activityId, module, at, substitutions, omissions, additions, selfCorrections. Ayrı türler; karıştırılmaz. Yedek: format okuma-seruvenim-backup, version 1, state. Geri yükleme tüm yerel durumu değiştirir; onay gerekir. Tarayıcı verileri silinebilir; düzenli dışa aktarma önerilir.

## Veli PIN’i (v0.1.3)
Cihazda parentPin alanı; açık PIN saklanmaz, sadece tuz ve türetilmiş özet. Eski v1 verilerinde varsayılan null. PIN yedeğe dahil edilmez, geri yükleme cihazın mevcut PIN’ini korur. Unutulan PIN’i sunucu üzerinden sıfırlamak mümkün değildir. Verilerinizi düzenli yedekleyin.
