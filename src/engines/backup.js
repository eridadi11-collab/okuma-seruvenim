import {validReadingLab} from './reading.js';
import {validNotebook} from './corrections.js';
import {workshopValid} from './workshops.js';
import {validDailyPlan} from './adaptive.js';
import {validatePackage} from './validator.js';
import {DEFAULT_SETTINGS,PALETTES,AVATARS,MODULES} from './registry.js';
const oneOf=(v,list)=>list.includes(v);
export function validateBackup(b){
 if(!b||b.format!=='okuma-seruvenim-backup'||b.version!==1||!b.state||b.state.version!==1)return ['Yedek biçimi veya sürümü geçersiz.'];
 const s=b.state,errors=[];
 if(!Array.isArray(s.profiles)||s.profiles.length>100||!Array.isArray(s.packages))return ['Profil veya paket listesi geçersiz.'];
 const ids=new Set();
 for(const p of s.profiles){
 if(!p||typeof p.id!=='string'||ids.has(p.id)||typeof p.name!=='string'||!p.name.trim()||p.name.length>40||p.grade!==2||!Array.isArray(p.events)||p.events.length>100000){errors.push('Profil kaydı geçersiz.');continue}
 ids.add(p.id);
 if(p.correctionBook!==undefined&&!validNotebook(p.correctionBook))errors.push('Düzeltme Defteri kaydı geçersiz.');
 if(p.readingLab!==undefined&&!validReadingLab(p.readingLab))errors.push('Öz denetim kaydı geçersiz.');
 if(p.workshopProgress!==undefined&&!workshopValid(p.workshopProgress))errors.push('Atölye geçmişi geçersiz.');
 if(p.dailyPlan!==undefined&&p.dailyPlan!==null&&!validDailyPlan(p.dailyPlan))errors.push('Günlük plan kaydı geçersiz.');
 if(p.notificationsSeenAt!==undefined&&p.notificationsSeenAt!==null&&(!Number.isFinite(Date.parse(p.notificationsSeenAt))||typeof p.notificationsSeenAt!=='string'))errors.push('Bildirim okuma kaydı geçersiz.');
 if(p.dismissedNotificationIds!==undefined&&(!Array.isArray(p.dismissedNotificationIds)||p.dismissedNotificationIds.length>100012||p.dismissedNotificationIds.some(id=>typeof id!=='string'||! /^(badge|session)-.{1,200}$/.test(id))))errors.push('Açılan bildirim kaydı geçersiz.');
 if(p.completedSessions!==undefined&&(!Array.isArray(p.completedSessions)||p.completedSessions.length>100000||p.completedSessions.some(x=>!x||typeof x.id!=='string'||typeof x.at!=='string'||!Number.isFinite(Date.parse(x.at))||!MODULES.some(m=>m.id===x.module)||!Number.isInteger(x.completed)||x.completed<1||x.completed>6)))errors.push('Serüven geçmişi geçersiz.');

 const x=p.settings||{};
 if(!oneOf(x.mode,['system','light','dark'])||!oneOf(x.palette,PALETTES)||!Number.isInteger(x.avatar)||!AVATARS[x.avatar]||!oneOf(x.font,['normal','large','xlarge'])||!oneOf(x.line,['normal','wide','wider'])||!oneOf(x.spacing,['normal','wide'])||!oneOf(x.paper,['auto','cream','gray'])||typeof x.focus!=='boolean'||typeof x.reduceMotion!=='boolean')errors.push('Profil ayarları geçersiz.');
 for(const e of p.events){
 if(!e||typeof e.activityId!=='string'||!MODULES.some(m=>m.id===e.module)||typeof e.at!=='string'||!Number.isFinite(Date.parse(e.at))||!['digital','observation'].includes(e.kind)){errors.push('Gelişim kaydı geçersiz.');break}
 if(e.dailyPlanDate!==undefined&&(e.kind!=='digital'||typeof e.dailyPlanDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(e.dailyPlanDate)||!Number.isFinite(Date.parse(e.dailyPlanDate)))){errors.push('Günlük adım kaydı geçersiz.');break}
 if(e.kind==='digital'&&typeof e.correct!=='boolean'){errors.push('Başarı kaydı geçersiz.');break}
 if(e.kind==='observation'&&['substitutions','omissions','additions','selfCorrections'].some(k=>!Number.isInteger(e[k])||e[k]<0||e[k]>999)){errors.push('Gözlem kaydı geçersiz.');break}
 }
 }
 if(s.activeId!==null&&!ids.has(s.activeId))errors.push('Etkin profil bulunamadı.');
 const packageIds=new Set();
 for(const p of s.packages){if(!p||validatePackage(p).length||packageIds.has(p.packageId)){errors.push('Yedekteki paket geçersiz veya yinelenmiş.');continue}packageIds.add(p.packageId)}
 return errors;
}
