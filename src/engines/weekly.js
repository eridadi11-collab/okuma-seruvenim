import {READING_BY_ID} from './reading-content.js';
import {EXTRA_BY_ID} from './extra.js';
import {dateKey} from './calendar.js';

export function weekOf(date){
 const start=new Date(date);
 start.setHours(0,0,0,0);
 start.setDate(start.getDate()-(start.getDay()+6)%7);
 return start;
}
export function shiftDate(date,n){
 const d=new Date(date);d.setDate(d.getDate()+n);return d;
}
export function observationGroup(o){
 if(o.stage==='outside')return 'outside';
 return EXTRA_BY_ID.get(o.id)?.kind||o.stage;
}
export function targetOf(o){
 return o.target||EXTRA_BY_ID.get(o.id)?.target||READING_BY_ID.get(o.id)?.target;
}
export function weekMetrics(pr,day,group='all'){
 const start=weekOf(day),end=shiftDate(start,7);
 const within=e=>Date.parse(e.at)>=start.getTime()&&Date.parse(e.at)<end.getTime();
 const all=(pr.readingLab?.observations||[]).filter(e=>within(e)&&(group==='all'||observationGroup(e)===group));
 const rows=all.filter(e=>!e.review),count=key=>rows.filter(e=>e.outcome===key).length;
 const digital=(pr.readingLab?.attempts||[]).filter(e=>within(e)&&READING_BY_ID.get(e.id)?.kind==='read');
 const first=count('first'),errors=rows.length-first;
 return {key:dateKey(start),start,end:shiftDate(end,-1),all,total:rows.length,first,errors,count,
   self:count('self'),supported:['prompt','point','letters','help','model'].reduce((n,k)=>n+count(k),0),
   noticed:rows.filter(e=>e.noticed).length,unresolved:count('pending')+count('ack'),
   transfer:rows.filter(e=>e.stage==='transfer').length,transferOK:rows.filter(e=>e.stage==='transfer'&&e.outcome==='first').length,
   answers: digital.filter(e=>e.answerOK).length,proofs:digital.filter(e=>e.proofOK).length,digital:digital.length};
}
export const sampleRatio=(n,d)=>d?n+' / '+d+'  ·  %'+Math.round(n*100/d):'—';
