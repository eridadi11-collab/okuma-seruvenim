import {noteAnswer,workshopKey} from './corrections.js';
import {TR_ALPHABET,WORKSHOPS,WORKSHOP_CONTENT} from './workshop-content.js';
export function workshopCompare(a,b){
 const x=[...a.normalize('NFC').toLocaleLowerCase('tr-TR').replaceAll('â','a').replaceAll('î','i').replaceAll('û','u')],y=[...b.normalize('NFC').toLocaleLowerCase('tr-TR').replaceAll('â','a').replaceAll('î','i').replaceAll('û','u')];
 for(let i=0;i<Math.min(x.length,y.length);i++){if(x[i]!==y[i]){const d=TR_ALPHABET.indexOf(x[i])-TR_ALPHABET.indexOf(y[i]);return d||x[i].localeCompare(y[i],'tr-TR')}}
 return x.length-y.length;
}
export function workshopDiff(a,b){let i=0;while(i<Math.min(a.length,b.length)&&a[i]===b[i])i++;return i}
export function workshopShuffle(xs,rng=Math.random){const out=[...xs];for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
export function workshopHistory(pr){return pr.workshopProgress??{tutorials:[],attempts:[]}}
export function workshopEnsure(pr){return pr.workshopProgress??={tutorials:[],attempts:[]}}
export function workshopMarkTutorial(pr,id){const w=workshopEnsure(pr);if(!w.tutorials.includes(id))w.tutorials.push(id)}
export function workshopRecord(pr,id,task,mode,correct,phase=null,response=null){
 const at=new Date().toISOString();
 noteAnswer(pr,workshopKey(id,task.id),correct,response,at);
 const w=workshopEnsure(pr);w.attempts.push({workshop:id,id:task.id,level:task.level,mode,correct,phase,at,...(response!==null?{response}:{})});if(w.attempts.length>10000)w.attempts.splice(0,w.attempts.length-10000)
}
export function workshopValid(w){
 return !!w&&Array.isArray(w.tutorials)&&w.tutorials.length<=6&&new Set(w.tutorials).size===w.tutorials.length&&w.tutorials.every(id=>WORKSHOPS.some(x=>x.id===id))&&Array.isArray(w.attempts)&&w.attempts.length<=10000&&w.attempts.every(a=>a&&WORKSHOPS.some(w=>w.id===a.workshop)&&WORKSHOP_CONTENT[a.workshop]?.some(t=>t.id===a.id&&t.level===a.level)&&['guided','independent'].includes(a.mode)&&typeof a.correct==='boolean'&&(a.response===undefined||typeof a.response==='string'&&a.response.length<=1800)&&(a.phase===null||['answer','evidence','both'].includes(a.phase))&&typeof a.at==='string'&&Number.isFinite(Date.parse(a.at)))
}
export function workshopStats(pr,id){
 const all=workshopHistory(pr).attempts.filter(a=>a.workshop===id),ind=all.filter(a=>a.mode==='independent'),latest=new Map(ind.map(a=>[a.id,a]));
 return {attempts:all.length,independent:ind.length,unique:latest.size,correct:ind.filter(a=>a.correct).length,mastered:[...latest.values()].filter(a=>a.correct).length,accuracy:ind.length?Math.round(100*ind.filter(a=>a.correct).length/ind.length):null,guided:all.length-ind.length,evidenceErrors:ind.filter(a=>a.phase==='evidence'||a.phase==='both').length};
}
export function workshopLevel(pr,id){
 const a=workshopHistory(pr).attempts.filter(x=>x.workshop===id&&x.mode==='independent');
 let level=1;
 for(let i=1;i<=WORKSHOPS.find(w=>w.id===id).levels.length;i++){
  const latest=[...new Map(a.filter(x=>x.level===i).map(x=>[x.id,x])).values()];
  if(latest.length>=3&&latest.filter(x=>x.correct).length>=3&&latest.filter(x=>x.correct).length/latest.length>=.75)level=Math.min(i+1,WORKSHOPS.find(w=>w.id===id).levels.length);else break;
 }
 return level
}
export function workshopSelect(pr,id,level,mode){
 const pool=WORKSHOP_CONTENT[id].filter(t=>t.level===level),history=workshopHistory(pr).attempts.filter(a=>a.workshop===id&&a.mode===mode),last=new Map(history.map((a,i)=>[a.id,{...a,index:i}]));
 // Önce görülmemiş içerik; ardından yanlışlar, sonra en eski tekrar.
 return [...pool].sort((a,b)=>{const x=last.get(a.id),y=last.get(b.id);const rank=z=>!z?0:!z.correct?1:2;return rank(x)-rank(y)||(x?.index??0)-(y?.index??0)}).slice(0,Math.min(5,pool.length));
}
export function workshopTutorial(id){
 if(id==='dictionary'){
  let words=['armut','araba','aramak'],frames=[{words:[...words],text:'İlk harfleri aynı. Harfleri soldan sağa karşılaştır.'}];
  for(let i=1;i<words.length;i++)for(let j=i;j>0;j--){const a=words[j-1],b=words[j],d=workshopDiff(a,b),move=workshopCompare(a,b)>0;
   frames.push({words:[...words],pair:[a,b],index:d,text:move?('İlk farklı harfe bak: “'+b[d]+'”, “'+a[d]+'” harfinden önce gelir.'):'Bu iki sözcük doğru sırada.'});
   if(!move)break;[words[j-1],words[j]]=[words[j],words[j-1]];frames.push({words:[...words],text:'Sözcüklerin yerini değiştir.'});
  }
  frames.push({words:['elma','el'],pair:['elma','el'],index:2,text:'Bir sözcük diğerinin başlangıcıysa kısa olan önce gelir.'},{words:['el','elma'],text:'Önce el, sonra elma.'});
  frames.push({words:['araba','aramak','armut'],text:'Sıralama tamamlandı! İlk farklı harf karar verir.'});return frames
 }
 const frames={
 letters:[{words:['bardak','bayrak'],text:'İki sözcüğün başı birbirine benziyor.'},{words:['bardak','bayrak'],pair:['bardak','bayrak'],index:2,text:'Üçüncü harfler farklı: r ve y.'},{words:['bardak','bayrak'],pair:['bardak','bayrak'],index:3,text:'Dördüncü harfler de farklı: d ve r.'},{words:['bardak'],text:'Sözcüğü bütün harfleriyle oku: bardak.'}],
 suffix:[{words:['çiçek'],text:'Önce kökü oku.'},{words:['çiçek','ler'],text:'-ler eki birden fazla çiçek olduğunu gösterir.'},{words:['çiçek','ler','imiz'],text:'-imiz eki bize ait olduğunu gösterir.'},{words:['çiçeklerimiz','çiçekleriniz'],pair:['çiçeklerimiz','çiçekleriniz'],index:9,text:'Bir harf bile anlamı değiştirebilir: bizim, sizin.'}],
 syllables:[{words:['kelebek'],text:'Sözcüğü bütünüyle oku.'},{words:['ke','le','bek'],text:'Hecelerine ayıralım: ke – le – bek.'},{words:['ke','le','bek'],joined:true,text:'Heceleri sırayla birleştir.'},{words:['kelebek'],text:'Şimdi sözcüğü durmadan, bütün olarak oku.'}],
 meaning:[{words:['Ece kediyi besledi.'],text:'Cümleyi sonuna kadar oku.'},{words:['Ece kediyi besledi.','Ece köpeği besledi.'],text:'Değişen sözcüğü fark et.'},{words:['kediyi','köpeği'],text:'Cümlede yalnızca hayvan değişti.'},{words:['Ece kediyi besledi.'],text:'İlk cümleye göre Ece kediyi besledi.'}],
 evidence:[{words:['Ece kütüphaneye gitti.','Bir masal kitabı seçti.','Kitabı evde okudu.'],text:'Metnin tamamını oku.'},{words:['Ece hangi türde kitap seçti?'],text:'Soruyu dikkatle oku.'},{words:['Masal'],text:'Yanıtı düşün.'},{words:['Bir masal kitabı seçti.'],text:'Yanıtını doğrulayan cümleyi metinde bul: işte kanıt!'}]
 };return frames[id]
}
export function workshopCheck(task,kind,response,evidence){
 if(kind==='dictionary')return response.length===task.items.length&&response.every((x,i)=>x===[...task.items].sort(workshopCompare)[i]);
 if(kind==='syllables')return response.length===task.parts.length&&response.every((x,i)=>x===task.parts[i]);
 if(kind==='letters')return response===task.target;
 if(kind==='evidence')return response===task.answer&&evidence===task.evidence;
 return response===task.answer
}
