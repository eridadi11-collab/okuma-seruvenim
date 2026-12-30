# OKUMA SERÜVENİM · v0.8.0

Çevrim dışı da kullanılabilen etkileşimli Türkçe uygulaması. Standart HTML, CSS ve JavaScript ile çalışır.

## Mevcut GitHub Pages kurulumunu güncelleme

1. Veli bölümünden şifreli bir yedek alın. Yedeği kişisel cihazda tutun. Yedek dosyasını ve parolaları depoya eklemeyin.
2. ZIP arşivini açın. `index.html`, `manifest.webmanifest`, `sw.js` dosyalarını ve `assets`, `content`, `src` klasörlerini aynı dizin yapısıyla mevcut deponun köküne birlikte yükleyin. Dosyaları ikinci bir klasörün içine taşımayın.
3. Değişiklikleri aynı yayın dalına kaydedin. Mevcut Pages ayarını ve adresini koruyun. Kurulum için ek bir sunucu ya da derleme gerekmez.
4. Yayın güncellenince eski uygulamayı internete bağlıyken açın. Gerekirse Ayarlar → Güncellemeleri kontrol et yolunu izleyin. Güncelle düğmesi indirme tamamlanınca ve açık çalışma bitince görünür.
5. Üstte v0.8.0 yazdığını kontrol edin. Çevrim dışı kullanım için ilk yüklemeyi tamamlayın.

Daha önce yüklenmiş 01 ve 02 paketleri aynı tarayıcı profili ve aynı site adresinde korunur. Uygulama verilerini silmeyin. Farklı cihazda veya farklı tarayıcı profilinde şifreli yedekten geri yükleme gerekir. Geri yükleme mevcut profillerin ve paketlerin yerini alır.

## Kullanım

- Ana sayfa → Atölyeleri aç → Ek Dedektifi veya Afiş ve Tabela Atölyesi
- Veli → Haftalık okuma raporu → Gözlem ekle
- Serüvenim → Düzeltme Defteri
- Ana sayfa → Atölyeleri aç → Kendimi Kontrol Ediyorum
- Veli → Gelişim raporları → Beceri atölyeleri analizi

Mikrofon, ses kaydı ve uzaktan kullanıcı hesabı kullanılmaz. Profiller tarayıcının yerel veritabanında tutulur. PIN, cihaz içi arayüz erişimini sınırlar. Şifreli dosya için ayrıca altı rakamlı bir yedek parolası belirlenir. Kısa sayısal parolalar sınırlı koruma sağlar. Yedeği güvenli bir yerde tutun.

## Yerel deneme

Node.js 22 veya üzeri ve Python 3 ile `npm test`, `npm run content:check` ve `npm start` komutlarını kullanabilirsiniz. Yerel adres `http://localhost:8080` olur. `python3 scripts/build-demo.py` komutu tek dosyalık bağımsız HTML örneğini proje dizininin üstünde oluşturur. HTML örneğinin kendi verileri vardır ve kurulu sürümü güncellemez.

[Sürüm notları](CHANGELOG.md) · [Kullanım ve kontroller](docs/V080.md)
