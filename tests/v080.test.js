import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newProfile,freshState,migrate} from '../src/storage/db.js';
import {EXTRA_TASKS,EXTRA_MODES} from '../src/engines/extra.js';
import {saveObservation,labSelect,labAttempt,validReadingLab} from '../src/engines/reading.js';
import {weekMetrics,sampleRatio} from '../src/engines/weekly.js';
import {ensureNotebook,sortedCards} from '../src/engines/corrections.js';
import {encryptBackup,decryptBackup} from '../src/engines/secure-backup.js';
import {validateBackup} from '../src/engines/backup.js';
test('48 özgün adımda hedef, seçenek, yanıt ve büyük harf uyumu',()=>{
 assert.equal(new Set(EXTRA_TASKS.map(t=>t.id)).size,48);
 for(const m of EXTRA_MODES){
  const tasks=EXTRA_TASKS.filter(t=>t.kind===m.id);
  assert.equal(tasks.length,24);
  for(const t of tasks){
   assert.equal(new Set(t.options).size,3);
   assert.ok(t.options.includes(t.answer));
   assert.ok(t.text.includes(t.target));
   if(t.kind==='sign')assert.ok(t.headline.includes(t.target)||t.sub.includes(t.target));
   else {assert.equal(t.root+t.suffix,t.target);assert.ok(tasks.some(x=>x.target===t.opposite&&x.answer!==t.answer))}
  }
  const p=newProfile('Yıldız'),seen=new Set();
  for(let i=0;i<5;i++)for(const t of labSelect(p,m.id)){
   if(seen.size<24)assert.ok(!seen.has(t.id));
   seen.add(t.id);assert.ok(labAttempt(p,t,t.answer,null,false,false).correct);
  }
  assert.equal(seen.size,24);
 }
});
test('Evet demek bir düzeltme veya sesli yeniden okuma sayılmaz',()=>{
 const p=newProfile('Test');
 saveObservation(p,'sign-1','first','ack',1,false,{spoken:'BURSSUZLUK'});
 assert.equal(sortedCards(p,false).length,1);
 const m=weekMetrics(p,new Date());assert.equal(m.self,0);assert.equal(m.unresolved,1);assert.equal(m.supported,0);
 saveObservation(p,'sign-1','first','model',2,false,{review:true});
 assert.equal(sortedCards(p,true).length,1);assert.equal(weekMetrics(p,new Date()).total,1);
 assert.equal(weekMetrics(p,new Date()).all.length,2);
 delete p.correctionBook;
 assert.equal(ensureNotebook(p).cards[0].fixes,1);
 assert.equal(p.events.length,0);
});
test('dijital ve sesli kartlar birbirini kapatmaz',()=>{
 const p=newProfile('Örnek'),t=EXTRA_TASKS[0];
 saveObservation(p,t.id,'first','pending',1,false);
 labAttempt(p,t,t.options[1],null,false,false);assert.equal(sortedCards(p,false).length,2);
 labAttempt(p,t,t.answer,null,false,true);
 assert.equal(sortedCards(p,false).length,1);
 assert.equal(p.readingLab.attempts.length,1);
 saveObservation(p,t.id,'first','letters',3,true);
 assert.equal(sortedCards(p,true).length,2);
});
test('pazartesi sınırı, yılı aşan hafta, sıfır payda ve örnek oranlar',()=>{
 const p=newProfile('Test'),d=new Date(2026,11,30,12);
 for(let i=0;i<10;i++){
  const item=saveObservation(p,'read-1','transfer',i<7?'first':i===7?'self':i===8?'prompt':'ack',i<7||i===9?1:2,false);
  item.at=d.toISOString();
 }
 const event=saveObservation(p,'outside','outside','model',2,false,{target:'umutlu'});
 event.at=new Date(2026,11,27,23,59).toISOString();
 const r=weekMetrics(p,d);
 assert.equal(r.key,'2026-12-28');assert.equal(r.end.getFullYear(),2027);
 assert.equal(r.first,7);assert.equal(r.total,10);assert.equal(r.self,1);assert.equal(r.errors,3);
 assert.equal(r.transfer,10);assert.equal(r.supported,1);assert.equal(r.unresolved,1);
 assert.equal(weekMetrics(p,new Date(2026,11,27),'outside').total,1);
 assert.equal(weekMetrics(p,d,'sign').total,0);
 assert.equal(sampleRatio(0,0),'—');assert.equal(sampleRatio(1,3),'1 / 3  ·  %33');
});
test('günlük hayattan gözlem veli raporuna özeldir ve şifreli yedekle korunur',async()=>{
 const s=freshState(),p=newProfile('Test');s.profiles=[p,newProfile('Test 2')];s.activeId=p.id;
 saveObservation(p,'outside','outside','ack',1,false,{target:'BURSLULUK',spoken:'BURSSUZLUK'});
 assert.equal(ensureNotebook(p).cards.length,0);
 assert.equal(weekMetrics(s.profiles[1],new Date()).total,0);
 p.readingLab.guides=['affix','sign'];
 const z=await encryptBackup(s,'002987');assert.ok(!JSON.stringify(z).includes('BURSSUZLUK'));
 const b=await decryptBackup(z,'002987');assert.deepEqual(validateBackup(b),[]);
 assert.deepEqual(migrate(b.state).profiles[0].readingLab,p.readingLab);
 assert.throws(()=>saveObservation(p,'sign-1','first','model',1,false));
 assert.throws(()=>saveObservation(p,'affix-1','transfer','ack',1,false));
 assert.throws(()=>saveObservation(p,'outside','outside','ack',1,false,{target:'<test>'}));
 p.readingLab.observations[0].spoken=42;assert.equal(validReadingLab(p.readingLab),false);
});
test('eski gözlemler ve yeni dosyalar çevrim dışı kullanıma hazır',()=>{
 assert.ok(validReadingLab({tutorial:true,attempts:[],observations:[{id:'read-1',stage:'first',outcome:'self',attempt:2,noticed:true,at:'2026-12-20T13:00:00.000Z'}]}));
 const sw=readFileSync('sw.js','utf8');
 for(const f of ['engines/extra','ui/extras','engines/weekly','ui/weekly'])assert.ok(sw.includes('src/'+f+'.js'));
});
