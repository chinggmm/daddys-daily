'use strict';
const CACHE = 'daddy-offline-20261208-garden-safe-v17';
const ASSETS = ['/config.js','/daddy-sync.js','/manifest.webmanifest','/app-icon-192.png','/app-icon-512.png','/apple-touch-icon.png'];
const HOME = '/';
// Reconstruct cached navigation responses so redirected responses are never
// returned to a navigation whose redirect mode is manual.
async function cleanHTML(r) {
  if (!r.ok || !/text\/html/i.test(r.headers.get('content-type') || '')) throw new Error('Invalid home response');
  const h = new Headers(r.headers);
  h.delete('content-encoding'); h.delete('content-length');
  return new Response(await r.arrayBuffer(), {status:200, headers:h});
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.put(HOME, await cleanHTML(await fetch(HOME,{cache:'reload',redirect:'follow'})));
  for (const path of ASSETS) {
    const r = await fetch(path,{cache:'reload'});
    if (!r.ok || (/\.js$/.test(path) && !/(javascript|ecmascript)/i.test(r.headers.get('content-type') || ''))) throw new Error('Missing asset '+path);
    await c.put(path,r);
  }
  for(const path of ['/garden.js','/garden.css']) { try {const r=await fetch(path+'?v=17',{cache:'reload'});if(r.ok && !/text\/html/i.test(r.headers.get('content-type')||''))await c.put(path,r);}catch(e){} }
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('daddy-offline-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const req=e.request, u=new URL(req.url);
  if(req.method!=='GET'||u.origin!==self.location.origin) return;
  const home=req.mode==='navigate' && (u.pathname==='/'||u.pathname==='/index.html');
  if(home) {
    e.respondWith((async()=>{
      try {
        const r=await fetch(req);
        if(r.type==='opaqueredirect'||r.ok) return r;
        throw new Error('HTTP '+r.status);
      } catch(err) {
        const hit=await caches.match(HOME,{cacheName:CACHE});
        if(hit) return hit;
        return new Response('Daddy’s Daily: กรุณาเชื่อมต่ออินเทอร์เน็ตเพื่อโหลดแอปครั้งแรก',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
      }
    })());
  } else if((ASSETS.includes(u.pathname)||['/garden.js','/garden.css'].includes(u.pathname))) {
    e.respondWith((async()=>{
      try { const r=await fetch(req); if(r.ok)return r; throw new Error('HTTP '+r.status); }
      catch(err){ return (await caches.match(u.pathname,{cacheName:CACHE})) || Response.error(); }
    })());
  }
});
