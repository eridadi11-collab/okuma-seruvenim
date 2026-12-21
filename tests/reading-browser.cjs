// Run with npm start and Playwright. Set TEST_URL, CHROMIUM_PATH, SCREEN_DIR as needed.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:1024,height:600},hasTouch:true,acceptDownloads:true});
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 page.on('dialog',d=>d.accept());
 page.setDefaultTimeout(3500);
 const url=process.env.TEST_URL||'http://localhost:8080';
 const click=name=>page.getByRole('button',{name,exact:typeof name==='string'}).click();
 const field=label=>page.getByLabel(label,{exact:true});
 const text=s=>page.getByText(s,{exact:true}).first().waitFor();
 const shot=async(name)=>{if(process.env.SCREEN_DIR)await page.screenshot({path:process.env.SCREEN_DIR+'/'+name+'.png',animations:'disabled'})};
 const state=()=>page.evaluate(()=>new Promise((resolve,reject)=>{const db=indexedDB.open('okuma-seruvenim');db.onsuccess=()=>{const x=db.result.transaction('state').objectStore('state').get('app');x.onsuccess=()=>{resolve(x.result.profiles[0]);db.result.close()};x.onerror=reject}}));
 const layout=async(tag)=>{
  const r=await page.evaluate(()=>{
   const q=s=>document.querySelector(s),rect=s=>q(s).getBoundingClientRect(),work=q('.ws-workspace');
   const acts=[...document.querySelectorAll('.lab-actions button')].map(el=>el.getBoundingClientRect());
   return {width:innerWidth,height:innerHeight,scroll:document.documentElement.scrollWidth-innerWidth,
    overflow:work.scrollHeight-work.clientHeight,
    x:work.scrollWidth-work.clientWidth,
    inside:acts.every(a=>a.top>=0&&a.bottom<=innerHeight+1&&a.right<=innerWidth+1),
    separate:rect('.ws-workspace').bottom<=rect('.lab-foot').top,
    footer:rect('.lab-foot').top,first:rect('.ws-workspace').top};
  });
  assert.ok(r.inside&&r.separate&&r.scroll<=1&&r.x<=1,tag+JSON.stringify(r));
  console.log(tag,r.width,r.height,'internalScroll',r.overflow);
  return r;
 };
 try {
 await page.goto(url);
 await field('Profil adı').fill('Deniz');await click('Profili oluştur');await text('v0.7.2');
 await click('Atölyeleri aç');await shot('workshops');await click('Kendimi Kontrol Ediyorum');
 await text('Öğretici · 1 / 5');await shot('guide');await click('Öğreticiyi atla');await shot('menu');
 await click('Karışık tur');await layout('first');await shot('first');
 assert.equal(await page.locator('mark').count(),0);
 await click('Hece ipucu');assert.equal(await page.locator('.lab-focus mark').textContent(),'sin');
 await shot('hint');await click('İpucunu kaldır');await click('Kelimeyi büyüt');await text('bahçesi');
 await click('İpucunu kaldır');assert.equal(await page.locator('.lab-segment').count(),0);
 await click('Veli gözlemi');await field('Yeni veli PIN’i').fill('321654');await field('PIN’i tekrar gir').fill('321654');
 await click('PIN oluştur ve gözlemi aç');await field('Gözlem sonucu').selectOption('prompt');await field('Deneme sayısı').fill('3');
 await shot('observation');await click('Gözlemi kaydet');await text('Gözlem kaydedildi');
 await click('Yeni cümleye geç');await text('Evin bahçesinde iki kedi uyuyordu.');await layout('transfer');await shot('transfer');
 assert.equal(await page.locator('mark').count(),0);
 await click('Veli gözlemi');await field('Veli PIN’i').fill('321654');await click('Gözlemi aç');
 await field('Gözlem sonucu').selectOption('pending');await field('Deneme sayısı').fill('2');await click('Gözlemi kaydet');
 await click('Evin bahçesinde');await click('Kanıtı bul');await shot('proof');await click('iki kedi');await click('Kontrol et');
 await text('Yanıtın doğru. Kanıtı yeniden incele.');await shot('wrong');
 await click('Tekrar dene');await click('Evin bahçesinde');await click('Kanıtı bul');
 await click('Evin bahçesinde');await click('Kontrol et');await text('Düzeltildi!');await click('Sonraki adım');
 const before=await layout('robot');await shot('robot');
 await click('kırmızı');await click('Kontrol et');await text('Doğru!');const after=await layout('robot-result');assert.equal(before.footer,after.footer);
 await click('Sonraki adım');await layout('part');await click('sen');await click('Kontrol et');await click('Sonraki adım');
 await layout('match');await click('Elif topu tuttu.');await click('Kontrol et');await click('Sonraki adım');
 await layout('sense');await click('Yön değişti.');await click('Kontrol et');await click('Turu bitir');
 await text('3 / 5 ilk yanıtta doğru');await click('Düzeltme Defteri');await shot('notebook');
 assert.equal(await page.locator('.book-card').count(),2);
 await click('Tekrar çöz');await click('sin');await click('Kontrol et');await text('Düzeltildi!');await click('Deftere dön');
 assert.equal(await page.locator('.book-card').count(),3);
 await click(/Tekrar edilmeli/);await click('Birlikte oku');await click('Veli gözlemi');await field('Veli PIN’i').fill('321654');await click('Gözlemi aç');
 await field('Gözlem sonucu').selectOption('self');await click('Gözlemi kaydet');await click('Deftere dön');
 assert.equal(await page.locator('.book-card').count(),4);
 await page.reload();await text('Merhaba, Deniz!');
 const pr=await state();assert.equal(pr.events.length,0);assert.equal(pr.readingLab.attempts.length,5);
 assert.equal(pr.readingLab.observations.length,3);assert.equal(pr.readingLab.observations[0].attempt,3);
 assert.equal(pr.correctionBook.cards.length,4);assert.ok(pr.correctionBook.cards.every(c=>c.fixedAt));
 await click('Serüvenim');await shot('journey');await click('Düzeltme Defteri');await shot('fixed');
 await click('Veli');await field('Veli PIN’i').fill('321654');await click('Giriş yap');await click(/Gelişim raporları/);
 await page.locator('.lab-report summary').click();await page.getByText(/Genel uyarıyla düzeltti/).waitFor();
 await click(/Veli modundan çık/);await click('Ayarlar');await page.getByRole('checkbox',{name:'Koyu mod'}).check();
 await click('Lavanta');await field('Yazı boyutu').selectOption('xlarge');await click('Ana sayfa');
 await click('Atölyeleri aç');await click('Kendimi Kontrol Ediyorum');await click('Kendi Okumamı Kontrol Ediyorum');
 for(const [width,height] of [[1024,600],[1280,800],[800,1100],[390,844],[360,640],[844,390]]){
  await page.setViewportSize({width,height});await layout('large dark');await shot('dark'+width);
 }
 await page.setViewportSize({width:800,height:1100});
 if(!url.startsWith('file:')){
  await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await ctx.setOffline(true);await page.reload();await text('Merhaba, Deniz!');await click('Atölyeleri aç');
  await click('Kendimi Kontrol Ediyorum');await click('Yanlış Okuyan Robot');await layout('offline');
 }
 assert.deepEqual(errors,[]);console.log('PASS',url);
 }catch(e){await shot('error');console.error((await page.locator('#main').innerText()).slice(0,550));throw e}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
