import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {trLower,suggestSyllables,checkSyllableParts,normalizeAnswer} from '../src/engines/language.js';
import {validatePackage} from '../src/engines/validator.js';import {stats,recommend,selectActivities,observationSummary} from '../src/engines/progress.js';import {validateBackup} from '../src/engines/backup.js';import {freshState,migrate,newProfile} from '../src/storage/db.js';
const pkg=JSON.parse(readFileSync(new URL('../content/starter.json',import.meta.url)));
const acts=pkg.activities.map(a=>({...a,uid:pkg.packageId+'/'+a.id}));
test('67 özgün içerik; her çalışma alanında etkinlik',()=>{assert.equal(pkg.activities.length,67);assert.equal(new Set(pkg.activities.map(a=>a.module)).size,10);assert.deepEqual(validatePackage(pkg),[])});
test('Türkçe I/İ ve Unicode',()=>{assert.equal(trLower('IĞDIR İSTANBUL'),'ığdır istanbul');assert.equal(normalizeAnswer('  ÇİÇEK  '),'çiçek')});
test('bilinen düzenli hecelere öneri',()=>{for(const [w,p] of [['kelebek',['ke','le','bek']],['pencere',['pen','ce','re']],['kitaplarımız',['ki','tap','la','rı','mız']],['arkadaş',['ar','ka','daş']]]){assert.deepEqual(suggestSyllables(w),p);assert.ok(checkSyllableParts(w,p))}});
test('yanlış şema, yinelenen seçenek ve yanlış hece parçaları reddedilir',()=>{assert.ok(validatePackage({...pkg,schemaVersion:'2'}).length);const bad=structuredClone(pkg);bad.activities[0].options=['aynı','aynı'];assert.ok(validatePackage(bad).length);const other=structuredClone(pkg);other.activities.find(a=>a.type==='order').parts=['mas','az'];assert.ok(validatePackage(other).length)});
test('isteğe bağlı alanlarda işaretleme ve yanlış tema reddi',()=>{const b=structuredClone(pkg);b.activities[0].stimulus='<script>';b.activities[0].themeId=9;assert.ok(validatePackage(b).length>=2)});
test('gözlem dijital doğruluğa katılmaz',()=>{const e=[{kind:'digital',module:'word',correct:true},{kind:'digital',module:'word',correct:false},{kind:'observation',module:'word',substitutions:2,omissions:1,additions:0,selfCorrections:1}];assert.deepEqual(stats(e),{total:2,correct:1,accuracy:50});assert.equal(observationSummary(e).substitutions,2)});
test('öneri, öncelikli okuma modüllerinden seçilir',()=>{assert.equal(recommend([],acts),'word');assert.ok(selectActivities(acts,[],'word',6).every(a=>a.module==='word'))});
test('tekrarlanan etkinlik önceliği düşer',()=>{let chosen=selectActivities(acts,[],'word',1)[0];const x=selectActivities(acts,[{kind:'digital',activityId:chosen.uid,module:'word',correct:true}],'word',1)[0];assert.notEqual(chosen.uid,x.uid)});
test('profiller bağımsız; geçerli yedek kabul',()=>{const s=freshState(),a=newProfile('A'),b=newProfile('B');a.settings.palette='ocean';assert.equal(b.settings.palette,'emerald');s.profiles.push(a,b);s.activeId=a.id;assert.deepEqual(validateBackup({format:'okuma-seruvenim-backup',version:1,state:s}),[]);assert.equal(migrate(s).profiles.length,2)});
test('bozuk yedek ve gelecekteki veri sürümü reddedilir',()=>{assert.ok(validateBackup({version:99}).length);assert.throws(()=>migrate({version:99}));const s=freshState();s.activeId='missing';assert.ok(validateBackup({format:'okuma-seruvenim-backup',version:1,state:s}).length)});

