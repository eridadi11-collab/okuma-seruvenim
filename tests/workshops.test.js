import test from 'node:test';
import assert from 'node:assert/strict';
import {TR_ALPHABET,WORKSHOPS,WORKSHOP_CONTENT} from '../src/engines/workshop-content.js';
import {workshopCompare,workshopTutorial,workshopSelect,workshopLevel,workshopRecord,workshopStats,workshopCheck,workshopMarkTutorial,workshopValid} from '../src/engines/workshops.js';
import {newProfile,freshState,migrate} from '../src/storage/db.js';
import {validateBackup} from '../src/engines/backup.js';
import {encryptBackup,decryptBackup} from '../src/engines/secure-backup.js';
test('Türkçe alfabe ve sözlük sırası: ortak önek, kısa sözcük, I/İ ve Türkçe harfler',()=>{
 assert.equal(TR_ALPHABET.length,29);
 for(let i=1;i<TR_ALPHABET.length;i++)assert.ok(workshopCompare(TR_ALPHABET[i-1],TR_ALPHABET[i])<0);
 assert.deepEqual(['Ananas','Armut','Ceviz','Araba','Deniz','Kitap'].sort(workshopCompare),['Ananas','Araba','Armut','Ceviz','Deniz','Kitap']);
 assert.deepEqual(['Armut','Araba','Aramak'].sort(workshopCompare),['Araba','Aramak','Armut']);
 assert.deepEqual(['İncir','Işık','Islak','İp'].sort(workshopCompare),['Islak','Işık','İncir','İp']);
 assert.deepEqual(['elmas','el','elma'].sort(workshopCompare),['el','elma','elmas']);
 assert.equal(workshopCompare('ÜZÜM','üzüm'),0);
});
test('135 atölye görevinin kimlik, seçenek, düzey ve yanıt bütünlüğü',()=>{
 const ids=new Set();let count=0;
 for(const w of WORKSHOPS){const tasks=WORKSHOP_CONTENT[w.id];assert.equal(tasks.length,w.id==='dictionary'?60:15);
 for(const t of tasks){count++;assert.ok(!ids.has(t.id));ids.add(t.id);assert.ok(t.level>=1&&t.level<=w.levels.length);
  if(t.options){assert.equal(new Set(t.options).size,t.options.length);assert.ok(t.options.includes(t.answer??t.target))}
  if(w.id==='dictionary'){assert.equal(new Set(t.items).size,t.items.length);assert.ok(t.items.every(s=>[...s].every(c=>TR_ALPHABET.includes(c)||c==='â')));assert.ok(workshopCheck(t,w.id,[...t.items].sort(workshopCompare)));assert.equal(workshopCheck(t,w.id,t.items.slice(1)),false)}
  if(w.id==='letters')assert.ok(workshopCheck(t,w.id,t.target));
  if(w.id==='syllables'){assert.equal(t.parts.join(''),t.target);for(const syllable of t.parts)assert.equal([...syllable].filter(x=>'aeıioöuü'.includes(x)).length,1);assert.ok(workshopCheck(t,w.id,t.parts))}
  if(w.id==='evidence'){assert.ok(t.sentences[t.evidence]);assert.ok(workshopCheck(t,w.id,t.answer,t.evidence));assert.equal(workshopCheck(t,w.id,t.answer,(t.evidence+1)%t.sentences.length),false)}
  if(w.id==='suffix'||w.id==='meaning')assert.ok(workshopCheck(t,w.id,t.answer))
 }}
 assert.equal(count,135)
});
test('öğretici her atölyede çalışır; sözlük animasyonu doğru yer değişimini gösterir',()=>{
 for(const w of WORKSHOPS){const frames=workshopTutorial(w.id);assert.ok(frames.length>=4);assert.ok(frames.every(f=>f.text&&f.words.length))}
 assert.deepEqual(workshopTutorial('dictionary').at(-1).words,['araba','aramak','armut'])
});
test('yeni içerik, bağımsız düzey ilerlemesi ve ayrı rehberli kayıt',()=>{
 const pr=newProfile('Öğrenci'),other=newProfile('Diğer');
 const tasks=workshopSelect(pr,'dictionary',1,'independent');assert.equal(tasks.length,5);
 for(const t of tasks.slice(0,3))workshopRecord(pr,'dictionary',t,'independent',true);
 assert.equal(workshopLevel(pr,'dictionary'),2);assert.equal(workshopLevel(other,'dictionary'),1);
 const next=workshopSelect(pr,'dictionary',1,'independent');assert.ok(next.every(t=>!tasks.slice(0,3).includes(t)));
 for(const t of tasks)workshopRecord(pr,'dictionary',t,'guided',false);
 const s=workshopStats(pr,'dictionary');assert.equal(s.independent,3);assert.equal(s.guided,5);assert.equal(s.accuracy,100);assert.equal(workshopStats(other,'dictionary').attempts,0)
});
test('atölye verisi profil geçmişi ve 6 rakamlı şifreli yedekle korunur',async()=>{
 const state=freshState(),pr=newProfile('Öğrenci');state.profiles.push(pr);state.activeId=pr.id;
 const t=WORKSHOP_CONTENT.evidence[0];workshopRecord(pr,'evidence',t,'independent',false,'evidence');workshopMarkTutorial(pr,'evidence');
 assert.ok(workshopValid(pr.workshopProgress));assert.equal(workshopStats(pr,'evidence').evidenceErrors,1);
 const backup={format:'okuma-seruvenim-backup',version:1,state};assert.deepEqual(validateBackup(backup),[]);
 const env=await encryptBackup(state,'012345'),restored=await decryptBackup(env,'012345');
 assert.deepEqual(restored.state.profiles[0].workshopProgress,pr.workshopProgress);
 assert.deepEqual(migrate(state).profiles[0].workshopProgress,pr.workshopProgress);
 pr.workshopProgress.attempts[0].level=99;assert.ok(validateBackup(backup).length)
});
