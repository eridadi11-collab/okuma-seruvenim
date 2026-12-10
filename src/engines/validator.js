import {MODULES,TYPES} from './registry.js';
import {checkSyllableParts,normalizeAnswer,isTurkishWordShape} from './language.js';
const safeText=(v,max=1600)=>typeof v==='string'&&v.trim().length>0&&v.length<=max&&!/[<>\u0000-\u0008]/u.test(v);
const id=v=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(v);
export function validatePackage(p){
 const errors=[];const add=m=>errors.push(m);
 if(!p||typeof p!=='object'||Array.isArray(p))return ['Paket bir nesne olmalı.'];
 if(p.schemaVersion!=='1.0')add('Desteklenmeyen şema sürümü.');
 if(!id(p.packageId))add('Paket kimliği geçersiz.');
 if(!safeText(p.title,100))add('Paket başlığı geçersiz.');
 if(p.grade!==2)add('Bu sürüm yalnızca 2. sınıf paketlerini destekler.');
 if(!Array.isArray(p.activities)||p.activities.length<1||p.activities.length>1000)return [...errors,'Etkinlik sayısı 1–1000 arasında olmalı.'];
 const seen=new Set();
 for(let i=0;i<p.activities.length;i++){
 const a=p.activities[i];const e=m=>add(`${i+1}. etkinlik: ${m}`);
 if(!a||typeof a!=='object'){e('Geçersiz kayıt.');continue}
 if(!id(a.id)||seen.has(a.id))e('Kimlik geçersiz veya yinelenmiş.'); seen.add(a.id);
 if(!MODULES.some(m=>m.id===a.module))e('Modül tanınmıyor.');
 if(!TYPES.includes(a.type))e('Etkinlik türü tanınmıyor.');
 if(!Number.isInteger(a.difficulty)||a.difficulty<1||a.difficulty>5)e('Zorluk 1–5 olmalı.');
 if(!safeText(a.prompt,260))e('Yönerge geçersiz.');
 if(a.stimulus!==undefined&&!safeText(a.stimulus))e('Okuma içeriği geçersiz.');
 if(a.feedback!==undefined&&!safeText(a.feedback,500))e('Geri bildirim geçersiz.');
 if(a.themeId!==undefined&&(!Number.isInteger(a.themeId)||a.themeId<1||a.themeId>8))e('Tema numarası geçersiz.');
 if(a.outcomes!==undefined&&(!Array.isArray(a.outcomes)||a.outcomes.some(x=>typeof x!=='string'||!/^T\.[OYDK]\.2\.[1-5]$/.test(x))))e('Öğrenme çıktısı kodu geçersiz.');
 if(a.type==='choice'){
 if(!Array.isArray(a.options)||a.options.length<2||a.options.length>6||a.options.some(x=>!safeText(x,300))||new Set(a.options.map(normalizeAnswer)).size!==a.options.length)e('Seçenekler geçersiz veya yinelenmiş.');
 if(!Number.isInteger(a.answer)||!Array.isArray(a.options)||a.answer<0||a.answer>=a.options.length)e('Cevap indeksi geçersiz.');
 }
 if(a.type==='order'&&(!safeText(a.target,80)||!Array.isArray(a.parts)||a.parts.length<2||a.parts.length>8||!checkSyllableParts(a.target,a.parts)))e('Hece parçaları hedefle uyuşmuyor.');
 if(a.type==='write'&&(!safeText(a.target,80)||!isTurkishWordShape(a.target)))e('Yazma hedefi geçersiz.');
 if(a.type==='observe'&&!safeText(a.stimulus))e('Gözlem metni zorunlu.');
 }
 return errors;
}
