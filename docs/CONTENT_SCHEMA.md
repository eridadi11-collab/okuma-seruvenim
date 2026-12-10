# Paket şeması 1.0
Örnek: content/starter.json. Zorunlu: schemaVersion "1.0", packageId (benzersiz ASCII kimlik), title, grade 2, activities (1–1000). Her etkinlik: id, module, type, difficulty (1–5), prompt. stimulus, feedback, themeId (1–8) isteğe bağlı.
choice: options (2–6, farklı metinler) ve answer (sıfır tabanlı indeks).
order: target ve parts (sırayla doğru heceler); uygulama sırasını karıştırır.
write: target (tek Türkçe sözcük).
observe: stimulus (yetişkinle okunacak metin; puanlanmaz).
Paket başına etkinlik kimliği benzersiz olmalı. Schema değişirse yeni sürüm ve geçiş fonksiyonları eklenir. İçerik sürümü değiştiğinde yeni paket kimliği kullanın. Kalite inceleme bilgisi opsiyonel metadata.
