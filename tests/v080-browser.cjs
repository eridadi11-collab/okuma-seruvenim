// Optional browser test. Launch npm start first, then run this file with Playwright.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:1024,height:600},hasTouch:true});
 const page=await ctx.newPage(),errors=[];
 const url=process.env.TEST_URL||'http://127.0.0.1:8080';
 page.on('pageerror',e=>{console.log(e);errors.push(e.message)});page.on('dialog',d=>d.accept());
 page.setDefaultTimeout(4500);
 const click=name=>page.getByRole('button',{name,exact:typeof name==='string'}).click();
 const input=label=>page.getByLabel(label,{exact:true});
 const snap=async name=>{if(process.env.SCREEN_DIR)await page.screenshot({path:process.env.SCREEN_DIR+'/'+name+'.png',animations:'disabled'})};
 const has=s=>page.getByText(s,{exact:true}).first().waitFor();
 const pin=async()=>{await input('Veli PIN’i').fill('021456')};
 const layout=async()=>{assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('.lab-actions button')].every(e=>e.getBoundingClientRect().bottom<=innerHeight+1)))};
 try{
 await page.goto(url);await input('Profil adı').fill('Örnek');await click('Profili oluştur');
 await click('Atölyeleri aç');await snap('library');await click('Afiş ve Tabela Atölyesi');await snap('guide');
 await click('Öğreticiyi atla');await click('Tura başla');await has('BURSLULUK');await snap('sign');await layout();
 assert.equal(await page.locator('.lab-choice').count(),0);
 await click('Veli gözlemi');await input('Yeni veli PIN’i').fill('021456');await input('PIN’i tekrar gir').fill('021456');
 await click('PIN oluştur ve gözlemi aç');await input('İlk okuduğu sözcük').fill('BURSSUZLUK');await input('Gözlem sonucu').selectOption('ack');
 await snap('form');await click('Gözlemi kaydet');await click('Okudum, soruyu göster');await snap('options');await layout();
 await click('Bursluluk sınavı');await click('Kontrol et');await has('Doğru!');await click('← Atölye menüsü');await click('← Atölyeler');
 await click('Serüvenim');await click('Düzeltme Defteri');await click('Birlikte oku');
 await click('Veli gözlemi');await pin();await click('Gözlemi aç');await input('Gözlem sonucu').selectOption('model');
 await click('Gözlemi kaydet');await click('Deftere dön');assert.equal(await page.locator('.book-status.closed').count(),1);
 await click('Veli');await pin();await click('Giriş yap');await click(/Haftalık okuma raporu/);
 await snap('report');await click('Gözlem ekle');await input('Yazılı sözcük').fill('MUTLULUK');
 await input('İlk okuduğu sözcük').fill('MUTSUZLUK');await input('Gözlem sonucu').selectOption('prompt');await input('Deneme sayısı').fill('3');
 await click('Gözlemi kaydet');await has('MUTLULUK');
 await input('Gözlem alanı').selectOption('all');await has('İlk okuduğu sözcük • BURSSUZLUK');
 await click('Önceki hafta');assert.equal(await page.locator('.week-log').count(),0);await click('Sonraki hafta');
 assert.equal(await page.locator('.week-log').count(),3);
 await page.setViewportSize({width:360,height:640});await layout();await snap('mobile-report');
 await click(/Veli modundan çık/);await click('Atölyeleri aç');await click('Ek Dedektifi');await click('Öğreticiyi atla');await click('Tura başla');
 await click('Eki göster');await has('lu');await snap('affix');await layout();
 await click('İpucunu kaldır');await click('Okudum, soruyu göster');await click('Tuz katılmamış.');await click('Kontrol et');await snap('mobile-result');await layout();
 await click('Tekrar dene');await click('Tuz katılmış.');await click('Kontrol et');await has('Düzeltildi!');
 await page.setViewportSize({width:800,height:1100});
 if(!url.startsWith('file:')){await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await ctx.setOffline(true)}
 await page.reload();await has('Merhaba, Örnek!');await click('Atölyeleri aç');await click('Afiş ve Tabela Atölyesi');
 await click('Tura başla');await has('TUZSUZ EKMEK');await snap('portrait');
 await click('← Atölye menüsü');await click('← Atölyeler');await click('Veli');await pin();await click('Giriş yap');await click(/Haftalık okuma raporu/);
 assert.equal(await page.locator('.week-log').count(),3);await snap('full-report');
 await page.evaluate(()=>{window.print=()=>{window.reportPrinted=document.querySelector('.week-shell details')?.open;window.dispatchEvent(new Event('afterprint'))}});
 await click(/Raporu yazdır/);assert.equal(await page.evaluate(()=>window.reportPrinted),true);
 assert.equal(await page.locator('.week-log').count(),3);
 assert.deepEqual(errors,[]);console.log('PASS',url);
 }catch(err){await snap('error');console.error((await page.locator('main').innerText()).slice(-450));throw err}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
