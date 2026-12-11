import test from 'node:test';import assert from 'node:assert/strict';
import {freshState,newProfile} from '../src/storage/db.js';
import {validateBackup} from '../src/engines/backup.js';
import {encryptBackup,decryptBackup,validBackupPassword,validateEncryptedEnvelope,ENCRYPTED_BACKUP_FORMAT,BACKUP_ITERATIONS} from '../src/engines/secure-backup.js';
const password='Güçlü yedek parolası 2026!';
const sample=()=>{const s=freshState(),p=newProfile('Örnek öğrenci');p.settings.avatar=47;p.events.push({kind:'digital',activityId:'os-starter-001/a001',module:'word',at:'2026-12-11T00:00:00Z',correct:true,response:'kalem'});s.profiles=[p];s.activeId=p.id;s.parentPin={algorithm:'PBKDF2-SHA256',hash:'test-pin-secret',salt:'test-salt'};return s};
test('şifreli yedek tam veriyi geri getirir, açık öğrenci ve PIN verisi içermez',async()=>{
 const s=sample(),e=await encryptBackup(s,password),serialized=JSON.stringify(e);
 assert.equal(e.format,ENCRYPTED_BACKUP_FORMAT);assert.equal(e.iterations,BACKUP_ITERATIONS);assert.equal(e.cipher,'AES-256-GCM');assert.ok(validateEncryptedEnvelope(e));
 assert.equal('state' in e,false);assert.ok(!serialized.includes('Örnek öğrenci'));assert.ok(!serialized.includes('test-pin-secret'));assert.ok(!serialized.includes(password));
 const b=await decryptBackup(e,password);const {parentPin,...rest}=s;assert.deepEqual(b.state,rest);assert.deepEqual(validateBackup(b),[]);assert.equal('parentPin' in b.state,false);
});
test('aynı veri ve parola her yedekte ayrı salt, IV ve şifreli içerik üretir',async()=>{
 const s=sample(),a=await encryptBackup(s,password),b=await encryptBackup(s,password);assert.notEqual(a.salt,b.salt);assert.notEqual(a.iv,b.iv);assert.notEqual(a.ciphertext,b.ciphertext);
});
test('yanlış parola veya değiştirilmiş şifreli veri açılmaz',async()=>{
 const e=await encryptBackup(sample(),password);await assert.rejects(decryptBackup(e,'Farklı parola 2026!'),/Parola yanlış veya/);
 const bytes=Uint8Array.from(atob(e.ciphertext),c=>c.charCodeAt(0));bytes[0]^=1;const t={...e,ciphertext:btoa(String.fromCharCode(...bytes))};await assert.rejects(decryptBackup(t,password),/Parola yanlış veya/);
 const iv=Uint8Array.from(atob(e.iv),c=>c.charCodeAt(0));iv[0]^=1;await assert.rejects(decryptBackup({...e,iv:btoa(String.fromCharCode(...iv))},password),/Parola yanlış veya/);
});
test('altı karakterden kısa veya boşluklardan oluşan parola reddedilir',async()=>{
 for(const p of ['12345','00000','kısa','Abc12','      ','            ']){assert.equal(validBackupPassword(p),false);await assert.rejects(encryptBackup(sample(),p),/Yedek parolası/)}
 assert.equal(validBackupPassword(password),true);
});
test('bozuk ve değiştirilmiş zarf başlığı işlem öncesinde reddedilir',async()=>{
 const e=await encryptBackup(sample(),password);for(const b of [{...e,version:2},{...e,iterations:1},{...e,salt:'AAAA'},{...e,ciphertext:'!!!'},{...e,cipher:'AES-CBC'}]){assert.equal(validateEncryptedEnvelope(b),false);await assert.rejects(decryptBackup(b,password),/biçimi geçersiz/)}
});
test('eski açık JSON biçimi geçerliliğini korur, yeni şifreli çıktı olarak kabul edilmez',()=>{
 const {parentPin,...state}=sample(),legacy={format:'okuma-seruvenim-backup',version:1,state};assert.deepEqual(validateBackup(legacy),[]);assert.equal(validateEncryptedEnvelope(legacy),false);
});

test('6 karakterli parola şifreli yedek oluşturur ve geri yükler; eski uzun parolalar da geçerlidir',async()=>{
 const s=sample(),p='Açık7!',e=await encryptBackup(s,p);
 assert.equal([...p].length,6);assert.equal(validBackupPassword(p),true);
 const {parentPin,...rest}=s;assert.deepEqual((await decryptBackup(e,p)).state,rest);
 await assert.rejects(decryptBackup(e,'Açık8!'),/Parola yanlış veya/);
 assert.equal(validBackupPassword(password),true);
});

test('6 rakamlı parola ve baştaki sıfırlar korunarak şifreli yedek geri yüklenir',async()=>{
 const s=sample(),p='001234';assert.ok(validBackupPassword(p));assert.ok(validBackupPassword('123456'));assert.ok(validBackupPassword('123456789012'));
 const e=await encryptBackup(s,p);const {parentPin,...rest}=s;assert.deepEqual((await decryptBackup(e,p)).state,rest);
 await assert.rejects(decryptBackup(e,'001235'),/Parola yanlış veya/);
});
