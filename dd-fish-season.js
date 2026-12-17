(()=>{'use strict';
// Fixed campaign ID: never change on routine releases.
const campaign='dd-fish-gift-reissue-20261216-v2';
const doneKey=campaign+'-claimed', journalKey=campaign+'-journal';
const keys=['dd142-caught-fish','dd14-pond-resources-v1','dd-precious-memories-v1'];
const title='การเดินทางครั้งใหม่ของน้องปลา',text='พ่อคะะะ หนูพาน้องปลาที่พ่อตั้งใจตกไปปล่อยคืนธรรมชาติแล้วค่ะ พ่ออย่าเพิ่งงอนหนูน้าาา บึงของเรามีปลาสายพันธุ์ใหม่ ๆ แล้ว รอบนี้หนูจะนั่งตกปลาเป็นเพื่อนพ่อ ตกไม่ได้ก็ไม่เป็นไร เราค่อย ๆ ตามหาไปด้วยกันนะคะ หนูมีของขวัญมาง้อพ่อด้วยค่ะ';
const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const read=k=>JSON.parse(localStorage.getItem(k)||'null');
const snapshot=()=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]));
function prepare(before){
 const fish=JSON.parse(before[keys[0]]||'[]');
 const p=JSON.parse(before[keys[1]]||'null')||{start:day(),days:{},foodUsed:0,waterUsed:0,feeds:{},changed:{}};
 const m=JSON.parse(before[keys[2]]||'null')||{items:[],last:''};
 if(!Array.isArray(fish)||!Array.isArray(m.items)||!p.days||!p.start)throw Error('ข้อมูลเดิมไม่ถูกต้อง');
 const f=Number(p.giftFood||0),w=Number(p.giftWater||0);if(!Number.isFinite(f)||!Number.isFinite(w))throw Error('ทรัพยากรไม่ถูกต้อง');
 p.giftFood=f+5;p.giftWater=w+1000;
 m.items.unshift({id:'fish-season-letter-v2',kind:'card',title,text,date:day(),art:0});
 if(Array.isArray(p.aquaTanks?.green)){if(p.aquaTanks.green.length<12)p.aquaTanks.green.push(25);else p.aquaReserve=[...(p.aquaReserve||[]),25];return {[keys[0]]:before[keys[0]],[keys[1]]:JSON.stringify(p),[keys[2]]:JSON.stringify(m)}}return {[keys[0]]:JSON.stringify([...fish,25]),[keys[1]]:JSON.stringify(p),[keys[2]]:JSON.stringify(m)};
}
function commit(){
 if(localStorage.getItem(doneKey))return true;
 let j=read(journalKey);if(!j){const before=snapshot();j={before,after:prepare(before)};localStorage.setItem(journalKey,JSON.stringify(j));}
 const now=snapshot();if(keys.some(k=>now[k]!==j.before[k]&&now[k]!==j.after[k]))throw Error('ข้อมูลมีการเปลี่ยนแปลงระหว่างรับของขวัญ');
 for(const k of keys)if(now[k]!==j.after[k])localStorage.setItem(k,j.after[k]);
 if(keys.some(k=>localStorage.getItem(k)!==j.after[k]))throw Error('ยังบันทึกไม่ครบ');
 localStorage.setItem(doneKey,'1');try{localStorage.removeItem(journalKey)}catch(e){}return true;
}
window.DDFishSeason={title,text,run:()=>!localStorage.getItem(doneKey),claim:()=>navigator.locks?navigator.locks.request(campaign,commit):Promise.resolve().then(commit)};
})();
