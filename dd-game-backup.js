/* V69.11: guarded game backup only. No restore/reset, no password/token export. */
(function(root){'use strict';
const KEY='daddy-game-backup-baseline-v6911';
const GAME_KEYS=['dd14-pond-resources-v1','dd142-caught-fish','dd143-fish-seen','dd145-cleanup','daddy-secret-garden-plants-v1','dd-precious-memories-v1','dd-gallery-viewed-v1','dd98-dialogue-last','daddy-daily-reveal-day','daddy-presentation-today','daddy-world-content-v21'];
const allowed=k=>GAME_KEYS.includes(k)||/^daddy-special-presentation-seen:\d{4}-\d{2}-\d{2}$/.test(k);
function capture(storage){const data={};for(let i=0;i<storage.length;i++){const k=storage.key(i);if(k&&allowed(k)){const v=storage.getItem(k);if(v!==null)data[k]=v;}}return {format:1,data};}
function canonical(v){if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';if(v&&typeof v==='object')return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';return JSON.stringify(v)}
function plan(local,remote,base,owner){if(!owner||!local||!Object.keys(local.data||{}).length)return 'empty';if(base&&base.owner!==owner)return 'owner';if(remote&&canonical(remote.payload)===canonical(local))return 'same';if(!remote)return base?'conflict':'create';if(base&&base.revision===remote.revision&&base.remote===canonical(remote.payload))return 'update';return 'conflict';}
if(typeof module==='object'&&module.exports){module.exports={capture,plan,canonical,allowed};return;}
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
let busy=false,status='ยังไม่เปิด Cloud สำรองเกม';
const show=s=>{status=s;const e=document.getElementById('ddGameCloudStatus');if(e)e.textContent=s};
async function run(){if(busy||root.DADDY_GAME_BACKUP_ENABLED!==true)return;busy=true;try{
 const session=read('daddy-sync-session-v1'),health=read('daddy-sync-baseline-v1'),base=read(KEY),cfg=root.DADDY_BACKEND;
 if(!session?.id||!session.access||session.expires<Date.now()+60000||health?.owner!==session.id||!health.verifiedAt)throw Error('รอการยืนยันบัญชีและสำเนาสุขภาพเดิม');
 if(!cfg?.key||!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cfg.url))throw Error('ยังไม่ได้ตั้งค่า Cloud');
 if(base&&base.owner!==session.id)throw Error('บัญชีในเครื่องไม่ตรงกัน');
 const owner=session.id, headers={apikey:cfg.key,Authorization:'Bearer '+session.access,'Content-Type':'application/json',Prefer:'return=representation'};
 const stillOwner=()=>read('daddy-sync-session-v1')?.id===owner&&read('daddy-sync-baseline-v1')?.owner===owner;
 async function req(path,method='GET',body){const r=await fetch(cfg.url+path,{method,headers,cache:'no-store',body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('Cloud ยังไม่พร้อม ('+r.status+')');return r.json()}
 const user=await req('/auth/v1/user');if(user.id!==owner||!stillOwner())throw Error('บัญชีไม่ตรงกัน');
 const local=capture(localStorage),path='/rest/v1/daddy_game_backup_v6911',filter='?owner_id=eq.'+encodeURIComponent(owner),remote=(await req(path+filter+'&select=revision,payload'))[0]||null;
 const action=plan(local,remote,base,owner);if(action==='empty')throw Error('ไม่มีข้อมูลเกมให้สำรอง');if(action==='conflict'||action==='owner')throw Error('ข้อมูล Cloud แตกต่าง · ไม่เขียนทับ');
 if(!stillOwner()||canonical(capture(localStorage))!==canonical(local))throw Error('ข้อมูลเปลี่ยนระหว่างตรวจ · รอรอบถัดไป');
 let rev=remote?.revision;
 if(action==='create'||action==='update'){const rows=action==='create'?await req(path,'POST',{owner_id:owner,revision:1,payload:local}):await req(path+filter+'&revision=eq.'+remote.revision,'PATCH',{revision:remote.revision+1,payload:local,updated_at:new Date().toISOString()});if(rows.length!==1)throw Error('Cloud เปลี่ยนระหว่างสำรอง');rev=rows[0].revision;}
 const check=(await req(path+filter+'&select=revision,payload'))[0];if(!stillOwner()||!check||check.revision!==rev||canonical(check.payload)!==canonical(local))throw Error('ยังตรวจสำเนาไม่สำเร็จ');
 localStorage.setItem(KEY,JSON.stringify({owner,revision:rev,remote:canonical(check.payload),verifiedAt:new Date().toISOString()}));show('สำรองเกมและตรวจสำเนาแล้ว · '+new Date().toLocaleString('th-TH'));
 }catch(e){show(e.message+' · ไม่ลบข้อมูลในเครื่อง')}finally{busy=false}}
function mount(){const anchor=document.getElementById('dd6911Backup');if(!anchor||document.getElementById('ddGameCloud'))return;const p=document.createElement('section');p.id='ddGameCloud';p.className='panel';const h=document.createElement('h3');h.textContent='สำรองโลกพ่อหมีบน Cloud';const s=document.createElement('p');s.id='ddGameCloudStatus';s.setAttribute('role','status');s.textContent=status;const b=document.createElement('button');b.type='button';b.className='secondary wide';b.textContent='ตรวจและสำรองเกม';b.disabled=root.DADDY_GAME_BACKUP_ENABLED!==true;b.onclick=run;p.append(h,s,b);anchor.after(p)}
new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});mount();if(root.DADDY_GAME_BACKUP_ENABLED===true){setTimeout(run,3000);setInterval(run,60000);root.addEventListener('online',run)}
})(typeof window==='undefined'?globalThis:window);
