import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {auditContent,activityFingerprint,packageReviewLabel} from '../src/engines/quality.js';
import {validateCatalog,loadCatalog} from '../src/engines/catalog.js';
import {coverage,estimateLevel,selectActivities} from '../src/engines/progress.js';
import {checkSyllableParts,isTurkishWordShape} from '../src/engines/language.js';
const read=n=>JSON.parse(readFileSync(new URL('../content/'+n,import.meta.url)));
const starter=read('starter.json'),pilot=read('pilot-001.json'),catalog=read('catalog.json');
const activities=[starter,pilot].flatMap(p=>p.activities.map(a=>({...a,uid:p.packageId+'/'+a.id})));
const now=Date.parse('2026-12-10T12:00:00Z');
const mk=(a,correct,days=0)=>({kind:'digital',activityId:a.uid,module:a.module,correct,at:new Date(now-days*86400000).toISOString()});
const pack=a=>({schemaVersion:'1.0',packageId:'test-pkg',title:'Denetim',grade:2,activities:a});
test('107 içerik katalog ve kalite taramasını geçer, uzman onayı iddia edilmez',()=>{
 assert.equal(activities.length,107);assert.equal(new Set(activities.map(a=>a.uid)).size,107);
 assert.deepEqual(auditContent(starter).errors,[]);const r=auditContent(pilot,[starter]);assert.deepEqual(r.errors,[]);assert.equal(r.review,'pending');
 assert.equal(packageReviewLabel(pilot),'Uzman incelemesi bekliyor');assert.match(packageReviewLabel({...pilot,localReview:{acknowledged:true}}),/uzman doğrulaması değil/);
});
test('sırası karıştırılmış kesin tekrar ve hatalı hedef-cevap engellenir',()=>{
 const a=structuredClone(starter.activities[0]),copy={...a,id:'dup',prompt:'Başka yönerge',options:['kalıp','kale','kalem'],answer:2};
 assert.equal(activityFingerprint(a),activityFingerprint(copy));
 assert.ok(auditContent(pack([copy]),[starter]).errors.some(e=>e.code==='DUPLICATE'));
 assert.ok(auditContent(pack([{...a,id:'wrong',answer:0}])).errors.some(e=>e.code==='MATCH'));
});
test('bilinmeyen sözcük, hece önerisinden sapma ve hayalî alanda gerçek sözcük uyarı verir',()=>{
 const a={...starter.activities[0],id:'unknown',stimulus:'yepyeni',options:['yepyeni','yeni'],answer:0};
 const report=auditContent(pack([a]));assert.equal(report.errors.length,0);assert.ok(report.warnings.some(e=>e.code==='LEXICON'));
 const hece={...starter.activities.find(a=>a.type==='order'),id:'hece',target:'kalem',parts:['kal','em']};assert.ok(auditContent(pack([hece])).warnings.some(e=>e.code==='SYLLABLE'));
 const hayal={...a,id:'hayal',module:'nonword',stimulus:'kalem',options:['kalem','mep'],answer:0};assert.ok(auditContent(pack([hayal])).warnings.some(e=>e.code==='NONWORD_KNOWN'));
 assert.ok(isTurkishWordShape('kâğıt'));assert.ok(checkSyllableParts('kâğıt',['kâ','ğıt']));
});
test('katalog güvenli yerel yollar, eşsiz kimlikler ve doğru etkinlik sayısı ister',async()=>{
 assert.equal(validateCatalog(catalog),true);
 assert.equal(validateCatalog({...catalog,packages:[{...catalog.packages[0],path:'../x.json'}]}),false);
 assert.equal(validateCatalog({...catalog,packages:[catalog.packages[0],catalog.packages[0]]}),false);
 const fake=async u=>({ok:true,json:async()=>({'catalog.json':catalog,'starter.json':starter,'pilot-001.json':pilot})[new URL(u).pathname.split('/').pop()]});
 const r=await loadCatalog(new URL('https://example.test/content/catalog.json'),fake);assert.equal(r.packages.length,2);assert.deepEqual(r.failures,[]);
 const bad=async u=>({ok:true,json:async()=>({'catalog.json':{...catalog,packages:[catalog.packages[0],{...catalog.packages[1],count:99}]},'starter.json':starter,'pilot-001.json':pilot})[new URL(u).pathname.split('/').pop()]});
 const r2=await loadCatalog(new URL('https://example.test/content/catalog.json'),bad);assert.equal(r2.packages.length,1);assert.equal(r2.failures.length,1);
});
test('boş geçmişte yalnızca yeni içerik; yanlış etkinliğin aralıklı dönüşü ve ilk kayıt korunur',()=>{
 const pool=activities.filter(a=>a.module==='word');const first=selectActivities(pool,[],'word',6,now);assert.equal(first.length,6);
 const events=first.map((a,i)=>mk(a,i!==0,1));const next=selectActivities(pool,events,'word',6,now);
 assert.equal(new Set(next.map(a=>a.uid)).size,next.length);
 assert.equal(next.filter(a=>!events.some(e=>e.activityId===a.uid)).length,5);
 assert.ok(next.some(a=>a.uid===first[0].uid));
 assert.deepEqual(coverage(pool,events,'word'),{total:12,completed:6,unseen:6});
 const one=selectActivities(pool,[mk(first[0],false)],'word',6,now);assert.ok(!one.some(a=>a.uid===first[0].uid));
});
test('beş zorluk düzeyi, tekrar edilen tek soru seviyeyi yükseltmez, tükenen havuz güvenle döner',()=>{
 const pool=Array.from({length:15},(_,i)=>({uid:'w'+i,module:'word',difficulty:Math.floor(i/3)+1,type:'choice'}));
 const recent=pool.slice(9,13).map(a=>mk(a,true,1));
 assert.equal(estimateLevel(pool,recent,'word'),5);
 assert.equal(estimateLevel(pool,Array(10).fill(mk(pool[10],true)),'word'),1);
 assert.equal(estimateLevel(pool,recent.map(e=>({...e,correct:false})),'word'),3);
 const all=pool.map(a=>mk(a,true,10)),chosen=selectActivities(pool,all,'word',6,now);assert.equal(chosen.length,6);assert.equal(new Set(chosen.map(a=>a.uid)).size,6);
});
