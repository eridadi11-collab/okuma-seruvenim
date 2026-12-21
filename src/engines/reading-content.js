// Sözcüğün yazımı, hece sınırları ve basamaklar ayrı tutulur.
// Her dizinin sırası kalıcı kimliğe bağlıdır. Yeni maddeleri sona ekleyin.
export const READING_MODES = [
  {id:'read', name:'Kendi Okumamı Kontrol Ediyorum', icon:'story', tip:'Sözcüğü oku, yeni cümlede anlamını bul.'},
  {id:'robot', name:'Yanlış Okuyan Robot', icon:'word', tip:'Robotun atladığı sözcüğe dokun.'},
  {id:'part', name:'Eksik Parçayı Yakala', icon:'syllable', tip:'İki sözcüğü karşılaştır, eksik heceyi seç.'},
  {id:'match', name:'Cümleyi Denetle', icon:'sentence', tip:'Okuduğun cümlenin aynısını bul.'},
  {id:'sense', name:'Anlam Değişti mi?', icon:'meaning', tip:'İki cümleyi oku, aralarındaki ilişkiyi bul.'}
];

const readingPairs = [
 // Basamaklar, heceler, ipucu indeksi, ilk cümle, yeni cümledeki söz grupları,
 // kanıt indeksi, soru, doğru yanıt, iki çeldirici
 ['bahçe bahçesi bahçesinde','bah-çe-sin-de',2,'Ece okulun bahçesinde oynadı.',
  'Evin bahçesinde|iki kedi|uyuyordu.',0,'Kediler nerede uyuyordu?','Evin bahçesinde','Evin içinde','Okulun bahçesinde'],
 ['çanta çantası çantasından','çan-ta-sın-dan',2,'Efe çantasından bir kitap çıkardı.',
  'Ada|çantasından|bir elma|çıkardı.',2,'Ada çantasından ne çıkardı?','Bir elma','Bir kitap','Bir kalem'],
 ['kalem kalemler kalemlerimi','ka-lem-le-ri-mi',2,'Kalemlerimi çantama koydum.',
  'Kardeşim|kalemlerimi|masaya|bıraktı.',0,'Kalemleri kim bıraktı?','Kardeşim','Öğretmenim','Arkadaşım'],
 ['oda odası odasında','o-da-sın-da',2,'Ege odasında bir resim yaptı.',
  'Mina|odasında|yapboz yapıyordu.',2,'Mina ne yapıyordu?','Yapboz yapıyordu.','Resim yapıyordu.','Kitap okuyordu.'],
 ['kitap kitaplar kitaplarımızı','ki-tap-la-rı-mı-zı',3,'Kitaplarımızı sıraya dizdik.',
  'Bugün|kitaplarımızı|kütüphaneye|götürdük.',2,'Kitapları nereye götürdük?','Kütüphaneye','Sınıfa','Eve'],
 ['yuva yuvası yuvasına','yu-va-sı-na',2,'Serçe yuvasına döndü.',
  'Kırlangıç|yuvasına|ince dallar|taşıdı.',2,'Kırlangıç ne taşıdı?','İnce dallar','Kuru yapraklar','Küçük taşlar'],
 ['defter defterim defterimde','def-te-rim-de',2,'Defterimde bir şiir var.',
  'Defterimde|üç boş sayfa|kaldı.',1,'Defterimde kaç boş sayfa kaldı?','Üç','İki','Dört'],
 ['oyuncak oyuncaklar oyuncaklarını','o-yun-cak-la-rı-nı',3,'Ali oyuncaklarını topladı.',
  'Duru|oyuncaklarını|kardeşiyle|paylaştı.',2,'Duru oyuncaklarını kiminle paylaştı?','Kardeşiyle','Arkadaşıyla','Kuzeniyle'],
 ['pencere penceresi penceresinden','pen-ce-re-sin-den',3,'Evin penceresinden dışarı baktım.',
  'Sınıfın penceresinden|bir uçurtma|gördüm.',1,'Pencereden ne gördüm?','Bir uçurtma','Bir balon','Bir kuş'],
 ['arkadaş arkadaşlar arkadaşlarımla','ar-ka-daş-la-rım-la',4,'Dün arkadaşlarımla oyun oynadım.',
  'Sabah|arkadaşlarımla|parka|gittim.',0,'Parka ne zaman gittim?','Sabah','Öğle vakti','Akşam'],
 ['yaprak yapraklar yapraklarını','yap-rak-la-rı-nı',3,'Rüzgâr ağacın yapraklarını salladı.',
  'Çınar|sonbaharda|yapraklarını|döktü.',1,'Çınar hangi mevsimde yapraklarını döktü?','Sonbaharda','Yazın','İlkbaharda'],
 ['bisiklet bisikletim bisikletimi','bi-sik-le-ti-mi',3,'Bisikletimi bahçede sürdüm.',
  'Babam|bisikletimi|dün|onardı.',0,'Bisikletimi kim onardı?','Babam','Annem','Dayım']
];
const robotLines = [
 ['Ece kırmızı atkısını taktı.','kırmızı'],['Ali sabah okula yürüdü.','sabah'],
 ['Küçük kedi sessizce uyudu.','sessizce'],['Mert iki elma yedi.','iki'],
 ['Aslı bugün çok sevindi.','çok'],['Dedem bana masal anlattı.','bana'],
 ['Yavru kuş yavaşça havalandı.','yavaşça'],['Annem pazardan armut aldı.','pazardan'],
 ['Efe de bizimle geldi.','de'],['Duru henüz eve dönmedi.','henüz'],
 ['Çocuklar bahçede ip atladı.','bahçede'],['Sena yine erkenden uyandı.','yine']
];
const missingParts = [
 // İki tam sözcük. Yanıt, ilkinden çıkarılan tek hecedir.
 ['bah-çe-sin-de',2,'sen son'],['ki-tap-lar',2,'ler dar'],['o-da-sın-da',2,'sı san'],
 ['çi-çek-ler',2,'lar le'],['ma-sa-sın-dan',2,'son sun'],['ses-siz',1,'sız süz'],
 ['ka-lem-lik',2,'lık li'],['ku-tu-sun-da',2,'sün sen'],['ba-lık-çı',2,'cı çi'],
 ['tuz-suz',1,'süz su'],['kö-yün-de',2,'den da'],['göz-lük',1,'luk lık']
];
const exactSentences = [
 ['Elif topu tuttu.','Elif topu attı.','Elif ipi tuttu.'],
 ['Can bahçeye çıktı.','Can bahçeden çıktı.','Can bahçeye baktı.'],
 ['Ece kediyi besledi.','Ece kediyi sevdi.','Ece köpeği besledi.'],
 ['Mavi kalemim kayboldu.','Mavi kalemin kayboldu.','Mavi kalemim kırıldı.'],
 ['Yarın müzeye gideceğiz.','Yarın müzeye gideceğim.','Yarın parka gideceğiz.'],
 ['Arda sütünü içmedi.','Arda sütünü içti.','Arda suyunu içmedi.'],
 ['İki kuş dala kondu.','İki kuş tele kondu.','Üç kuş dala kondu.'],
 ['Babam çantamı aldı.','Babam çantasını aldı.','Babam çantamı açtı.'],
 ['Sepette dört armut var.','Sepette dört elma var.','Sepette üç armut var.'],
 ['Koşarken şapkam düştü.','Koşarken şapkan düştü.','Yürürken şapkam düştü.'],
 ['Kardeşim de kitap okudu.','Kardeşim kitap okudu.','Kardeşim de kitap aldı.'],
 ['Sabah okulun bahçesinde buluştuk.','Sabah okulun bahçesinde koştuk.','Akşam okulun bahçesinde buluştuk.']
];
const meaningPairs = [
 ['Ali bahçeye çıktı.','Ali bahçeden çıktı.','Yön değişti.','İlkinde bahçeye gitti, ikincisinde bahçeden ayrıldı.','Zaman değişti.'],
 ['Ece bugün geldi.','Bugün Ece geldi.','Anlam aynı kaldı.','İki cümlede de bugün gelen kişi Ece.','Gelen kişi değişti.'],
 ['Mert topu aldı.','Mert topu almadı.','İkincisinde topu almadı.','“Almadı” sözcüğü işin yapılmadığını anlatır.','İkincisinde topu attı.'],
 ['Sepette iki elma var.','Sepette üç elma var.','Elma sayısı değişti.','İki elma yerine üç elma var.','Meyvenin türü değişti.'],
 ['Annem çantamı aldı.','Annem çantanı aldı.','Çantanın kime ait olduğu değişti.','İlkinde benim çantamı, ikincisinde senin çantanı aldı.','Çantayı alan kişi değişti.'],
 ['Köpek hızla koştu.','Köpek hızlıca koştu.','Anlam aynı kaldı.','Köpek iki cümlede de hızlı koştu.','Köpek durdu.'],
 ['Dün resim yaptım.','Bugün resim yaptım.','Zaman değişti.','İlk cümlede dün, ikinci cümlede bugün resim yaptım.','Yapılan iş değişti.'],
 ['Oya kuşu gördü.','Kuş Oya’yı gördü.','Kimin kimi gördüğü değişti.','İlkinde Oya kuşu, ikincisinde kuş Oya’yı gördü.','İkisinde de Oya kuşu gördü.'],
 ['Kedi masanın altında.','Kedi masanın üstünde.','Kedinin yeri değişti.','“Altında” ve “üstünde” farklı yerleri gösterir.','Kedinin rengi değişti.'],
 ['Akşam kitap okuduk.','Kitap okuduk akşam.','Anlam aynı kaldı.','İki cümlede de aynı işi akşam yaptık.','Okuma zamanı değişti.'],
 ['Çocuklar oyun oynuyor.','Çocuklar oyun oynadı.','Zaman değişti.','“Oynuyor” şimdiki zamanı, “oynadı” geçmiş zamanı anlatır.','Oyuncular değişti.'],
 ['Duru çiçekleri suladı.','Duru ağaçları suladı.','Sulanan bitkiler değişti.','Duru önceki cümlede çiçekleri, diğerinde ağaçları suladı.','Sulayan kişi değişti.']
];

