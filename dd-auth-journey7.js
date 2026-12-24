(()=>{'use strict';
let ready=false,full=false,available=0,total=0,registration=null,warmTimer=0;
const get=id=>document.getElementById(id);
function paint(){
 const online=navigator.onLine!==false,b=get('ddStatusButton');
 if(b){b.dataset.state=online?'online':'offline';b.textContent=online?'● Online':'● Offline'}
 const c=get('daddyConnection');
 if(c)c.textContent=(full?'พร้อมใช้งานออฟไลน์ครบ':ready?'พร้อมใช้งานหลักออฟไลน์'+(total?' · ไฟล์ประกอบ '+available+'/'+total:''):'กำลังเตรียมไฟล์ออฟไลน์')+' · บันทึกในเครื่อง';
 if(get('ddCloud'))get('ddCloud').textContent='ไม่เชื่อมบัญชีหรือ Cloud';
 if(get('ddVerified'))get('ddVerified').textContent='สำรองข้อมูลด้วยไฟล์ในเมนูย้อนหลัง';
 if(get('ddLocal'))get('ddLocal').textContent='ข้อมูลสุขภาพและเกมอยู่ในเครื่องนี้';
}
function ask(){
 const ctl=navigator.serviceWorker?.controller;
 if(!ctl)return;
 ctl.postMessage({type:'DD_GET_OFFLINE_STATUS'});
 if(navigator.onLine!==false)ctl.postMessage({type:'DD_WARM_OFFLINE'});
}
const b=get('ddStatusButton'),d=get('ddStatusDetails');
if(b&&d){b.onclick=()=>{d.hidden=!d.hidden;b.setAttribute('aria-expanded',String(!d.hidden));paint();if(!d.hidden)ask()};get('ddStatusHistory').onclick=()=>{d.hidden=true;go('history')}}
if('serviceWorker' in navigator){
 navigator.serviceWorker.addEventListener('message',e=>{const m=e.data;if(m?.type!=='DD_OFFLINE_STATUS')return;ready=!!m.core;full=!!m.complete;available=Number(m.available)||0;total=Number(m.total)||0;paint()});
 navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).then(r=>{registration=r;return navigator.serviceWorker.ready}).then(()=>{ask();if(navigator.onLine!==false)registration?.update().catch(()=>{})}).catch(()=>paint());
 navigator.serviceWorker.addEventListener('controllerchange',()=>{ready=false;full=false;paint();ask()});
 // Retry only when connected. No reset or deletion of user data.
 window.addEventListener('online',()=>{registration?.update().catch(()=>{});ask();paint()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)ask()});
 warmTimer=setInterval(()=>{if(navigator.onLine!==false&&!full)ask()},45000);
}
window.addEventListener('offline',paint);paint();
})();
