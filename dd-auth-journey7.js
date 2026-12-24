(()=>{'use strict';
let ready=false,full=false,available=0,total=0,registration=null,received=false,failed=false;
const get=id=>document.getElementById(id);
const b=get('ddStatusButton'),d=get('ddStatusDetails');
let panel,label,percent,track,bar,detail,hint,done;
function el(tag,css,txt){const e=document.createElement(tag);e.style.cssText=css||'';if(txt)e.textContent=txt;return e;}
if(d){
 panel=el('section','background:#f3f7f2;border:1px solid #d8e5d9;border-radius:12px;padding:12px;margin-bottom:11px;color:#355c4b;line-height:1.5');
 panel.id='ddOfflineProgress';
 label=el('div','font-weight:700;font-size:14px;line-height:1.5;text-align:center','เตรียมแอปสำหรับใช้งานออฟไลน์');
 percent=el('div','font-weight:700;font-size:28px;line-height:1.5;text-align:center;font-variant-numeric:tabular-nums;color:#347553');
 track=el('div','height:10px;overflow:hidden;border-radius:999px;background:#dce7dc;margin:6px 0');
 track.setAttribute('role','progressbar');track.setAttribute('aria-label','ความพร้อมของไฟล์ออฟไลน์');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');
 bar=el('div','height:100%;width:0%;background:#679d83;border-radius:999px;transition:width .2s ease');track.append(bar);
 detail=el('p','font-size:13px;text-align:center');
 hint=el('p','font-size:12px;text-align:center;color:#567166');
 done=el('div','font-size:16px;font-weight:700;text-align:center;color:#347553','✓ พร้อมใช้งานออฟไลน์แล้วค่ะ');
 panel.append(label,percent,track,detail,hint,done);d.prepend(panel);
}
function paint(){
 const online=navigator.onLine!==false;
 const known=received&&total>0;
 const n=known?Math.min(100,Math.max(0,Math.floor(available*100/total))):0;
 if(b){b.dataset.state=online?'online':'offline';b.textContent=(online?'● Online':'● Offline')+(!full&&known?' · '+Math.min(n,99)+'%':'');}
 const c=get('daddyConnection');if(c)c.textContent=(full?'พร้อมใช้งานออฟไลน์ครบ':ready?'พร้อมใช้งานหลักออฟไลน์':'กำลังเตรียมไฟล์ออฟไลน์')+' · บันทึกในเครื่อง';
 if(panel){
  label.hidden=full;percent.hidden=full||!known;track.hidden=full||!known;detail.hidden=full;done.hidden=!full;
  if(known){const shown=full?100:Math.min(n,99);percent.textContent=shown+'%';bar.style.width=shown+'%';track.setAttribute('aria-valuenow',String(shown));}
  else track.removeAttribute('aria-valuenow');
  detail.textContent=failed?'ยังตรวจสอบความพร้อมไม่ได้':known?'ไฟล์พร้อมใช้งาน '+available.toLocaleString('th-TH')+' / '+total.toLocaleString('th-TH')+' ไฟล์':online?'กำลังตรวจสอบไฟล์ที่จำเป็น':'ยังตรวจสอบไฟล์ไม่ครบ';
  hint.textContent=full?'ปิดแอปได้ตามปกติ ไม่ต้องเปิดอินเทอร์เน็ตค้างไว้':failed?'ลองเชื่อมต่ออินเทอร์เน็ตแล้วเปิดแอปใหม่':!online?'เมื่อกลับมาออนไลน์ จะเตรียมไฟล์ที่ขาดต่อให้ค่ะ':ready?'พ่อใช้งานส่วนหลักระหว่างรอได้เลยนะคะ':'เปิดแอปไว้ขณะมีอินเทอร์เน็ตเพื่อเตรียมระบบหลักค่ะ';
 }
 if(get('ddCloud'))get('ddCloud').textContent='ไม่เชื่อมบัญชีหรือ Cloud';
 if(get('ddVerified'))get('ddVerified').textContent='สำรองข้อมูลด้วยไฟล์ในเมนูย้อนหลัง';
 if(get('ddLocal'))get('ddLocal').textContent='ข้อมูลสุขภาพและเกมอยู่ในเครื่องนี้';
}
function ask(){
 const ctl=navigator.serviceWorker?.controller;if(!ctl)return;
 ctl.postMessage({type:'DD_GET_OFFLINE_STATUS'});
 if(navigator.onLine!==false&&!full)ctl.postMessage({type:'DD_WARM_OFFLINE'});
}
if(b&&d){b.onclick=()=>{d.hidden=!d.hidden;b.setAttribute('aria-expanded',String(!d.hidden));paint();if(!d.hidden)ask()};const h=get('ddStatusHistory');if(h)h.onclick=()=>{d.hidden=true;b.setAttribute('aria-expanded','false');go('history')};}
if('serviceWorker' in navigator){
 navigator.serviceWorker.addEventListener('message',e=>{
  const m=e.data;if(m?.type!=='DD_OFFLINE_STATUS'||m.version!=='V79')return;
  if(e.source&&navigator.serviceWorker.controller&&e.source!==navigator.serviceWorker.controller)return;
  total=Math.max(0,Number(m.total)||0);available=Math.max(0,Math.min(total,Number(m.available)||0));
  ready=!!m.core;full=ready&&!!m.complete&&total>0&&available===total;received=true;failed=false;paint();
 });
 navigator.serviceWorker.addEventListener('controllerchange',()=>{ready=false;full=false;received=false;failed=false;paint();ask()});
 navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).then(r=>{registration=r;return navigator.serviceWorker.ready}).then(()=>{ask();if(navigator.onLine!==false)registration?.update().catch(()=>{})}).catch(()=>{failed=true;paint()});
 window.addEventListener('online',()=>{registration?.update().catch(()=>{});ask();paint()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)ask()});
 setInterval(()=>{if(navigator.onLine!==false&&!full)ask()},45000);
}else failed=true;
window.addEventListener('offline',()=>{paint();ask()});paint();
})();
