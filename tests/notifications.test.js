import test from 'node:test';import assert from 'node:assert/strict';
import {notificationFeed,hasUnreadNotifications} from '../src/engines/notifications.js';
import {evaluateAchievements} from '../src/engines/achievements.js';
import {freshState,migrate,newProfile} from '../src/storage/db.js';
import {validateBackup} from '../src/engines/backup.js';
const ev=(i,day,correct=true)=>({kind:'digital',activityId:'os-starter-001/a'+i,module:'word',at:new Date(2026,11,day,12,0,i).toISOString(),correct});
test('bildirimler en yeni önce, rozete tek olay, çalışma kaydı takvime gider',()=>{
 const p={events:[ev(0,1),ev(1,2),ev(2,3),ev(3,4),ev(4,5),ev(4,6)],completedSessions:[{id:'s1',module:'word',at:new Date(2026,11,7,12).toISOString(),completed:6}]};
 const feed=notificationFeed(p);assert.equal(feed[0].type,'session');assert.equal(feed[0].target,'calendar');assert.equal(feed.filter(x=>x.type==='activity').length,6);
 const badges=feed.filter(x=>x.type==='badge');assert.equal(new Set(badges.map(x=>x.badgeId)).size,badges.length);assert.deepEqual(new Set(badges.map(x=>x.badgeId)),new Set(evaluateAchievements(p.events).filter(b=>b.earned).map(b=>b.id)));
 assert.ok(feed.every((n,i)=>i===0||Date.parse(feed[i-1].at)>=Date.parse(n.at)));assert.equal(hasUnreadNotifications(p),true);p.notificationsSeenAt=new Date(2026,11,8).toISOString();assert.equal(hasUnreadNotifications(p),false);
});
test('bildirimler profil bazlı, eski yedek ve yeni geçmiş uyumlu',()=>{
 const s=freshState(),a=newProfile('A'),b=newProfile('B');a.events.push(ev(1,1));a.completedSessions.push({id:'s1',module:'word',at:new Date(2026,11,1,13).toISOString(),completed:1});s.activeId=a.id;s.profiles=[a,b];assert.ok(notificationFeed(a).length);assert.equal(notificationFeed(b).length,0);
 assert.deepEqual(validateBackup({format:'okuma-seruvenim-backup',version:1,state:s}),[]);assert.equal(migrate(s).profiles[0].completedSessions.length,1);
 delete b.completedSessions;delete b.notificationsSeenAt;assert.deepEqual(migrate(s).profiles[1].completedSessions,[]);assert.deepEqual(validateBackup({format:'okuma-seruvenim-backup',version:1,state:s}),[]);
 a.completedSessions[0].completed=99;assert.ok(validateBackup({format:'okuma-seruvenim-backup',version:1,state:s}).some(x=>x.includes('Serüven geçmişi')));
});
