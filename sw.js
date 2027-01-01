// Réseau d'abord, copie locale si le réseau manque. Change le numéro pour vider l'ancienne copie.
const C='voreppe-18',F=['./','index.html','style.css','app.js','contenu.json','info-flash.txt','manifest.webmanifest','icons/vallee-192.png','icons/vallee-512.png',
  ...['index.html','leaflet.css','leaflet.js','MarkerCluster.css','leaflet.markercluster.js','lieux.json','pistes.json','cyclo.json','transports.json','isere.json','capv.json','parkings.json','velo.json','randos.json'].map(f=>'carte/'+f)];
// Fonds de carte IGN déjà vus : gardés à part, les plus anciens partent au-delà de MAX
const T='tuiles-ign',MAX=400;let n=0;
async function tuile(e){const c=await caches.open(T).catch(()=>null),x=await c?.match(e.request);if(x)return x;
  const r=await fetch(e.request);
  if(r.ok&&c){const y=r.clone();e.waitUntil(c.put(e.request,y).then(async()=>{if(++n%20)return;const k=await c.keys();await Promise.all(k.slice(0,Math.max(0,k.length-MAX)).map(q=>c.delete(q)))}).catch(()=>{}))}
  return r}
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('voreppe-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(u.hostname==='data.geopf.fr')return e.respondWith(tuile(e));
  if(u.origin!==location.origin)return;
  // no-cache : GitHub Pages laisse le navigateur garder un fichier 10 minutes, on redemande donc toujours s'il a changé
  e.respondWith(fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,y)))}return x}).catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==='navigate'?caches.match('index.html'):Response.error()))))});
importScripts('notifs.js');F.push('notifs.js','icons/badge-96.png');
// Notifications : le téléphone réveille l'appli quand il veut (Chrome sur Android, appli installée), elle vérifie puis se rendort
self.addEventListener('periodicsync',e=>{if(e.tag==='notifs')e.waitUntil(NOTIFS.verifier(self.registration))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL('./#'+(e.notification.data?.h||'accueil'),self.registration.scope).href;
  e.waitUntil((async()=>{const [c]=await self.clients.matchAll({type:'window'});
    if(c)try{await c.focus();await c.navigate(u);return}catch{}
    await self.clients.openWindow(u)})())});
