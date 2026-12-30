(function(){
 const C=globalThis.TSPReview;if(!C)return;
 const $=id=>document.getElementById(id), esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const uuid=()=>crypto.randomUUID?crypto.randomUUID():"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,c=>{let r=Math.random()*16|0;return(c==="x"?r:r&3|8).toString(16)});
 const dateInBangkok=timestamp=>{
   if(!timestamp)return "";
   const d=new Date(timestamp);if(!Number.isFinite(d.getTime()))return "";
   const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(d);
   const get=k=>parts.find(p=>p.type===k)?.value||"";
   return get("year")+"-"+get("month")+"-"+get("day");
 };
 const today=()=>dateInBangkok(new Date());
 const receiveDate=row=>dateInBangkok(row?.created_at);
 const receiveTime=row=>row?.created_at&&receiveDate(row)?new Date(row.created_at).toLocaleString("th-TH",{timeZone:"Asia/Bangkok"}):"ไม่พบเวลารับรูป";
 const batchDate=batch=>receiveDate(batch.rows[0])||"";
 const setText=(el,value)=>{if(el&&el.textContent!==value)el.textContent=value;};
 const money=n=>Number(n||0).toLocaleString("th-TH",{minimumFractionDigits:2,maximumFractionDigits:2});
 const demos=globalThis.TSPV3Demo||null;
 const getDB=()=>demos?demos.db:db;
 const getUser=()=>demos?"demo":currentUser?.id;
 let batchBusy=false;
 let batches=[], state=null, loading=false, generation=0, urls=new Map(), selected=new Set(), timer=null, lastLoad=0, loadUser=null, inboxPage=0, advancing=false, deferred=new Set();
 let queueOrder="asc";try{if(localStorage.getItem("tsp-review-queue-order")==="desc")queueOrder="desc";}catch{}
 const PAGE_SIZE=20;
 const imageNumber=(b,r)=>!C.manual(r)&&C.set(r)?.id&&Number(C.set(r)?.index)>0?Number(C.set(r).index):b.rows.indexOf(r)+1;
 const groupStatus=b=>"ได้รับ "+b.rows.length+"/"+b.expected+" รูป"+(b.missing.length?" • ขาดรูป "+b.missing.join(", "):"");
 const prioritize=(values,preferred)=>[...new Set([...(preferred||[]).filter(x=>(values||[]).includes(x)),...(values||[])])];
 const itemChoices=()=>prioritize(types().items,["ซื้อสินค้าเพื่อจำหน่าย","ซื้อเทปและวัสดุอุตสาหกรรม","ซื้ออุปกรณ์และเครื่องมือ"]);
 const categoryChoices=()=>prioritize(types().categories,["ซื้อสินค้า"]);
 const rankedItems=category=>{
   const list=itemChoices();
   const recommended=(globalThis.TSPCatalog?.groups||[]).flatMap(g=>g.categories[category]||[]);
   return prioritize(list,recommended);
 };
 const selectedOpts=(arr,value,empty="-- เลือก --")=>'<option value="">'+esc(empty)+'</option>'+[...new Set([...(arr||[]),...(value?[value]:[])].filter(Boolean))].map(v=>'<option '+(v===value?'selected ':'')+'value="'+esc(v)+'">'+esc(v)+'</option>').join("");
 const catalogOpts=(values,key,value,category="")=>{
   const list=[...new Set([...(values||[]),...(value?[value]:[])].filter(Boolean))];
   if(!globalThis.TSPCatalog?.sections)return selectedOpts(list,value);
   return '<option value="">-- เลือก --</option>'+TSPCatalog.sections(list,key,category).map(g=>'<optgroup label="'+esc(g.label)+'">'+g.entries.map(v=>'<option value="'+esc(v)+'"'+(v===value?' selected':'')+'>'+esc(v)+'</option>').join("")+'</optgroup>').join("");
 };
 // Compact searchable controls with a single selected value. No document-wide event listeners on each re-render.
 const searchKey=value=>String(value||"").normalize("NFKC").toLocaleLowerCase().trim();
 let openPicker=null;
 document.addEventListener("pointerdown",e=>{if(openPicker&&!openPicker.wrap.contains(e.target))openPicker.close();},true);
 function installPicker(field,placeholder="-- เลือก --"){
   if(!field||field._tspPicker)return;
   const isSelect=field.tagName==="SELECT", dataList=!isSelect?document.getElementById(field.getAttribute("list")):null;
   if(!isSelect&&!dataList)return;
   const wrap=document.createElement("div");wrap.className="v36-picker";
   field.parentNode.insertBefore(wrap,field);wrap.append(field);
   const input=isSelect?document.createElement("input"):field;
   if(isSelect){field.classList.add("v36-original");field.tabIndex=-1;field.setAttribute("aria-hidden","true");input.type="text";wrap.prepend(input);}
   else field.removeAttribute("list");
   input.classList.add("v36-picker-input");input.autocomplete="off";input.placeholder=placeholder;
   input.setAttribute("role","combobox");input.setAttribute("aria-autocomplete","list");input.setAttribute("aria-expanded","false");
   const menu=document.createElement("div");menu.className="v36-picker-menu";menu.id="v36-list-"+uuid();menu.setAttribute("role","listbox");menu.hidden=true;input.setAttribute("aria-controls",menu.id);
   const arrow=document.createElement("button");arrow.type="button";arrow.className="v36-picker-arrow";arrow.textContent="▾";arrow.setAttribute("aria-label","เปิดรายการตัวเลือก");arrow.tabIndex=-1;
   wrap.append(arrow,menu);
   const companyPicker=field.dataset.f==="invoiceCompany",channelPicker=field.dataset.f==="channel";
   const catalogKey=field.dataset.f==="category"?"categories":field.dataset.f==="item"?"items":"";
   let options=[],active=-1,choosing=false,inside=false,lastQuery=null;
   const label=o=>o.textContent||o.value||"";
   const selectedText=()=>field.value?(field.selectedOptions[0]?.textContent||field.value):"";
   const picker={wrap,close};
   function sync(){
     input.disabled=field.disabled;arrow.disabled=field.disabled;
     if(isSelect)input.value=selectedText();
     close();
   }
   function close(){
     menu.hidden=true;input.setAttribute("aria-expanded","false");input.removeAttribute("aria-activedescendant");
     if(isSelect)input.value=selectedText();
     active=-1;lastQuery=null;inside=false;
     if(openPicker===picker)openPicker=null;
   }
   function choose(o){
     if(!o||choosing)return;
     choosing=true;
     try{
       if(o.addCatalog){
         const row=activeEntry(),review=state,query=String(input.value||"").trim();
         const known=(types()[catalogKey]||[]).some(x=>searchKey(x)===searchKey(query));
         close();
         const api=globalThis.TSPQuickCatalog;
         if(!api?.open){alert("ระบบเพิ่มหมวด/ค่าใช้จ่ายยังไม่พร้อม กรุณารีเฟรช");return;}
         api.open({key:catalogKey,name:known?"":query,category:row?.category||"",onSaved:result=>{
          if(state!==review||activeEntry()?.id!==row?.id||!field.isConnected)return;
          if(catalogKey==="categories")row.category=result.name;
          else{row.item=result.name;if(result.category)row.category=result.category;}
          renderEntries();schedule();cache();
         }});
         return;
       }
       if(o.addChannel){
         const row=activeEntry(),review=state,name=String(input.value||"").trim();
         close();
         if(!party.addChannel){alert("ระบบเพิ่มช่องทางยังไม่พร้อม");return;}
         party.addChannel(name).then(value=>{
           if(!value||state!==review||activeEntry()?.id!==row?.id||!field.isConnected)return;
           dataList.innerHTML=listOptions(party.channels(),value);
           field.value=value;field.dispatchEvent(new Event("input",{bubbles:true}));field.dispatchEvent(new Event("change",{bubbles:true}));close();
         }).catch(e=>alert("เพิ่มช่องทางไม่สำเร็จ: "+(e.message||e)));
         return;
       }
       if(o.addCompany){
         const row=activeEntry(),review=state;
         const name=String(input.value||"").trim();
         const known=shops().some(x=>searchKey(x)===searchKey(name));
         close();
         const api=globalThis.TSPQuickPartner;
         if(!api?.openCardCompany){alert("ระบบเพิ่มบริษัทไม่พร้อม กรุณารีเฟรชหน้าเว็บ");return;}
         api.openCardCompany({name:known?"":name,onSaved:company=>{
          if(state!==review||activeEntry()?.id!==row?.id||!field.isConnected)return;
          dataList.innerHTML=listOptions(shops(),company);
          field.value=company;
          field.dispatchEvent(new Event("input",{bubbles:true}));
          field.dispatchEvent(new Event("change",{bubbles:true}));
          close();
         }});
         return;
       }
       field.value=o.value;
       close();
       field.dispatchEvent(new Event(isSelect?"change":"input",{bubbles:true}));
       if(!isSelect)field.dispatchEvent(new Event("change",{bubbles:true}));
     }finally{choosing=false;}
   }
   const nodeAt=i=>menu.querySelector('[data-picker-index="'+i+'"]');
   function highlight(i){
     if(!options.length)return;
     nodeAt(active)?.classList.remove("active");
     active=Math.max(0,Math.min(i,options.length-1));
     const node=nodeAt(active);if(!node)return;
     node.classList.add("active");input.setAttribute("aria-activedescendant",node.id);
     node.scrollIntoView({block:"nearest"});
   }
   function render(q=""){
     if(field.disabled||choosing)return;
     const search=searchKey(q);
     if(!menu.hidden&&lastQuery===search)return;
     if(openPicker&&openPicker!==picker)openPicker.close();
     openPicker=picker;lastQuery=search;active=-1;
     input.removeAttribute("aria-activedescendant");
     let raw=isSelect?[...field.options]:[...dataList.options],historyOption=()=>false;
     const historyField={invoiceCompany:"company",category:"category",item:"item"}[field.dataset.f];
     if(historyField&&party.recommendations&&party.orderHistoryOptions){
       const r=activeEntry(),hist=party.recommendations(r?.channel,r?.invoiceCompany,r?.category);
       const ranked=party.orderHistoryOptions(raw,hist[historyField]);raw=ranked.options;historyOption=ranked.isHistory;
     }
     const html=[];options=[];let lastGroup=null;
     if(catalogKey){
       html.push('<div class="v36-picker-option v310-add-company" id="'+menu.id+'-0" role="option" data-picker-index="0" aria-selected="false">＋ '+(catalogKey==="categories"?"เพิ่มหมวดใหม่":"เพิ่มสินค้า / ค่าใช้จ่ายใหม่")+'</div>');
       options.push({addCatalog:true});
     }
     if(channelPicker&&party.addChannel){
       html.push('<div class="v36-picker-option v310-add-company" id="'+menu.id+'-0" role="option" data-picker-index="0" aria-selected="false">＋ เพิ่มช่องทางใหม่</div>');
       options.push({addChannel:true});
     }
     if(companyPicker){
       html.push('<div class="v36-picker-option v310-add-company" id="'+menu.id+'-0" role="option" data-picker-index="0" aria-selected="false">＋ เพิ่มบริษัท / ผู้ขายใหม่</div>');
       options.push({addCompany:true});
     }
     for(const opt of raw){
       const group=historyOption(opt)?"เคยใช้กับช่องทางนี้":opt.parentElement?.tagName==="OPTGROUP"?opt.parentElement.label:"";
       if(opt.disabled||(search&&!searchKey(label(opt)+" "+group).includes(search)))continue;
       if(group&&group!==lastGroup)html.push('<div class="v36-picker-group">'+esc(group)+'</div>');
       lastGroup=group;
       const i=options.length;
       html.push('<div class="v36-picker-option" id="'+menu.id+'-'+i+'" role="option" data-picker-index="'+i+'" aria-selected="'+String(field.value===opt.value)+'">'+esc(label(opt))+'</div>');
       options.push({value:opt.value});
     }
     menu.innerHTML=html.join("")||'<div class="v36-picker-empty">'+(isSelect?"ไม่พบรายการ":"ไม่พบในรายการ — สามารถพิมพ์ข้อมูลใหม่ได้")+'</div>';
     menu.hidden=false;input.setAttribute("aria-expanded","true");menu.scrollTop=0;
   }
   // One delegated handler. Select immediately on mouse press, before focus can be lost.
   // Touch uses click after scrolling; keep the popup open during gestures.
   function optionAt(e){const node=e.target.closest?.("[data-picker-index]");return node&&menu.contains(node)?options[Number(node.dataset.pickerIndex)]:null;}
   menu.addEventListener("pointerdown",e=>{
     inside=true;
     const opt=optionAt(e);
     if(opt&&e.pointerType==="mouse"&&e.button===0){e.preventDefault();e.stopPropagation();choose(opt);}
   });
   menu.addEventListener("pointerup",()=>{setTimeout(()=>{inside=false;},0);});
   menu.addEventListener("pointercancel",()=>{inside=false;});
   menu.addEventListener("click",e=>{const opt=optionAt(e);if(opt&&!menu.hidden){e.preventDefault();e.stopPropagation();choose(opt);}});
   input.addEventListener("focus",()=>{render("");input.select();});
   input.addEventListener("click",()=>{if(menu.hidden){render("");input.select();}});
   input.addEventListener("input",()=>{if(!choosing)render(input.value);});
   input.addEventListener("blur",()=>{setTimeout(()=>{if(!inside&&document.activeElement!==input&&!wrap.contains(document.activeElement))close();},180);});
   input.addEventListener("keydown",e=>{
     if(e.key==="Escape"||e.key==="Tab"){if(e.key==="Escape")e.preventDefault();close();return;}
     if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();if(menu.hidden)render("");highlight(active<0?(e.key==="ArrowDown"?0:options.length-1):active+(e.key==="ArrowDown"?1:-1));return;}
     if(e.key==="Enter"&&!menu.hidden){e.preventDefault();if(options.length)choose(options[active>=0?active:(companyPicker||channelPicker||catalogKey)&&options.length>1?1:0]);else close();}
   });
   arrow.addEventListener("pointerdown",e=>e.preventDefault());
   arrow.addEventListener("click",()=>{if(menu.hidden){input.focus();render("");input.select();}else close();});
   if(isSelect)field.addEventListener("change",sync);
   field._tspPicker=sync;sync();
 }
 function syncPicker(el){el?._tspPicker?.();}
 const types=()=>getDB().settings||{};
 const fallbackChannels=["หน้าร้าน","ซื้อโดยตรงกับผู้ขาย","โรงพยาบาล / คลินิก","ร้านขายยา","ห้างสรรพสินค้า","ซูเปอร์มาร์เก็ต","สถานีบริการน้ำมัน","ศูนย์บริการ / อู่ซ่อมรถ","หน่วยงานราชการ","ร้านอาหาร","คาเฟ่ / ร้านเครื่องดื่ม","Food Delivery","ร้านสะดวกซื้อ","ร้านเบเกอรี่","โรงแรม / ที่พัก","ฟิตเนส / สถานออกกำลังกาย","Shopee","Lazada","TikTok Shop","JD Central","Amazon","Alibaba","AliExpress","Temu","เว็บไซต์","LINE Shopping","Facebook","Instagram"];
 const fallbackKnown=v=>fallbackChannels.some(x=>String(x).toLowerCase()===String(v||"").trim().toLowerCase());
 const party=globalThis.TSPCardParty||{
   split:t=>Object.hasOwn(t,"channel")?{channel:t.channel||"",invoiceCompany:t.invoiceCompany||""}:{channel:fallbackKnown(t.shop)?t.shop:"",invoiceCompany:t.invoiceCompany||(fallbackKnown(t.shop)?"":t.shop||"")},
   make:(channel,invoiceCompany)=>({channel:channel.trim(),invoiceCompany:invoiceCompany.trim(),shop:channel.trim()||invoiceCompany.trim()}),
   channels:()=>[...new Set([...fallbackChannels,...(types().cardChannels||[])])],
   companies:()=>types().cardShops||[],
   label:t=>[t.channel,t.invoiceCompany].filter(Boolean).join(" / ")||t.shop||""
 };
 const shops=()=>party.companies();
 const cards=()=>(getDB().cards||[]).map(c=>c.name);
 const vehicles=()=>getDB().settings?.vehicles||[];
 const vehicleRelated=r=>!!globalThis.TSPCatalog?.isVehicle?.(r.category,r.item);
 const vehicleOpts=v=>'<option value="">ไม่ระบุ</option>'+vehicles().map(x=>'<option '+(x.id===v?'selected ':'')+'value="'+esc(x.id)+'">'+esc(x.plate+(x.label?' • '+x.label:''))+'</option>').join("")+(v&&!vehicles().some(x=>x.id===v)?'<option selected value="'+esc(v)+'">ทะเบียนเดิม (ไม่พบในข้อมูลหลัก)</option>':"");
 async function fetchRows(){
  if(demos)return demos.rows;
  const rows=[];for(let i=0;;i+=500){
   const q=await sb.from("line_slips").select("id,slip_type,group_id,image_path,status,created_at,ai_data").or("slip_type.eq.credit_card,image_path.like.credit_card/%").order("created_at",{ascending:false}).order("id",{ascending:true}).range(i,i+499);
   if(q.error)throw q.error;rows.push(...(q.data||[]));if((q.data||[]).length<500)break;
  }return rows;
 }
 async function urlFor(row){
  const cached=urls.get(row.id);
  if(cached&&cached.expires>Date.now())return cached.promise;
  const promise=Promise.resolve().then(()=>demos?row.image_path:getSignedSlipUrl(row.image_path)).then(url=>{if(!url)throw Error("ไม่พบรูป");return url;}).catch(e=>{urls.delete(row.id);throw e;});
  urls.set(row.id,{promise,expires:Date.now()+45*60*1000});return promise;
 }
 async function rpc(name,args){const result=await sb.rpc(name,args);if(result.error)throw result.error;return result.data;}
 function getDraftKey(batch){return "tsp-review-v3:"+getUser()+":"+batch.id;}
 function localDraft(batch){try{return JSON.parse(localStorage.getItem(getDraftKey(batch))||"null");}catch{return null;}}
 function snapshot(){return {batchId:state.batchId,entries:state.entries,reviewed:state.reviewed,defaults:state.defaults,exclusions:state.exclusions||"",excludedImageIds:[...(state.excludedImageIds||[])],activeId:state.activeId,updatedAt:new Date().toISOString()};}
 function cache(){if(!state||state.readOnly||!state.dirty)return;try{localStorage.setItem(getDraftKey(state.batch),JSON.stringify(snapshot()));}catch{}}
 async function saveDraft(silent=false){
  if(!state||state.readOnly)return; const current=state; state.dirty=true;cache();
  if(!demos){await rpc("tsp_v3_save_draft",{p_key:state.batch.id,p_payload:snapshot()});}
  if(state!==current)return;
  $("v3SaveStatus").textContent=demos?"บันทึกแบบร่างบนเครื่องแล้ว (ทดลอง)":"บันทึกแบบร่างแล้ว";
  if(!silent)alert("บันทึกแบบร่างแล้ว ยังไม่เข้าบัญชี");
 }
 function schedule(){if(!state||state.readOnly)return;state.dirty=true;clearTimeout(timer);timer=setTimeout(cache,350);setText($("v3SaveStatus"),"แบบร่างบนเครื่อง • กดบันทึกแบบร่างเพื่อซิงก์ Cloud");}
 addEventListener("pagehide",()=>cache());
 async function cloudDraft(batch){
  if(demos)return null;
  const q=await sb.from("tsp_review_drafts").select("payload,updated_at").eq("user_id",getUser()).eq("group_key",batch.id).maybeSingle();
  if(q.error)throw q.error;return q.data?.payload||null;
 }
 function layout(){
  if($("v3Review"))return;
  const shell=document.createElement("div");shell.id="v3Review";shell.setAttribute("role","dialog");shell.setAttribute("aria-modal","true");
  shell.innerHTML=`<div class="v3-review-box"><header class="v3-review-head"><h2>ตรวจสอบบัตรเครดิตจาก LINE</h2><span id="v3GroupStatus"></span><button class="v3-close" id="v312Skip">ข้ามไว้ก่อน</button><button id="v3Close">ปิด</button></header><div id="v312Notice" class="v312-notice" role="status" hidden></div>
  <div class="v3-review-layout"><section class="v3-evidence"><div id="v3ImageNotice" class="v3-status"></div><div id="v36ReceivedAt" class="v36-received"></div><div class="v3-view" id="v3View" tabindex="0" aria-label="ภาพหลักฐาน เลื่อนหรือคลิกลากเพื่อดูภาพ"><div class="v39-stage" id="v39Stage"><img id="v3Photo" draggable="false" alt="หลักฐานต้นฉบับ"></div></div><div class="v39-view-hint"><span id="v39ZoomLabel">100%</span><span>ซูมแล้วคลิกลากรูป หรือเลื่อนขึ้น–ลง / ซ้าย–ขวาได้</span></div>
  <div class="v3-mode-buttons"><button id="v3Prev">‹ ก่อนหน้า</button><button id="v3Next">ถัดไป ›</button><button id="v3ZoomOut">−</button><button id="v3ZoomIn">+</button><button id="v3Rotate">หมุน</button><button id="v3Reset">รีเซ็ต</button><button id="v3Gallery">ดูทุกรูป</button><button id="v33RefreshImages">โหลดรูปเพิ่ม / ลองใหม่</button></div>
  <div id="v3Thumbs" class="v3-thumbs"></div><div class="v312-photo-action"><button id="v312IgnorePhoto" class="danger" type="button">ไม่ใช้รูปนี้ / รูปซ้ำ</button></div><div id="v3Checked"></div><div id="v3AllImages" hidden></div></section>
  <section><div class="v3-field-row" id="v3Defaults"><label>วันที่เริ่มต้น<input type="date" id="v3Date"></label><label>บัตรเริ่มต้น<select id="v3Card"></select></label><label>หมวดเริ่มต้น<select id="v320DefaultCategory"></select></label><label>สินค้า / ค่าใช้จ่ายเริ่มต้น<select id="v320DefaultItem"></select></label><div class="v320-default-actions"><button id="v3ApplyDefaults">ใช้กับทุกแถว</button><button id="v36UseReceivedDate">ใช้วันที่รับรูปนี้</button></div></div>
  <div class="v3-status">กรอกทีละรายการ • บันทึกแล้วไปชุดรอตรวจสอบถัดไปโดยอัตโนมัติ</div><div id="v3Validation"></div>
  <div id="v3Entries" class="v31-entry"></div>
  <div class="v3-actions v31-add"><button id="v3Commit" class="primary" type="button">บันทึกและไปชุดถัดไป</button><button id="v3Add" type="button">+ เพิ่มรายการถัดไป</button></div><div class="v312-ignore-row"><button id="v3Ignore" class="danger" type="button">ไม่ใช้ทั้งชุด</button><button id="v320IgnoreDuplicate" class="danger" type="button">รายการซ้ำ (กู้คืนได้)</button></div><div id="v38SaveHint" class="v3-status" role="status"></div>
  <section class="v31-summary"><h3>รายการที่จะบันทึก</h3><div id="v31SavedRows"></div></section>
  <label class="v31-exclusion">หมายเหตุรายการที่ไม่ใช้ (ถ้ามี)<textarea id="v31Exclusions" rows="2" placeholder="เช่น รูป 2 รายการสุดท้ายไม่ใช้ — ไม่ต้องกรอกยอด"></textarea></label>
  <div class="v3-sum"><span id="v3Count"></span><b id="v3Total">0.00 บาท</b></div>
  <div class="v3-status" id="v3SaveStatus"></div><div class="v3-actions"><button id="v3Draft">บันทึกแบบร่าง</button><button id="v3Discard">ล้างแบบร่าง</button></div></section></div></div>`;
  document.body.append(shell);
  $("v3Close").onclick=()=>{openPicker?.close();clearTimeout(timer);cache();shell.classList.remove("open");state=null;generation++;};
  $("v33RefreshImages").onclick=refreshImages;
  $("v312Skip").onclick=skipCurrent;
  $("v312IgnorePhoto").onclick=toggleExcludedImage;
  $("v3Prev").onclick=()=>showImage(state.index-1);
  $("v3Next").onclick=()=>showImage(state.index+1);
  $("v3ZoomOut").onclick=()=>{if(state){state.zoom=Math.max(.5,state.zoom-.25);transform();}};
  $("v3ZoomIn").onclick=()=>{if(state){state.zoom=Math.min(5,state.zoom+.25);transform();}};
  $("v3Rotate").onclick=()=>{if(state){state.rotate=(state.rotate+90)%360;transform(true);}};
  $("v3Reset").onclick=()=>{if(state){state.zoom=1;state.rotate=0;transform(true);}};
  setupPhotoPan();
  $("v3Gallery").onclick=async()=>{const box=$("v3AllImages");if(!box.hidden){box.hidden=true;return;}box.hidden=false;box.replaceChildren();const batch=state.batch;for(const [i,r] of batch.rows.entries()){if(!state||state.batch!==batch)return;const d=document.createElement("div");d.textContent="รูป "+imageNumber(batch,r);try{const img=new Image();img.onerror=()=>{urls.delete(r.id);img.replaceWith(document.createTextNode("เปิดรูปไม่ได้ — กดโหลดรูปเพิ่ม / ลองใหม่"));};img.src=await urlFor(r);img.style.cssText="display:block;width:100%;margin:8px 0;border:1px solid #ddd";d.append(img);}catch{d.append(" — โหลดไม่สำเร็จ");}box.append(d);}};
  $("v3Add").onclick=()=>{
    if(!state||state.readOnly||state.saving)return;
    const r=activeEntry();if(r&&!entryReady(r)){alert("กรุณากรอกวันที่ บัตร ช่องทางหรือบริษัท หมวด ยอดเงิน และเลือกหลักฐานให้ครบ หรือบันทึกแบบร่างเพื่อกลับมาทำต่อ");return;}
    addRow();renderEntries();cache();$("v3SaveStatus").textContent="เพิ่มรายการแล้ว • กดบันทึกเข้าบัตรเครดิตเมื่อกรอกครบ";
    $("v3Entries").querySelector('[data-f="channel"]')?.focus({preventScroll:true});
  };
  $("v3Date").onchange=e=>{const previous=state.defaults.date;state.defaults.date=e.target.value;state.defaults.dateAuto=false;const r=activeEntry();if(r&&(!r.date||r.date===previous)){r.date=e.target.value;const field=$("v3Entries").querySelector('[data-f="date"]');if(field)field.value=r.date;}refreshSummary();schedule();};
  $("v3Card").onchange=e=>{const previous=state.defaults.card;state.defaults.card=e.target.value;const r=activeEntry();if(r&&(!r.card||r.card===previous)){r.card=e.target.value;const field=$("v3Entries").querySelector('[data-f="card"]');if(field){field.value=r.card;syncPicker(field);}}refreshSummary();schedule();};
  $("v36UseReceivedDate").onclick=()=>{if(!state||state.readOnly)return;const date=receiveDate(state.batch.rows[state.index]);if(!date)return alert("ไม่พบวันที่รับรูปนี้ กรุณาระบุวันที่ใช้บัตรเอง");const r=activeEntry();if(r){r.date=date;const field=$("v3Entries").querySelector('[data-f="date"]');if(field)field.value=date;}state.defaults.date=date;state.defaults.dateAuto=true;$("v3Date").value=date;refreshSummary();schedule();};
  $("v320DefaultCategory").onchange=e=>changeClassDefaults("category",e.target.value);
  $("v320DefaultItem").onchange=e=>changeClassDefaults("item",e.target.value);
  $("v3ApplyDefaults").onclick=()=>{
   if(!state||state.readOnly||state.saving)return;
   const values=state.defaults;
   if(!confirm("ใช้ค่าเริ่มต้นที่เลือก (วันที่ บัตร หมวด และสินค้า/ค่าใช้จ่าย) กับทุกแถว?\nช่องเริ่มต้นที่ไม่ได้เลือกจะไม่ทับข้อมูลเดิม"))return;
   if(values.date)values.dateAuto=false;
   state.entries.forEach(r=>{C.applyDefaults(r,values);if(r.vehicleId&&!vehicleRelated(r))r.vehicleId="";});
   renderEntries();schedule();cache();
  };
  $("v31Exclusions").oninput=e=>{state.exclusions=e.target.value;schedule();};
  $("v3Draft").onclick=async()=>{try{await saveDraft();}catch(e){alert("เก็บแบบร่างบนเครื่องแล้ว แต่ซิงก์ Cloud ไม่สำเร็จ: "+e.message);}};
  $("v3Discard").onclick=async()=>{if(!state||state.readOnly||!confirm("ล้างแบบร่างชุดนี้? ไม่กระทบรายการที่ยืนยันแล้ว"))return;try{
    if(!demos){const q=await sb.from("tsp_review_drafts").delete().eq("user_id",getUser()).eq("group_key",state.batch.id);if(q.error)throw q.error;}
    localStorage.removeItem(getDraftKey(state.batch));state.dirty=false;state.entries=[];state.reviewed=[];state.seen.clear();state.exclusions="";state.excludedImageIds=[];$("v31Exclusions").value="";state.batchId=uuid();state.index=0;state.defaults={date:batchDate(state.batch),card:"",category:"",item:"",dateAuto:true};$("v3Date").value=state.defaults.date;$("v3Card").value="";syncPicker($("v3Card"));renderClassDefaults();addRow(false);renderEntries();refreshThumbLabels();showImage(0);$("v3SaveStatus").textContent="ล้างแบบร่างแล้ว";
  }catch(e){alert("ล้างไม่สำเร็จ: "+e.message);}};
  $("v3Ignore").onclick=()=>finish(true);$("v320IgnoreDuplicate").onclick=()=>finish(true,true);
  $("v3Commit").onclick=()=>finish(false);
 }
 async function refreshImages(){
   if(!state||state.saving)return;
   const current=state, button=$("v33RefreshImages"), previous=current.batch.rows[current.index]?.id;
   button.disabled=true;button.textContent="กำลังตรวจสอบรูป...";$("v3Commit").disabled=true;$("v3Ignore").disabled=true;$("v320IgnoreDuplicate").disabled=true;
   try{
     const fresh=C.group(await fetchRows());
     if(state!==current)return;
     const updated=fresh.find(b=>b.id===current.batch.id);
     if(!updated)throw Error("ไม่พบชุดเดิม กรุณาปิดแล้วโหลดรายการล่าสุด");
     if(updated.locked&&!current.readOnly){cache();await open(updated,true);return;}
     const oldIds=new Set(current.batch.rows.map(r=>r.id));
     current.batch=updated;batches=fresh;lastLoad=Date.now();loadUser=getUser();
     updated.rows.forEach(r=>urls.delete(r.id));
     $("v3GroupStatus").className=updated.complete?"v3-good":"v3-warning";
     $("v3GroupStatus").textContent=groupStatus(updated);
     $("v3Validation").className=current.readOnly||!updated.complete?"v3-warning":"";
     $("v3Validation").textContent=current.readOnly?"ดูย้อนหลังเท่านั้น":updated.complete?"รูปครบแล้ว":"รอให้ LINE ส่งรูปครบก่อนยืนยัน";
     $("v3AllImages").hidden=true;
     renderInbox();thumbs();renderEntries();
     const firstNew=updated.rows.findIndex(r=>!oldIds.has(r.id));
     const oldIndex=updated.rows.findIndex(r=>r.id===previous);
     await showImage(firstNew>=0?firstNew:Math.max(0,oldIndex));
   }catch(e){if(state===current)$("v3ImageNotice").textContent="ตรวจสอบรูปไม่สำเร็จ: "+e.message;}
   finally{button.disabled=false;button.textContent="โหลดรูปเพิ่ม / ลองใหม่";if(state===current){$("v3Commit").disabled=current.readOnly;$("v3Ignore").disabled=current.readOnly;$("v320IgnoreDuplicate").disabled=current.readOnly;}}
 }
 // Size the stage to the actual rotated/scaled picture bounds. Unlike CSS scale
 // inside a centered flex box, the left and top edges never become inaccessible.
 function photoGeometry(nw,nh,vw,vh,zoom,rotation){
  const angle=((rotation%360)+360)%360,quarter=angle===90||angle===270;
  const fit=Math.min(1,vw/(quarter?nh:nw));
  const w=nw*fit*zoom,h=nh*fit*zoom;
  const bw=quarter?h:w,bh=quarter?w:h;
  return {w,h,bw,bh,sw:Math.max(vw,Math.ceil(bw)),sh:Math.max(vh,Math.ceil(bh)),angle};
 }
 let photoLayout=null;
 function transform(reset=false){
  if(!state)return;
  const view=$("v3View"),stage=$("v39Stage"),photo=$("v3Photo");
  if(!view||!stage||!photo)return;
  setText($("v39ZoomLabel"),Math.round(state.zoom*100)+"%");
  if(!photo.getAttribute("src")||!photo.complete||!photo.naturalWidth||!view.clientWidth||!view.clientHeight)return;
  const vw=view.clientWidth,vh=view.clientHeight;
  const old=photoLayout;
  // Preserve the approximate point in the picture in the middle of the viewport.
  const ax=old?((view.scrollLeft+vw/2)-(old.sw-old.bw)/2)/old.bw:.5;
  const ay=old?((view.scrollTop+vh/2)-(old.sh-old.bh)/2)/old.bh:.5;
  const atTop=view.scrollTop<=1;
  const g=photoGeometry(photo.naturalWidth,photo.naturalHeight,vw,vh,state.zoom,state.rotate);
  stage.style.width=g.sw+"px";stage.style.height=g.sh+"px";
  photo.style.width=g.w+"px";photo.style.height=g.h+"px";
  photo.style.left=(g.sw-g.w)/2+"px";photo.style.top=(g.sh-g.h)/2+"px";
  photo.style.transform="rotate("+g.angle+"deg)";
  photoLayout=g;
  if(reset||!old){view.scrollLeft=0;view.scrollTop=0;}
  else{
   view.scrollLeft=Math.max(0,(g.sw-g.bw)/2+Math.max(0,Math.min(1,ax))*g.bw-vw/2);
   view.scrollTop=atTop?0:Math.max(0,(g.sh-g.bh)/2+Math.max(0,Math.min(1,ay))*g.bh-vh/2);
  }
  view.classList.toggle("v39-pan",g.bw>vw+1||g.bh>vh+1);
 }
 function setupPhotoPan(){
  const view=$("v3View"),stage=$("v39Stage");
  let drag=null;
  const stop=e=>{if(!drag||e.pointerId!==drag.id)return;drag=null;view.classList.remove("v39-dragging");if(view.hasPointerCapture?.(e.pointerId))view.releasePointerCapture(e.pointerId);};
  stage.addEventListener("pointerdown",e=>{
   // Touch scrolling is native, with momentum. Mouse/pen can drag in any direction.
   if(e.pointerType==="touch"||e.button!==0||!view.classList.contains("v39-pan"))return;
   e.preventDefault();
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:view.scrollLeft,top:view.scrollTop};
   view.setPointerCapture(e.pointerId);view.classList.add("v39-dragging");
  });
  view.addEventListener("pointermove",e=>{if(!drag||e.pointerId!==drag.id)return;e.preventDefault();view.scrollLeft=drag.left+drag.x-e.clientX;view.scrollTop=drag.top+drag.y-e.clientY;});
  for(const name of ["pointerup","pointercancel","lostpointercapture"])view.addEventListener(name,stop);
  stage.addEventListener("dragstart",e=>e.preventDefault());
  if(typeof ResizeObserver==="function"){
   let frame=0;const ro=new ResizeObserver(()=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;if(state)transform();});});ro.observe(view);
  }else addEventListener("resize",()=>{if(state)transform();});
 }

 async function showImage(i){
  if(!state)return;const current=state;state.index=(i+state.batch.rows.length)%state.batch.rows.length;state.zoom=1;state.rotate=0;photoLayout=null;
  const row=state.batch.rows[state.index], token=++generation;const photo=$("v3Photo");
  $("v36ReceivedAt").textContent="วันที่/เวลารับจาก LINE (ไทย): "+receiveTime(row);
  if(state.defaults.dateAuto){state.defaults.date=receiveDate(row)||"";$("v3Date").value=state.defaults.date;}
  $("v36UseReceivedDate").disabled=state.readOnly||!receiveDate(row);
  photo.onload=null;photo.onerror=null;photo.removeAttribute("src");photo.style.width="";photo.style.height="";photo.style.transform="";$("v39Stage").style.width="";$("v39Stage").style.height="";$("v3View").scrollLeft=0;$("v3View").scrollTop=0;$("v3View").classList.remove("v39-pan");setText($("v39ZoomLabel"),"100%");$("v3ImageNotice").textContent="กำลังโหลดรูป "+imageNumber(state.batch,row)+"/"+state.batch.expected;
  $("v3Thumbs").querySelectorAll("button").forEach((b,j)=>b.classList.toggle("active",j===state.index));
  updatePhotoExclusion();
  $("v3Checked").hidden=state.batch.rows.length===1||state.excludedImageIds.includes(row.id);
  $("v3Checked").innerHTML='<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" '+(state.reviewed.includes(row.id)?'checked ':'')+'disabled '+'> ตรวจสอบรูปนี้เสร็จแล้ว (ไม่ต้องติ๊กซ้ำเมื่อกดบันทึก)</label>';
  $("v3Checked").querySelector("input").onchange=e=>{if(e.target.checked)state.reviewed=[...new Set([...state.reviewed,row.id])];else state.reviewed=state.reviewed.filter(id=>id!==row.id);refreshThumbLabels();schedule();};
  try{const url=await urlFor(row);if(state!==current||token!==generation)return;photo.onerror=()=>{if(state===current&&token===generation){$("v3ImageNotice").textContent="เปิดภาพไม่ได้ กรุณาลองใหม่";state.failed.add(row.id);urls.delete(row.id);const ck=$("v3Checked").querySelector("input");if(ck)ck.disabled=true;}};photo.onload=()=>{if(state===current&&token===generation){state.failed.delete(row.id);state.seen.add(row.id);transform(true);const ck=$("v3Checked").querySelector("input");if(ck)ck.disabled=state.readOnly||state.excludedImageIds.includes(row.id);$("v3ImageNotice").textContent="รูป "+imageNumber(state.batch,row)+"/"+state.batch.expected;}};photo.src=url;photo.alt="หลักฐานรูป "+imageNumber(state.batch,row);}
  catch(e){if(state===current&&token===generation){$("v3ImageNotice").textContent="โหลดรูปไม่ได้: "+e.message;state.failed.add(row.id);}}
 }
 function refreshThumbLabels(){if(!state)return;$("v3Thumbs").querySelectorAll("button").forEach((b,i)=>{const r=state.batch.rows[i],excluded=state.excludedImageIds.includes(r.id);b.classList.toggle("v312-excluded",excluded);b.querySelector("small").textContent="รูป "+imageNumber(state.batch,r)+(excluded?" • ไม่ใช้":state.reviewed.includes(r.id)?" ✓":"");});}
 function updatePhotoExclusion(){
  if(!state)return;const button=$("v312IgnorePhoto"),row=state.batch.rows[state.index],excluded=state.excludedImageIds.includes(row?.id);
  button.hidden=state.batch.rows.length===1||state.readOnly;
  button.disabled=state.readOnly||state.saving;
  button.textContent=excluded?"นำรูปนี้กลับมาใช้":"ไม่ใช้รูปนี้ / รูปซ้ำ";
 }
 function toggleExcludedImage(){
  if(!state||state.readOnly||state.saving)return;
  const s=state,row=s.batch.rows[s.index];if(!row)return;
  if(s.batch.rows.length===1)return finish(true);
  if(s.excludedImageIds.includes(row.id)){
   s.excludedImageIds=s.excludedImageIds.filter(id=>id!==row.id);
   s.reviewed=s.reviewed.filter(id=>id!==row.id);
   refreshThumbLabels();renderEntries();schedule();showImage(s.index);return;
  }
  const affected=s.entries.filter(r=>!isBlank(r)&&(r.evidenceIds||[]).includes(row.id));
  const msg="ไม่ใช้รูป "+imageNumber(s.batch,row)+" / รูปซ้ำ? รูปจะยังเก็บไว้เป็นหลักฐาน"+(affected.length?"\nรูปนี้ผูกกับ "+affected.length+" รายการ ระบบจะเอารูปออกจากหลักฐาน แต่ไม่ลบรายการที่กรอก กรุณาเลือกหลักฐานอื่นหากจำเป็น":"");
  if(!confirm(msg))return;
  s.excludedImageIds=[...new Set([...s.excludedImageIds,row.id])];
  s.reviewed=[...new Set([...s.reviewed,row.id])];
  s.entries.forEach(r=>{r.evidenceIds=(r.evidenceIds||[]).filter(id=>id!==row.id);});
  const next=s.batch.rows.findIndex((r,i)=>i>s.index&&!s.excludedImageIds.includes(r.id));
  const fallback=s.batch.rows.findIndex(r=>!s.excludedImageIds.includes(r.id));
  const target=next>=0?next:fallback;
  const active=activeEntry();
  if(target>=0&&active&&isBlank(active)&&!active.evidenceIds.length)active.evidenceIds=[s.batch.rows[target].id];
  refreshThumbLabels();renderEntries();schedule();showImage(target>=0?target:s.index);
 }

 function thumbs(){
  const box=$("v3Thumbs");box.replaceChildren();
  state.batch.rows.forEach((r,i)=>{const b=document.createElement("button");b.className="v3-thumb";b.type="button";const label=document.createElement("small");b.append(label);b.onclick=()=>showImage(i);box.append(b);});refreshThumbLabels();
 }
 function renderClassDefaults(){
  const d=state.defaults, category=$("v320DefaultCategory"),item=$("v320DefaultItem");
  category.innerHTML=catalogOpts(categoryChoices(),"categories",d.category);
  item.innerHTML=catalogOpts(itemChoices(),"items",d.item,d.category);
  for(const el of [category,item]){el.disabled=state.readOnly;installPicker(el,"-- เลือก / พิมพ์ค้นหา --");syncPicker(el);}
 }
 function changeClassDefaults(key,value){
  if(!state||state.readOnly||state.saving)return;
  const d=state.defaults,r=activeEntry(),prior={category:d.category||"",item:d.item||""};
  d[key]=value;
  if(key==="category"&&prior.category!==value&&d.item){const suggested=globalThis.TSPCatalog?.suggestedCategory(d.item);if(suggested&&suggested!==value)d.item="";}
  if(key==="item"&&!d.category&&value){const suggested=globalThis.TSPCatalog?.suggestedCategory(value);if(suggested&&categoryChoices().includes(suggested))d.category=suggested;}
  // Update the current row only if it was blank or inherited the old default.
  if(r){if(!r.category||r.category===prior.category)r.category=d.category||"";if((!r.category||r.category===d.category)&&(!r.item||r.item===prior.item))r.item=d.item||"";if(r.vehicleId&&!vehicleRelated(r))r.vehicleId="";}
  renderClassDefaults();renderEntries();schedule();cache();
 }
 function addRow(markDirty=true){
  if(state.readOnly)return;
  const id=uuid();state.entries.push({id,date:state.defaults.dateAuto?receiveDate(state.batch.rows[state.index])||state.defaults.date:state.defaults.date,card:state.defaults.card,shop:"",channel:"",invoiceCompany:"",item:state.defaults.item||"",category:state.defaults.category||"",vat:"VAT",amount:"",evidence:"LINE",invoiceNo:"",invoiceDate:"",branch:"สำนักงานใหญ่",note:"",vehicleId:"",evidenceIds:[state.batch.rows[state.index],...state.batch.rows].filter(r=>r&&!state.excludedImageIds.includes(r.id)).slice(0,1).map(r=>r.id)});
  state.activeId=id;
  if(markDirty)schedule();
 }
 function activeEntry(){return state?.entries.find(r=>r.id===state.activeId)||state?.entries.at(-1)||null;}
 function isBlank(r){return C.isBlankEntry(r,state?.defaults);}
 function entryReady(r){return Boolean(r&&/^\d{4}-\d{2}-\d{2}$/.test(r.date||"")&&r.card&&r.shop&&r.category&&["VAT","NO VAT"].includes(r.vat)&&Number(r.amount)>0&&Number.isFinite(Number(r.amount))&&r.evidenceIds?.length>0);}
 function listOptions(values,value){return [...new Set([...(values||[]),...(value?[value]:[])].filter(Boolean))].map(v=>'<option value="'+esc(v)+'"></option>').join("");}
 function renderEntries(){
  openPicker?.close();
  if(!state)return;
  const r=activeEntry();const box=$("v3Entries");const ro=state.readOnly?" disabled":"";
  if(!r){box.innerHTML='<div class="v3-muted">ยังไม่มีรายการ</div>';refreshSummary();return;}
  state.activeId=r.id;const i=state.entries.indexOf(r);
  const shopValues=shops(),itemValues=itemChoices(),catValues=categoryChoices();
  const search=(label,key,values,placeholder)=>'<label>'+label+'<input autocomplete="off" data-f="'+key+'" list="v31-list-'+key+'" value="'+esc(r[key]||"")+'" placeholder="'+esc(placeholder)+'"'+ro+'><datalist id="v31-list-'+key+'">'+listOptions(values,r[key])+'</datalist></label>';
  const inp=(label,key,type="text")=>'<label>'+label+'<input data-f="'+key+'" type="'+type+'" value="'+esc(r[key]||"")+'"'+ro+'></label>';
  const sel=(label,key,values)=>'<label>'+label+'<select data-f="'+key+'"'+ro+'>'+selectedOpts(values,r[key])+'</select></label>';
  box.innerHTML=`<header class="v31-entry-head"><b>รายการที่ ${i+1}</b><span class="v3-muted">กรอกข้อมูลทีละรายการ</span><button class="danger" id="v31Delete"${ro}>ลบรายการ</button></header>
    <div class="v31-quick"><button type="button" id="v31Buy"${ro}>ซื้อสินค้าเพื่อจำหน่าย</button><span>รายการที่ใช้บ่อย</span></div><div class="v31-fields">
     ${inp("วันที่ใช้บัตร *","date","date")}
     ${sel("บัตรเครดิต *","card",cards())}
     <div class="v31-wide v3-muted" id="v35CardCycle"></div>
     ${search("ช่องทาง (ถ้ามี)","channel",party.channels(),"เช่น หน้าร้าน, โรงพยาบาล / คลินิก, Shopee")}
     ${search("บริษัท / ผู้ขาย (ถ้าทราบ)","invoiceCompany",shopValues,"เติมภายหลังได้")}
     <div class="v31-wide"><label>หมวด *<select data-f="category"${ro}>${catalogOpts(catValues,"categories",r.category)}</select></label></div>
     <div class="v31-wide"><label>สินค้า / ค่าใช้จ่าย<select data-f="item"${ro}>${catalogOpts(itemValues,"items",r.item,r.category)}</select></label></div>
     ${sel("VAT","vat",["VAT","NO VAT"])}
     <label>ยอดเงิน (บาท) *<input class="v31-money" data-f="amount" type="number" min="0" step=".01" value="${esc(r.amount)}"${ro}></label>
     ${inp("เลขใบกำกับภาษี","invoiceNo")}
     ${inp("วันที่ใบกำกับภาษี","invoiceDate","date")}
     ${inp("สาขา","branch")}
     <label data-vehicle-field ${vehicleRelated(r)||r.vehicleId?"":'hidden style="display:none"'}>ทะเบียนรถ<select data-f="vehicleId"${ro}${vehicleRelated(r)||r.vehicleId?"":" disabled"}>${vehicleOpts(r.vehicleId)}</select></label>
     ${sel("ชนิดหลักฐาน","evidence",types().evidence||["LINE"])}
     ${inp("หมายเหตุ","note")}
    </div><div class="v3-attach"><b>หลักฐานของรายการนี้</b>${state.batch.rows.map((p,j)=>`<label><input type="checkbox" data-evidence="${esc(p.id)}" ${r.evidenceIds.includes(p.id)&&!state.excludedImageIds.includes(p.id)?"checked ":""}${state.excludedImageIds.includes(p.id)?" disabled":ro}> รูป ${imageNumber(state.batch,p)}${state.excludedImageIds.includes(p.id)?" (ไม่ใช้)":""}</label>`).join("")}</div>`;
  const rerank=()=>{const el=box.querySelector('[data-f="item"]');if(el){el.innerHTML=catalogOpts(globalThis.TSPCatalog?itemValues:rankedItems(r.category),"items",r.item,r.category);el.value=r.item;syncPicker(el);}};
  const updateVehicle=(keepExisting=false)=>{
   const field=box.querySelector("[data-vehicle-field]"),el=field?.querySelector("select");if(!field||!el)return;
   const visible=vehicleRelated(r)||Boolean(keepExisting&&r.vehicleId);
   field.hidden=!visible;field.style.display=visible?"":"none";el.disabled=state.readOnly||!visible;
   if(!visible&&!state.readOnly){r.vehicleId="";el.value="";}
  };
  const setField=(key,value)=>{r[key]=value;const el=box.querySelector('[data-f="'+key+'"]');if(el){el.value=value;syncPicker(el);}if(key==="category")rerank();if(key==="category"||key==="item")updateVehicle();};
  for(const key of ["card","category","item","channel","invoiceCompany"]){installPicker(box.querySelector('[data-f="'+key+'"]'),key==="card"?"พิมพ์เลขท้ายบัตร / ชื่อผู้ถือบัตร":key==="channel"?"เช่น หน้าร้าน, โรงพยาบาล / คลินิก, Shopee":key==="invoiceCompany"?"เติมภายหลังได้":"-- เลือก / พิมพ์ค้นหา --");}
  $("v31Buy").onclick=()=>{if(!itemValues.includes("ซื้อสินค้าเพื่อจำหน่าย")||!catValues.includes("ซื้อสินค้า"))return alert("ยังไม่พบรายการนี้ในข้อมูลหลัก");if((r.item&&r.item!=="ซื้อสินค้าเพื่อจำหน่าย"||r.category&&r.category!=="ซื้อสินค้า")&&!confirm("เปลี่ยนหมวดและค่าใช้จ่ายเป็นซื้อสินค้าเพื่อจำหน่าย?"))return;setField("item","ซื้อสินค้าเพื่อจำหน่าย");setField("category","ซื้อสินค้า");refreshSummary();schedule();};
  box.querySelectorAll("[data-f]").forEach(el=>{
   el.addEventListener(el.tagName==="SELECT"?"change":"input",()=>{
    r[el.dataset.f]=el.value;
    if(el.dataset.f==="channel"||el.dataset.f==="invoiceCompany")Object.assign(r,party.make(r.channel||"",r.invoiceCompany||""));
    total();if(el.dataset.f==="card"||el.dataset.f==="date"){const cycle=$("v35CardCycle");if(cycle&&typeof cardCycleLabel==="function")setText(cycle,cardCycleLabel(r.card,r.date));}schedule();
    // Avoid rebuilding the form while typing. Only fill suggestions for exact selections.
    if(el.dataset.f==="invoiceCompany"&&shopValues.includes(el.value)){
      const pref=globalThis.TSPMaster?.preference?.(el.value);
      if(pref){if(!r.category&&pref.category)setField("category",pref.category);if(!r.item&&pref.item)setField("item",pref.item);}
    }
    if(el.dataset.f==="category"&&catValues.includes(el.value)){
      rerank();
    }
    if(el.dataset.f==="item"&&itemValues.includes(el.value)&&!r.category){
      const suggestion=globalThis.TSPCatalog?.suggestedCategory(r.item);if(suggestion)setField("category",suggestion);
    }
    if(el.dataset.f==="category"||el.dataset.f==="item"){updateVehicle();schedule();}
   });
   el.addEventListener("change",refreshSummary);
  });
  box.querySelectorAll("[data-evidence]").forEach(el=>el.onchange=()=>{if(state.excludedImageIds.includes(el.dataset.evidence)){el.checked=false;return;}r.evidenceIds=el.checked?[...new Set([...r.evidenceIds,el.dataset.evidence])]:r.evidenceIds.filter(x=>x!==el.dataset.evidence);refreshSummary();schedule();});
  $("v31Delete").onclick=()=>{if(!confirm("ลบรายการนี้จากแบบร่าง?"))return;state.entries=state.entries.filter(x=>x.id!==r.id);if(!state.entries.length)addRow(false);else state.activeId=state.entries[Math.min(i,state.entries.length-1)].id;renderEntries();schedule();};
  refreshSummary();
 }
 function refreshSummary(){
  const row=activeEntry(),cycle=$("v35CardCycle");
  if(cycle&&row&&typeof cardCycleLabel==="function")setText(cycle,cardCycleLabel(row.card,row.date));
  if(!state)return;const box=$("v31SavedRows"),r=activeEntry();if(!box)return;
  const visible=state.entries.filter(x=>!isBlank(x));
  const summaryHtml=visible.map(x=>`<button class="v31-saved ${x.id===r?.id?"active":""}" data-edit-id="${esc(x.id)}"><span><b>${esc(party.label(x)||"ยังไม่ระบุช่องทาง / บริษัท")}</b><small>${esc(x.item||x.category||"")}${x.evidenceIds?.length?" • "+x.evidenceIds.map(id=>"รูป "+(state.batch.rows.find(p=>p.id===id)?imageNumber(state.batch,state.batch.rows.find(p=>p.id===id)):"?")).join(", "):""}</small></span><span><b>${money(x.amount)}</b><small>${entryReady(x)?"แก้ไข":"ข้อมูลยังไม่ครบ"}</small></span></button>`).join("")||'<p class="v3-muted">ยังไม่มีรายการที่กรอก</p>';
  if(box._summaryHtml!==summaryHtml){box.innerHTML=summaryHtml;box._summaryHtml=summaryHtml;}
  box.querySelectorAll("[data-edit-id]").forEach(b=>b.onclick=()=>{cache();state.activeId=b.dataset.editId;renderEntries();$("v3Entries").scrollIntoView({block:"nearest",behavior:"auto"});});
  total();
 }
 function total(){if(!state)return;const n=state.entries.filter(r=>!isBlank(r)).length;setText($("v3Count"),n+" รายการ");setText($("v3Total"),money(C.total(state.entries))+" บาท");const button=$("v3Commit");if(button&&!state.saving)setText(button,n>1?"บันทึก "+n+" รายการและไปชุดถัดไป":"บันทึกและไปชุดถัดไป");const hint=$("v38SaveHint");if(hint&&!state.saving){hint.className="v3-status";setText(hint,state.readOnly?"ดูย้อนหลังเท่านั้น":!state.batch.complete?"รูปยังไม่ครบ — รอรับรูปก่อนบันทึก":state.batch.rows.length>1?"เปิดดูหลักฐานให้ครบก่อนบันทึก • รูปที่ไม่ใช้จะถามยืนยันอีกครั้ง":"มีรายการเดียว กดบันทึกได้เลย");}}
 async function open(batch,viewOnly=false,notice=""){
  layout();if(!notice)deferred.delete(batch.id);const token=++generation;const local=localDraft(batch);let remote=null,draftError=null;
  try{remote=await cloudDraft(batch);}catch(e){draftError=e;if(!demos)console.warn("Draft load",e);}
  if(token!==generation)return;
  const d=!remote?local:!local?remote:String(local.updatedAt)>String(remote.updatedAt)?local:remote;
  const old=(getDB().cardTransactions||[]).filter(t=>t.reviewGroupKey===batch.id||batch.rows.some(r=>r.id===t.sourceSlipId));
  const readOnly=viewOnly||batch.locked||old.length>0;
  state={batch,batchId:d?.batchId||uuid(),entries:readOnly?old.map(t=>({...t,evidenceIds:t.evidenceIds||[t.sourceSlipId]})):d?.entries||[],reviewed:readOnly?batch.rows.map(r=>r.id):d?.reviewed||[],defaults:{date:batchDate(batch),card:"",category:"",item:"",dateAuto:true,...(d?.defaults||{})},activeId:d?.activeId||null,exclusions:d?.exclusions||"",excludedImageIds:batch.status==="ignored"?batch.rows.map(r=>r.id):(Array.isArray(d?.excludedImageIds)?d.excludedImageIds.filter(id=>batch.rows.some(r=>r.id===id)):[]),details:new Set(),dirty:!!d,readOnly,failed:new Set(),seen:new Set(),saving:false,index:0,zoom:1,rotate:0};
  state.entries.forEach(r=>{const d=party.split(r);Object.assign(r,d,party.make(d.channel,d.invoiceCompany));if(!readOnly)r.evidenceIds=(r.evidenceIds||[]).filter(id=>!state.excludedImageIds.includes(id));});
  setQueueNotice(notice,true);
  $("v3GroupStatus").className=batch.complete?"v3-good":"v3-warning";$("v3GroupStatus").textContent=groupStatus(batch);
  $("v3Validation").className=readOnly||!batch.complete?"v3-warning":"";$("v3Validation").textContent=readOnly?"ดูย้อนหลังเท่านั้น • พบสถานะหรือรายการเดิมแล้ว ป้องกันการบันทึกซ้ำ":!batch.complete?"รอให้ LINE ส่งรูปครบก่อนยืนยัน": "";
  $("v31Exclusions").value=state.exclusions;$("v31Exclusions").disabled=readOnly; $("v3Date").value=state.defaults.date;$("v3Card").innerHTML=selectedOpts(cards(),state.defaults.card);
  for(const id of ["v3Date","v3Card","v320DefaultCategory","v320DefaultItem","v36UseReceivedDate","v3ApplyDefaults","v3Add","v3Draft","v3Discard","v3Commit","v3Ignore","v320IgnoreDuplicate","v312Skip","v312IgnorePhoto"])$(id).disabled=readOnly;
  installPicker($("v3Card"),"พิมพ์เลขท้ายบัตร / ชื่อผู้ถือบัตร");syncPicker($("v3Card"));renderClassDefaults();
  $("v3SaveStatus").textContent=draftError?"โหลดแบบร่าง Cloud ไม่สำเร็จ: "+draftError.message+" — ตรวจสิทธิ์ก่อนยืนยัน":d?"เปิดแบบร่างเดิม":"ยังไม่บันทึกเข้าบัญชี";$("v3AllImages").hidden=true;
  if(!state.entries.length&&!readOnly)addRow(false);$("v3Review").classList.add("open");renderEntries();thumbs();$("v3Review").scrollTop=0;showImage(0);
 }
 // Clicking save explicitly confirms the evidence already viewed, including a
 // single image. Never mark an unopened image as reviewed automatically.
 function reviewPlan(s,entries){
  const attached=new Set(entries.flatMap(r=>r.evidenceIds||[]));
  const viewed=new Set([...s.reviewed,...s.seen,...s.excludedImageIds]);
  return {
   unseen:s.batch.rows.filter(r=>!viewed.has(r.id)),
   unused:s.batch.rows.filter(r=>!attached.has(r.id)),
   reviewed:s.batch.rows.filter(r=>viewed.has(r.id)).map(r=>r.id)
  };
 }
 function finishError(message){const hint=$("v38SaveHint");if(hint){hint.className="v3-warning";setText(hint,message);}alert(message);}
 async function finish(ignore,duplicate=false){
  if(!state||state.readOnly||state.saving)return;
  const s=state, hint=$("v38SaveHint");
  if(!s.batch.complete)return finishError("รูปยังไม่ครบ กรุณารอรูปที่เหลือ");
  let entries=[],plan=null;
  if(!ignore){
   entries=s.entries.filter(r=>!isBlank(r));
   const cats=categoryChoices();
   if(s.batch.rows.every(r=>s.excludedImageIds.includes(r.id)))return finishError("ไม่ใช้ทุกภาพในชุดนี้ กรุณากด ไม่ใช้ทั้งชุด / รูปซ้ำ");
   // Validate accounting fields first, independently from the picture review step.
   const errors=C.validate(s.batch,entries,s.batch.rows.map(r=>r.id));
   entries.forEach((r,i)=>{if((r.evidenceIds||[]).some(id=>s.excludedImageIds.includes(id)))errors.push("รายการ "+(i+1)+": กรุณาเลือกหลักฐานที่ไม่ได้ทำเครื่องหมายไม่ใช้");if(r.category&&!cats.includes(r.category))errors.push("รายการ "+(i+1)+": กรุณาเลือกหมวดที่มีอยู่ในข้อมูลหลัก");});
   if(errors.length)return finishError(errors.join("\n"));
   plan=reviewPlan(s,entries);
   if([...s.failed].some(id=>!s.excludedImageIds.includes(id)))return finishError("มีรูปที่เปิดดูไม่ได้ กรุณากดโหลดรูปเพิ่ม / ลองใหม่ หรือข้ามไว้ก่อน");
   if(plan.unseen.length){
    const next=s.batch.rows.indexOf(plan.unseen[0]);
    finishError("กรุณาเปิดดูรูป "+plan.unseen.map(r=>imageNumber(s.batch,r)).join(", ")+" ก่อนบันทึก ระบบจะเปิดรูปแรกที่ยังไม่ได้ตรวจให้");
    if(state===s)showImage(next);
    return;
   }
   const dupe=C.possibleDuplicates(entries,getDB().cardTransactions||[]);
   if(dupe.length&&!confirm("พบรายการอาจซ้ำ แถว "+dupe.join(", ")+" ตรวจสอบแล้วว่าเป็นคนละรายการจริงหรือไม่?"))return;
   if(entries.length>1||s.batch.rows.length>1){
    const unused=plan.unused.length?"\nไม่บันทึกค่าใช้จ่ายจากรูป "+plan.unused.map(r=>imageNumber(s.batch,r)).join(", ")+" (เก็บรูปไว้เป็นหลักฐาน)":"";
    if(!confirm("บันทึก "+entries.length+" รายการเข้าบัตรเครดิต รวม "+money(C.total(entries))+" บาท?"+unused))return;
   }
   s.reviewed=plan.reviewed;
   s.excludedImageIds=plan.unused.map(r=>r.id);
   if(plan.unused.length){
    const note="ไม่ใช้รูป "+plan.unused.map(r=>imageNumber(s.batch,r)).join(", ");
    if(!s.exclusions.includes(note)){s.exclusions=[s.exclusions,note].filter(Boolean).join("\n");$("v31Exclusions").value=s.exclusions;}
   }
  }else{
   if(!confirm((duplicate?"ทำเครื่องหมายทั้งชุดเป็นรายการซ้ำ? กู้คืนได้จากหน้าไม่ใช้":"ไม่ใช้ทั้งชุด? จะไม่นำเข้าบัญชีและยังเก็บภาพไว้ในประวัติไม่ใช้")+(s.entries.some(r=>!isBlank(r))?"\nข้อมูลที่กรอกไว้ชุดนี้จะไม่ถูกนำเข้าบัญชี":"")))return;
  }
  s.saving=true;s.dirty=true;clearTimeout(timer);cache();openPicker?.close();
  const controls=["v3Commit","v3Add","v3Draft","v3Discard","v3Ignore","v320IgnoreDuplicate","v3Close","v312Skip","v312IgnorePhoto"];
  controls.forEach(id=>$(id).disabled=true);
  $("v3Commit").textContent="กำลังบันทึก...";
  if(hint){hint.className="v3-status";setText(hint,"กำลังบันทึกลงฐานข้อมูล กรุณารอสักครู่");}
  $("v3Review").querySelector(".v3-review-layout").inert=true;
  let stage="เตรียมฐานข้อมูล",committed=false,syncError=null;
  try{
   if(demos){
    if(!ignore)getDB().cardTransactions.push(...entries.map(e=>({...e,amount:Number(e.amount),sourceSlipId:e.evidenceIds[0],reviewGroupKey:s.batch.id,source:"LINE"})));
    s.batch.rows.forEach(r=>{r.status=ignore?"ignored":"approved";if(duplicate)r.ai_data={...C.parse(r.ai_data),tsp_duplicate:{active:true,by:getUser(),at:new Date().toISOString()}};});committed=true;
   }else{
    const status=window.TSP_DB?.status?.();
    if(!status?.loaded)throw Error("ฐานข้อมูลยังไม่พร้อม");
    if(status.pending)await window.TSP_DB.save();
    stage="บันทึกแบบร่าง";
    await saveDraft(true);
    stage="บันทึกเข้าตารางบัตรเครดิต";
    const receipt=duplicate?await rpc("tsp_v320_duplicates",{p_groups:[{key:s.batch.id,ids:s.batch.rows.map(r=>r.id)}],p_restore:false}):await rpc("tsp_v3_commit_review",{p_batch_id:s.batchId,p_group_key:s.batch.id,p_slip_ids:s.batch.rows.map(r=>r.id),p_entries:ignore?[]:entries,p_reviewed:ignore?[]:s.reviewed,p_ignore:ignore});
    if(!receipt?.ok)throw Error("ไม่ได้รับใบยืนยันจากฐานข้อมูล กรุณาตรวจสถานะก่อนลองใหม่");
    committed=true;
    try{
     const loaded=await window.TSP_DB.reload();
     if(loaded===false)throw Error("ระบบยังโหลดข้อมูลไม่เสร็จ");
     const savedIds=new Set((getDB().cardTransactions||[]).map(r=>String(r.id)));
     if(!ignore&&entries.some(r=>!savedIds.has(String(r.id))))throw Error("ยังแสดงรายการที่บันทึกไม่ครบ");
    }catch(e){syncError=e;console.error("Review committed, reload failed",e);}
   }
  }catch(e){
   console.error("Review save failed",stage,e);
   if(!committed){cache();finishError("บันทึกไม่สำเร็จ ("+stage+"): "+(e.message||String(e))+" — แบบร่างยังอยู่");}
  }finally{
   s.saving=false;$("v3Review").querySelector(".v3-review-layout").inert=false;
   controls.forEach(id=>$(id).disabled=!!s.readOnly);
   if(!committed&&state===s){refreshThumbLabels();updatePhotoExclusion();setText($("v3Commit"),entries.length>1?"บันทึก "+entries.length+" รายการและไปชุดถัดไป":"บันทึกและไปชุดถัดไป");}
  }
  if(!committed)return;
  try{localStorage.removeItem(getDraftKey(s.batch));}catch(e){console.warn(e);}
  deferred.delete(s.batch.id);
  const msg=ignore?(duplicate?"ทำเครื่องหมายรายการซ้ำแล้ว • กู้คืนได้จากหน้าไม่ใช้":"ทำเครื่องหมายไม่ใช้แล้ว • เก็บรูปในประวัติ"):("บันทึกสำเร็จ "+entries.length+" รายการ รวม "+money(C.total(entries))+" บาท");
  if(syncError){
   closeReview();
   try{await load(true);}catch(e){console.warn(e);}
   setQueueNotice(msg+" แต่โหลดบัญชีไม่สำเร็จ กรุณารีเฟรชเว็บ ห้ามบันทึกซ้ำ");
   alert("บันทึกเข้าฐานข้อมูลสำเร็จแล้ว แต่โหลดบัญชีไม่สำเร็จ: "+syncError.message+" กรุณารีเฟรชหน้าเว็บ ห้ามบันทึกซ้ำ");
   return;
  }
  await advanceQueue(s.batch,msg,true);
 }
 function setQueueNotice(message,review=false){
  const el=$(review?"v312Notice":"v312InboxNotice");if(!el)return;
  el.textContent=message||"";el.hidden=!message;
 }
 function closeReview(){
  openPicker?.close();clearTimeout(timer);$("v3Review")?.classList.remove("open");state=null;generation++;
 }
 // Sort by the first received image, using actual timestamps rather than Thai date text.
 // Same-day groups retain chronological order; ties use stable group IDs.
 function queueTimestamp(batch){
  const dates=(batch?.rows||[]).map(r=>Date.parse(r.created_at||"")).filter(Number.isFinite);
  if(dates.length)return Math.min(...dates);
  const fallback=Date.parse(batch?.created||"");return Number.isFinite(fallback)?fallback:null;
 }
 function compareQueue(a,b,order=queueOrder){
  const x=queueTimestamp(a),y=queueTimestamp(b);
  if(x===null&&y!==null)return 1;
  if(y===null&&x!==null)return -1;
  if(x!==null&&y!==null&&x!==y)return order==="desc"?y-x:x-y;
  return String(a.id).localeCompare(String(b.id));
 }
 function orderedQueue(list,order=queueOrder){return [...list].sort((a,b)=>compareQueue(a,b,order));}
 function nextPending(previous,fresh,parked=new Set(),order=queueOrder){
  // No wrap-around: stop at the end of the selected date order.
  const ready=orderedQueue(fresh,order).filter(b=>b.id!==previous.id&&!parked.has(b.id)&&!b.locked&&b.status==="pending"&&b.complete);
  return ready.find(b=>compareQueue(b,previous,order)>0)||null;
 }
 function queueDateLabel(batch){
  const timestamp=queueTimestamp(batch);
  return timestamp===null?"ไม่พบวันที่รับรูป":new Date(timestamp).toLocaleString("th-TH",{timeZone:"Asia/Bangkok"});
 }
 async function advanceQueue(previous,message,refresh){
  if(advancing)return;advancing=true;
  const order=queueOrder;
  closeReview();
  try{
   if(refresh&&!await load(true)){
    setQueueNotice(message+" • โหลดคิวไม่สำเร็จ กรุณากดโหลดล่าสุด");return;
   }
   const next=nextPending(previous,batches,deferred,order);
   const remaining=batches.filter(b=>!b.locked&&b.status==="pending");
   if(!next){
    const waiting=remaining.filter(b=>!b.complete).length;
    const parked=batches.filter(b=>deferred.has(b.id)&&!b.locked&&b.status==="pending"&&b.complete).length;
    const earlier=remaining.filter(b=>b.id!==previous.id&&b.complete&&!deferred.has(b.id)).length;
    setQueueNotice(message+" • ถึงท้ายลำดับวันที่แล้ว"+(earlier?" • ยังเหลือ "+earlier+" ชุดก่อนหน้านี้ (เลือกจากคิวได้)":"")+(waiting?" • รอรูปครบ "+waiting+" ชุด":"")+(parked?" • พักไว้ "+parked+" ชุด (เปิดจากคิวได้)":""));return;
   }
   const filter=$("v3Filter");if(filter)filter.value="pending";
   const pending=orderedQueue(batches.filter(b=>b.status==="pending"),order);
   inboxPage=Math.max(0,Math.floor(pending.findIndex(b=>b.id===next.id)/PAGE_SIZE));
   renderInbox();setQueueNotice(message);
   await open(next,false,message+" • ชุดถัดไป");
  }catch(e){console.warn("Advance review queue",e);setQueueNotice(message+" • เปิดชุดถัดไปไม่สำเร็จ กรุณากดตรวจสอบจากคิว");}
  finally{advancing=false;}
 }
 async function skipCurrent(){
  if(!state||state.saving||advancing)return;
  if(state.readOnly){closeReview();return;}
  const s=state;
  clearTimeout(timer);cache();deferred.add(s.batch.id);
  await advanceQueue(s.batch,"พักชุดนี้ไว้ก่อน • ยังรอตรวจสอบ",false);
 }
 function setupInbox(){
  if($("v3InboxTools"))return;
  const body=$("cardSlipRows"),table=body?.closest("table");if(!table)return;
  const bar=document.createElement("div");bar.id="v3InboxTools";bar.className="v3-inbox-tools";
  bar.innerHTML='<div id="v312InboxNotice" class="v312-notice v312-inbox-notice" role="status" hidden></div><button id="v3Refresh">โหลดล่าสุด</button><button id="v3Merge">รวมชุดที่เลือก</button><button id="v3Split">แยกชุดที่เลือก</button><button id="v320Duplicate" class="danger" disabled>ไม่ใช้ / รายการซ้ำ</button><button id="v320Restore" disabled hidden>นำรายการซ้ำกลับมา</button><select id="v3Filter"><option value="pending">รอตรวจสอบ</option><option value="approved">ยืนยันแล้ว</option><option value="ignored">ไม่ใช้</option><option value="all">ทั้งหมด</option></select><label class="v313-order">เรียงวันที่รับ <select id="v313Order"><option value="asc">เก่า → ใหม่</option><option value="desc">ใหม่ → เก่า</option></select></label><span id="v320Selection" class="v3-muted" aria-live="polite">ยังไม่ได้เลือกชุด</span><span class="v31-page"><button id="v31PagePrev">‹</button><span id="v31PageLabel"></span><button id="v31PageNext">›</button></span>';
  table.closest(".scroll")?.before(bar);if(!bar.isConnected)table.before(bar);
  const old=$("refreshCardSlips");if(old&&!old.dataset.v3){const fresh=old.cloneNode(true);fresh.dataset.v3="1";old.replaceWith(fresh);fresh.onclick=()=>load(true);}
  $("v313Order").value=queueOrder;$("v313Order").onchange=e=>{queueOrder=e.target.value==="desc"?"desc":"asc";try{localStorage.setItem("tsp-review-queue-order",queueOrder);}catch{}inboxPage=0;renderInbox();};
  $("v3Refresh").onclick=()=>load(true);$("v3Filter").onchange=()=>{selected.clear();inboxPage=0;renderInbox();};$("v31PagePrev").onclick=()=>{inboxPage=Math.max(0,inboxPage-1);renderInbox();};$("v31PageNext").onclick=()=>{inboxPage++;renderInbox();};$("v3Merge").onclick=()=>regroup(false);$("v3Split").onclick=()=>regroup(true);$("v320Duplicate").onclick=()=>markDuplicates(false);$("v320Restore").onclick=()=>markDuplicates(true);
 }
 function updateInboxActions(){
  const picked=batches.filter(b=>selected.has(b.id));
  const pending=picked.length>0&&picked.every(b=>C.canMarkDuplicate(b,getDB().cardTransactions||[]));
  const restore=picked.length>0&&picked.every(b=>C.canRestoreDuplicate(b,getUser(),getDB().cardTransactions||[]));
  const filter=$("v3Filter")?.value;
  $("v320Duplicate").hidden=filter==="ignored";$("v320Restore").hidden=filter!=="ignored"&&filter!=="all";
  $("v320Duplicate").disabled=batchBusy||!pending;
  $("v320Restore").disabled=batchBusy||!restore;
  $("v3Merge").disabled=batchBusy||!pending||picked.length<2;
  $("v3Split").disabled=batchBusy||!pending||picked.length!==1;
  $("v3Refresh").disabled=batchBusy;$("v3Filter").disabled=batchBusy;$("v313Order").disabled=batchBusy;
  $("v320Selection").textContent=picked.length?"เลือก "+picked.length+" ชุด / "+picked.reduce((n,b)=>n+b.rows.length,0)+" รูป":"ยังไม่ได้เลือกชุด";
 }
 async function markDuplicates(restore){
  if(batchBusy||state?.saving)return;
  const picked=batches.filter(b=>selected.has(b.id));
  const eligible=b=>restore?C.canRestoreDuplicate(b,getUser(),getDB().cardTransactions||[]):C.canMarkDuplicate(b,getDB().cardTransactions||[]);
  if(!picked.length||!picked.every(eligible))return alert("เลือกเฉพาะชุดที่มีสิทธิ์ดำเนินการและยังไม่ลงบัญชี");
  const count=picked.reduce((n,b)=>n+b.rows.length,0);
  if(!confirm(restore?"นำ "+picked.length+" ชุดกลับไปรอตรวจสอบ? ยังไม่บันทึกบัญชีจนกว่าจะยืนยันอีกครั้ง":"ทำเครื่องหมาย "+picked.length+" ชุด / "+count+" รูป เป็นรายการซ้ำ?\nไม่นำเข้าบัญชี เก็บภาพและแบบร่างไว้ และกู้คืนได้จากสถานะ ไม่ใช้"))return;
  batchBusy=true;renderInbox();let done=false;
  try{
   const user=getUser();
   if(!demos){
    const status=window.TSP_DB?.status?.();if(!status?.loaded)throw Error("ฐานข้อมูลยังไม่พร้อม");
    if(status.pending)await window.TSP_DB.save();
    if(!restore){
     // Retain unsynced local drafts if newer than the cloud draft.
     for(const b of picked){
      const local=localDraft(b);const remote=await cloudDraft(b);
      if(local&&(!remote||String(local.updatedAt)>String(remote.updatedAt)))await rpc("tsp_v3_save_draft",{p_key:b.id,p_payload:local});
     }
    }
    if(getUser()!==user)throw Error("บัญชีผู้ใช้งานเปลี่ยนไป");
    const receipt=await rpc("tsp_v320_duplicates",{p_groups:picked.map(b=>({key:b.id,ids:b.rows.map(r=>r.id)})),p_restore:restore});
    if(!receipt?.ok||Number(receipt.count)!==picked.length)throw Error("ไม่ได้รับใบยืนยันครบ กรุณาโหลดสถานะล่าสุด");
   }else{
    for(const b of picked)for(const r of b.rows){
     r.status=restore?"pending":"ignored";
     r.ai_data={...C.parse(r.ai_data),tsp_duplicate:{active:!restore,by:user,at:new Date().toISOString()}};
    }
   }
   done=true;
   for(const b of picked){selected.delete(b.id);deferred.delete(b.id);if(!demos)try{localStorage.removeItem(getDraftKey(b));}catch{}}
   const refreshed=await load(true);
   setQueueNotice((restore?"นำกลับไปรอตรวจสอบแล้ว ":"ทำเครื่องหมายรายการซ้ำแล้ว ")+picked.length+" ชุด • เก็บหลักฐานไว้"+(refreshed?"":" • กรุณากดโหลดล่าสุด"));
  }catch(e){
   await load(true);
   setQueueNotice((done?"ดำเนินการแล้ว แต่โหลดคิวไม่สำเร็จ: ":"ดำเนินการไม่สำเร็จ กรุณาตรวจสถานะล่าสุด: ")+(e.message||String(e)));
   alert(e.message||String(e));
  }finally{batchBusy=false;renderInbox();}
 }
 async function regroup(split){
  if(batchBusy)return;
  const picked=batches.filter(b=>selected.has(b.id));
  if((split&&picked.length!==1)||(!split&&picked.length<2))return alert(split?"เลือกหนึ่งชุดที่ต้องการแยก":"เลือกอย่างน้อยสองชุด");
  if(picked.some(b=>b.locked||!b.complete))return alert("รวม/แยกได้เฉพาะชุดที่ยังไม่ดำเนินการและรูปมาครบ");
  const rows=picked.flatMap(b=>b.rows);
  if(!confirm((split?"แยกรูปเป็นชุดละหนึ่งรูป":"รวมหลักฐาน "+rows.length+" รูปเป็นชุดเดียว")+"? แบบร่างเดิมไม่ถูกย้ายอัตโนมัติ"))return;
  try{
   // Drafts tied to old group would be lost from view. Prevent regroup when draft exists.
   for(const b of picked)if(localDraft(b)||await cloudDraft(b))return alert("ชุดนี้มีแบบร่างอยู่ กรุณาตรวจสอบก่อนรวม/แยก");
   if(demos){const mid=uuid();rows.forEach(r=>{r.ai_data={...C.parse(r.ai_data),tsp_review_group:{id:split?uuid():mid,total:split?1:rows.length}};});}
   else await rpc("tsp_v3_regroup",{p_slip_ids:rows.map(r=>r.id),p_split:split,p_group_id:uuid()});
   selected.clear();await load(true);
  }catch(e){alert("เปลี่ยนชุดไม่สำเร็จ: "+e.message);}
 }
 function renderInbox(){
  setupInbox();const body=$("cardSlipRows");if(!body)return;
  const filter=$("v3Filter")?.value||"pending";const all=orderedQueue(batches.filter(b=>filter==="all"||b.status===filter));const pages=Math.max(1,Math.ceil(all.length/PAGE_SIZE));inboxPage=Math.max(0,Math.min(inboxPage,pages-1));const list=all.slice(inboxPage*PAGE_SIZE,(inboxPage+1)*PAGE_SIZE);$("v31PageLabel").textContent=(inboxPage+1)+"/"+pages;$("v31PagePrev").disabled=inboxPage===0;$("v31PageNext").disabled=inboxPage===pages-1;
  for(const [id,status] of [["cardSlipPendingCount","pending"],["cardSlipApprovedCount","approved"],["cardSlipIgnoredCount","ignored"]])if($(id))$(id).textContent=batches.filter(b=>b.status===status).length;
  const selectable=b=>C.canMarkDuplicate(b,getDB().cardTransactions||[])||C.canRestoreDuplicate(b,getUser(),getDB().cardTransactions||[]);
  for(const id of selected)if(!batches.some(b=>b.id===id&&selectable(b)))selected.delete(id);
  body.innerHTML=list.map((b,i)=>`<tr><td><label><input type="checkbox" data-pick="${i}" ${selected.has(b.id)?"checked ":""}${batchBusy||!selectable(b)?"disabled ":""}> เลือก</label><br><img class="v3-gallery-open" data-thumb="${i}" alt="หลักฐาน"></td><td>${esc(queueDateLabel(b))}<br><b>${b.rows.length}/${b.expected} รูป</b></td><td>${b.complete?"รูปครบ":"ขาดรูป "+esc(b.missing.join(", "))}</td><td>${b.status==="pending"?"รอตรวจสอบ":b.status==="approved"?"ยืนยันแล้ว":C.isDuplicate(b)?"ไม่ใช้ • รายการซ้ำ":"ไม่ใช้"}${b.status==="pending"&&localDraft(b)?" • แบบร่าง":""}${b.status==="pending"&&C.sameImagePath(b,batches)?'<br><span class="v320-suspect">อาจซ้ำ: ไฟล์หลักฐานเดิม</span>':""}</td><td><button class="btn primary" data-open="${i}">${b.locked?"ดูหลักฐาน":"ตรวจสอบ"}</button></td></tr>`).join("")||'<tr><td colspan="5">ไม่มีชุดหลักฐาน</td></tr>';
  body.querySelectorAll("[data-pick]").forEach(el=>el.onchange=()=>{const id=list[Number(el.dataset.pick)].id;if(el.checked)selected.add(id);else selected.delete(id);updateInboxActions();});
  body.querySelectorAll("[data-open]").forEach(el=>el.onclick=()=>{if(!advancing&&!batchBusy)open(list[Number(el.dataset.open)]);});
  body.querySelectorAll("[data-thumb]").forEach(el=>{const b=list[Number(el.dataset.thumb)];el.onclick=()=>{if(!advancing&&!batchBusy)open(b);};el.loading="lazy";urlFor(b.rows[0]).then(u=>{el.src=u;}).catch(()=>{el.alt="โหลดรูปไม่ได้";});});
  updateInboxActions();
  if($("cardSlipMsg"))$("cardSlipMsg").textContent="ตัวกรองนี้: "+all.length+" ชุด / "+all.reduce((n,b)=>n+b.rows.length,0)+" รูป • ทุกสถานะ: "+batches.length+" ชุด / "+batches.reduce((n,b)=>n+b.rows.length,0)+" รูป • แสดงหน้า "+(inboxPage+1)+"/"+pages;
 }
 async function load(force=false){
  if(!demos&&(typeof sb==="undefined"||!sb||!currentUser))return false;
  if(loading){if(force!==true)return false;while(loading)await new Promise(resolve=>setTimeout(resolve,40));}
  if(force!==true&&loadUser===getUser()&&Date.now()-lastLoad<20000)return true;
  if(loadUser!==getUser()){urls.clear();selected.clear();deferred.clear();inboxPage=0;}
  loading=true;try{batches=C.group(await fetchRows());lastLoad=Date.now();loadUser=getUser();renderInbox();return true;}catch(e){if($("cardSlipMsg"))$("cardSlipMsg").textContent="โหลดไม่สำเร็จ: "+e.message;return false;}finally{loading=false;}
 }
 globalThis.TSPReviewV3={load,openById:async id=>{if(!batches.length)await load();const b=batches.find(b=>b.rows.some(r=>r.id===id));if(b)await open(b);else alert("ไม่พบหลักฐาน");}};
 if(!demos){globalThis.loadCardSlips=load;globalThis.openCardSlipReview=id=>TSPReviewV3.openById(id);globalThis.viewCardSlipEvidence=id=>TSPReviewV3.openById(id);}
 if(demos)load();
 else if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setupInbox);else setupInbox();
})();
