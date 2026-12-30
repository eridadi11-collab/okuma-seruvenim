import {EXTRA_BY_ID,EXTRA_MODES} from '../engines/extra.js';
import {ensureNotebook,sortedCards} from '../engines/corrections.js';
import {READING_BY_ID,READING_MODES} from '../engines/reading-content.js';
import {WORKSHOPS,WORKSHOP_CONTENT} from '../engines/workshop-content.js';
import {workshopCompare} from '../engines/workshops.js';
import {MODULES} from '../engines/registry.js';
import {activityForRecordedAnswer} from '../engines/content-revision.js';

export function makeNotebookUI(api) {
  const {h,div,p,title,badge,button,main,active,nav,uiIcon}=api;
  let fixed=false, limit=10;
  const stamp=s=>new Date(s).toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:'numeric'});
  const icon=()=>h('span',{class:'blue-book','aria-hidden':'true'},h('i'),h('b'));
  function open(showFixed=false) {
    nav('notebook',()=>{fixed=showFixed;limit=10});
  }
  function entry(pr) {
    const cards=ensureNotebook(pr).cards;
    const todo=cards.filter(c=>!c.fixedAt).length;
    return button([icon(),div('book-link-copy',h('strong',{},'Düzeltme Defteri'),
      p(cards.length?todo+' tekrar · '+(cards.length-todo)+' düzeltildi':'Zorlandığın adımları burada tekrar çöz.','small muted')),
      uiIcon('arrow')],()=>open(!todo&&!!cards.length),'book-link',{'aria-label':'Düzeltme Defteri'});
  }

  function describe(card,activities,firstErrors) {
    const [type,k,id]=card.key.split('/');
    if(type==='activity'){
      const uid=card.key.slice('activity/'.length), a=activities.get(uid);
      if(!a||a.type==='observe')return {name:'Serüven',prompt:'Bu adımın paketi yüklü değil.'};
      const first=firstErrors.get(uid);
      const legacy=first&&activityForRecordedAnswer(first,a)!==a;
      return {name:MODULES.find(m=>m.id===a.module)?.title,prompt:a.stimulus||a.prompt,
        answer:a.type==='choice'?a.options[a.answer]:a.target,explanation:a.feedback,legacy,
        run:()=>api.retryActivity(a)};
    }
    if(type==='workshop') {
      const w=WORKSHOPS.find(w=>w.id===k), t=w&&WORKSHOP_CONTENT[k].find(t=>t.id===id);
      if(t) return {name:w.name,prompt:t.question||t.clue||t.target||t.items?.join(' · '),
        answer:k==='dictionary'?[...t.items].sort(workshopCompare).join(' → '):k==='evidence'?t.answer+' · '+t.sentences[t.evidence]:t.answer||t.target,
        explanation:k==='suffix'?t.parts:k==='syllables'?t.parts.join(' · '):null,
        run:()=>api.retryWorkshop(k,t)};
    }
    if(type==='lab'||type==='oral'){
      const t=READING_BY_ID.get(k)||EXTRA_BY_ID.get(k);
      if(t && (type==='lab'||(EXTRA_BY_ID.has(k)&&id==='first')||(t.kind==='read'&&['first','transfer'].includes(id)))){
        const oral=type==='oral';
        return {name:oral?'Birlikte okuma · '+(EXTRA_MODES.find(m=>m.id===t.kind)?.name||(id==='first'?'İlk cümle':'Yeni cümle')):[...READING_MODES,...EXTRA_MODES].find(m=>m.id===t.kind).name,
          prompt:oral?(id==='first'?t.first:t.text):EXTRA_BY_ID.has(k)?t.text:t.question||t.text,oral,
          answer:oral?t.target:t.answer,explanation:oral?'Gözlemi bir yetişkin kaydeder.':t.hint,
          run:()=>api.retryLab(t,oral?id:null)};
      }
    }
    return {name:'Önceki çalışma',prompt:'Bu adım şu anda açılamıyor.'};
  }

  function draw() {
    const pr=active(), cards=sortedCards(pr,fixed), count=ensureNotebook(pr).cards.length;
    const activities=new Map(api.allActivities().map(a=>[a.uid,a])), firstErrors=new Map();
    for(const e of pr.events)if(e.kind==='digital'&&!e.correct&&!firstErrors.has(e.activityId))firstErrors.set(e.activityId,e);
    const toggle=(show,label,num)=>button([label,h('span',{},String(num))],()=>{fixed=show;limit=10;main.replaceChildren();draw();window.scrollTo(0,0)},'book-filter',{'aria-pressed':String(fixed===show)});
    main.append(div('row between',button('← Serüvenim',()=>nav('adventure'),'ghost'),badge(pr.name)),
      div('book-title',icon(),div('',h('h1',{},'Düzeltme Defteri'),p('Bir adımı bir kez doğru çözdüğünde kartın “Düzeltildi” bölümüne geçer.','muted'))),
      div('book-filters',toggle(false,'Tekrar edilmeli',fixed?count-cards.length:cards.length),toggle(true,'Düzeltildi',fixed?cards.length:count-cards.length)));
    if(!cards.length) {
      main.append(div('panel stack empty',title(fixed?'Düzelttiğin adımlar burada görünecek.':count?'Tüm tekrarların bitti!':'Şimdilik tekrar edilecek adım yok.'),
        p('Yeni bir çalışma seçebilir ya da atölyeleri keşfedebilirsin.','muted'),button('Çalışmalara git',()=>nav('modules'),'soft-button')));
      return;
    }
    const list=div('book-list');
    for(const card of cards.slice(0,limit)){
      const d=describe(card,activities,firstErrors);
      const detail=h('details',{class:'book-details'},h('summary',{},'Kaydı incele'),
        div('stack',p('İlk deneme · '+stamp(card.firstAt),'small muted'),
          !d.oral && card.firstResponse!==null?p('İlk yanıtın • '+card.firstResponse):null,
          !d.oral && card.wrongResponse && card.wrongResponse!==card.firstResponse?p('Son yanlış yanıtın • '+card.wrongResponse):null,
          d.legacy?p('Bu adımın içeriği yenilendi. Tekrarında güncel biçimini göreceksin.','small muted'):null,
          d.answer?p((d.oral?'Hedef sözcük':d.legacy?'Güncel yanıt':'Doğru yanıt')+' • '+d.answer):null,
          card.fixedResponse?p('Yeni yanıtın • '+card.fixedResponse):null,
          d.explanation?p(d.explanation,'small'):null,
          card.previousFix?p((fixed?'Düzeltme':'Önceki düzeltme')+' · '+stamp(card.previousFix),'small muted'):null));
      list.append(h('article',{class:'panel book-card'},div('book-body',
        div('row',h('span',{class:'book-status '+(fixed?'closed':'')},fixed?'Düzeltildi':'Tekrar edilmeli'),h('strong',{},d.name)),
        p(d.prompt,'book-prompt'),detail),
        !fixed&&d.run?button(d.oral?'Birlikte oku':'Tekrar çöz',d.run,'primary'):null));
    }
    main.append(list);
    if(cards.length>limit)main.append(button('Daha fazla göster',()=>{limit+=10;main.replaceChildren();draw()},'section ghost'));
  }
  return {entry,open,draw};
}
