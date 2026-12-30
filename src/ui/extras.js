import {EXTRA_MODES,EXTRA_TASKS,EXTRA_BY_ID} from '../engines/extra.js';
export function createExtras(api,launch,startGuide,start,redraw,top,observeButton) {
 const {active,h,div,p,button,main,title,badge,uiIcon}=api;
 function cards(){
   return div('extra-cards',...EXTRA_MODES.map(m=>button([
    h('span',{class:'extra-symbol'},uiIcon(m.icon)),
    div('',h('strong',{},m.name),p(m.tip,'small')),uiIcon('arrow')
   ],()=>launch(m.id),'extra-card '+m.id,{'aria-label':m.name})));
 }
 function progress(pr,m){
   const all=(pr.readingLab?.attempts||[]).filter(a=>EXTRA_BY_ID.get(a.id)?.kind===m.id);
   const seen=new Set(all.map(a=>a.id)).size,total=EXTRA_TASKS.filter(t=>t.kind===m.id).length;
   return div('workshop-report-row',div('row between',h('strong',{},m.name),badge(seen+' / '+total+' farklı adım')),
    div('progress',h('div',{style:'width:'+100*seen/total+'%'})),
    p('İlk yanıtta doğru • '+(all.length?all.filter(a=>a.correct).length+' / '+all.length:'—'),'small muted'));
 }
 function menu(m){
  main.append(top('24 adım'),h('h1',{},m.name),div('panel stack extra-menu',
    m.id==='sign'?art({style:0,cap:'ETKİNLİK',headline:'MASAL SAATİ',sub:'Bugün okulda'}):div('affix-preview','bulut',h('mark',{},'lu'),'  /  bulut',h('mark',{},'suz')),
    p(m.tip+' Bir turda beş adım var.','muted'),progress(active(),m),
    button('Tura başla',()=>start(m.id),'primary'),button('Öğreticiyi yeniden izle',()=>{startGuide();redraw()},'ghost')));
 }
 function frames(m){
  return m.id==='sign'?[
    ['Önce başlığı oku.','MASAL SAATİ','Harflerin tümüne bak.'],
    ['Şimdi alt satırı oku.','Bugün okulda','Nerede ve ne zaman?'],
    ['Bilgileri birleştir.','MASAL SAATİ · Bugün okulda','Masal saati nerede yapılacak?'],
    ['Cevabını kontrol et.',['Bugün ',h('mark',{},'okulda')],'“Okulda” sözcüğü bize yeri söyler.']
  ]:[
    ['Sözcüğü sonuna kadar oku.','bulutlu','Hangi sözcüğü tanıdın?'],
    ['Sondaki eke bak.',['bulut',h('mark',{},'lu')],'Bulutlu bir günde gökyüzünde bulut vardır.'],
    ['Şimdi ek değişti.',['bulut',h('mark',{},'suz')],'Bulutsuz bir günde gökyüzünde bulut yoktur.'],
    ['Bir kez daha oku.','bulutlu  /  bulutsuz','Hangi sözcükte bulut yok?']
  ];
 }
 function art(t){
  const hi=s=>t.mark&&s.includes(t.target)?[s.slice(0,s.indexOf(t.target)),h('mark',{},t.target),s.slice(s.indexOf(t.target)+t.target.length)]:s;
  return div('street-sign sign-'+t.style,
   h('span',{class:'sign-cap'},t.cap),h('strong',{},hi(t.headline)),h('span',{class:'sign-sub'},hi(t.sub)));
 }
 function material(t,hint,compact=false){
  const view=t.kind==='sign'?art({...t,mark:hint}):div('affix-word',hint?[t.root,h('mark',{},t.suffix)]:t.target,' ',t.text.slice(t.target.length+1));
  return div('extra-material'+(compact?' compact':''),view);
 }
 function read(t,run){
   const sign=t.kind==='sign';
   return [div('row between',h('strong',{class:'ws-question'},sign?'Yazıyı satır satır oku.':'Sözcükleri sonuna kadar oku.'),observeButton()),
     material(t,run.hint),
     run.hint?p(sign?'İşaretli sözcüğün bütün harflerine bak.':'Renkli bölüm sözcüğün ekidir. Bu ek anlamı nasıl değiştirdi?','extra-tip'):null,
     !run.hint?div('row lab-tools',button(sign?'Sözcüğü göster':'Eki göster',()=>{run.hint='mark';run.helped=true;redraw()},'soft-button')):null];
 }
 return {cards,menu,frames,read,material,progress};
}