test('Sürüm etiketi, paket ve çevrim dışı önbellek sürümleri tutarlı',async()=>{
 const {APP_VERSION}=await import('../src/engines/registry.js');
 const meta=JSON.parse(readFileSync(new URL('../package.json',import.meta.url)));
 const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
 assert.equal(APP_VERSION,meta.version);assert.ok(sw.includes('os-v'+APP_VERSION));
});
test('Veli PIN’i altı rakamlı, tuzlanmış ve düz metin saklanmıyor',async()=>{
 const {createParentPin,verifyParentPin,isValidPin,validPinRecord}=await import('../src/engines/parent.js');
 assert.equal(isValidPin('1234'),false);assert.equal(isValidPin('012345'),true);
 const a=await createParentPin('012345');const b=await createParentPin('012345');
 assert.ok(validPinRecord(a));assert.notEqual(a.salt,b.salt);assert.notEqual(a.hash,b.hash);
 assert.equal(await verifyParentPin('012345',a),true);assert.equal(await verifyParentPin('123456',a),false);
 assert.equal(await verifyParentPin('012345',null),false);assert.equal(JSON.stringify(a).includes('"012345"'),false);
});
test('Eski profiller PIN olmadan açılır; yedek PIN içermiyor',async()=>{
 const {exportProfileState}=await import('../src/engines/parent.js');
 const old={version:1,activeId:null,profiles:[],packages:[]};assert.equal(migrate(old).parentPin,null);
 const s={...old,parentPin:{salt:'local',hash:'secret'}};
 assert.equal('parentPin' in exportProfileState(s),false);assert.ok('parentPin' in s);
});
test('Rozetler boş profilde kilitli, ilk deneme ile ilk keşif kazanılır',async()=>{
 const {evaluateAchievements,newlyEarned,adventureSummary}=await import('../src/engines/achievements.js');
 assert.equal(evaluateAchievements([]).length,12);assert.equal(evaluateAchievements([]).filter(b=>b.earned).length,0);
 const e={kind:'digital',activityId:'a/1',module:'word',correct:false,at:'2026-12-01T12:00:00'};
 assert.deepEqual(newlyEarned([],[e]).map(b=>b.id),['first']);
 assert.equal(adventureSummary([e]).accuracy,0);
});
test('Tekrarlanan cevaplar yeni farklı etkinlik sayılmaz; manuel gözlem hariç',async()=>{
 const {evaluateAchievements,adventureSummary}=await import('../src/engines/achievements.js');
 const e={kind:'digital',activityId:'a/1',module:'word',correct:true,at:'2026-12-01T12:00:00'};
 const events=[...Array(10).fill(e),{kind:'observation',activityId:'a/2',module:'word',at:'2026-12-02T12:00:00',correct:true}];
 const s=adventureSummary(events);assert.equal(s.uniqueCompleted,1);assert.equal(s.uniqueCorrect,1);assert.equal(s.days,1);assert.equal(s.attempts,10);
 assert.equal(evaluateAchievements(events).find(b=>b.id==='word').earned,false);
});
test('Farklı günler ardışık olmak zorunda değil; modül rozeti kalıcı ve profil bazlı',async()=>{
 const {evaluateAchievements,newlyEarned}=await import('../src/engines/achievements.js');
 const e=[1,2,4,6,9].map((d,i)=>({kind:'digital',activityId:'a/'+i,module:'word',correct:true,at:'2026-12-'+String(d).padStart(2,'0')+'T12:00:00'}));
 const b=evaluateAchievements(e);
 assert.ok(b.find(x=>x.id==='word').earned);assert.ok(b.find(x=>x.id==='three-days').earned);assert.equal(b.find(x=>x.id==='seven-days').earned,false);
 assert.equal(newlyEarned(e,[...e,{...e[0],correct:false}]).length,0);
 assert.equal(evaluateAchievements([]).find(x=>x.id==='word').earned,false);
});
test('Başlangıç paketinde bütün 12 rozet kazanılabilir',async()=>{
 const {evaluateAchievements}=await import('../src/engines/achievements.js');
 const result=acts.filter(a=>a.type!=='observe').map((a,i)=>({kind:'digital',activityId:a.uid,module:a.module,correct:true,at:'2026-12-'+String(i%9+1).padStart(2,'0')+'T12:00:00'}));
 assert.deepEqual(evaluateAchievements(result).filter(b=>!b.earned).map(b=>b.id),[]);
});
test('öğretici tekrar ilk yanıtı değiştirmez veya yeni kayıt üretmez',async()=>{
 const {firstResponse}=await import('../src/engines/feedback.js');
 const session={firstRecorded:false};assert.equal(firstResponse(session,'bayrak'),true);
 assert.equal(firstResponse(session,'bardak'),false);assert.equal(session.firstAnswer,'bayrak');
});
test('sözcük karşılaştırması Türkçe harfleri ve ek farklarını doğru ayırır',async()=>{
 const {wordDifferences}=await import('../src/engines/feedback.js');
 assert.deepEqual(wordDifferences('bardak','bayrak'),{expected:{prefix:'ba',difference:'rd',suffix:'ak'},actual:{prefix:'ba',difference:'yr',suffix:'ak'}});
 assert.deepEqual(wordDifferences('kalem','kale'),{expected:{prefix:'kale',difference:'m',suffix:''},actual:{prefix:'kale',difference:'',suffix:''}});
 assert.equal(wordDifferences('çiçek','çiçek').expected.difference,'');
 assert.equal(wordDifferences('kitap','kitaplar').actual.difference,'lar');
});
