// Özgün, 2. sınıf düzeyinde atölye içeriği. Kimlikler kalıcıdır.
export const TR_ALPHABET='abcçdefgğhıijklmnoöprsştuüvyz';
export const WORKSHOPS=[
 {id:'dictionary',name:'Sözlük Atölyesi',icon:'story',description:'Harf harf karşılaştır, sözlük sırasını öğren.',levels:['İlk harf','Türkçe harfler','İkinci harf','Üçüncü harf','Ortak başlangıç','Karma sıralama']},
 {id:'letters',name:'Harf Merceği',icon:'word',description:'Benzer sözcüklerde değişen harfleri bul.',levels:['Kısa sözcükler','Benzer sözcükler','Uzun sözcükler']},
 {id:'suffix',name:'Ek Atölyesi',icon:'morphology',description:'Ekleri fark et; değişen anlamı keşfet.',levels:['Çokluk ve bulunma','Kime ait?','Sözcük ve anlam']},
 {id:'syllables',name:'Hece Laboratuvarı',icon:'syllable',description:'Heceleri ayır, doğru sırada birleştir.',levels:['İki hece','Üç hece','Dört hece']},
 {id:'meaning',name:'Anlam Merceği',icon:'sentence',description:'Küçük değişikliklerin cümleye etkisini bul.',levels:['Kim, ne?','Nerede, ne zaman?','Olumsuzluk ve ayrıntı']},
 {id:'evidence',name:'Kanıt Atölyesi',icon:'story',description:'Metinden yanıtını destekleyen kanıtı bul.',levels:['Açık bilgi','Neden ve sırası','Basit çıkarım']}
];
const dictionarySets=[
 [
 'ananas ceviz deniz kitap lale','balık elma dal çanta masa','kelebek armut tilki güneş fındık','orman kitap zeytin limon bulut','sandalye incir vişne çiçek defter','kalem orman ev yelken martı','dut çimen karpuz sepet uçak','nar ağaç top fener yıldız','kedi bisiklet rüzgâr mandal ağaç','süt gemi aslan fare çorap'
 ],[
 'çilek ceviz çam ceket','ışık incir ıhlamur ip','üzüm uçak ütü uyku','ördek orman önlük oyuncak','şapka saat şeker sabun','dağ dal dar dam','çorap cam çadır ceylan','inek ırmak iğne ıslak','otobüs öykü oda ölçü','uçurtma üzüm un ülke'
 ],[
 'armut ananas aslan','balık bebek biber bulut','kapı kedi kitap kuş','masa meyve minibüs müze','saat sepet simit süt','deniz dolap düğme davul','yaprak yelken yıldız yün','tavuk tepsi tilki tuz','fener fare fırça fidan','çilek çorap çadır çöp'
 ],[
 'armut araba aramak','balık bakır bardak','kalem kabak kapı','deniz dere deve','sarı salata sabun','kiraz kibrit kitap','çamur çadır çanta','kola kova konuk','merak melek meyve','pazar pamuk patik'
 ],[
 'at atkı atlas','el elma elmas','kar kart kartal','gül gülmek gülümsemek','yaz yazı yazıcı','kol koltuk kolye','taş taşlık taşmak','ara araba aramak','bal balık balıkçı','göz gözlük gözlem'
 ],[
 'ananas armut ceviz araba deniz kitap','iş ışık işçi ıslak','bal balık balıkçı bardak','çiçek çilek çimen çınar','göl gölge göz gözlük','kır kırık kırmızı kış','orman ormanlık ördek örnek','sarı sarmaşık şarkı şapka','uç uçak üç üzüm','yaz yazı yazıcı yazmak'
 ]
];
export const WORKSHOP_CONTENT={
 dictionary:dictionarySets.flatMap((sets,i)=>sets.map((s,j)=>({id:'dictionary-'+(i+1)+'-'+(j+1),level:i+1,items:s.split(' ')}))),
 letters:[
 ['balık','bakış','balcı'],['kedi','keçi','kese'],['masa','maşa','masal'],['elma','elmas','elmalı'],['çatı','çalı','çakı'],
 ['bardak','bayrak','bacak'],['çiçek','çilek','çizik'],['kalem','kale','kalıp'],['sandal','sandık','sandalye'],['çanta','çatı','çatal'],
 ['kelebek','kelebekler','kelepçe'],['kitaplık','kitaplar','kitapçı'],['gökyüzü','gözlük','gökyüzünde'],['oyuncak','oyuncakçı','oyuncular'],['çiçekler','çiçekli','çiçeklerim']
 ].map(([target,...others],i)=>({id:'letters-'+(i+1),level:1+Math.floor(i/5),target,options:[target,...others]})),
 suffix:[
 ['kitap','kitap + lar','Birden fazla kitap.','kitaplar','kitapta','kitabım'],
 ['ev','ev + de','Evin içinde.','evde','evler','evim'],
 ['çiçek','çiçek + ler','Birden fazla çiçek.','çiçekler','çiçekte','çiçeğim'],
 ['okul','okul + da','Okulun içinde.','okulda','okullar','okulum'],
 ['bahçe','bahçe + de','Bahçenin içinde.','bahçede','bahçeler','bahçem'],
 ['kalem','kalem + im','Bana ait kalem.','kalemim','kalemin','kalemler'],
 ['çanta','çanta + n','Sana ait çanta.','çantan','çantam','çantalar'],
 ['kitap','kitap + ımız','Bize ait kitap.','kitabımız','kitabınız','kitaplar'],
 ['çiçek','çiçek + ler + imiz','Bize ait birden fazla çiçek.','çiçeklerimiz','çiçekleriniz','çiçeğimiz'],
 ['defter','defter + iniz','Size ait defter.','defteriniz','defterimiz','defterler'],
 ['balık','balık + çı','Balık tutan ya da satan kişi.','balıkçı','balıklar','balıkta'],
 ['göz','göz + lük','Daha iyi görmek için kullanılan araç.','gözlük','gözler','gözde'],
 ['tuz','tuz + suz','İçinde tuz olmayan.','tuzsuz','tuzlu','tuzlar'],
 ['şeker','şeker + li','İçinde şeker olan.','şekerli','şekersiz','şekerler'],
 ['kitap','kitap + lık','Kitap koymaya yarayan eşya.','kitaplık','kitapçı','kitaplar']
 ].map(([stem,parts,clue,...options],i)=>({id:'suffix-'+(i+1),level:1+Math.floor(i/5),stem,parts,clue,options,answer:options[0]})),
 syllables:[
 'ka-lem','ba-lık','el-ma','ki-tap','çi-çek',
 'ke-le-bek','a-ra-ba','pen-ce-re','ka-ran-lık','pa-pa-ğan',
 'san-dal-ye-ler','o-yun-cak-lar','ki-tap-lı-ğım','te-le-viz-yon','ka-ra-dut-lar'
 ].map((word,i)=>({id:'syllables-'+(i+1),level:1+Math.floor(i/5),parts:word.split('-'),target:word.replaceAll('-','')})),
 meaning:[
 ['Ece kediyi besledi.','Ece köpeği besledi.','Ece hangi hayvanı besledi?','kedi','köpek'],
 ['Ali elma aldı.','Ali armut aldı.','Ali ne aldı?','elma','armut'],
 ['Mert mavi kalemi seçti.','Mert yeşil kalemi seçti.','Kalem ne renk?','mavi','yeşil'],
 ['Ada kitabı okudu.','Ada dergiyi okudu.','Ada ne okudu?','kitap','dergi'],
 ['Kuş ağaca kondu.','Kelebek ağaca kondu.','Ağaca ne kondu?','kuş','kelebek'],
 ['Ela sabah yürüdü.','Ela akşam yürüdü.','Ela ne zaman yürüdü?','sabah','akşam'],
 ['Top masanın altında.','Top masanın üstünde.','Top nerede?','masanın altında','masanın üstünde'],
 ['Deniz parka gitti.','Deniz okula gitti.','Deniz nereye gitti?','parka','okula'],
 ['Duru çantasını sandalyeye koydu.','Duru çantasını masaya koydu.','Duru çantasını nereye koydu?','sandalyeye','masaya'],
 ['Can önce ellerini yıkadı.','Can önce dişlerini fırçaladı.','Can önce ne yaptı?','ellerini yıkadı','dişlerini fırçaladı'],
 ['Efe süt içmedi.','Efe süt içti.','Efe süt içti mi?','hayır','evet'],
 ['Ada kapıyı açtı.','Ada kapıyı açmadı.','Ada kapıyı açtı mı?','evet','hayır'],
 ['Sepette üç elma var.','Sepette iki elma var.','Sepette kaç elma var?','üç','iki'],
 ['Yalnızca Elif geldi.','Elif ve Eren geldi.','Sadece kim geldi?','Elif','Eren'],
 ['Kerem kalın kitabı aldı.','Kerem ince kitabı aldı.','Kitap nasıl?','kalın','ince']
 ].map(([target,contrast,question,...options],i)=>({id:'meaning-'+(i+1),level:1+Math.floor(i/5),target,contrast,question,options,answer:options[0]})),
 evidence:[
 [['Ece kütüphaneye gitti.','Raflardan bir masal kitabı seçti.','Kitabı evde okudu.'],'Ece hangi türde kitap seçti?','Masal','Şiir',1],
 [['Ali bahçede oynadı.','Kırmızı topunu aldı.','Arkadaşı da ona katıldı.'],'Ali’nin topu ne renkti?','Kırmızı','Mavi',1],
 [['Duru kahvaltı yaptı.','Çantasını hazırladı.','Okula yürüdü.'],'Duru okula nasıl gitti?','Yürüyerek','Otobüsle',2],
 [['Mert bir resim çizdi.','Resimde bir ağaç vardı.','Resmini duvara astı.'],'Resimde ne vardı?','Ağaç','Ev',1],
 [['Ela bir kutu açtı.','Kutudan iki kalem çıktı.','Kalemleri masaya koydu.'],'Kutudan kaç kalem çıktı?','İki','Üç',1],
 [['Sabah yağmur yağıyordu.','Can ıslanmamak için şemsiyesini aldı.','Okula gitti.'],'Can şemsiyesini neden aldı?','Islanmamak için','Güneşten korunmak için',1],
 [['Ada çiçeği pencereye koydu.','Işık almasını istiyordu.','Sonra suladı.'],'Ada çiçeği pencereye neden koydu?','Işık alması için','Saklamak için',1],
 [['Efe önce ellerini yıkadı.','Sonra yemeğini yedi.','Masayı topladı.'],'Efe yemekten önce ne yaptı?','Ellerini yıkadı','Masayı topladı',0],
 [['Zeynep’in kalemi kırıldı.','Yazı yazmak için başka kalem aldı.','Defterine yazdı.'],'Zeynep neden başka kalem aldı?','Yazı yazmak için','Resim silmek için',1],
 [['Kuş yemliğe kondu.','Yemleri yedikten sonra uçtu.','Ağaca kondu.'],'Kuş uçmadan önce ne yaptı?','Yemleri yedi','Su içti',1],
 [['Sena dışarı çıktı.','Yerler karla kaplıydı.','Botlarını giydi.'],'Havanın soğuk olabileceğini hangi durum gösterir?','Yerde kar olması','Sena’nın dışarı çıkması',1],
 [['Arda okuldan geldi.','Çantasında ödünç aldığı kitap vardı.','Kitabı ertesi gün geri verecekti.'],'Kitap büyük olasılıkla Arda’ya mı ait?','Hayır','Evet',1],
 [['İpek kapıyı açtı.','Misafirler gelince sevinçle güldü.','Herkese yer gösterdi.'],'İpek misafirlerin gelmesine nasıl tepki verdi?','Sevindi','Üzüldü',1],
 [['Bora sulama kabını doldurdu.','Toprağın kuruduğunu gördü.','Bitkiyi suladı.'],'Bora bitkiyi neden sulamış olabilir?','Toprak kuruduğu için','Toprak sulu olduğu için',1],
 [['Mina çantasını açtı.','Defterinin evde kaldığını fark etti.','Arkadaşından bir kâğıt istedi.'],'Mina’nın yazmak için kâğıt istemesinin nedeni ne olabilir?','Defterini unutması','Kalemini kaybetmesi',1]
 ].map(([sentences,question,answer,distractor,evidence],i)=>({id:'evidence-'+(i+1),level:1+Math.floor(i/5),sentences,question,options:[answer,distractor],answer,evidence}))
};
