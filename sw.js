const CACHE_NAME='smart-pos-v36';
const CORE=['./','./index.html','./manifest.json','./icons/app-icon.svg','./qrcode.min.js'];
const CDN=[
 'https://cdn.tailwindcss.com',
 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js',
 'https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js',
 'https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Noto+Sans+Devanagari:wght@400;600;700;800&display=swap'
];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE_NAME);
 for(const url of CORE){try{const response=await fetch(url,{cache:'reload'});if(response.ok)await cache.put(url,response);}catch(e){}}
 for(const url of CDN){try{const response=await fetch(url,{mode:'cors',cache:'reload'});if(response.ok)await cache.put(url,response);}catch(e){}}
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith('smartretail-pos-')&&k!==CACHE_NAME).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(req.mode==='navigate'){
  event.respondWith((async()=>{
   try{const response=await fetch(req);if(response&&response.ok){const cache=await caches.open(CACHE_NAME);await cache.put('./index.html',response.clone());}return response;}
   catch(e){return (await caches.match(req))||(await caches.match('./index.html'))||Response.error();}
  })());
  return;
 }
 event.respondWith((async()=>{
  const cached=await caches.match(req);
  if(cached)return cached;
  try{
   const response=await fetch(req);
   if(response&&response.ok){const cache=await caches.open(CACHE_NAME);await cache.put(req,response.clone());}
   return response;
  }catch(e){return Response.error();}
 })());
});