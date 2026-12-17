'use strict';
const CACHE = 'daddy-offline-main10-aquarium-art-decor-v1';
const ASSETS = ["/aqua-sakura-story-1.webp","/aqua-sakura-story-2.webp","/aqua-sakura-story-3.webp","/aqua-sakura-story-4.webp","/aqua-sakura-story-5.webp","/aqua-crystal-story-1.webp","/aqua-crystal-story-2.webp","/aqua-crystal-story-3.webp","/aqua-crystal-story-4.webp","/aqua-crystal-story-5.webp","/aqua-decor-1.webp","/aqua-decor-2.webp","/aqua-decor-3.webp","/aqua-decor-4.webp","/aqua-decor-5.webp","/aqua-decor-6.webp","/aqua-sakura-bg.webp","/aqua-crystal-bg.webp","/aqua-51.webp","/aqua-story-1.webp","/aqua-story-2.webp","/aqua-story-3.webp","/aqua-story-4.webp","/aqua-story-5.webp","/aqua-story-6.webp","/matcha-mini-1.webp","/matcha-mini-2.webp","/matcha-mini-3.webp","/matcha-mini-4.webp","/matcha-mini-5.webp","/matcha-mini-6.webp","/kitchen-matcha-cozy.webp","/matcha-together-cozy.webp","/aqua-interior.webp", "/aqua-launch.webp", "/aqua-26.webp", "/aqua-27.webp", "/aqua-28.webp", "/aqua-29.webp", "/aqua-30.webp", "/aqua-31.webp", "/aqua-32.webp", "/aqua-33.webp", "/aqua-34.webp", "/aqua-35.webp", "/aqua-36.webp", "/aqua-37.webp", "/aqua-38.webp", "/aqua-39.webp", "/aqua-40.webp", "/aqua-41.webp", "/aqua-42.webp", "/aqua-43.webp", "/aqua-44.webp", "/aqua-45.webp", "/aqua-46.webp", "/aqua-47.webp", "/aqua-48.webp", "/aqua-49.webp", "/aqua-50.webp", "/fish-1.webp",'/matcha-special-1.webp','/matcha-special-2.webp','/matcha-special-3.webp','/matcha-special-4.webp','/matcha-special-5.webp','/matcha-gift.webp','/garden.js','/garden.css','/dd-gift-grid.js','/gift-fish-pearl.webp','/gift-fish-pearl-tank.webp','/dd-auth-journey7.js','/dd-entry-journey7.js','/letter-preview.html','/letter-preview.js','/dd-fish-season.js', '/dd-season-launch.js', '/fish-season-card.webp', '/welcome-journey-1.webp', '/welcome-journey-2.webp', '/welcome-journey-3.webp', '/welcome-journey-4.webp', '/welcome-journey-5.webp', '/welcome-journey-6.webp','/welcome-cozy.webp','/dd-backup-stage1.js','/pond-cozy146.webp','/bedroom-soak-corner.webp','/mood-art/happy.webp','/mood-art/calm.webp','/mood-art/tired.webp','/mood-art/sad.webp','/mood-art/miss.webp','/mood-art/care.webp','/mood-art/lonely.webp','/mood-art/confused.webp','/mood-art/worried.webp','/mood-art/annoyed.webp','/mood-art/neutral.webp','/mood-art/hurt.webp','/health-calendar.js','/health-calendar.css','/config.js','/world-v22.js','/world-v23.js','/manifest.webmanifest','/app-icon-192.png','/app-icon-512.png','/apple-touch-icon.png','/kitchen-v692.webp','/flowers.webp','/secret-garden-v13.webp','/garden-tea-cozy.webp','/tea-matcha-story.webp','/garden132-dad-idle.webp','/garden132-dad-plant.webp','/garden132-dad-water.webp','/garden132-kid-idle.webp','/garden132-kid-seed.webp','/garden132-kid-water.webp','/garden132-sprout.webp','/garden132-bud.webp','/garden132-bloom.webp','/garden132-seed.webp','/garden132-tulip-packet.webp','/pond.webp','/pond-cozy-pour-jar.webp','/pond-story-1.webp','/pond-story-2.webp','/pond-story-3.webp','/pond-story-4.webp','/pond-story-5.webp','/pond-story-6.webp','/pond14-water.webp','/pond14-food.webp','/map-color.webp','/map-secret-v1332.webp','/penguin-cute.webp','/gym.webp','/pose-sit.webp','/pose-cook.webp','/pose-lift.webp','/pose-helper.webp','/pose-water.webp','/pose-kid-sit.webp'];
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
