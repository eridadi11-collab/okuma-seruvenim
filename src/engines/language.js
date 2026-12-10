export const vowels='aeıioöuüâîû';
export const trLower=s=>String(s).normalize('NFC').toLocaleLowerCase('tr-TR');
export const normalizeAnswer=s=>trLower(s).trim().replace(/\s+/g,' ');
export function isTurkishWordShape(s){return /^[aâbcçdefgğhıiîjklmnoöprsştuûüvyz]+$/u.test(trLower(s))}
// Yalnızca düzenli, tek sözcüklü Türkçe biçimler için öneri. Sözlük doğrulaması değildir.
export function suggestSyllables(word){
 const w=trLower(word); if(!isTurkishWordShape(w))return null;
 const vi=[...w].map((c,i)=>vowels.includes(c)?i:-1).filter(i=>i>=0);
 if(!vi.length)return null;
 const cuts=[0]; for(let i=0;i<vi.length-1;i++){const a=vi[i],b=vi[i+1];cuts.push(b-a===1?b:b-1)}
 cuts.push(w.length);return cuts.slice(0,-1).map((c,i)=>w.slice(c,cuts[i+1]));
}
export function checkSyllableParts(word,parts){return Array.isArray(parts)&&parts.length>0&&parts.every(p=>isTurkishWordShape(p)&&[...trLower(p)].filter(c=>vowels.includes(c)).length===1)&&trLower(parts.join(''))===trLower(word)}
