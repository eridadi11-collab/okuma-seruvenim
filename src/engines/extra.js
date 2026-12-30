// Sözcükler eklerin anlamına göre ayrılır. Renkli bölümler hece sınırı göstermez.
export const EXTRA_MODES=[
 {id:'affix',name:'Ek Dedektifi',icon:'word',tip:'Eki bul, sözcüğün anlamını keşfet.'},
 {id:'sign',name:'Afiş ve Tabela Atölyesi',icon:'guide',tip:'Sokakta, okulda ve markette yazıları oku.'}
];
const wordPairs=[
 ['tuz','lu','suz','çorba','Tuz katılmış.','Tuz katılmamış.','Çorba soğumuş.'],
 ['şeker','li','siz','limonata','İçinde şeker var.','İçinde şeker yok.','İçinde buz var.'],
 ['umut','lu','suz','çocuk','İyi bir şey bekliyor.','Umudunu yitirmiş.','Bir oyun oynuyor.'],
 ['dikkat','li','siz','sürücü','Yola özenle bakıyor.','Yola dikkat etmiyor.','Mavi bir araç kullanıyor.'],
 ['süt','lü','süz','kahve','İçinde süt var.','İçinde süt yok.','Bardak büyük.'],
 ['kapak','lı','sız','kutu','Kapağı var.','Kapağı yok.','İçi dolu.'],
 ['burs','lu','suz','öğrenci','Burs alıyor.','Burs almıyor.','Okula yürüyor.'],
 ['düzen','li','siz','oda','Eşyalar yerli yerinde.','Eşyalar dağınık.','Pencere açık.'],
 ['gözlük','lü','süz','çocuk','Gözlük takmış.','Gözlük takmamış.','Şapka takmış.'],
 ['tekerlek','li','siz','sandalye','Tekerlekleri var.','Tekerlekleri yok.','Rengi yeşil.'],
 ['yağmur','lu','suz','gün','Yağmur yağıyor.','Yağmur yağmıyor.','Rüzgâr esiyor.'],
 ['başarı','lı','sız','deneme','Amacına ulaşmış.','Amacına ulaşamamış.','Sabah yapılmış.']
];
// Başlık, ana ifade, alt satır, gözlenecek sözcük, soru ve seçenekler.
const signLines=[
 ['OKUL DUYURUSU','BURSLULUK','SINAVI','BURSLULUK','Afişte hangi sınav yazıyor?','Bursluluk sınavı','Giriş sınavı','Deneme sınavı'],
 ['FIRIN','TUZSUZ EKMEK','Bugün çıktı','TUZSUZ','Ekmeğe ne katılmamış?','Tuz','Şeker','Süt'],
 ['PARK','GİRİŞ YASAKTIR','Bakım yapılıyor','YASAKTIR','Parka girebilir miyiz?','Hayır, giriş yasak.','Evet, giriş serbest.','Yalnız sabahları.'],
 ['KİTAP ŞENLİĞİ','ÜCRETSİZ GİRİŞ','Herkes davetli','ÜCRETSİZ','Girmek için para ödenir mi?','Hayır, ödenmez.','Evet, ödenir.','Sadece çocuklar öder.'],
 ['OKUL BAHÇESİ','FİDAN DİKİMİ','Cuma günü','DİKİMİ','Cuma günü ne yapılacak?','Fidan dikilecek.','Çiçek toplanacak.','Fidan satılacak.'],
 ['MARKET','Şekersiz süt','Buzdolabında','Şekersiz','Sütün üzerinde ne yazıyor?','Şekersiz','Şekerli','Sütsüz'],
 ['KÜTÜPHANE','SESSİZ OLUN','Okuma salonu','SESSİZ','Salonda nasıl davranmalıyız?','Sessiz olmalıyız.','Bağırmalıyız.','Şarkı söylemeliyiz.'],
 ['BİSİKLET YOLU','KASKSIZ GİRİLMEZ','Önce güvenlik','KASKSIZ','Yola çıkarken ne gerekli?','Kask','Atkı','Şemsiye'],
 ['OTOBÜS DURAĞI','HASTANEYE GİDER','Hat 12','HASTANEYE','Otobüs nereye gider?','Hastaneye','Okula','Müzeye'],
 ['KAYIP İLANI','Beyaz kedi','Mavi tasmalı','tasmalı','Kedinin tasması nasıl?','Mavi','Beyaz','Tasması yok.'],
 ['SPOR SALONU','BİLETLİ GİRİŞ','Basketbol maçı','BİLETLİ','Girişte ne göstereceğiz?','Bilet','Top','Kitap'],
 ['MANAV','Çekirdeksiz üzüm','Yeni geldi','Çekirdeksiz','Üzümler nasıl?','Çekirdeksiz','Çekirdekli','Kurutulmuş'],
 ['MÜZE','PAZARTESİ KAPALI','Diğer günler açık','KAPALI','Pazartesi günü müze açık mı?','Hayır, kapalı.','Evet, açık.','Öğleden sonra açık.'],
 ['HAYVAN BARINAĞI','MAMA TOPLUYORUZ','Kediler için','TOPLUYORUZ','Kimler için mama toplanıyor?','Kediler','Köpekler','Kuşlar'],
 ['SINIF PANOSU','Sorumluluk','Sıramı temiz tutarım.','Sorumluluk','Panonun başlığı hangisi?','Sorumluluk','Sorumsuzluk','Sorumlu'],
 ['KIRTASİYE','ÇİZGİLİ DEFTER','Mavi kapak','ÇİZGİLİ','Defterin sayfaları nasıl?','Çizgili','Çizgisiz','Kareli'],
 ['ÇOCUK TİYATROSU','OYUN ERTELENDİ','Yeni tarih yakında','ERTELENDİ','Oyuna ne oldu?','Daha sonraya kaldı.','Erken başladı.','Şimdi bitti.'],
 ['HAVUZ','YÜZME DERSİ','Cumartesi sabahı','Cumartesi','Ders hangi gün?','Cumartesi','Cuma','Pazar'],
 ['GÜVENLİK','ISLAK ZEMİN','Dikkatli yürüyün','Dikkatli','Neden dikkatli yürümeliyiz?','Zemin ıslak.','Zemin kuru.','Yol kapalı.'],
 ['BİSİKLET TURU','YAĞMURLU HAVADA','Tur yapılmaz.','yapılmaz','Yağmur yağarsa ne olur?','Tur yapılmaz.','Tur erken başlar.','Tur uzar.'],
 ['DOĞA KULÜBÜ','Ağaçları koruyalım','Dalları kırmayalım.','kırmayalım','Afişte bizden ne isteniyor?','Dalları kırmamamız','Dalları kesmemiz','Dalları toplamamız'],
 ['ATÖLYE','RENKLİ KÂĞIT','Yanında getir.','RENKLİ','Ne getirmelisin?','Renkli kâğıt','Renksiz kâğıt','Kâğıt kutusu'],
 ['KİTAPLIK','ÖDÜNÇ KİTAPLARI','Buraya bırakınız.','bırakınız','Bu raf ne için?','Kitap bırakmak','Kitap satmak','Resim asmak'],
 ['OKUL SERGİSİ','Mutluluk','Resimlerimiz salonda','Mutluluk','Serginin adı nedir?','Mutluluk','Mutsuzluk','Mutlu']
];
export const EXTRA_TASKS=[
 ...[0,1].flatMap(pass=>wordPairs.map(([root,yes,no,noun,a,b,other],i)=>{
   const negative=!!((pass+i)%2),suffix=negative?no:yes,target=root+suffix,opposite=root+(negative?yes:no);
   const text=target+' '+noun,answer=negative?b:a;
   return {kind:'affix',id:'affix-'+(pass*12+i+1),target,root,suffix,text,first:text,opposite,
     question:'Bu sözler bize ne anlatıyor?',options:[a,b,other],answer,hint:target+' → '+answer+' '+opposite+' → '+(negative?a:b)};
 })),
 ...signLines.map(([cap,headline,sub,target,question,...options],i)=>{
   const text=[cap,headline,sub].join(' · ');
   return {kind:'sign',id:'sign-'+(i+1),style:i%4,cap,headline,sub,text,first:text,target,question,answer:options[0],options,
     hint:'Yazıyı yeniden oku. '+headline+' · '+sub};
 })
];
export const EXTRA_BY_ID=new Map(EXTRA_TASKS.map(t=>[t.id,t]));
export const EXTRA_RESULTS=[['letters','Harf veya ek ipucuyla düzeltti'],['model','Doğru sözcüğü söyledim, çocuk yeniden doğru okudu'],['ack','Doğru sözcüğü söyledim, çocuk yalnızca onayladı']];
export const isUnresolved=result=>result==='pending'||result==='ack';

