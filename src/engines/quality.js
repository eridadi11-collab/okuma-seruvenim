import {validatePackage} from './validator.js';
import {normalizeAnswer,suggestSyllables,isTurkishWordShape} from './language.js';
// Deliberately limited, editor-curated forms, not a copy of TDK's dictionary.
// Unknown forms require review rather than being called misspellings.
const KNOWN_FORMS=new Set(('masa kalem kale kalıp bardak bayrak bacak kelebek kelebekler kepek kitaplık kitapçı kitaplar arkadaş arkadaşlar arkadaşlarımız arkadaşlarınız çiçek çiçekler çiçeklerden çiçekleri pencere pencereler perde oyuncak oyuncaklar oyuncaklarımız oyuncaklarımızdan oyuncularımız kitaplarımız kitaplarınız kitaplarımızdan çiçekçi çiçekli çiçeklerde çiçeklere balık balıklar balıklı balıkçı oyun oyuncu oyunca oyunlar ağaç ağaca ağaçtan ağaçta kitap elma armut çanta çantalar çantamız sandalye sandalyeler salyangoz salıncak salatalık kapı kapılar kazak kayık kaşık kaşığım kedi kediler köpek köpekler gözlük gözlükler gözler defter defterler defterimiz okul okullar okulum orman ormanda ormandan deniz denizde denizden çiçeklik limon limonlar limonluk yağmur yağmurluk yağmurlar yastık yastıklar yastığım karınca karıncalar kırlangıç çamur çamurlu çamurlar kalemler kalemim kalemlik yıldız yıldızlar yollar yolcu yollarımız gökyüzü gölge gölgeler kirpi kirpiler ördek ördekler örnek taş taşlar taşlık kuş kuşlar kuşluk süt sütçü sütlük göz gözlük gözlükçü met tölek').split(/\s+/));
const norm=v=>normalizeAnswer(v??'').replace(/[’‘]/g,"'").replace(/[.!?,;:]+$/u,'').trim();
// A pedagogical preference for invented forms, not a rule that rejects real Turkish words.
const vowelPairs={a:'aı',ı:'aı',e:'ei',i:'ei',o:'au',u:'au',ö:'eü',ü:'eü'};
export function followsPracticeVowelHarmony(word){
 const v=[...normalizeAnswer(word)].filter(c=>/[aeıioöuü]/u.test(c));
 return v.length>0&&v.slice(1).every((c,i)=>vowelPairs[v[i]]?.includes(c));
}
function actualWordForms(a){
 if(a.module==='word'&&a.type==='choice')return [a.stimulus,...a.options];
 if(a.module==='morphology'&&a.type==='choice')return a.options;
 if(['writing','syllable'].includes(a.module))return [a.target];
 return [];
}
export function activityFingerprint(a){
 const choices=Array.isArray(a.options)?a.options.map(norm).sort():[];
 return JSON.stringify([a.module,a.type,norm(a.stimulus),norm(a.target),a.type==='choice'&&!['word','nonword'].includes(a.module)?norm(a.prompt):'',choices,a.type==='choice'?norm(a.options?.[a.answer]):'']);
}
// Similarity identifies the same target even if the distractors are different.
// For comprehension, several different questions may legitimately share one text.
function similarKey(a){return ['word','nonword','syllable','writing','morphology'].includes(a.module)?JSON.stringify([a.module,a.type,norm(a.stimulus||a.target)]):null}
export function auditContent(pkg,existing=[]){
 const errors=validatePackage(pkg).map(message=>({code:'FORMAT',message}));
 const warnings=[],add=(code,message,id=null)=>warnings.push({code,message,id});
 const counts={};
 if(errors.length)return {errors,warnings,counts,total:Array.isArray(pkg?.activities)?pkg.activities.length:0,review:'invalid'};
 if(existing.some(p=>p.packageId===pkg.packageId))errors.push({code:'PACKAGE_ID',message:'Bu paket kimliği zaten yüklü.'});
 const seen=new Set(existing.flatMap(p=>p.activities.map(activityFingerprint)));
 const similar=new Set(existing.flatMap(p=>p.activities.map(similarKey)).filter(Boolean));
 const unknown=new Set();
 const known=new Set([...KNOWN_FORMS,...[...existing,pkg].flatMap(p=>p.activities.flatMap(actualWordForms)).filter(w=>typeof w==='string'&&isTurkishWordShape(w)).map(norm)]);
 for(const a of pkg.activities){
  counts[a.module]=(counts[a.module]||0)+1;
  const fp=activityFingerprint(a),sk=similarKey(a);
  if(seen.has(fp))errors.push({code:'DUPLICATE',id:a.id,message:'Aynı adım bu pakette veya mevcut kütüphanede bulunuyor.'});
  else if(sk&&similar.has(sk))add('SIMILAR','Aynı hedef farklı seçeneklerle kullanılmış; gereksiz tekrar olup olmadığı incelenmeli.',a.id);
  seen.add(fp);if(sk)similar.add(sk);
  if(a.type==='choice'&&['word','nonword'].includes(a.module)){
   if(typeof a.stimulus!=='string'||normalizeAnswer(a.options[a.answer])!==normalizeAnswer(a.stimulus))errors.push({code:'MATCH',id:a.id,message:'Doğru seçenek hedef sözcükle eşleşmiyor.'});
   for(const w of [a.stimulus,...a.options])if(!isTurkishWordShape(w))errors.push({code:'WORD_SHAPE',id:a.id,message:'Hedef veya seçenek tek Türkçe alfabeli sözcük biçiminde değil: '+String(w)});
  }
  if(a.type==='order'){
   const proposed=suggestSyllables(a.target);
   if(!proposed||proposed.join('|')!==a.parts.map(normalizeAnswer).join('|'))add('SYLLABLE','Hece sınırları otomatik öneriden farklı; yazım kılavuzuyla elle kontrol edin.',a.id);
  }
  if(a.module==='nonword'){
   const words=a.type==='choice'?[...new Set([a.stimulus,...a.options])]:a.type==='observe'?a.stimulus.split(/\s+/u):[];
   for(const w of words){
    if(typeof w!=='string')continue;
    if(known.has(norm(w)))add('NONWORD_KNOWN','Hayalî sözcük alanında bilinen sözcük biçimi: '+w,a.id);
    if(!followsPracticeVowelHarmony(w))add('NONWORD_HARMONY','Hayalî sözcük için yaygın Türkçe ses uyumu yeniden değerlendirilmeli: '+w,a.id);
   }
  }
  if(['word','syllable','writing','morphology'].includes(a.module)){
   const words=a.type==='choice'?[...a.options,...(a.module==='word'?[a.stimulus]:[])]:[a.target];
   for(const w of words)if(typeof w==='string'&&isTurkishWordShape(w)&&!KNOWN_FORMS.has(norm(w)))unknown.add(norm(w));
  }
  for(const field of ['prompt','stimulus','feedback'])if(typeof a[field]==='string'&&/\s+[,.!?;:]|[!?]{2,}|\uFFFD/u.test(a[field]))add('PUNCTUATION','Noktalama veya karakter kullanımı kontrol edilmeli: '+field,a.id);
  if(['meaning','story','sentence','tymm'].includes(a.module)&&a.type==='choice'&&!a.stimulus)errors.push({code:'TEXT_MISSING',id:a.id,message:'Anlama adımı için okuma metni gerekli.'});
  if(a.type==='choice'&&!a.feedback)add('FEEDBACK','Öğretici açıklama eksik.',a.id);
 }
 if(unknown.size)add('LEXICON','Sınırlı yerel sözcük listesinde bulunmayan biçimler: '+[...unknown].slice(0,30).join(', ')+(unknown.size>30?' ve '+(unknown.size-30)+' başka biçim.':'.')+' Bunlar yanlış demek değildir; sözlük/bağlam kontrolü gerekir.');
 // Declared review metadata is not verified by the app; never award a verified label automatically.
 return {errors,warnings,counts,total:pkg.activities.length,review:errors.length?'invalid':'pending',declaredReview:pkg.qualityReview||null};
}
export function packageReviewLabel(pkg){return pkg.localReview?.acknowledged===true?'Veli inceleme onayı · uzman doğrulaması değil':'Uzman incelemesi bekliyor'}
