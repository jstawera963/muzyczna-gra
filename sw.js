const CACHE='muzyczna-gra-v4';
const FILES=['./','./index.html','./style.css','./app.js','./tracks.json','./manifest.json'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('muzyczna-gra-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{if(event.request.url.includes('cdn.jsdelivr.net'))return;event.respondWith(caches.match(event.request).then(response=>response||fetch(event.request)));});
