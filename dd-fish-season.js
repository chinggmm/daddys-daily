(()=>{'use strict';
const keys=['dd142-caught-fish','dd143-fish-seen','dd14-pond-resources-v1','dd-precious-memories-v1'];
const title='การเดินทางครั้งใหม่ของน้องปลา', text='พ่อคะะะ หนูพาน้องปลาที่พ่อตั้งใจตกไปปล่อยคืนธรรมชาติแล้วค่ะ พ่ออย่าเพิ่งงอนหนูน้าาา บึงของเรามีปลาสายพันธุ์ใหม่ ๆ แล้ว รอบนี้หนูจะนั่งตกปลาเป็นเพื่อนพ่อ ตกไม่ได้ก็ไม่เป็นไร เราค่อย ๆ ตามหาไปด้วยกันนะคะ หนูมีของขวัญมาง้อพ่อด้วยค่ะ';
const read=(k)=>JSON.parse(localStorage.getItem(k)||'null');
const snapshot=()=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]));
const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function prepare(before){const p=JSON.parse(before[keys[2]]||'null')||{start:day(),days:{},foodUsed:0,waterUsed:0,feeds:{},changed:{}};const m=JSON.parse(before[keys[3]]||'null')||{items:[],last:''};if(!Array.isArray(m.items)||!p.days||!p.start)throw Error('ข้อมูลเดิมไม่ถูกต้อง');p.giftFood=Number(p.giftFood||0)+5;p.giftWater=Number(p.giftWater||0)+1000;if(!Number.isFinite(p.giftFood)||!Number.isFinite(p.giftWater))throw Error('ทรัพยากรไม่ถูกต้อง');if(!m.items.some(x=>x.id==='fish-season-letter'))m.items.unshift({id:'fish-season-letter',kind:'card',title,text,date:day(),art:0});return {[keys[0]]:'[25]',[keys[1]]:'{}',[keys[2]]:JSON.stringify(p),[keys[3]]:JSON.stringify(m)}}
async function run(owner){const session=read('daddy-sync-session-v1'),base=read('daddy-sync-baseline-v1'),cfg=window.DADDY_BACKEND;if(!owner||session?.id!==owner||base?.owner!==owner||!base.verifiedAt||!session.access||!cfg?.key)return false;
const journalKey='dd-fish-season-journal:'+owner, doneKey='dd-fish-season-done:'+owner, letterKey='dd-fish-season-letter-read:'+owner;
const verified=await fetch(cfg.url+'/auth/v1/user',{headers:{apikey:cfg.key,Authorization:'Bearer '+session.access},cache:'no-store'});if(!verified.ok||(await verified.json()).id!==owner)return false;
if(localStorage.getItem(doneKey))return !localStorage.getItem(letterKey);
async function rpc(nonce=null,backup=null){const r=await fetch(cfg.url+'/rest/v1/rpc/daddy_fish_season_claim',{method:'POST',headers:{apikey:cfg.key,Authorization:'Bearer '+session.access,'Content-Type':'application/json'},body:JSON.stringify({p_nonce:nonce,p_backup:backup}),cache:'no-store'});if(!r.ok)throw Error('ยังตรวจสิทธิ์ฤดูกาลใหม่ไม่ได้');return r.json()}
let j=read(journalKey);if(!j){const status=await rpc();if(status!=='ready')return false;const before=snapshot();if(!before[keys[0]]&&!before[keys[1]])return false;j={nonce:crypto.randomUUID(),before,after:prepare(before)};localStorage.setItem(journalKey,JSON.stringify(j));}
if(await rpc(j.nonce,j.before)!=='claimed')return false;
if(read('daddy-sync-session-v1')?.id!==owner||read('daddy-sync-baseline-v1')?.owner!==owner)throw Error('บัญชีเปลี่ยน');const now=snapshot();if(keys.some(k=>now[k]!==j.before[k]&&now[k]!==j.after[k]))throw Error('ข้อมูลเปลี่ยนระหว่างสำรอง ไม่รีเซ็ต');
for(const k of keys)localStorage.setItem(k,j.after[k]);if(keys.some(k=>localStorage.getItem(k)!==j.after[k]))throw Error('ยังบันทึกไม่ครบ');localStorage.setItem(doneKey,'1');return true;
}
window.DDFishSeason={run,title,text,read(owner){localStorage.setItem('dd-fish-season-letter-read:'+owner,'1')}};
})();
