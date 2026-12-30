// Headless DOM-contract test: validates rendering logic and state transitions,
// not actual CSS layout. Run browser.cjs on a real Chromium for visual checks.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
class MockNode {
 constructor(tag=''){this.tagName=tag;this.children=[];this.attrs={};this.style={setProperty(){}};this.dataset={};this.classList={toggle(){return true}};this.listeners={};this.isConnected=true;}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,fn){this.listeners[k]=fn}
 click(){this.clicked=true}
 remove(){this.isConnected=false}
 querySelector(){return null}
 querySelectorAll(selector){const tags=selector.split(',');return this.children.filter(c=>c instanceof MockNode).flatMap(c=>[...(tags.includes(c.tagName)?[c]:[]),...c.querySelectorAll(selector)])}
 get textContent(){return this.children.map(n=>n instanceof MockNode?n.textContent:String(n??'')).join(' ')}
 set textContent(v){this.children=[v]}
}
test('öğrenci ekranları, kategori geçişleri, öğretici tekrar ve veli ekranları oluşturuluyor',async()=>{
 const nodes=Object.fromEntries(['#main','#header','#footer','#notice','meta[name=theme-color]'].map(k=>[k,new MockNode(k)]));
 const document={querySelector:k=>nodes[k],documentElement:new MockNode('html'),body:new MockNode('body'),createElement:t=>new MockNode(t),createElementNS:(ns,t)=>{let n=new MockNode(t);n.namespaceURI=ns;return n},createTextNode:t=>String(t),hidden:false,listeners:{},addEventListener(k,fn){this.listeners[k]=fn}};
 const files=['registry','language','validator','quality','catalog','content-revision','progress','adaptive','backup','parent','secure-backup','achievements','feedback','calendar','notifications','update'].map(f=>'src/engines/'+f+'.js').concat(['src/storage/db.js','src/engines/workshop-content.js','src/engines/workshops.js','src/engines/corrections.js','src/engines/reading-content.js','src/engines/extra.js','src/engines/weekly.js','src/ui/weekly.js','src/ui/extras.js','src/engines/reading.js','src/ui/notebook.js','src/ui/reading.js','src/ui/workshops.js','src/core/main.js']);
 const source=files.map(f=>readFileSync(new URL('../'+f,import.meta.url),'utf8').replace(/^import[^\n]+\n/gm,'').replace(/\bexport (?=(const|function|async function|class)\b)/g,'')).join('\n').split('async function init(){')[0];
 const starter=JSON.parse(readFileSync(new URL('../content/starter.json',import.meta.url),'utf8'));
 const pilotData=JSON.parse(readFileSync(new URL('../content/pilot-001.json',import.meta.url),'utf8'));
 const motion={scroll:0,frames:0};
 const context={motion,document,Node:MockNode,assert,TextEncoder,TextDecoder,btoa,atob,starterData:starter,pilotData,crypto:globalThis.crypto,performance,structuredClone,matchMedia:()=>({matches:false,addEventListener(){}}),window:{scrollTo(){motion.scroll++}},confirm:()=>true,requestAnimationFrame:()=>{motion.frames++},setTimeout:()=>0,clearTimeout:()=>{}};
 await runInNewContext(source+`
 (async()=>{
 starter=starterData;builtinPackages=[starter,pilotData];dbAvailable=false;const profile=newProfile('Test');state.profiles.push(profile);state.activeId=profile.id;
 render();assert.ok(main.textContent.includes('Keşif alanlarım'));
 assert.ok(header.textContent.includes('v0.8.0'));
 openGroup('meaning');assert.ok(main.textContent.includes('Hikâye Serüveni'));assert.ok(!main.textContent.includes('Kelime Dedektifi'));
 nav('modules');for(const m of MODULES)assert.ok(main.textContent.includes(m.title));
 startModule('word');assert.ok(main.textContent.includes('HEDEF SÖZCÜK'));assert.ok(main.textContent.includes('Adım 1 / 6'));assert.ok(main.textContent.includes('Sonraki adım'));
 const a=session.list[0],wrong=a.options.findIndex((_,i)=>i!==a.answer);
 const stablePanel=main.children[0].children[2],stableChoices=session.questionUI.choices,stableButton=stableChoices.children[0],stableDock=main.children[1],stableNext=session.questionUI.nextBtn,initialScroll=motion.scroll,initialFrames=motion.frames;
 assert.equal(stableNext.disabled,true);assert.ok(session.questionUI.workspace.className.includes('matching-workspace'));assert.ok(stableDock.className.includes('match-dock'));assert.equal(session.questionUI.retryBtn.hidden,true);assert.equal(stableDock.children[0],session.questionUI.feedbackSlot);assert.ok(!stablePanel.children.includes(session.questionUI.feedbackSlot));

 submitDigital(false,wrong,{response:a.options[wrong]});
 assert.ok(main.textContent.includes('Birlikte inceleyelim!'));assert.ok(main.textContent.includes('Tekrar dene'));
 assert.equal(main.children[0].children[2],stablePanel);assert.equal(main.children[1],stableDock);assert.equal(session.questionUI.choices,stableChoices);assert.equal(stableChoices.children[0],stableButton);assert.equal(stableNext.disabled,false);assert.equal(session.questionUI.retryBtn.hidden,false);
 assert.equal(motion.scroll,initialScroll);assert.equal(motion.frames,initialFrames);
 assert.equal(profile.events.length,1);retry();assert.equal(session.feedback,null);assert.equal(main.children[0].children[2],stablePanel);assert.equal(stableNext.disabled,true);
 submitDigital(true,a.answer,{response:a.options[a.answer]});
 assert.equal(profile.events.length,1);assert.equal(profile.events[0].correct,false);assert.ok(main.textContent.includes('İşte oldu!'));assert.equal(main.children[0].children[2],stablePanel);assert.equal(main.children[1],stableDock);assert.equal(stableNext.disabled,false);assert.equal(motion.scroll,initialScroll);assert.equal(motion.frames,initialFrames);
 next();assert.equal(session.firstRecorded,false);assert.notEqual(main.children[0].children[2],stablePanel);assert.equal(session.questionUI.nextBtn.disabled,true);
 nav('adventure');assert.ok(main.textContent.includes('Son 7 günüm'));assert.ok(!main.textContent.includes('Rozet koleksiyonum'));main.querySelectorAll('button').find(b=>b.textContent==='Rozetlerim').listeners.click();assert.ok(main.textContent.includes('Rozet koleksiyonum'));assert.ok(!main.textContent.includes('Son 7 günüm'));main.querySelectorAll('button').find(b=>b.textContent==='Keşif haritam').listeners.click();assert.ok(main.textContent.includes('Keşif haritam'));assert.ok(main.textContent.includes('keşfettiğin farklı adımlar'));nav('calendar');assert.ok(main.textContent.includes('Çalışma Takvimi'));assert.ok(main.textContent.includes('1 çalışma günü'));
 nav('settings');assert.ok(main.textContent.includes('Tema ön izlemesi'));assert.ok(main.textContent.includes('48 seçenek'));assert.equal(main.querySelectorAll('button').filter(b=>b.className==='avatar').length,0);nav('avatars');assert.equal(main.querySelectorAll('button').filter(b=>b.className==='avatar').length,48);main.querySelectorAll('button').filter(b=>b.className==='avatar')[47].listeners.click();assert.equal(profile.settings.avatar,47);nav('settings');assert.ok(main.textContent.includes('Güncellemeleri kontrol et'));assert.ok(!header.textContent.includes('Güncelle'));updateStatus={ready:true,checking:false,applying:false};render();assert.ok(header.textContent.includes('Güncelle'));startModule('word');assert.ok(!header.textContent.includes('Güncelle'));nav('settings');
 nav('parent');assert.ok(main.textContent.includes('Veli PIN’i oluşturun'));parentUnlocked=true;render();
 assert.ok(main.textContent.includes('Veli paneli'));view='progress';render();assert.ok(main.textContent.includes('Gelişim analizi'));view='manage';render();assert.ok(main.textContent.includes('Bu profili sil'));assert.ok(!main.textContent.includes('Şifreli yedek indir'));nav('parent-backup');assert.ok(main.textContent.includes('Şifreli yedek indir'));assert.equal(backupPasswordField('Yedek parolası').attrs.minlength,'6');assert.equal(backupPasswordField('Yedek parolası').attrs.placeholder,'6 rakam');nav('parent-content');assert.ok(main.textContent.includes('İçerik kütüphanesi'));assert.ok(main.textContent.includes('107'));pendingImport={pkg:pilotData,report:auditContent(pilotData,installedPackages()),inspect:false};render();assert.ok(!main.textContent.includes('İnceledim, paketi yükle'));
 pendingImport=null;nav('home');startModule('word');for(let i=0;i<session.list.length;i++){const a=session.list[i];submitDigital(true,a.answer,{response:a.options[a.answer]});assert.equal(notificationFeed(profile).filter(n=>n.type==='session').length,0);next()}next();assert.equal(profile.completedSessions.length,1);assert.equal(profile.completedSessions[0].completed,6);
 nav('notifications');assert.ok(main.textContent.includes('Bildirimler'));assert.ok(!main.textContent.includes('Adım tamamlandı'));assert.ok(main.textContent.includes('Serüven tamamlandı'));assert.ok(main.textContent.includes('6 adım'));
 const beforeCount=notificationFeed(profile).length;const sessionNotice=notificationFeed(profile).find(n=>n.type==='session');
 const menu=header.children[0].children[1].children[1];menu.open=true;menu.listeners.toggle();assert.equal(notificationFeed(profile).length,beforeCount);
 startModule('word');confirm=()=>false;openNotification(sessionNotice);assert.equal(view,'session');assert.equal(notificationFeed(profile).length,beforeCount);
 confirm=()=>true;openNotification(sessionNotice);assert.equal(view,'session-detail');assert.ok(main.textContent.includes('Kelime Dedektifi'));assert.ok(main.textContent.includes('Serüven ayrıntısı'));assert.ok(main.textContent.includes('6 adımı tamamladın'));assert.equal(notificationFeed(profile).length,beforeCount-1);assert.equal(profile.completedSessions.length,1);
 nav('notifications');assert.ok(!main.textContent.includes('Serüven tamamlandı'));const badgeNotice=notificationFeed(profile).find(n=>n.type==='badge');openNotification(badgeNotice);assert.equal(view,'adventure');assert.ok(main.textContent.includes('Rozet koleksiyonum'));assert.equal(notificationFeed(profile).length,beforeCount-2);assert.ok(!notificationFeed(migrate(state).profiles[0]).some(n=>n.id===sessionNotice.id||n.id===badgeNotice.id));

 // Exercise each module/type combination through the common question layout.
 const combinations=new Map(allActivities().map(a=>[a.module+'/'+a.type,a]));
 assert.equal(new Set([...combinations.values()].map(a=>a.module)).size,10);
 for(const a of combinations.values()){
  startModule(a.module);session.list=[a];session.index=0;prepareItem();render();
  const ui=session.questionUI,top=main.children[0].children[0],panel=main.children[0].children[2],dock=main.children[1];
  assert.ok(ui);if(a.type==='choice'&&a.stimulus){assert.ok(panel.className.includes('split-question'));assert.equal(panel.children[1].className,'question-stimulus');assert.equal(panel.children[2].className,'question-response')}assert.equal(ui.nextBtn.disabled,true);if(['word','morphology','sentence'].includes(a.module)&&a.type==='choice'){assert.ok(ui.workspace.className.includes('compact-choice'));assert.ok(ui.dock.className.includes('compact-dock'))}assert.equal(ui.retryBtn.hidden,true);
  const scroll=motion.scroll,frames=motion.frames;
  if(a.type==='choice'){
   const original=ui.choices.children[0];submitDigital(true,a.answer,{response:a.options[a.answer]});assert.equal(ui.choices.children[0],original);assert.equal(original.disabled,true);
  }else if(a.type==='order'){
   session.order=session.pool.map(o=>o.index);renderSessionOnly();
   const original=ui.body;const check=ui.body.querySelectorAll('button').find(b=>b.textContent==='Kontrol et');
   check.listeners.click();assert.equal(ui.body,original);assert.equal(check.disabled,true);
  }else if(a.type==='write'){
   session.revealed=false;renderSessionOnly();const original=ui.body;
   const input=ui.body.querySelectorAll('input')[0];input.value=a.target;
   ui.body.listeners.submit({preventDefault(){}});assert.equal(ui.body,original);assert.equal(input.disabled,true);
  }else{
   session.observationAuthorized=true;renderSessionOnly();const original=ui.body;
   ui.body.listeners.submit({preventDefault(){}});assert.equal(ui.body,original);assert.ok(ui.body.querySelectorAll('input').every(n=>n.disabled));
  }
  assert.equal(ui.nextBtn.disabled,false);assert.equal(dock.children[0],ui.feedbackSlot);assert.ok(ui.feedbackSlot.textContent.includes(a.type==='observe'?'Gözlem kaydedildi.':session.feedback==='good'?'Doğru!':'Birlikte inceleyelim!'));assert.ok(!panel.children.includes(ui.feedbackSlot));assert.equal(main.children[0].children[0],top);assert.equal(main.children[0].children[2],panel);assert.equal(main.children[1],dock);assert.equal(motion.scroll,scroll);assert.equal(motion.frames,frames);
  next();assert.ok(session.finished);
 }
  state.parentPin=await createParentPin('654321');parentUnlocked=true;view='parent-content';dbAvailable=true;let persisted=null;writeState=async v=>{persisted=structuredClone(v)};
 // Android native chooser hides the app, which must lock the parent without losing the attached input.
 render();beginContentHandoff();let req=contentHandoff;assert.ok(req.input.clicked&&req.input.isConnected);const inputFile=req.input;
 document.hidden=true;document.listeners.visibilitychange();assert.equal(parentUnlocked,false);assert.equal(view,'parent');assert.equal(contentHandoff,req);assert.equal(inputFile.isConnected,true);assert.ok(!main.textContent.includes('İçerik kütüphanesi'));
 const newPkg={schemaVersion:'1.0',packageId:'picker-regression',title:'Dosya seçim testi',grade:2,activities:[{id:'a1',module:'word',type:'choice',difficulty:1,prompt:'Aynısını bul.',stimulus:'kavanoz',options:['kavanoz','karavan','kazanç'],answer:0,feedback:'Bütün harfleri oku.'}]};
 let reads=0;const selectedFile={size:500,text:async()=>{reads++;return JSON.stringify(newPkg)}};inputFile.files=[selectedFile];await inputFile.listeners.change({currentTarget:inputFile});
 assert.equal(contentHandoff.file,selectedFile);assert.equal(reads,0);assert.equal(state.packages.length,0);assert.ok(main.textContent.includes('JSON dosyan seçildi'));
 document.hidden=false;document.listeners.visibilitychange();const login=main.querySelectorAll('form')[0],loginPIN=login.querySelectorAll('input')[0];loginPIN.value='000000';await login.listeners.submit({preventDefault(){},currentTarget:login});assert.equal(reads,0);assert.equal(parentUnlocked,false);
 loginPIN.value='654321';await login.listeners.submit({preventDefault(){},currentTarget:login});assert.equal(reads,1);assert.equal(view,'parent-content');assert.equal(contentHandoff,req);assert.ok(main.textContent.includes('Dosya seçim testi'));assert.ok(main.textContent.includes('İnceledim, paketi yükle'));assert.equal(state.packages.length,0);
 document.hidden=true;document.listeners.visibilitychange();assert.equal(pendingImport,null);assert.equal(contentHandoff,req);document.hidden=false;document.listeners.visibilitychange();const login2=main.querySelectorAll('form')[0];login2.querySelectorAll('input')[0].value='654321';await login2.listeners.submit({preventDefault(){},currentTarget:login2});assert.equal(reads,2);assert.ok(main.textContent.includes('İnceledim, paketi yükle'));
 const install=main.querySelectorAll('button').find(b=>b.textContent==='İnceledim, paketi yükle');confirm=()=>false;await install.listeners.click();assert.equal(state.packages.length,0);confirm=()=>true;await install.listeners.click();assert.equal(state.packages.length,1);assert.equal(contentHandoff,null);assert.ok(persisted.packages.some(p=>p.packageId==='picker-regression'));assert.equal(allActivities().length,108);
 // Explicit cancellation / navigation invalidates the handoff and stale change callbacks.
 beginContentHandoff();req=contentHandoff;req.input.listeners.cancel();assert.equal(contentHandoff,null);
 beginContentHandoff();req=contentHandoff;const stale=req.input;nav('home');stale.files=[selectedFile];await stale.listeners.change({currentTarget:stale});assert.equal(contentHandoff,null);assert.equal(reads,2);
 parentUnlocked=true;view='manage';render();persisted=null;

 let confirms=0;confirm=()=>{confirms++;return false};beginProfileDelete(profile);assert.equal(view,'manage');assert.equal(state.profiles.length,1);
 confirm=()=>true;beginProfileDelete(profile);assert.equal(view,'parent-delete');assert.ok(main.textContent.includes('Profil silme onayı'));
 const flatten=n=>[n,...n.children.filter(x=>x instanceof Node).flatMap(flatten)];const form=flatten(main).find(n=>n.tagName==='form');const input=flatten(form).find(n=>n.attrs.type==='password');const submit=flatten(form).find(n=>n.attrs.type==='submit');
 const event={preventDefault(){},currentTarget:form};
 input.value='000000';await form.listeners.submit(event);assert.equal(state.profiles.length,1);assert.equal(persisted,null);
 input.value='654321';confirm=()=>false;await form.listeners.submit(event);assert.equal(state.profiles.length,1);assert.equal(persisted,null);
 input.value='654321';confirm=()=>true;await form.listeners.submit(event);assert.equal(state.profiles.length,0);assert.equal(persisted.profiles.length,0);assert.equal(view,'profiles');
 // Daily plan: one profile, stable plan, partial exit/reload, all three blocks, parent explanation.
 const daily=newProfile('Günlük');state.profiles.push(daily);state.activeId=daily.id;nav('home');
 assert.ok(main.textContent.includes('Günlük Serüvenim'));nav('daily');assert.equal(view,'daily');assert.equal(daily.dailyPlan.groups.length,3);
 const originalDaily=JSON.stringify(daily.dailyPlan),planned=daily.dailyPlan.groups.flatMap(g=>g.items);
 assert.equal(planned.length,12);assert.ok(main.textContent.includes('0 / 12 adım'));
 const firstGroup=daily.dailyPlan.groups[0].module;startDailyGroup(firstGroup);
 const firstItem=session.list[0];assert.equal(session.dailyDate,daily.dailyPlan.date);assert.equal(firstItem.uid,planned[0]);
 const wrongIndex=firstItem.options.findIndex((_,i)=>i!==firstItem.answer);submitDigital(false,wrongIndex,{response:firstItem.options[wrongIndex]});
 retry();submitDigital(true,firstItem.answer,{response:firstItem.options[firstItem.answer]});assert.equal(daily.events.length,1);
 nav('daily');assert.ok(main.textContent.includes('1 / 12 adım'));await saveQueue;assert.equal(JSON.stringify(persisted.profiles[0].dailyPlan),originalDaily);
 state=migrate(structuredClone(persisted));render();assert.ok(main.textContent.includes('1 / 12 adım'));assert.equal(JSON.stringify(active().dailyPlan),originalDaily);
 startDailyGroup(firstGroup);assert.equal(session.list.length,3);assert.notEqual(session.list[0].uid,firstItem.uid);
 while(!session.finished){const a=session.list[session.index];submitDigital(true,a.answer,{response:a.options[a.answer]});next()}
 assert.ok(main.textContent.includes('Günlük serüvenime dön'));nav('daily');assert.ok(main.textContent.includes('4 / 12 adım'));
 for(const g of active().dailyPlan.groups.slice(1)){startDailyGroup(g.module);while(!session.finished){const a=session.list[session.index];submitDigital(true,a.answer,{response:a.options[a.answer]});next()}nav('daily')}
 assert.ok(main.textContent.includes('Bugünkü serüven tamamlandı!'));assert.ok(main.textContent.includes('12 / 12 adım'));assert.equal(active().events.length,12);
 assert.deepEqual(JSON.stringify(active().events.map(e=>e.activityId)),JSON.stringify(planned));
 parentUnlocked=true;view='progress';render();assert.ok(main.textContent.includes('Uyarlanabilir Öğrenme'));assert.ok(main.textContent.includes('Bugünkü çalışma planı'));assert.ok(main.textContent.includes('12 / 12 adım'));
 // All six workshops: first-entry tutorial, practice controls, progress and persisted profile isolation.
 nav('home');assert.ok(main.textContent.includes('Beceri Atölyeleri'));
 const wsClick=(text)=>{const n=main.querySelectorAll('button').find(b=>b.textContent===text);assert.ok(n,'missing '+text);n.listeners.click()};
 nav('workshops');for(const w of WORKSHOPS)assert.ok(main.textContent.includes(w.name));
 for(const w of WORKSHOPS){
  workshopUI.open(w.id);assert.ok(main.textContent.includes('Öğretici'));
  wsClick('Sonraki →');wsClick('Öğreticiyi atla');assert.ok(main.textContent.includes('Öğreticiyi yeniden izle'));
  wsClick('Önerilen alıştırmaya başla');assert.ok(main.textContent.includes('Bağımsız'));
  const t=WORKSHOP_CONTENT[w.id][0];if(w.id==='dictionary'||w.id==='syllables'){
   for(const word of (w.id==='dictionary'?[...t.items].sort(workshopCompare):t.parts)){
    const n=main.querySelectorAll('button').find(b=>b.className==='ws-choice'&&b.textContent===word&&b.attrs.disabled===undefined);assert.ok(n,word);n.listeners.click();
   }
  }else{
   wsClick(t.answer??t.target);if(w.id==='evidence')wsClick(t.sentences[t.evidence]);
  }
  wsClick('Kontrol et');assert.ok(main.textContent.includes('Doğru!'));assert.equal(workshopStats(active(),w.id).accuracy,100);
  wsClick('Sonraki adım');nav('workshops');
 }
 await saveQueue;assert.equal(persisted.profiles[0].workshopProgress.attempts.length,6);
 nav('adventure');wsClick('Keşif haritam');assert.ok(main.textContent.includes('Atölyelerde ilerlemem'));
 parentUnlocked=true;view='progress';render();assert.ok(main.textContent.includes('Beceri atölyeleri analizi'));
 const second=newProfile('İkinci');state.profiles.push(second);state.activeId=second.id;nav('daily');assert.ok(main.textContent.includes('0 / 12 adım'));

 })()

 `,context);
});
