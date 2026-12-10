import {auditContent} from './quality.js';
export function validateCatalog(c){
 if(c?.catalogVersion!=='1.0'||!Array.isArray(c.packages)||!c.packages.length||c.packages.length>100)return false;
 const ids=new Set(),paths=new Set();
 for(const e of c.packages){
  if(!e||typeof e.packageId!=='string'||! /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(e.packageId)||ids.has(e.packageId)||typeof e.path!=='string'||! /^[a-zA-Z0-9][a-zA-Z0-9_-]*\.json$/.test(e.path)||paths.has(e.path)||!Number.isInteger(e.count)||e.count<1||e.count>1000)return false;
  ids.add(e.packageId);paths.add(e.path);
 }
 return true;
}
export async function loadCatalog(url,fetcher=fetch){
 const read=async address=>{const r=await fetcher(address);if(!r.ok)throw Error('Dosya yüklenemedi.');return r.json()};
 const c=await read(url);if(!validateCatalog(c))throw Error('İçerik kataloğu geçersiz.');
 const packages=[],failures=[];
 for(const e of c.packages){
  try{const p=await read(new URL(e.path,url));const r=auditContent(p,packages);if(p.packageId!==e.packageId||p.activities?.length!==e.count||r.errors.length)throw Error('Paket denetimi başarısız.');packages.push(p)}
  catch(err){failures.push(e.packageId+': '+err.message)}
 }
 if(!packages.length)throw Error('Kullanılabilir içerik paketi bulunamadı.');
 return {packages,failures};
}
