"use strict";
const CACHE_NAME="pwa-turbo-merge-vmydgg3j7";
const APP_FILES=["./","./index.html","./manifest.json","./icon-192.png","./icon-512.png"];
self.addEventListener("install",event=>{
 event.waitUntil(
  caches.open(CACHE_NAME)
   .then(cache=>cache.addAll(APP_FILES))
   .then(()=>self.skipWaiting())
 );
});
self.addEventListener("activate",event=>{
 event.waitUntil(
  caches.keys()
   .then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key))))
   .then(()=>self.clients.claim())
 );
});
self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET")return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;

 if(request.mode==="navigate"||url.pathname.endsWith("/index.html")||url.pathname.endsWith("/")){
  event.respondWith(
   fetch(new Request(request,{cache:"no-store"})).then(response=>{
    if(response&&response.ok){
     const copy=response.clone();
     caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));
    }
    return response;
   }).catch(()=>caches.match(request).then(cached=>cached||caches.match("./index.html")))
  );
  return;
 }
 event.respondWith(
  caches.match(request).then(cached=>{
   if(cached)return cached;
   return fetch(request).then(response=>{
    if(response.ok&&response.type==="basic"){
     const copy=response.clone();
     caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));
    }
    return response;
   });
  })
 );
});
self.addEventListener("message",event=>{
 if(event.data&&event.data.type==="SKIP_WAITING")self.skipWaiting();
});
