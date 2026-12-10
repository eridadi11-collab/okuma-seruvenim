import {ACHIEVEMENTS} from './achievements.js';
import {MODULES} from './registry.js';
import {dateKey} from './calendar.js';
const notificationModuleName=id=>MODULES.find(m=>m.id===id)?.title||'Çalışma';
export function notificationFeed(profile){
 const items=[],events=(profile.events||[]).map((e,index)=>({e,index})).filter(x=>Number.isFinite(Date.parse(x.e.at))).sort((a,b)=>Date.parse(a.e.at)-Date.parse(b.e.at)||a.index-b.index);
 const correct=new Set(),days=new Set(),moduleCorrect=new Map(),earned=new Set();let attempts=0;
 for(const {e,index} of events){
  if(e.kind==='digital'){
   attempts++;days.add(dateKey(new Date(e.at)));
   if(e.correct===true){correct.add(e.activityId);if(!moduleCorrect.has(e.module))moduleCorrect.set(e.module,new Set());moduleCorrect.get(e.module).add(e.activityId)}
   items.push({id:'event-'+index,at:e.at,type:'activity',title:'Etkinlik tamamlandı',description:notificationModuleName(e.module),target:'calendar'});
   for(const b of ACHIEVEMENTS){if(earned.has(b.id))continue;const count=b.measure==='attempts'?attempts:b.measure==='correct'?correct.size:b.measure==='days'?days.size:moduleCorrect.get(b.module)?.size||0;if(count>=b.goal){earned.add(b.id);items.push({id:'badge-'+b.id,at:e.at,type:'badge',title:'Yeni rozet: '+b.name,description:b.description,target:'adventure',badgeId:b.id})}}
  }else if(e.kind==='observation')items.push({id:'event-'+index,at:e.at,type:'observation',title:'Okuma gözlemi kaydedildi',description:notificationModuleName(e.module),target:'calendar'});
 }
 for(const s of profile.completedSessions||[])if(Number.isFinite(Date.parse(s.at)))items.push({id:'session-'+s.id,at:s.at,type:'session',title:'Serüven tamamlandı',description:notificationModuleName(s.module)+' · '+s.completed+' etkinlik',target:'calendar'});
 return items.sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)||({badge:3,session:2,activity:1,observation:1}[b.type]-{badge:3,session:2,activity:1,observation:1}[a.type]));
}
export function hasUnreadNotifications(profile){
 const seen=Date.parse(profile.notificationsSeenAt||'');const isNew=e=>Number.isFinite(Date.parse(e.at))&&(!Number.isFinite(seen)||Date.parse(e.at)>seen);return (profile.events||[]).some(isNew)||(profile.completedSessions||[]).some(isNew);
}
