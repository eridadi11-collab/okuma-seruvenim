import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {auditContent,followsPracticeVowelHarmony} from '../src/engines/quality.js';
import {EXPANSION_REVISION,reviseKnownPackage,reviseKnownState,activityForRecordedAnswer} from '../src/engines/content-revision.js';
import {freshState,newProfile} from '../src/storage/db.js';
import {suggestSyllables} from '../src/engines/language.js';
const read=n=>JSON.parse(readFileSync(new URL('../content/'+n,import.meta.url)));
const starter=read('starter.json'),pilot=read('pilot-001.json'),revised=read('expansion-001-revised.json');
const old=()=>{const p=structuredClone(revised);delete p.contentRevision;const map=new Map(EXPANSION_REVISION.changes.map(c=>[c.before.id,c.before]));p.activities=p.activities.map(a=>structuredClone(map.get(a.id)??a));return p};
test('207 adım benzersiz, hece sınırları, ek birleştirme ve hayalî ses uyumu revizyondan sonra tutarlı',()=>{
 const pkgs=[starter,pilot,revised],previous=[],all=pkgs.flatMap(p=>p.activities);
 assert.equal(all.length,207);
 assert.equal(new Set(pkgs.flatMap(p=>p.activities.map(a=>p.packageId+'/'+a.id))).size,207);
 for(const p of pkgs){const r=auditContent(p,previous);assert.deepEqual(r.errors,[]);assert.ok(!r.warnings.some(w=>['NONWORD_KNOWN','NONWORD_HARMONY','SYLLABLE'].includes(w.code)));previous.push(p)}
 for(const a of all.filter(a=>a.type==='order'))assert.deepEqual(a.parts,suggestSyllables(a.target));
 for(const a of all.filter(a=>a.module==='morphology'))assert.equal(a.stimulus.split(/\s*\+\s*/).join(''),a.options[a.answer]);
 assert.equal(followsPracticeVowelHarmony('nüpak'),false);assert.equal(followsPracticeVowelHarmony('nüpek'),true);
 const bad={schemaVersion:'1.0',packageId:'bad',title:'denetim',grade:2,activities:[{id:'bad-1',module:'nonword',type:'choice',difficulty:1,prompt:'Aynısını bul.',stimulus:'mep',options:['mep','met','nüpak'],answer:0}]};
 const report=auditContent(bad);assert.ok(report.warnings.some(x=>x.code==='NONWORD_KNOWN'&&x.message.includes('met')));assert.ok(report.warnings.some(x=>x.code==='NONWORD_HARMONY'));
});
test('tanınan eski genişleme revizyon 2 olur, öğrenci ve paket kimlikleri korunur',async()=>{
 const p=old();p.localReview={acknowledged:true,at:'2026-12-10T00:00:00Z'};
 const state=freshState(),profile=newProfile('Test');state.profiles=[profile];state.activeId=profile.id;state.packages=[p];
 profile.events=[{kind:'digital',activityId:p.packageId+'/exp01-034',module:'nonword',correct:false,response:'mivop',at:'2026-12-10T00:00:00Z'}];
 const before=structuredClone(state),after=await reviseKnownState(state);
 assert.deepEqual(state,before);assert.deepEqual(after.profiles,before.profiles);assert.equal(after.activeId,before.activeId);
 assert.equal(after.packages[0].contentRevision,2);assert.equal(after.packages[0].packageId,p.packageId);
 assert.deepEqual(after.packages[0].activities,revised.activities);assert.deepEqual(after.packages[0].previousLocalReview,p.localReview);assert.equal(after.packages[0].localReview,undefined);
 assert.equal(await reviseKnownState(after),after);
 const current={...after.packages[0].activities.find(a=>a.id==='exp01-034'),contentRevision:2};
 assert.equal(activityForRecordedAnswer(profile.events[0],current).stimulus,'mivok');
 assert.equal(activityForRecordedAnswer({...profile.events[0],contentRevision:2},current).stimulus,'mivip');
});
test('kurulu olmayan paket eklenmez, özel ve değiştirilmiş paketler dokunulmadan kalır',async()=>{
 const s=freshState();assert.equal(await reviseKnownState(s),s);
 const custom=old();custom.activities[0].feedback='Özel öğretmen notu.';assert.equal(await reviseKnownPackage(custom),custom);
 const unrelated={...old(),packageId:'other-package'};assert.equal(await reviseKnownPackage(unrelated),unrelated);
 const n=await reviseKnownPackage(revised);assert.equal(n,revised);
});
