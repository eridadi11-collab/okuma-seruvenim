# Test
`npm test` saf motor testlerini çalıştırır. Yeni paket veya motor değişiminde dil örnekleri, format, kimlik çakışmaları, geçmiş kayıtlar, manuel gözlem ayrımı ve yedek geçişlerini test edin. Browser testinde mobil yerleşim, profil ayrımı, tema kalıcılığı, paket yükleme, offline, yedek geri yükleme ve çalışma akışını doğrulayın. Uzman içerik incelemesi ayrıca yapılır.

v0.1.5: sözcük farkı, ilk yanıtın tek kayıt olarak korunması ve DOM sözleşmesi testleri eklendi. DOM sözleşmesi testi gerçek tarayıcı yerleşimini ölçmez. tests/browser.cjs uygun Chromium bulunan bir ortamda çalıştırılmalı; Android tablette yatay/dikey ve altı tema ayrıca denenmelidir.


## v0.6.0
Atölye testleri Türkçe alfabetik sıralama, önek, I/İ, 135 görev bütünlüğü, altı öğretici, rehberli/bağımsız ayrımı, yeni görev önceliği, veli analizi, profil izolasyonu ve 6 rakamlı şifreli yedeği kapsar. DOM sözleşmesi testi altı atölyede ilk öğretici, seçim, doğrulama ve navigasyonu dener. Fiziksel Android ekran testi ayrıca yapılmalıdır.

## v0.7.2

`npm test` içinde defter aktarımı, boş yanıtlar, yeniden açma, tüm yeni adımlar, gözlem türleri, şifreli yedek ve önbellek kontrolleri vardır. Playwright ve Chromium bulunan bir ortamda sunucu çalışırken `node tests/reading-browser.cjs` ile karışık turu, veli gözlemini, defteri, ekran boyutlarını ve çevrim dışı açılışı sınayın. `TEST_URL` ve `CHROMIUM_PATH` ortam değişkenleri desteklenir. Tarayıcı boyutlandırması fiziksel Android cihaz testinin yerini tutmaz.
