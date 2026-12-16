(()=>{'use strict';
let busy=false,shown=false;
function letter(){if(shown||!DDFishSeason.run())return;shown=true;
 const d=document.createElement('dialog');d.id='dd-fish-gift-reissue-dialog';d.style.cssText='width:min(92vw,560px);max-width:92vw;max-height:84vh;max-height:84dvh;overflow:hidden;border:1px solid #dacfb5;border-radius:20px;background:#fffaf0;color:#395768;padding:0;font:inherit;box-sizing:border-box;margin:auto';
 const wrap=document.createElement('div');wrap.style.cssText='display:flex;flex-direction:column;max-height:80vh;max-height:80dvh;min-height:0';d.append(wrap);
 const body=document.createElement('div');body.style.cssText='padding:18px 18px 4px;overflow:auto;min-height:0;flex:1 1 auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch';wrap.append(body);
 const add=(tag,text,parent=body)=>{const x=document.createElement(tag);x.textContent=text;parent.append(x);return x};
 add('h2','จดหมายถึงคุณพ่อหมี');add('h3',DDFishSeason.title);add('p',DDFishSeason.text);add('h3','ของขวัญจากลูกสาว');window.DDGiftGrid(body);add('p','พ่อหายงอนหนูหรือยังคะะะ');
 const footer=document.createElement('div');footer.style.cssText='flex:0 0 auto;padding:12px 18px 18px;background:#fffaf0;border-top:1px solid #e6dbc3;position:relative;z-index:1;pointer-events:auto';wrap.append(footer);
 const status=add('div','',footer);status.setAttribute('role','status');status.style.cssText='font-size:14px;line-height:1.5';
 const b=add('button','รับของขวัญจากลูกสาว',footer);b.className='primary wide';b.type='button';b.style.cssText='min-height:52px;width:100%;margin:0;touch-action:manipulation;pointer-events:auto;white-space:normal';
 let claiming=false;b.addEventListener('click',async()=>{if(claiming)return;claiming=true;b.disabled=true;status.textContent='กำลังเก็บของขวัญค่ะ';try{await DDFishSeason.claim();status.textContent='รับของขวัญครบแล้วค่ะ';d.close();d.remove();location.reload()}catch(e){console.warn('Gift claim:',e);status.textContent='ยังรับไม่สำเร็จค่ะ ลองกดอีกครั้งได้โดยไม่รับซ้ำ';b.disabled=false;claiming=false}});
 d.addEventListener('cancel',e=>e.preventDefault());document.body.append(d);d.showModal();
}
function check(){if(document.body.hasAttribute('data-dd-locked')||busy||shown||document.hidden||document.querySelector('dialog[open],#specialPresentation'))return;busy=true;try{if(DDFishSeason.run())letter()}catch(e){console.warn('Gift dialog:',e);shown=false}finally{busy=false}}
if(document.readyState==='complete')setTimeout(check,800);else window.addEventListener('load',()=>setTimeout(check,800),{once:true});window.addEventListener('dd-entry-ready',check);window.addEventListener('online',check);document.addEventListener('visibilitychange',check);let tries=0;const poll=setInterval(()=>{if(++tries>60||shown)clearInterval(poll);else check()},2500);
})();
