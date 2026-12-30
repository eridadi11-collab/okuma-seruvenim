// UI uses the app's shared DOM helpers, profile storage and navigation via injected callbacks.
// This file is intentionally consumed through the main module adapter.
import {noteAnswer,workshopKey} from '../engines/corrections.js';
import {WORKSHOPS,WORKSHOP_CONTENT,TR_ALPHABET} from '../engines/workshop-content.js';
import {workshopHistory,workshopStats,workshopLevel,workshopMarkTutorial,workshopRecord,workshopSelect,workshopCheck,workshopCompare,workshopShuffle,workshopTutorial,workshopDiff} from '../engines/workshops.js';
export function createWorkshopUI(api){
 const {h,div,button,p,title,badge,uiIcon,main,active,nav,save}=api;
 let current=null,timer=null,token=0,auto=false,speed=1500,frame=0,run=null,phase='setup';
 const lookup=()=>WORKSHOPS.find(w=>w.id===current);
 const repaint=(resetScroll=false)=>{if(api.isOpen()){const y=resetScroll?0:main.querySelector?.('.ws-workspace')?.scrollTop??0;main.replaceChildren();draw();const workspace=main.querySelector?.('.ws-workspace');if(workspace)workspace.scrollTop=y;api.refreshUpdate?.()}};
 const stop=()=>{clearTimeout(timer);timer=null;token++};
 const reset=()=>{stop();current=null;run=null;phase='setup';auto=false};
 function open(id){nav('workshop',()=>{reset();current=id;phase=workshopHistory(active()).tutorials.includes(id)?'setup':'tutorial';frame=0;auto=phase==='tutorial'&&!active().settings.reduceMotion})}
 function summary(pr,adult=false){
  return div('panel stack section workshop-report',title(adult?'Beceri atölyeleri analizi':'Atölyelerde ilerlemem'),p(adult?'Bağımsız ilk cevaplar ile rehberli denemeler ayrı tutulur. Bu veriler sesli okuma değerlendirmesi değildir.':'Öğrendiğin becerileri burada takip edebilirsin.','muted small'),
   ...WORKSHOPS.map(w=>{const s=workshopStats(pr,w.id);const total=WORKSHOP_CONTENT[w.id].length;return div('workshop-report-row',div('row between',h('strong',{},w.name),badge(s.unique+' / '+total+' farklı adım')),div('progress',h('div',{style:'width:'+(100*s.unique/total)+'%'})),p(adult?('Bağımsız: '+s.independent+' · İlk cevap: '+(s.accuracy==null?'—':'%'+s.accuracy)+' · Rehberli: '+s.guided+(w.id==='evidence'?' · Kanıt hatası: '+s.evidenceErrors:'')):(s.unique?'Bağımsız doğru tamamlanan: '+s.mastered:'Henüz keşfedilmedi.'),'muted small') )}),
   api.labSummary(pr,adult),adult?null:button('Atölyelere git',()=>nav('workshops'),'soft-button'))
 }
 function entry(){return div('section panel workshop-entry row between',div('row',div('symbol',uiIcon('guide')),div('',h('h3',{},'Beceri Atölyeleri'),p('İzle, dene, keşfet. Dokuz etkileşimli atölye.','muted small'))),button(['Atölyeleri aç',uiIcon('arrow')],()=>nav('workshops'),'soft-button'))}
 function library(){main.append(h('h1',{},'Beceri Atölyeleri'),p('Önce izle, sonra kendi hızında uygula.','muted'),api.labEntry(),div('workshop-grid',...WORKSHOPS.map(w=>{const s=workshopStats(active(),w.id);return button([div('symbol',uiIcon(w.icon)),h('strong',{},w.name),p(w.description,'small muted'),div('row',badge(WORKSHOP_CONTENT[w.id].length+' adım'),badge(s.unique+' keşfedildi'))],()=>open(w.id),'module workshop-card')})))}
 function header(w,label){return div('workshop-heading row between',run?.review?button('← Defterim',()=>api.backBook(false),'ghost'):button('← Atölyeler',()=>nav('workshops'),'ghost'),badge(label))}
 function tutorialStart(){stop();phase='tutorial';frame=0;auto=!active().settings.reduceMotion;repaint()}
 function finishTutorial(mark){stop();auto=false;phase='setup';if(mark){workshopMarkTutorial(active(),current);save()}repaint()}
 function movementFrame(next){
  const nodes=main.querySelectorAll?.('.ws-tile')||[],old=new Map([...nodes].map(n=>[n.dataset?.word,n.getBoundingClientRect?.()]));
  frame=next;repaint();
  if(active()?.settings.reduceMotion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  for(const n of main.querySelectorAll?.('.ws-tile')||[]){const a=old.get(n.dataset?.word),b=n.getBoundingClientRect?.();if(a&&b&&n.animate){const x=a.left-b.left,y=a.top-b.top;if(x||y)n.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'translate(0,0)'}],{duration:420,easing:'ease-out'})}}
 }
 function schedule(){stop();const frames=workshopTutorial(current);if(!auto||frame>=frames.length-1||document.hidden)return;const t=token;timer=setTimeout(()=>{if(t===token&&api.isOpen()&&phase==='tutorial'&&auto&&lookup()){movementFrame(frame+1)}},speed)}
 function alphabet(){return div('ws-alphabet',...[...TR_ALPHABET.toLocaleUpperCase('tr-TR')].map(c=>h('span',{},c)))}
 function markedWord(word,index){return [...word].map((l,i)=>h('span',{class:i===index?'ws-letter ws-highlight':'ws-letter'},l))}
 function tutorial(w){const frames=workshopTutorial(w.id),f=frames[frame],last=frame===frames.length-1;
  if(last)auto=false;
  main.append(header(w,'Öğretici · '+(frame+1)+' / '+frames.length),h('h1',{},w.name),div('panel ws-tutorial stack',div('progress',h('div',{style:'width:'+100*(frame+1)/frames.length+'%'})),w.id==='dictionary'?alphabet():null,
   div('ws-stage'+(f.joined?' ws-joined':'')+(w.id==='evidence'||w.id==='meaning'?' ws-stage-text':''),...f.words.map((word,i)=>h('div',{class:'ws-tile'+(f.pair?.includes(word)?' ws-compared':'')+' ws-animate','data-word':word},...markedWord(word,f.pair?.includes(word)?f.index:-1)))),
   h('div',{class:'ws-explanation','aria-live':'polite'},f.text),
   div('ws-tutorial-controls',button('← Önceki',()=>{auto=false;movementFrame(frame-1)},'ghost',{disabled:frame===0}),button(auto?'Duraklat':'Oynat',()=>{auto=!auto;repaint()},'ghost',{disabled:last}),button(last?'Tamamla':'Sonraki →',()=>{if(last)finishTutorial(true);else{auto=false;movementFrame(frame+1)}},'primary')),
   div('row between',h('label',{class:'ws-speed'},'Animasyon hızı',h('select',{onchange:e=>{speed=Number(e.target.value);schedule()},'aria-label':'Animasyon hızı'},...[[2300,'Yavaş'],[1500,'Normal'],[950,'Hızlı']].map(([value,label])=>h('option',{value,selected:value===speed},label)))),button('Öğreticiyi atla',()=>finishTutorial(true),'ghost'))));
  schedule()
 }
 function setup(w){const level=workshopLevel(active(),w.id),s=workshopStats(active(),w.id);
  main.append(header(w,'Alıştırmalar'),h('h1',{},w.name),p(w.description,'muted'),div('panel stack',div('row between',title('Çalışma seç'),button('Öğreticiyi yeniden izle',tutorialStart,'ghost')),p('Önerilen düzey: '+w.levels[level-1],'muted'),button('Önerilen alıştırmaya başla',()=>begin(w.id,level,'independent'),'primary'),button('Birlikte dene (ipuçlu)',()=>begin(w.id,level,'guided'),'soft-button'),div('row between',badge(s.unique+' farklı adım'),badge(s.mastered+' doğru tamamlandı'))),
   div('section panel stack',title('Düzey seç'),...w.levels.map((name,i)=>button([h('strong',{},(i+1)+'. '+name),badge(WORKSHOP_CONTENT[w.id].filter(t=>t.level===i+1).length+' adım')],()=>begin(w.id,i+1,'independent'),'ws-level'))))
 }
 function review(id,task){
  nav('workshop',()=>{current=id;phase='practice';run={owner:active().id,id,level:task.level,mode:'independent',tasks:[task],index:0,score:0,review:true};prepare()})
 }
 function begin(id,level,mode){stop();phase='practice';run={owner:active().id,id,level,mode,tasks:workshopSelect(active(),id,level,mode),index:0,score:0};prepare();repaint()}
 function prepare(){const t=run.tasks[run.index];run.selected=[];run.choice=null;run.evidence=null;run.feedback=null;run.recorded=false;run.options=workshopShuffle(t.options??[]);let parts=run.id==='dictionary'?t.items:run.id==='syllables'?t.parts:[];run.pieces=workshopShuffle(parts.map((word,i)=>({word,i})));if(run.pieces.length>1&&run.pieces.every((x,i)=>x.word===parts[i]))run.pieces.push(run.pieces.shift())}
 function evaluate(){if(!run||run.feedback||active().id!==run.owner)return;const t=run.tasks[run.index],ordered=run.id==='dictionary'||run.id==='syllables',response=ordered?run.selected.map(x=>x.word):run.choice;
  if(ordered?response.length!==run.pieces.length:response===null)return;if(run.id==='evidence'&&run.evidence===null)return;
  const ok=workshopCheck(t,run.id,response,run.evidence);run.feedback=ok?'correct':'retry';
  const detail=ordered?response.join(' → '):response+(run.id==='evidence'?' · '+t.sentences[run.evidence]:'');
  if(!run.recorded&&!run.review){const errorPhase=run.id==='evidence'&&!ok?(response!==t.answer?(run.evidence!==t.evidence?'both':'answer'):'evidence'):null;workshopRecord(active(),run.id,t,run.mode,ok,errorPhase,detail);run.score+=Number(ok);run.recorded=true}
  else noteAnswer(active(),workshopKey(run.id,t.id),ok,detail);
  save();
  repaint()
 }
 function next(){if(!run.feedback)return;if(run.review){api.backBook(run.feedback==='correct');return}if(run.index+1>=run.tasks.length){phase='done';repaint();return}run.index++;prepare();repaint(true)}
 function hint(w,t){if(w.id==='dictionary')return 'Önce ilk harfi karşılaştır. Aynıysa bir sonraki harfe bak.';if(w.id==='syllables')return 'Her heceyi oku ve sözcüğü baştan sona tamamla.';if(w.id==='letters')return 'Soldan sağa her harfi tek tek karşılaştır.';if(w.id==='suffix')return 'Sözcüğün sonunda anlamı değiştiren bölüme dikkat et.';if(w.id==='meaning')return 'Sorunun ne istediğini düşün; cümlede geçen sözcüklere dikkat et.';return 'Cevabı metinde gösteren cümleyi bul.'}
 function feedbackText(w,t){if(w.id==='dictionary')return 'Doğru sıra: '+[...t.items].sort(workshopCompare).join(' → ')+'.';if(w.id==='syllables')return t.parts.join(' – ')+' → '+t.target+'.';if(w.id==='letters')return 'Hedef sözcük: '+t.target+'. Tüm harflerini kontrol et.';if(w.id==='suffix')return t.parts+' → '+t.answer+'. '+(t.answer==='kitabımız'?'Ek geldiğinde p, b olur. ':'')+t.clue;if(w.id==='meaning')return 'Cümle: '+t.target+' Yanıt: '+t.answer+'. Karşılaştır: '+t.contrast;if(w.id==='evidence')return 'Yanıt: '+t.answer+'. Kanıt: '+t.sentences[t.evidence]}
 function practice(w){const t=run.tasks[run.index],locked=!!run.feedback,ordered=w.id==='dictionary'||w.id==='syllables',ready=ordered?run.selected.length===run.pieces.length:run.choice!==null&&(w.id!=='evidence'||run.evidence!==null);
  const instructions={dictionary:'Sözcükleri sözlük sırasıyla seç.',letters:'Hedef sözcüğün aynısını bul.',suffix:'Verilen anlama uygun sözcüğü seç.',syllables:'Heceleri doğru sırayla birleştir.',meaning:'Cümleyi oku ve soruyu yanıtla.',evidence:'Metni oku, yanıtı ve kanıtı seç.'};
  const content=[];
  if(w.id==='dictionary'&&run.mode==='guided')content.push(alphabet());
  if(w.id==='letters'||w.id==='syllables'||w.id==='meaning')content.push(div('ws-target',h('small',{},w.id==='letters'?'Hedef sözcük':w.id==='syllables'?'Birleştirilecek sözcük':'Cümle'),h('div',{class:'ws-read'},t.target)));
  if(w.id==='suffix')content.push(div('ws-target',h('small',{},'Kök ve anlam'),h('div',{class:'ws-read'},t.stem),p(t.clue)));
  if(w.id==='evidence')content.push(div('ws-passage',...t.sentences.map(s=>p(s))));
  if(t.question)content.push(h('strong',{class:'ws-question'},t.question));
  if(ordered){
   content.push(div('ws-order',...run.pieces.map(x=>button(x.word,()=>{run.selected.push(x);repaint()},'ws-choice',{disabled:locked||run.selected.some(y=>y.i===x.i)}))),
    div('ws-slots',...run.pieces.map((_,i)=>{const x=run.selected[i];return button(x?x.word:String(i+1),()=>{run.selected.splice(i,1);repaint()},x?'ws-slot filled':'ws-slot',{disabled:locked||!x,'aria-label':x?'Sıradan çıkar: '+x.word:i+1+'. boş sıra'})})),
    div('row between',p('Seçtiğin sözcük veya heceye yeniden dokunarak çıkarabilirsin.','small muted'),button('Sıfırla',()=>{run.selected=[];repaint()},'ghost',{disabled:locked||!run.selected.length})));
  }else{
   content.push(div('ws-options',...run.options.map(x=>button(x,()=>{run.choice=x;run.evidence=null;repaint()},'ws-choice'+(run.choice===x?' selected':''),{disabled:locked,'aria-pressed':run.choice===x?'true':'false'}))));
   if(w.id==='evidence')content.push(div('ws-evidence stack',h('strong',{},'Yanıtını hangi cümle kanıtlıyor?'),...t.sentences.map((s,i)=>button(s,()=>{run.evidence=i;repaint()},'ws-evidence-choice'+(run.evidence===i?' selected':''),{disabled:locked||run.choice===null,'aria-pressed':run.evidence===i?'true':'false'}))));
  }
  if(run.mode==='guided'&&!locked)content.push(div('ws-hint',hint(w,t)));
  main.append(header(w,run.review?'Düzeltme Defteri':(run.mode==='guided'?'Rehberli':'Bağımsız')+' · '+(run.index+1)+' / '+run.tasks.length),h('h1',{},w.name),div('progress ws-progress',h('div',{style:'width:'+100*run.index/run.tasks.length+'%'})),
    div('panel ws-practice stack',div('ws-workspace stack',h('strong',{},instructions[w.id]),...content),
    div('ws-result '+(locked?(run.feedback==='correct'?'good':'bad'):''),h('div',{'aria-live':'polite'},locked?[h('strong',{},run.feedback==='correct'?(run.review?'Düzeltildi!':'Doğru!'):'Birlikte kontrol edelim.'),p((run.review?'Yanıtın • '+(ordered?run.selected.map(x=>x.word).join(' → '):run.choice+(w.id==='evidence'?' · '+t.sentences[run.evidence]:''))+'  |  ':'')+feedbackText(w,t),'small'),w.id==='letters'&&run.choice!==t.target?div('ws-contrast',h('div',{},...markedWord(t.target,workshopDiff(t.target,run.choice))),h('div',{},...markedWord(run.choice,workshopDiff(t.target,run.choice)))):null]:p('Hazır olduğunda cevabını kontrol et.','small muted'))),
    div('ws-actions',button('Kontrol et',evaluate,'primary',{disabled:locked||!ready}),button('Tekrar dene',()=>{run.feedback=null;run.selected=[];run.choice=null;run.evidence=null;repaint()},'ghost',{disabled:!locked||run.feedback==='correct'}),button(run.review?'Deftere dön':run.index+1===run.tasks.length?'Bitir':'Sonraki adım',next,'primary',{disabled:!locked}))));
 }
 function done(w){main.append(header(w,'Tamamlandı'),div('panel stack empty',div('symbol',uiIcon('award')),h('h1',{},'Atölye tamamlandı!'),p('Her deneme yeni bir öğrenme fırsatı.'),badge(run.tasks.length+' adım · İlk cevapta '+run.score+' doğru'),button('Yeni alıştırmalar',()=>{phase='setup';run=null;repaint()},'primary'),button('Tüm atölyeler',()=>nav('workshops'),'ghost')))}
 function draw(){const w=lookup();if(!w){library();return}if(phase==='tutorial')tutorial(w);else if(phase==='practice'&&run)practice(w);else if(phase==='done'&&run)done(w);else setup(w)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(api.isOpen()&&phase==='tutorial'&&current)schedule()});
 return {entry,library,draw,summary,reset,open,stop,review,busy:()=>phase==='practice'&&!!run,answeredReview:()=>!!(run?.review&&run?.feedback)}
}
