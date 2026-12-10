import {MODULES} from './registry.js';
export function stats(events,module){
 const e=events.filter(x=>x.kind==='digital'&&(!module||x.module===module));const correct=e.filter(x=>x.correct).length;
 return {total:e.length,correct,accuracy:e.length?Math.round(correct/e.length*100):null};
}
export function coverage(list,events,module){
 const pool=list.filter(a=>!module||a.module===module),seen=new Set(events.map(e=>e.activityId));
 const completed=pool.filter(a=>seen.has(a.uid)).length;
 return {total:pool.length,completed,unseen:pool.length-completed};
}
// Use distinct latest first responses and the difficulty of those activities.
export function estimateLevel(list,events,module){
 const map=new Map(list.map(a=>[a.uid,a])),latest=new Map();
 for(const e of events)if(e.kind==='digital'&&e.module===module&&map.has(e.activityId)){latest.delete(e.activityId);latest.set(e.activityId,e)}
 const recent=[...latest.values()].slice(-8);if(recent.length<3)return 1;
 const levels=recent.map(e=>map.get(e.activityId).difficulty).sort((a,b)=>a-b);
 const base=levels[Math.floor((levels.length-1)/2)],accuracy=stats(recent).accuracy;
 return Math.max(1,Math.min(5,base+(recent.length>=4&&accuracy>=85?1:accuracy<65?-1:0)));
}
export function recommend(events,activities){
 const available=MODULES.filter(m=>!['fluency','tymm'].includes(m.id)&&activities.some(a=>a.module===m.id&&a.type!=='observe'));
 const rank=available.map(m=>{const recent=events.filter(e=>e.kind==='digital'&&e.module===m.id).slice(-12);const s=stats(recent),c=coverage(activities,events,m.id);return {id:m.id,score:(s.total<3?100-s.total*8:100-s.accuracy+Math.min(12,Math.max(0,6-s.total)*2))+(c.unseen?8:0)}});
 rank.sort((a,b)=>b.score-a.score);return rank[0]?.id||'word';
}
const DAY=86400000;
export function selectActivities(list,events,module,limit=6,now=Date.now()){
 const pool=list.filter(a=>a.module===module),size=Math.max(0,Math.min(pool.length,limit)),level=estimateLevel(pool,events,module);
 const hist=events.filter(e=>e.module===module),latest=new Map();
 hist.forEach((e,i)=>latest.set(e.activityId,{...e,index:i}));
 const byLevel=(a,b)=>Math.abs(a.difficulty-level)-Math.abs(b.difficulty-level)||a.difficulty-b.difficulty;
 const fresh=pool.filter(a=>!latest.has(a.uid)).sort(byLevel);
 const review=pool.filter(a=>latest.has(a.uid)).sort((a,b)=>{
  const x=latest.get(a.uid),y=latest.get(b.uid);
  return Number(x.correct!==false)-Number(y.correct!==false)||x.index-y.index||byLevel(a,b);
 });
 const due=review.filter(a=>{const e=latest.get(a.uid),age=now-Date.parse(e.at),gap=hist.length-1-e.index;return e.kind==='digital'&&(e.correct===false?(gap>=3||age>=DAY):(age>=7*DAY&&gap>=2));});
 if(!size)return [];
 // New work first, one spaced review if available, then a suitable fresh stretch item.
 const chosen=[],used=new Set();
 const add=a=>{if(a&&!used.has(a.uid)&&chosen.length<size){chosen.push(a);used.add(a.uid)}};
 const takeNew=due.length&&size>=3?Math.max(1,size-2):size;
 fresh.slice(0,takeNew).forEach(add);
 if(due.length&&size>=3)add(due[0]);
 if(chosen.length<size&&level>=2){
  add(fresh.find(a=>!used.has(a.uid)&&a.difficulty===Math.min(5,level+1)));
 }
 fresh.forEach(add);
 // If content is exhausted, prefer older items, not immediate back-to-back repetitions.
 due.forEach(add);
 [...review].sort((a,b)=>latest.get(a.uid).index-latest.get(b.uid).index||byLevel(a,b)).forEach(add);
 return chosen;
}
export function observationSummary(events){return events.filter(e=>e.kind==='observation').reduce((a,e)=>({sessions:a.sessions+1,substitutions:a.substitutions+e.substitutions,omissions:a.omissions+e.omissions,additions:a.additions+e.additions,selfCorrections:a.selfCorrections+e.selfCorrections}),{sessions:0,substitutions:0,omissions:0,additions:0,selfCorrections:0})}
