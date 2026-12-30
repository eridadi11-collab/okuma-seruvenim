import {weeklyPanel} from '../ui/weekly.js';
import {makeNotebookUI} from '../ui/notebook.js';
import {makeReadingUI} from '../ui/reading.js';
import {activityKey,noteAnswer,ensureNotebook} from '../engines/corrections.js';
import {createWorkshopUI} from '../ui/workshops.js';
import {adaptiveProfiles,planForToday,dailyPlanProgress,DAILY_REASONS} from '../engines/adaptive.js';
import {reviseKnownPackage,reviseKnownState,activityForRecordedAnswer} from '../engines/content-revision.js';
import {notificationFeed,dismissNotification} from '../engines/notifications.js';
import {encryptBackup,decryptBackup,validBackupPassword,validateEncryptedEnvelope,ENCRYPTED_BACKUP_FORMAT,MAX_BACKUP_FILE,MIN_BACKUP_PASSWORD} from '../engines/secure-backup.js';
import {createUpdateCoordinator} from '../engines/update.js';
import {dateKey,monthCalendar,recentCalendar,dailyActivity} from '../engines/calendar.js';
import {auditContent,packageReviewLabel} from '../engines/quality.js';
import {loadCatalog} from '../engines/catalog.js';
import {firstResponse,wordDifferences} from '../engines/feedback.js';
import {APP_VERSION,MODULES,THEMES,PALETTES,AVATARS,AVATAR_NAMES,DEFAULT_SETTINGS} from '../engines/registry.js';
import {normalizeAnswer} from '../engines/language.js';
import {validatePackage} from '../engines/validator.js';
import {stats,selectActivities,coverage,estimateLevel,observationSummary} from '../engines/progress.js';
import {isValidPin,createParentPin,verifyParentPin,exportProfileState} from '../engines/parent.js';
import {ACHIEVEMENTS,adventureSummary,evaluateAchievements,newlyEarned} from '../engines/achievements.js';
import {validateBackup} from '../engines/backup.js';
import {freshState,readState,writeState,newProfile,migrate} from '../storage/db.js';
const $=s=>document.querySelector(s),main=$('#main'),header=$('#header'),footer=$('#footer');
const h=(tag,attrs={},...children)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(v===null||v===undefined||v===false)continue;if(k.startsWith('on')&&typeof v==='function')n.addEventListener(k.slice(2).toLowerCase(),v);else if(k==='class')n.className=v;else if(k==='checked')n.checked=v;else if(k==='value')n.value=v;else n.setAttribute(k,v===true?'':String(v))}for(const c of children.flat(Infinity))if(c!==null&&c!==undefined)n.append(c instanceof Node?c:document.createTextNode(String(c)));return n};
const div=(cls,...c)=>h('div',{class:cls},...c), button=(label,fn,cls='',attrs={})=>h('button',{class:cls,type:'button',onclick:fn,...attrs},label), p=(text,cls='')=>h('p',{class:cls},text), title=(s)=>h('h2',{},s), badge=s=>h('span',{class:'badge'},s);
const iconPaths={
 home:['M3 11 12 3l9 8','M5 10v10h5v-6h4v6h5V10'],
 modules:['M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'],
 adventure:['M12 3l2.6 5.5 6.1.8-4.4 4.3 1.1 6.1L12 17l-5.4 2.7 1-6.1-4.3-4.3 6.1-.8z'],
 parent:['M6 11h12v10H6z','M8 11V7a4 4 0 0 1 8 0v4','M12 15v3'],
 settings:['M12 2v4 M12 18v4 M2 12h4 M18 12h4 M5 5l3 3 M16 16l3 3 M19 5l-3 3 M8 16l-3 3','M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0z'],
 word:['M15.5 15.5 21 21','M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0z','M7 12l3-6 3 6 M8 10h4'],
 syllable:['M3 5h7v6H3z M14 5h7v6h-7z M3 15h7v4H3z M14 15h7v4h-7z','M10 8h4 M10 17h4'],
 nonword:['M9 15 5 19l1-6 4-4 5-5 6-1-1 6-5 5-4 4-6 1','M15 8h.01 M4 20l-2 2'],
 morphology:['M3 15h8v6H3z M13 15h8v6h-8z M8 5h8v6H8z','M12 11v4'],
 sentence:['M4 5h16 M4 10h12 M4 15h16 M4 20h8','M19 19l2 2 3-4'],
 meaning:['M9 19h6 M10 22h4','M8 16c0-2-3-3-3-7a7 7 0 0 1 14 0c0 4-3 5-3 7z','M9 10l2 2 4-4'],
 story:['M12 6C9 3 5 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2z M12 6v15','M5 8h4 M15 8h4 M5 12h4 M15 12h4'],
 writing:['M4 15 16 3l5 5L9 20l-6 1z M13 6l5 5'],
 fluency:['M2 5h20v13h-8l-4 4v-4H2z','M5 12h2l2-4 3 8 2-4h5'],
 tymm:['M12 3l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'],
 arrow:['M4 12h15 M13 6l6 6-6 6'],
 bell:['M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9','M10 21h4'],
 refresh:['M20 7v6h-6','M4 17v-6h6','M5 8a8 8 0 0 1 14-1l1 6','M19 16a8 8 0 0 1-14 1l-1-6'],
 check:['M4 12l5 5L20 6'],
 award:['M8 15 5 22l7-3 7 3-3-7','M19 9a7 7 0 1 1-14 0 7 7 0 0 1 14 0z','M9 9l2 2 4-4'],
 calendar:['M4 5h16v16H4z M4 10h16 M8 2v6 M16 2v6','M8 14h2 M14 14h2 M8 18h2'],
 guide:['M3 6h18 M3 12h18 M3 18h18','M2 10v4 M22 10v4']
};
function uiIcon(key){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false',class:'ui-icon'}))svg.setAttribute(k,v);for(const d of iconPaths[key]||iconPaths.adventure){const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',d);svg.append(path)}return svg}
const GROUPS=[
 {id:'words',title:'Sözcük Dünyası',description:'Her harfi dikkatle oku.',icon:'word',items:['word','nonword','morphology','writing']},
 {id:'syllables',title:'Hece Atölyesi',description:'Heceleri birleştir.',icon:'syllable',items:['syllable']},
 {id:'sentences',title:'Cümle Dünyası',description:'Cümleyi doğru ve anlamıyla oku.',icon:'sentence',items:['sentence','fluency']},
 {id:'meaning',title:'Anlam Dünyası',description:'Metinleri anla, keşfet.',icon:'story',items:['meaning','story']},
 {id:'support',title:'Türkçe Dünyası',description:'Temalarla okuma çalışmaları.',icon:'tymm',items:['tymm']}
];
const groupOf=id=>GROUPS.find(g=>g.items.includes(id));
let adventureTab='overview',selectedGroup=null;let calendarDate=new Date(),calendarSelected=dateKey(calendarDate),updates=null,updateStatus={ready:false,checking:false,applying:false},updateBusy=false;
let notificationSessionId=null,deleteTarget=null,profileDeleteBusy=false,notificationLimit=50,parentEpoch=0,backupRestoreBusy=false,parentUnlocked=false,parentTimer=null,pinFailures=0,pinBlockedUntil=0;
const parentViews=new Set(['parent','weekly','progress','manage','parent-pin','restore','parent-delete','parent-content','parent-backup']);
let state=freshState(),starter,builtinPackages=[],pendingImport=null,contentHandoff=null,view='home',session=null,dbAvailable=true,noticeTimer,saveQueue=Promise.resolve();
const active=()=>state.profiles.find(p=>p.id===state.activeId);
const notebookUI=makeNotebookUI({h,div,button,p,title,badge,uiIcon,main,active,nav,allActivities:()=>allActivities(),
 retryActivity:a=>nav('session',()=>{
  session={module:a.module,list:[a],index:0,answers:[],earnedBadges:[],finished:false,dailyDate:null,newCount:0,review:true};
  prepareItem()
 }),retryWorkshop:(id,t)=>workshopUI.review(id,t),retryLab:(t,stage)=>readingUI.review(t,stage)});
const readingUI=makeReadingUI({h,div,button,p,title,badge,uiIcon,main,active,nav,save,notify,pinForm,hasPin:()=>!!state.parentPin,
 isOpen:()=>view==='reading',refreshUpdate:()=>updateStatusChanged(updateStatus),backBook:fixed=>notebookUI.open(fixed)});
const workshopUI=createWorkshopUI({labEntry:()=>readingUI.entry(),labSummary:(pr,adult)=>readingUI.summary(pr,adult),backBook:fixed=>notebookUI.open(fixed),h,div,button,p,title,badge,uiIcon,main,active,nav,save,isOpen:()=>view==='workshop',refreshUpdate:()=>updateStatusChanged(updateStatus)});
const builtins=()=>builtinPackages.length?builtinPackages:[starter].filter(Boolean);
const installedPackages=()=>[...builtins(),...state.packages.filter(p=>!builtins().some(b=>b.packageId===p.packageId))];
const allActivities=()=>installedPackages().flatMap(pkg=>pkg.activities.map(a=>({...a,uid:pkg.packageId+'/'+a.id,packageTitle:pkg.title,contentRevision:pkg.contentRevision??1})));
function notify(s){clearTimeout(noticeTimer);$('#notice').textContent=s;noticeTimer=setTimeout(()=>$('#notice').textContent='',5000)}
function save(){if(!dbAvailable)return Promise.resolve();const snapshot=structuredClone(state);saveQueue=saveQueue.catch(()=>{}).then(()=>writeState(snapshot)).catch(()=>{dbAvailable=false;notify('Kayıt yapılamadı. Verilerinizi yedekleyin.');});return saveQueue}
function applySettings(){const s=active()?.settings||DEFAULT_SETTINGS;const dark=s.mode==='dark'||(s.mode==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.mode=dark?'dark':'light';document.documentElement.dataset.theme=s.palette;const style=document.documentElement.style;style.setProperty('--read-size',({normal:'23px',large:'29px',xlarge:'36px'})[s.font]);style.setProperty('--read-line',({normal:1.6,wide:1.9,wider:2.2})[s.line]);style.setProperty('--read-spacing',s.spacing==='wide'?'.055em':'0');style.setProperty('--paper',s.paper==='auto'?'var(--panel)':s.paper==='cream'?(dark?'#3a3328':'#fff6df'):(dark?'#303b3b':'#eef1f2'));document.body.classList.toggle('reduce-motion',s.reduceMotion);document.body.classList.toggle('focus',view==='session'&&s.focus);document.body.classList.toggle('in-session',view==='session');document.querySelector('meta[name=theme-color]').content=dark?'#14201d':'#106b5d'}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applySettings);
function lockParent(preserveHandoff=false){deleteTarget=null;parentEpoch++;pendingImport=null;parentUnlocked=false;clearTimeout(parentTimer);if(!preserveHandoff)cancelContentHandoff()}
function keepParentAlive(){clearTimeout(parentTimer);if(parentUnlocked)parentTimer=setTimeout(()=>{lockParent(true);if(parentViews.has(view)){view='parent';render();notify('Veli modu otomatik kilitlendi.')}},5*60*1000)}
document.addEventListener('pointerdown',keepParentAlive);document.addEventListener('keydown',keepParentAlive);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&parentUnlocked){lockParent(true);if(parentViews.has(view)){view='parent';render()}}else if(!document.hidden&&parentUnlocked&&contentHandoff?.file)resumeContentHandoff()});
function nav(to,prepare){if(profileDeleteBusy){notify('Profil silme işlemi sürüyor.');return}if(to==='notifications')notificationLimit=50;if(backupRestoreBusy){notify('Yedek geri yükleniyor.');return}if(updateBusy||updateStatus.applying){notify('Güncelleme tamamlanıyor.');return}if(to==='calendar'){calendarDate=new Date();calendarSelected=dateKey(calendarDate)}if(view==='session'&&session&&!session.finished&&to!=='session'&&!(to==='notebook'&&session.review&&session.feedback)&&!confirm('Bu serüvenden çıkmak istiyor musun? Tamamlanan cevaplar saklanır.'))return;if(view==='workshop'&&to!=='workshop'&&workshopUI.busy()&&!(to==='notebook'&&workshopUI.answeredReview())&&!confirm('Atölyeden çıkmak istiyor musun? Tamamlanan cevaplar saklanır.'))return;
 if(view==='reading'&&readingUI.busy()&&!(to==='notebook'&&readingUI.answeredReview())&&!confirm('Çalışmadan çıkmak istiyor musun? Tamamladığın yanıtlar saklanır.'))return;
 readingUI.reset();workshopUI.reset();session=null;selectedGroup=null;pendingImport=null;cancelContentHandoff();if(!parentViews.has(to))lockParent();view=to;if(to==='adventure')adventureTab='overview';prepare?.();render();window.scrollTo(0,0);return true}
