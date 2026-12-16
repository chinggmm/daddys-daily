(()=>{'use strict';
const keys=['dd142-caught-fish','dd143-fish-seen','dd14-pond-resources-v1','dd-precious-memories-v1'];
const title='การเดินทางครั้งใหม่ของน้องปลา', text='พ่อคะะะ หนูพาน้องปลาที่พ่อตั้งใจตกไปปล่อยคืนธรรมชาติแล้วค่ะ พ่ออย่าเพิ่งงอนหนูน้าาา บึงของเรามีปลาสายพันธุ์ใหม่ ๆ แล้ว รอบนี้หนูจะนั่งตกปลาเป็นเพื่อนพ่อ ตกไม่ได้ก็ไม่เป็นไร เราค่อย ๆ ตามหาไปด้วยกันนะคะ หนูมีของขวัญมาง้อพ่อด้วยค่ะ';
const read=(k)=>JSON.parse(localStorage.getItem(k)||'null');
const snapshot=()=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]));
const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function prepare(before){const p=JSON.parse(before[keys[2]]||'null')||{start:day(),days:{},foodUsed:0,waterUsed:0,feeds:{},changed:{}};const m=JSON.parse(before[keys[3]]||'null')||{items:[],last:''};if(!Array.isArray(m.items)||!p.days||!p.start)throw Error('ข้อมูลเดิมไม่ถูกต้อง');p.giftFood=Number(p.giftFood||0)+5;p.giftWater=Number(p.giftWater||0)+1000;if(!Number.isFinite(p.giftFood)||!Number.isFinite(p.giftWater))throw Error('ทรัพยากรไม่ถูกต้อง');if(!m.items.some(x=>x.id==='fish-season-letter'))m.items.unshift({id:'fish-season-letter',kind:'card',title,text,date:day(),art:0});return {[keys[0]]:'[25]',[keys[1]]:'{}',[keys[2]]:JSON.stringify(p),[keys[3]]:JSON.stringify(m)}}
const journalKey='dd-fish-season-local-journal-v1',doneKey='dd-fish-season-local-done-v1',letterKey='dd-fish-season-local-read-v1';
function legacyKeys(prefix){return Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).filter(k=>k&&k.startsWith(prefix))}
async function run(){
 if(localStorage.getItem(doneKey))return !localStorage.getItem(letterKey);
 const before=snapshot();const memories=JSON.parse(before[keys[3]]||'null');const owned=JSON.parse(before[keys[0]]||'[]');
 // Do not reset devices that already received the old account-based season.
 const oldDone=legacyKeys('dd-fish-season-done:');
 if(!read(journalKey)&&(oldDone.length||memories?.items?.some(x=>x.id==='fish-season-letter')||owned.includes(25))){
  localStorage.setItem(doneKey,'1');if(legacyKeys('dd-fish-season-letter-read:').length||!oldDone.length)localStorage.setItem(letterKey,'1');return !localStorage.getItem(letterKey);
 }
 // An unfinished old cloud transaction needs manual review, not another reset.
 if(legacyKeys('dd-fish-season-journal:').length&&!read(journalKey))throw Error('พบการสำรองปลาเดิมที่ยังไม่ยืนยัน');
 let j=read(journalKey);if(!j){j={before,after:prepare(before)};localStorage.setItem(journalKey,JSON.stringify(j));}
 const now=snapshot();if(keys.some(k=>now[k]!==j.before[k]&&now[k]!==j.after[k]))throw Error('ข้อมูลเปลี่ยนระหว่างสำรอง ไม่รีเซ็ต');
 for(const k of keys)localStorage.setItem(k,j.after[k]);if(keys.some(k=>localStorage.getItem(k)!==j.after[k]))throw Error('ยังบันทึกไม่ครบ');localStorage.setItem(doneKey,'1');return true;
}
window.DDFishSeason={run,title,text,read(){localStorage.setItem(letterKey,'1')}};
})();
