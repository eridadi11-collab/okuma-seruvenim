const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});try{
const ctx=await b.newContext({viewport:{width:800,height:1100}}),page=await ctx.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
const click=async(name)=>page.getByRole('button',{name,exact:typeof name==='string'}).click();
const heading=async(name)=>page.getByRole('heading',{name,exact:true}).waitFor();
await page.goto(process.env.TEST_URL||'http://localhost:8080');
await page.getByRole('textbox',{name:'Profil adı'}).fill('Günlük test');await click('Profili oluştur');await heading('Merhaba, Günlük test!');
await click('Günlük Serüvenim');await heading('Günlük Serüvenim');assert.equal(await page.locator('.daily-group').count(),3);
assert.equal(await page.getByRole('progressbar').getAttribute('aria-valuemax'),'12');
for(const [width,height] of [[390,844],[800,1100],[1024,600]]){await page.setViewportSize({width,height});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
await click('İlk çalışmaya başla');await heading('Kelime Dedektifi');const first=await page.locator('.target-word').innerText();await click(first);await click('← Günlük serüven');
assert.equal(await page.getByRole('progressbar').getAttribute('aria-valuenow'),'1');
await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await page.reload();await heading('Merhaba, Günlük test!');
await click('Günlük Serüvenim');assert.equal(await page.getByRole('progressbar').getAttribute('aria-valuenow'),'1');
await click('Kaldığım yerden devam et');assert.notEqual(await page.locator('.target-word').innerText(),first);
for(let i=0;i<3;i++){const target=await page.locator('.target-word').innerText();await click(target);await click(i===2?'Serüveni tamamla':/Sonraki adım/)}
await heading('Serüven tamamlandı!');await click('Günlük serüvenime dön');assert.equal(await page.getByRole('progressbar').getAttribute('aria-valuenow'),'4');
await page.getByRole('button',{name:'Kaldığım yerden devam et',exact:true}).click();
for(let group=0;group<2;group++){
 for(let i=0;i<4;i++){await page.locator('.question-workspace .answer').first().click();await click(i===3?'Serüveni tamamla':/Sonraki adım/)}
 await click('Günlük serüvenime dön');if(group===0)await click('Kaldığım yerden devam et')
}
assert.equal(await page.getByRole('progressbar').getAttribute('aria-valuenow'),'12');await page.getByText('Bugünkü serüven tamamlandı!',{exact:true}).waitFor();
await click('Veli');await page.getByLabel('Yeni veli PIN’i',{exact:true}).fill('123456');await page.getByLabel('PIN’i tekrar gir',{exact:true}).fill('123456');await click('PIN oluştur ve giriş yap');await click(/Gelişim raporları/);await heading('Uyarlanabilir Öğrenme');await page.getByText('Bugünkü çalışma planı',{exact:true}).waitFor();
await click(/Veli modundan çık/);await page.evaluate(()=>navigator.serviceWorker.ready);await ctx.setOffline(true);await page.reload();await heading('Merhaba, Günlük test!');await click('Günlük Serüvenim');assert.equal(await page.getByRole('progressbar').getAttribute('aria-valuenow'),'12');
assert.deepEqual(errors,[]);console.log('Daily browser: responsive tablet/phone, daily plan, resume after reload, completion, parent explanation, offline reload — PASS');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
