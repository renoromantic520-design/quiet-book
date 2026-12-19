// Bump this version when publishing edits to static assets.
const family='peach-book:'+self.registration.scope+':';
const current=family+'4';
const root=self.registration.scope;
const files=['./','./index.html','./css/style.css','./js/app.js','./js/audio.js','./js/svg-assets.js',
  './data/wardrobe.json','./manifest.json','./assets/icon-180.png','./assets/icon-192.png','./assets/icon-512.png'];
async function cacheWardrobe(cache,catalog) {
  const extras=new Set(catalog.flatMap(i=>[i.src,i.backSrc,i.thumb]).filter(Boolean));
  await Promise.all([...extras].map(async src=>{
    const url=new URL(src,root);
    if(url.href.startsWith(root)) {
      if(await cache.match(url)) return;
      try { await cache.add(new Request(url,{cache:'reload'})); }
      catch { /* A missing optional item must not prevent the base game installing. */ }
    }
  }));
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(current);
  await cache.addAll(files.map(file=>new Request(new URL(file,root),{cache:'reload'})));
  const catalog=await (await cache.match(new URL('./data/wardrobe.json',root))).json();
  await cacheWardrobe(cache,catalog);
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()) if(key.startsWith(family)&&key!==current) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(root)) return;
  // A JSON-only wardrobe update should become visible on the next online visit.
  if(request.url===new URL('./data/wardrobe.json',root).href) {
    const fresh=(async()=>{
      const cache=await caches.open(current);
      try {
        const response=await fetch(request,{cache:'no-cache'});
        if(response.ok) {
          const items=await response.clone().json();
          if(Array.isArray(items)) {
            await cache.put(request,response.clone());
            return {response,items,cache};
          }
        }
      } catch { /* Fall back to the last complete catalog offline. */ }
      return {response:await cache.match(request)};
    })();
    event.respondWith(fresh.then(result=>result.response));
    event.waitUntil(fresh.then(({items,cache})=>items&&cacheWardrobe(cache,items)));
    return;
  }
  event.respondWith((async()=>{
    const cache=await caches.open(current);
    const hit=await cache.match(request,{ignoreSearch:true});
    if(hit) return hit;
    try {
      const response=await fetch(request);
      if(response.ok&&response.type==='basic'&&request.destination==='image')
        await cache.put(request,response.clone()).catch(()=>{});
      return response;
    } catch {
      return request.mode==='navigate'?cache.match(new URL('./index.html',root)):Response.error();
    }
  })());
});
