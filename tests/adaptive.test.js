import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {adaptiveProfiles,buildDailyPlan,planForToday,dailyPlanProgress,validDailyPlan,CORE_COMPREHENSION} from '../src/engines/adaptive.js';
import {freshState,newProfile,migrate} from '../src/storage/db.js';
import {validateBackup} from '../src/engines/backup.js';
import {encryptBackup,decryptBackup} from '../src/engines/secure-backup.js';
const packs=['starter','pilot-001','expansion-001-revised'].map(f=>JSON.parse(readFileSync(new URL('../content/'+f+'.json',import.meta.url))));
const acts=packs.flatMap(p=>p.activities.map(a=>({...a,uid:p.packageId+'/'+a.id,contentRevision:p.contentRevision??1})));
const now=new Date(2026,11,11,12),yesterday=new Date(2026,11,10,8);
const event=(a,correct,at=yesterday,extra={})=>({kind:'digital',activityId:a.uid,module:a.module,contentRevision:a.contentRevision,correct,at:at.toISOString(),response:a.type==='choice'?a.options[correct?a.answer:a.options.findIndex((_,i)=>i!==a.answer)]:a.target,...extra});
const skill=(events,module,items=acts)=>adaptiveProfiles(items,events).find(x=>x.module===module);
test('başlangıç günlük planı 12 benzersiz dijital adım, 8 anlama adımı; TYMM ve gözlem zorunlu değil',()=>{
 for(const pool of [acts.slice(0,107),acts]){
  const plan=buildDailyPlan(pool,[],now),items=plan.groups.flatMap(g=>g.items);
  assert.ok(validDailyPlan(plan));assert.equal(items.length,12);assert.equal(new Set(items).size,12);
  assert.equal(plan.groups.filter(g=>CORE_COMPREHENSION.includes(g.module)).flatMap(g=>g.items).length,8);
  assert.ok(items.every(id=>pool.find(a=>a.uid===id).type!=='observe'));
  assert.equal(plan.groups[0].module,'word');assert.ok(plan.groups.every(g=>g.reason==='explore'));
 }
});
test('tek yanlış veya aynı adımın tekrarı destek kararı oluşturmaz; yetişkin gözlemi ayrı',()=>{
 const word=acts.filter(a=>a.module==='word');
 const ev=[...Array.from({length:12},()=>event(word[0],false)),{...event(word[1],false),kind:'observation'},event(word[2],true)];
 const p=skill(ev,'word');assert.equal(p.count,2);assert.equal(p.reason,'explore');assert.deepEqual(p.patterns,[]);
 const p2=skill([event(word[0],false),event(word[1],true),event(word[2],true)],'word');assert.equal(p2.reason,'practice');
});
test('birden çok farklı hata modülü öne alır, aynı tür iki hata örüntüsü olarak görünür',()=>{
 const morph=acts.filter(a=>a.module==='morphology').slice(0,4),ev=morph.map((a,i)=>event(a,i===3));
 const p=skill(ev,'morphology');assert.equal(p.reason,'support');assert.equal(p.patterns[0].id,'suffix');assert.equal(p.patterns[0].count,3);
 const plan=buildDailyPlan(acts,ev,now);assert.equal(plan.groups[0].module,'morphology');assert.equal(plan.groups[0].reason,'support');
 const chosen=plan.groups[0].items;assert.equal(chosen.filter(uid=>ev.some(e=>e.activityId===uid)).length,1);
});
test('kalıcı başarı düzeyi artırır; yalnız son 8 ayrı cevaba bakılır ve zaman sırası korunur',()=>{
 const items=acts.filter(a=>a.module==='word'&&a.difficulty===2).slice(0,6);
 assert.ok(items.length>=5);
 const ev=items.map(a=>event(a,true));let p=skill(ev,'word');assert.equal(p.reason,'stretch');assert.equal(p.level,3);
 const newest=event(items[0],false,now);p=skill([newest,...ev],'word');assert.equal(p.wrong,1);assert.equal(p.count,items.length);
 const all=acts.filter(a=>a.module==='word').slice(0,10);assert.equal(skill(all.map(a=>event(a,true)),'word').count,8);
});
test('değişmiş eski soru veya yüklü olmayan içerik beceri çıkarımına girmez',()=>{
 const a=acts.find(a=>a.uid==='os-starter-001/a018'),unchanged=acts.find(a=>a.uid==='os-pilot-002/p009');
 const ev=[event(a,false,yesterday,{contentRevision:1}),event(unchanged,true,yesterday,{contentRevision:1}),event(a,false,yesterday,{activityId:'missing/a'})];
 assert.equal(skill(ev,a.module).count,1);
});
test('plan aynı gün sabit, dijital kayıtlar yalnız günlük plana aitse sayılır, ertesi gün yeni plan',()=>{
 const a=newProfile('A'),b=newProfile('B'),plan=planForToday(a,acts,now);a.dailyPlan=plan;
 const id=plan.groups[0].items[0],item=acts.find(x=>x.uid===id);
 a.events.push(event(item,false,now),event(item,false,now,{dailyPlanDate:plan.date}),event(item,true,now,{dailyPlanDate:plan.date}));
 assert.equal(dailyPlanProgress(plan,a.events).completed,1);
 assert.strictEqual(planForToday(a,acts,now),plan);assert.equal(dailyPlanProgress(plan,b.events).completed,0);
 for(const uid of plan.groups.flatMap(g=>g.items).slice(1))a.events.push(event(acts.find(x=>x.uid===uid),true,now,{dailyPlanDate:plan.date}));
 assert.equal(dailyPlanProgress(plan,a.events).finished,true);
 const next=planForToday(a,acts,new Date(2026,11,12,12));assert.notEqual(next.date,plan.date);assert.equal(dailyPlanProgress(next,a.events).completed,0);
 assert.ok(validDailyPlan(planForToday(a,acts.filter(x=>x.uid!==id),now)));
});
test('az içerikte plan boşluklarla çökmüyor ve geçerli sınırları koruyor',()=>{
 const small=acts.filter(a=>a.module==='story').slice(0,2);
 const plan=buildDailyPlan(small,[],now);assert.equal(plan.groups.length,1);assert.equal(dailyPlanProgress(plan,[]).total,2);
 assert.equal(buildDailyPlan([],[],now).groups.length,0);assert.equal(validDailyPlan({...plan,groups:[...plan.groups,...plan.groups]}),false);
});
test('günlük plan ve ilk yanıt ilerlemesi şifreli yedekte korunur; eski kayıtlar yüklenir',async()=>{
 const s=freshState(),p=newProfile('A');s.profiles=[p];s.activeId=p.id;
 const old=structuredClone(s);assert.deepEqual(validateBackup({format:'okuma-seruvenim-backup',version:1,state:old}),[]);
 p.dailyPlan=buildDailyPlan(acts,p.events,now);const a=acts.find(a=>a.uid===p.dailyPlan.groups[0].items[0]);p.events.push(event(a,true,now,{dailyPlanDate:p.dailyPlan.date}));
 const back=await decryptBackup(await encryptBackup(s,'012345'),'012345');assert.deepEqual(migrate(back.state).profiles[0].dailyPlan,p.dailyPlan);assert.equal(dailyPlanProgress(p.dailyPlan,back.state.profiles[0].events).completed,1);
 p.dailyPlan.groups[0].items.push(p.dailyPlan.groups[0].items[0]);assert.ok(validateBackup({format:'okuma-seruvenim-backup',version:1,state:s}).length);
});
