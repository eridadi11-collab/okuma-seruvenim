import test from 'node:test';import assert from 'node:assert/strict';
import {notificationFeed,dismissNotification} from '../src/engines/notifications.js';
import {evaluateAchievements} from '../src/engines/achievements.js';
import {freshState,migrate,newProfile} from '../src/storage/db.js';
import {validateBackup} from '../src/engines/backup.js';
const ev=(i,day,correct=true)=>({kind:'digital',activityId:'os-starter-001/a'+i,module:'word',at:new Date(2026,11,day,12,0,i).toISOString(),correct});
const complete={id:'s1',module:'word',at:new Date(2026,11,7,12).toISOString(),completed:6};
test('tekil soru bildirimi yok; rozetler ve tamamlanmış serüven en yeni önce',()=>{
 const p={events:[ev(0,1),ev(1,2),ev(2,3),ev(3,4),ev(4,5),ev(4,6)],completedSessions:[complete]};
 const feed=notificationFeed(p);assert.equal(feed[0].type,'session');assert.equal(feed[0].target,'session-detail');assert.equal(feed[0].sessionId,'s1');assert.equal(feed[0].module,'word');
 assert.equal(feed.filter(x=>x.type==='activity'||x.type==='observation').length,0);
 const badges=feed.filter(x=>x.type==='badge');assert.equal(new Set(badges.map(x=>x.badgeId)).size,badges.length);assert.deepEqual(new Set(badges.map(x=>x.badgeId)),new Set(evaluateAchievements(p.events).filter(b=>b.earned).map(b=>b.id)));
 assert.ok(feed.every((n,i)=>i===0||Date.parse(feed[i-1].at)>=Date.parse(n.at)));
});
test('bir bildirimi açmak yalnız onu listeden çıkarır, veriyi silmez',()=>{
 const p={events:[ev(0,1),ev(1,1)],completedSessions:[complete]};
 const count=notificationFeed(p).length;assert.equal(count,2);
 assert.equal(dismissNotification(p,'session-s1'),true);assert.equal(notificationFeed(p).length,count-1);
 assert.equal(dismissNotification(p,'session-s1'),false);assert.equal(p.completedSessions.length,1);assert.equal(p.events.length,2);
 assert.equal(dismissNotification(p,'badge-first'),true);assert.equal(notificationFeed(p).length,0);
 p.events.push(ev(2,1));assert.equal(notificationFeed(p).length,0);
 p.completedSessions.push({...complete,id:'s2'});assert.equal(notificationFeed(p).length,1);
});
test('bildirimler profil bazlı, eski yedek ve yeni geçmiş uyumlu',()=>{
 const s=freshState(),a=newProfile('A'),b=newProfile('B');a.events.push(ev(1,1));a.completedSessions.push(complete);s.activeId=a.id;s.profiles=[a,b];assert.ok(notificationFeed(a).length);assert.equal(notificationFeed(b).length,0);
 dismissNotification(a,'session-s1');assert.deepEqual(validateBackup({format:'okuma-seruvenim-backup',version:1,state:s}),[]);assert.equal(migrate(s).profiles[0].completedSessions.length,1);assert.equal(notificationFeed(migrate(s).profiles[0]).some(x=>x.id==='session-s1'),false);
 delete b.completedSessions;delete b.dismissedNotificationIds;b.notificationsSeenAt=complete.at;assert.deepEqual(migrate(s).profiles[1].completedSessions,[]);assert.deepEqual(migrate(s).profiles[1].dismissedNotificationIds,[]);assert.deepEqual(validateBackup({format:'okuma-seruvenim-backup',version:1,state:s}),[]);
 a.dismissedNotificationIds=[99];assert.ok(validateBackup({format:'okuma-seruvenim-backup',version:1,state:s}).some(x=>x.includes('Açılan bildirim')));
 a.dismissedNotificationIds=[];a.completedSessions[0]={...complete,completed:99};assert.ok(validateBackup({format:'okuma-seruvenim-backup',version:1,state:s}).some(x=>x.includes('Serüven geçmişi')));
});
