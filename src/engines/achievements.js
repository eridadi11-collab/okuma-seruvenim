// Rozetler yalnızca kalıcı dijital etkinlik olaylarından hesaplanır.
// Süre, sıralama, yetişkin gözlemleri veya ardışık gün zorunluluğu kullanılmaz.
const localDay=e=>{const d=new Date(e.at);return Number.isNaN(d.getTime())?null:[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
const uniqueIds=es=>new Set(es.map(e=>e.activityId).filter(id=>typeof id==='string'&&id.length)).size;
export const ACHIEVEMENTS=[
 {id:'first',name:'İlk Keşif',icon:'✦',color:'teal',goal:1,measure:'attempts',description:'Bir dijital etkinliği tamamla.'},
 {id:'ten',name:'On Adım',icon:'★',color:'amber',goal:10,measure:'correct',description:'10 farklı etkinliğe doğru cevap ver.'},
 {id:'twentyfive',name:'Büyük Keşif',icon:'✧',color:'purple',goal:25,measure:'correct',description:'25 farklı etkinliğe doğru cevap ver.'},
 {id:'three-days',name:'Serüven Başladı',icon:'🌱',color:'green',goal:3,measure:'days',description:'3 farklı gün çalış; arka arkaya olması gerekmez.'},
 {id:'seven-days',name:'Okuma Dostu',icon:'📚',color:'blue',goal:7,measure:'days',description:'7 farklı gün çalış; arka arkaya olması gerekmez.'},
 {id:'word',name:'Kelime Dedektifi',icon:'🔎',color:'teal',goal:5,measure:'module',module:'word',description:'Kelime Dedektifi’nde 5 farklı etkinliğe doğru cevap ver.'},
 {id:'syllable',name:'Hece Ustası',icon:'🧩',color:'blue',goal:5,measure:'module',module:'syllable',description:'Hece Atölyesi’nde 5 farklı etkinliğe doğru cevap ver.'},
 {id:'nonword',name:'Uzay Kâşifi',icon:'🚀',color:'purple',goal:4,measure:'module',module:'nonword',description:'Uzay Kelimeleri’nde 4 farklı dijital etkinliğe doğru cevap ver.'},
 {id:'morphology',name:'Sözcük Mimarı',icon:'◇',color:'amber',goal:5,measure:'module',module:'morphology',description:'Kelime İnşası’nda 5 farklı etkinliğe doğru cevap ver.'},
 {id:'sentence',name:'Cümle Kâşifi',icon:'≡',color:'green',goal:5,measure:'module',module:'sentence',description:'Cümle Dedektifi’nde 5 farklı etkinliğe doğru cevap ver.'},
 {id:'meaning',name:'Anlam Kâşifi',icon:'💡',color:'amber',goal:5,measure:'module',module:'meaning',description:'Anlam Atölyesi’nde 5 farklı etkinliğe doğru cevap ver.'},
 {id:'story',name:'Hikâye Dostu',icon:'📖',color:'blue',goal:5,measure:'module',module:'story',description:'Hikâye Serüveni’nde 5 farklı etkinliğe doğru cevap ver.'}
];
export function adventureSummary(events){
 const digital=events.filter(e=>e.kind==='digital');const correct=digital.filter(e=>e.correct===true);
 return {attempts:digital.length,uniqueCompleted:uniqueIds(digital),uniqueCorrect:uniqueIds(correct),correct:correct.length,accuracy:digital.length?Math.round(correct.length/digital.length*100):null,days:new Set(digital.map(localDay).filter(Boolean)).size};
}
export function evaluateAchievements(events){
 const summary=adventureSummary(events);
 return ACHIEVEMENTS.map(b=>{let count=b.measure==='attempts'?summary.attempts:b.measure==='correct'?summary.uniqueCorrect:b.measure==='days'?summary.days:uniqueIds(events.filter(e=>e.kind==='digital'&&e.correct===true&&e.module===b.module));return {...b,count:Math.min(count,b.goal),earned:count>=b.goal}});
}
export function newlyEarned(previous,current){
 const old=new Set(evaluateAchievements(previous).filter(b=>b.earned).map(b=>b.id));
 return evaluateAchievements(current).filter(b=>b.earned&&!old.has(b.id));
}
