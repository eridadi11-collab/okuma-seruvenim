import test from 'node:test';import assert from 'node:assert/strict';
import {createUpdateCoordinator} from '../src/engines/update.js';
import {dateKey,dailyActivity,monthCalendar,recentCalendar} from '../src/engines/calendar.js';
import {AVATARS,AVATAR_NAMES} from '../src/engines/registry.js';
import {freshState,newProfile,migrate} from '../src/storage/db.js';
import {validateBackup} from '../src/engines/backup.js';
class Worker extends EventTarget{state='installing';messages=[];postMessage(m){this.messages.push(m)};install(){this.state='installed';this.dispatchEvent(new Event('statechange'))}}
class Registration extends EventTarget{waiting=null;installing=null;checks=0;async update(){this.checks++}}
class Container extends EventTarget{constructor(controller){super();this.controller=controller;this.reg=new Registration()}async register(url,options){this.options=options;return this.reg}change(c){this.controller=c;this.dispatchEvent(new Event('controllerchange'))}}
test('ilk kurulum güncelleme olarak gösterilmez ve kendiliğinden yeniden yüklemez',async()=>{
 const c=new Container(null);let reload=0;const u=createUpdateCoordinator(c,{reload:()=>reload++});await u.start();const w=new Worker();c.reg.installing=w;c.reg.dispatchEvent(new Event('updatefound'));w.install();c.change(w);
 assert.equal(u.snapshot().ready,false);assert.equal(reload,0);assert.equal(u.apply(),false);
});
test('yalnızca indirilmiş sürümde buton hazır olur; kullanıcı onayı etkinleştirir',async()=>{
 const c=new Container(new Worker());let reload=0;const u=createUpdateCoordinator(c,{reload:()=>reload++});await u.start();assert.equal(c.options.updateViaCache,'none');
 const w=new Worker();c.reg.installing=w;c.reg.dispatchEvent(new Event('updatefound'));assert.equal(u.snapshot().ready,false);c.reg.waiting=w;w.install();assert.equal(u.snapshot().ready,true);assert.equal(reload,0);await u.check();assert.equal(c.reg.checks,1);assert.equal(u.apply(),true);assert.deepEqual(w.messages,[{type:'OS_ACTIVATE_UPDATE'}]);assert.equal(reload,0);c.change(w);assert.equal(reload,1);
});
test('başka sekmenin etkinleştirmesi mevcut ekranı kendiliğinden yenilemez',async()=>{
 const c=new Container(new Worker());let reload=0;const u=createUpdateCoordinator(c,{reload:()=>reload++});await u.start();c.change(new Worker());assert.equal(reload,0);assert.equal(u.snapshot().ready,true);assert.equal(u.apply(),true);assert.equal(reload,1);
});
test('bekleyen sürüm uygulamayı açarken bulunur ve çevrim dışı hata mevcut sürümü bozmaz',async()=>{
 const c=new Container(new Worker()),w=new Worker();w.install();c.reg.waiting=w;c.reg.update=async()=>{throw Error('offline')};const u=createUpdateCoordinator(c);await u.start();assert.equal(u.snapshot().ready,true);await assert.rejects(u.check(),/offline/);assert.equal(u.snapshot().checking,false);assert.equal(u.snapshot().ready,true);
});
test('48 benzersiz profil simgesi, eski 8 indeks ve yedek uyumluluğu korunur',()=>{
 assert.equal(AVATARS.length,48);assert.equal(AVATAR_NAMES.length,48);assert.equal(new Set(AVATARS).size,48);assert.deepEqual(AVATARS.slice(0,8),['🌿','⭐','🐢','🦋','🚀','🐦','🐱','📚']);
 const s=freshState(),p=newProfile('Test');p.settings.avatar=47;s.profiles=[p];s.activeId=p.id;assert.equal(migrate(s).profiles[0].settings.avatar,47);assert.deepEqual(validateBackup({format:'okuma-seruvenim-backup',version:1,state:s}),[]);
});
test('takvim artık yıl, Pazartesi başlangıcı, dijital ve gözlem ayrımı doğru',()=>{
 const at=new Date(2024,1,29,12).toISOString(),events=[{kind:'digital',module:'word',at,correct:true},{kind:'digital',module:'story',at,correct:false},{kind:'observation',module:'fluency',at}];
 const c=monthCalendar(events,2024,1);assert.equal(c.dates.length,29);assert.equal(c.offset,3);assert.equal(c.activeDays,1);assert.equal(c.digital,2);assert.equal(c.observations,1);const day=c.dates[28].activity;assert.equal(day.correct,1);assert.equal(day.modules.size,3);assert.equal(dateKey(new Date(2024,1,29)),'2024-02-29');
 assert.equal(monthCalendar(events,2024,2).activeDays,0);const w=recentCalendar(events,new Date(2024,2,2));assert.equal(w.length,7);assert.equal(w.filter(x=>x.activity).length,1);
});
