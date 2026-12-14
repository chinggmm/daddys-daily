'use strict';
const CACHE = 'daddy-offline-20261214-v69.7.2-inline-calendar';
const ASSETS = ['/health-calendar.js','/health-calendar.css','/reward-bridge.js','/config.js','/world-v22.js','/world-v23.js','/daddy-sync.js','/manifest.webmanifest','/app-icon-192.png','/app-icon-512.png','/apple-touch-icon.png','/kitchen-v692.webp','/flowers.webp','/pond.webp','/map-color.webp','/gym.webp','/pose-sit.webp','/pose-cook.webp','/pose-lift.webp','/pose-helper.webp','/pose-water.webp','/pose-kid-sit.webp','/kitchen-collection/scene1.webp','/kitchen-collection/scene2.webp','/kitchen-collection/scene3.webp','/kitchen-collection/scene4.webp','/kitchen-collection/scene5.webp','/kitchen-collection/scene6.webp','/kitchen-collection/scene7.webp','/kitchen-collection/scene8.webp','/kitchen-collection/scene9.webp','/kitchen-collection/scene10.webp','/kitchen-collection/scene11.webp','/kitchen-collection/scene12.webp','/living-collection/h1.webp','/living-collection/h2.webp','/living-collection/h3.webp','/living-collection/h4.webp','/living-collection/h5.svg','/living-collection/h6.webp','/living-collection/legacy0.webp','/living-collection/legacy1.webp','/living-collection/legacy2.webp','/living-collection/legacy3.webp','/living-collection/legacy4.webp','/living-collection/legacy5.webp'];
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
