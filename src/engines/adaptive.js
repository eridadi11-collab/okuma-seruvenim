// Explainable, local-only adaptive practice. Digital results are not oral reading measurements.
import {dateKey} from './calendar.js';
import {normalizeAnswer,isTurkishWordShape} from './language.js';
import {selectActivities} from './progress.js';
import {activityForRecordedAnswer} from './content-revision.js';

export const DAILY_LIMIT=12;
export const DAILY_REASONS={explore:'Alanı tanıma',support:'Pekiştirme önceliği',practice:'Düzenli çalışma',stretch:'Biraz daha ileri'};
export const CORE_DECODING=['word','syllable','morphology','nonword','writing'];
export const CORE_COMPREHENSION=['sentence','meaning','story'];
const coreModules=[...CORE_DECODING,...CORE_COMPREHENSION];
const cueLabels={end:'Son bölümü farklı sözcük seçimi',letters:'Farklı sözcük seçimi',order:'Hece sıralama adımı',suffix:'Ek seçimi adımı',sentence:'Cümle bilgisi adımı',text:'Metin sorusu',writing:'Yazılı sözcük adımı','çıkarım':'Çıkarım sorusu','neden-sonuç':'Neden-sonuç sorusu','açık-bilgi':'Açık bilgi sorusu','olay-sırası':'Olay sırası sorusu','olumsuzluk':'Olumsuzluk içeren soru','ayrıntı':'Ayrıntı sorusu'};
const focusTags=['çıkarım','neden-sonuç','açık-bilgi','olay-sırası','olumsuzluk','ayrıntı'];
const digitalPool=activities=>activities.filter(a=>coreModules.includes(a.module)&&a.type!=='observe');
function comparable(event,a){
 if(!a||event.kind!=='digital'||event.module!==a.module||typeof event.correct!=='boolean')return false;
 const previous=event.contentRevision??1,current=a.contentRevision??1;
 if(previous===current)return true;
 // v0.3.1 retained IDs for unchanged items. Changed legacy questions are not used as evidence.
 return previous===1&&current===2&&/^(os-starter-001|os-pilot-002|os-expansion-001)\//.test(a.uid)&&activityForRecordedAnswer(event,a)===a;
}
function wordCue(expected,actual){
 if(typeof expected!=='string'||typeof actual!=='string'||!isTurkishWordShape(expected)||!isTurkishWordShape(actual))return null;
 const a=[...normalizeAnswer(expected)],b=[...normalizeAnswer(actual)];let prefix=0;
 while(prefix<Math.min(a.length,b.length)&&a[prefix]===b[prefix])prefix++;
 if(a.join('')===b.join(''))return null;
 return prefix>=2&&prefix>=Math.ceil(Math.min(a.length,b.length)/2)?'end':'letters';
}
function answerCue(a,event){
 if(event.correct)return null;
 if(['word','nonword'].includes(a.module)&&a.type==='choice'){
  if(!a.options.some((s,i)=>i!==a.answer&&s===event.response))return null;
  return wordCue(a.options[a.answer],event.response);
 }
 if(a.module==='syllable'&&a.type==='order')return 'order';
 if(a.module==='morphology'&&a.type==='choice')return 'suffix';
 if(a.module==='writing'&&a.type==='write')return 'writing';
 const tagged=focusTags.find(t=>Array.isArray(a.skillTags)&&a.skillTags.includes(t));
 return tagged||(a.module==='sentence'?'sentence':['meaning','story'].includes(a.module)?'text':null);
}
function cueMatches(a,cue){
 if(cue==='end'||cue==='letters')return a.type==='choice'&&['word','nonword'].includes(a.module)&&a.options.some((s,i)=>i!==a.answer&&wordCue(a.options[a.answer],s)===cue);
 if(focusTags.includes(cue))return Array.isArray(a.skillTags)&&a.skillTags.includes(cue);
 return {order:'syllable',suffix:'morphology',sentence:'sentence',writing:'writing'}[cue]===a.module||cue==='text'&&['meaning','story'].includes(a.module);
}
export function adaptiveProfiles(activities,events){
 const pool=digitalPool(activities),lookup=new Map(pool.map(a=>[a.uid,a])),latest=new Map();
 const seenIds=new Set(events.map(e=>e.activityId));
 const chronological=events.map((e,i)=>({e,i})).filter(({e})=>Number.isFinite(Date.parse(e.at))).sort((a,b)=>Date.parse(a.e.at)-Date.parse(b.e.at)||a.i-b.i);
 for(const {e} of chronological){const a=lookup.get(e.activityId);if(comparable(e,a)){latest.delete(a.uid);latest.set(a.uid,e)}}
 return coreModules.filter(m=>pool.some(a=>a.module===m)).map(module=>{
  const all=[...latest.values()].filter(e=>e.module===module),recent=all.slice(-8),count=recent.length,correct=recent.filter(e=>e.correct).length,wrong=count-correct,accuracy=count?Math.round(correct/count*100):null;
  const reason=count<3?'explore':wrong>=2&&accuracy<70?'support':count>=5&&accuracy>=85?'stretch':'practice';
  const cues=new Map();
  for(const e of recent){const cue=answerCue(lookup.get(e.activityId),e);if(cue)cues.set(cue,(cues.get(cue)||0)+1)}
  const patterns=[...cues.entries()].filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]).map(([id,n])=>({id,label:cueLabels[id],count:n}));
  const levels=recent.map(e=>lookup.get(e.activityId).difficulty).sort((a,b)=>a-b),base=count<3?1:levels[Math.floor((levels.length-1)/2)];
  const level=Math.max(1,Math.min(5,base+(reason==='support'?-1:reason==='stretch'?1:0)));
  const unseen=pool.filter(a=>a.module===module&&!seenIds.has(a.uid)).length;
  return {module,count,correct,wrong,accuracy,reason,patterns,level,unseen,last:all.length?Date.parse(all.at(-1).at):0};
 });
}
function rankSkills(profiles,modules){
 const priority={support:0,explore:1,practice:2,stretch:3};
 return profiles.filter(p=>modules.includes(p.module)).sort((a,b)=>priority[a.reason]-priority[b.reason]||(a.reason==='support'&&b.reason==='support'?a.accuracy-b.accuracy:0)||Number(b.unseen>0)-Number(a.unseen>0)||a.last-b.last||a.count-b.count||modules.indexOf(a.module)-modules.indexOf(b.module));
}
function adaptiveItems(activities,events,profile,limit,now){
 const pool=digitalPool(activities).filter(a=>a.module===profile.module),seen=new Map();
 for(const e of events)if(e.module===profile.module&&e.kind==='digital'&&Number.isFinite(Date.parse(e.at))){const prev=seen.get(e.activityId);if(!prev||Date.parse(prev.at)<=Date.parse(e.at))seen.set(e.activityId,e)}
 const level=profile.level,pattern=profile.patterns[0]?.id;
 const byFit=(a,b)=>Math.abs(a.difficulty-level)-Math.abs(b.difficulty-level)||Number(!!pattern&&cueMatches(b,pattern))-Number(!!pattern&&cueMatches(a,pattern))||a.difficulty-b.difficulty;
 const fresh=pool.filter(a=>!seen.has(a.uid)).sort(byFit);
 const selected=[],used=new Set(),add=a=>{if(a&&!used.has(a.uid)&&selected.length<limit){used.add(a.uid);selected.push(a)}};
 // One spaced error review, never immediate forced replay when unseen items exist.
 const due=pool.filter(a=>seen.get(a.uid)?.correct===false&&comparable(seen.get(a.uid),a)&&now-Date.parse(seen.get(a.uid).at)>=86400000).sort((a,b)=>Date.parse(seen.get(a.uid).at)-Date.parse(seen.get(b.uid).at)||byFit(a,b));
 fresh.slice(0,due.length&&limit>=3?limit-1:limit).forEach(add);
 if(due.length&&limit>=3)add(due[0]);
 fresh.forEach(add);
 selectActivities(pool,events,profile.module,pool.length,now).filter(a=>seen.has(a.uid)).forEach(add);
 return selected;
}
export function buildDailyPlan(activities,events,now=new Date()){
 const profiles=adaptiveProfiles(activities,events),decoding=rankSkills(profiles,CORE_DECODING),meaning=rankSkills(profiles,CORE_COMPREHENSION);
 // Three small blocks: one decoding and two comprehension blocks when present.
 const chosen=[...decoding.slice(0,1),...meaning.slice(0,2)];
 for(const p of [...meaning,...decoding])if(chosen.length<3&&!chosen.includes(p))chosen.push(p);
 let remaining=DAILY_LIMIT;
 const groups=chosen.map((p,i)=>{
  const slots=Math.min(6,Math.ceil(remaining/(chosen.length-i)));
  const items=adaptiveItems(activities,events,p,slots,now.getTime()).map(a=>a.uid);remaining-=items.length;
  return {module:p.module,reason:p.reason,items};
 }).filter(g=>g.items.length);
 return {date:dateKey(now),groups};
}
export function validDailyPlan(plan){
 if(!plan||typeof plan.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(plan.date)||!Number.isFinite(Date.parse(plan.date))||!Array.isArray(plan.groups)||plan.groups.length>3)return false;
 const ids=new Set(),modules=new Set();let total=0;
 for(const g of plan.groups){
  if(!g||!coreModules.includes(g.module)||modules.has(g.module)||!Object.hasOwn(DAILY_REASONS,g.reason)||!Array.isArray(g.items)||g.items.length<1||g.items.length>6)return false;
  modules.add(g.module);
  for(const id of g.items){if(typeof id!=='string'||! /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}\/[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(id)||ids.has(id))return false;ids.add(id);total++}
 }
 return total<=DAILY_LIMIT;
}
export function planForToday(profile,activities,now=new Date()){
 const old=profile.dailyPlan;
 if(validDailyPlan(old)&&old.date===dateKey(now)){
  const lookup=new Map(digitalPool(activities).map(a=>[a.uid,a]));
  const groups=old.groups.map(g=>({...g,items:g.items.filter(id=>lookup.get(id)?.module===g.module)})).filter(g=>g.items.length);
  if(groups.length)return groups.every((g,i)=>g.items.length===old.groups[i]?.items.length)&&groups.length===old.groups.length?old:{date:old.date,groups};
 }
 return buildDailyPlan(activities,profile.events,now);
}
export function dailyPlanProgress(plan,events){
 const done=new Set(events.filter(e=>e.kind==='digital'&&e.dailyPlanDate===plan.date).map(e=>e.activityId));
 const groups=plan.groups.map(g=>({...g,completed:g.items.filter(id=>done.has(id)).length,remaining:g.items.filter(id=>!done.has(id))}));
 const total=groups.reduce((n,g)=>n+g.items.length,0),completed=groups.reduce((n,g)=>n+g.completed,0);
 return {groups,total,completed,finished:total>0&&completed===total};
}
