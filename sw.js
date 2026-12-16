'use strict';
const CACHE = 'daddy-offline-v69.11-gallery-water2';
const ASSETS = ['/welcome-cozy.webp','/dd-backup-stage1.js','/pond-art/fish-0.webp','/pond-art/fish-1.webp','/pond-art/fish-10.webp','/pond-art/fish-11.webp','/pond-art/fish-12.webp','/pond-art/fish-13.webp','/pond-art/fish-14.webp','/pond-art/fish-15.webp','/pond-art/fish-16.webp','/pond-art/fish-17.webp','/pond-art/fish-18.webp','/pond-art/fish-19.webp','/pond-art/fish-2.webp','/pond-art/fish-20.webp','/pond-art/fish-21.webp','/pond-art/fish-22.webp','/pond-art/fish-23.webp','/pond-art/fish-24.webp','/pond-art/fish-3.webp','/pond-art/fish-4.webp','/pond-art/fish-5.webp','/pond-art/fish-6.webp','/pond-art/fish-7.webp','/pond-art/fish-8.webp','/pond-art/fish-9.webp','/pond-art/trash-0.webp','/pond-art/trash-1.webp','/pond-art/trash-10.webp','/pond-art/trash-11.webp','/pond-art/trash-12.webp','/pond-art/trash-13.webp','/pond-art/trash-14.webp','/pond-art/trash-15.webp','/pond-art/trash-16.webp','/pond-art/trash-17.webp','/pond-art/trash-18.webp','/pond-art/trash-19.webp','/pond-art/trash-2.webp','/pond-art/trash-3.webp','/pond-art/trash-4.webp','/pond-art/trash-5.webp','/pond-art/trash-6.webp','/pond-art/trash-7.webp','/pond-art/trash-8.webp','/pond-art/trash-9.webp','/pond-cozy146.webp','/bedroom-soak-corner.webp','/mood-art/happy.webp','/mood-art/calm.webp','/mood-art/tired.webp','/mood-art/sad.webp','/mood-art/miss.webp','/mood-art/care.webp','/mood-art/lonely.webp','/mood-art/confused.webp','/mood-art/worried.webp','/mood-art/annoyed.webp','/mood-art/neutral.webp','/mood-art/hurt.webp','/health-calendar.js','/health-calendar.css','/config.js','/world-v22.js','/world-v23.js','/daddy-sync.js','/manifest.webmanifest','/app-icon-192.png','/app-icon-512.png','/apple-touch-icon.png','/kitchen-v692.webp','/flowers.webp','/secret-garden-v13.webp','/garden132-dad-idle.webp','/garden132-dad-plant.webp','/garden132-dad-water.webp','/garden132-kid-idle.webp','/garden132-kid-seed.webp','/garden132-kid-water.webp','/garden132-sprout.webp','/garden132-bud.webp','/garden132-bloom.webp','/garden132-seed.webp','/garden132-tulip-packet.webp','/pond.webp','/pond14-water.webp','/pond14-food.webp','/map-color.webp','/map-secret-v1332.webp','/penguin-cute.webp','/gym.webp','/pose-sit.webp','/pose-cook.webp','/pose-lift.webp','/pose-helper.webp','/pose-water.webp','/pose-kid-sit.webp'];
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
    if (!r.ok || (/\.js$/.test(path) && !/(javascript|ecmascript)/i.test(r.headers.get('content-type') || ''))) {if(path.startsWith('/mood-art/'))continue;throw new Error('Missing asset '+path);}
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
        const r=await fetch(req,{cache:"reload"});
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
      try { const r=await fetch(req, u.pathname==='/health-calendar.js' ? {cache:'reload'} : {}); if(r.ok)return r; throw new Error('HTTP '+r.status); }
      catch(err){ return (await caches.match(u.pathname,{cacheName:CACHE})) || Response.error(); }
    })());
  }
});
