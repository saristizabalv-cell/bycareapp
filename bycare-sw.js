/* Guarda la aplicación en el celular para usarla sin conexión */
const CACHE='bycare-cbe782ec5e';
const ARCHIVOS=["bycareapp.html", "bycare-manifest.json", "bycare-192.png", "bycare-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARCHIVOS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('bycare-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
/* la página: primero internet (máx. 3 s) para recibir cambios; si no hay, la copia guardada */
async function pagina(req){
 const c=await caches.open(CACHE);
 try{const r=await Promise.race([fetch(req),new Promise((_,no)=>setTimeout(()=>no(new Error('lento')),3000))]);
  if(!r.ok)throw new Error(r.status);if(!r.redirected)await c.put('bycareapp.html',r.clone());return r}
 catch(_){return (await c.match('bycareapp.html'))||Response.error()}}
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 if(r.mode==='navigate'){const raiz=new URL(self.registration.scope).pathname;if(u.pathname===raiz+'bycareapp.html')e.respondWith(pagina(r));return}
 e.respondWith(caches.open(CACHE).then(c=>c.match(r)).then(m=>m||fetch(r)))});
