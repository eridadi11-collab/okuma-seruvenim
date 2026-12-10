// İlk cevap analiz için ayrılır; bir öğretici tekrar yeni başarı olayı üretmez.
export function firstResponse(session,answer){
 if(session.firstRecorded)return false;
 session.firstRecorded=true;
 session.firstAnswer=answer;
 return true;
}
export function wordDifferences(expected,actual){
 const a=Array.from(expected.normalize('NFC')),b=Array.from(actual.normalize('NFC'));
 let start=0,tail=0;
 while(start<Math.min(a.length,b.length)&&a[start]===b[start])start++;
 while(tail<Math.min(a.length,b.length)-start&&a[a.length-1-tail]===b[b.length-1-tail])tail++;
 const segments=chars=>({prefix:chars.slice(0,start).join(''),difference:chars.slice(start,chars.length-tail).join(''),suffix:chars.slice(chars.length-tail).join('')});
 return {expected:segments(a),actual:segments(b)};
}
