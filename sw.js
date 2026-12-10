const CACHE='os-v0.1.3';
const URLS=['./','./index.html','./manifest.webmanifest','./assets/icon.svg','./src/ui/style.css','./src/core/main.js','./src/engines/registry.js','./src/engines/language.js','./src/engines/validator.js','./src/engines/progress.js','./src/engines/backup.js','./src/engines/parent.js','./src/storage/db.js','./content/starter.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(URLS))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('os-v')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin||!e.request.url.startsWith(self.registration.scope))return;e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request).catch(()=>e.request.mode==='navigate'?caches.match('./index.html'):Response.error())))});
