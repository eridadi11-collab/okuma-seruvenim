import {validateBackup} from './backup.js';
import {exportProfileState} from './parent.js';
export const ENCRYPTED_BACKUP_FORMAT='okuma-seruvenim-encrypted-backup';
export const BACKUP_ITERATIONS=600000;
export const MIN_BACKUP_PASSWORD=6;
export const MAX_BACKUP_PLAINTEXT=20*1024*1024;
export const MAX_BACKUP_FILE=28*1024*1024;
const encBackup=new TextEncoder();
const decBackup=new TextDecoder('utf-8',{fatal:true});
const b64Backup=bytes=>{let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s)};
const unb64Backup=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const isBase64Backup=s=>typeof s==='string'&&s.length%4===0&&/^[A-Za-z0-9+/]*={0,2}$/.test(s);
const backupCrypto=()=>{if(!globalThis.crypto?.subtle||!globalThis.crypto?.getRandomValues)throw Error('Şifreli yedekleme için HTTPS veya güvenli tarayıcı ortamı gerekiyor.');return globalThis.crypto};
export function validBackupPassword(password){return typeof password==='string'&&[...password].length>=MIN_BACKUP_PASSWORD&&[...password].length<=256&&!/^\s*$/.test(password)}
function checkBackupPassword(password){if(!validBackupPassword(password))throw Error('Yedek parolası '+MIN_BACKUP_PASSWORD+'–256 karakter olmalı.')}
async function deriveBackupKey(password,salt,usage){const c=backupCrypto(),material=await c.subtle.importKey('raw',encBackup.encode(password),'PBKDF2',false,['deriveKey']);return c.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:BACKUP_ITERATIONS},material,{name:'AES-GCM',length:256},false,[usage])}
const backupAAD=e=>encBackup.encode(JSON.stringify([e.format,e.version,e.kdf,e.iterations,e.cipher,e.salt,e.iv]));
export function validateEncryptedEnvelope(e){
 if(!e||e.format!==ENCRYPTED_BACKUP_FORMAT||e.version!==1||e.kdf!=='PBKDF2-SHA256'||e.iterations!==BACKUP_ITERATIONS||e.cipher!=='AES-256-GCM')return false;
 if(e.salt?.length!==24||e.iv?.length!==16||!isBase64Backup(e.salt)||!isBase64Backup(e.iv)||typeof e.ciphertext!=='string'||e.ciphertext.length>Math.ceil((MAX_BACKUP_PLAINTEXT+16)/3)*4||!isBase64Backup(e.ciphertext))return false;
 try{if(unb64Backup(e.salt).length!==16||unb64Backup(e.iv).length!==12)return false;const n=unb64Backup(e.ciphertext).length;return n>=16&&n<=MAX_BACKUP_PLAINTEXT+16}catch{return false}
}
export async function encryptBackup(state,password){
 checkBackupPassword(password);const c=backupCrypto(),plain={format:'okuma-seruvenim-backup',version:1,state:exportProfileState(state)};
 const errors=validateBackup(plain);if(errors.length)throw Error('Yedek verisi geçersiz: '+errors[0]);
 const bytes=encBackup.encode(JSON.stringify(plain));if(bytes.length>MAX_BACKUP_PLAINTEXT)throw Error('Yedek verisi 20 MB sınırını aşıyor.');
 const salt=c.getRandomValues(new Uint8Array(16)),iv=c.getRandomValues(new Uint8Array(12));
 const e={format:ENCRYPTED_BACKUP_FORMAT,version:1,kdf:'PBKDF2-SHA256',iterations:BACKUP_ITERATIONS,cipher:'AES-256-GCM',salt:b64Backup(salt),iv:b64Backup(iv)};
 try{const key=await deriveBackupKey(password,salt,'encrypt');const ciphertext=await c.subtle.encrypt({name:'AES-GCM',iv,additionalData:backupAAD(e),tagLength:128},key,bytes);return {...e,ciphertext:b64Backup(new Uint8Array(ciphertext))}}finally{bytes.fill(0)}
}
export async function decryptBackup(envelope,password){
 checkBackupPassword(password);if(!validateEncryptedEnvelope(envelope))throw Error('Şifreli yedek biçimi geçersiz veya desteklenmiyor.');
 const c=backupCrypto(),salt=unb64Backup(envelope.salt),iv=unb64Backup(envelope.iv);
 let bytes;try{const key=await deriveBackupKey(password,salt,'decrypt');bytes=new Uint8Array(await c.subtle.decrypt({name:'AES-GCM',iv,additionalData:backupAAD(envelope),tagLength:128},key,unb64Backup(envelope.ciphertext)))}catch{throw Error('Parola yanlış veya şifreli yedek bozulmuş.')}
 try{const backup=JSON.parse(decBackup.decode(bytes));const errors=validateBackup(backup);if(errors.length)throw Error('Yedek içeriği geçersiz: '+errors[0]);return backup}finally{bytes.fill(0)}
}
