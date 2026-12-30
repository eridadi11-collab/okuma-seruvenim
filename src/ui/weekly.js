import {weekOf,shiftDate,weekMetrics,sampleRatio,observationGroup,targetOf} from '../engines/weekly.js';
import {READING_OBSERVATIONS} from '../engines/reading-content.js';
import {EXTRA_RESULTS} from '../engines/extra.js';
import {saveObservation} from '../engines/reading.js';
const resultChoices=[...READING_OBSERVATIONS.slice(0,4),EXTRA_RESULTS[0],READING_OBSERVATIONS[4],...EXTRA_RESULTS.slice(1),READING_OBSERVATIONS[5]];
const contexts={all:'Tüm gözlemler',first:'İlk cümle',transfer:'Yeni cümle',affix:'Ek Dedektifi',sign:'Afiş ve tabela',outside:'Günlük hayat'};
const shortDate=d=>new Date(d).toLocaleDateString('tr-TR',{day:'numeric',month:'short'});
export function outcomeFields({h,div,p},outside=false){
 const word=(label,required)=>h('input',{'aria-label':label,maxlength:42,required,autocomplete:'off',spellcheck:'false',placeholder:required?'Ör. BURSLULUK':'İsteğe bağlı'});
 const target=word('Yazılı sözcük',true),spoken=word('İlk okuduğu sözcük',false);
 const noticed=h('input',{type:'checkbox'});
 const count=h('input',{type:'number',inputmode:'numeric',min:1,max:99,value:1,required:true,'aria-label':'Deneme sayısı'});
 const outcome=h('select',{'aria-label':'Gözlem sonucu',required:true},
  h('option',{value:''},'Sonuç seçin'),...resultChoices.map(([key,label])=>h('option',{value:key},label)));
 const help=p('Yalnızca çocuğun sesli okuma denemelerini sayın.','small muted');
 outcome.addEventListener('change',()=>{
  const first=outcome.value==='first',self=outcome.value==='self',ack=outcome.value==='ack';
  count.min=first||ack||outcome.value==='pending'?1:2;
  count.disabled=first;count.value=first?1:Math.max(+count.min,Number(count.value)||1);
  noticed.checked=self;noticed.disabled=first||self;spoken.disabled=first;
  if(first)spoken.value='';
  help.textContent=ack?'“Evet” demesi yeni bir okuma sayılmaz. Bu kayıt düzeltilmiş sayılmayacak.':
   outcome.value==='model'?'Siz söyledikten sonra yazıya bakarak doğru okuduysa seçin.':'Yalnızca çocuğun sesli okuma denemelerini sayın.';
 });
 return {nodes:[
  div('week-words',outside?h('label',{},'Yazılı sözcük',target):null,h('label',{},'İlk okuduğu sözcük',spoken)),
  h('label',{},'Gözlem sonucu',outcome),help,div('week-fields',h('label',{},'Deneme sayısı',count),h('label',{class:'row'},noticed,'Hatayı kendisi fark etti'))],
  store:(pr,id,stage,review=false)=>saveObservation(pr,id,stage,outcome.value,Number(count.value),noticed.checked,{target:target.value,spoken:spoken.value,review})};
}
export function weeklyPanel(api,pr){
 const {h,div,p,title,button,badge,uiIcon}=api;
 const shell=div('week-shell stack'),today=weekOf(new Date());
 let selected=today,group='all',limit=15;
 const range=d=>shortDate(d)+' – '+shortDate(shiftDate(d,6))+' '+shiftDate(d,6).getFullYear();
 const move=n=>{selected=shiftDate(selected,n);limit=15;draw()};
 function external(){
  const fields=outcomeFields(api,true),err=h('div',{class:'pin-error',role:'alert'});
  const form=h('form',{class:'week-entry stack',onsubmit:async e=>{
   e.preventDefault();
   if(!api.canEdit()||!form.isConnected||form.inert)return;
   try{
    fields.store(pr,'outside','outside');
    form.inert=true;await api.save();
    if(!api.canEdit())return;
    selected=weekOf(new Date());group='outside';limit=15;draw();shell.prepend(h('div',{role:'status',class:'small'},'Gözlem rapora eklendi.'));window.scrollTo(0,0);
   }catch(ex){err.textContent=ex.message}
  }},title('Günlük hayattan gözlem'),p('Afişte, kitapta veya tabelada gördüğünüz tek sözcüğü yazın. Kayıt bugünün veli raporunda görünür. Deftere kart eklenmez.','small muted'),...fields.nodes,err,
   div('row',h('button',{type:'submit',class:'primary'},'Gözlemi kaydet'),button('Vazgeç',draw,'ghost')));
  shell.replaceChildren(form);window.scrollTo(0,0);
 }
 function printReport(){
  const previous=limit,open=shell.querySelector('details')?.open;
  limit=Infinity;draw();
  const details=shell.querySelector('details');
  if(details)details.open=true;
  const restore=()=>{limit=previous;if(!shell.isConnected)return;draw();const d=shell.querySelector('details');if(d)d.open=!!open};
  window.addEventListener('afterprint',restore,{once:true});
  window.print();
 }
 function draw(){
  const a=weekMetrics(pr,selected,group),b=weekMetrics(pr,shiftDate(selected,-7),group);
  const filter=h('select',{'aria-label':'Gözlem alanı',onchange:e=>{group=e.target.value;limit=15;draw()}},
    ...Object.entries(contexts).map(([value,name])=>h('option',{value,selected:value===group},name)));
  const metric=(x,y)=>div('week-cell',h('strong',{},sampleRatio(x,y)),y?div('week-track',h('i',{style:'width:'+(100*x/y)+'%'})):null);
  const row=(name,num,den)=>div('week-row',h('span',{},name),metric(a[num],a[den]),metric(b[num],b[den]));
  const counts=(name,left,right)=>div('week-row',h('span',{},name),h('strong',{},String(left)),h('strong',{},String(right)));
  const header=()=>div('week-row week-head',h('span',{},'Ölçüt'),h('span',{},'Seçili hafta'),h('span',{},'Önceki hafta'));
  const section=(label,...nodes)=>div('panel stack week-box',title(label),...nodes);
  const records=[...a.all].reverse();
  shell.replaceChildren(
   div('week-banner',div('',h('strong',{},pr.name),p('Sesli okumayı dinleyen yetişkinin kayıtları','small')),button('Gözlem ekle',external,'primary')),
   div('week-controls',button('←',()=>move(-7),'ghost',{'aria-label':'Önceki hafta'}),h('strong',{},range(selected)),button('→',()=>move(7),'ghost',{disabled:selected>=today,'aria-label':'Sonraki hafta'}),filter),
   section('Sesli okuma',p('Karşılaştırılan önceki hafta • '+range(b.start),'small muted'),
    ...(!a.total?[p('Bu hafta seçilen alanda ilk okuma kaydı yok.','week-empty')]:[]),
    header(),counts('Gözlem sayısı',a.total,b.total),
    row('İlk okumada doğru','first','total'),row('Kendiliğinden düzeltti','self','errors'),row('Destekle düzeltti','supported','errors'),
    row('Henüz doğrulanmadı','unresolved','errors'),
    p('İlk okuma oranı tüm ilk okumaları kapsar. Düzeltme oranları yalnızca ilk okumadaki hatalar üzerinden hesaplanır. Veri yoksa çizgi görünür. Defter tekrarları oranlara katılmaz.','small muted'),
    h('details',{},h('summary',{},'Yardım türleri ve deneme sayıları'),header(),
     ...resultChoices.slice(2).map(([k,label])=>counts(label,a.count(k),b.count(k))),
     counts('Hatayı kendisi fark etti',a.noticed,b.noticed),
     ...[2,3,4].map(n=>{const count=m=>m.all.filter(o=>!o.review&&!['pending','ack'].includes(o.outcome)&&(n===4?o.attempt>=4:o.attempt===n)).length;
       return counts(n===4?'4 veya daha fazla denemede düzeltti':n+'. denemede düzeltti',count(a),count(b))}))),
   ...(['all','transfer'].includes(group)?[section('Yeni cümleye aktarım',header(),row('Sesli okuma · ilkinde doğru','transferOK','transfer'),row('Dijital · anlam sorusu','answers','digital'),row('Dijital · metinden kanıt','proofs','digital'),
    p('Dijital seçimler ve yetişkin gözlemleri ayrı sayılır. İki haftayı yorumlarken metinlerin güçlüğünü ve kayıt sayısını dikkate alın.','small muted'))]:[]),
   section('Haftanın kayıtları',...(!records.length?[p('Seçilen hafta ve alan için kayıt yok.','muted')]:records.slice(0,limit).map(o=>div('week-log',
    div('row between',h('strong',{},targetOf(o)),badge(contexts[observationGroup(o)]+(o.review?' · Defter':'')+' · '+shortDate(o.at))),
    o.spoken?p('İlk okuduğu sözcük • '+o.spoken,'small'):null,
    p(resultChoices.find(([k])=>k===o.outcome)?.[1]+' · '+o.attempt+' deneme'+(o.noticed&&o.outcome!=='self'?' · Kendisi fark etti':''),'small')))),
    ...(records.length>limit?[button('Daha fazla göster',()=>{limit+=15;draw()},'ghost')]:[])),
   button([uiIcon('story'),' Raporu yazdır / PDF al'],printReport,'ghost'));
 }
 draw();return shell;
}
