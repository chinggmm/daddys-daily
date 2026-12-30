/* Shared TSP category and item master template. No accounting entries are changed. */
(function(root){
  const groups = [
    {name:"รายรับจากการดำเนินงาน",kind:"income",categories:{
      "ขายสินค้า/บริการ":["ขายสินค้า - เทปและวัสดุอุตสาหกรรม","ขายสินค้า - อุปกรณ์และเครื่องมือ","ค่าบริการ"],
      "รายรับอื่น ๆ":["รายได้อื่น ๆ","ดอกเบี้ยรับ","เงินคืนจากซัพพลายเออร์"]
    }},
    {name:"ต้นทุนสินค้าและการจัดซื้อ",kind:"expense",categories:{
      "ซื้อสินค้า":["ซื้อสินค้าเพื่อจำหน่าย","ซื้อเทปและวัสดุอุตสาหกรรม","ซื้ออุปกรณ์และเครื่องมือ"],
      "วัตถุดิบ":["วัตถุดิบ","วัสดุผลิตและแปรรูป"],
      "บรรจุภัณฑ์":["กล่องกระดาษ","ถุงและวัสดุกันกระแทก","ฉลากและสติกเกอร์","วัสดุแพ็กสินค้า"],
      "ค่าขนส่ง":["ค่าขนส่งสินค้าเข้า","ค่าจัดส่งสินค้าให้ลูกค้า","ค่าขนส่งพัสดุ","ค่าขนส่งระหว่างประเทศ"],
      "ค่าใช้จ่ายนำเข้า":["อากรขาเข้า","ค่าดำเนินพิธีการศุลกากร","ค่าบริการตัวแทนนำเข้า"]
    }},
    {name:"สำนักงานและสถานที่",kind:"expense",categories:{
      "อุปกรณ์สำนักงาน":["เครื่องเขียน","กระดาษและหมึกพิมพ์","วัสดุสิ้นเปลืองสำนักงาน"],
      "ค่าสาธารณูปโภค":["ค่าน้ำ","ค่าไฟ"],
      "ค่าเช่า":["ค่าเช่าสำนักงาน","ค่าเช่าโกดังและพื้นที่จัดเก็บ"],
      "ค่าซ่อมแซม":["ซ่อมอาคาร","ซ่อมอุปกรณ์สำนักงาน","ซ่อมเครื่องมือและเครื่องจักร","ไส้กรองน้ำและอุปกรณ์เครื่องกรองน้ำ"],
      "ค่าทำความสะอาด":["อุปกรณ์ทำความสะอาด","ค่าบริการทำความสะอาด"],
      "ค่าโทรศัพท์/อินเทอร์เน็ต":["ค่าโทรศัพท์","ค่าอินเทอร์เน็ต"],
      "ค่าซอฟต์แวร์/สมาชิก":["ค่าซอฟต์แวร์","ค่าโดเมนและโฮสติ้ง","ค่าระบบออนไลน์"]
    }},
    {name:"ยานพาหนะและการเดินทาง",kind:"expense",categories:{
      "ค่าน้ำมัน":["น้ำมันรถบริษัท","ชาร์จไฟรถ"],
      "ค่าใช้จ่ายรถยนต์":["ค่าซ่อมรถ","ค่าบำรุงรักษารถ","ค่าอะไหล่รถ","ค่าล้างรถ","ค่าที่จอดรถ"],
      "ค่าทางด่วนและ Easy Pass":["ค่าทางด่วน","เติม Easy Pass"],
      "ค่าเดินทาง/ที่พัก":["ค่าเดินทางไปพบลูกค้า","ค่าที่พัก","ค่าเดินทางธุรกิจ"],
      "ค่าผ่อนรถยนต์":["ค่างวดรถยนต์ (รอตรวจสอบองค์ประกอบเงินต้น/ดอกเบี้ย)"],
      "ภาษีรถและ พ.ร.บ.":["ภาษีรถประจำปี","ค่า พ.ร.บ. รถยนต์"]
    }},
    {name:"พนักงานและสวัสดิการ",kind:"expense",categories:{
      "เงินเดือน/ค่าแรง":["เงินเดือน","ค่าแรง","ค่าล่วงเวลา"],
      "โบนัส/ค่าตอบแทนพิเศษ":["โบนัส","ค่าคอมมิชชัน","เบี้ยขยัน"],
      "สวัสดิการพนักงาน":["สวัสดิการทั่วไป","เงินสมทบประกันสังคมนายจ้าง","ค่าสมาชิกฟิตเนสพนักงาน","ค่าอุปกรณ์กีฬาและออกกำลังกายสำหรับพนักงาน","ค่ากิจกรรมส่งเสริมสุขภาพพนักงาน"],
      "สวัสดิการอาหาร":["ค่าอาหารพนักงาน","ค่าเครื่องดื่มพนักงาน"],
      "สวัสดิการค่ารักษาพยาบาล":["ค่ายาเวชภัณฑ์","ค่ารักษาพยาบาล"],
      "สวัสดิการเครื่องแบบ":["ชุดยูนิฟอร์ม","อุปกรณ์ความปลอดภัย"],
      "ค่าอบรม/สัมมนา":["ค่าอบรม","ค่าสัมมนา"]
    }},
    {name:"การขายและบริการวิชาชีพ",kind:"expense",categories:{
      "ค่าโฆษณา":["ค่าโฆษณาออนไลน์","ค่าสื่อสิ่งพิมพ์","ค่าส่งเสริมการขาย"],
      "ค่ารับรอง":["ค่ารับรองลูกค้า","ของขวัญและกระเช้าลูกค้า"],
      "ค่าบัญชี":["ค่าทำบัญชี","ค่าสอบบัญชี"],
      "ค่าบริการวิชาชีพ":["ค่าที่ปรึกษา","ค่าบริการกฎหมาย"],
      "ค่าประกันภัย":["ประกันภัยรถยนต์","ประกันภัยทรัพย์สิน","ประกันภัยธุรกิจ"]
    }},
    {name:"การเงินและรายการรอตรวจสอบ",kind:"expense",categories:{
      "ค่าธรรมเนียมธนาคาร":["ค่าธรรมเนียมการโอน","ค่าธรรมเนียมบัตร","ค่าธรรมเนียมธนาคาร"],
      "ดอกเบี้ยจ่าย":["ดอกเบี้ยเงินกู้","ดอกเบี้ย OD"],
      "ภาษีและค่าธรรมเนียมราชการ":["ค่าธรรมเนียมราชการ","ภาษีที่เกี่ยวข้องกับกิจการ (รอตรวจสอบ)"],
      "สินทรัพย์และอุปกรณ์ลงทุน (รอตรวจสอบ)":["ซื้อเครื่องจักร","ซื้อคอมพิวเตอร์","ซื้อเฟอร์นิเจอร์","ซื้อรถยนต์"],
      "ค่าใช้จ่ายอื่น ๆ (รอตรวจสอบ)":["ค่าใช้จ่ายยังไม่จัดหมวด"]
    }},
    {name:"รายการเคลื่อนไหวเงิน / ไม่ใช่รายได้หรือค่าใช้จ่ายโดยอัตโนมัติ",kind:"movement",categories:{
      "โอนระหว่างบัญชี":["โอนเงินเข้าออมทรัพย์","โอนเงินระหว่างบัญชี","ฝากเงินสด","ถอนเงินสด"],
      "แลกเงิน":["แลกเงินสด","แลกเงินโอน"],
      "เงินทดรองและเงินล่วงหน้า":["เงินทดรองจ่าย","เบิกเงินเดือนล่วงหน้า","คืนเงินทดรอง"],
      "โอนคืนค่าสินค้า":["คืนเงินลูกค้า","รับเงินคืนค่าสินค้า"],
      "ชำระหนี้และบัตรเครดิต":["ชำระบัตรเครดิต","ชำระเงินต้นเงินกู้"],
      "ภาษีรอนำส่ง/รอตรวจสอบ":["นำส่งภาษีหัก ณ ที่จ่าย","ชำระ VAT"]
    }}
  ];
  const unique = a => [...new Set(a.filter(x=>typeof x==="string" && x.trim()).map(x=>x.trim()))];
  const categories=groups.flatMap(g=>Object.keys(g.categories));
  const items=unique(groups.flatMap(g=>Object.values(g.categories).flat()));
  const kindFor = name => groups.find(g=>g.name===groupFor(name))?.kind;
  const legacyIncome = ["รายรับอื่น ๆ","ขายสินค้า/บริการ"];
  function merge(settings){
    settings.categories=unique([...categories,...(settings.categories||[])]);
    settings.items=unique([...items,...(settings.items||[])]);
    return settings;
  }
  function ensureWaterFilterItem(settings){
    if(!settings||settings.waterFilterCatalogV1===true)return settings;
    if(!Array.isArray(settings.categories))settings.categories=[];
    if(!Array.isArray(settings.items))settings.items=[];
    if(!settings.categories.includes("ค่าซ่อมแซม"))settings.categories.push("ค่าซ่อมแซม");
    const item="ไส้กรองน้ำและอุปกรณ์เครื่องกรองน้ำ";
    if(!settings.items.includes(item))settings.items.push(item);
    settings.waterFilterCatalogV1=true;
    return settings;
  }
  function ensureFitnessItems(settings){
    if(!settings||settings.fitnessCatalogV1===true)return settings;
    if(!Array.isArray(settings.categories))settings.categories=[];
    if(!Array.isArray(settings.items))settings.items=[];
    if(!settings.categories.includes("สวัสดิการพนักงาน"))settings.categories.push("สวัสดิการพนักงาน");
    for(const item of ["ค่าสมาชิกฟิตเนสพนักงาน","ค่าอุปกรณ์กีฬาและออกกำลังกายสำหรับพนักงาน","ค่ากิจกรรมส่งเสริมสุขภาพพนักงาน"])if(!settings.items.includes(item))settings.items.push(item);
    settings.fitnessCatalogV1=true;return settings;
  }
  function customLinks(){try{return typeof db!=="undefined"&&Array.isArray(db.settings?.customItemCategories)?db.settings.customItemCategories.filter(x=>x&&db.settings.categories?.includes(x.category)&&db.settings.items?.includes(x.item)):[];}catch{return [];}}
  function customGroups(settings){
    try{
      const data=settings||(typeof db!=="undefined"?db.settings:null);
      return Array.isArray(data?.customCategoryGroups)?data.customCategoryGroups.filter(x=>x&&data.categories?.includes(x.category)&&groups.some(g=>g.name===x.group)):[];
    }catch{return [];}
  }
  function groupFor(category,settings){
    return groups.find(g=>Object.hasOwn(g.categories,category))?.name||customGroups(settings).find(x=>x.category===category)?.group||"";
  }
  function sections(values,key,category=""){
    const remaining=new Set(values);
    const recommended=key==="items"&&category?unique([...groups.flatMap(g=>Object.hasOwn(g.categories,category)?g.categories[category]:[]),...customLinks().filter(x=>x.category===category).map(x=>x.item)]).filter(x=>remaining.delete(x)):[];
    const prioritized=(key==="items"?["ซื้อสินค้าเพื่อจำหน่าย","ซื้อเทปและวัสดุอุตสาหกรรม","ซื้ออุปกรณ์และเครื่องมือ"]:["ซื้อสินค้า"]).filter(x=>remaining.delete(x));
    const out=groups.map(g=>{
      const entries=(key==="items"
        ?unique([...Object.values(g.categories).flat(),...customLinks().filter(x=>groupFor(x.category)===g.name).map(x=>x.item)])
        :unique([...Object.keys(g.categories),...customGroups().filter(x=>x.group===g.name).map(x=>x.category)])).filter(x=>remaining.delete(x));
      return {label:g.name,entries};
    }).filter(g=>g.entries.length);
    if(prioritized.length)out.unshift({label:"ใช้บ่อย — ซื้อเพื่อขาย",entries:prioritized});
    if(recommended.length)out.unshift({label:"ตรงกับหมวด — "+category,entries:recommended});
    if(remaining.size)out.push({label:"รายการเดิม / เพิ่มเอง",entries:[...remaining]});
    return out;
  }
  function suggestedCategory(item){
    for(const g of groups)for(const [cat,entries] of Object.entries(g.categories))if(entries.includes(item))return cat;
    return customLinks().find(x=>x.item===item)?.category||"";
  }
  // Vehicle classification follows the actual category/item, not a free-text vehicle name.
  const vehicleCategories=new Set(["ค่าน้ำมัน","ค่าใช้จ่ายรถยนต์","ค่าทางด่วนและ Easy Pass","ค่าผ่อนรถยนต์","ภาษีรถและ พ.ร.บ.","ค่าซ่อมบำรุงรถ","ค่าจอดรถ","ค่าที่จอดรถ","ค่างวดรถยนต์","ประกันภัยรถยนต์","ภาษีและ พ.ร.บ. รถยนต์"]);
  const plateKey=value=>String(value||"").normalize("NFKC").replace(/\s+/g,"").toLowerCase();
  function legacyPlate(value){
    const name=String(value||"").normalize("NFKC").trim();
    const raw=name.replace(/^รถ(?:มอเตอร์ไซค์|มอเตอร์ไซด์|มอไซค์|มอไซด์|จักรยานยนต์)?\s*/,"").trim();
    return /^[0-9]?[ก-ฮ]{1,3}\d{3,4}$/.test(plateKey(raw))?raw:"";
  }
  function isVehicle(category,item){
    const c=String(category||"").trim(),i=String(item||"").trim();
    const vehicleCategory=x=>vehicleCategories.has(x)||(x!=="ค่าเดินทาง/ที่พัก"&&groupFor(x)==="ยานพาหนะและการเดินทาง");
    if(vehicleCategory(c)||vehicleCategory(suggestedCategory(i))||legacyPlate(i))return true;
    // Generic insurance, repairs, travel and shipping do not automatically refer to a company vehicle.
    return /^(?:ค่าน้ำมัน(?:รถ(?:บริษัท)?|เชื้อเพลิง)?|น้ำมันรถบริษัท|ชาร์จไฟรถ)$/.test(i)||/^(?:ค่า(?:ทางด่วน|ที่จอดรถ|จอดรถ|ล้างรถ|ซ่อมรถ|บำรุงรักษารถ|อะไหล่รถ|ผ่อนรถ|งวดรถ|เปลี่ยนยางรถ|ทะเบียนรถ|พ\.?ร\.?บ\.?\s*รถ)|ประกันภัยรถยนต์|ภาษีรถ|เติม\s*Easy\s*Pass|Easy\s*Pass|M-?Flow|ซื้อรถยนต์)/i.test(i)||/^(?:ค่าทางด่วน|ค่าจอดรถ|ค่าซ่อมรถ|ภาษีรถ|ค่าผ่อนรถ|ประกันภัยรถยนต์|Easy\s*Pass)/i.test(c);
  }
  root.TSPCatalog={groups,categories,items,merge,ensureWaterFilterItem,ensureFitnessItems,sections,suggestedCategory,kindFor,groupFor,legacyIncome,isVehicle,legacyPlate,plateKey};
})(globalThis);
