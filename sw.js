/* مناجاة — Service Worker (كاش munajat-v8) — الصفحة الرئيسية: الشبكة أولًا (تحقّق خفيف) ثم الكاش عند الضعف أو انقطاع الإنترنت */
const V="munajat-v8";
const FILES=["./","index.html","manifest.webmanifest","icon-v5-192.png","icon-v5-512.png","icon-v5-512-maskable.png","tafsir-m.bin","tafsir-s.bin"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(async c=>{for(const u of FILES){try{await c.add(new Request(u,{cache:"reload"}))}catch(x){}}}))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("munajat")&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const isDoc=(r,u)=>r.mode==="navigate"||/\/(index\.html)?$/.test(u.pathname)||/\.webmanifest$/.test(u.pathname);
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==location.origin)return;
if(isDoc(r,u)){
 e.respondWith((async()=>{
  const c=await caches.open(V),hit=await c.match(r,{ignoreSearch:true});
  const base=u.origin+u.pathname;
  const fresh=fetch(base,{cache:"no-cache",credentials:"same-origin"}).then(async res=>{
   if(res&&res.ok){try{await c.put(base,res.clone());if(/\/$/.test(u.pathname))await c.put(base+"index.html",res.clone())}catch(x){}}
   return res}).catch(()=>null);
  const slow=new Promise(ok=>setTimeout(()=>ok(null),hit?5000:25000));
  const first=await Promise.race([fresh,slow]);
  if(first&&first.ok)return first;
  if(hit){e.waitUntil(fresh);return hit}
  return (await fresh)||new Response("",{status:504})
 })());return}
e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r,{ignoreSearch:true});
const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}).catch(()=>null);
if(hit){if(!/\.(bin|png)$/.test(r.url))e.waitUntil(net);return hit}
return (await net)||new Response("",{status:504})}))});
