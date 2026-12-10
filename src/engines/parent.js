// Yerel veli erişim engeli: sunucu kimlik doğrulaması veya veri şifreleme değildir.
export const isValidPin=pin=>typeof pin==='string'&&/^\d{6}$/.test(pin);
const pinHex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const pinBytes=hex=>Uint8Array.from(hex.match(/../g),v=>parseInt(v,16));
export const validPinRecord=r=>!!r&&r.algorithm==='PBKDF2-SHA256'&&r.iterations===120000&&typeof r.salt==='string'&&/^[0-9a-f]{32}$/.test(r.salt)&&typeof r.hash==='string'&&/^[0-9a-f]{64}$/.test(r.hash);
async function pinHash(pin,salt){
 if(!globalThis.crypto?.subtle)throw Error('PIN güvenliği için HTTPS veya güvenli bir tarayıcı ortamı gerekiyor.');
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
 return pinHex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:pinBytes(salt),iterations:120000},key,256)));
}
export async function createParentPin(pin){
 if(!isValidPin(pin))throw Error('PIN altı rakamdan oluşmalı.');
 const salt=pinHex(crypto.getRandomValues(new Uint8Array(16)));
 return {algorithm:'PBKDF2-SHA256',iterations:120000,salt,hash:await pinHash(pin,salt)};
}
export async function verifyParentPin(pin,rec){
 if(!isValidPin(pin)||!validPinRecord(rec))return false;
 const hash=await pinHash(pin,rec.salt);
 let mismatch=0;for(let i=0;i<hash.length;i++)mismatch|=hash.charCodeAt(i)^rec.hash.charCodeAt(i);
 return mismatch===0;
}
export function exportProfileState(state){const {parentPin,...rest}=state;return rest}