export const READING_TASKS = [
 ...readingPairs.map(([steps,pattern,spot,first,line,evidence,question,...options],i)=>{
   const parts=pattern.split('-'), growth=steps.split(' '), chunks=line.split('|');
   return {kind:'read',id:'read-'+(i+1),parts,spot,growth,target:parts.join(''),first,chunks,evidence,
     text:chunks.join(' '),question,options,answer:options[0],hint:'Metinde “'+chunks[evidence]+'” bölümünü bul.'};
 }),
 ...robotLines.map(([text,answer],i)=>{
   const options=text.slice(0,-1).split(' ');
   return {kind:'robot',id:'robot-'+(i+1),text,options,answer,other:options.filter(s=>s!==answer).join(' ')+'.',
     hint:'Robot “'+answer+'” sözcüğünü atladı. Cümleyi eksiksiz oku.'};
 }),
 ...missingParts.map(([pattern,spot,rest],i)=>{
   const parts=pattern.split('-'),answer=parts[spot],text=parts.join(''),other=parts.filter((_,j)=>j!==spot).join('');
   return {kind:'part',id:'part-'+(i+1),parts,spot,text,other,options:[answer,...rest.split(' ')],answer,
     hint:'Heceleri sırayla oku. '+parts.join(' · ')+' → '+text};
 }),
 ...exactSentences.map((options,i)=>({kind:'match',id:'match-'+(i+1),text:options[0],options,answer:options[0],
   hint:'Her sözcüğü ve sonundaki ekleri karşılaştır.'})),
 ...meaningPairs.map(([text,other,answer,hint,distractor],i)=>({
   kind:'sense',id:'sense-'+(i+1),text,other,answer,hint,
   options:[answer,distractor,answer==='Anlam aynı kaldı.'?'Yapılan iş değişti.':'Anlam aynı kaldı.']
 }))
];
export const READING_BY_ID = new Map(READING_TASKS.map(t=>[t.id,t]));
export const READING_OBSERVATIONS = [
 ['first','İlk okumada doğru'],['self','Kendiliğinden düzeltti'],['prompt','Genel uyarıyla düzeltti'],
 ['point','Sözcük gösterilince düzeltti'],['help','Birlikte okuyarak düzeltti'],['pending','Henüz düzeltemedi']
];
