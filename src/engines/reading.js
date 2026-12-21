import {READING_TASKS,READING_BY_ID,READING_MODES,READING_OBSERVATIONS} from './reading-content.js';
import {labKey,noteAnswer,noteOral} from './corrections.js';

export function labState(pr) {
  return pr.readingLab ??= {tutorial:false, attempts:[], observations:[]};
}
export function labSelect(pr, kind) {
  const latest=new Map(labState(pr).attempts.map((r,index)=>[r.id,{...r,index}]));
  const rank=t=>!latest.has(t.id)?0:latest.get(t.id).correct?2:1;
  const choose=k=>READING_TASKS.filter(t=>t.kind===k).sort((a,b)=>
    rank(a)-rank(b) || (latest.get(a.id)?.index??0)-(latest.get(b.id)?.index??0));
  return kind==='mix'?READING_MODES.map(m=>choose(m.id)[0]):choose(kind).slice(0,5);
}
export function labCheck(t,response,proof=null) {
  const answerOK=response===t.answer, proofOK=t.kind==='read'?proof===t.evidence:null;
  return {answerOK,proofOK,correct:answerOK&&proofOK!==false};
}
export function labAttempt(pr,t,response,proof,helped,isRepeat) {
  if(!t.options.includes(response) || (t.kind==='read' && (!Number.isInteger(proof)||!t.chunks[proof]))) throw Error('Eksik yanıt.');
  const result=labCheck(t,response,proof);
  const at=new Date().toISOString();
  const label=response+(t.kind==='read'?' · '+t.chunks[proof]:'');
  noteAnswer(pr,labKey(t.id),result.correct,label,at);
  if(!isRepeat) {
    const log=labState(pr).attempts;
    log.push({id:t.id,at,...result,response:label,helped});
    if(log.length>10000)log.shift();
  }
  return result;
}

function observationValid(e) {
  return !!e && READING_BY_ID.get(e.id)?.kind==='read' &&
    ['first','transfer'].includes(e.stage) && READING_OBSERVATIONS.some(([key])=>key===e.outcome) &&
    typeof e.at==='string' && Number.isFinite(Date.parse(e.at)) && typeof e.noticed==='boolean' &&
    (e.outcome!=='self'||e.noticed) && (e.outcome!=='first'||!e.noticed) &&
    Number.isInteger(e.attempt) && e.attempt<=99 && e.attempt>=1 &&
    (e.outcome==='first'?e.attempt===1:e.outcome==='pending'||e.attempt>=2);
}
export function saveObservation(pr,id,stage,outcome,attempt,noticed) {
  const item={id,stage,outcome,attempt,noticed:outcome==='self'||(outcome!=='first'&&noticed),at:new Date().toISOString()};
  if(!observationValid(item))throw Error('Gözlem sonucu ile deneme sayısını kontrol edin.');
  noteOral(pr,item);
  const log=labState(pr).observations;
  log.push(item);
  if(log.length>10000)log.shift();
  return item;
}
export function validReadingLab(lab) {
  const history=list=>Array.isArray(list)&&list.length<=10000;
  return !!lab && typeof lab.tutorial==='boolean' && history(lab.observations) &&
    lab.observations.every(observationValid) && history(lab.attempts) && lab.attempts.every(r=>
      r && READING_BY_ID.has(r.id) && typeof r.at==='string' && Number.isFinite(Date.parse(r.at)) &&
      typeof r.response==='string' && r.response.length<=400 && typeof r.helped==='boolean' &&
      typeof r.answerOK==='boolean' && (READING_BY_ID.get(r.id).kind==='read'?typeof r.proofOK==='boolean':r.proofOK===null) &&
      r.correct===(r.answerOK&&r.proofOK!==false));
}
