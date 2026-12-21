import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {suggestSyllables} from '../src/engines/language.js';
import {freshState,newProfile,migrate} from '../src/storage/db.js';
import {validateBackup} from '../src/engines/backup.js';
import {encryptBackup,decryptBackup} from '../src/engines/secure-backup.js';
import {ensureNotebook,noteAnswer,sortedCards,activityKey,workshopKey,validNotebook} from '../src/engines/corrections.js';
import {labState,labSelect,labAttempt,labCheck,saveObservation,validReadingLab} from '../src/engines/reading.js';
import {READING_MODES,READING_TASKS,READING_OBSERVATIONS} from '../src/engines/reading-content.js';
import {WORKSHOP_CONTENT} from '../src/engines/workshop-content.js';
import {workshopRecord} from '../src/engines/workshops.js';
import {APP_VERSION} from '../src/engines/registry.js';
test('60 öz denetim adımı, Türkçe hece sınırları, kanıt ve seçenekler',()=>{
 assert.equal(READING_TASKS.length,60);
 assert.equal(new Set(READING_TASKS.map(t=>t.id)).size,60);
 for(const mode of READING_MODES) assert.equal(READING_TASKS.filter(t=>t.kind===mode.id).length,12);
 for(const t of READING_TASKS){
  assert.ok(t.text&&t.hint);
  assert.ok(t.options.includes(t.answer));assert.equal(t.options.length,new Set(t.options).size);
  assert.equal(labCheck(t,t.answer,t.evidence).correct,true);
  for(const o of t.options) if(o!==t.answer)assert.equal(labCheck(t,o,t.evidence).correct,false);
  if(t.parts)assert.deepEqual(t.parts,suggestSyllables(t.parts.join('')));
  if(t.kind==='read'){
    assert.ok(t.first!==t.text);assert.equal(t.parts.join(''),t.target);
    assert.equal(t.growth.at(-1),t.target);
    assert.ok(t.first.toLocaleLowerCase('tr-TR').includes(t.target));
    assert.ok(t.text.toLocaleLowerCase('tr-TR').includes(t.target));
    assert.ok(t.chunks[t.evidence]&&t.parts[t.spot]);
    assert.equal(labCheck(t,t.answer,(t.evidence+1)%t.chunks.length).correct,false);
  }
  if(t.kind==='robot')assert.equal(t.text.split(' ').length,t.other.split(' ').length+1);
  if(t.kind==='part'){
    assert.ok(t.options.every(o=>suggestSyllables(o).length===1));
    assert.equal(t.other+t.answer===t.text||t.text.replace(t.answer,'')===t.other,true);
  }
 }
});
test('aynı kaynaktaki hatalar tek karttır, sonradan düzeltme ve yeniden açma geçmişi korur',()=>{
 const p=newProfile('Deneme'),key=activityKey('pkg/step-1'),other=newProfile('Başka');
 const e={kind:'digital',module:'word',activityId:'pkg/step-1',at:'2026-12-01T15:03:00Z',correct:false,response:'kare'};
 p.events=[e,{...e,at:'2026-12-02T15:03:00Z'}, {...e,correct:true,at:'2026-12-03T15:03:00Z',response:'kale'},
  {...e,kind:'observation',activityId:'pkg/observed'}];
 const before=structuredClone(p.events);
 assert.equal(ensureNotebook(p).cards.length,1);
 assert.equal(sortedCards(p,true)[0].misses,2);
 assert.equal(sortedCards(p,false).length,0);
 noteAnswer(p,key,false,'kalem');
 const card=sortedCards(p,false)[0];
 assert.equal(card.firstResponse,'kare');assert.equal(card.previousFix,p.events[2].at);
 noteAnswer(p,key,true,'kale');noteAnswer(p,key,true,'kale');
 assert.equal(ensureNotebook(p).cards.length,1);
 assert.equal(card.fixes,2);assert.equal(card.misses,3);
 assert.equal(sortedCards(other,false).length,0);
 assert.ok(validNotebook(p.correctionBook));assert.deepEqual(p.events,before);
});
test('altı eski atölyede eksik yanıt uydurulmaz ve sonraki doğru aynı kartı kapatır',()=>{
 const p=newProfile('Deneme');
 p.workshopProgress={tutorials:[],attempts:Object.entries(WORKSHOP_CONTENT).map(([workshop,[t]])=>
  ({workshop,id:t.id,level:t.level,correct:false,mode:'independent',phase:null,at:new Date().toISOString()}))};
 assert.equal(sortedCards(p,false).length,6);
 for(const [kind,[t]] of Object.entries(WORKSHOP_CONTENT)){
  const card=p.correctionBook.cards.find(c=>c.key===workshopKey(kind,t.id));
  assert.equal(card.wrongResponse,null);
  workshopRecord(p,kind,t,'independent',true);
 }
 assert.equal(sortedCards(p,true).length,6);
 assert.equal(sortedCards(p,false).length,0);
});
test('bağımsız yanıt ve kanıt sonuçları ayrı saklanır, tekrar ilk denemeyi değiştirmez',()=>{
 const p=newProfile('Deneme'),t=labSelect(p,'read')[0];
 const result=labAttempt(p,t,t.answer,1,false,false);
 assert.deepEqual(result,{answerOK:true,proofOK:false,correct:false});
 labAttempt(p,t,t.answer,t.evidence,true,true);
 assert.equal(p.readingLab.attempts.length,1);assert.equal(p.readingLab.attempts[0].correct,false);
 assert.equal(sortedCards(p,true).length,1);
 assert.notEqual(labSelect(p,'read')[0],t);assert.equal(labSelect(p,'mix').length,5);
 assert.equal(p.events.length,0);
});
test('altı gözlem durumu ve deneme sayısı, yetişkin desteği, hedefler ve dijital sonuçlar ayrıdır',()=>{
 const pr=newProfile('Öğrenci');
 READING_OBSERVATIONS.forEach(([k],i)=>saveObservation(pr,'read-'+(i+1),'first',k,i?3:1,false));
 assert.equal(sortedCards(pr,false).length,1);assert.equal(sortedCards(pr,true).length,4);
 assert.equal(labState(pr).attempts.length,0);
 assert.ok(labState(pr).observations[1].noticed);
 saveObservation(pr,'read-6','transfer','first',1,false);
 assert.equal(sortedCards(pr,false).length,1);
 saveObservation(pr,'read-6','first','prompt',2,true);
 assert.equal(sortedCards(pr,false).length,0);assert.equal(sortedCards(pr,true).length,5);
 assert.throws(()=>saveObservation(pr,'read-6','first','self',1,false));
 assert.throws(()=>saveObservation(pr,'robot-1','first','first',1,false));
 assert.equal(validReadingLab(pr.readingLab),true);
});
test('şifreli yedek defteri ve öz denetimi korur, bozuk gözlem reddedilir',async()=>{
 const s=freshState(),p=newProfile('Test');
 s.profiles.push(p,newProfile('İki'));s.activeId=p.id;
 const t=labSelect(p,'read')[0];
 labAttempt(p,t,t.options[1],0,true,false);
 saveObservation(p,t.id,'transfer','prompt',3,true);
 const envelope=await encryptBackup(s,'007245');
 const b=await decryptBackup(envelope,'007245');
 assert.deepEqual(validateBackup(b),[]);const pr=migrate(b.state).profiles[0];
 assert.deepEqual(pr.readingLab,p.readingLab);assert.deepEqual(pr.correctionBook,p.correctionBook);
 assert.equal(ensureNotebook(b.state.profiles[1]).cards.length,0);
 b.state.profiles[0].readingLab.observations[0].attempt=0;assert.ok(validateBackup(b).length);
 b.state.profiles[0].readingLab.observations[0].attempt=3;
 const book=b.state.profiles[0].correctionBook;book.cards.push(book.cards[0]);assert.ok(validateBackup(b).length);
});
test('tüm yeni modüller önbelleğe alınır, sürüm tutarlıdır',()=>{
 const sw=readFileSync('sw.js','utf8'),pkg=JSON.parse(readFileSync('package.json','utf8'));
 assert.equal(APP_VERSION,pkg.version);assert.ok(sw.includes('os-v'+APP_VERSION));
 for(const f of ['engines/reading-content','engines/reading','engines/corrections','ui/notebook','ui/reading']){
   assert.ok(sw.includes('./src/'+f+'.js'));
 }
});
