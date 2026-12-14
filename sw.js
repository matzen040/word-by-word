// Offline-Speicher: App-Dateien sichern, damit die App auch ohne Internet startet.
// Die Seite selbst wird online immer frisch vom Server geladen (an jedem Zwischenspeicher vorbei), offline aus dem Speicher.
const C='raetsel-v39',FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
const put=(req,res)=>{if(res&&res.ok){const copy=res.clone();caches.open(C).then(c=>c.put(req,copy))}return res};
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET')return;
  if(new URL(q.url).pathname.endsWith('version.txt'))return; // Versionsprüfung immer direkt übers Netz
  if(q.mode==='navigate'){
    e.respondWith(fetch(q.url,{cache:'no-store',credentials:'same-origin'}).then(r=>put('index.html',r)).catch(()=>caches.match('index.html').then(r=>r||caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(q).then(r=>r||fetch(q).then(res=>put(q,res))));
});
