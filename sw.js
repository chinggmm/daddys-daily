'use strict';
const CACHE='daddy-offline-core-20270102-v116-simple-gift-guide';
const HOME='/';
const ASSETS=["/v115-telescope-gift.png","/v112-telescope.png","/dd110-stars.js","/v103-yearend-card-cover.webp","/v101-dark-fireworks.webp","/v101-ordinary-map.webp","/v101-yearend-handover.webp","/v98-festival-map.webp","/v98-festival-garden.webp","/v96-ocean-room.webp","/v96-ocean-spiral-1.webp","/v96-ocean-spiral-2.webp","/v96-ocean-spiral-3.webp","/v104-newyear-card-cover.webp","/v104-aurora-stargazing.webp","/v95-newyear-card-cover.webp","/v93-sardine.webp","/v93-manta.webp","/v93-loach.webp","/v93-pleco.webp","/v93-ocean-room.webp","/v93-ocean-spiral-1.webp","/v93-ocean-spiral-2.webp","/v93-ocean-spiral-3.webp","/v92-tiger-planted-bg.webp","/v92-tiger-planted-portrait.webp","/v92-tiger-fish-a.webp","/v92-tiger-fish-b.webp","/v92-tiger-story-1.webp","/v92-tiger-story-2.webp","/v92-tiger-story-3.webp","/v91-newyear-wallpaper.webp","/v91-newyear-1.webp","/v91-newyear-2.webp","/v91-newyear-3.webp","/v91-newyear-4.webp","/v109-newyear-letter-aurora.webp","/v91-newyear-5.webp","/v90-ocean-room.webp","/v90-ocean-spiral-1.webp","/v90-ocean-spiral-2.webp","/v90-ocean-spiral-3.webp","/v90-ocean-seated.webp","/v90-stargazing.webp","/ocean-personal-room.webp","/ocean-personal-rock.webp","/ocean-personal-blue.webp","/annoyed.webp","/app-icon-192.png","/app-icon-512.png","/apple-touch-icon.png","/aqua-26.webp","/aqua-27.webp","/aqua-28.webp","/aqua-29.webp","/aqua-30.webp","/aqua-31.webp","/aqua-32.webp","/aqua-33.webp","/aqua-34.webp","/aqua-35.webp","/aqua-36.webp","/aqua-37.webp","/aqua-38.webp","/aqua-39.webp","/aqua-40.webp","/aqua-41.webp","/aqua-42.webp","/aqua-43.webp","/aqua-44.webp","/aqua-45.webp","/aqua-46.webp","/aqua-47.webp","/aqua-48.webp","/aqua-49.webp","/aqua-50.webp","/aqua-51.webp","/aqua-52.webp","/aqua-53.webp","/aqua-54.webp","/aqua-crystal-bg.webp","/aqua-crystal-story-1.webp","/aqua-crystal-story-2.webp","/aqua-crystal-story-3.webp","/aqua-crystal-story-4.webp","/aqua-crystal-story-5.webp","/aqua-interior.webp","/aqua-launch.webp","/aqua-sakura-bg.webp","/aqua-sakura-story-1.webp","/aqua-sakura-story-2.webp","/aqua-sakura-story-3.webp","/aqua-sakura-story-4.webp","/aqua-sakura-story-5.webp","/aqua-story-1.webp","/aqua-story-2.webp","/aqua-story-3.webp","/aqua-story-4.webp","/aqua-story-5.webp","/aqua-story-6.webp","/bear-cute.webp","/bedroom-soak-corner.webp","/calm.webp","/care.webp","/coffee.webp","/config.js","/confused.webp","/daddy-sync.js","/dd-auth-journey7.js","/dd-backup-stage1.js","/dd-entry-journey7.js","/dd-fish-season-v2.js","/dd-fish-season.js","/dd-game-backup.js","/dd-gift-grid-v2.js","/dd-gift-grid.js","/dd-season-launch-v2.js","/dd-season-launch.js","/family-data.js","/family.js","/fish-0.webp","/fish-1.webp","/fish-10.webp","/fish-11.webp","/fish-12.webp","/fish-13.webp","/fish-14.webp","/fish-15.webp","/fish-16.webp","/fish-17.webp","/fish-18.webp","/fish-19.webp","/fish-2.webp","/fish-20.webp","/fish-21.webp","/fish-22.webp","/fish-23.webp","/fish-24.webp","/fish-3.webp","/fish-4.webp","/fish-5.webp","/fish-6.webp","/fish-7.webp","/fish-8.webp","/fish-9.webp","/fish-season-card.webp","/flowers.webp","/gaming.webp","/garden-dad-idle.webp","/garden-dad-plant.webp","/garden-dad-water.webp","/garden-kid-idle.webp","/garden-kid-seed.webp","/garden-kid-water.webp","/garden-tea-cozy.webp","/garden.css","/garden.js","/garden132-bloom.webp","/garden132-bud.webp","/garden132-dad-idle.webp","/garden132-dad-plant.webp","/garden132-dad-water.webp","/garden132-kid-idle.webp","/garden132-kid-seed.webp","/garden132-kid-water.webp","/garden132-seed.webp","/garden132-sprout.webp","/garden132-tulip-packet.webp","/gift-fish-pearl-tank.webp","/gift-fish-pearl.webp","/gift-v2-card.webp","/gift-v2-fish.webp","/gift-v2-food.webp","/gift-v2-water.webp","/gym.webp","/h1.webp","/h2.webp","/h3.webp","/h4.webp","/h5.svg","/h6.webp","/happy.webp","/health-calendar.css","/health-calendar.js","/home-lamp-off.webp","/home.webp","/hurt.webp","/kitchen-cooking-v69.webp","/kitchen-matcha-cozy.webp","/kitchen-recipe-cozy.webp","/kitchen-daily-menu-board.png","/daily-meal-photo-grid.png","/daily-meal-photo-grid-2.png","/v75-side-dishes.png","/kitchen-v692.webp","/kitchen.webp","/legacy0.webp","/legacy1.webp","/legacy2.webp","/legacy3.webp","/legacy4.webp","/legacy5.webp","/letter-preview.js","/lonely.webp","/manifest.webmanifest","/map-color.webp","/map-secret-v1332.webp","/matcha-gift.webp","/matcha-mini-1.webp","/matcha-mini-2.webp","/matcha-mini-3.webp","/matcha-mini-4.webp","/matcha-mini-5.webp","/matcha-mini-6.webp","/matcha-special-1.webp","/matcha-special-2.webp","/matcha-special-3.webp","/matcha-special-4.webp","/matcha-special-5.webp","/matcha-together-cozy.webp","/miss.webp","/neutral.webp","/penguin-cute.webp","/pond-cozy-pour-jar.webp","/pond-cozy146.webp","/pond-current-reference.png","/pond-popup-reference.png","/pond-story-1.webp","/pond-story-2.webp","/pond-story-3.webp","/pond-story-4.webp","/pond-story-5.webp","/pond-story-6.webp","/pond-turtle-cozy.webp","/pond.webp","/pond14-food.webp","/pond14-water.webp","/pose-cook.webp","/pose-helper.webp","/pose-kid-sit.webp","/pose-lift.webp","/pose-sit.webp","/pose-water.webp","/reward-bridge.js","/rewards.js","/sad.webp","/scene1.webp","/scene10.webp","/scene11.webp","/scene12.webp","/scene2.webp","/scene3.webp","/scene4.webp","/scene5.webp","/scene6.webp","/scene7.webp","/scene8.webp","/scene9.webp","/secret-garden-v13.webp","/swing.webp","/tea-matcha-story.webp","/tired.webp","/trash-0.webp","/trash-1.webp","/trash-10.webp","/trash-11.webp","/trash-12.webp","/trash-13.webp","/trash-14.webp","/trash-15.webp","/trash-16.webp","/trash-17.webp","/trash-18.webp","/trash-19.webp","/trash-2.webp","/trash-3.webp","/trash-4.webp","/trash-5.webp","/trash-6.webp","/trash-7.webp","/trash-8.webp","/trash-9.webp","/watercolor_bear_glass_water_dispenser.png","/watercolor_fish_food_jar.png","/welcome-cozy.webp","/welcome-journey-1.webp","/welcome-journey-2.webp","/welcome-journey-3.webp","/welcome-journey-4.webp","/welcome-journey-5.webp","/welcome-journey-6.webp","/world-v21.js","/world-v22.js","/world-v23.js","/worried.webp","/letter-preview.html","/rain-story-1.webp","/rain-story-2.webp","/rain-story-3.webp","/rain-story-4.webp","/rain-story-5.webp","/rain-story-6.webp","/rain-pair-idle.webp","/rain-pair-walk.webp","/rain-tent.webp","/rain-fishing.webp","/ocean-dad-matcha.webp","/ocean-dad.webp","/ocean-fish-0.webp","/ocean-fish-1.webp","/ocean-fish-10.webp","/ocean-fish-11.webp","/ocean-fish-12.webp","/ocean-fish-13.webp","/ocean-fish-14.webp","/ocean-fish-15.webp","/ocean-fish-16.webp","/ocean-fish-17.webp","/ocean-fish-18.webp","/ocean-fish-19.webp","/ocean-fish-2.webp","/ocean-fish-3.webp","/ocean-fish-4.webp","/ocean-fish-5.webp","/ocean-fish-6.webp","/ocean-fish-7.webp","/ocean-fish-8.webp","/ocean-fish-9.webp","/ocean-kid-sit.webp","/ocean-kid.webp","/ocean-photo.webp","/ocean-room.webp","/ocean-water.webp","/christmas-ocean-1.webp","/christmas-ocean-2.webp","/christmas-ocean-3.webp","/christmas-ocean-4.webp","/christmas-ocean-5.webp","/christmas-ocean-6.webp","/christmas-ocean-7.webp","/christmas-ocean-8.webp","/christmas-ocean-9.webp","/ocean-map.webp","/travel-meadow.webp","/ocean-personal-tank.webp","/ocean-fish-50.webp","/ocean-fish-51.webp","/ocean-fish-52.webp","/ocean-fish-53.webp","/ocean-fish-54.webp","/ocean-fish-55.webp","/ocean-fish-56.webp","/ocean-fish-57.webp","/ocean-fish-58.webp","/ocean-fish-59.webp","/ocean-fish-60.webp","/ocean-fish-61.webp","/ocean-fish-62.webp","/ocean-fish-63.webp","/ocean-fish-64.webp","/ocean-fish-65.webp","/ocean-fish-66.webp","/ocean-fish-67.webp","/ocean-fish-68.webp","/ocean-fish-69.webp","/ocean-fish-70.webp","/ocean-fish-71.webp","/ocean-fish-72.webp","/ocean-fish-73.webp","/ocean-fish-74.webp","/ocean-fish-75.webp","/ocean-fish-76.webp","/ocean-fish-77.webp","/ocean-fish-78.webp","/ocean-fish-79.webp","/ocean-fish-81.webp","/ocean-fish-80.webp","/ocean-spiral-1.webp","/ocean-spiral-2.webp","/ocean-spiral-3.webp","/ocean-glass-mask.png","/ocean-fish-20.webp","/ocean-fish-22.webp","/ocean-sardine.webp","/ocean-fish-23.webp","/ocean-sardine-2.webp","/ocean-fish-21.webp","/ocean-fish-24.webp","/ocean-fish-28.webp","/ocean-fish-29.webp","/ocean-fish-25.webp","/ocean-fish-27.webp","/ocean-fish-26.webp","/jelly-story-2.webp","/jelly-water.webp","/jelly-matcha.webp","/jelly-story-1.webp","/jelly-room.webp","/jelly-pair.webp","/jelly-drink.webp","/jelly-water-peach.webp","/jelly-walk-1.webp","/jelly-water-main.webp","/jelly-water-violet.webp","/jelly-walk-2.webp","/jelly-stand.webp","/sea-beach.webp","/sea-dad.webp","/sea-kid.webp","/ocean-fish-30.webp","/ocean-fish-31.webp","/ocean-fish-32.webp","/ocean-fish-33.webp","/ocean-fish-34.webp","/ocean-fish-35.webp","/ocean-fish-36.webp","/ocean-fish-37.webp","/ocean-fish-38.webp","/ocean-fish-39.webp","/ocean-fish-40.webp","/ocean-fish-41.webp","/ocean-fish-42.webp","/ocean-fish-43.webp","/ocean-fish-44.webp","/ocean-fish-45.webp","/ocean-fish-46.webp","/ocean-fish-47.webp","/ocean-fish-48.webp","/ocean-fish-49.webp","/sea-story-1.webp","/sea-story-2.webp","/sea-story-3.webp","/sea-story-4.webp","/sea-beach-portrait.webp","/aqua-decor-1.webp","/aqua-decor-2.webp","/aqua-decor-3.webp","/aqua-decor-4.webp","/aqua-decor-5.webp","/aqua-decor-6.webp","/aqua-decor-7.webp","/aqua-decor-8.webp","/aqua-decor-9.webp","/aqua-decor-10.webp"];
const CORE=["/v115-telescope-gift.png","/v112-telescope.png","/dd110-stars.js","/welcome-journey-4.webp","/welcome-journey-3.webp","/v103-yearend-card-cover.webp","/v101-dark-fireworks.webp","/v101-ordinary-map.webp","/v101-yearend-handover.webp","/v98-festival-map.webp","/v98-festival-garden.webp","/v96-ocean-room.webp","/v96-ocean-spiral-1.webp","/v96-ocean-spiral-2.webp","/v96-ocean-spiral-3.webp","/v104-newyear-card-cover.webp","/v104-aurora-stargazing.webp","/v95-newyear-card-cover.webp","/v93-sardine.webp","/v93-manta.webp","/v93-loach.webp","/v93-pleco.webp","/v93-ocean-room.webp","/v93-ocean-spiral-1.webp","/v93-ocean-spiral-2.webp","/v93-ocean-spiral-3.webp","/v92-tiger-planted-bg.webp","/v92-tiger-planted-portrait.webp","/v92-tiger-fish-a.webp","/v92-tiger-fish-b.webp","/v92-tiger-story-1.webp","/v92-tiger-story-2.webp","/v92-tiger-story-3.webp","/v91-newyear-wallpaper.webp","/v91-newyear-1.webp","/v91-newyear-2.webp","/v91-newyear-3.webp","/v91-newyear-4.webp","/v109-newyear-letter-aurora.webp","/v91-newyear-5.webp","/v90-ocean-room.webp","/v90-ocean-spiral-1.webp","/v90-ocean-spiral-2.webp","/v90-ocean-spiral-3.webp","/v90-ocean-seated.webp","/v90-stargazing.webp","/config.js","/health-calendar.js","/health-calendar.css","/world-v22.js","/world-v23.js","/dd-auth-journey7.js","/dd-entry-journey7.js","/dd-backup-stage1.js","/dd-fish-season.js","/dd-gift-grid.js","/dd-season-launch.js","/manifest.webmanifest"];
const KNOWN=new Set(ASSETS), CORE_SET=new Set(CORE);
const FRESH=new Set(["/daily-meal-photo-grid-2.png", "/daily-meal-photo-grid.png", "/kitchen-daily-menu-board.png", "/ocean-fish-80.webp", "/ocean-fish-81.webp", "/v75-side-dishes.png"]);
const LEGACY_PREFIX='daddy-offline-';
let warming=null;
function validAsset(r,path){
 if(!r||!r.ok)return false;
 const t=r.headers.get('content-type')||'';
 if(/\.js$/i.test(path))return /javascript|ecmascript/i.test(t);
 if(/\.(webp|png|jpe?g|svg)$/i.test(path))return /^image\//i.test(t);
 if(/\.css$/i.test(path))return /^text\/css/i.test(t);
 if(/\.webmanifest$/i.test(path))return /json|manifest/i.test(t);
 return !/text\/html/i.test(t)||/\.html$/i.test(path);
}
async function network(path,timeout=18000){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),timeout);
 try{return await fetch(path,{cache:'reload',redirect:'follow',signal:ctrl.signal})}finally{clearTimeout(timer)}
}
async function cleanHTML(r){
 if(!r.ok||!/text\/html/i.test(r.headers.get('content-type')||''))throw Error('Invalid home');
 const bytes=await r.arrayBuffer(),sample=new TextDecoder().decode(bytes);
 if(!sample.includes('ddJourneyGate')||!sample.includes('daily-config')||!sample.includes('name="daddy-deployment-version" content="V116"')||!sample.includes('dd99OpenQuickMap')||!sample.includes('dd92TigerEligible'))throw Error('Wrong Daddy’s Daily release');
 const h=new Headers(r.headers);h.delete('content-encoding');h.delete('content-length');
 return new Response(bytes,{status:200,headers:h});
}
async function freshAsset(path){
 const r=await network(path);if(!validAsset(r,path))throw Error('Invalid asset '+path);return r;
}
async function oldNames(){return (await caches.keys()).filter(k=>k.startsWith(LEGACY_PREFIX)&&k!==CACHE).reverse()}
async function previousAsset(path,names){
 for(const name of names){const c=await caches.open(name),hit=await c.match(path);if(validAsset(hit,path))return hit}return null;
}
async function findAsset(path,c,names){
 const hit=await c.match(path);if(validAsset(hit,path))return hit;
 // The executable core must stay matched to the new HTML; only non-core files fall back.
 return CORE_SET.has(path)?null:previousAsset(path,FRESH.has(path)?names.filter(n=>['daddy-offline-core-20261224-v77','daddy-offline-core-20261224-v78'].includes(n)):names);
}
async function coreReady(c){
 const home=await c.match(HOME);if(!home||!home.ok)return false;
 for(const path of CORE)if(!validAsset(await c.match(path),path))return false;
 return true;
}
async function status(target){
 const c=await caches.open(CACHE),names=await oldNames();let available=0;
 for(const name of ASSETS)if(await findAsset(name,c,names))available++;
 const msg={type:'DD_OFFLINE_STATUS',core:await coreReady(c),available,total:ASSETS.length,complete:available===ASSETS.length&&await coreReady(c),version:'V116'};
 if(target?.postMessage)target.postMessage(msg);
 else for(const client of await self.clients.matchAll({type:'window',includeUncontrolled:true}))client.postMessage(msg);
 return msg;
}
async function warm(target){
 if(warming)return warming;
 warming=(async()=>{
  const c=await caches.open(CACHE),names=await oldNames();
  const missing=[];
  for(const path of ASSETS)if(!CORE_SET.has(path)&&!await findAsset(path,c,names))missing.push(path);
  // Do not hold up installation/activation; optional images can resume in subsequent online sessions.
  let failures=0;
  for(let i=0;i<missing.length;i+=3){
   const batch=missing.slice(i,i+3);
   const results=await Promise.allSettled(batch.map(async path=>{const r=await freshAsset(path);await c.put(path,r)}));
   failures=results.every(x=>x.status==='rejected')?failures+1:0;
   if(failures>=2)break;
   if(i%12===0)await status();
   // A client can continue to use previously cached content even when an optional file fails.
  }
  return status();
 })().finally(()=>{warming=null});return warming;
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 // Atomic per release: no activation until the HTML and every locally referenced executable is present.
 const home=await cleanHTML(await network(HOME,35000));
 for(let i=0;i<CORE.length;i+=4)await Promise.all(CORE.slice(i,i+4).map(async path=>c.put(path,await freshAsset(path))));
 await c.put(HOME,home);
 if(!await coreReady(c))throw Error('Core incomplete');
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 // Keep previous caches as fallback; never delete health/game records or previous offline media.
 await self.clients.claim();
})()));
self.addEventListener('message',e=>{
 if(e.data?.type==='DD_WARM_OFFLINE')e.waitUntil(warm(e.source).catch(()=>status(e.source)));
 if(e.data?.type==='DD_GET_OFFLINE_STATUS')e.waitUntil(status(e.source));
});
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==self.location.origin)return;
 const home=req.mode==='navigate'&&(u.pathname==='/'||u.pathname==='/index.html');
 if(!home&&!KNOWN.has(u.pathname))return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  if(home){
   const hit=await c.match(HOME);if(hit)return hit;
   try{const r=await cleanHTML(await network(HOME,20000));await c.put(HOME,r.clone());return r}
   catch(err){for(const name of await oldNames()){const old=await (await caches.open(name)).match(HOME);if(old?.ok)return old}return new Response('Daddy’s Daily: เชื่อมต่ออินเทอร์เน็ตเพื่อเตรียมแอปครั้งแรก',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}
  }
  const path=u.pathname,hit=await findAsset(path,c,await oldNames());if(hit)return hit;
  try{const r=await freshAsset(path);try{await c.put(path,r.clone())}catch(err){}return r}catch(err){return Response.error()}
 })());
 // When a page is opened, let the client request a background cache refill after its scripts load.
});
