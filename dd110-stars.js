/* Daddy's Daily: Star diary, constellations and meteor nights. */
(() => {
'use strict';
const KEY='dd110-star-diary-v1', START='2027-01-02';
const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
function clock(date=new Date()){const p=Object.fromEntries(fmt.formatToParts(date).map(x=>[x.type,x.value]));return {day:p.year+'-'+p.month+'-'+p.day,hour:+p.hour}}
function dateLabel(day){const d=new Date(day+'T12:00:00+07:00');return isNaN(d)?day:new Intl.DateTimeFormat('th-TH',{timeZone:'Asia/Bangkok',day:'numeric',month:'short',year:'numeric'}).format(d)}
const events=[
 ['2027-01-03','2027-01-04','ควอดแรนติดส์','Quadrantids'],
 ['2027-04-22','2027-04-23','ไลริดส์','Lyrids'],
 ['2027-05-05','2027-05-06','อีตาอควอริดส์','Eta Aquariids'],
 ['2027-08-12','2027-08-13','เพอร์เซอิดส์','Perseids'],
 ['2027-10-21','2027-10-22','โอไรออนิดส์','Orionids'],
 ['2027-10-30','2027-10-30','คืนดาวแห่งลูกสาว','คืนพิเศษในโลกของพ่อ'],
 ['2027-11-17','2027-11-18','ลีโอนิดส์','Leonids'],
 ['2027-12-13','2027-12-14','เจมินิดส์','Geminids']
];
const shapes=[
 ['bear','หมีใหญ่','Ursa Major','พ่อคือความอบอุ่นและความปลอดภัยของหนู',[[13,55],[27,40],[42,40],[57,25],[83,23],[87,63],[58,61]],null],
 ['cub','หมีเล็ก','Ursa Minor','หนูจะคอยอยู่ข้างพ่อเสมอ',[[13,24],[29,31],[44,47],[62,54],[79,39],[87,73],[65,83]],null],
 ['fish','ปลา','Pisces','ความสุขเล็ก ๆ ที่พ่อได้จากการเลี้ยงปลา',[[14,23],[27,42],[48,70],[68,46],[83,24],[91,38],[80,48],[68,46]],null],
 ['swan','หงส์','Cygnus','ขอให้พ่อมีเวลาพักใจและมีความสงบ',[[50,12],[50,37],[50,78],[50,37],[13,41],[50,37],[87,41]],null],
 ['hunter','นายพราน','Orion','ความพยายามของพ่อมีความหมายเสมอ',[[23,19],[44,47],[55,50],[66,52],[83,84],[66,52],[80,17],[44,47],[19,85]],null],
 ['queen','แคสซิโอเปีย','Cassiopeia','แม้เส้นทางมีขึ้นลง ก็ยังสวยงามในแบบของมัน',[[12,31],[29,66],[49,25],[69,65],[88,32]],null],
 ['taurus','วัว','Taurus','ดาวกลุ่มนี้มีรูปตัว V ดวงตาของวัวคือดาวอัลเดบารัน',[[14,77],[45,55],[75,17],[45,55],[58,77],[86,23]],null],
 ['leo','สิงโต','Leo','กลุ่มดาวสิงโตมีแนวโค้งคล้ายเครื่องหมายคำถามกลับด้าน',[[83,75],[59,56],[58,28],[38,17],[24,33],[33,53],[46,61],[59,56],[83,75],[53,78],[46,61]],null],
 ['gemini','คนคู่','Gemini','ดาวคาสเตอร์และพอลลักซ์เป็นดาวเด่นของกลุ่มดาวคนคู่',[[28,16],[33,35],[12,55],[33,35],[37,59],[24,85],[37,59],[49,83],[37,59],[33,35],[72,36],[75,16],[72,36],[89,52],[72,36],[68,59],[64,85],[68,59],[85,81]],null],
 ['scorpius','แมงป่อง','Scorpius','ดาวแอนทาเรสมีสีออกแดง และอยู่ใกล้ส่วนลำตัวของแมงป่อง',[[12,13],[26,31],[12,48],[26,31],[12,30],[26,31],[41,39],[48,60],[54,80],[71,87],[85,73],[82,53],[70,55]],null],
 ['sagittarius','คนยิงธนู','Sagittarius','ดาวบางดวงรวมเป็นรูปกาน้ำชาซึ่งเป็นรูปแบบดาวที่จดจำง่าย',[[18,60],[30,39],[83,43],[91,55],[78,66],[72,45],[62,78],[29,75],[18,60],[30,39],[48,22],[63,41],[30,39]],null],
 ['aquila','นกอินทรี','Aquila','ดาวอัลแทร์เป็นดาวเด่นของกลุ่มดาวนกอินทรี',[[50,14],[53,33],[51,50],[31,42],[11,55],[31,42],[51,50],[67,40],[89,52],[67,40],[51,50],[56,77],[72,88]],null],
 ['lyra','พิณ','Lyra','เวกาเป็นดาวสว่างเด่นของกลุ่มดาวพิณ',[[20,15],[39,37],[54,31],[20,15],[39,37],[35,72],[65,84],[79,48],[54,31],[39,37]],null],
 ['pegasus','ม้าบิน','Pegasus','สี่เหลี่ยมใหญ่เพกาซัสเป็นรูปแบบดาวสำคัญบนฟ้า',[[17,19],[54,17],[56,67],[22,70],[17,19],[54,17],[69,31],[82,17],[69,31],[85,43],[92,57]],null],
 ['andromeda','แอนดรอเมดา','Andromeda','ในทิศของกลุ่มดาวนี้มีดาราจักรแอนดรอเมดา',[[16,62],[34,56],[54,42],[81,30],[54,42],[50,22],[62,11],[50,22],[54,42],[70,55],[89,66]],null],
 ['perseus','เพอร์ซิอัส','Perseus','กลุ่มดาวนี้เป็นที่มาของชื่อฝนดาวตกเพอร์เซอิดส์',[[28,12],[42,28],[55,42],[72,64],[87,80],[72,64],[55,42],[42,64],[20,75],[42,64],[55,42],[73,27],[88,17]],null],
 ['canismajor','สุนัขใหญ่','Canis Major','ซิริอุสเป็นดาวเด่นของกลุ่มดาวสุนัขใหญ่',[[11,28],[34,18],[47,31],[33,49],[11,28],[33,49],[52,68],[75,69],[87,88],[75,69],[87,52],[52,68],[43,86]],null],
 ['delphinus','โลมา','Delphinus','ดาวสี่ดวงเรียงกันเป็นรูปสี่เหลี่ยมข้าวหลามตัดเล็ก ๆ',[[48,12],[67,32],[53,51],[31,30],[48,12],[31,30],[53,51],[41,82]],null],
 ['coronaborealis','มงกุฎเหนือ','Corona Borealis','ดาวเรียงกันเป็นแนวโค้งคล้ายมงกุฎ',[[12,30],[20,53],[33,70],[49,76],[65,69],[80,52],[88,28]],null],
 ['draco','มังกร','Draco','แนวดาวยาวคดเคี้ยวของกลุ่มดาวมังกรอยู่ทางฟ้าเหนือ',[[12,74],[23,63],[34,48],[48,46],[63,60],[81,56],[90,36],[75,18],[58,23],[53,38],[66,47],[75,18]],null],
];
const meanings={
 bear:["ความอบอุ่นและการดูแล", "ดาวในกลุ่มหมีใหญ่ส่วนหนึ่งเรียงเป็นรูปกระบวยที่เรามองหาได้ง่าย หนูเห็นแล้วนึกถึงพ่อที่คอยดูแลเรื่องต่าง ๆ ให้ครอบครัวมาตลอด วันนี้พ่อแบ่งเวลาพักให้ตัวเองบ้างนะคะ มีเรื่องอะไรให้หนูช่วยก็เล่าให้ฟังได้ค่ะ"],
 cub:["การอยู่เคียงข้าง", "กลุ่มดาวหมีเล็กมีดาวเหนือที่ใช้เป็นจุดอ้างอิงบนท้องฟ้า หนูเลือกกลุ่มดาวนี้เพราะเหมือนมีบางอย่างคอยบอกทางให้เราแม้ในคืนที่มืด แม้เราไม่ได้อยู่ด้วยกันทุกวัน พ่อก็ไม่ต้องเก็บเรื่องที่กังวลไว้คนเดียวนะคะ"],
 fish:["ความสุขจากสิ่งที่ชอบ", "กลุ่มดาวปลาเป็นรูปปลาสองตัว ทำให้หนูนึกถึงเวลาที่พ่อได้นั่งมองปลาและดูแลตู้ปลาอย่างเพลิดเพลิน ขอให้พ่อมีเวลาทำสิ่งที่ชอบบ้างในทุกวันนะคะ ความสุขเล็ก ๆ แบบนี้ช่วยให้เราได้พักจากเรื่องวุ่นวายได้เหมือนกัน"],
 swan:["ความสงบ", "แนวดาวในกลุ่มหงส์คล้ายปีกที่กำลังกาง หนูมองแล้วรู้สึกถึงความสงบ เหมือนตอนที่เราได้วางเรื่องต่าง ๆ ลงชั่วคราวแล้วนั่งดูดาวด้วยกัน ถ้าวันนี้พ่อเหนื่อยก็พักได้เลยนะคะ ไม่ต้องรีบทำทุกอย่างให้เสร็จ"],
 hunter:["ความกล้าและก้าวเล็ก ๆ", "กลุ่มดาวนายพรานมีดาวสามดวงเรียงเป็นเข็มขัด หนูชอบที่ดาวแต่ละดวงค่อย ๆ เชื่อมกันเป็นรูปที่เราเห็นได้ชัด เหมือนความตั้งใจของพ่อที่ไม่จำเป็นต้องสำเร็จในวันเดียว ค่อย ๆ ทำทีละเรื่องนะคะ แค่เดินหน้าได้อีกนิดก็ถือว่าดีแล้ว"],
 queen:["เส้นทางของชีวิต", "ดาวในกลุ่มแคสซิโอเปียเรียงกันเป็นรูป W มีทั้งจุดสูงและจุดต่ำ เหมือนชีวิตที่มีทั้งวันที่ดีและวันที่เหนื่อยสลับกัน แต่พอเชื่อมเข้าด้วยกันก็ยังกลายเป็นกลุ่มดาวที่สวยงามได้ พ่อไม่จำเป็นต้องทำให้ทุกวันเป็นวันที่ดีเสมอไปนะคะ วันไหนเหนื่อยก็พัก แล้วค่อยเริ่มใหม่เมื่อพร้อม"],
 taurus:["ความมั่นคง", "แนวดาวในกลุ่มวัวมีส่วนที่เป็นรูปตัว V ซึ่งเป็นจุดเด่นที่จดจำได้ง่าย หนูนึกถึงความหนักแน่นของพ่อที่ค่อย ๆ สร้างสิ่งต่าง ๆ ทีละขั้น อย่าลืมว่าความมั่นคงไม่ต้องมาจากการฝืนตัวเองนะคะ พ่อค่อย ๆ ทำในจังหวะที่เหมาะกับตัวเองได้เลย"],
 leo:["ความภูมิใจ", "แนวดาวส่วนหัวของสิงโตมีรูปร่างคล้ายเครื่องหมายคำถามกลับด้าน หนูเลือกดาวนี้เพราะแม้คนที่เข้มแข็งก็มีวันที่ไม่แน่ใจเหมือนกัน หากมีเรื่องไหนที่พ่อยังหาคำตอบไม่ได้ ก็ไม่ต้องรีบตัดสินใจนะคะ ให้เวลากับตัวเองก่อนแล้วค่อยคิดใหม่"],
 gemini:["การมีคนคอยรับฟัง", "ดาวคาสเตอร์และพอลลักซ์เป็นดาวเด่นสองดวงของกลุ่มคนคู่ หนูเห็นแล้วนึกถึงเวลาที่เราคอยเล่าเรื่องต่าง ๆ ให้กันฟัง พ่อไม่ต้องเก็บทุกเรื่องไว้กับตัวเองนะคะ เมื่อไหร่ที่อยากคุย หนูพร้อมฟังค่ะ"],
 scorpius:["การเริ่มต้นใหม่", "กลุ่มดาวแมงป่องทอดแนวโค้งและมีดาวแอนทาเรสสีแดงเด่น เหมือนเส้นทางที่ไม่ได้ตรงไปตลอดแต่ยังเดินต่อได้ หากความตั้งใจของพ่อเปลี่ยนไปหรือไม่เป็นตามแผน ก็ไม่เป็นไรนะคะ ลองค่อย ๆ ปรับแล้วเริ่มใหม่เมื่อพร้อม"],
 sagittarius:["การตั้งใจไปสู่เป้าหมาย", "ชื่อกลุ่มดาวคนยิงธนูทำให้หนูนึกถึงการมีจุดหมายที่เราตั้งใจจะไปให้ถึง เหมือนความตั้งใจแต่ละเรื่องที่พ่อฝากไว้ในสมุดดาว อย่ากดดันตัวเองว่าต้องถึงเป้าหมายเร็วแค่ไหนนะคะ ขอให้พ่อเดินไปในจังหวะที่สบายใจเป็นพอ"],
 aquila:["อิสระและมุมมองใหม่", "กลุ่มดาวนกอินทรีมีดาวอัลแทร์สว่างเด่น และแนวดาวคล้ายปีกกำลังกาง หนูเลือกดาวนี้เพราะบางครั้งการถอยออกมามองเรื่องต่าง ๆ จากอีกมุมก็ทำให้เราสบายใจขึ้น พ่อให้เวลาตัวเองได้พักจากความคาดหวังบ้างนะคะ"],
 lyra:["ความสุขที่เรียบง่าย", "กลุ่มดาวพิณมีดาวเวกาเป็นดาวเด่น รูปร่างของเครื่องดนตรีทำให้หนูนึกถึงความสบายใจจากเสียงเพลงเบา ๆ หรือการนั่งจิบชา ขอให้พ่อได้มีช่วงเวลาเงียบ ๆ ที่เป็นของตัวเองบ้างนะคะ ไม่ต้องมีเรื่องใหญ่ถึงจะเป็นวันที่ดีได้"],
 pegasus:["ความหวัง", "กลุ่มดาวม้าบินมีสี่เหลี่ยมใหญ่เพกาซัสที่เป็นรูปแบบดาวสังเกตได้ง่าย หนูเลือกดาวนี้เพราะเมื่อมีสิ่งช่วยนำทาง เราก็สามารถค่อย ๆ เดินทางต่อได้ แม้วันนี้พ่อยังไม่เห็นปลายทางของบางเรื่อง ก็ไม่ต้องกังวลว่าจะต้องหาคำตอบให้ได้ทันทีนะคะ"],
 andromeda:["ความเป็นไปได้", "ในทิศของกลุ่มดาวแอนดรอเมดามีดาราจักรอยู่ไกลออกไป ทำให้หนูนึกถึงสิ่งใหม่ ๆ อีกมากที่เรายังไม่เคยค้นพบ ถ้าวันนี้มีบางเรื่องไม่เป็นตามที่พ่อหวัง ขอให้พ่อไม่รีบตัดสินว่าทุกวันจะเป็นแบบเดิม ยังมีโอกาสใหม่ ๆ รออยู่ค่ะ"],
 perseus:["ความพยายาม", "ฝนดาวตกเพอร์เซอิดส์ได้ชื่อจากบริเวณกลุ่มดาวเพอร์ซิอัส แม้ดาวตกแต่ละดวงจะปรากฏเพียงชั่วครู่ แต่ก็ยังทำให้คืนที่เรานั่งดูดาวน่าจดจำได้ เหมือนความพยายามเล็ก ๆ ของพ่อที่มีความหมาย ไม่จำเป็นต้องเป็นความสำเร็จครั้งใหญ่เสมอไปนะคะ"],
 canismajor:["การมีเพื่อนร่วมทาง", "กลุ่มดาวสุนัขใหญ่มีซิริอุสเป็นดาวสว่างเด่น หนูเลือกกลุ่มดาวนี้เพราะทำให้นึกถึงเพื่อนที่คอยอยู่ใกล้ ๆ ในวันที่เราเหนื่อย พ่อไม่ต้องจัดการทุกอย่างคนเดียวนะคะ ถ้ามีเรื่องกังวลก็เล่าให้หนูฟังได้ค่ะ"],
 delphinus:["รอยยิ้ม", "แนวดาวของกลุ่มโลมามีสี่ดวงเรียงกันเป็นรูปคล้ายข้าวหลามตัดเล็ก ๆ หนูชอบที่กลุ่มดาวเล็ก ๆ แบบนี้ก็สะดุดตาได้ เหมือนเรื่องธรรมดาที่ทำให้เรายิ้มได้ในแต่ละวัน ขอให้พ่อได้มีช่วงเวลาที่ผ่อนคลายและหัวเราะกับอะไรสนุก ๆ บ้างนะคะ"],
 coronaborealis:["คุณค่าของตัวเอง", "แนวดาวมงกุฎเหนือเรียงโค้งคล้ายมงกุฎ หนูอยากให้กลุ่มดาวนี้เป็นเครื่องเตือนใจว่าคุณค่าของพ่อไม่ได้ขึ้นอยู่กับจำนวนสิ่งที่ทำสำเร็จ วันนี้ทำได้มากหรือน้อยก็ไม่เป็นไรนะคะ พ่อดูแลตัวเองและพักให้เพียงพอก็สำคัญเหมือนกัน"],
 draco:["พลังใจ", "แนวดาวของกลุ่มมังกรทอดยาวคดเคี้ยวอยู่ทางฟ้าเหนือ ทำให้หนูนึกถึงเส้นทางที่ต้องค่อย ๆ ปรับตัวเมื่อเจอเรื่องไม่คาดคิด พ่อไม่ต้องฝืนเดินต่อทุกครั้งนะคะ บางช่วงการหยุดพักก็ช่วยให้เรามีแรงกลับมาเดินต่อได้เหมือนกัน"]
};
const statuses={
 waiting:['ยังไม่ได้อัปเดต','ความตั้งใจของพ่อจะค่อย ๆ เติบโตในจังหวะของพ่อเองนะคะ'],
 done:['ทำสำเร็จแล้ว','เก่งมากเลยค่ะพ่อ หนูภูมิใจในตัวพ่อมาก ๆ เลยนะ 💙'],
 progress:['กำลังไปได้ดี','ค่อย ๆ ไปนะคะพ่อ ทุกความพยายามของพ่อมีความหมายเสมอ'],
 hard:['ยังไม่เป็นอย่างที่ตั้งใจ','ไม่เป็นไรเลยค่ะพ่อ หนูยังภูมิใจในตัวพ่อเหมือนเดิมนะ ไม่ต้องสำเร็จทุกเรื่องก็ได้'],
 rest:['ขอพักก่อน','พักบ้างก็ได้นะคะ การดูแลตัวเองก็เป็นความสำเร็จอย่างหนึ่งเหมือนกัน']
};
function load(){try{const r=JSON.parse(localStorage.getItem(KEY)||'{}')||{};const found=Array.isArray(r.found)?[...new Set(r.found.filter(id=>shapes.some(s=>s[0]===id)))]:[];return {goals:Array.isArray(r.goals)?r.goals:[],found,lastDiscovery:r.lastDiscovery||'',selected:found.includes(r.selected)?r.selected:(found[found.length-1]||''),discoveredAt:r.discoveredAt&&typeof r.discoveredAt==='object'?r.discoveredAt:{}}}catch(e){return {goals:[],found:[],lastDiscovery:'',selected:'',discoveredAt:{}}}}
function save(r){try{localStorage.setItem(KEY,JSON.stringify(r));return true}catch(e){return false}}
const stars=r=>r.goals.reduce((sum,g)=>sum+(g.history||[]).reduce((n,h)=>n+(h.star?1:0),0),0);
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
function reward(g,kind,day,note=''){const history=g.history||(g.history=[]);const star=!history.some(h=>h.day===day&&h.kind===kind&&h.star)||false; // one creation and one review per goal per day, irrespective of review status
 const record={day,kind,status:g.status,note,star};history.unshift(record);return star;
}
function eventNow(now=new Date()){const {day,hour}=clock(now);if(day<START)return null;const prev=clock(new Date(now.getTime()-86400000)).day;
 return events.find(e=>(hour>=19&&day>=e[0]&&day<=e[1])||(hour<5&&prev>=e[0]&&prev<=e[1]))||null;
}
function openingNightActive(now=new Date()){const {day,hour}=clock(now);return (day==='2027-01-02'&&hour>=19)||(day==='2027-01-03'&&hour<5)}
const GIFT_KEY='dd115-telescope-gift-v1';
function giftClaimed(){try{return localStorage.getItem(GIFT_KEY)==='yes'}catch(_){return false}}
function claimGift(){try{localStorage.setItem(GIFT_KEY,'yes');return true}catch(_){return false}}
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
#dd115-gift-story{box-sizing:border-box;width:min(100% - 22px,540px);max-height:93vh;max-height:93dvh;overflow:auto;margin:auto;padding:0;border:1px solid #e4c68499;border-radius:24px;background:#10243c;color:#edf5ff;font-family:inherit;box-shadow:0 18px 55px #001226b0;text-align:center}
#dd115-gift-story::backdrop{background:#061221cf;backdrop-filter:blur(5px)}
#dd115-gift-story *{box-sizing:border-box}
#dd115-gift-story .dd115-scene{min-height:min(640px,81dvh);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px 17px 20px;background:linear-gradient(180deg,#071a3455,#071a34ec 67%),url('v90-stargazing.webp') center top/cover no-repeat;position:relative;overflow:hidden}
#dd115-gift-story .dd115-close{position:absolute;right:10px;top:10px;border:1px solid #d4dce18c;border-radius:50%;background:#152e48bb;color:#edf6ff;width:42px;height:42px;font-size:19px;display:grid;place-content:center;z-index:2}
#dd115-gift-story .dd115-title{font-size:clamp(23px,6vw,32px);line-height:1.3;color:#ffedc1;font-weight:700;margin:8px 0 9px;max-width:440px}
#dd115-gift-story .dd115-copy{font-size:16px;line-height:1.75;color:#e3f2ff;margin:8px 0 15px;max-width:420px}
#dd115-gift-story .dd115-art{display:block;position:relative;width:min(100%,280px);height:min(33dvh,270px);margin:7px 0 12px;object-fit:contain;filter:drop-shadow(0 5px 14px #f6cf7c2f)}
#dd115-gift-story button.dd115-art{background:transparent;border:0;padding:0;cursor:pointer;animation:dd115-glow 2.8s ease-in-out infinite}
#dd115-gift-story .dd115-art img{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none}
#dd115-gift-story .dd115-action{margin:9px 0 0;min-height:46px;padding:10px 22px;border:1px solid #ffedbd;border-radius:14px;background:#f4dfa7;color:#183149;font:inherit;font-weight:700;cursor:pointer}
#dd115-gift-story .dd115-hint{color:#f7e8c3;font-size:13px;margin:5px 0;line-height:1.5}
#dd115-gift-story .dd115-progress{display:flex;gap:7px;margin:15px 0 0;justify-content:center}
#dd115-gift-story .dd115-progress i{display:block;width:7px;height:7px;border-radius:50%;background:#b7ccde5e}
#dd115-gift-story .dd115-progress i.dd115-current{background:#ffdc8e;box-shadow:0 0 8px #ffdc8e9c}
#dd115-gift-story .dd115-feature-list{width:100%;max-width:420px;margin:9px 0;padding:0;text-align:left;list-style:none}
#dd115-gift-story .dd115-feature-list li{display:flex;gap:10px;align-items:flex-start;border-bottom:1px solid #92b4cd3a;padding:11px 3px;color:#eff6ff;font-size:15px;line-height:1.5}
#dd115-gift-story .dd115-feature-list li strong{color:#ffe2a1;display:block}
#dd115-gift-story .dd115-feature-list li small{font-size:13px;color:#c9deeb;display:block;margin-top:2px}
#dd115-gift-story .dd115-smallart{width:92px;height:100px;object-fit:contain;margin-bottom:3px}
#dd115-gift-story .dd115-error{font-size:13px;color:#ffe4b4}
#dd115-gift-story button:focus-visible{outline:2px solid #ffe2a1;outline-offset:3px}
@keyframes dd115-glow{50%{filter:drop-shadow(0 7px 17px #f7cc74a0);transform:translateY(-2px)}}
@media(prefers-reduced-motion:reduce){#dd115-gift-story button.dd115-art{animation:none}}
#dd90-star-view .dd112-telescope-hot.dd115-unopened img{object-fit:contain;object-position:center bottom;padding:22% 8% 0;filter:drop-shadow(0 1px 7px #ffe2a177)}

#dd110-star-book{box-sizing:border-box;width:min(100% - 20px,600px);max-height:90vh;max-height:90dvh;padding:0;border:1px solid #547395;border-radius:22px;background:#122a42;color:#ecf6ff;box-shadow:0 16px 66px #020b19a0;overflow:auto;font-family:inherit;line-height:1.5}
#dd110-star-book::backdrop{background:#061221b8;backdrop-filter:blur(4px)}#dd110-star-book *{box-sizing:border-box}
#dd110-star-book .dd110-top{position:sticky;top:0;z-index:3;display:flex;align-items:center;justify-content:space-between;gap:10px;background:#122a42;padding:16px 17px 10px;border-bottom:1px solid #41617c}
#dd110-star-book h2{margin:0;font-size:19px;color:#fff5d6}#dd110-star-book h3{margin:0 0 7px;font-size:17px;color:#ffe8a7}#dd110-star-book p{margin:5px 0;overflow-wrap:anywhere}
#dd110-star-book .dd110-body{padding:13px 15px 20px}#dd110-star-book .dd110-tabs{display:flex;gap:6px;padding:10px 15px 0}
#dd110-star-book button{font:inherit;cursor:pointer;color:#e9f7ff;background:#234866;border:1px solid #6a8ba8;border-radius:12px;padding:9px 12px;min-height:44px;line-height:1.35;white-space:normal}
#dd110-star-book button.dd110-primary,#dd110-star-book button[aria-selected=true]{background:#f9e4aa;color:#253c50;border-color:#f9e4aa;font-weight:700}
#dd110-star-book button:disabled{opacity:.5;cursor:default}#dd110-star-book button:focus-visible,#dd110-star-book textarea:focus-visible,#dd110-star-book .dd110-search:focus-visible{outline:2px solid #ffdb87;outline-offset:2px}
#dd110-star-book .dd110-tabs button{flex:1;font-size:13px;padding:7px 4px}#dd110-star-book .dd110-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#dd110-star-book .dd110-card{padding:14px;margin:10px 0;border:1px solid #496882;background:#193852;border-radius:15px;overflow-wrap:anywhere}
#dd110-star-book .dd110-muted{color:#c1d9eb;font-size:13px}#dd110-star-book .dd110-gift{padding:14px;background:#3c4b63;border:1px solid #dbc17c;border-radius:15px;color:#fff2cb;margin:10px 0;white-space:pre-line}
#dd110-star-book .dd110-search{background:#0e263a;color:#fff;border:1px solid #7495af;border-radius:12px;width:100%;padding:11px;font:inherit;font-size:16px;margin:8px 0}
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

#dd110-star-book .dd112-keepsake{position:relative;isolation:isolate;margin:10px 0 18px;border:1px solid #d1b87a;border-radius:22px;padding:20px 17px;background:radial-gradient(ellipse at 50% 22%,#244c78 0%,transparent 65%),linear-gradient(155deg,#0c2444,#122f4a 65%,#12283a);box-shadow:inset 0 0 32px #b6cfff10,0 8px 24px #03132375;overflow:hidden;text-align:center;color:#edf6ff}
#dd110-star-book .dd112-keepsake:before{content:'';position:absolute;inset:7px;border:1px solid #d1b87a55;border-radius:16px;pointer-events:none;z-index:-1;background:radial-gradient(circle at 12% 11%,#fff6c7 0 1px,transparent 2px),radial-gradient(circle at 84% 18%,#d6e9ff 0 1px,transparent 2px),radial-gradient(circle at 20% 35%,#d6e9ff 0 1px,transparent 2px),radial-gradient(circle at 88% 48%,#fff6c7 0 1px,transparent 2px)}
#dd110-star-book .dd112-keepsake h3{font-size:clamp(21px,5.3vw,30px);color:#fff2ca;margin:0}
#dd110-star-book .dd112-keepsake .dd112-en{font-size:12px;letter-spacing:.12em;color:#b8d0e7;margin:3px 0}
#dd110-star-book .dd112-keepsake .dd110-canvas{background:transparent;max-width:330px;margin:3px auto;aspect-ratio:420/230}
#dd110-star-book .dd112-meaning{font-size:19px;font-weight:700;color:#ffdda0;margin:5px 0 12px}
#dd110-star-book .dd112-story{text-align:left;border-top:1px solid #d1b87a55;padding:13px 5px 4px;margin:10px 0 12px;font-size:16px;line-height:1.8;color:#e7f3ff}
#dd110-star-book .dd112-letter{text-align:left;border:1px solid #c8b47674;border-radius:12px;background:#d2b77712;padding:13px;line-height:1.7;color:#fff1c8;margin:14px 0 10px}
#dd110-star-book .dd112-letter span{display:block;font-weight:700;margin-bottom:5px;font-size:13px;color:#e8d5aa}

#dd110-star-book .dd112-collection{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:8px 0 15px}
#dd110-star-book .dd112-constellation-tile{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;text-align:center;background:radial-gradient(ellipse at 50% 20%,#214968,#152e49 72%);border:1px solid #496a87;border-radius:15px;min-width:0;padding:9px 7px 12px;color:#fcebc2;font-size:14px;line-height:1.4}
#dd110-star-book .dd112-constellation-tile[hidden]{display:none!important}
#dd110-star-book .dd112-constellation-tile:disabled{opacity:.7}
#dd110-star-book .dd112-tile-sky{width:100%;height:auto;aspect-ratio:420/230;display:block}
#dd110-star-book .dd112-tile-en{color:#c2d6e6;font-size:11px;overflow-wrap:anywhere}
#dd110-star-book .dd112-tile-meaning{color:#f1d69b;font-size:12px}

#dd90-star-view .dd112-hotspot{position:absolute;z-index:3;background:transparent!important;border:0!important;padding:0!important;box-shadow:none!important;appearance:none;-webkit-appearance:none;touch-action:manipulation;cursor:pointer;display:block;margin:0;color:transparent;min-width:44px;min-height:44px}
#dd90-star-view .dd112-hotspot[hidden]{display:none!important}
#dd90-star-view .dd112-hotspot:focus-visible{outline:2px solid #ffdf88;outline-offset:2px;border-radius:8px}
#dd90-star-view .dd112-sky-hot{left:13%;top:3%;width:70%;height:40%;z-index:2}
#dd90-star-view .dd112-lantern-hot{left:85%;top:67%;width:9.6%;height:17.5%}
#dd90-star-view .dd112-calendar-hot{left:52%;top:53%;width:7%;height:11.8%}
#dd90-star-view .dd112-aurora-hot{left:90%;top:52%;width:9%;height:14%}
#dd90-star-view .dd112-telescope-hot{left:45.5%;top:64%;width:16%;height:22%;z-index:3}
#dd90-star-view .dd112-telescope-hot img{width:100%;height:100%;object-fit:contain;pointer-events:none;filter:drop-shadow(0 3px 3px #13222b55)}
#dd90-star-view .dd112-entry-hint{display:block;width:100%;text-align:center;color:#c6ddec;font-size:12px;line-height:1.5;margin:1px 0}
#dd90-star-view .dd110-meteor-layer{z-index:4}

@media(prefers-reduced-motion:reduce){.dd110-meteor{animation:none;opacity:.75}}
`;
const css=el('style');css.textContent=styles;document.head.append(css);
function openTelescopeGift(refresh){
 if(giftClaimed()||document.getElementById('dd115-gift-story'))return;
 const gift=el('dialog');gift.id='dd115-gift-story';gift.setAttribute('aria-label','ของขวัญกล้องดูดาว');
 const scene=el('section','dd115-scene');gift.append(scene);document.body.append(gift);
 let slide=0;
 function progress(){const p=el('div','dd115-progress');p.setAttribute('aria-hidden','true');for(let i=0;i<3;i++)p.append(el('i',i===slide?'dd115-current':''));return p}
 const next=()=>{slide=Math.min(2,slide+1);render()};
 function art(path,label,onClick){const b=btn('',onClick,'dd115-art');b.setAttribute('aria-label',label);const im=el('img');im.src=path;im.alt='';b.append(im);return b}
 function render(){
  scene.replaceChildren();const close=btn('×',()=>gift.close(),'dd115-close');close.setAttribute('aria-label','ปิดเรื่องราวของขวัญ');scene.append(close);
  if(slide===0){
   scene.append(el('h2','dd115-title','วันนี้หนูมีของขวัญให้พ่อค่ะ'),el('p','dd115-copy','มีสิ่งเล็ก ๆ ที่อยากให้พ่อใช้เวลานั่งพักและเพลิดเพลินกับท้องฟ้าในแต่ละวัน'),art('v115-telescope-gift.png','เปิดกล่องของขวัญ',next),el('p','dd115-hint','แตะกล่องของขวัญเพื่อเปิด'));
  }else if(slide===1){
   scene.append(el('h2','dd115-title','กล้องดูดาวของพ่อ'),art('v112-telescope.png','แตะกล้องเพื่อดูวิธีใช้งาน',next),el('p','dd115-copy','หนูเตรียมกล้องดูดาวไว้ให้พ่อ เผื่อวันไหนที่อยากนั่งพักสบาย ๆ พ่อจะได้ค่อย ๆ มองหากลุ่มดาวใหม่ ๆ ในท้องฟ้า ไม่ต้องรีบค่ะ'),el('p','dd115-hint','แตะกล้องดูดาวเพื่อดูว่าทำอะไรได้บ้าง'));
  }else{
   const img=el('img','dd115-smallart');img.src='v112-telescope.png';img.alt='กล้องดูดาว';
   scene.append(img,el('h2','dd115-title','กล้องดูดาวทำอะไรได้บ้าง?'));
   const list=el('ul','dd115-feature-list');
   const features=[['🔭','ค้นหากลุ่มดาวจริง','มี 20 กลุ่มให้ค้นหาและสะสม'],['✨','เชื่อมดาวทีละดวง','แตะหรือลากตามดาวที่ส่องแสง ค้นพบได้วันละ 1 กลุ่ม'],['📖','รับการ์ดกลุ่มดาว','อ่านเหตุผลที่เลือกดาวนั้นและข้อความห่วงใย เปิดอ่านย้อนหลังได้'],['🌌','ชมกลุ่มดาวบนท้องฟ้า','เลือกกลุ่มดาวที่ค้นพบแล้วกลับมาแสดงบนฟ้าได้']];
   for(const [symbol,title,subtitle] of features){const li=el('li');const span=el('span','',symbol);span.setAttribute('aria-hidden','true');const copy=el('div');copy.append(el('strong','',title),el('small','',subtitle));li.append(span,copy);list.append(li)}
   scene.append(list,el('p','dd115-hint','รับกล้องแล้วแตะกล้องข้างม้านั่งได้ทุกเมื่อ'));
   const feedback=el('p','dd115-error');feedback.setAttribute('role','status');scene.append(feedback);
   scene.append(btn('รับกล้องดูดาว',()=>{if(claimGift()){refresh?.();gift.close()}else feedback.textContent='ยังบันทึกไม่ได้ กรุณาลองอีกครั้ง หรือเปิดสมุดดาวจากตะเกียง'},'dd115-action'));
  }
  scene.append(progress());gift.scrollTop=0;
 }
 gift.addEventListener('close',()=>{gift.remove();refresh?.()},{once:true});
 render();try{gift.showModal()}catch(_){gift.remove()}
}

function openBook(initial,refresh){if(document.getElementById('dd110-star-book'))return;
 const dialog=el('dialog');dialog.id='dd110-star-book';dialog.setAttribute('aria-label','สมุดดวงดาวของพ่อ');
 const head=el('div','dd110-top');head.append(el('h2','','สมุดดวงดาวของพ่อ'),btn('ปิด ✕',()=>dialog.close()));
 const tabs=el('div','dd110-tabs'),body=el('div','dd110-body');dialog.append(head,tabs,body);document.body.append(dialog);
 let tab=initial||'goals',gift='',discovering='',step=0,reviewing='',editing='',archiving='',draft='',skyQuery='',cardId='';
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
   body.append(el('h3','','⭐ ดาวกำลังใจ '+stars(r)+' ดวง'),el('p','dd110-muted','ทุกความพยายามของพ่อมีค่า ไม่ว่าผลจะเป็นอย่างไร'));
   if(pending.length)body.append(el('p','','ความตั้งใจครั้งก่อนเป็นอย่างไรบ้างคะ? ยังมี '+pending.length+' เรื่องที่พ่อมาเล่าให้หนูฟังได้'));
   const form=el('div','dd110-card');form.append(el('h3','','ฝากความตั้งใจใหม่'));
   const input=el('textarea');input.placeholder='พ่ออยากตั้งใจทำอะไรบ้างคะ?';input.maxLength=500;input.setAttribute('aria-label','ความตั้งใจใหม่');input.value=draft;input.addEventListener('input',()=>{draft=input.value;add.disabled=!draft.trim()});
   const add=btn('ฝากไว้กับดาว ⭐',()=>{
    const wish=input.value.trim();if(!wish)return;
    const latest=load(),g={id:id(),text:wish,created:day,status:'waiting',history:[]};reward(g,'create',day);latest.goals.unshift(g);
    if(write(latest)){draft='';gift='⭐ หนูมอบดาวกำลังใจให้พ่อ 1 ดวงค่ะ ขอให้พ่อค่อย ๆ ทำตามที่ตั้งใจนะคะ'}render()
   },'dd110-primary');add.disabled=!draft.trim();form.append(input,el('div','dd110-muted','เพิ่มได้หลายเรื่อง ไม่ต้องรอให้เรื่องเดิมเสร็จ'),add);body.append(form);
   if(!r.goals.length)body.append(el('p','dd110-muted','มาค่อย ๆ ฝากความตั้งใจเรื่องแรกไว้กับดวงดาวกันนะคะ'));
   function goalcard(g,container){
    const card=el('article','dd110-card'),status=statuses[g.status]||statuses.waiting;
    card.append(el('h3','',g.text),el('p','dd110-muted','เริ่ม '+dateLabel(g.created)+' · '+status[0]+' · ⭐ '+(g.history||[]).filter(h=>h.star).length+' ดวง'));
    if(editing===g.id){const field=el('textarea');field.value=g.text;field.maxLength=500;field.setAttribute('aria-label','แก้ความตั้งใจ');const row=el('div','dd110-actions');row.append(btn('บันทึก',()=>{const t=field.value.trim();if(!t)return;g.text=t;if(write(r))editing='';render()},'dd110-primary'),btn('ยกเลิก',()=>{editing='';render()}));card.append(field,row)}
    if(reviewing===g.id&&!g.archived){card.append(el('p','','ความตั้งใจนี้เป็นอย่างไรบ้างคะ?'));const note=el('textarea');note.placeholder='เล่าให้หนูฟังเพิ่มเติมได้ (ไม่จำเป็น)';note.maxLength=500;note.setAttribute('aria-label','บันทึกเพิ่มเติม');card.append(note);const grid=el('div','dd110-grid');
    for(const k of ['done','progress','hard','rest'])grid.append(btn(statuses[k][0],()=>{g.status=k;const awarded=reward(g,'review',day,note.value.trim());if(write(r)){reviewing='';gift=(awarded?'⭐ หนูมอบดาวกำลังใจให้พ่อ 1 ดวงค่ะ\n':'💙 ')+statuses[k][1]}render()}));card.append(grid)}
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
   const unlocked=shapes.find(s=>s[0]===cardId&&r.found.includes(s[0]));
   if(unlocked){
    const keep=el('section','dd112-keepsake'),m=meanings[unlocked[0]];
    keep.append(el('h3','','กลุ่มดาว'+unlocked[1]),el('p','dd112-en',unlocked[2]));
    const canvas=el('canvas','dd110-canvas');canvas.setAttribute('aria-label','แผนภาพกลุ่มดาว '+unlocked[1]);keep.append(canvas);draw(canvas,unlocked);
    keep.append(el('p','dd112-story',m[1]));
    if(r.discoveredAt[unlocked[0]])keep.append(el('p','dd110-muted','ค้นพบเมื่อ '+dateLabel(r.discoveredAt[unlocked[0]])));
    const actions=el('div','dd110-actions');actions.append(btn('ชมบนท้องฟ้า',()=>{r.selected=unlocked[0];if(write(r))dialog.close();else render()},'dd110-primary'),btn('กลับสมุดดาว',()=>{cardId='';gift='';render()}));keep.append(actions);body.append(keep);
    keep.scrollIntoView({block:'start'});
   }
   const current=shapes.find(s=>s[0]===discovering);
   if(current&&!r.found.includes(current[0])&&r.lastDiscovery!==day){
    const card=el('div','dd110-card');card.append(el('h3','','กำลังค้นพบ '+current[1]));
    const canvas=el('canvas','dd110-canvas');canvas.setAttribute('aria-label','แผนภาพกลุ่มดาว '+current[1]);card.append(canvas);draw(canvas,current,step,true);
    const progress=el('p','dd110-muted',(step+1)+' / '+current[4].length+' ตำแหน่ง');card.append(progress);
    function advance(){if(step<current[4].length-1){step++;if(step===current[4].length-1){dragging=false;const latest=load();if(latest.lastDiscovery===day)return render();latest.found.push(current[0]);latest.lastDiscovery=day;latest.selected=current[0];latest.discoveredAt[current[0]]=day;if(write(latest)){gift='';cardId=current[0];discovering='';step=0}render()}else{draw(canvas,current,step,true);progress.textContent=(step+1)+' / '+current[4].length+' ตำแหน่ง'}}}
    let dragging=false;
    const tryStar=e=>{const rect=canvas.getBoundingClientRect(),p=current[4][step+1];if(!p)return;const dx=(e.clientX-rect.left)-p[0]*rect.width/100,dy=(e.clientY-rect.top)-p[1]*rect.height/100;if(Math.hypot(dx,dy)<24)advance()};
    canvas.addEventListener('pointerdown',e=>{dragging=true;try{canvas.setPointerCapture?.(e.pointerId)}catch(_){}tryStar(e)});
    canvas.addEventListener('pointermove',e=>{if(dragging)tryStar(e)});
    canvas.addEventListener('pointerup',()=>{dragging=false});canvas.addEventListener('pointercancel',()=>{dragging=false});card.append(btn('เชื่อมดาวดวงถัดไป',advance,'dd110-primary'),btn('กลับ',()=>{discovering='';step=0;render()}));body.append(card)
   }
   if(r.lastDiscovery===day)body.append(el('p','dd110-muted','วันนี้ค้นพบกลุ่มดาวแล้ว พรุ่งนี้กลับมาค้นพบกลุ่มใหม่ได้นะคะ'));
   const search=el('input','dd110-search');search.type='search';search.placeholder='ค้นหากลุ่มดาวไทย / อังกฤษ';search.setAttribute('aria-label','ค้นหากลุ่มดาว');search.value=skyQuery;body.append(search);
   const collection=el('div','dd112-collection');body.append(collection);
   const updateFilter=()=>{const q=search.value.trim().toLocaleLowerCase();skyQuery=search.value;Array.from(collection.children).forEach(card=>{card.hidden=!card.dataset.search.includes(q)});empty.hidden=Array.from(collection.children).some(card=>!card.hidden)};
   const empty=el('p','dd110-muted','ไม่พบกลุ่มดาวที่ค้นหา');empty.hidden=true;body.append(empty);
   search.addEventListener('input',updateFilter);
   for(const s of shapes){
    const found=r.found.includes(s[0]);
    const card=btn('',()=>{gift='';if(found){cardId=s[0];discovering='';render()}else{discovering=s[0];cardId='';step=0;render();body.scrollIntoView({block:'start'})}},'dd112-constellation-tile');
    card.dataset.search=(s[1]+' '+s[2]).toLocaleLowerCase();
    card.setAttribute('aria-label',(found?'เปิดการ์ด ':'เริ่มค้นหา ')+'กลุ่มดาว'+s[1]);
    card.disabled=!found&&r.lastDiscovery===day;
    const preview=el('canvas','dd112-tile-sky');preview.setAttribute('aria-hidden','true');card.append(preview);draw(preview,s,found?Infinity:-1);
    card.append(el('strong','',(found?'✦ ':'')+s[1]),el('span','dd112-tile-en',s[2]));
    if(found)card.append(el('span','dd112-tile-meaning',meanings[s[0]][0]));
    collection.append(card);
   }
   if(skyQuery)updateFilter();
   body.append(el('p','dd110-muted','แผนภาพกลุ่มดาวจริงแบบย่อเพื่อความสนุกในเกม กลุ่มดาวเมษและกันย์เดิมยังอยู่บนฟ้าเสมอ'));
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
 const hotspot=(cls,label,action)=>{const b=btn('',action,'dd112-hotspot '+cls);b.setAttribute('aria-label',label);b.title=label;frame.append(b);return b};
 const wish=hotspot('dd112-lantern-hot','ตะเกียงข้างม้านั่ง: สมุดความตั้งใจ',()=>openBook('goals',refresh));
 const visitSky=()=>{if(giftClaimed())openBook('sky',refresh);else openTelescopeGift(refresh)};
 const sky=hotspot('dd112-sky-hot','ท้องฟ้า: ค้นหากลุ่มดาว',visitSky);
 const scope=hotspot('dd112-telescope-hot','กล่องของขวัญสำหรับพ่อ',visitSky);
 const scopeArt=el('img');scopeArt.alt='';scopeArt.addEventListener('error',()=>{scope.hidden=true});scope.append(scopeArt);
 const calendar=hotspot('dd112-calendar-hot','ตะเกียงบนราวไม้ด้านซ้าย: คืนฝนดาวตก',()=>openBook('calendar',refresh));
 const auroraToggle=foot.querySelector?.('.dd104-aurora-toggle');
 if(auroraToggle){auroraToggle.hidden=true;auroraToggle.style.display='none';hotspot('dd112-aurora-hot','ตะเกียงบนราวไม้ด้านขวา: สลับแสงเหนือ',()=>auroraToggle.click())}
 const hint=el('p','dd112-entry-hint');group.append(notice,hint);foot.append(group);
 let last=0,lastEvent='',lastSelection='',lastClaimed=null;
 function refresh(){const r=load(),day=clock().day,active=eventNow(),next=upcoming();const pending=r.goals.filter(g=>!g.archived&&g.status!=='done'&&!(g.history||[]).some(h=>h.kind==='review'&&h.day===day)).length;
  wish.setAttribute('aria-label','ตะเกียงข้างม้านั่ง: ความตั้งใจ · ดาวกำลังใจ '+stars(r)+' ดวง');
  const claimed=giftClaimed();
  if(lastClaimed!==claimed){lastClaimed=claimed;scope.hidden=false;scope.classList.toggle('dd115-unopened',!claimed);scopeArt.src=claimed?'v112-telescope.png':'v115-telescope-gift.png';scope.title=claimed?'กล้องดูดาว':'กล่องของขวัญ';}
  scope.setAttribute('aria-label',claimed?'กล้องดูดาว: สะสมกลุ่มดาว '+r.found.length+'/'+shapes.length:'กล่องของขวัญสำหรับพ่อ');
  hint.textContent=(claimed?'แตะกล้องดูดาว':'มีของขวัญรอพ่ออยู่ข้างม้านั่งค่ะ แตะเพื่อเปิด')+' · ตะเกียงพื้น: ความตั้งใจ · ตะเกียงซ้าย: คืนดาวตก'+(auroraToggle?' · ตะเกียงขวา: แสงเหนือ':'');
  notice.textContent='⭐ '+stars(r)+' ดวง · กลุ่มดาว '+r.found.length+'/'+shapes.length+' · '+(active?'🌠 คืน'+active[2]:next?'คืนดาวตกถัดไป '+dateLabel(next[0]):'คืนนี้มาชมดาวด้วยกันนะคะ')+(pending?' · มี '+pending+' เรื่องให้หนูคอยไถ่ถาม':'');
  if(active&&lastEvent!==active[0]){message.textContent='คืนนี้มีดาวตกค่ะพ่อ ฝากความตั้งใจไว้กับดวงดาวด้วยกันนะคะ';lastEvent=active[0]}
  const s=shapes.find(x=>x[0]===r.selected&&r.found.includes(x[0]));selected.hidden=!s;selectedName.hidden=!s;if(s&&lastSelection!==s[0]){draw(selected,s);selectedName.textContent=s[1]}lastSelection=s?s[0]:'';
 }
 function fall(){const node=btn('',()=>openBook('goals',refresh),'dd110-meteor');node.setAttribute('aria-label','ฝากความตั้งใจไว้กับดาวตก');node.tabIndex=-1;node.style.setProperty('--x',(18+Math.random()*74)+'%');node.style.setProperty('--y',(4+Math.random()*58)+'%');meteor.append(node);setTimeout(()=>node.remove(),1900)}
 const tick=()=>{refresh();const active=eventNow()||openingNightActive(),now=Date.now(),interval=active?3300:38000;if(now-last>interval){last=now;fall();if(active&&Math.random()<.45)setTimeout(()=>{if(dialog.open)fall()},520)}};
 refresh();last=Date.now();if(eventNow()||openingNightActive())fall();const timer=setInterval(tick,1000);dialog.addEventListener('close',()=>clearInterval(timer),{once:true});
};
})();
