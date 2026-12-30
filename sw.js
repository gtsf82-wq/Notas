// Cache para funcionar sem ligação. Ao alterar ficheiros, muda o número da versão.
const V="notas-1.0.7";
const CORE=["./","index.html","app.js","app2.js","manifest.webmanifest","icon.svg"];
const C="https://cdnjs.cloudflare.com/ajax/libs/";
const LIBS=[C+"pdf.js/3.11.174/pdf.min.js",C+"pdf.js/3.11.174/pdf.worker.min.js",C+"pdf-lib/1.17.1/pdf-lib.min.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(CORE.map(u=>fetch(new Request(u,{cache:"reload"})).then(r=>{if(!r.ok)throw 0;return c.put(u,r)})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("notas-")&&x!==V&&x!=="notas-libs").map(x=>caches.delete(x)))).then(()=>self.clients.claim()).then(()=>caches.open("notas-libs").then(c=>Promise.all(LIBS.map(u=>c.match(u).then(h=>h||c.add(u)).catch(()=>{}))))))});
self.addEventListener("fetch",e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=="GET"||!u.protocol.startsWith("http"))return;
 if(u.origin!==location.origin){e.respondWith(caches.match(r.url).then(h=>h||fetch(r).then(res=>{if(res.ok||res.type==="opaque"){const cp=res.clone();caches.open("notas-libs").then(c=>c.put(r.url,cp))}return res})));return}
 e.respondWith(fetch(new Request(r,{cache:"no-cache"})).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||(r.mode==="navigate"?caches.match("index.html"):Response.error()))))});
