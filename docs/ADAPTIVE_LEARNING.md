# v0.4.0 — Uyarlanabilir Öğrenme Motoru

## Eğitim hedefi
Hız yerine doğru sözcük çözümleme ve okuduğunu anlama. TYMM destekleyici alan, yetişkin okuma gözlemleri ayrı. Mikrofon, ses kaydı, otomatik tanı ve sunucu analizi yok.

## Karar kuralları
- Her ana modülde son 8 farklı, yüklü ve karşılaştırılabilir dijital adımın en güncel ilk cevapları.
- 0–2 farklı adım: alanı tanıma, başlangıç düzeyi 1.
- En az 3 farklı adım, en az 2 yanlış ve %70'in altında doğruluk: pekiştirme önceliği; yakın zorluk medyanından bir düzey aşağı.
- En az 5 farklı adım ve %85 veya üzerinde doğruluk: bir üst düzey; diğer durumlarda medyan düzey korunur. Düzey aralığı 1–5.
- Aynı kategoride en az iki farklı yanlış adım varsa görev/cevap örüntüsü gösterilir. Sözcük seçimi benzerliği yalnızca dijital çeldiricinin biçimini gösterir; gerçek okuma hatasının nedeni değildir. Ek, hece, cümle ve metin görevleri ayrı alanlarda değerlendirilir. Mevcut içerik etiketleri varsa çıkarım, neden-sonuç, açık bilgi ve benzeri başlıklardan yararlanılır.
- Önce pekiştirme ihtiyacı, sonra yeterli veri olmayan alanlar ve daha az yakın zamanda çalışılan alanlar. Çözülmemiş benzer düzeydeki adımlar öncelikli. Yanlış cevaplı bir adım en az 24 saat sonra, uygun durumda tekrar seçilebilir; havuz küçülürse önceki adımlar tekrar kullanılabilir.

## Günlük plan
Normal içerik havuzunda 3 küçük serüven, her biri 4 adım: bir çözümleme, iki cümle/metin anlama alanı. Havuz küçükse 12'den az adım olabilir. Başlatılmadan önce plan ön izlemesi, açıldığında saklanan sabit plan; yarım kalırsa kaydedilmiş ilk cevaplar tekrar sayılmaz. Doğru yanıt zorunluluğu veya süre sınırı yok. Manuel çalışmalara ve gözlemlere erişim devam eder. Yetişkin gözlemi zorunlu plan adımı değildir.

## Sınırlar
Kurallar öğretimsel başlangıç önerileridir; deneysel olarak doğrulanmış ölçme modeli veya standart okuma değerlendirmesi değildir. Gerçek sesli okuma performansı bu uygulama tarafından ölçülmez. Öğretmen/veli geri bildirimi ve gerçek kullanım pilotuyla eşikler iyileştirilebilir. Yeni içerik eklenmedi, v0.3.1 kalite revizyonu ve isteğe bağlı 100 adımlık paket korundu.
