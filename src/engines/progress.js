import {MODULES} from './registry.js';
export function stats(events,module){
 const e=events.filter(x=>x.kind==='digital'&&(!module||x.module===module));const correct=e.filter(x=>x.correct).length;
 return {total:e.length,correct,accuracy:e.length?Math.round(correct/e.length*100):null};
}
export function recommend(events,activities){
 const available=MODULES.filter(m=>!['fluency','tymm'].includes(m.id)&&activities.some(a=>a.module===m.id&&a.type!=='observe'));
 const rank=available.map(m=>{const recent=events.filter(e=>e.kind==='digital'&&e.module===m.id).slice(-12);const s=stats(recent);return {id:m.id,score:s.total<3?100-s.total*8:100-s.accuracy+Math.min(12,Math.max(0,6-s.total)*2)}});
 rank.sort((a,b)=>b.score-a.score);return rank[0]?.id||'word';
}
export function selectActivities(list,events,module,limit=6){
 const recent=events.filter(e=>e.kind==='digital'&&e.module===module).slice(-10);
 const accuracy=stats(recent).accuracy;
 const level=recent.length<3?1:accuracy>=85?3:accuracy>=65?2:1;
 const last=new Map();events.forEach((e,i)=>last.set(e.activityId,i));
 return list.filter(a=>a.module===module).sort((a,b)=>(last.get(a.uid)??-1)-(last.get(b.uid)??-1)||Math.abs(a.difficulty-level)-Math.abs(b.difficulty-level)).slice(0,limit);
}
export function observationSummary(events){return events.filter(e=>e.kind==='observation').reduce((a,e)=>({sessions:a.sessions+1,substitutions:a.substitutions+e.substitutions,omissions:a.omissions+e.omissions,additions:a.additions+e.additions,selfCorrections:a.selfCorrections+e.selfCorrections}),{sessions:0,substitutions:0,omissions:0,additions:0,selfCorrections:0})}
