import {readFileSync} from 'node:fs';
import {auditContent} from '../../src/engines/quality.js';
import {validateCatalog} from '../../src/engines/catalog.js';
const root=new URL('../../content/',import.meta.url);
const read=url=>JSON.parse(readFileSync(url,'utf8'));
const catalog=read(new URL('catalog.json',root));
if(!validateCatalog(catalog)){console.error('Katalog geçersiz.');process.exit(1)}
const installed=[];let errors=0;
for(const e of catalog.packages){
 const p=read(new URL(e.path,root)),r=auditContent(p,installed);
 if(e.packageId!==p.packageId||e.count!==r.total){r.errors.push({code:'CATALOG_MISMATCH',message:'Katalog kimliği/sayısı uyuşmuyor.'})}
 console.log(JSON.stringify({packageId:p.packageId,...r},null,2));
 errors+=r.errors.length;
 if(!r.errors.length)installed.push(p);
}
console.log('Toplam: '+installed.reduce((s,p)=>s+p.activities.length,0)+' etkinlik; '+errors+' engelleyici hata.');
process.exitCode=errors?1:0;
