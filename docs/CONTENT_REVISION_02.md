# OKUMA SERÜVENİM – v0.3.1 İçerik Kalite Revizyonu
Tarih: 11.12.2026

## Kapsam
| Paket | Adım | Revize |
| --- | ---: | ---: |
| Başlangıç (starter) | 67 | 10 |
| Pilot 01 | 40 | 6 |
| İsteğe bağlı Genişleme 01 | 100 | 13 |
| Toplam | 207 | 29 |

Yeni adım eklenmedi; paket ve adım kimlikleri, tür, modül ve zorluk düzeyleri korundu.
Genişleme 01 uygulamayla otomatik kurulmaz.

## Revize edilen adımlar
- Başlangıç: a017–a023, a031, a035, a049.
- Pilot: p010–p012, p019, p027, p039.
- Genişleme: exp01-031–037, exp01-039, exp01-040, exp01-052, exp01-058, exp01-087, exp01-090.

## Editoryal denetim
- Hayalî sözcükler: bilinen gerçek sözcükler (örn. met) çıkarıldı. Büyük/küçük ünlü uyumu bu alıştırmalar için bir tasarım tercihi olarak uygulandı; gerçek Türkçe sözcüklerde uyumun bütün istisnaları korunmalıdır.
- Hece, ek, doğal cümle kuruluşu, metin-soru-cevap uyumu, seçenek ve açıklama denetimi.
- Örnek: “Ali bugün ne yapmadı?”, “Aras’ın atkısı ne renk?”, “Ekin silgisini kime verdi?”
- Bu sürüm editoryal taslaktır. Her adayın TDK sözlüğünde ayrı ayrı sorgulanması ve bağımsız Türkçe/sınıf öğretmeni onayı tamamlanmamıştır. Otomatik kontrol dilbilgisi/pedagoji kanıtı değildir.

## Test sonuçları
- 44/44 birim ve entegrasyon testi başarılı.
- 207 adımda otomatik içerik denetimi: 0 engelleyici hata.
- Genişleme paketinde sınırlı yerel sözlük listesi nedeniyle 1 LEXICON uyarısı (bu uyarı yanlış yazım anlamına gelmez).
- Hayalî sözcük, hece ve ses uyumu denetimlerinde uyarı yok.
- Gerçek Android cihaz testi bu sürüm için yapılmadı.

## Güncelleme
Kullanıcı profilleri, etkinlik geçmişi ve adım kimlikleri değiştirilmez. Bilinen özgün Genişleme 01 içeriği SHA-256 eşleşmesiyle tanınır ve revizyon 2 uygulanır. Değiştirilmiş/özel içerik otomatik değiştirilmez. Daha önce kaydedilmiş yanıtların soru bağlamı raporlarda korunur. Eski paketin revizyonu yerel uzman onayı sayılmaz.

## Başvuru kaynakları
- TDK Güncel Türkçe Sözlük: https://sozluk.gov.tr/
- TDK, met: https://sozluk.gov.tr/kelime/met
- TDK hece yapısı: https://tdk.gov.tr/icerik/yazim-kurallari/hece-yapisi-ve-satir-sonunda-kelimelerin-bolunmesi/
- TDK sesler ve ses uyumları: https://yazim.tdk.gov.tr/content/02-sesler-ve-ses-uyumlari.html
- MEB Türkiye Yüzyılı Maarif Modeli ilkokul Türkçe dersi: https://tymm.meb.gov.tr/ogretim-programlari/ilkokul-turkce-dersi/3
