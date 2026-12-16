(()=>{'use strict';
// Local only: never read account tokens or upload personal data.
let ready=false;
const get=id=>document.getElementById(id);
function paint(){const online=navigator.onLine!==false;const b=get('ddStatusButton');if(b){b.dataset.state=online?'online':'offline';b.textContent=online?'● Online':'● Offline'}const c=get('daddyConnection');if(c)c.textContent=(ready?'พร้อมใช้งานออฟไลน์':'กำลังเตรียมไฟล์ออฟไลน์')+' · บันทึกในเครื่อง';if(get('ddCloud'))get('ddCloud').textContent='ไม่เชื่อมบัญชีหรือ Cloud';if(get('ddVerified'))get('ddVerified').textContent='สำรองข้อมูลด้วยไฟล์ในเมนูย้อนหลัง';if(get('ddLocal'))get('ddLocal').textContent='ข้อมูลสุขภาพและเกมอยู่ในเครื่องนี้';}
const b=get('ddStatusButton'),d=get('ddStatusDetails');if(b&&d){b.onclick=()=>{d.hidden=!d.hidden;b.setAttribute('aria-expanded',String(!d.hidden));paint()};get('ddStatusHistory').onclick=()=>{d.hidden=true;go('history')}}
if('serviceWorker' in navigator){navigator.serviceWorker.register('/sw.js',{scope:'/'}).then(()=>navigator.serviceWorker.ready).then(()=>{ready=!!navigator.serviceWorker.controller;paint()}).catch(()=>paint());navigator.serviceWorker.addEventListener('controllerchange',()=>{ready=!!navigator.serviceWorker.controller;paint()})}window.addEventListener('online',paint);window.addEventListener('offline',paint);paint();
})();