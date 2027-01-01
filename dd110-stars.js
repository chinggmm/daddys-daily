/* Daddy's Daily: Star diary, constellations and meteor nights. */
(() => {
'use strict';
const KEY='dd110-star-diary-v1', START='2027-01-02';
const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
function clock(date=new Date()){const p=Object.fromEntries(fmt.formatToParts(date).map(x=>[x.type,x.value]));return {day:p.year+'-'+p.month+'-'+p.day,hour:+p.hour}}
function dateLabel(day){const d=new Date(day+'T12:00:00+07:00');return isNaN(d)?day:new Intl.DateTimeFormat('th-TH',{timeZone:'Asia/Bangkok',day:'numeric',month:'short',year:'numeric'}).format(d)}
const events=[
 ['2027-01-02','2027-01-02','คืนเปิดสมุดดาว','คืนพิเศษในโลกของป๊า'],
 ['2027-01-03','2027-01-04','ควอดแรนติดส์','Quadrantids'],
 ['2027-04-22','2027-04-23','ไลริดส์','Lyrids'],
 ['2027-05-05','2027-05-06','อีตาอควอริดส์','Eta Aquariids'],
 ['2027-08-12','2027-08-13','เพอร์เซอิดส์','Perseids'],
 ['2027-10-21','2027-10-22','โอไรออนิดส์','Orionids'],
 ['2027-10-30','2027-10-30','คืนดาวแห่งลูกสาว','คืนพิเศษในโลกของป๊า'],
 ['2027-11-17','2027-11-18','ลีโอนิดส์','Leonids'],
 ['2027-12-13','2027-12-14','เจมินิดส์','Geminids']
];
const shapes=[
 ['bear','หมีใหญ่','Ursa Major','ป๊าคือความอบอุ่นและความปลอดภัยของหนู',[[13,55],[27,40],[42,40],[57,25],[83,23],[87,63],[58,61]],null],
 ['cub','หมีเล็ก','Ursa Minor','หนูจะคอยอยู่ข้างป๊าเสมอ',[[13,24],[29,31],[44,47],[62,54],[79,39],[87,73],[65,83]],null],
 ['fish','ปลา','Pisces','ความสุขเล็ก ๆ ที่ป๊าได้จากการเลี้ยงปลา',[[14,23],[27,42],[48,70],[68,46],[83,24],[91,38],[80,48],[68,46]],null],
 ['swan','หงส์','Cygnus','ขอให้ป๊ามีเวลาพักใจและมีความสงบ',[[50,12],[50,37],[50,78],[50,37],[13,41],[50,37],[87,41]],null],
 ['hunter','นายพราน','Orion','ความพยายามของป๊ามีความหมายเสมอ',[[23,19],[44,47],[55,50],[66,52],[83,84],[66,52],[80,17],[44,47],[19,85]],null],
 ['queen','แคสซิโอเปีย','Cassiopeia','แม้เส้นทางมีขึ้นลง ก็ยังสวยงามในแบบของมัน',[[12,31],[29,66],[49,25],[69,65],[88,32]],null],
 ['penguin','แพนกวิน','กลุ่มดาวของชิงชิง','ไม่ว่าป๊าอยู่ที่ไหน หนูก็เป็นกำลังใจให้',[[50,14],[70,29],[82,63],[68,84],[32,84],[18,63],[30,29],[50,14]],null],
 ['tiger','ปลาเสือตอคู่','กลุ่มดาวพิเศษ','ความสุขของป๊าอยู่ในสิ่งที่ป๊ารัก',[[12,21],[45,26],[53,11],[53,40],[45,26],[12,34],[12,21],[57,64],[87,61],[95,47],[95,77],[87,61],[57,78],[57,64]],null],
 ['tea','ถ้วยมัทฉะ','กลุ่มดาวพิเศษ','สละเวลาจิบชาอุ่น ๆ เพื่อดูแลตัวเองนะคะ',[[17,42],[25,72],[65,72],[75,42],[17,42],[76,22],[91,44],[75,53],[75,42]],null],
 ['home','บ้านหมี','กลุ่มดาวพิเศษ','บ้านคือที่พักใจของป๊าเสมอ',[[13,43],[50,13],[87,43],[76,43],[76,83],[24,83],[24,43],[13,43]],null],
 ['bond','สายใยพ่อลูก','กลุ่มดาวลับ','ไม่ว่าป๊าจะอยู่ที่ไหน เรามองท้องฟ้าผืนเดียวกัน',[[50,87],[15,53],[13,29],[30,17],[50,39],[70,17],[87,29],[85,53],[50,87]],'stars']
];
const statuses={
 waiting:['ยังไม่ได้อัปเดต','ความตั้งใจของป๊าจะค่อย ๆ เติบโตในจังหวะของป๊าเองนะคะ'],
 done:['ทำสำเร็จแล้ว','เก่งมากเลยค่ะป๊า หนูภูมิใจในตัวป๊ามาก ๆ เลยนะ 💙'],
 progress:['กำลังไปได้ดี','ค่อย ๆ ไปนะคะป๊า ทุกความพยายามของป๊ามีความหมายเสมอ'],
 hard:['ยังไม่เป็นอย่างที่ตั้งใจ','ไม่เป็นไรเลยค่ะป๊า หนูยังภูมิใจในตัวป๊าเหมือนเดิมนะ ไม่ต้องสำเร็จทุกเรื่องก็ได้'],
 rest:['ขอพักก่อน','พักบ้างก็ได้นะคะ การดูแลตัวเองก็เป็นความสำเร็จอย่างหนึ่งเหมือนกัน']
};
function load(){try{const r=JSON.parse(localStorage.getItem(KEY)||'{}')||{};return {goals:Array.isArray(r.goals)?r.goals:[],found:Array.isArray(r.found)?r.found:[],lastDiscovery:r.lastDiscovery||'',selected:r.selected||''}}catch(e){return {goals:[],found:[],lastDiscovery:'',selected:''}}}
function save(r){try{localStorage.setItem(KEY,JSON.stringify(r));return true}catch(e){return false}}
const stars=r=>r.goals.reduce((sum,g)=>sum+(g.history||[]).reduce((n,h)=>n+(h.star?1:0),0),0);
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
function reward(g,kind,day,note=''){const history=g.history||(g.history=[]);const star=!history.some(h=>h.day===day&&h.kind===kind&&h.star)||false; // one creation and one review per goal per day, irrespective of review status
 const record={day,kind,status:g.status,note,star};history.unshift(record);return star;
}
function eventNow(now=new Date()){const {day,hour}=clock(now);if(day<START)return null;const prev=clock(new Date(now.getTime()-86400000)).day;
 return events.find(e=>(hour>=19&&day>=e[0]&&day<=e[1])||(hour<5&&prev>=e[0]&&prev<=e[1]))||null;
}
function upcoming(now=new Date()){const {day}=clock(now);return events.find(e=>e[1]>=day)||null}
function el(tag,cls='',txt=''){const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e}
function btn(txt,fn,cls=''){const b=el('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b}
function draw(canvas,shape,steps=Infinity,numbered=false){const g=canvas.getContext('2d');if(!g)return;const w=canvas.width=420,h=canvas.height=230;g.clearRect(0,0,w,h);
 const xy=shape[4].map(([x,y])=>[x*w/100,y*h/100]);g.lineWidth=2.2;g.strokeStyle='#b8e6ffb5';g.shadowColor='#77c5ff';g.shadowBlur=7;
 for(let i=1;i<xy.length&&i<=steps;i++){g.beginPath();g.moveTo(...xy[i-1]);g.lineTo(...xy[i]);g.stroke()}
 const unique=new Map();xy.forEach((p,i)=>{let k=p.join(',');if(!unique.has(k)||i<=steps)unique.set(k,{p,i})});
 for(const {p,i} of unique.values()){const lit=i<=steps;g.shadowBlur=lit?13:0;g.fillStyle=lit?'#fff4c7':'#7ea3bf';g.beginPath();g.arc(...p,lit?4.8:3.5,0,2*Math.PI);g.fill()}
 if(numbered&&steps+1<xy.length){const [x,y]=xy[steps+1];g.shadowBlur=12;g.strokeStyle='#ffe39a';g.lineWidth=2;g.beginPath();g.arc(x,y,12,0,2*Math.PI);g.stroke()}
 g.shadowBlur=0;
}
const styles=`
#dd110-star-book{box-sizing:border-box;width:min(100% - 20px,600px);max-height:90vh;max-height:90dvh;padding:0;border:1px solid #547395;border-radius:22px;background:#122a42;color:#ecf6ff;box-shadow:0 16px 66px #020b19a0;overflow:auto;font-family:inherit;line-height:1.5}
#dd110-star-book::backdrop{background:#061221b8;backdrop-filter:blur(4px)}#dd110-star-book *{box-sizing:border-box}
#dd110-star-book .dd110-top{position:sticky;top:0;z-index:3;display:flex;align-items:center;justify-content:space-between;gap:10px;background:#122a42;padding:16px 17px 10px;border-bottom:1px solid #41617c}
#dd110-star-book h2{margin:0;font-size:19px;color:#fff5d6}#dd110-star-book h3{margin:0 0 7px;font-size:17px;color:#ffe8a7}#dd110-star-book p{margin:5px 0;overflow-wrap:anywhere}
#dd110-star-book .dd110-body{padding:13px 15px 20px}#dd110-star-book .dd110-tabs{display:flex;gap:6px;padding:10px 15px 0}
#dd110-star-book button{font:inherit;cursor:pointer;color:#e9f7ff;background:#234866;border:1px solid #6a8ba8;border-radius:12px;padding:9px 12px;min-height:44px;line-height:1.35;white-space:normal}
#dd110-star-book button.dd110-primary,#dd110-star-book button[aria-selected=true]{background:#f9e4aa;color:#253c50;border-color:#f9e4aa;font-weight:700}
#dd110-star-book button:disabled{opacity:.5;cursor:default}#dd110-star-book button:focus-visible,#dd110-star-book textarea:focus-visible{outline:2px solid #ffdb87;outline-offset:2px}
#dd110-star-book .dd110-tabs button{flex:1;font-size:13px;padding:7px 4px}#dd110-star-book .dd110-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#dd110-star-book .dd110-card{padding:14px;margin:10px 0;border:1px solid #496882;background:#193852;border-radius:15px;overflow-wrap:anywhere}
#dd110-star-book .dd110-muted{color:#c1d9eb;font-size:13px}#dd110-star-book .dd110-gift{padding:14px;background:#3c4b63;border:1px solid #dbc17c;border-radius:15px;color:#fff2cb;margin:10px 0;white-space:pre-line}
#dd110-star-book textarea{background:#0e263a;color:#fff;border:1px solid #7495af;border-radius:12px;width:100%;padding:11px;resize:vertical;font:inherit;min-height:82px;font-size:16px}
#dd110-star-book .dd110-actions{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0 0}#dd110-star-book .dd110-actions button{flex:1}
#dd110-star-book details{margin-top:10px;color:#c9deed}#dd110-star-book summary{cursor:pointer;padding:8px 0}#dd110-star-book .dd110-history{padding:8px 0;border-top:1px solid #4e6c82}
#dd110-star-book .dd110-canvas{display:block;width:100%;aspect-ratio:420/230;background:radial-gradient(ellipse at 50% 45%,#2f5573,#102a47 75%);border-radius:14px;touch-action:manipulation;margin:8px 0;max-width:420px;margin-inline:auto}
#dd110-star-book .dd110-event{padding:12px 0;border-bottom:1px solid #3d5e7a}#dd110-star-book .dd110-event strong{display:block;color:#ffedbc}
#dd90-star-view .dd110-entry{display:flex;flex-wrap:wrap;gap:7px;width:100%;justify-content:center}
#dd90-star-view .dd110-entry button{min-height:42px;font-size:14px;padding:7px 10px;background:#f2e4b7;border-color:#c2ad77}
#dd90-star-view .dd110-entry-text{display:block;width:100%;font-size:13px;line-height:1.35;color:#fbeac7;margin:0;text-align:center}
.dd110-meteor-layer{position:absolute;inset:0 0 45%;z-index:2;overflow:hidden;pointer-events:none}
.dd110-meteor{position:absolute;pointer-events:auto;cursor:pointer;border:0;padding:0;min-width:44px;min-height:44px;background:transparent!important;left:var(--x);top:var(--y);width:clamp(45px,12vw,130px);height:44px;transform:rotate(-37deg);filter:drop-shadow(0 0 5px #d8efff);animation:dd110-fall 1.65s ease-in forwards}.dd110-meteor:after{content:'';position:absolute;left:0;right:0;top:50%;height:2px;background:linear-gradient(90deg,#ffffff00,#a4ddff7a,#ffffff)}
@keyframes dd110-fall{0%{opacity:0;translate:0 0}15%{opacity:1}75%{opacity:.9}100%{opacity:0;translate:-90px 65px}}
.dd110-skyshape{pointer-events:none;position:absolute;top:4%;left:36%;width:29%;height:30%;z-index:1;object-fit:contain}
.dd110-skyname{position:absolute;left:35%;top:31%;width:32%;text-align:center;color:#fff4cf;text-shadow:0 1px 7px #001b31;font-size:clamp(9px,1.6vw,13px);z-index:2;pointer-events:none}
@media(prefers-reduced-motion:reduce){.dd110-meteor{animation:none;opacity:.75}}
`;
const css=el('style');css.textContent=styles;document.head.append(css);
function openBook(initial,refresh){if(document.getElementById('dd110-star-book'))return;
 const dialog=el('dialog');dialog.id='dd110-star-book';dialog.setAttribute('aria-label','สมุดดวงดาวของป๊า');
 const head=el('div','dd110-top');head.append(el('h2','','สมุดดวงดาวของป๊า'),btn('ปิด ✕',()=>dialog.close()));
 const tabs=el('div','dd110-tabs'),body=el('div','dd110-body');dialog.append(head,tabs,body);document.body.append(dialog);
 let tab=initial||'goals',gift='',discovering='',step=0,reviewing='',editing='',archiving='',draft='';
 dialog.addEventListener('close',()=>{dialog.remove();refresh?.()},{once:true});
 const write=r=>{if(!save(r)){gift='บันทึกไม่สำเร็จ พื้นที่บนอุปกรณ์อาจเต็ม ลองอีกครั้งนะคะ';return false}refresh?.();return true};
 const render=()=>{
  const r=load(),day=clock().day;
  tabs.replaceChildren();[['goals','⭐ ความตั้งใจ'],['sky','✨ กลุ่มดาว'],['calendar','🌠 คืนดาวตก']].forEach(([key,label])=>{let b=btn(label,()=>{tab=key;gift='';render()});b.setAttribute('aria-selected',String(tab===key));tabs.append(b)});
  body.replaceChildren();
  if(gift){const note=el('div','dd110-gift',gift);note.setAttribute('role','status');body.append(note)}
  if(tab==='goals'){
   const active=r.goals.filter(g=>!g.archived&&g.status!=='done');
   const pending=active.filter(g=>!(g.history||[]).some(h=>h.kind==='review'&&h.day===day));
   body.append(el('h3','','⭐ ดาวกำลังใจ '+stars(r)+' ดวง'),el('p','dd110-muted','ทุกความพยายามของป๊ามีค่า ไม่ว่าผลจะเป็นอย่างไร'));
   if(pending.length)body.append(el('p','','ความตั้งใจครั้งก่อนเป็นอย่างไรบ้างคะ? ยังมี '+pending.length+' เรื่องที่ป๊ามาเล่าให้หนูฟังได้'));
   const form=el('div','dd110-card');form.append(el('h3','','ฝากความตั้งใจใหม่'));
   const input=el('textarea');input.placeholder='ป๊าอยากตั้งใจทำอะไรบ้างคะ?';input.maxLength=500;input.setAttribute('aria-label','ความตั้งใจใหม่');input.value=draft;input.addEventListener('input',()=>{draft=input.value;add.disabled=!draft.trim()});
   const add=btn('ฝากไว้กับดาว ⭐',()=>{
    const wish=input.value.trim();if(!wish)return;
    const latest=load(),g={id:id(),text:wish,created:day,status:'waiting',history:[]};reward(g,'create',day);latest.goals.unshift(g);
    if(write(latest)){draft='';gift='⭐ หนูมอบดาวกำลังใจให้ป๊า 1 ดวงค่ะ ขอให้ป๊าค่อย ๆ ทำตามที่ตั้งใจนะคะ'}render()
   },'dd110-primary');add.disabled=!draft.trim();form.append(input,el('div','dd110-muted','เพิ่มได้หลายเรื่อง ไม่ต้องรอให้เรื่องเดิมเสร็จ'),add);body.append(form);
   if(!r.goals.length)body.append(el('p','dd110-muted','มาค่อย ๆ ฝากความตั้งใจเรื่องแรกไว้กับดวงดาวกันนะคะ'));
   function goalcard(g,container){
    const card=el('article','dd110-card'),status=statuses[g.status]||statuses.waiting;
    card.append(el('h3','',g.text),el('p','dd110-muted','เริ่ม '+dateLabel(g.created)+' · '+status[0]+' · ⭐ '+(g.history||[]).filter(h=>h.star).length+' ดวง'));
    if(editing===g.id){const field=el('textarea');field.value=g.text;field.maxLength=500;field.setAttribute('aria-label','แก้ความตั้งใจ');const row=el('div','dd110-actions');row.append(btn('บันทึก',()=>{const t=field.value.trim();if(!t)return;g.text=t;if(write(r))editing='';render()},'dd110-primary'),btn('ยกเลิก',()=>{editing='';render()}));card.append(field,row)}
    if(reviewing===g.id&&!g.archived){card.append(el('p','','ความตั้งใจนี้เป็นอย่างไรบ้างคะ?'));const note=el('textarea');note.placeholder='เล่าให้หนูฟังเพิ่มเติมได้ (ไม่จำเป็น)';note.maxLength=500;note.setAttribute('aria-label','บันทึกเพิ่มเติม');card.append(note);const grid=el('div','dd110-grid');
    for(const k of ['done','progress','hard','rest'])grid.append(btn(statuses[k][0],()=>{g.status=k;const awarded=reward(g,'review',day,note.value.trim());if(write(r)){reviewing='';gift=(awarded?'⭐ หนูมอบดาวกำลังใจให้ป๊า 1 ดวงค่ะ\n':'💙 ')+statuses[k][1]}render()}));card.append(grid)}
    const actions=el('div','dd110-actions');
    if(!g.archived){actions.append(btn(reviewing===g.id?'ยกเลิกการตอบ':'เล่าให้หนูฟัง',()=>{reviewing=reviewing===g.id?'':g.id;gift='';render()},'dd110-primary'),btn('แก้ไข',()=>{editing=g.id;render()}),btn('เก็บเข้าความทรงจำ',()=>{archiving=g.id;render()}))}
    else actions.append(btn('นำกลับมา',()=>{g.archived=false;if(write(r))gift='ยินดีต้อนรับความตั้งใจนี้กลับมาค่ะ';render()}));
    card.append(actions);
    if(archiving===g.id){card.append(el('p','','เก็บเรื่องนี้ไว้ในความทรงจำโดยไม่ลบบันทึกและดาวนะคะ?'));const confirm=el('div','dd110-actions');confirm.append(btn('เก็บไว้',()=>{g.archived=true;if(write(r))archiving='';render()}),btn('ยกเลิก',()=>{archiving='';render()}));card.append(confirm)}
    const history=el('details');history.append(el('summary','','ความทรงจำ ('+(g.history||[]).length+')'));
    for(const h of g.history||[]){const item=el('div','dd110-history');item.append(el('p','dd110-muted',dateLabel(h.day)+(h.star?' · ⭐':'')),el('p','',h.kind==='create'?'ฝากความตั้งใจ':(statuses[h.status]||statuses.waiting)[0]));if(h.note)item.append(el('p','',h.note));if(h.kind==='review')item.append(el('p','dd110-muted',(statuses[h.status]||statuses.waiting)[1]));history.append(item)}card.append(history);container.append(card)
   }
   r.goals.filter(g=>!g.archived).forEach(g=>goalcard(g,body));
   const archived=r.goals.filter(g=>g.archived);if(archived.length){const folder=el('details');folder.append(el('summary','','ความทรงจำที่เก็บไว้ ('+archived.length+')'));archived.forEach(g=>goalcard(g,folder));body.append(folder)}
   body.append(el('p','dd110-muted','บันทึกส่วนตัวเก็บในเบราว์เซอร์นี้ อัปเดตได้ทุกเมื่อ และได้รับดาวจากการเล่าให้หนูฟังเรื่องละ 1 ดวงต่อวัน'));
  }
  if(tab==='sky'){
   body.append(el('h3','','สมุดสะสมกลุ่มดาว '+r.found.length+'/'+shapes.length),el('p','dd110-muted','เชื่อมดาวตามแสงวงทองทีละดวง ค้นพบได้วันละ 1 กลุ่ม แล้วเลือกกลับมาชมได้ทุกคืน'));
   const current=shapes.find(s=>s[0]===discovering);
   if(current&&!r.found.includes(current[0])&&r.lastDiscovery!==day&&(!current[5]||stars(r)>=5)){
    const card=el('div','dd110-card');card.append(el('h3','','กำลังค้นพบ '+current[1]));
    const canvas=el('canvas','dd110-canvas');canvas.setAttribute('aria-label','แผนภาพกลุ่มดาว '+current[1]);card.append(canvas);draw(canvas,current,step,true);
    const progress=el('p','dd110-muted',(step+1)+' / '+current[4].length+' ตำแหน่ง');card.append(progress);
    function advance(){if(step<current[4].length-1){step++;if(step===current[4].length-1){const latest=load();if(latest.lastDiscovery===day)return render();latest.found.push(current[0]);latest.lastDiscovery=day;latest.selected=current[0];if(write(latest)){gift='✨ ค้นพบกลุ่มดาว'+current[1]+'แล้วค่ะ! '+current[3];discovering='';step=0}render()}else{draw(canvas,current,step,true);progress.textContent=(step+1)+' / '+current[4].length+' ตำแหน่ง'}}}
    canvas.addEventListener('pointerdown',e=>{const rect=canvas.getBoundingClientRect(),p=current[4][step+1];if(!p)return;const dx=(e.clientX-rect.left)-p[0]*rect.width/100,dy=(e.clientY-rect.top)-p[1]*rect.height/100;if(Math.hypot(dx,dy)<24)advance()});card.append(btn('เชื่อมดาวดวงถัดไป',advance,'dd110-primary'),btn('กลับ',()=>{discovering='';step=0;render()}));body.append(card)
   }
   if(r.lastDiscovery===day)body.append(el('p','dd110-muted','วันนี้ค้นพบกลุ่มดาวแล้ว พรุ่งนี้กลับมาค้นพบกลุ่มใหม่ได้นะคะ'));
   for(const s of shapes){
    const found=r.found.includes(s[0]),locked=s[5]&&stars(r)<5;
    const card=el('div','dd110-card');card.append(el('h3','',(found?'✨ ':locked?'🔒 ':'☆ ')+'กลุ่มดาว'+s[1]),el('p','dd110-muted',s[2]));
    if(found){const canvas=el('canvas','dd110-canvas');canvas.setAttribute('aria-label','แผนภาพกลุ่มดาว '+s[1]);card.append(canvas);draw(canvas,s);card.append(el('p','',s[3]));card.append(btn(r.selected===s[0]?'กำลังแสดงบนท้องฟ้า':'ชมบนท้องฟ้า',()=>{r.selected=s[0];if(write(r))dialog.close();else render()},'dd110-primary'))}
    else{const b=btn(locked?'สะสมดาวกำลังใจ 5 ดวงเพื่อปลดล็อก':'เริ่มค้นหา',()=>{discovering=s[0];step=0;gift='';render();body.scrollIntoView({block:'start'})});b.disabled=Boolean(locked)||r.lastDiscovery===day;card.append(b)}
    body.append(card)
   }
   body.append(el('p','dd110-muted','กลุ่มดาวสมมติและแผนภาพแบบย่อเพื่อความสนุกในเกม กลุ่มดาวเมษและกันย์เดิมยังอยู่บนฟ้าเสมอ'));
  }
  if(tab==='calendar'){
   const active=eventNow(),next=upcoming();body.append(el('h3','','คืนแห่งดาวตก 2027'));
   if(active)body.append(el('div','dd110-gift','🌠 คืนนี้มี'+active[2]+' ชมดาวตกกับหนูและฝากความตั้งใจได้นะคะ'));
   else if(next)body.append(el('div','dd110-gift','คืนถัดไป: '+next[2]+' · '+dateLabel(next[0])));
   for(const e of events){const item=el('div','dd110-event');item.append(el('strong','',e[2]),el('p','',dateLabel(e[0])+(e[0]===e[1]?'':' – '+dateLabel(e[1]))),el('p','dd110-muted',e[3]+' · ตั้งแต่ 19:00 น. ถึง 05:00 น. เช้าวันถัดไป'));body.append(item)}
   body.append(el('p','dd110-muted','วันที่ฝนดาวตกอิงปฏิทิน IMO ปี 2027 แต่เวลาแสดงเป็นเวลาในเกม (ไทย) ไม่ใช่เวลาสังเกตจริง'));
  }
 };
 render();try{dialog.showModal()}catch(e){dialog.remove()}
}
window.dd110MapReminder=(scene,starsButton)=>{
 if(!starsButton||clock().day<START)return;
 const day=clock().day,next=upcoming(),active=eventNow();
 if(!next&&!active)return;
 const event=active||next,days=(Date.parse(event[0])-Date.parse(day))/86400000;
 if(!active&&!(days>=0&&days<=1))return;
 const banner=btn(active?'🌠 คืนนี้มี'+event[2]+' ไปดูดาวกันค่ะ':days===0?'🌠 คืนนี้ 19:00 น. · '+event[2]:'🌠 พรุ่งนี้มีฝนดาวตก · '+event[2],()=>starsButton.click());
 banner.style.cssText='display:block;width:100%;margin:8px 0;padding:10px;border-radius:12px;border:1px solid #779cb6;color:#284c66;background:#e9f5ff;font:inherit;font-weight:700';
 scene.before(banner);
};
window.dd110MountStars=(frame,foot,dialog,message)=>{
 if(clock().day<START)return;
 const group=el('div','dd110-entry'),notice=el('p','dd110-entry-text'),meteor=el('div','dd110-meteor-layer');
 frame.append(meteor);
 const selected=el('canvas','dd110-skyshape'),selectedName=el('div','dd110-skyname');selected.setAttribute('aria-hidden','true');frame.append(selected,selectedName);
 const wish=btn('⭐ ความตั้งใจ',()=>openBook('goals',refresh)),sky=btn('✨ กลุ่มดาว',()=>openBook('sky',refresh)),calendar=btn('🌠 คืนดาวตก',()=>openBook('calendar',refresh));
 group.append(notice,wish,sky,calendar);foot.append(group);
 let last=0,lastEvent='',lastSelection='';
 function refresh(){const r=load(),day=clock().day,active=eventNow(),next=upcoming();const pending=r.goals.filter(g=>!g.archived&&g.status!=='done'&&!(g.history||[]).some(h=>h.kind==='review'&&h.day===day)).length;
  wish.textContent='⭐ ความตั้งใจ · '+stars(r);sky.textContent='✨ กลุ่มดาว '+r.found.length+'/'+shapes.length;
  notice.textContent=(active?'🌠 คืน'+active[2]:next?'คืนดาวตกถัดไป '+dateLabel(next[0]):'คืนนี้มาชมดาวด้วยกันนะคะ')+(pending?' · มี '+pending+' เรื่องให้หนูคอยไถ่ถาม':'');
  if(active&&lastEvent!==active[0]){message.textContent='คืนนี้มีดาวตกค่ะป๊า ฝากความตั้งใจไว้กับดวงดาวด้วยกันนะคะ';lastEvent=active[0]}
  const s=shapes.find(x=>x[0]===r.selected&&r.found.includes(x[0]));selected.hidden=!s;selectedName.hidden=!s;if(s&&lastSelection!==s[0]){draw(selected,s);selectedName.textContent=s[1]}lastSelection=s?s[0]:'';
 }
 function fall(){const node=btn('',()=>openBook('goals',refresh),'dd110-meteor');node.setAttribute('aria-label','ฝากความตั้งใจไว้กับดาวตก');node.tabIndex=-1;node.style.setProperty('--x',(18+Math.random()*74)+'%');node.style.setProperty('--y',(4+Math.random()*58)+'%');meteor.append(node);setTimeout(()=>node.remove(),1900)}
 const tick=()=>{refresh();const active=eventNow(),now=Date.now(),interval=active?3300:38000;if(now-last>interval){last=now;fall();if(active&&Math.random()<.45)setTimeout(()=>{if(dialog.open)fall()},520)}};
 refresh();last=Date.now();if(eventNow())fall();const timer=setInterval(tick,1000);dialog.addEventListener('close',()=>clearInterval(timer),{once:true});
};
})();
