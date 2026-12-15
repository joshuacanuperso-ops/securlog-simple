const P='securlog-simple-',C=P+'v35',A=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','logo.png'];
// Bibliothèques gardées dès la première visite : l'application démarre ensuite sans réseau
const X=["https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js","https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js","https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js","https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(async c=>{await c.addAll(A);await Promise.allSettled(X.map(u=>c.add(new Request(u,{mode:'cors',credentials:'omit'}))))}).then(()=>self.skipWaiting())));
// Efface seulement les anciens caches de cette application (plusieurs sites peuvent partager la même adresse GitHub)
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!=C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  // données Firebase et tuiles de la carte : jamais interceptées
  if(e.request.method!='GET'||u.hostname.endsWith('googleapis.com')||u.hostname.endsWith('firebaseio.com')||/openstreetmap\.(org|fr)$|arcgisonline\.com$|opentopomap\.org$/.test(u.hostname))return;
  const same=u.origin==location.origin;
  e.respondWith(fetch(same?u.href:e.request,same?{cache:'no-cache'}:undefined).then(r=>{if(r.ok){const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{}))}return r}).catch(async()=>{
    const c=await caches.open(C);return await c.match(e.request,{ignoreVary:true})||(e.request.mode=='navigate'?await c.match('index.html'):null)||Response.error()}));
});
// Toucher une notification ouvre SecurLog
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(x=>x.url.startsWith(self.registration.scope));return c?c.focus():clients.openWindow('./')}))});