function updateButton(){return updateStatus.ready&&!(view==='session'&&session&&!session.finished)&&!((view==='workshop'&&workshopUI.busy())||(view==='reading'&&readingUI.busy()))?button([uiIcon('refresh'),updateStatus.applying?'Güncelleniyor…':'Güncelle'],applyUpdate,'update-btn',{'aria-label':'Yeni sürümü güncelle',disabled:updateBusy||updateStatus.applying}):null}
function setUpdateInteractionLock(on){main.inert=on;footer.inert=on}
function updateStatusChanged(status){setUpdateInteractionLock(profileDeleteBusy||backupRestoreBusy||updateBusy||status.applying);const newlyReady=status.ready&&!updateStatus.ready;updateStatus=status;const slot=$('#update-slot');if(slot){slot.replaceChildren();const b=updateButton();if(b)slot.append(b)}if(view!=='session'&&!readingUI.busy()&&!workshopUI.busy()&&newlyReady&&!status.applying)notify('Yeni uygulama sürümü hazır.')}
async function applyUpdate(){if(profileDeleteBusy||backupRestoreBusy){notify('Yedek geri yükleniyor.');return}if(!updates||!updateStatus.ready||updateBusy||updateStatus.applying)return;if((view==='session'&&session&&!session.finished)||((view==='workshop'&&workshopUI.busy())||(view==='reading'&&readingUI.busy()))){notify('Önce çalışmanı tamamla.');return}if(!dbAvailable){notify('Kayıt kullanılamıyor. Önce verilerini yedekle.');return}updateBusy=true;setUpdateInteractionLock(true);try{await saveQueue;if(!dbAvailable){notify('Kayıt tamamlanamadı. Önce yedek al.');return}if(!updates.apply())notify('Güncelleme başlatılamadı. Tekrar kontrol et.')}finally{updateBusy=false;setUpdateInteractionLock(updateStatus.applying)}}
async function checkForUpdate(){if(!updates){notify('Güncelleme kontrolü yalnızca kurulu web uygulamasında kullanılabilir.');return}try{const r=await updates.check();notify(r.ready?'Yeni sürüm hazır.':'Kontrol tamamlandı. Yeni sürüm varsa hazır olduğunda buton görünecek.')}catch{notify('Şu anda güncelleme kontrol edilemedi. Mevcut sürüm kullanılabilir.')}}
async function setupUpdates(){if(!('serviceWorker'in navigator)||location.protocol==='file:')return;try{updates=createUpdateCoordinator(navigator.serviceWorker,{onChange:updateStatusChanged,reload:()=>location.reload()});await updates.start();updates.check().catch(()=>{});const check=()=>{if(!document.hidden)updates?.check().catch(()=>{})};window.addEventListener('online',check);document.addEventListener('visibilitychange',check);setInterval(check,5*60*1000)}catch{updates=null;notify('Çevrim dışı kurulum tamamlanamadı.')}}
function render(){applySettings();const pr=active();header.replaceChildren(div('wrap',div('brand',h('img',{src:'./assets/icon.svg',alt:''}),div('brand-copy',div('brand-line',h('span',{},'OKUMA SERÜVENİM'),h('span',{class:'version-chip','aria-label':'Uygulama sürümü '+APP_VERSION},'v'+APP_VERSION)),h('div',{class:'mini'},'Her sözcük, yeni bir keşif.'))),div('header-actions',h('span',{id:'update-slot'},updateButton()),pr?profileMenu(pr):null)));footer.replaceChildren(pr?div('nav',div('wrap',...[['home','Ana sayfa'],['modules','Çalışmalar'],['adventure','Serüvenim'],['parent','Veli'],['settings','Ayarlar']].map(([v,t])=>button([div('nav-icon',uiIcon(v)),t],()=>nav(v),'',{'aria-current':view===v||(v==='modules'&&['workshops','workshop','reading'].includes(view))||(v==='settings'&&view==='avatars')||(v==='adventure'&&['calendar','notebook'].includes(view))||(v==='home'&&view==='daily')||(v==='parent'&&parentViews.has(view))?'page':null})))):null);main.replaceChildren();if(!dbAvailable&&!(view==='session'&&session&&!session.finished))main.append(div('notice','Yerel kayıt kullanılamıyor. Çalışmalar yalnızca bu oturumda saklanabilir; yedek alın.'));if(parentViews.has(view)){if(!parentUnlocked)parentGate();else if(view==='weekly'&&pr)showWeekly(pr);else if(view==='progress'&&pr)progress();else if(view==='manage'&&pr)manage();else if(view==='parent-content'&&pr)parentContent();else if(view==='parent-backup')parentBackup();else if(view==='parent-pin')parentPinChange();else if(view==='parent-delete'&&pr)profileDeleteScreen();else if(view==='restore')renderRestore();else parentDashboard();}else if(!pr||view==='profiles')profiles();else if(view==='home')home();else if(view==='daily')dailyView();else if(view==='modules')modules();else if(view==='notebook')notebookUI.draw();else if(view==='reading')readingUI.draw();else if(view==='workshops')workshopUI.library();else if(view==='workshop')workshopUI.draw();else if(view==='adventure')adventure();else if(view==='calendar')calendarView();else if(view==='notifications')notificationsView();else if(view==='session-detail')notificationSessionView();else if(view==='progress')progress();else if(view==='settings')settings();else if(view==='avatars')avatarPicker();else if(view==='manage')manage();else if(view==='session')renderSession();else home();}
function openNotification(n){
 const pr=active();if(!pr||!notificationFeed(pr).some(item=>item.id===n.id))return;
 const consume=()=>{dismissNotification(pr,n.id);save()};
 if(n.target==='session-detail'){
  if(!pr.completedSessions?.some(x=>x.id===n.sessionId))return;
  nav('session-detail',()=>{notificationSessionId=n.sessionId;consume()});
 }else if(nav('adventure',()=>{adventureTab='badges';consume()})&&n.badgeId){
  requestAnimationFrame(()=>document.getElementById('achievement-'+n.badgeId)?.scrollIntoView({block:'center'}));
 }
}
function notificationRow(n){return button([div('event-icon',uiIcon(n.type==='badge'?'award':n.module||'check')),div('event-copy',h('strong',{},n.title),h('small',{},n.description),h('span',{class:'event-date'},new Date(n.at).toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short'}))),uiIcon('arrow')],()=>openNotification(n),'notification-row')}
function updateNotificationCounter(counter,summary,count){
 counter.hidden=count===0;counter.setAttribute('aria-hidden','true');
 const number=counter.querySelector('.notification-number');if(number)number.textContent=count>99?'99+':String(count);
 summary.setAttribute('aria-label','Profil menüsü'+(count?', '+count+' bildirim':''));
}
function fillNotificationList(list,feed){list.replaceChildren(...(feed.length?feed.slice(0,12).map(notificationRow):[p('Şu anda yeni bildirim yok.','muted small')]))}
function refreshNotificationCounter(){
 const pr=active(),summary=$('.profile-menu summary'),counter=$('.notification-counter'),list=$('.profile-menu[open] .notification-list');
 if(!pr)return;const feed=notificationFeed(pr);if(counter&&summary)updateNotificationCounter(counter,summary,feed.length);if(list)fillNotificationList(list,feed);
}
function profileMenu(pr){
 const feed=notificationFeed(pr),count=feed.length;
 const counter=h('span',{class:'notification-counter',hidden:count===0,'aria-hidden':'true'},uiIcon('bell'),h('span',{class:'notification-number'},count>99?'99+':String(count)));
 const summary=h('summary',{class:'profile-btn','aria-label':'Profil menüsü'+(count?', '+count+' bildirim':'')},h('span',{class:'profile-avatar'},AVATARS[pr.settings.avatar]),h('span',{class:'profile-name'},pr.name),h('span',{class:'profile-chevron','aria-hidden':'true'},'⌄'),counter);
 const list=div('notification-list');
 const profile=h('details',{class:'profile-menu',ontoggle:()=>{if(profile.open){const items=notificationFeed(pr);fillNotificationList(list,items);updateNotificationCounter(counter,summary,items.length)}}},
 summary,div('profile-dropdown stack',div('row between',h('strong',{},pr.name),badge('Profil')),div('profile-menu-links',button('Profil değiştir',()=>nav('profiles'),'ghost'),button('Ayarlar',()=>nav('settings'),'ghost'),button('Serüvenim',()=>nav('adventure'),'ghost')),h('h3',{},'Bildirimler'),list,button('Tüm bildirimler',()=>nav('notifications'),'soft-button')));
 return profile;
}
document.addEventListener('pointerdown',e=>{const menu=$('.profile-menu[open]');if(menu&&!menu.contains(e.target))menu.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const menu=$('.profile-menu[open]');if(menu){menu.open=false;menu.querySelector('summary')?.focus()}}});
function notificationsView(){const pr=active(),all=notificationFeed(pr);main.append(div('row between',h('h1',{},'Bildirimler'),badge(all.length+' bildirim'),button('← Ana sayfa',()=>nav('home'),'ghost')),p('En yeni bildirimler üstte. Açtığın bildirim listeden kalkar; ilerlemen korunur.','muted'),div('panel stack',...(all.length?all.slice(0,notificationLimit).map(notificationRow):[p('Şu anda yeni bildirim yok.','muted')]),all.length>notificationLimit?button('Daha fazla göster',()=>{notificationLimit+=50;render()},'ghost'):null))}
function notificationSessionView(){
 const pr=active(),s=pr.completedSessions?.find(x=>x.id===notificationSessionId),m=MODULES.find(x=>x.id===s?.module);
 if(!s||!m){main.append(p('Serüven kaydı bulunamadı.'),button('Serüvenim',()=>nav('adventure'),'primary'));return}
 main.append(div('row between',button('← Bildirimler',()=>nav('notifications'),'ghost'),badge('Tamamlanan serüven')),div('hero adventure-hero',div('stack',div('eyebrow','SERÜVEN TAMAMLANDI'),h('h1',{},m.title),p('Bu serüvende '+s.completed+' adımı tamamladın.')),div('art',uiIcon(m.id))),div('section panel stack',title('Serüven ayrıntısı'),div('row between',h('span',{},'Tamamlanma zamanı'),h('strong',{},new Date(s.at).toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short'}))),div('row between',h('span',{},'Kaydedilen adım'),h('strong',{},String(s.completed))),button('Bu çalışmada yeni bir serüvene başla',()=>startModule(m.id),'primary'),button('Çalışma Takvimi',()=>nav('calendar',()=>{calendarDate=new Date(s.at);calendarSelected=dateKey(calendarDate)}),'ghost'),button('Serüvenim',()=>nav('adventure'),'ghost')));
}
function profiles(){main.append(h('h1',{},'Kim okumak istiyor?'),p('Her okuma kâşifinin kendi serüveni var.','muted'));const cards=state.profiles.map(pr=>button([div('symbol',AVATARS[pr.settings.avatar]),h('strong',{},pr.name),h('small',{},'2. sınıf')],()=>{state.activeId=pr.id;save();view='home';render();window.scrollTo(0,0)},'module'));if(cards.length)main.append(div('grid',...cards));const input=h('input',{placeholder:'Ad veya takma ad',maxlength:40,required:true,autocomplete:'off','aria-label':'Profil adı'});const form=h('form',{class:'panel stack section',onsubmit:e=>{e.preventDefault();if(!input.value.trim()){notify('Bir ad yazalım.');return}const pr=newProfile(input.value);state.profiles.push(pr);state.activeId=pr.id;save();view='home';render()}},title('Yeni profil'),p('Gerçek ad kullanmak zorunda değilsin.','muted'),input,h('button',{class:'primary',type:'submit'},'Profili oluştur'));main.append(form,button('Veli modu / yedekleme',()=>nav('parent'),'ghost'))}
function openGroup(id){nav('modules');selectedGroup=id;render();window.scrollTo(0,0)}
function categoryCard(g){return button([div('symbol',uiIcon(g.icon)),div('category-copy',h('strong',{},g.title),h('small',{},g.description)),uiIcon('arrow')],()=>openGroup(g.id),'category-card color-'+g.id)}
function currentDaily(pr=active(),persist=false){
 const plan=planForToday(pr,allActivities());if(persist&&pr.dailyPlan!==plan){pr.dailyPlan=plan;save()}return plan;
}
function dailyProgressBar(info){
 return h('div',{class:'progress',role:'progressbar','aria-label':'Günlük serüven ilerlemesi','aria-valuemin':0,'aria-valuemax':info.total||1,'aria-valuenow':info.completed},h('div',{style:'width:'+(info.total?100*info.completed/info.total:0)+'%'}));
}
function dailyView(){
 const pr=active(),plan=currentDaily(pr,true),info=dailyPlanProgress(plan,pr.events),nextGroup=info.groups.find(g=>g.remaining.length);
 main.append(div('row between',h('h1',{},'Günlük Serüvenim'),button('← Ana sayfa',()=>nav('home'),'ghost')),
 div('panel stack daily-overview',div('row between',div('row',div('symbol',uiIcon('calendar')),div('',h('strong',{},info.finished?'Bugünkü serüven tamamlandı!':'Bugün keşfe çıkalım'),p('Önce doğru oku, sonra anlamını düşün.','small muted'))),badge(info.completed+' / '+info.total+' adım')),dailyProgressBar(info),p(info.finished?'Bugünlük hedefini tamamladın. İstersen başka bir çalışma seçebilirsin.':'Acele etme. İstersen ara verip kaldığın yerden devam edebilirsin.','small muted')),
 div('section daily-groups',...info.groups.map((g,i)=>{const m=MODULES.find(m=>m.id===g.module),done=!g.remaining.length;return div('panel daily-group',div('symbol',uiIcon(m.id)),div('daily-group-copy',h('strong',{},(i+1)+'. '+m.title),p(done?'Tamamlandı':m.desc,'small muted'),badge(g.completed+' / '+g.items.length+' adım')),done?div('daily-done',uiIcon('check')):button(g.completed?'Devam et':'Başla',()=>startDailyGroup(g.module),'soft-button',{'aria-label':m.title+(g.completed?' devam et':' başla')}))})),
 nextGroup?button(info.completed?'Kaldığım yerden devam et':'İlk çalışmaya başla',()=>startDailyGroup(nextGroup.module),'primary daily-cta'):button('Diğer çalışmaları keşfet',()=>nav('modules'),'primary daily-cta'),
 p('Günün planı uygulamadaki cevaplarına göre hazırlanır. Sesli okuma ölçümü yapılmaz.','muted small'));
}
function startDailyGroup(id){
 if(updateBusy||updateStatus.applying){notify('Güncelleme tamamlanıyor.');return}
 const pr=active(),plan=currentDaily(pr,true),group=dailyPlanProgress(plan,pr.events).groups.find(g=>g.module===id);
 if(!group?.remaining.length){nav('daily');return}
 const pool=new Map(allActivities().map(a=>[a.uid,a])),list=group.remaining.map(uid=>pool.get(uid)).filter(a=>a&&a.module===id&&a.type!=='observe');
 if(!list.length){nav('daily');return}beginSession(id,list,plan.date);
}
function home(){
 const pr=active(),s=adventureSummary(pr.events),plan=currentDaily(pr),info=dailyPlanProgress(plan,pr.events),earned=evaluateAchievements(pr.events).filter(b=>b.earned).length;
 main.append(div('hero home-hero',div('hero-copy',div('eyebrow','OKUMA KÂŞİFİ · 2. SINIF'),h('h1',{},'Merhaba, '+pr.name+'!'),p('Her sözcüğü dikkatle oku, anlamını keşfet.'),div('today-module',uiIcon('calendar'),h('span',{},'Günlük Serüvenim · '+info.completed+' / '+info.total+' adım')),dailyProgressBar(info),button([info.finished?'Günlük serüvenimi gör':info.completed?'Günlük serüvenime devam et':'Günün serüvenine başla',uiIcon('arrow')],()=>nav('daily'),'hero-cta',{'aria-label':'Günlük Serüvenim'})),div('art hero-art',uiIcon('story'))),
 workshopUI.entry(),
 div('section row between',title('Keşif alanlarım'),button('Tüm çalışmalar',()=>nav('modules'),'ghost')),div('category-grid',...GROUPS.slice(0,4).map(categoryCard)),div('support-strip',categoryCard(GROUPS[4])),
 div('section panel adventure-link row between',div('row',div('symbol',uiIcon('award')),div('',h('h3',{},'Serüvenim'),p(earned+' rozet · '+s.uniqueCompleted+' farklı adım','muted'))),button(['Gelişimimi gör',uiIcon('arrow')],()=>nav('adventure'),'soft-button')),
 div('section panel adventure-link row between',div('row',div('symbol',uiIcon('calendar')),div('',h('h3',{},'Çalışma Takvimi'),p('Çalıştığın günleri gör.','muted'))),button(['Takvimimi aç',uiIcon('arrow')],()=>nav('calendar'),'soft-button')),
 div('gentle-tip',uiIcon('meaning'),p('Önce doğru oku, sonra ne anladığını düşün. Acele etmene gerek yok.')));
}
function moduleGrid(mods){const list=allActivities(),events=active().events;return div('grid module-grid',...mods.map(m=>{const c=coverage(list,events,m.id);return button([div('symbol',uiIcon(m.id)),h('strong',{},m.title),h('small',{},m.desc),div('row',badge(c.total+' adım'),badge(c.unseen?c.unseen+' yeni':'Pekiştirme'))],()=>startModule(m.id),'module color-'+groupOf(m.id)?.id)}))}
function awardIcon(b){return uiIcon(b.module||({'first':'adventure','ten':'award','twentyfive':'adventure','three-days':'calendar','seven-days':'story'})[b.id]||'award')}

function badgeMedal(b){return div('award-mini',h('div',{class:'medal medal-'+b.color,'aria-hidden':'true'},awardIcon(b)),h('strong',{},b.name))}
function studentJourney(s){return div('journey-graph',div('row between',h('strong',{},'Keşfettiğin adımlar'),badge(s.uniqueCompleted+' tamamlandı')),div('journey-bar',h('div',{style:'width:'+(s.uniqueCompleted?Math.round(s.uniqueCorrect/s.uniqueCompleted*100):0)+'%'})),div('row between',h('span',{class:'small'},'Doğru cevaplanan farklı adım: '+s.uniqueCorrect),h('span',{class:'small muted'},'Diğerleri: '+(s.uniqueCompleted-s.uniqueCorrect))))}
function adventure(){
 const pr=active(),s=adventureSummary(pr.events),all=evaluateAchievements(pr.events),earned=all.filter(b=>b.earned),remaining=all.length-earned.length;
 const metric=(v,t)=>div('panel stat-chip',h('div',{class:'stat'},String(v)),p(t,'muted'));
 main.append(h('h1',{},'Serüvenim'),h('nav',{class:'section-tabs','aria-label':'Serüvenim bölümleri'},...[['overview','Genel bakış'],['badges','Rozetlerim'],['map','Keşif haritam']].map(([id,label])=>button(label,()=>{adventureTab=id;render();window.scrollTo(0,0)},'section-tab',{'aria-pressed':adventureTab===id?'true':'false'}))));
 if(adventureTab==='badges'){main.append(div('section panel stack',div('row between',title('Rozet koleksiyonum'),badge(remaining?remaining+' keşfedilecek':'Tüm rozetler kazanıldı!')),p('Rozetler hızla değil, deneme, doğru cevap ve farklı günlerde çalışma ile kazanılır.','muted small'),div('progress',h('div',{style:'width:'+earned.length/all.length*100+'%'})),div('badge-grid',...all.map(b=>h('article',{id:'achievement-'+b.id,class:'achievement-card '+(b.earned?'earned':'locked')},h('div',{class:'medal '+(b.earned?'medal-'+b.color:'medal-locked'),'aria-hidden':'true'},b.earned?awardIcon(b):uiIcon('parent')),h('strong',{},b.name),h('span',{class:'badge-state'},b.earned?'Kazanıldı':'Henüz kazanılmadı'),p(b.description,'small muted'),div('progress',h('div',{style:'width:'+b.count/b.goal*100+'%'})),h('span',{class:'small muted'},b.count+' / '+b.goal))))));return}
 if(adventureTab==='map'){main.append(journeyMap(pr),workshopUI.summary(pr));return}
 main.append(div('hero adventure-hero',div('',h('div',{class:'eyebrow'},'BENİM SERÜVENİM'),h('h1',{},'Harika ilerliyorsun, '+pr.name+'!'),p('Her deneme yeni bir keşif. Kendi hızında ilerle.')),div('art',uiIcon('award'))),notebookUI.entry(pr),div('section grid two',metric(s.uniqueCompleted,'Farklı adım'),metric(s.accuracy===null?'—':'%'+s.accuracy,'İlk cevap doğruluğu'),metric(s.days,'Çalışılan gün'),metric(earned.length+' / '+all.length,'Kazanılan rozet')),div('section panel stack',title('Öğrenme yolculuğum'),p('Bunlar uygulamadaki adımların sonuçlarıdır. Sesli okuma ölçümü değildir.','muted small'),studentJourney(s),div('row between',h('span',{},'Toplam adım denemesi'),h('strong',{},s.attempts)),div('row between',h('span',{},'Doğru cevaplanan farklı adım'),h('strong',{},s.uniqueCorrect)),button('Yeni bir çalışma seç',()=>nav('modules'),'primary')),journeyExtras(pr,all));
}
function journeyExtras(pr,all){
 const last=recentCalendar(pr.events),weekActive=last.filter(d=>d.activity).length,next=[...all.filter(b=>!b.earned)].sort((a,b)=>b.count/b.goal-a.count/a.goal)[0];
 return div('section overview-extras',div('panel stack',div('row between',title('Son 7 günüm'),badge(weekActive+' çalışma günü')),div('week-grid',...last.map(d=>div('week-day '+(d.activity?'worked':''),h('span',{},d.date.toLocaleDateString('tr-TR',{weekday:'short'})),h('strong',{},d.date.getDate()),h('span',{'aria-label':d.activity?'Çalışıldı':'Çalışma kaydı yok'},d.activity?'✓':'·')))),p('Her çalışma günü bir keşif. Ara vermek de normaldir.','small muted'),button('Çalışma Takvimi',()=>nav('calendar'),'soft-button')),workshopUI.entry(),div('panel stack',title('Bir sonraki keşfim'),next?div('row between',div('row',div('symbol',awardIcon(next)),div('',h('strong',{},next.name),p(next.description,'small muted'))),badge(next.count+' / '+next.goal)):p('Tüm rozetlerini kazandın!')));
}
function journeyMap(pr){
 const pool=allActivities();
 return div('panel stack',title('Keşif haritam'),p('Her alan için keşfettiğin farklı adımlar.','small muted'),...MODULES.map(m=>{const c=coverage(pool,pr.events,m.id);return div('journey-map-item',div('row between',div('row',uiIcon(m.id),h('strong',{},m.title)),badge(c.completed+' / '+c.total)),div('progress',h('div',{style:'width:'+(c.total?100*c.completed/c.total:0)+'%'})),button('Çalış',()=>startModule(m.id),'ghost'))}));
}
function calendarView(){
 const pr=active(),y=calendarDate.getFullYear(),m=calendarDate.getMonth(),c=monthCalendar(pr.events,y,m),today=dateKey(new Date()),selected=c.dates.find(d=>d.key===calendarSelected);
 const move=n=>{calendarDate=new Date(y,m+n,1);calendarSelected=dateKey(calendarDate);render()};
 const day=selected?.activity;
 main.append(div('row between',h('h1',{},'Çalışma Takvimi'),button('← Serüvenim',()=>nav('adventure'),'ghost')),p('Çalıştığın günleri keşfet. Bir günü seçerek ayrıntılarına bakabilirsin.','muted'),div('panel stack',div('row between calendar-month',button('‹',()=>move(-1),'ghost',{'aria-label':'Önceki ay'}),h('h2',{},calendarDate.toLocaleDateString('tr-TR',{month:'long',year:'numeric'})),button('›',()=>move(1),'ghost',{'aria-label':'Sonraki ay'})),div('month-metrics',badge(c.activeDays+' çalışma günü'),badge(c.digital+' dijital adım'),badge(c.observations+' gözlem')),div('calendar-grid',...['Pt','Sa','Ça','Pe','Cu','Ct','Pa'].map(d=>h('span',{class:'calendar-weekday'},d)),...Array.from({length:c.offset},()=>div('calendar-empty')),...c.dates.map(d=>button([h('span',{},d.date),h('span',{'aria-hidden':'true'},d.activity?'✓':'·')],()=>{calendarSelected=d.key;render()},'calendar-day '+(d.activity?'worked ':'')+(d.key===today?'today ':'')+(d.key===calendarSelected?'selected':''),{'aria-label':d.key+(d.activity?', çalışma var':', çalışma yok'),'aria-pressed':d.key===calendarSelected?'true':'false'}))),div('row',badge('✓ Çalışılan gün'),badge('· Kayıt yok')),button('Bugüne dön',()=>{calendarDate=new Date();calendarSelected=dateKey(calendarDate);render()},'ghost')),div('section panel stack',title('Seçilen gün: '+(selected?new Date(y,m,selected.date).toLocaleDateString('tr-TR'):'—')),day?div('stack',p(day.digital+' dijital adım · '+day.correct+' doğru cevap · '+day.observations+' yetişkin gözlemi'),div('row',...MODULES.filter(x=>day.modules.has(x.id)).map(x=>badge(x.title)))):p('Bu gün için çalışma kaydı yok.','muted')));
}
function modules(){const groups=selectedGroup?GROUPS.filter(g=>g.id===selectedGroup):GROUPS;if(selectedGroup)main.append(button('← Tüm çalışmalar',()=>nav('modules'),'ghost'));main.append(h('h1',{},selectedGroup?groups[0].title:'Çalışmalar'),p('Kendi hızında ilerle. Önemli olan doğru okumak ve anlamak.','muted'),selectedGroup?null:workshopUI.entry(),...groups.map(g=>div('section group-section',selectedGroup?null:div('row group-heading',div('symbol color-'+g.id,uiIcon(g.icon)),title(g.title)),moduleGrid(MODULES.filter(m=>g.items.includes(m.id))))))}

function shuffle(arr){let a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function startModule(id){if(updateBusy||updateStatus.applying){notify('Güncelleme tamamlanıyor.');return}const pr=active(),list=selectActivities(allActivities(),pr.events,id,6);if(!list.length){notify('Henüz bu modülde adım yok.');return}beginSession(id,list)}
function beginSession(id,list,dailyDate=null){const pr=active(),seen=new Set(pr.events.map(e=>e.activityId));session={module:id,list,index:0,answers:[],earnedBadges:[],finished:false,dailyDate,newCount:list.filter(a=>!seen.has(a.uid)).length};view='session';prepareItem();render();window.scrollTo(0,0)}
function prepareItem(){session.questionUI=null;const a=session.list[session.index];session.answer=null;session.feedback=null;session.firstRecorded=false;session.retryUsed=false;session.retries=0;session.firstAnswer=null;session.revealed=true;session.order=[];session.observationAuthorized=false;session.pool=a.type==='order'?shuffle(a.parts.map((text,index)=>({text,index}))):[];session.options=a.type==='choice'?shuffle(a.options.map((text,index)=>({text,index}))):[];session.started=performance.now()}
function record(a,correct,details={}){const pr=active();const e={kind:'digital',activityId:a.uid,module:a.module,at:new Date().toISOString(),contentRevision:a.contentRevision??1,correct,elapsedMs:Math.round(performance.now()-session.started),...(session.dailyDate?{dailyPlanDate:session.dailyDate}:{}),...details};const unlocked=newlyEarned(pr.events,[...pr.events,e]);noteAnswer(pr,activityKey(a.uid),correct,e.response,e.at);pr.events.push(e);session.answers.push(e);session.earnedBadges.push(...unlocked);save();refreshNotificationCounter();if(unlocked.length)notify('Yeni rozet! '+unlocked.map(x=>x.name).join(' · '))}
function submitDigital(correct,answer,details={}){if(session.feedback)return;session.answer=answer;session.feedback=correct?'good':'bad';const a=session.list[session.index];
 if(!session.review&&firstResponse(session,answer))record(a,correct,details);
 else {noteAnswer(active(),activityKey(a.uid),correct,details.response);save()}
 renderSessionOnly()}
function renderSessionOnly(){if(!session.finished&&session.questionUI){updateQuestionUI();return}main.replaceChildren();renderSession();if(session.finished){updateStatusChanged(updateStatus);window.scrollTo(0,0)}}
function retry(){if((session.retries>=2&&!session.review)||session.feedback!=='bad')return;session.retryUsed=true;session.retries++;session.answer=null;session.feedback=null;session.order=[];session.revealed=false;renderSessionOnly();main.querySelector('.answer:not(:disabled),input:not(:disabled)')?.focus({preventScroll:true})}
function contrastWords(expected,actual){const diff=wordDifferences(expected,actual);const row=(label,part,cls)=>div('compare-word '+cls,h('span',{class:'small'},label),div('compare-text',part.prefix,h('mark',{},part.difference||'—'),part.suffix));return div('word-compare',row('Hedef sözcük',diff.expected,'expected'),row('Seçtiğin sözcük',diff.actual,'chosen'))}
function sessionFeedback(a){const good=session.feedback==='good',isMatch=a.type==='choice'&&['word','nonword'].includes(a.module),actual=a.type==='choice'?a.options[session.answer]:session.answer,expected=a.type==='choice'?a.options[a.answer]:a.target;if(session.review)return h('div',{class:'feedback '+session.feedback,role:'status'},h('strong',{},good?'Düzeltildi!':'Tekrar deneyebilirsin.'),p('Yanıtın • '+actual+'  |  Doğru yanıt • '+expected,'small'),p(a.feedback||'Sözcüğü baştan sona yeniden oku.','small'));
 return h('div',{class:'feedback '+session.feedback,role:'status'},div('row feedback-title',uiIcon(good?'check':'meaning'),h('strong',{},good?(a.type==='observe'?'Gözlem kaydedildi.':session.retryUsed?'İşte oldu!':'Doğru!'):'Birlikte inceleyelim!')),!good&&isMatch&&typeof actual==='string'&&typeof expected==='string'?contrastWords(expected,actual):null,!good&&isMatch?p('Farklı olan bölüme dikkat et. Sözcüğü yeniden oku.'):a.feedback?p(a.feedback,'small'):null,session.retryUsed?p(good?'Düzeltildi. İlk cevabın korundu.':session.retries<2?'Bir kez daha deneyebilirsin.':'İlk cevabın korundu. Defterinde yeniden deneyebilirsin.','small'):null)}

function next(){if(!session||session.finished||!session.feedback)return;if(session.review){notebookUI.open(session.feedback==='good');return}if(session.index+1===session.list.length){session.finished=true;const pr=active();if(session.answers.length){pr.completedSessions??=[];pr.completedSessions.push({id:crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join(''),at:new Date().toISOString(),module:session.module,completed:session.answers.length});save();refreshNotificationCounter()}renderSessionOnly();return}session.index++;prepareItem();renderSessionOnly();window.scrollTo(0,0)}
function renderSession(){const pr=active(),m=MODULES.find(x=>x.id===session.module);if(session.finished){const s=stats(session.answers),obs=observationSummary(session.answers);main.append(div('panel stack empty',div('symbol',uiIcon('award')),h('h1',{},'Serüven tamamlandı!'),p('Bugün dikkatle çalıştın. Her yeni deneme bir keşif.'),badge(session.answers.length+' adım kaydedildi'),s.total?div('panel',h('div',{class:'stat'},s.correct+' / '+s.total),p('Dijital adımlarda ilk cevaplar','muted')):null,obs.sessions?badge(obs.sessions+' yetişkin gözlemi kaydedildi'):null,session.earnedBadges.length?div('new-awards',h('h3',{},'Yeni rozetlerin!'),div('row award-row',...session.earnedBadges.map(b=>badgeMedal(b)))):null,session.dailyDate?button('Günlük serüvenime dön',()=>nav('daily'),'primary'):null,button('Serüvenimi gör',()=>{session=null;view='adventure';adventureTab='overview';render()},'ghost'),button('Ana sayfaya dön',()=>{session=null;view='home';render()},session.dailyDate?'ghost':'primary'),button('Yeni çalışma seç',()=>{session=null;view='modules';render()})));return}
 const a=session.list[session.index],done=session.feedback!==null;const matching=a.type==='choice'&&['word','nonword'].includes(a.module)&&a.stimulus;const compactChoice=a.type==='choice'&&(a.stimulus||'').length<=80&&session.options.every(o=>o.text.length<=24);
 const fill=h('div',{style:'width:'+((session.index+(done?1:0))/session.list.length*100)+'%'});
 const progressBar=h('div',{class:'progress',role:'progressbar','aria-label':'Serüven adımlarının ilerlemesi','aria-valuemin':0,'aria-valuemax':session.list.length,'aria-valuenow':session.index+(done?1:0)},fill);
 const top=div('session-top',div('row between',session.review?button('← Defterim',()=>notebookUI.open(session.feedback==='good'),'ghost'):button(session.dailyDate?'← Günlük serüven':'← Çalışmalara dön',()=>nav(session.dailyDate?'daily':'modules'),'ghost'),div('row',session.review?badge('Düzeltme Defteri'):badge(session.newCount+' yeni · '+(session.list.length-session.newCount)+' pekiştirme'),badge('Adım '+(session.index+1)+' / '+session.list.length))),progressBar);
 const heading=div('row between session-heading',h('h2',{},uiIcon(m.id),m.title),a.themeId?badge(THEMES[a.themeId-1]):null);
 const body=activityBody(a,done),bodySlot=div('question-body',body),feedbackSlot=h('div',{class:'question-feedback-slot',tabindex:0,'aria-label':'Yanıt geri bildirimi'}),retryBtn=button('Tekrar dene',retry,'soft-button'),nextBtn=button(session.review?'Deftere dön':session.index+1===session.list.length?'Serüveni tamamla':'Sonraki adım →',next,'primary',{disabled:!done});
 const dock=div('session-actions question-dock'+(matching?' match-dock':'')+(compactChoice?' compact-dock':''),feedbackSlot,div('question-dock-buttons',retryBtn,nextBtn));
 const stimulus=a.stimulus?(matching?h('div',{class:'target-card','aria-label':'Hedef sözcük'},h('div',{class:'target-label'},'HEDEF SÖZCÜK'),h('div',{class:'reading center target-word'},a.stimulus)):readingText(a.stimulus)):null;
 const splitQuestion=a.type==='choice'&&!!stimulus;
 const response=matching?h('div',{class:'options-block',role:'group','aria-label':'Seçenekler'},h('div',{class:'options-label'},'SEÇENEKLER'),bodySlot):bodySlot;
 const panel=div('panel stack session-panel stable-question'+(splitQuestion?' split-question':'')+(splitQuestion&&a.stimulus.length>60?' long-stimulus':''),h('h3',{class:'instruction'},a.prompt),splitQuestion?div('question-stimulus',stimulus):stimulus,splitQuestion?div('question-response',response):response);
 const shortOptions=compactChoice&&session.options.every(o=>o.text.length<=10),veryShortOptions=compactChoice&&session.options.every(o=>o.text.length<=7),mediumOptions=compactChoice&&session.options.every(o=>o.text.length<=16);
 const workspace=h('div',{class:'question-workspace'+(matching?' matching-workspace':'')+(compactChoice?' compact-choice':'')+(shortOptions?' match-short':'')+(veryShortOptions?' match-very-short':'')+(mediumOptions?' compact-medium':''),tabindex:0,'aria-label':'Soru ve seçenekler'},top,heading,panel,!dbAvailable?div('notice','Yerel kayıt kullanılamıyor. Çalışmalar yalnızca bu oturumda saklanabilir; yedek alın.'):null);
 session.questionUI={body,bodySlot,choices:a.type==='choice'?body:null,matching,feedbackSlot,workspace,dock,retryBtn,nextBtn,fill,progressBar};
 main.append(workspace,dock);updateQuestionUI(true);
}
// Keep the reading material, choices and action dock in place; interactive subpanels update independently.
function updateQuestionUI(initial=false){
 const a=session.list[session.index],ui=session.questionUI,done=session.feedback!==null;
 if(a.type==='choice'){
  for(let i=0;i<session.options.length;i++){const o=session.options[i],b=ui.choices.children[i];b.disabled=done;b.className='answer'+(done&&o.index===a.answer?' good':done&&o.index===session.answer?' bad':'')}
 }else if(!initial){
  if(done){
   // Keep the completed form / ordered parts visible instead of replacing them with a shorter panel.
   for(const control of ui.body.querySelectorAll('button,input,select,textarea'))control.disabled=true;
  }else{
   ui.body=activityBody(a,false);ui.bodySlot.replaceChildren(ui.body);
  }
 }
 ui.progressBar.setAttribute('aria-valuenow',String(session.index+(done?1:0)));ui.fill.style.width=((session.index+(done?1:0))/session.list.length*100)+'%';
 const hint=ui.matching?'Acele etme. Bütün harfleri kontrol et.':a.type==='choice'?'Bir seçenek işaretle.':a.type==='order'?'Heceleri sırala ve kontrol et.':a.type==='write'?'Sözcüğü hatırla ve yaz.':'Yetişkin gözlemini tamamla.';
 ui.feedbackSlot.replaceChildren(...(done?[sessionFeedback(a),a.type==='write'?div('reading center feedback-target',a.target):null,a.type==='observe'?p('Gözlem yetişkin tarafından kaydedildi. Dijital başarı puanına eklenmez.','muted small'):null].filter(Boolean):[div('gentle-tip',uiIcon('meaning'),p(hint))]));
 // Only the independent feedback pane resets; never scroll the question or resize its viewport.
 ui.feedbackSlot.scrollTop=0;
 ui.retryBtn.hidden=!(session.feedback==='bad'&&(session.retries<2||session.review)&&a.type!=='observe');ui.retryBtn.disabled=ui.retryBtn.hidden;
 ui.nextBtn.disabled=!done;
}
function readingText(text){const long=text.length>60;const body=h('div',{class:'reading '+(long?'long':'center')},text);if(!long)return body;const guide=button([uiIcon('guide'),'Satır kılavuzu'],()=>{const on=body.classList.toggle('line-guide');guide.setAttribute('aria-pressed',String(on))},'ghost guide-button',{'aria-pressed':'false'});return div('reading-wrapper',div('row reading-tools',guide),body)}
function activityBody(a,done){
 if(a.type==='choice')return div('stack choices '+(session.options.every(o=>o.text.length<=18)?'short-choices':''),...session.options.map(o=>button(o.text,()=>submitDigital(o.index===a.answer,o.index,{response:o.text}), 'answer '+(done&&o.index===a.answer?'good':done&&o.index===session.answer?'bad':''),{disabled:done})));
 if(a.type==='order'){const selected=session.order.map(i=>session.pool.find(p=>p.index===i));return div('stack',div('selected-parts',...(selected.length? selected.map(x=>button(x.text,()=>{session.order=session.order.filter(i=>i!==x.index);renderSessionOnly()},'answer',{disabled:done})):['Heceleri buraya sırala.'])),div('row chips',...session.pool.map(x=>button(x.text,()=>{session.order.push(x.index);renderSessionOnly()},'',{disabled:done||session.order.includes(x.index)}))),button('Kontrol et',()=>{const text=selected.map(x=>x.text).join('');submitDigital(normalizeAnswer(text)===normalizeAnswer(a.target),text,{response:text})},'primary',{disabled:done||session.order.length!==session.pool.length}))}
 if(a.type==='write'){if(session.revealed&&!done)return div('stack',div('reading center',a.target),button('Sözcüğü gizle',()=>{session.revealed=false;renderSessionOnly();main.querySelector('input')?.focus({preventScroll:true})},'primary'));const input=h('input',{class:'text-input',type:'text',autocomplete:'off',autocapitalize:'none',spellcheck:'false',placeholder:'Sözcüğü yaz',maxlength:80,'aria-label':'Sözcüğü yaz',value:done?session.answer:'',disabled:done});return h('form',{class:'stack',onsubmit:e=>{e.preventDefault();if(input.value.trim())submitDigital(normalizeAnswer(input.value)===normalizeAnswer(a.target),input.value,{response:input.value})}},input,h('button',{class:'primary',type:'submit',disabled:done},'Kontrol et'))}
 if(a.type==='observe'){if(!done&&!session.observationAuthorized)return div('panel stack',title('Yetişkin gözlemi'),p('Bu kaydı bir yetişkin girer.','muted'),state.parentPin?pinForm(false,()=>{session.observationAuthorized=true;renderSessionOnly()},'Gözlemi aç'):button('Veli PIN’i oluştur',()=>nav('parent'),'primary'),button('Gözlem kaydetmeden geç',()=>{session.feedback='skipped';next()},'ghost'));if(done)return p('Gözlem yetişkin tarafından kaydedildi. Dijital başarı puanına eklenmez.','muted');const fields=[['substitutions','Sözcük değiştirme'],['omissions','Atlama'],['additions','Ekleme'],['selfCorrections','Kendiliğinden düzeltme']];const inputs=fields.map(([k,t])=>[k,h('input',{type:'number',min:0,max:999,step:1,value:0,required:true,'aria-label':t}),t]);return h('form',{class:'panel stack',onsubmit:e=>{e.preventDefault();const counts=Object.fromEntries(inputs.map(([k,n])=>[k,Number(n.value)]));if(session.feedback||!session.observationAuthorized||Object.values(counts).some(n=>!Number.isInteger(n)||n<0||n>999))return;const event={kind:'observation',activityId:a.uid,module:a.module,at:new Date().toISOString(),...counts};active().events.push(event);session.answers.push(event);session.feedback='good';save();refreshNotificationCounter();renderSessionOnly()}},title('Yetişkin gözlemi'),p('Sayıları okuma sırasında gözlemleyin. Uygulama ses dinlemez ve doğruluğu kendisi ölçmez.','muted small'),...inputs.map(([k,n,t])=>h('label',{class:'count'},t,n)),h('button',{type:'submit',class:'primary'},'Gözlemi kaydet'))}
}
function pinInput(label){return h('input',{type:'password',inputmode:'numeric',pattern:'[0-9]{6}',minlength:6,maxlength:6,required:true,autocomplete:'off','aria-label':label,placeholder:'••••••'})}
function pinForm(setup,onSuccess,submitText){
 const input=pinInput(setup?'Yeni veli PIN’i':'Veli PIN’i'),repeat=setup?pinInput('PIN’i tekrar gir'):null,err=h('div',{class:'pin-error',role:'alert'}),submit=h('button',{type:'submit',class:'primary'},submitText|| (setup?'PIN oluştur ve giriş yap':'Giriş yap'));
 return h('form',{class:'stack',onsubmit:async e=>{e.preventDefault();const form=e.currentTarget;err.textContent='';if(Date.now()<pinBlockedUntil){err.textContent='Çok fazla yanlış deneme. 30 saniye bekleyin.';return}if(!isValidPin(input.value)){err.textContent='Altı rakam girin.';return}if(setup&&input.value!==repeat.value){err.textContent='PIN’ler eşleşmiyor.';return}submit.disabled=true;try{if(setup){if(!dbAvailable)throw Error('Kalıcı cihaz kaydı kullanılamıyor. PIN oluşturulamadı.');const pin=await createParentPin(input.value);if(!form.isConnected)return;state.parentPin=pin;await save();if(!dbAvailable)throw Error('PIN cihazda kaydedilemedi.');}else if(!await verifyParentPin(input.value,state.parentPin)){input.value='';if(++pinFailures>=5){pinBlockedUntil=Date.now()+30000;pinFailures=0}err.textContent='PIN yanlış. Tekrar deneyin.';return}if(!form.isConnected)return;pinFailures=0;input.value='';if(repeat)repeat.value='';await onSuccess();}catch(ex){err.textContent=ex.message}finally{submit.disabled=false}}},h('label',{},setup?'6 haneli yeni PIN':'6 haneli veli PIN’i',input),repeat?h('label',{},'PIN’i tekrar gir',repeat):null,err,submit);
}
function parentGate(){const setup=!state.parentPin;main.append(h('h1',{},'Veli modu'),div('panel stack pin-panel',div('lock-icon',uiIcon('parent')),title(setup?'Veli PIN’i oluşturun':'Veli girişi'),p(setup?'İlk kullanımda yalnızca velinin bileceği 6 haneli bir PIN belirleyin. PIN’i unutmayacağınız güvenli bir yerde saklayın.':'Analiz raporları ve yönetim araçları için PIN girin.','muted'),contentHandoff?div('notice',contentHandoff.file?'JSON dosyan seçildi. PIN’i doğruladıktan sonra paket denetimi açılacak.':'Dosya seçim işlemi bekleniyor.' ,button('Dosya işlemini iptal et',()=>{cancelContentHandoff();render()},'ghost')):null,pinForm(setup,async()=>{if(document.hidden){lockParent(true);render();return}parentUnlocked=true;keepParentAlive();if(contentHandoff?.file)await resumeContentHandoff();else render()}),p('PIN bu cihazda tutulur. Yerel erişim engelidir; cihaz yönetimine karşı güvenlik veya veri şifrelemesi sağlamaz.','muted small'),button('Öğrenci moduna dön',()=>nav(active()?'home':'profiles'),'ghost')))}
function parentHeader(text){return div('row between parent-heading',h('h1',{},text),button('🔒 Veli modundan çık',()=>nav(active()?'home':'profiles'),'ghost'))}
function parentDashboard(){const pr=active();main.append(parentHeader('Veli paneli'),p('Öğrencinin gelişimini değerlendirin ve uygulama içeriklerini yönetin.','muted'));if(pr){const st=stats(pr.events),obs=observationSummary(pr.events);main.append(div('panel stack',div('row between',h('strong',{},AVATARS[pr.settings.avatar]+' '+pr.name),badge('2. sınıf')),div('grid two',div('panel',h('div',{class:'stat'},st.total),p('Dijital deneme','muted')),div('panel',h('div',{class:'stat'},st.accuracy==null?'—':'%'+st.accuracy),p('İlk cevap doğruluğu','muted'))),p(obs.sessions+' yetişkin gözlemi kaydedildi.','muted small'),p(evaluateAchievements(pr.events).filter(b=>b.earned).length+' / '+ACHIEVEMENTS.length+' rozet kazanıldı.','muted small')));if(state.profiles.length>1){const selector=h('select',{'aria-label':'Rapor için öğrenci seç',onchange:e=>{state.activeId=e.target.value;save();render()}},...state.profiles.map(x=>h('option',{value:x.id,selected:x.id===state.activeId},x.name)));main.append(div('panel stack section',h('label',{},'Rapor için öğrenci seç',selector)))}}else main.append(div('panel stack',p('Henüz bir öğrenci profili yok.'),button('Yedekten geri yükle',()=>nav('restore'))));main.append(div('section parent-tiles',...(pr?[['weekly','Haftalık okuma raporu','Gözlem ekle, iki haftayı karşılaştır','calendar'],['progress','Gelişim raporları','Doğruluk, gelişim ve gözlemler','adventure'],['manage','Profil yönetimi','Profil adı ve silme işlemleri','settings'],['parent-content','İçerik kütüphanesi','Paketleri incele ve yükle','story']]:[]).concat([['parent-backup','Yedekleme ve aktarım','Şifreli yedek al veya geri yükle','parent']]).map(([id,label,desc,icon])=>button([div('symbol',uiIcon(icon)),div('tile-copy',h('strong',{},label),h('small',{},desc)),uiIcon('arrow')],()=>nav(id),'parent-tile'))),div('panel stack section',title('Veli ayarları'),button('Veli PIN’ini değiştir',()=>nav('parent-pin')),button('Öğrenci moduna dön',()=>nav(pr?'home':'profiles'),'ghost'),p('Veli modu 5 dakika işlem yapılmadığında, sekme gizlendiğinde veya öğrenci ekranına dönüldüğünde kilitlenir.','muted small')))}
function parentPinChange(){main.append(parentHeader('Veli PIN’ini değiştir'),div('panel stack pin-panel',p('Önce mevcut PIN’i doğrulayın.','muted'),pinForm(false,()=>{main.replaceChildren(parentHeader('Yeni veli PIN’i'),div('panel stack pin-panel',pinForm(true,()=>{lockParent();view='parent';render();notify('PIN güncellendi. Yeni PIN ile giriş yapın.')})))},'Mevcut PIN’i doğrula'),button('Veli paneline dön',()=>nav('parent'))))}
function showWeekly(pr){
 const epoch=parentEpoch;
 main.append(parentHeader('Haftalık okuma raporu'),weeklyPanel({h,div,p,title,button,uiIcon,badge,save,notify,canEdit:()=>parentUnlocked&&parentEpoch===epoch&&view==='weekly'&&active()===pr},pr),button('Veli paneline dön',()=>nav('parent'),'ghost section'))
}
function progress(){const pr=active(),s=stats(pr.events),obs=observationSummary(pr.events);main.append(parentHeader('Gelişim analizi'),p(pr.name+' · 2. sınıf','muted'),button('Haftalık okuma raporu',()=>nav('weekly'),'soft-button'),p('Sonuçlar uygulama içi adımlara aittir; standart okuma testi veya tanı değildir.','muted'),div('grid two',div('panel',h('div',{class:'stat'},String(s.total)),p('Dijital adım denemesi','muted')),div('panel',h('div',{class:'stat'},s.accuracy===null?'—':'%'+s.accuracy),p('İlk cevap doğruluğu','muted'))),div('section panel',title('Beceri alanları'),...MODULES.filter(m=>m.id!=='fluency').map(m=>{const st=stats(pr.events,m.id);return div('metric',div('row between',h('strong',{},m.title),h('span',{class:'muted'},st.total?st.correct+'/'+st.total+' · %'+st.accuracy:'Henüz ölçülmedi')),div('progress',h('div',{style:'width:'+(st.accuracy||0)+'%'})))})),div('section panel',title('Yetişkin okuma gözlemleri'),p(obs.sessions+' gözlem kaydı. Metin uzunlukları farklı olabileceğinden toplamlar doğrudan karşılaştırma amacı taşımaz.','muted small'),...([['Sözcük değiştirme',obs.substitutions],['Atlama',obs.omissions],['Ekleme',obs.additions],['Kendiliğinden düzeltme',obs.selfCorrections]].map(([t,v])=>div('row between',p(t),h('strong',{},v)))),adaptiveReport(pr),workshopUI.summary(pr,true),reportDetails(pr),button('Raporu yazdır / PDF al',()=>window.print(),'ghost'),button('Veli paneline dön',()=>nav('parent'),'ghost')))}
function adaptiveReport(pr){
 const pool=allActivities(),profiles=adaptiveProfiles(pool,pr.events),plan=currentDaily(pr),info=dailyPlanProgress(plan,pr.events);
 const reasons={explore:'Henüz yeterli veri yok (en az 3 farklı adım).',support:'Birden fazla yanlış ilk cevap; pekiştirme önerilir.',practice:'Düzenli çalışma önerilir.',stretch:'Son farklı adımlardaki güçlü sonuçlar; biraz daha ileri içerik.'};
 return div('section panel stack',title('Uyarlanabilir Öğrenme'),p('Her alanda son 8 farklı dijital adımın en güncel ilk cevapları değerlendirilir. Tek bir yanlış cevap, hız veya öğretici tekrar tek başına seviye düşürmez.','muted small'),
 div('adaptive-plan-summary',div('row between',h('strong',{},'Bugünkü çalışma planı'),badge(info.completed+' / '+info.total+' adım')),...info.groups.map(g=>div('row between',h('span',{},MODULES.find(m=>m.id===g.module).title),badge(DAILY_REASONS[g.reason])))),
 h('details',{class:'adaptive-details'},h('summary',{},'Beceri önerilerini ve gerekçelerini incele'),...profiles.map(x=>div('adaptive-skill',div('row between',h('strong',{},MODULES.find(m=>m.id===x.module).title),badge(DAILY_REASONS[x.reason])),p((x.count?x.correct+'/'+x.count+' farklı adım doğru · ':'')+'Önerilen düzey: '+x.level+'/5','small muted'),p(reasons[x.reason],'small'),...x.patterns.map(pattern=>p(pattern.label+': '+pattern.count+' farklı adımda yanlış cevap.','small muted'))))),
 p('Bu gözlemler yalnızca uygulamadaki görev yanıtlarını gösterir. Okuma hatasının nedeni, sesli okuma düzeyi veya bir öğrenme güçlüğü hakkında tanı değildir. Yetişkin gözlemleri ayrı raporlanır.','small muted'));
}
function reportDetails(pr){
 const digital=pr.events.filter(e=>e.kind==='digital').sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)),days=new Map();
 for(const e of digital){const key=new Date(e.at).toLocaleDateString('tr-TR');if(!days.has(key))days.set(key,[]);days.get(key).push(e)}
 const byDay=[...days.entries()].slice(-7).reverse();
 const latestErrors=digital.filter(e=>!e.correct).slice(-8).reverse(),lookup=new Map(allActivities().map(a=>[a.uid,a]));
 return div('section stack',div('panel stack',title('Son çalışılan 7 gün'),byDay.length?byDay.map(([day,ev])=>{const st=stats(ev);return div('metric',div('row between',h('strong',{},day),h('span',{},st.correct+'/'+st.total+' · %'+st.accuracy)),div('progress',h('div',{style:'width:'+st.accuracy+'%'})))}):p('Henüz dijital adım kaydı yok.','muted')),div('panel stack',title('Son yanlış dijital cevaplar'),latestErrors.length?latestErrors.map(e=>{const a=activityForRecordedAnswer(e,lookup.get(e.activityId)),m=MODULES.find(x=>x.id===e.module);return div('error-record',h('strong',{},m?.title||e.module),p(a?.stimulus||a?.target||'Adımın içeriği artık yüklü değil.','small'),p('Verilen cevap: '+(e.response??'Kayıt yok'),'muted small'),a?h('div',{class:'small'},'Beklenen: '+(a.type==='choice'?a.options[a.answer]:a.target||'—')):null)}):p('Kaydedilmiş yanlış dijital cevap yok.','muted')));
}
function settings(){const pr=active(),s=pr.settings;const change=(k,v)=>{s[k]=v;save();render()};const select=(label,k,opts)=>{const n=h('select',{'aria-label':label,onchange:e=>change(k,e.target.value)},...opts.map(([v,t])=>h('option',{value:v,selected:s[k]===v},t)));return h('label',{},label,n)};const switcher=(label,k)=>h('label',{class:'switch'},h('span',{},label),h('input',{type:'checkbox',checked:s[k],onchange:e=>change(k,e.target.checked)}));main.append(h('h1',{},'Görünüm ve ayarlar'),p('Serüvenini kendine göre düzenle. Ayarlar bu profile özeldir.','muted'),div('panel stack settings-panel',div('row setting-heading',uiIcon('settings'),title('Profil ve görünüm')),div('row between avatar-summary',div('row',h('span',{class:'avatar-current','aria-hidden':'true'},AVATARS[s.avatar]||AVATARS[0]),div('',h('strong',{},AVATAR_NAMES[s.avatar]||AVATAR_NAMES[0]),p(AVATARS.length+' seçenek','muted small'))),button('Profil simgesini değiştir',()=>nav('avatars'),'soft-button')),title('Tema rengi'),div('row',...PALETTES.map((c,i)=>div('palette-label',button(s.palette===c?'✓':'',()=>change('palette',c),'swatch',{style:'background:'+['#106b5d','#245ab7','#6a3ba9','#ac3953','#916008','#236f3b'][i],'aria-label':['Zümrüt','Okyanus','Lavanta','Mercan','Kehribar','Orman'][i],'aria-pressed':s.palette===c?'true':'false'}),['Zümrüt','Okyanus','Lavanta','Mercan','Kehribar','Orman'][i]))),h('label',{class:'switch'},'Koyu mod',h('input',{type:'checkbox',checked:document.documentElement.dataset.mode==='dark',onchange:e=>change('mode',e.target.checked?'dark':'light')})),select('Görünüm modu','mode',[['system','Sistem tercihi'],['light','Açık'],['dark','Koyu']]),div('theme-preview',uiIcon('story'),div('',h('strong',{},'Tema ön izlemesi'),p('Her sözcük, yeni bir keşif.')))),div('section panel stack settings-panel',div('row setting-heading',uiIcon('story'),title('Okuma konforu')),div('settings-grid',select('Yazı boyutu','font',[['normal','Normal'],['large','Büyük'],['xlarge','Çok büyük']]),select('Satır aralığı','line',[['normal','Normal'],['wide','Geniş'],['wider','Çok geniş']]),select('Harf aralığı','spacing',[['normal','Normal'],['wide','Geniş']]),select('Okuma zemini','paper',[['auto','Temaya göre'],['cream','Krem'],['gray','Gri']])),switcher('Odak modu (çalışma sırasında menüleri gizle)','focus'),switcher('Hareketleri azalt','reduceMotion'),div('preview-label','Yazı ve satır aralığı ön izlemesi'),div('reading long','Küçük kelebek bahçedeki çiçeklere kondu. Bir süre sonra gökyüzüne doğru uçtu.')),div('section panel stack',title('Yetişkin ve içerik yönetimi'),button('Veli moduna gir',()=>nav('parent'),'primary'),button('Profil değiştir',()=>nav('profiles')),p('Sürüm '+APP_VERSION+' · İnternet olmadan çalışma · Mikrofon ve kamera yok','muted small')),div('section panel stack',title('Uygulama güncellemeleri'),p('Yeni sürüm hazır olduğunda sağ üstte Güncelle butonu görünür.','muted small'),button('Güncellemeleri kontrol et',checkForUpdate,'ghost')))}
function download(name,obj){const blob=new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=h('a',{href:url,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
async function parseFile(file,maxBytes=20*1024*1024){if(!file)throw Error('Dosya seçilmedi.');if(file.size>maxBytes)throw Error('Dosya boyut sınırını aşıyor.');try{return JSON.parse(await file.text())}catch{throw Error('JSON dosyası okunamadı.')}}
// File input lives outside the rendered parent panel, so Android's native chooser may
// background/lock the app without destroying the selected File or granting parent access.
function cancelContentHandoff(){const req=contentHandoff;contentHandoff=null;req?.input?.remove()}
function beginContentHandoff(){
 if(!parentUnlocked||view!=='parent-content'||!active())return notify('Önce veli moduna giriş yapın.');
 cancelContentHandoff();pendingImport=null;
 const req={input:null,file:null,readingEpoch:null,profileId:active().id};
 const input=h('input',{id:'content-file-handoff',type:'file',accept:'.json,application/json',class:'external-file-picker',tabindex:'-1','aria-hidden':'true',
  onchange:async e=>{if(contentHandoff!==req)return;const file=e.currentTarget.files?.[0];if(!file){cancelContentHandoff();if(!parentUnlocked&&parentViews.has(view))render();return}await receiveContentFile(req,file)},
  oncancel:()=>{if(contentHandoff!==req)return;cancelContentHandoff();if(!parentUnlocked&&parentViews.has(view))render()}
 });
 req.input=input;contentHandoff=req;document.body.append(input);
 try{input.click()}catch{cancelContentHandoff();notify('Dosya seçici açılamadı. Tekrar deneyin.')}
}
async function receiveContentFile(req,file){
 if(req!==contentHandoff)return;
 req.file=file;req.input?.remove();req.input=null;
 if(document.hidden&&parentUnlocked){lockParent(true);view='parent'}
 if(parentUnlocked&&!document.hidden){await resumeContentHandoff();return}
 // The only unlocked operation here is holding an unparsed file in memory.
 if(parentViews.has(view)){view='parent';render()}
}
async function resumeContentHandoff(){
 const req=contentHandoff;
 if(!req?.file||!parentUnlocked||document.hidden||!parentViews.has(view))return;
 if(active()?.id!==req.profileId){cancelContentHandoff();render();notify('Profil değişti. Dosyayı yeniden seçin.');return}
 const epoch=parentEpoch;if(req.readingEpoch===epoch)return;req.readingEpoch=epoch;
 try{
  const pkg=await reviseKnownPackage(await parseFile(req.file));
  if(req!==contentHandoff||!parentUnlocked||parentEpoch!==epoch||document.hidden)return;
  const report=auditContent(pkg,installedPackages());pendingImport={pkg,report,inspect:false};view='parent-content';render();notify('Paket denetimi hazır. Yüklemeden önce inceleyin.');
 }catch(err){
  if(req!==contentHandoff||!parentUnlocked||parentEpoch!==epoch||document.hidden)return;
  cancelContentHandoff();view='parent-content';render();notify(err.message);
 }
}
function avatarPicker(){
 const pr=active(),s=pr.settings;
 main.append(div('row between',h('h1',{},'Profil simgeni seç'),button('← Ayarlara dön',()=>nav('settings'),'ghost')),div('panel stack',div('row between',div('row',h('span',{class:'avatar-current','aria-hidden':'true'},AVATARS[s.avatar]||AVATARS[0]),h('strong',{},'Seçili: '+(AVATAR_NAMES[s.avatar]||AVATAR_NAMES[0]))),badge(AVATARS.length+' seçenek')),div('avatar-grid',...AVATARS.map((a,i)=>button(a,()=>{s.avatar=i;save();render()},'avatar',{'aria-label':'Profil simgesi: '+AVATAR_NAMES[i],title:AVATAR_NAMES[i],'aria-pressed':s.avatar===i?'true':'false'}))),button('Tamam',()=>nav('settings'),'primary')));
}
function backupPasswordField(label,legacy=false){
 if(!legacy)return h('input',{type:'password',autocomplete:'new-password',inputmode:'numeric',pattern:'[0-9]{6}',minlength:6,maxlength:6,required:true,'aria-label':label,placeholder:'6 rakam'});
 return h('input',{type:'password',autocomplete:'new-password',minlength:MIN_BACKUP_PASSWORD,maxlength:256,required:true,'aria-label':label,placeholder:'En az '+MIN_BACKUP_PASSWORD+' karakter'})}
function exportBackupPanel(){
 const pass=backupPasswordField('Yedek parolası'),again=backupPasswordField('Yedek parolası tekrar'),submit=h('button',{type:'submit',class:'primary'},'Şifreli yedek indir');
 return h('form',{class:'stack',onsubmit:async e=>{e.preventDefault();if(!parentUnlocked||submit.disabled)return;const epoch=parentEpoch;if(!isValidPin(pass.value)){notify('Yedek parolası 6 rakamdan oluşmalı.');return}if(pass.value!==again.value){notify('Parolalar eşleşmiyor.');return}submit.disabled=true;try{const snapshot=structuredClone(state),encrypted=await encryptBackup(snapshot,pass.value);if(!parentUnlocked||parentEpoch!==epoch||!submit.isConnected)return;download('okuma-seruvenim-yedek-'+new Date().toISOString().slice(0,10)+'.osbackup.json',encrypted);notify('Şifreli yedek indirildi. Parolanı güvenli yerde sakla.')}catch(err){notify(err.message)}finally{pass.value='';again.value='';submit.disabled=false}}},p('Veli PIN’inden farklı, 6 rakamlı bir yedek parolası belirleyin. Parola cihazda kaydedilmez. Unutulursa yedek açılamaz.','small muted'),h('label',{},'Yedek parolası',pass),h('label',{},'Yedek parolası tekrar',again),submit);
}
async function restoreVerifiedBackup(b,epoch){
 if(!parentUnlocked||parentEpoch!==epoch||backupRestoreBusy)throw Error('Veli oturumu kapandı. Tekrar giriş yapın.');
 const errs=validateBackup(b);if(errs.length)throw Error(errs.slice(0,3).join(' '));if(b.state.packages.some(p=>builtins().some(x=>x.packageId===p.packageId)))throw Error('Yedekte yerleşik paketle çakışan kimlik var.');
 if(!dbAvailable)throw Error('Kalıcı kayıt kullanılamıyor. Geri yükleme yapılmadı.');
 if(!confirm('Yedek, cihazdaki tüm profil ve paket kayıtlarının yerine geçecek. Mevcut kayıtları önce şifreli yedeklemeniz önerilir. Devam edilsin mi?'))return;
 backupRestoreBusy=true;setUpdateInteractionLock(true);
 try{await saveQueue;if(!parentUnlocked||parentEpoch!==epoch||!dbAvailable)throw Error('Veli oturumu veya kayıt erişimi kapandı.');
  const nextState={...await reviseKnownState(migrate(b.state)),parentPin:state.parentPin};if(!parentUnlocked||parentEpoch!==epoch)throw Error('Veli oturumu kapandı. Tekrar giriş yapın.');nextState.profiles.forEach(ensureNotebook);await writeState(nextState);state=nextState;lockParent();view=active()?'home':'profiles';render();notify('Yedek geri yüklendi.');
 }finally{backupRestoreBusy=false;setUpdateInteractionLock(updateBusy||updateStatus.applying)}
}
function restorePicker(){
 const panel=div('stack'),file=h('input',{class:'file',type:'file',accept:'.json,application/json',onchange:async e=>{
  const epoch=parentEpoch;panel.replaceChildren();const selected=e.target.files[0];e.target.value='';try{
   if(!parentUnlocked)throw Error('Önce veli moduna giriş yapın.');
   const b=await parseFile(selected,MAX_BACKUP_FILE);if(!parentUnlocked||parentEpoch!==epoch||!panel.isConnected)return;
   if(b?.format===ENCRYPTED_BACKUP_FORMAT){
    if(!validateEncryptedEnvelope(b))throw Error('Şifreli yedek biçimi geçersiz veya desteklenmiyor.');
    const pass=backupPasswordField('Yedeğin parolası',true),submit=h('button',{type:'submit',class:'primary'},'Parolayla geri yükle');
    panel.append(h('form',{class:'stack',onsubmit:async e=>{e.preventDefault();if(submit.disabled||!parentUnlocked||parentEpoch!==epoch)return;submit.disabled=true;try{const decrypted=await decryptBackup(b,pass.value);if(!submit.isConnected||!parentUnlocked||parentEpoch!==epoch)return;await restoreVerifiedBackup(decrypted,epoch)}catch(err){notify(err.message)}finally{pass.value='';submit.disabled=false}}},badge('Şifreli yedek'),h('label',{},'Yedeğin parolası',pass),submit));
   }else{
    const errs=validateBackup(b);if(errs.length)throw Error(errs.slice(0,3).join(' '));
    panel.append(div('notice','Bu eski yedek şifreli değil. İçeriği okunabilir. Geri yükledikten sonra yeni şifreli yedek oluşturun.'),button('Eski şifresiz yedeği geri yükle',async()=>{try{await restoreVerifiedBackup(b,epoch)}catch(err){notify(err.message)}},'ghost'));
   }
  }catch(err){notify(err.message)}
 }});
 return div('stack',h('label',{},'Yedek dosyası seç',file),panel);
}
function renderRestore(){main.append(parentHeader('Yedek geri yükle'),div('panel stack',restorePicker(),button('Veli paneline dön',()=>nav('parent'))))}
function auditPanel(report,pkg){return div('audit-panel stack',div('row between',h('strong',{},pkg.title),badge(report.total+' adım')),div('row',badge(report.errors.length+' engelleyici hata'),badge(report.warnings.length+' inceleme uyarısı'),badge('Uzman doğrulaması bekliyor')),p('Otomatik denetim sözlük, bağlam ve pedagojik uzman incelemesinin yerine geçmez.','muted small'),...report.errors.slice(0,12).map(x=>div('audit-error',h('strong',{},x.id?x.id+' · '+x.code:x.code),p(x.message,'small'))),...report.warnings.slice(0,12).map(x=>div('audit-warning',h('strong',{},x.id?x.id+' · '+x.code:x.code),p(x.message,'small'))),report.errors.length+report.warnings.length>12?p('Tüm bulguları rapor dosyasından inceleyebilirsiniz.','small muted'):null,div('rows',...MODULES.filter(m=>report.counts[m.id]).map(m=>div('row between',h('span',{},m.title),badge(String(report.counts[m.id]))))),button('Denetim raporunu indir',()=>download('icerik-denetim-'+pkg.packageId+'.json',report),'ghost'))}
function contentManager(){
 const pr=active(),list=allActivities(),c=coverage(list,pr.events);
 const pending=pendingImport;
 return div('panel stack',title('İçerikler ve paketler'),p('Yeni paketleri inceleyin, denetim bulgularını okuyun ve uygun içerikleri yükleyin.','muted small'),div('grid two',div('panel',h('div',{class:'stat'},c.total),p('Toplam adım','muted')),div('panel',h('div',{class:'stat'},c.unseen),p('Öğrenci için yeni','muted'))),
 ...installedPackages().map(pkg=>div('package-card',div('row between',h('strong',{},pkg.title),div('row',badge(pkg.activities.length+' adım'),pkg.contentRevision?badge('İçerik rev. '+pkg.contentRevision):null)),p(packageReviewLabel(pkg),'small muted'),div('row',button('Denetim raporunu göster',()=>{cancelContentHandoff();pendingImport={pkg,report:auditContent(pkg,installedPackages().filter(x=>x.packageId!==pkg.packageId)),inspect:true};render()},'ghost'),state.packages.includes(pkg)?button('Kaldır',()=>{if(confirm('Paketi kaldırmak istiyor musunuz? Geçmiş kayıtlar korunur.')){state.packages=state.packages.filter(p=>p.packageId!==pkg.packageId);pendingImport=null;save();render()}},'danger'):badge('Yerleşik paket')))),
 title('Yeni JSON paketi'),p('Dosya seçici açıldığında veli modu kilitlenirse, PIN’i yeniden girerek kaldığınız yerden devam edebilirsiniz.','small muted'),button('Dosya seç · Yeni adım paketi',beginContentHandoff,'soft-button',{'aria-label':'Yeni adım paketi yükle'}),
 pending?div('stack',auditPanel(pending.report,{title:typeof pending.pkg?.title==='string'?pending.pkg.title:'Geçersiz paket',packageId:typeof pending.pkg?.packageId==='string'?pending.pkg.packageId:'gecersiz'}),!pending.inspect&&!pending.report.errors.length?button('İnceledim, paketi yükle',async()=>{if(!parentUnlocked||pendingImport!==pending)return;const report=auditContent(pending.pkg,installedPackages());if(report.errors.length){notify('Paket yeniden denetimde hata verdi.');return}if(!confirm('Dil, cevap anahtarı ve yaş düzeyini inceleme sorumluluğunu üstleniyor musunuz? Bu onay uzman doğrulaması değildir.'))return;if(!parentUnlocked||pendingImport!==pending)return;state.packages.push({...pending.pkg,localReview:{acknowledged:true,at:new Date().toISOString()}});pendingImport=null;cancelContentHandoff();await save();render();notify(dbAvailable?'Paket yüklendi.':'Paket bu oturumda eklendi; kalıcı kayıt yapılamadı.')} ,'primary'):null,button('Denetim görünümünü kapat',()=>{pendingImport=null;cancelContentHandoff();render()},'ghost')):null,
 button('Başlangıç paketi örneğini indir',()=>download('okuma-seruvenim-ornek.json',starter),'ghost'),p('İçerik kataloğu bu sürümde uygulamayla birlikte gelir. Bağımsız çevrim içi senkronizasyon sonraki sürümde eklenecek.','muted small'));
}
function beginProfileDelete(pr){
 if(!parentUnlocked||!state.parentPin)return notify('Önce veli moduna giriş yapın.');
 if(!confirm(pr.name+' profili silinsin mi? Tüm öğrenci gelişim kayıtları da silinecek.'))return;
 deleteTarget=pr.id;view='parent-delete';render();
}
function profileDeleteScreen(){
 const pr=state.profiles.find(x=>x.id===deleteTarget);
 if(!pr){view='manage';render();return}
 const epoch=parentEpoch,id=pr.id;
 main.append(parentHeader('Profil silme onayı'),div('panel stack',div('notice',pr.name+' profilinin gelişim geçmişi, takvimi, bildirimleri ve rozetleri silinecek. Önce şifreli yedek almanız önerilir.'),p('Veli PIN’ini yeniden doğrulayın. Son onaydan önce hiçbir veri silinmez.','muted'),pinForm(false,()=>deleteProfileAfterPin(id,epoch),'PIN’i doğrula'),button('İptal et',()=>{deleteTarget=null;nav('manage')},'ghost')));
}
async function deleteProfileAfterPin(id,epoch){
 if(!parentUnlocked||parentEpoch!==epoch||deleteTarget!==id||view!=='parent-delete'||profileDeleteBusy)return;
 const pr=state.profiles.find(x=>x.id===id);if(!pr||!dbAvailable){notify('Kalıcı kayıt erişimi yok. Profil silinmedi.');return}
 if(!confirm('SON ONAY: '+pr.name+' profilini ve tüm kayıtlarını kalıcı olarak silmek istiyor musunuz?'))return;
 profileDeleteBusy=true;setUpdateInteractionLock(true);
 try{await saveQueue;if(!parentUnlocked||parentEpoch!==epoch||deleteTarget!==id||!dbAvailable)throw Error('Veli oturumu kapandı. Profil silinmedi.');
  const profiles=state.profiles.filter(x=>x.id!==id),nextState={...state,profiles,activeId:state.activeId===id?(profiles[0]?.id??null):state.activeId};
  await writeState(nextState);state=nextState;lockParent();view='profiles';render();notify('Profil silindi.');
 }catch(err){notify(err.message||'Profil silinemedi.')}finally{profileDeleteBusy=false;setUpdateInteractionLock(backupRestoreBusy||updateBusy||updateStatus.applying)}
}
function manage(){const pr=active();const name=h('input',{value:pr.name,maxlength:40,'aria-label':'Profil adı'});main.append(parentHeader('Profil yönetimi'),p('Veli PIN’i cihazdaki uygulama içi erişimi sınırlar.','muted'),div('panel stack',title('Profil düzenleme'),h('label',{},'Ad veya takma ad',name),button('Adı kaydet',()=>{if(!name.value.trim())return notify('Ad boş olamaz.');pr.name=name.value.trim().slice(0,40);save();render();notify('Profil güncellendi.')},'primary'),button('Bu profili sil',()=>beginProfileDelete(pr),'danger')),button('Veli paneline dön',()=>nav('parent'),'ghost'))}
function parentContent(){main.append(parentHeader('İçerik kütüphanesi'),contentManager(),button('Veli paneline dön',()=>nav('parent'),'ghost'))}
function parentBackup(){main.append(parentHeader('Yedekleme ve aktarım'),div('panel stack',title('Şifreli yedek al'),p('Profiller, ayarlar, adım geçmişi, Düzeltme Defteri, gözlemler ve paketler yedek dosyasında şifrelenir. Veli PIN’i yedeğe dahil edilmez.','muted'),badge('AES-256-GCM'),exportBackupPanel()),div('section panel stack',title('Yedekten geri yükle'),restorePicker()),button('Veli paneline dön',()=>nav('parent'),'ghost'))}
async function init(){let loadWarning='';try{const loaded=await loadCatalog(new URL('../../content/catalog.json',import.meta.url));builtinPackages=loaded.packages;starter=builtinPackages.find(p=>p.packageId==='os-starter-001')||builtinPackages[0];if(loaded.failures.length)loadWarning='Bazı içerik paketleri yüklenemedi.';}catch(err){try{const res=await fetch(new URL('../../content/starter.json',import.meta.url));if(!res.ok)throw Error('İçerik yüklenemedi.');starter=await res.json();const errors=validatePackage(starter);if(errors.length)throw Error(errors.join(' '));builtinPackages=[starter];loadWarning='İçerik kataloğu açılamadı; başlangıç paketi kullanılacak.';}catch(e){main.replaceChildren(h('h1',{},'İçerik yüklenemedi'),p(e.message),button('Yeniden dene',()=>location.reload()));return}}try{state=await readState()}catch{dbAvailable=false;state=freshState()}if(dbAvailable){try{const revised=await reviseKnownState(state);if(revised!==state){state=revised;await save();if(dbAvailable)loadWarning=(loadWarning?loadWarning+' ':'')+'Yüklü genişleme paketi güncellendi. Öğrenci geçmişi korundu.';}}catch{loadWarning='İçerik revizyonu tamamlanamadı; mevcut kayıtlar korundu.';}}
 if(dbAvailable&&state.profiles.some(pr=>!pr.correctionBook)){state.profiles.forEach(ensureNotebook);await save()}
 view=active()?'home':'profiles';render();if(loadWarning)notify(loadWarning);setupUpdates()}
init();
