import {ACHIEVEMENTS} from './achievements.js';
import {MODULES} from './registry.js';
import {dateKey} from './calendar.js';
const notificationModuleName=id=>MODULES.find(m=>m.id===id)?.title||'Çalışma';
export function notificationFeed(profile){
 const dismissed=new Set(profile.dismissedNotificationIds||[]);
 const items=[],events=(profile.events||[]).map((e,index)=>({e,index})).filter(x=>Number.isFinite(Date.parse(x.e.at))).sort((a,b)=>Date.parse(a.e.at)-Date.parse(b.e.at)||a.index-b.index);
 const correct=new Set(),days=new Set(),moduleCorrect=new Map(),earned=new Set();let attempts=0;
 for(const {e} of events){
  if(e.kind==='digital'){
   attempts++;days.add(dateKey(new Date(e.at)));
   if(e.correct===true){correct.add(e.activityId);if(!moduleCorrect.has(e.module))moduleCorrect.set(e.module,new Set());moduleCorrect.get(e.module).add(e.activityId)}
   for(const b of ACHIEVEMENTS){if(earned.has(b.id))continue;const count=b.measure==='attempts'?attempts:b.measure==='correct'?correct.size:b.measure==='days'?days.size:moduleCorrect.get(b.module)?.size||0;if(count>=b.goal){earned.add(b.id);items.push({id:'badge-'+b.id,at:e.at,type:'badge',title:'Yeni rozet: '+b.name,description:b.description,target:'adventure',badgeId:b.id})}}
  }
 }
 for(const s of profile.completedSessions||[])if(Number.isFinite(Date.parse(s.at)))items.push({id:'session-'+s.id,at:s.at,type:'session',title:'Serüven tamamlandı',description:notificationModuleName(s.module)+' · '+s.completed+' etkinlik',target:'session-detail',sessionId:s.id,module:s.module});
 return items.filter(n=>!dismissed.has(n.id)).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)||({badge:2,session:1}[b.type]-{badge:2,session:1}[a.type]));
}
// The badge counts actionable notifications, not viewed menus or individual questions.
export function dismissNotification(profile,id){
 if(!notificationFeed(profile).some(n=>n.id===id))return false;
 profile.dismissedNotificationIds??=[];
 profile.dismissedNotificationIds.push(id);
 return true;
}
