// Headless DOM-contract test: validates rendering logic and state transitions,
// not actual CSS layout. Run browser.cjs on a real Chromium for visual checks.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
class MockNode {
 constructor(tag=''){this.tagName=tag;this.children=[];this.attrs={};this.style={setProperty(){}};this.dataset={};this.classList={toggle(){return true}};this.listeners={};}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,fn){this.listeners[k]=fn}
 querySelector(){return null}
 get textContent(){return this.children.map(n=>n instanceof MockNode?n.textContent:String(n??'')).join(' ')}
 set textContent(v){this.children=[v]}
}
test('öğrenci ekranları, kategori geçişleri, öğretici tekrar ve veli ekranları oluşturuluyor',()=>{
 const nodes=Object.fromEntries(['#main','#header','#footer','#notice','meta[name=theme-color]'].map(k=>[k,new MockNode(k)]));
 const document={querySelector:k=>nodes[k],documentElement:new MockNode('html'),body:new MockNode('body'),createElement:t=>new MockNode(t),createElementNS:(ns,t)=>{let n=new MockNode(t);n.namespaceURI=ns;return n},createTextNode:t=>String(t),addEventListener(){}};
 const files=['registry','language','validator','quality','catalog','progress','backup','parent','achievements','feedback','calendar','update'].map(f=>'src/engines/'+f+'.js').concat(['src/storage/db.js','src/core/main.js']);
 const source=files.map(f=>readFileSync(new URL('../'+f,import.meta.url),'utf8').replace(/^import[^\n]+\n/gm,'').replace(/\bexport (?=(const|function|async function|class)\b)/g,'')).join('\n').split('async function init(){')[0];
 const starter=JSON.parse(readFileSync(new URL('../content/starter.json',import.meta.url),'utf8'));
 const pilotData=JSON.parse(readFileSync(new URL('../content/pilot-001.json',import.meta.url),'utf8'));
 const context={document,Node:MockNode,assert,starterData:starter,pilotData,crypto:globalThis.crypto,performance,structuredClone,matchMedia:()=>({matches:false,addEventListener(){}}),window:{scrollTo(){}},confirm:()=>true,requestAnimationFrame:()=>{},setTimeout:()=>0,clearTimeout:()=>{}};
 runInNewContext(source+`
 starter=starterData;builtinPackages=[starter,pilotData];dbAvailable=false;const profile=newProfile('Test');state.profiles.push(profile);state.activeId=profile.id;
 render();assert.ok(main.textContent.includes('Keşif alanlarım'));
 assert.ok(header.textContent.includes('v0.2.1'));
 openGroup('meaning');assert.ok(main.textContent.includes('Hikâye Serüveni'));assert.ok(!main.textContent.includes('Kelime Dedektifi'));
 nav('modules');for(const m of MODULES)assert.ok(main.textContent.includes(m.title));
 startModule('word');assert.ok(main.textContent.includes('HEDEF SÖZCÜK'));
 const a=session.list[0],wrong=a.options.findIndex((_,i)=>i!==a.answer);
 submitDigital(false,wrong,{response:a.options[wrong]});
 assert.ok(main.textContent.includes('Birlikte inceleyelim!'));assert.ok(main.textContent.includes('Tekrar dene'));
 assert.equal(profile.events.length,1);retry();assert.equal(session.feedback,null);
 submitDigital(true,a.answer,{response:a.options[a.answer]});
 assert.equal(profile.events.length,1);assert.equal(profile.events[0].correct,false);assert.ok(main.textContent.includes('İşte oldu!'));
 next();assert.equal(session.firstRecorded,false);
 nav('adventure');assert.ok(main.textContent.includes('Rozet koleksiyonum'));assert.ok(main.textContent.includes('Keşfettiğin etkinlikler'));assert.ok(main.textContent.includes('Keşif haritam'));assert.ok(main.textContent.includes('Son 7 günüm'));nav('calendar');assert.ok(main.textContent.includes('Çalışma Takvimi'));assert.ok(main.textContent.includes('1 çalışma günü'));
 nav('settings');assert.ok(main.textContent.includes('Tema ön izlemesi'));assert.ok(main.textContent.includes('48 seçenek'));assert.ok(main.textContent.includes('Güncellemeleri kontrol et'));assert.ok(!header.textContent.includes('Güncelle'));updateStatus={ready:true,checking:false,applying:false};render();assert.ok(header.textContent.includes('Güncelle'));startModule('word');assert.ok(!header.textContent.includes('Güncelle'));nav('settings');
 nav('parent');assert.ok(main.textContent.includes('Veli PIN’i oluşturun'));parentUnlocked=true;render();
 assert.ok(main.textContent.includes('Veli paneli'));view='progress';render();assert.ok(main.textContent.includes('Gelişim analizi'));view='manage';render();assert.ok(main.textContent.includes('İçerik kütüphanesi'));assert.ok(main.textContent.includes('107'));pendingImport={pkg:pilotData,report:auditContent(pilotData,installedPackages()),inspect:false};render();assert.ok(!main.textContent.includes('İnceledim, paketi yükle'));
 `,context);
});
