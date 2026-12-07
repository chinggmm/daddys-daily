'use strict';
const CACHE='daddy-offline-20261207-v1';
const FILES=['/index.html','/config.js','/daddy-sync.js','/manifest.webmanifest','/app-icon-192.png','/app-icon-512.png','/apple-touch-icon.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{const c=await caches.open(CACHE);for(const path of FILES){const r=await fetch(path,{cache:'reload'});if(!r.ok||(/\.js$/.test(path)&&!/(javascript|ecmascript)/i.test(r.headers.get('content-type')||'')))throw new Error('Missing asset '+path);await c.put(path,r)}await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('daddy-offline-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{const req=event.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==self.location.origin)return;const home=req.mode==='navigate'&&(u.pathname==='/'||u.pathname==='/index.html');if(!home&&!FILES.includes(u.pathname))return;event.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(home?'/index.html':u.pathname);return hit||fetch(req)})())});
