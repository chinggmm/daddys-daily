(()=>{'use strict';
const gate=document.getElementById('ddJourneyGate');if(!gate)return;
let timer=0,step=0,playing=true,busy=false;
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const btn=(label,fn,cls='secondary wide')=>{const b=el('button',label,cls);b.type='button';b.onclick=fn;return b};
const image=(src,cls)=>{const e=el('img',null,cls);e.src=src;e.alt='ภาพนิทานพ่อหมีและแพนกวิน';return e};
const card=el('div',null,'ddjg-card');gate.replaceChildren(card);
function clear(){clearTimeout(timer);card.replaceChildren()}
function status(text){const p=el('p',text,'ddjg-status');p.setAttribute('role','status');card.append(p);return p}
const seenKey='dd-opening-local-v1';
function unlock(){clearTimeout(timer);gate.hidden=true;document.body.removeAttribute('data-dd-locked');window.dispatchEvent(new Event('dd-entry-ready'));}
function home(){clear();card.append(el('h1','Daddy’s Daily'),image('welcome-cozy.webp'),el('h2','บ้านเล็ก ๆ ของเรา'),btn('เปิดประตูบ้าน',()=>{step=0;playing=true;draw()},'primary wide'));}
function finish(){try{localStorage.setItem(seenKey,'1')}catch(e){console.warn('Opening status not saved',e)}unlock()}
function draw(){clear();const slides=window.DDJourneySlides;if(!Array.isArray(slides)||slides.length!==7){status('ภาพเปิดตัวไม่ครบ');card.append(btn('เข้าสู่บ้าน',finish,'primary wide'));return}const s=slides[step];card.append(el('small','Welcome to Our World'),image(s.image,'ddjg-slide'),el('h2',s.title),el('p',s.text));const nav=el('div',null,'ddjg-nav'),back=btn('‹',()=>{step--;draw()}),next=()=>{if(step===6)finish();else{step++;draw()}};back.disabled=step===0;back.setAttribute('aria-label','ย้อนกลับ');const forward=btn(step===6?'เปิดประตูบ้าน':'›',next);forward.setAttribute('aria-label',step===6?'เปิดประตูบ้าน':'ถัดไป');const pause=btn(playing?'Ⅱ':'▶',()=>{playing=!playing;draw()});pause.setAttribute('aria-label',playing?'หยุดเล่นอัตโนมัติ':'เล่นต่ออัตโนมัติ');nav.append(back,pause,forward);const skip=btn('ข้ามและเข้าสู่บ้าน',finish,'ddjg-skip');card.append(nav,skip);if(playing)timer=setTimeout(next,6500)}
// Recovery is managed by the project owner outside this app.
try{if(localStorage.getItem(seenKey))unlock();else home()}catch(e){home()}
})();
