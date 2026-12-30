import {EXTRA_MODES,EXTRA_BY_ID,EXTRA_RESULTS,isUnresolved} from '../engines/extra.js';
import {createExtras} from './extras.js';
import {outcomeFields} from './weekly.js';
import {READING_BY_ID,READING_MODES,READING_OBSERVATIONS,READING_TASKS} from '../engines/reading-content.js';
import {labState,labSelect,labAttempt,saveObservation} from '../engines/reading.js';
import {workshopShuffle} from '../engines/workshops.js';

export function makeReadingUI(api) {
  const {h,div,button,p,title,badge,uiIcon,main,active,nav,save}=api;
  const labName='Kendimi Kontrol Ediyorum';
  let extra=null;
  const additions=createExtras(api,launch,startGuide,start,redraw,top,observeButton);
  function launch(id){nav('reading',()=>{
    extra=EXTRA_MODES.find(m=>m.id===id);
    if(!labState(active()).guides?.includes(id))startGuide();
  })}
  let screen='menu', run=null, clock, frame=0, autoplay=false, authTimer;
  const stop=()=>{clearTimeout(clock);clearTimeout(authTimer)};
  function reset(){stop();extra=null;screen='menu';run=null;frame=0;autoplay=false}
  const mode=k=>[...READING_MODES,...EXTRA_MODES].find(m=>m.id===k);
  const task=()=>run.tasks[run.index];
  const valid=()=>api.isOpen()&&run&&run.owner===active()?.id;
  const busy=()=>screen==='practice'&&!!run;
  const answeredReview=()=>!!(run?.review&&(run.result||run.oralResult));
  const labelOf=k=>[...READING_OBSERVATIONS,...EXTRA_RESULTS].find(([code])=>code===k)?.[1]||'';
  function bot(){
    return h('span',{class:'mini-bot','aria-hidden':'true'},h('i'),h('b'),h('em'));
  }
  function redraw(keep=false){
    if(!api.isOpen())return;
    const st=keep?main.querySelector('.ws-workspace')?.scrollTop:0;
    main.replaceChildren();draw();api.refreshUpdate();
    const area=main.querySelector('.ws-workspace');
    if(area)area.scrollTop=st||0;
    if(!keep&&screen!=='tutorial')window.scrollTo(0,0);
  }
  function summary(pr,adult){
    const lab=pr.readingLab, attempts=(lab?.attempts||[]).filter(a=>READING_BY_ID.has(a.id)), seen=new Set(attempts.map(a=>a.id));
    const observations=(lab?.observations||[]).filter(o=>READING_BY_ID.has(o.id)), transfer=attempts.filter(a=>a.proofOK!==null);
    const score=a=>a.length?a.filter(r=>r.correct).length+' / '+a.length:'—';
    return div('workshop-report-row',div('row between',h('strong',{},labName),badge(seen.size+' / '+READING_TASKS.length+' farklı adım')),
      div('progress',h('div',{style:'width:'+100*seen.size/READING_TASKS.length+'%'})),
      p('İlk yanıtta doğru • '+score(attempts),'small muted'),
      adult?div('stack lab-report',
        p('İpucu açılmadan • '+score(attempts.filter(r=>!r.helped))+'   |   İpucu açıldıktan sonra • '+score(attempts.filter(r=>r.helped)),'small'),
        transfer.length?p('Yeni cümlede doğru yanıt • '+transfer.filter(r=>r.answerOK).length+' / '+transfer.length+'   |   Doğru kanıt • '+transfer.filter(r=>r.proofOK).length+' / '+transfer.length,'small'):null,
        h('details',{},h('summary',{},'Sözcük gözlemleri ('+observations.length+')'),
          p('En son 20 yetişkin gözlemi burada yer alır. Bu kayıtlar dijital yanıtlardan ayrı tutulur.','small muted'),
          ...observations.slice(-20).reverse().map(o=>div('lab-log',h('strong',{},READING_BY_ID.get(o.id)?.target),
            h('span',{},o.stage==='first'?'İlk cümle':'Yeni cümle'),h('span',{},labelOf(o.outcome)+' · '+o.attempt+'. deneme'+(o.noticed&&o.outcome!=='self'?' · Kendisi fark etti':'')),
            h('small',{},new Date(o.at).toLocaleDateString('tr-TR')))))):null);
  }
  function entry(){
    const seen=new Set((active().readingLab?.attempts||[]).filter(a=>READING_BY_ID.has(a.id)).map(a=>a.id));
    return button([bot(),div('lab-intro-copy',h('span',{class:'lab-tag'},'ÖZ DENETİM  ·  '+seen.size+' / '+READING_TASKS.length+' ADIM'),
      h('strong',{},labName),p('Oku, kontrol et, anlamını bul.','small')),
      h('span',{class:'lab-open'},'Atölyeyi aç',uiIcon('arrow'))],open,'lab-intro',{'aria-label':labName});
  }
  function open(){nav('reading',()=>{if(!labState(active()).tutorial)startGuide()})}
  function startGuide(){
    frame=0;screen='tutorial';
    autoplay=!active().settings.reduceMotion&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function finishGuide(){
    stop();autoplay=false;
    const state=labState(active());
    if(extra){state.guides??=[];if(!state.guides.includes(extra.id))state.guides.push(extra.id)}
    else state.tutorial=true;save();screen='menu';redraw();
  }
  function top(label){
    return div('workshop-heading row between',
      run?.review?button('← Defterim',()=>api.backBook(run.result?.correct||!!run.oralResult&&!isUnresolved(run.oralResult.outcome)),'ghost'):
      busy()?button('← Atölye menüsü',()=>extra?launch(extra.id):nav('reading'),'ghost'):button('← Atölyeler',()=>nav('workshops'),'ghost'),badge(label));
  }
  const highlight=(parts,i)=>parts.map((part,index)=>index===i?h('mark',{},part):part);
  function guide(){
    const frames=extra?additions.frames(extra):[
      ['Cümleyi baştan sona oku.','Ece dolabında bir kutu buldu.','Sen de her sözcüğe sırayla bak.'],
      ['Bir heceyi atlamış olabilir misin?',['dola',h('mark',{},'bın'),'da'],'Geri dön. Ortadaki heceye dikkat et.'],
      ['Heceleri birleştir.','do · la · bın · da','Şimdi sözcüğü bir bütün olarak oku.'],
      ['İpucu olmadan tekrar oku.','Ece dolabında bir kutu buldu.','Ece ne buldu? Yanıtı cümlede ara.'],
      ['Yanıtını cümlede göster.',['Ece dolabında ',h('mark',{},'bir kutu'),' buldu.'],'Ece bir kutu buldu. Şimdi sıra sende!']
    ];
    const [heading,example,footer]=frames[frame],last=frame===frames.length-1;
    if(last)autoplay=false;
    main.append(top('Öğretici · '+(frame+1)+' / '+frames.length),h('h1',{},extra?.name||labName),
      div('panel stack lab-guide',div('progress',h('div',{style:'width:'+100*(frame+1)/frames.length+'%'})),
        div('lab-guide-stage',bot(),title(heading),h('div',{class:'lab-text lab-demo ws-animate','aria-live':'polite'},example),p(footer)),
        div('ws-tutorial-controls',button('← Önceki',()=>{autoplay=false;frame--;redraw()},'ghost',{disabled:!frame}),
          button(autoplay?'Duraklat':last?'Yeniden izle':'Oynat',()=>{if(last)frame=0;autoplay=!autoplay;redraw()},'soft-button'),
          button(last?'Başlayalım':'Sonraki →',()=>{if(last)return finishGuide();autoplay=false;frame++;redraw()},'primary')),
        button('Öğreticiyi atla',finishGuide,'ghost')));
    clearTimeout(clock);
    if(autoplay&&!document.hidden)clock=setTimeout(()=>{if(api.isOpen()&&screen==='tutorial'&&autoplay){frame++;redraw()}},4300);
  }
  document.addEventListener('visibilitychange',()=>{
    if(!api.isOpen())return;
    if(document.hidden){
      stop();
      if(run?.form){run.form=null;redraw()}
      if(screen==='tutorial')autoplay=false;
    } else if(screen==='tutorial')redraw();
  });
  function menu(){
    if(extra)return additions.menu(extra);
    const attempted=new Set(labState(active()).attempts.map(a=>a.id));
    main.append(top('5 çalışma · '+READING_TASKS.length+' adım'),h('h1',{},labName),
      div('lab-banner',bot(),div('',title('Her çalışmadan bir adım'),p('Kendi hızında ilerle. Önce yeni adımları göreceksin.')),
        button(['Karışık tur',uiIcon('arrow')],()=>start('mix'),'primary')),
      div('row between lab-subtitle',title('Bir çalışma seç'),button('Öğreticiyi yeniden izle',()=>{startGuide();redraw()},'ghost')),
      div('lab-modes',...READING_MODES.map(m=>{
        const pool=READING_TASKS.filter(t=>t.kind===m.id);
        return button([div('symbol',uiIcon(m.icon)),div('lab-intro-copy',h('strong',{},m.name),p(m.tip,'small muted')),
          badge(pool.filter(t=>attempted.has(t.id)).length+' / '+pool.length),uiIcon('arrow')],()=>start(m.id),'lab-mode',{'aria-label':m.name})
      })));
  }
  function prepare(){
    const t=task();
    Object.assign(run,{stage:run.oralStage||(t.kind==='read'||extra?'first':'choose'),hint:null,helped:false,recorded:false,repeated:false,
      choice:null,proof:null,result:null,oralResult:null,form:null,observed:{},
      options:t.kind==='robot'?t.options:workshopShuffle(t.options)});
  }
  function start(kind){
    screen='practice';run={owner:active().id,tasks:labSelect(active(),kind),index:0,score:0,kind};
    prepare();redraw();
  }
  function review(t,oralStage){
    nav('reading',()=>{extra=EXTRA_MODES.find(m=>m.id===t.kind);screen='practice';run={owner:active().id,tasks:[t],index:0,score:0,kind:t.kind,review:true,oralStage};prepare()})
  }
  function advance(){
    if(!valid()||(!run.result&&!run.oralResult))return;
    if(run.review){api.backBook(run.oralStage?!isUnresolved(run.oralResult.outcome):run.result.correct);return}
    if(run.index+1<run.tasks.length){run.index++;prepare()}else screen='done';
    redraw();
  }
  function submit(){
    if(!valid()||run.result||run.choice===null)return;
    if(task().kind==='read'&&run.proof===null){run.stage='proof';redraw();return}
    run.result=labAttempt(active(),task(),run.choice,run.proof,run.helped,run.review||run.recorded);
    if(!run.recorded&&!run.review&&run.result.correct)run.score++;
    run.recorded=true;save();redraw(true);
  }
  function repeat(){
    if(!valid()||!run.result||run.result.correct)return;
    run.result=run.choice=run.proof=null;run.stage=task().kind==='read'?'transfer':'choose';redraw();
  }
  function finish(){
    main.append(top('Tamamlandı'),div('panel stack empty',div('lab-finish',bot()),h('h1',{},'Turu tamamladın!'),
      title(run.score+' / '+run.tasks.length+' ilk yanıtta doğru'),
      p('Yeni bir turda, önce henüz görmediğin adımlar gelir.','muted'),
      button('Yeni tur',()=>start(run.kind),'primary'),button('Düzeltme Defteri',()=>api.backBook(false),'soft-button'),
      button('Çalışma seç',()=>{screen='menu';run=null;redraw()},'ghost')));
  }
  function observeButton(){
    if(run.observed[run.stage])return badge('Gözlem kaydedildi');
    return button([uiIcon('parent'),'Veli gözlemi'],()=>{run.form='lock';redraw()},'ghost lab-observe');
  }
  function observationForm(t){
    const close=()=>{clearTimeout(authTimer);run.form=null;redraw()};
    const before=run.stage==='first',context=div('stack',title('Veli gözlemi'),
      p((extra?.name||(before?'İlk cümle':'Yeni cümle'))+' • '+(before?t.first:t.text)),p('Hedef sözcük • '+t.target,'small muted'));
    if(run.form==='lock'){
      const setup=!api.hasPin();
      return div('lab-form stack',context,
        p(setup?'Yalnızca yetişkinin bileceği altı rakamlı bir veli PIN’i oluşturun.':'Bu kaydı bir yetişkin girer. Mikrofon kullanılmaz.','muted small'),
        api.pinForm(setup,()=>{
          if(!valid()||document.hidden||run.form!=='lock')return;
          run.form='open';redraw();
          authTimer=setTimeout(()=>{if(valid()&&run.form==='open')close()},120000)
        },setup?'PIN oluştur ve gözlemi aç':'Gözlemi aç'),button('Vazgeç',close,'ghost'));
    }
    const fields=outcomeFields(api),error=h('div',{role:'alert',class:'pin-error'});
    const currentRun=run;
    return h('form',{class:'stack lab-form',onsubmit:e=>{
      e.preventDefault();
      if(!valid()||currentRun!==run||document.hidden||run.form!=='open'||run.observed[run.stage])return;
      try{
        const item=fields.store(active(),t.id,run.stage,!!run.oralStage);
        run.observed[run.stage]=true;
        if(run.oralStage)run.oralResult=item;
        save();close();
      }catch(err){error.textContent=err.message}
    }},context,h('details',{},h('summary',{},'Kademeli yardım adımları'),
       p('Önce bekleyin. Gerekirse “Bir daha okur musun?” deyin. Ardından sözcüğü işaret edin. Hâlâ gerekiyorsa harf ya da ek ipucu verin. Son olarak doğru sözcüğü söyleyip yazıya bakarak okumasını isteyin. “Evet” yanıtını ayrı kaydedin.','small')),
      ...fields.nodes,error,
      div('row',h('button',{type:'submit',class:'primary'},'Gözlemi kaydet'),button('Vazgeç',close,'ghost')));
  }

  function readingPanel(t){
    const first=run.stage==='first',hint=run.hint;
    const prompt=first?'Sözcüğü ve cümleyi oku. Sonra kendini kontrol et.':'Yeni cümleyi dikkatle oku.';
    const parts=div('lab-growth',...t.growth.map((word,i)=>h('span',{class:'lab-segment',style:'--step:'+i},word)));
    const toggle=(key,label)=>button(label,()=>{run.hint=hint===key?null:key;run.helped=true;redraw()},
      'soft-button lab-toggle',{'aria-pressed':String(hint===key)});
    return [div('row between',h('strong',{class:'ws-question'},prompt),observeButton()),
      div('lab-paper stack',
        first?h('div',{class:'lab-focus'},hint==='syllable'?highlight(t.parts,t.spot):t.target):null,
        hint==='syllable'?div('lab-parts',...t.parts.map((s,i)=>h('span',{class:'lab-segment',style:'--step:'+i},s))):null,
        hint==='grow'?parts:null,div('lab-text',first?t.first:t.text)),
      first?div('row lab-tools',toggle('syllable','Hece ipucu'),toggle('grow','Kelimeyi büyüt')):null];
  }
  function option(text,proof,index){
    const locked=!!run.result, selected=proof?run.proof===index:run.choice===text;
    const right=proof?task().evidence===index:task().answer===text;
    const state=locked?(right?' right':selected?' wrong':''):selected?' selected':'';
    return button(text,()=>{
      if(!valid()||run.result)return;
      if(proof)run.proof=index;else run.choice=text;
      redraw(true);
      main.querySelector('.lab-choice.selected')?.focus({preventScroll:true});
    },'lab-choice'+state,{'aria-pressed':String(selected),disabled:locked});
  }
  function challenge(t) {
    const choices=div('lab-choices '+t.kind,...run.options.map((s,i)=>option(s,false,i)));
    if(extra)return [additions.material(t,false,true),h('strong',{class:'ws-question'},t.question),choices];
    if(t.kind==='read'){
      if(run.stage==='proof')return [h('strong',{class:'ws-question'},'Yanıtını gösteren bölüme dokun.'),
        p(t.question),div('lab-proof-answer','Seçtiğin yanıt • '+run.choice),
        div('lab-choices proof',...t.chunks.map((s,i)=>option(s,true,i))),
        !run.result?button('Yanıtımı değiştir',()=>{run.stage='transfer';run.proof=null;redraw()},'ghost'):null];
      return [...readingPanel(t),h('strong',{class:'ws-question'},t.question),choices];
    }
    if(t.kind==='robot')return [h('strong',{class:'ws-question'},'Robot bir sözcüğü atladı. Metinde o sözcüğe dokun.'),
      div('lab-bubble',bot(),div('',h('small',{},'ROBOTUN OKUDUĞU'),div('lab-text',t.other))),
      h('strong',{},'Metin'),choices];
    const block=(caption,content)=>div('lab-sample',h('small',{},caption),div('lab-text',content));
    if(t.kind==='part')return [h('strong',{class:'ws-question'},'İkinci sözcükte hangi hece eksik?'),
      div('lab-pair',block('1. SÖZCÜK',run.result?highlight(t.parts,t.spot):t.text),block('2. SÖZCÜK',t.other)),choices];
    if(t.kind==='match')return [h('strong',{class:'ws-question'},'Bu cümlenin aynısını seç.'),block('OKU VE KARŞILAŞTIR',t.text),choices];
    return [h('strong',{class:'ws-question'},'İkinci cümleyi okuyunca anlam değişti mi?'),
      div('lab-pair',block('1. CÜMLE',t.text),block('2. CÜMLE',t.other)),choices];
  }
  function practice(){
    const t=task(),r=run.result,oral=run.oralStage,observed=run.oralResult;
    const first=run.stage==='first',isRead=t.kind==='read',proof=run.stage==='proof';
    const heading=mode(t.kind).name;
    const items=[],actions=[];
    let status,good=false,answered=!!(r||observed);
    if(run.form){
      main.append(top('Veli gözlemi'),div('panel ws-practice lab-practice observing',div('ws-workspace stack',observationForm(t))));
      return;
    }
    if(oral||first){
      items.push(...(extra?additions.read(t,run):readingPanel(t)));
      if(observed){
        good=!isUnresolved(observed.outcome);
        status=good?'Düzeltildi! Gözlem kaydedildi.':'Gözlem kaydedildi. Daha sonra yeniden deneyebilirsin.';
        actions.push(button('Deftere dön',advance,'primary'));
      } else if(run.hint){
        status='İpucunu kaldır ve yazıyı yeniden oku.';
        actions.push(button('İpucunu kaldır',()=>{run.hint=null;redraw()},'primary'));
      } else if(oral){
        status='Okuduktan sonra bir yetişkin gözlemini kaydedebilir.';
        actions.push(button('Deftere dön',()=>api.backBook(false),'ghost'));
      } else {
        status=run.helped?'Şimdi ipucu olmadan oku.':'Bir yerini atladıysan geri dönüp yeniden oku.';
        actions.push(button(extra?'Okudum, soruyu göster':'Yeni cümleye geç',()=>{run.stage=extra?'choose':'transfer';redraw()},'primary'));
      }
    } else {
      items.push(...challenge(t));
      if(r){
        good=r.correct;
        const msg=good?(run.review||run.repeated?'Düzeltildi!':'Doğru!'):
          isRead&&r.answerOK?'Yanıtın doğru. Kanıtı yeniden incele.':
          isRead&&r.proofOK?'Kanıtın doğru. Yanıtı yeniden incele.':'Birlikte inceleyelim.';
        const detail=isRead&&r.answerOK&&!r.proofOK
          ? 'Seçtiğin bölüm • '+t.chunks[run.proof]+'  |  Kanıt • '+t.chunks[t.evidence]
          : (run.review||!good?'Yanıtın • '+run.choice+'  |  Doğru yanıt • '+t.answer+'  ·  ':'')+t.hint;
        status=[h('strong',{},msg),p(detail,'small')];
        if(!good)actions.push(button('Tekrar dene',()=>{run.repeated=true;repeat()},'soft-button'));
        actions.push(button(run.review?'Deftere dön':run.index===run.tasks.length-1?'Turu bitir':'Sonraki adım',advance,'primary'));
      } else {
        status=proof?'Cümlede yanıtını destekleyen sözleri seç.':isRead?'Yanıtını seç. Ardından metinde kanıtını bul.':'Hazır olduğunda seçimini kontrol et.';
        actions.push(button(isRead&&!proof?'Kanıtı bul':'Kontrol et',submit,'primary',{disabled:proof?run.proof===null:!run.choice}));
      }
    }
    const number=run.index+1;
    const sub=run.review?'Düzeltme Defteri':'Adım '+number+' / '+run.tasks.length;
    main.append(top(sub),h('h1',{},heading),div('progress ws-progress',h('div',{style:'width:'+100*(run.index+Number(answered))/run.tasks.length+'%'})),
      div('panel ws-practice lab-practice',h('div',{class:'ws-workspace stack',tabindex:0,'aria-label':'Okuma alanı'},...items),
        div('lab-foot',h('div',{class:'ws-result '+(answered?(good?'good':'bad'):''),'aria-live':'polite',tabindex:0},status),
          div('lab-actions',...actions))));
  }
  function draw(){if(screen==='tutorial')guide();else if(screen==='practice'&&run)practice();else if(screen==='done')finish();else menu()}
  return {summary:(pr,adult)=>[summary(pr,adult),...EXTRA_MODES.map(m=>additions.progress(pr,m))],
    entry:()=>div('lab-all',additions.cards(),entry()),open,review,reset,busy,answeredReview,draw};
}
