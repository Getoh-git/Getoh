// Osaka Trip 2027 - ตรรกะของหน้าเว็บ (ข้อมูลอยู่ใน hotels.js)
const $=id=>document.getElementById(id);
const OSAKA=window.OSAKA_CONFIG;
const baht=v=>"฿"+Number(v).toLocaleString("th-TH",{minimumFractionDigits:2});
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const F=OSAKA.flights.map(f=>({...f,ap:+new Date(f.ap),dep:+new Date(f.dep),arr:+new Date(f.arr)}));
const JD=t=>Math.floor((t+324e5)/864e5),NIGHTS=Math.max(1,JD(F[F.length-1].dep)-JD(F[0].arr));
function dur(ms){
  const m=Math.max(0,Math.floor(ms/6e4)),d=Math.floor(m/1440),h=Math.floor(m%1440/60);
  return (d?d+" วัน ":"")+(d||h?h+" ชม. ":"")+m%60+" นาที";
}
const GL={D:["11110","10001","10001","10001","10001","10001","11110"],M:["10001","11011","10101","10101","10001","10001","10001"],K:["10001","10010","10100","11000","10100","10010","10001"],I:["01110","00100","00100","00100","00100","00100","01110"],X:["10001","10001","01010","00100","01010","10001","10001"],B:["11110","10001","10001","11110","10001","10001","11110"]};
const CITY={DMK:"กรุงเทพ",KIX:"โอซาก้า",BKK:"กรุงเทพ"},ZONE={KIX:"เวลาโอซาก้า",BKK:"เวลากรุงเทพ"},OFF={DMK:7,BKK:7,KIX:9};
const wd=(t,a)=>["อา.","จ.","อ.","พ.","พฤ.","ศ.","ส."][new Date(t+OFF[a]*36e5).getUTCDay()];
function dots(t,col){
  let x=0,o="";
  for(const ch of t){const g=GL[ch];if(!g)continue;
    g.forEach((r,y)=>[...r].forEach((b,i)=>{if(b==="1")o+=`<circle cx="${x+i*5+2.5}" cy="${y*5+2.5}" r="1.9"/>`}));x+=30}
  return `<svg viewBox="0 0 ${x-5} 35" fill="${col}" aria-label="${t}">${o}</svg>`;
}
function orbit(p,id){
  const x=14+p*272;
  return `<svg viewBox="0 0 300 44" height="44"><defs><linearGradient id="g${id}"><stop offset="0" stop-color="#33496A"/><stop offset="1" stop-color="#E8A66E"/></linearGradient><clipPath id="c${id}"><rect x="0" y="0" width="${x}" height="44"/></clipPath></defs>
  <ellipse cx="150" cy="22" rx="145" ry="14" fill="#E3E3CC"/>
  <ellipse cx="150" cy="22" rx="145" ry="14" fill="url(#g${id})" clip-path="url(#c${id})"/>
  <g transform="translate(${x} 22) scale(.9)"><polygon fill="#33496A" points="10,0 4,-2 -2,-2 -8,-9 -11,-9 -7,-2 -11,-2 -13,-5 -15,-5 -13,0 -15,5 -13,5 -11,2 -7,2 -11,9 -8,9 -2,2 4,2"/></g></svg>`;
}
function fmtR(ms){
  const m=Math.max(0,Math.floor(ms/6e4)),d=Math.floor(m/1440),h=Math.floor(m%1440/60);
  return "-"+(d?`${d}D ${h}H`:h?`${h}H ${m%60}M`:`${m%60}M`);
}
function flightCard(f,now,ix){
  let st,p=0,tg;
  if(now<f.ap){st=`ไปสนามบินใน ${dur(f.ap-now)}`;tg=f.dep-now}
  else if(now<f.dep){st=`ควรอยู่สนามบินแล้ว · ออกใน ${dur(f.dep-now)}`;tg=f.dep-now}
  else if(now<f.arr){p=(now-f.dep)/(f.arr-f.dep);st=`อยู่บนเครื่อง · ถึงใน ${dur(f.arr-now)}`;tg=f.arr-now}
  else{p=1;st="ลงจอดแล้ว ✓";tg=0}
  const P=f.info.split(" · ");
  return `<div class="tk"><div class="tkl"><span>${f.title}</span></div><div class="tkr"><div class="tkm">
   <div class="tkh"><div><b>${f.from}</b><small>${CITY[f.from]}</small></div><span class="tkp">✈️</span><div style="text-align:right"><b>${f.to}</b><small>${CITY[f.to]}</small></div></div>
   <div class="tkt"><div><b>${f.depT}</b><small>${wd(f.dep,f.from)} ${f.depD}</small></div><div style="text-align:right"><b>${f.arrT}</b><small>${wd(f.arr,f.to)} ${f.arrD} · ${ZONE[f.to]}</small></div></div>
   <div class="tks">${st}</div><div class="ft">${orbit(p,ix)}<code>${fmtR(tg)}</code></div></div>
   <div class="tkf"><div><small>ถึงสนามบิน</small><b>${f.apT}</b></div><div><small>เที่ยวบิน</small><b>${f.no?esc(f.no):"ยังไม่ระบุ"}</b></div><div><small>เส้นทาง</small><b>${esc(P[P.length-1])}</b></div></div></div></div>`;
}
const HXT={osaka:null,kyoto:null,nara:null,kobe:null,kanazawa:null,snow:null}; // snow = ชิราคาวาโกะ
let hxMode="osaka",hxBusy=false,hxSnowAt=0,hxCur="osaka",hxI=0,hxPaused=false,hxTimer=0,hxRaf=0;
const HX_DWELL=10000;
const CITY6=[["osaka","โอซาก้า",34.6937,135.5023],["kobe","โกเบ",34.6901,135.1956],["kyoto","เกียวโต",35.0116,135.7681],["nara","นารา",34.6851,135.8048],["kanazawa","คานาซาวะ",36.5613,136.6562],["snow","ชิราคาวาโกะ",36.2575,136.9061]];
const NORM6={osaka:"ก.พ. ≈ 2–9°",kobe:"ก.พ. ≈ 3–10°",kyoto:"ก.พ. ≈ 1–9°",nara:"ก.พ. ≈ 0–9°",kanazawa:"ก.พ. ≈ 0–6°",snow:"ก.พ. ≈ −6–1°"}; // ค่าปกติโดยประมาณ
const HX_IMG={osaka:"hx-s1",kobe:"hx-s-kobe",kyoto:"hx-s-kyoto",nara:"hx-s-nara",kanazawa:"hx-s-kanazawa",snow:"hx-s2"}; // ต้องประกาศก่อน tick()/jlDraw() ทำงานครั้งแรก
// ---------- หน้าแรก: อุณหภูมิ 6 เมือง (ไฮไลต์เมืองที่กราฟิกด้านบนกำลังเดินผ่าน) ----------
function jlDraw(){
  const el=$("jl");if(!el||typeof F==="undefined"||!F.length)return;
  const now=Date.now(),A=F[0],Z=F[F.length-1];let cap;
  if(now<A.dep)cap="📍 ตอนนี้ยังอยู่ไทย · อุณหภูมิจริงของแต่ละเมืองที่จะไป";
  else if(now<A.arr)cap="✈️ กำลังบินไปโอซาก้า";
  else if(now<Z.dep)cap=`📍 อยู่ในทริป วันที่ ${Math.floor((now-A.arr)/864e5)+1} · อุณหภูมิตอนนี้`;
  else if(now<Z.arr)cap="✈️ กำลังบินกลับบ้าน";
  else cap="🏠 กลับถึงบ้านแล้ว เก็บความทรงจำไว้นะ";
  const tiles=CITY6.map(([k,n])=>{const d=HXT[k];return `<div class="jc ${k===hxCur?"on":""}" data-k="${k}"><span>${d?d.ic:"…"}</span><b>${d?d.t+"°":"–°"}</b><div>${n}</div><small>${NORM6[k]}</small></div>`}).join("");
  el.innerHTML=`<div class="jl-cap">${cap}</div><div class="jcg">${tiles}</div><div class="jl-foot">ตัวเลขใหญ่คืออุณหภูมิตอนนี้ (Open-Meteo) · บรรทัดเล็กคือช่วงปกติของเดือนก.พ. เป็นค่าประมาณ</div>`;
}
let lastFl=0;
let lastMilestone="",lastFlip={};
function flipValue(id,value){
  const el=$(id);if(!el)return;
  const next=String(value).padStart(2,"0");
  let digits=[...el.querySelectorAll(".flip-digit")];
  const makeDigit=n=>`<span class="flip-digit" data-value="${n}" aria-hidden="true"><span class="flip-top"><span class="flip-number">${n}</span></span><span class="flip-bottom"><span class="flip-number">${n}</span></span></span>`;
  if(digits.length!==next.length){
    el.innerHTML=[...next].map(makeDigit).join("");
    el.setAttribute("aria-label",next);return;
  }
  [...next].forEach((n,i)=>{
    const digit=digits[i],old=digit.dataset.value??digit.querySelector(".flip-number")?.textContent??"0";
    if(old===n||digit.classList.contains("is-flipping"))return;
    digit.dataset.value=n;
    const top=digit.querySelector(".flip-top .flip-number"),bottom=digit.querySelector(".flip-bottom .flip-number");
    if(!top||!bottom)return;
    digit.querySelector(".flip-flap")?.remove();
    const flap=document.createElement("span");flap.className="flip-flap";
    flap.innerHTML=`<span class="flip-flap-front"><span class="flip-number">${old}</span></span><span class="flip-flap-back"><span class="flip-number">${n}</span></span>`;
    digit.appendChild(flap);digit.classList.add("is-flipping");
    clearTimeout(lastFlip[id+"-"+i]);
    lastFlip[id+"-"+i]=setTimeout(()=>{
      top.textContent=n;bottom.textContent=n;digit.classList.remove("is-flipping");flap.remove();
    },590);
  });
  el.setAttribute("aria-label",next);
}
function updateMilestone(days){
  const box=$("hx-milestone"),label=$("hx-ms-text"),icon=box&&box.querySelector(".hx-ms-icon");if(!box||!label)return;
  let key="normal",msg="ทุกวินาทีพาเราเข้าใกล้ทริปคันไซ",emoji="✨";
  if(days<=0){key="today";msg="วันนี้แล้ว! พร้อมออกเดินทางกันหรือยัง?";emoji="✈️"}
  else if(days<=1){key="1";msg="พรุ่งนี้แล้ว! เตรียมตัวให้พร้อมนะ";emoji="🧳"}
  else if(days<=7){key="7";msg="อีกไม่ถึงหนึ่งสัปดาห์แล้ว!";emoji="🎉"}
  else if(days<=30){key="30";msg="เข้าโค้งสุดท้าย อีกไม่ถึง 30 วันแล้ว";emoji="🌟"}
  if(key!==lastMilestone){box.classList.remove("is-30","is-7","is-1","is-today","is-changing");if(key!=="normal")box.classList.add("is-"+key);void box.offsetWidth;box.classList.add("is-changing");lastMilestone=key}
  label.textContent=msg;if(icon)icon.textContent=emoji;
}
function tick(){
  if(document.body.classList.contains("gm-open"))return; // เกมเปิดอยู่ ไม่ต้องอัปเดตหน้าแรกเบื้องหลัง
  const now=Date.now(),nx=F.find(f=>now<f.dep);
  const v=nx?Math.max(0,nx.dep-now):0;
  const days=Math.floor(v/864e5),hours=Math.floor(v%864e5/36e5),minutes=Math.floor(v%36e5/6e4),seconds=Math.floor(v%6e4/1e3);
  flipValue("td",days);flipValue("th",hours);flipValue("tm",minutes);flipValue("ts",seconds);updateMilestone(days);
  $("tlabel").textContent=nx?`เหลือเวลาจนถึงเครื่องออก (${nx.title})`:"ทริปนี้จบแล้ว กลับถึงบ้านเรียบร้อย 🏠";
  $("tnext").innerHTML=nx?(()=>{const ap=(nx.apT||"").split("·").map(x=>x.trim()),st=(lb,t,d)=>`<span class="nx-s"><small>${lb}</small><b>${t}</b><em>${d||""}</em></span>`,c='<i class="nx-c" aria-hidden="true"></i>';return `<span class="nx-r">${nx.from} ➔ ${nx.to}</span><span class="nx-tl">${ap[0]?st("ถึงสนามบิน",ap[0],ap[1])+c:""}${st("ออกเดินทาง",nx.depT,nx.depD)}${c}${st("ถึง "+nx.to,nx.arrT,nx.arrD+(ZONE[nx.to]?" · "+ZONE[nx.to].replace("เวลา",""):""))}</span>`})():"";
  if(!lastFl||now-lastFl>=6e4){lastFl=now;$("flights").innerHTML=F.map((f,i)=>flightCard(f,now,i)).join("");jlDraw()} // การ์ดวาดใหม่ทุกนาที ไม่ใช่ทุกวินาที
}

// ===================== Hotels =====================
const DB="https://osaka-trip-b03a0-default-rtdb.asia-southeast1.firebasedatabase.app";
const KEY="osaka_custom_hotels_v1",CACHE="osaka_remote_cache_v2"; // KEY = ข้อมูลเก่าแบบ localStorage (ใช้ย้ายขึ้นฐานข้อมูล)
const BASE_IDS=new Set(OSAKA.hotels.map(h=>h.id));
let remote={},online=null; // remote: id -> ข้อมูลจาก Firebase (ที่เพิ่ม/แก้/ลบ)
try{remote=JSON.parse(localStorage.getItem(CACHE)||"{}")||{}}catch(e){remote={}}
const cacheSave=()=>{try{localStorage.setItem(CACHE,JSON.stringify(remote))}catch(e){}};
async function dbx(method,path,body,qs="",ms=0){ // ms>0 = ตัดการเชื่อมต่อเมื่อช้าเกินกำหนด (เกมใช้ 6 วินาที กันค้าง)
  const ac=ms&&window.AbortController?new AbortController():null,tm=ac?setTimeout(()=>ac.abort(),ms):0;
  try{
    const r=await fetch(`${DB}${path}.json${qs}`,{method,headers:body!==undefined?{"Content-Type":"application/json"}:undefined,body:body!==undefined?JSON.stringify(body):undefined,signal:ac?ac.signal:undefined});
    if(!r.ok)throw new Error("HTTP "+r.status);
    return await r.json();
  }finally{clearTimeout(tm)}
}
const db=(method,path,body)=>dbx(method,"/hotels"+path,body);
let photoSet=new Set(),phCache={}; // photoSet = id โรงแรมที่มีรูป, phCache = รูปที่โหลดแล้ว
const MAXPH=4;
function norm(k,v){
  const id=+k;if(!Number.isFinite(id)||!v||typeof v!=="object")return null;
  if(v.deleted)return {id,deleted:true};
  const r=v.reviews,arr=Array.isArray(r)?r:(r&&typeof r==="object"?Object.values(r):[]);
  const o={...v,id,reviews:arr.map(x=>Array.isArray(x)?x:Object.values(x||{}))};
  for(const k of["size","price","score","loc","cl","sv","vl","lat","lng"])if(k in o)o[k]=num(o[k]); // กันข้อความแปลกปลอมจากฐานข้อมูล
  if(typeof o.map!=="string"||!/^https?:\/\//i.test(o.map))o.map="";
  return o;
}
async function sync(quiet){
  try{
    const d=(await db("GET",""))||{},m={};
    for(const k in d){const n=norm(k,d[k]);if(n)m[n.id]=n}
    const changed=JSON.stringify(m)!==JSON.stringify(remote);
    remote=m;online=true;cacheSave();
    let pchanged=false;
    try{
      const p=(await dbx("GET","/photos",undefined,"?shallow=true"))||{};
      const ns=new Set(Object.keys(p).map(Number));
      pchanged=[...ns].sort().join()!==[...photoSet].sort().join();photoSet=ns;
    }catch(e){}
    if(changed||pchanged){sel=sel.filter(x=>find(x));chips();draw()}
  }catch(e){if(online!==false&&!quiet)toast("เชื่อมต่อฐานข้อมูลไม่ได้ แสดงข้อมูลที่เก็บไว้ในเครื่อง");online=false}
}
const all=()=>{
  const base=OSAKA.hotels.filter(h=>!(remote[h.id]&&remote[h.id].deleted)).map(h=>remote[h.id]?{...h,...remote[h.id],id:h.id}:h);
  const extra=Object.values(remote).filter(h=>!BASE_IDS.has(h.id)&&!h.deleted).sort((a,b)=>a.id-b.id).map(h=>({...h,custom:true}));
  return [...base,...extra];
};
const find=id=>all().find(h=>h.id===id);
const COL={Namba:"#0284c7",Ebisu:"#059669","Shin-Imamiya":"#7c3aed",Umeda:"#d97706"},PAL=["#db2777","#0d9488","#dc2626","#4f46e5","#ca8a04","#0891b2"];
const colorOf=a=>COL[a]||PAL[[...String(a||"")].reduce((s,c)=>(s*31+c.charCodeAt(0))%PAL.length,0)];
const CITY_TH={Osaka:"โอซาก้า",Kanazawa:"คานาซาวะ"},cityOf=h=>h.city||"Osaka",nightsOf=h=>h.nights||NIGHTS;
const VB={Osaka:"135.35,34.8,135.65,34.5",Kanazawa:"136.55,36.65,136.78,36.50"};
const num=v=>{const n=parseFloat(v);return Number.isFinite(n)?n:null};
const rv=h=>h.reviews||[];
const rcount=h=>rv(h).length?`💬 ${rv(h).length} คอมเมนต์ห้อง`:"⚪ ยังไม่มีคอมเมนต์ห้อง";
const rsum=h=>rv(h).length?`👍${rv(h).filter(x=>x[0]==="+").length} · 👎${rv(h).filter(x=>x[0]==="-").length}`:"ยังไม่มีข้อมูล";
const price=h=>h.price!=null?"฿"+Math.round(h.price).toLocaleString("th-TH"):"–"; // ราคารวมทั้งทริป (NIGHTS คืน)
let sel=[],area="ALL",cityF="ALL";
const cityNote=(c,g)=>{const n=g&&g[0]?nightsOf(g[0]):NIGHTS;return c==="Osaka"?`พักยาว ${n} คืน ไม่เช็กเอาต์`:`${n} คืน`};
const night=h=>h.price!=null?"฿"+Math.round(h.price/nightsOf(h)).toLocaleString("th-TH"):"–";
let favs=new Set();try{favs=new Set(JSON.parse(localStorage.getItem("osaka_favs")||"[]"))}catch(e){}
function fav(id){favs.has(id)?favs.delete(id):favs.add(id);try{localStorage.setItem("osaka_favs",JSON.stringify([...favs]))}catch(e){}draw()}

function tab(t,keep){
  for(const x of ["count","hotels","plan","prep","style"]){
    const panel=$("p-"+x),button=$("n-"+x)||(x==="hotels"?$("n-more"):null),active=t===x;
    panel.classList.toggle("hide",!active);
    panel.setAttribute("aria-hidden",String(!active));
    button.classList.toggle("on",active);
    if(active)button.setAttribute("aria-current","page");else button.removeAttribute("aria-current");
  }
  if(t!=="hotels"&&placing)endPlace();
  if(t==="hotels"&&initMap()){mapDraw();setTimeout(()=>map.invalidateSize(),60)}
  if(t==="plan"&&typeof renderPlan==="function")renderPlan();
  if(t==="prep"&&typeof renderPrep==="function")renderPrep();
  if(!keep)scrollTo(0,0);
}
function openMore(){
  const n=typeof all==="function"?all().length:"";
  openSheet("เมนูเพิ่มเติม",`<button class="more-item" onclick="closeSheet();tab('hotels')"><span>🏨</span><div>โรงแรม<small>ที่พักของเรา ตัวเลือก และแผนที่${n?` · ${n} แห่ง`:""}</small></div></button>`);
}
const toMap=()=>{tab("hotels",1);const o=$("hotel-others");if(o)o.open=true;const m=$("map");if(m)m.scrollIntoView({behavior:"smooth",block:"start"})};
function openSheet(t,html){$("st").textContent=t;$("sb").innerHTML=html;$("ov").classList.remove("hide");document.body.style.overflow="hidden"}
function closeSheet(){$("ov").classList.add("hide");document.body.style.overflow=""}
function toast(m){const o=$("toast");if(o)o.remove();const t=document.createElement("div");t.id="toast";t.setAttribute("role","status");t.setAttribute("aria-live","polite");t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),3000)}

function chips(){
  const H=all(),cities=[...new Set(H.map(cityOf))];
  if(cityF!=="ALL"&&!cities.includes(cityF))cityF="ALL";
  const ce=$("city-chips");
  if(ce)ce.innerHTML=["ALL",...cities].map(c=>`<button class="chip ${cityF===c?"on":""}" data-c="${esc(c)}">${c==="ALL"?"ทุกเมือง":esc(CITY_TH[c]||c)}<small>${c==="ALL"?H.length:H.filter(h=>cityOf(h)===c).length}</small></button>`).join("");
  const A=["ALL","FAV",...new Set(H.filter(h=>cityF==="ALL"||cityOf(h)===cityF).map(h=>h.area).filter(Boolean))];
  if(!A.includes(area))area="ALL";
  $("chips").innerHTML=A.map(a=>`<button class="chip ${area===a?"on":""}" data-a="${esc(a)}">${a==="ALL"?"ทั้งหมด":a==="FAV"?"⭐ ที่ชอบ":esc(a)}</button>`).join("");
}
for(const c of ["chips"])$(c).addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;area=b.dataset.a;chips();draw()});
if($("city-chips"))$("city-chips").addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;cityF=b.dataset.c;area="ALL";chips();draw()});

const rtLine=h=>h.rt&&h.rt.length?`⭐ ${h.rt[0][1]}/10 · ${esc(h.rt[0][0])} ${Number(h.rt[0][2]).toLocaleString("th-TH")} รีวิว${h.rt.length>1?` (+${h.rt.length-1} เว็บ)`:""}`:"";
const firstRv=(h,s)=>{const r=rv(h).find(x=>x[0]===s);return r?r[1]:""};

// ---------- รีวิว Google (ดึงสดผ่าน proxy · เก็บชั่วคราวในหน้าเว็บ ไม่บันทึกลงฐานข้อมูล ตามเงื่อนไขของ Google) ----------
let HG={},HGL={},HGE={};
const hgOn=()=>!!window.GETOH_PLACES_API_URL;
const hgNum=(v,min)=>{const n=Number(v);return Number.isFinite(n)&&n>=min?n:null};
async function hgFetch(id){
  const h=find(id);if(!h||HG[id]||HGL[id])return;
  const ep=window.GETOH_PLACES_API_URL;if(!ep){toast("ยังไม่ได้ตั้งค่า Google Places Proxy");return}
  HGL[id]=1;delete HGE[id];hgPaint(id);
  try{
    const body={query:h.name+" "+cityOf(h)+" Japan"};
    if(hasLL(h)){body.latitude=h.lat;body.longitude=h.lng}   // มีพิกัด → proxy จำกัดค้นในรัศมี 150 ม. แม่นกว่า
    const r=await fetch(ep,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
    const d=await r.json();if(!r.ok)throw Error(d.error||("HTTP "+r.status));
    const p=d.place||d;if(!p||!p.id)throw Error("ไม่พบโรงแรมที่ตรงกัน");
    HG[id]=p;
  }catch(e){HGE[id]=e.message||"ลองใหม่อีกครั้ง"}
  delete HGL[id];hgPaint(id);
}
function hgPaint(id){
  const b=$("hg-box");if(b&&b.dataset.id==id){const h=find(id);if(h)b.innerHTML=hgInner(h)}
  const ov=$("ov");if(ov&&!ov.classList.contains("hide")&&$("hg-cmp"))compare();   // เปิดตารางเปรียบเทียบอยู่ → วาดใหม่
  if(!HGL[id])draw();
}
function hgStars(p){
  const r=hgNum(p&&p.rating,0.1),n=hgNum(p&&p.userRatingCount,0);
  return r===null?"":`★ ${r.toFixed(1)}/5${n!==null?` (${n.toLocaleString("th-TH")} รีวิว)`:""}`;
}
const hgCardLine=h=>{const t=hgStars(HG[h.id]);return t?`<div class="rtl">${esc(t)} · Google</div>`:""};
function hgInner(h){
  const id=h.id,p=HG[id];
  if(HGL[id])return '<span class="note">กำลังค้นหาข้อมูลจาก Google…</span>';
  if(!p){
    const err=HGE[id]?`<div class="note" style="color:#9a3412">ดึงข้อมูลไม่สำเร็จ: ${esc(HGE[id])}</div>`:"";
    return err+`<button class="btn o" onclick="hgFetch(${id})">⭐ โหลดคะแนนและรีวิวจาก Google</button>`;
  }
  const link=(u,t)=>/^https:\/\//.test(u||"")?` · <a href="${esc(u)}" target="_blank" rel="noopener" style="color:var(--sky)">${t} ↗</a>`:"";
  const all5=(p.reviews||[]).slice(0,5);
  const good=all5.filter(x=>Number(x.rating)>=4).length,bad=all5.length-good;
  const items=all5.slice().sort((x,y)=>(Number(x.rating)||0)-(Number(y.rating)||0)).map(x=>{
    const au=x.authorAttribution||{},nm=esc(au.displayName||"ผู้รีวิว Google");
    const who=/^https:\/\//.test(au.uri||"")?`<a href="${esc(au.uri)}" target="_blank" rel="noopener" style="color:var(--sky)" onclick="event.stopPropagation()">${nm}</a>`:nm;
    const st=Math.max(0,Math.min(5,Number(x.rating)||0));
    return `<div class="rv" style="cursor:pointer" onclick="const t=this.querySelector('.rtx').style;t.webkitLineClamp=t.webkitLineClamp==='3'?'unset':'3'"><b style="color:var(--amb)">${"★".repeat(st)}</b> <small>${who} · ${esc(x.relativePublishTimeDescription||"")}</small><div class="rtx" style="display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden">${esc((x.text&&x.text.text)||x.text||"")}</div></div>`;
  }).join("");
  const sum=all5.length?`<div class="note" style="margin:4px 0">รีวิวที่ Google คัดมา ${all5.length} รายการ: 👍 ${good} ชม (4★ ขึ้นไป) · 👎 ${bad} ติ (ต่ำกว่า 4★)</div>`:"";
  const list=items?`<details class="dt" style="margin-top:6px"><summary>อ่านรีวิว Google (${all5.length}) · เรียงดาวน้อยไปมาก</summary><div style="margin-top:6px">${items}<div class="note">แตะข้อความเพื่ออ่านต่อ</div></div></details>`:'<div class="note">Google ไม่ส่งรีวิวมาให้โรงแรมนี้</div>';
  return `<div><b style="font-size:17px;color:var(--amb)">${esc(hgStars(p)||"ไม่มีคะแนน")}</b>${link(p.googleMapsUri,"Google Maps")}${link(p.websiteUri,"เว็บไซต์")}</div>
    <div class="note" style="margin:2px 0">${esc(p.name||"")}${p.address?" · "+esc(p.address):""}</div>${sum}${list}
    <div class="note">ข้อมูลจาก Google · เต็ม 5 (เว็บจองเต็ม 10 อย่าเทียบตรง ๆ) · ตรวจว่าชื่อตรงกับโรงแรมที่ต้องการ</div>`;
}
const hgBox=h=>hgOn()?`<div class="rvh">⭐ คะแนนและรีวิวจาก Google</div><div id="hg-box" data-id="${h.id}">${hgInner(h)}</div>`:"";
const hgCmpRow=h=>{
  if(!hgOn())return "";
  const t=hgStars(HG[h.id]),v=t?esc(t):HGL[h.id]?"กำลังโหลด…":HGE[h.id]?"ดึงไม่ได้":"–";
  return `<div class="kv"><span>คะแนน Google</span><b style="color:var(--amb)">${v}</b></div>`;
};
const hgCmpBtn=()=>hgOn()?`<div id="hg-cmp"><button class="btn" style="margin-top:10px" onclick="hgLoadSel()">⭐ โหลดคะแนน Google ของที่เลือก</button><div class="note">ดึงสดตอนกดปุ่มเท่านั้น (มีค่าใช้จ่ายต่อคำขอ) แต่ละโรงแรมโหลดครั้งเดียวต่อการเปิดหน้าเว็บ</div></div>`:"";
async function hgLoadSel(){
  const ids=sel.filter(id=>!HG[id]&&!HGL[id]);
  if(!ids.length){toast("โหลดคะแนน Google ครบแล้ว");return}
  for(const id of ids)await hgFetch(id);
}
let thumb={};
const imgTag=src=>`<img src="${src}" alt="" loading="lazy">`;
async function loadThumb(id){
  if(id in thumb)return;thumb[id]="";
  try{
    const d=(await dbx("GET","/photos/"+id,undefined,"?orderBy=%22$key%22&limitToFirst=1"))||{};
    const k=Object.keys(d).find(k=>okKey(k)&&okImg(d[k]));
    if(k){thumb[id]=d[k];const e=$("im-"+id);if(e)e.innerHTML=imgTag(d[k])}
  }catch(e){delete thumb[id]}
}
const DECISION={main:["ตัวเลือกหลัก","main"],backup:["ตัวเลือกสำรอง","backup"],chosen:["เลือกแล้ว","chosen"]};
function statusLabel(h){const v=DECISION[h.decisionStatus];return v?`<span class="decision-pill ${v[1]}">${v[0]}</span>`:`<span class="decision-pill unset">ยังไม่กำหนดสถานะ</span>`}
function statusActions(h){return `<div class="status-actions" onclick="event.stopPropagation()"><button class="${h.decisionStatus==="main"?"active main":""}" onclick="setDecisionStatus(${h.id},'main')">★ หลัก</button><button class="${h.decisionStatus==="backup"?"active backup":""}" onclick="setDecisionStatus(${h.id},'backup')">สำรอง</button><button class="${h.decisionStatus==="chosen"?"active chosen":""}" onclick="setDecisionStatus(${h.id},'chosen')">✓ เลือกแล้ว</button></div>`}
function card(h){
  const on=sel.includes(h.id),src=thumb[h.id]||h.img||"",p=firstRv(h,"+"),n=firstRv(h,"-"),rl=rtLine(h);
  return `<article class="card h ${on?"sel":""}" onclick="detail(${h.id})">
    <div class="ph"><span class="im" id="im-${h.id}">${src?imgTag(esc(src)):""}</span>${src?"":"🏨 ยังไม่มีรูป"}<span class="sc" style="background:${colorOf(h.area)}">${h.score!=null?h.score:"–"}<small>/10</small></span><button class="fv" aria-label="ชอบ" onclick="event.stopPropagation();fav(${h.id})">${favs.has(h.id)?"★":"☆"}</button><span class="photo-status">${statusLabel(h)}</span></div>
    <div class="hb"><div class="hotel-name-row"><h3>${esc(h.name)}</h3><button class="pick" aria-label="เลือกเปรียบเทียบ" onclick="event.stopPropagation();pick(${h.id})">${on?"✓":"＋"}</button></div><div class="tag">${esc(h.tag||"")} · ${esc(h.area||"")}${h.booked?` <span class="bk-pill">✅ จองแล้ว</span>`:""}</div>
      ${rl?`<div class="rtl">${rl}</div>`:""}${hgCardLine(h)}<div class="rc">${rsum(h)} · 📐 ${h.size?h.size+" m²":"–"}${h.custom?" · เพิ่มเอง":""}</div>
      ${p||n?`<div class="pq">${p?`<span class="g">👍 ${esc(p)}</span>`:""}${n?`<span class="b">👎 ${esc(n)}</span>`:""}</div>`:""}
      <div class="hotel-price-row"><div><small>ราคารวม ${nightsOf(h)} คืน · ${h.booked?"ราคาที่จองไว้":"ณ "+esc(OSAKA.priceDate||"ไม่ระบุ")}</small><strong>${price(h)}</strong><em>≈ ${night(h)} /คืน</em></div>${hasLL(h)?`<button class="map-mini" onclick="event.stopPropagation();showOnMap(${h.id})">📍 แผนที่</button>`:""}</div>${statusActions(h)}</div></article>`;
}
function renderDecisionBoard(){
  const A=all(),chosen=A.filter(h=>h.decisionStatus==="chosen"),main=A.filter(h=>h.decisionStatus==="main"),backup=A.filter(h=>h.decisionStatus==="backup");
  const el=$("decision-board"),stats=$("hotel-stats");if(!el||!stats)return;
  stats.innerHTML=`<div><b>${A.length}</b><span>โรงแรมใน shortlist</span></div><div><b>${main.length}</b><span>ตัวเลือกหลัก</span></div><div><b>${backup.length}</b><span>ตัวเลือกสำรอง</span></div><div><b>${chosen.length}</b><span>เลือกแล้ว</span></div>`;
  const group=(label,arr,cls)=>`<div class="decision-group"><div class="decision-group-title"><span class="decision-dot ${cls}"></span>${label}<b>${arr.length}</b></div>${arr.length?arr.slice(0,3).map(h=>`<button class="decision-mini" onclick="detail(${h.id})"><span>${esc(h.name)}</span><b>${price(h)}</b></button>`).join(""):`<div class="decision-empty">ยังไม่มีรายการ</div>`}</div>`;
  el.innerHTML=group("เลือกแล้ว",chosen,"chosen")+group("ตัวเลือกหลัก",main,"main")+group("ตัวเลือกสำรอง",backup,"backup");
}
async function setDecisionStatus(id,status){
  const h=find(id);if(!h)return;const next=h.decisionStatus===status?null:status;
  const {id:_id,custom:_custom,deleted:_deleted,...body}=h;
  if(next)body.decisionStatus=next;else delete body.decisionStatus;
  await putHotel(id,body);renderDecisionBoard();
}

// ที่พักที่เลือกแล้ว (แก้ตรงนี้ถ้าแผนเปลี่ยน) · id อ้างอิงจาก hotels.js
const STAY=[
  {id:17,from:"3 ก.พ.",to:"7 ก.พ.",nights:4,note:"ห้องหลักที่โอซาก้า"},
  {id:26,from:"4 ก.พ.",to:"5 ก.พ.",nights:1,note:"ค้างคานาซาวะ 1 คืน",keepsRoom:17}
];
const stayOf=c=>STAY.find(x=>{const h=find(x.id);return h&&cityOf(h)===c})||null;
const stayId=c=>{const s=stayOf(c);return s?s.id:0};   // ที่พักที่เลือกแล้วของเมืองนั้น (ใช้เป็นค่าเริ่มต้นในแท็บแผนเที่ยว/เตรียมตัว)
function renderStay(){
  const el=$("stay");if(!el)return;
  const rows=STAY.map(s=>({s,h:find(s.id)})).filter(x=>x.h);
  const hero=document.querySelector(".hotel-hero");if(hero)hero.classList.toggle("compact",rows.length>0);
  if(!rows.length){el.innerHTML="";return}
  const keep=STAY.find(s=>s.keepsRoom),kh=keep&&find(keep.keepsRoom);
  el.innerHTML=`<section class="stay-card" aria-label="ที่พักของเรา"><div class="eyebrow">GETOH · OSAKA TRIP 2027</div><h2>🏨 ที่พักของเรา</h2>
    <div class="stay-tl" aria-hidden="true"><i style="flex:1;background:#059669"></i><i style="flex:1;background:#d97706"></i><i style="flex:2;background:#059669"></i></div>
    ${rows.map(({s,h})=>`<div class="stay-row" onclick="detail(${h.id})"><div><b>${esc(h.name)}</b><small>${esc(CITY_TH[cityOf(h)]||cityOf(h))} · ${esc(s.note)} · ${s.nights} คืน${h.booked?" · ✅ จองแล้ว":""}</small></div><div class="dt">${esc(s.from)} → ${esc(s.to)}</div></div>`).join("")}
    ${kh?`<div class="stay-note">🧳 คืนที่ ${esc(keep.from.split(" ")[0])}–${esc(keep.to.split(" ")[0])} ไม่เช็กเอาต์จาก ${esc(kh.name)} ฝากกระเป๋าใหญ่และของไว้ในห้องได้ ไปคานาซาวะแค่กระเป๋าใบเล็ก</div>`:""}</section>`;
}
function draw(){
  const q=$("q")?$("q").value.toLowerCase():"",min=$("size")?+$("size").value:0,s=$("sort")?$("sort").value:"id";
  const L=all().filter(h=>(h.name.toLowerCase().includes(q)||(h.tag||"").toLowerCase().includes(q))&&(cityF==="ALL"||cityOf(h)===cityF)&&(area==="ALL"||(area==="FAV"?favs.has(h.id):h.area===area))&&(h.size||0)>=min);
  const f={pa:(a,b)=>(a.price??1e12)-(b.price??1e12),pd:(a,b)=>(b.price??-1)-(a.price??-1),sz:(a,b)=>(b.size||0)-(a.size||0),sc:(a,b)=>(b.score||0)-(a.score||0)}[s];if(f)L.sort(f);
  const ns=[...new Set(L.map(nightsOf))];
  $("count").textContent=`แสดง ${L.length} จาก ${all().length} โรงแรมที่คัดไว้ · ราคารวม ${ns.length===1?ns[0]+" คืน":"ตามจำนวนคืนของแต่ละที่พัก"} · จองแล้ว ${L.filter(h=>h.booked).length} · ราคาอ้างอิง ${OSAKA.priceDate||"–"}`;
  const order=[...new Set(all().map(cityOf))],cs=[...new Set(L.map(cityOf))].sort((x,y)=>order.indexOf(x)-order.indexOf(y));
  $("list").innerHTML=(cityF==="ALL"&&cs.length>1?cs.map(c=>{const g=L.filter(h=>cityOf(h)===c);return `<div class="city-head"><b>${esc(CITY_TH[c]||c)}</b><span>${esc(cityNote(c,g))} · ${g.length} โรงแรม · จองแล้ว ${g.filter(h=>h.booked).length}</span></div>`+g.map(card).join("")}).join(""):L.map(card).join(""))||`<div class="card" style="text-align:center;color:var(--mut)">ไม่พบโรงแรมในรายการนี้</div>`;
  L.forEach(h=>{if(photoSet.has(h.id))loadThumb(h.id)});
  $("n").textContent=sel.length;$("act").classList.toggle("hide",!sel.length);
  renderDecisionBoard();renderStay();if(map)mapDraw();
}
function pick(id){sel=sel.includes(id)?sel.filter(x=>x!==id):[...sel,id];draw()}

function revHtml(h){
  const r=rv(h),g=k=>r.filter(x=>x[0]===k),q=encodeURIComponent(h.name+" "+cityOf(h));
  const R=(arr,c)=>arr.map(x=>`<div class="rv ${c}">${esc(x[1])}<small>${esc(x[2]||"")}</small></div>`).join("");
  const sec=(t,arr,c)=>arr.length?`<details class="dt" style="margin-top:8px"><summary>${t} (${arr.length})</summary><div style="margin-top:6px">${R(arr,c)}</div></details>`:"";
  const rt=h.rt&&h.rt.length?`<div class="kv"><span>⭐ เว็บจอง (เต็ม 10)</span><b>${h.rt.map(x=>`${esc(x[0])} ${x[1]}`).join(" · ")}</b></div><div class="note">จำนวนรีวิว ${h.rt.map(x=>Number(x[2]).toLocaleString("th-TH")).join(" / ")} · แต่ละเว็บใช้เกณฑ์ไม่เหมือนกัน</div>`:"";
  const p=firstRv(h,"+"),n=firstRv(h,"-");
  const top=p||n?`<div class="pq" style="margin-top:6px">${p?`<span class="g">👍 ${esc(p)}</span>`:""}${n?`<span class="b">👎 ${esc(n)}</span>`:""}</div>`:"";
  return rt+top+sec("👍 แง่บวกทั้งหมด",g("+"),"p")+sec("👎 แง่ลบทั้งหมด",g("-"),"n")+sec("⚖️ ข้อสังเกตอื่น ๆ",g("~"),"m")+(r.length?"":`<div class="note">ยังไม่มีคอมเมนต์ห้อง</div>`)+
   `<div class="note">${h.custom?"คอมเมนต์ที่คุณเพิ่มเอง":"สรุปเป็นภาษาไทยจากรีวิวจริงบนเว็บจองที่พัก ไม่ใช่ข้อความต้นฉบับ"}</div>
    <div class="g2"><a class="btn o" href="https://www.google.com/maps/search/?api=1&query=${q}" target="_blank" rel="noopener">🔎 รีวิว Google</a><a class="btn o" href="https://www.booking.com/searchresults.html?ss=${q}" target="_blank" rel="noopener">🛎 ดูใน Booking</a></div>`;
}
function detail(id){
  const h=find(id);if(!h)return;
  const on=sel.includes(id);
  const cats=h.loc!=null?`<div class="kv"><span>ทำเล · สะอาด · บริการ · คุ้มค่า</span><b>${[h.loc,h.cl,h.sv,h.vl].map(v=>v??"–").join(" · ")}</b></div><div class="note">คะแนนรายหมวดมาจากไฟล์เดิม ยังไม่ได้ตรวจกับแหล่งรีวิว</div>`:"";
  const map=h.map||"https://maps.google.com/?q="+encodeURIComponent(h.name+" "+cityOf(h));
  openSheet(h.name,`
    <div class="tag" style="margin-bottom:6px">${esc(h.tag||"")} · ${esc(CITY_TH[cityOf(h)]||cityOf(h))} · ${esc(h.area||"")}</div>
    ${h.booked?`<div class="bk-box">✅ จองแล้ว${h.ci?` · เช็กอิน ${esc(h.ci)}`:""}${h.cancelBy?`<br>ยกเลิกฟรีได้ถึง ${esc(h.cancelBy)}`:""}${h.payOn?`<br>ตัดเงินอัตโนมัติ ${esc(h.payOn)}`:""}</div>`:""}
    <div class="detail-status"><b>สถานะการตัดสินใจ</b>${statusActions(h)}</div>
    <div class="pl"><span>📍 ${esc(h.area||"–")}</span><span>📐 ${h.size?h.size+" ตร.ม.":"–"}</span><span>⭐️ ${h.score!=null?h.score+"/10":"–"}</span><button class="fv" style="width:auto;padding:0 12px" onclick="fav(${id});detail(${id})">${favs.has(id)?"★ ชอบแล้ว":"☆ ชอบ"}</button></div>
    <div class="bk"><div><small class="note" style="margin:0">ราคารวม ${nightsOf(h)} คืน</small><div><b style="font-size:20px">${price(h)}</b></div><div class="note" style="margin:0">≈ ${night(h)} /คืน</div>${h.custom?"":h.booked?`<div class="note" style="margin:0">ราคาที่จองไว้แล้ว</div>`:`<div class="note" style="margin:0">ราคา ณ ${esc(OSAKA.priceDate||"")} · เช็กกับเว็บจองก่อนจอง</div>`}</div><a class="btn" href="${esc(h.map||"https://www.google.com/search?q="+encodeURIComponent(h.name+" "+cityOf(h)+" booking"))}" target="_blank" rel="noopener">ดูที่เว็บจอง</a></div>
    ${cats}${h.cm?`<div class="note">โน้ต: ${esc(h.cm)}</div>`:""}
    <div class="rvh">📷 รูปภาพ</div><div id="ph-box" data-id="${id}" class="phg note">กำลังโหลดรูป...</div>
    ${hgBox(h)}${revHtml(h)}
    <button class="btn ${on?"o":""}" style="margin-top:10px" onclick="pick(${id});closeSheet()">${on?"✓ เลือกแล้ว (แตะเพื่อเอาออก)":"+ เลือกเปรียบเทียบ"}</button>
    <a class="btn o" href="${esc(map)}" target="_blank" rel="noopener">📍 ดูบน Google Maps</a>
    <button class="btn o" style="margin-top:8px" onclick="${hasLL(h)?`showOnMap(${id})`:`placeFor(${id})`}">🗺️ ${hasLL(h)?"ดูบนแผนที่ทริป":"ปักหมุดบนแผนที่ทริป"}</button>
    <div class="g2" style="margin-top:8px"><button class="btn o" onclick="openForm(${id})">✏️ แก้ไข</button><button class="btn o" onclick="delHotel(${id},this)">🗑 ลบ</button></div>`);
  loadPhotos(id);
}

// ---------- เพิ่ม / แก้ไข / ลบที่พัก ----------
function openForm(id){
  const h=id?find(id):null;
  const areas=[...new Set(all().map(x=>x.area).filter(Boolean))];
  openSheet(h?"✏️ แก้ไขที่พัก":"➕ เพิ่มที่พัก",`<div class="fm">
    <label>ชื่อที่พัก *<input id="f-name" maxlength="120"></label>
    <label>เมือง<select id="f-city">${[...new Set(["Osaka","Kanazawa",...all().map(cityOf)])].map(c=>`<option value="${esc(c)}">${esc(CITY_TH[c]||c)}</option>`).join("")}</select></label>
    <label>ย่าน (เลือกหรือพิมพ์ใหม่)<input id="f-area" list="f-areas" maxlength="40" placeholder="เช่น Namba"><datalist id="f-areas">${areas.map(a=>`<option value="${esc(a)}">`).join("")}</datalist></label>
    <div class="g2"><label>ขนาดห้อง (ตร.ม.)<input id="f-size" type="number" inputmode="decimal" min="0"></label><label>ราคารวมทั้งที่พัก (บาท)<input id="f-price" type="number" inputmode="decimal" min="0"></label></div>
    <div class="g2"><label>คะแนนรวม (0-10)<input id="f-score" type="number" inputmode="decimal" step="0.1" min="0" max="10"></label><label>จุดเด่นสั้น ๆ<input id="f-tag" maxlength="60"></label></div>
    <label>ลิงก์ Google Maps หรือเว็บจอง (ไม่บังคับ)<input id="f-map" type="url" inputmode="url" placeholder="https://..."></label>
    <label>โน้ต<input id="f-cm" maxlength="200"></label>
    <label>คอมเมนต์ห้อง บรรทัดละ 1 ข้อ ขึ้นต้นด้วย + (ชม) - (ติ) หรือ ~ (กลาง ๆ)<textarea id="f-rv" rows="5" placeholder="+ ห้องสะอาด&#10;- ห้องเล็ก"></textarea></label>
    <label>แหล่งที่มาของคอมเมนต์<input id="f-src" maxlength="40" placeholder="เช่น Agoda"></label>
    <button class="btn" onclick="saveForm(${id||0})">💾 บันทึก</button></div>`);
  if(!h&&cityF!=="ALL")$("f-city").value=cityF;
  if(h){const set=(k,v)=>{$("f-"+k).value=v??""};
    set("name",h.name);set("city",cityOf(h));set("area",h.area);set("size",h.size);set("price",h.price);set("score",h.score);set("tag",h.tag);set("map",h.map);set("cm",h.cm);
    set("rv",rv(h).map(r=>r[0]+" "+r[1]).join("\n"));set("src",(rv(h)[0]||[])[2]);}
}
function saveForm(id){
  const name=$("f-name").value.trim();
  if(!name){toast("กรุณาใส่ชื่อที่พัก");$("f-name").focus();return}
  const src=$("f-src").value.trim()||"ของฉัน";
  const reviews=$("f-rv").value.split("\n").map(l=>l.trim()).filter(Boolean).map(l=>{const s="+-~".includes(l[0])?l[0]:"~";return [s,(s===l[0]?l.slice(1):l).trim(),src]}).filter(r=>r[1]);
  let map=$("f-map").value.trim();if(!/^https?:\/\//i.test(map))map="";
  let score=num($("f-score").value);if(score!=null)score=Math.min(10,Math.max(0,score));
  const o={name,city:$("f-city").value||"Osaka",area:$("f-area").value.trim()||"อื่น ๆ",size:num($("f-size").value),price:num($("f-price").value),score,tag:$("f-tag").value.trim()||"ที่พักที่เพิ่มเอง",cm:$("f-cm").value.trim(),map,reviews};
  const old=id?find(id):null,ll=parseLL(map);
  if(ll){o.lat=ll[0];o.lng=ll[1]}
  putHotel(id||Date.now(),{...(old||{}),...o});
  closeSheet();
}
async function putHotel(id,o){
  const {id:_i,custom:_c,deleted:_d,...body}=o;
  const prev=remote[id];
  remote[id]=norm(id,body);cacheSave();chips();draw();
  try{await db("PUT","/"+id,body);toast("บันทึกแล้ว ✓");online=true}
  catch(e){if(prev)remote[id]=prev;else delete remote[id];cacheSave();chips();draw();toast("บันทึกไม่สำเร็จ ตรวจอินเทอร์เน็ตหรือกฎฐานข้อมูล")}
}
function delHotel(id,btn){
  if(!btn.dataset.s){btn.dataset.s=1;btn.textContent="แตะอีกครั้งเพื่อยืนยันลบ";return}
  removeHotel(id);closeSheet();
}
async function removeHotel(id){
  const prev=remote[id],isBase=BASE_IDS.has(id);
  if(isBase)remote[id]={id,deleted:true};else delete remote[id];
  sel=sel.filter(x=>x!==id);cacheSave();chips();draw();
  try{await db(isBase?"PUT":"DELETE","/"+id,isBase?{deleted:true}:undefined);toast("ลบแล้ว ✓");online=true;
    if(photoSet.has(id)){photoSet.delete(id);delete phCache[id];dbx("DELETE","/photos/"+id).catch(()=>{})}}
  catch(e){if(prev)remote[id]=prev;else delete remote[id];cacheSave();chips();draw();toast("ลบไม่สำเร็จ ตรวจอินเทอร์เน็ตหรือกฎฐานข้อมูล")}
}
async function restoreBase(){
  const gone=OSAKA.hotels.filter(h=>remote[h.id]&&remote[h.id].deleted);
  if(!gone.length){toast("ไม่มีโรงแรมเดิมที่ถูกลบ");return}
  try{await Promise.all(gone.map(h=>db("DELETE","/"+h.id)));await sync();closeSheet();toast(`กู้คืน ${gone.length} แห่งแล้ว`)}
  catch(e){toast("กู้คืนไม่สำเร็จ")}
}

// ---------- รูปภาพ ----------
const okImg=v=>typeof v==="string"&&v.length<600000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v);
const okKey=k=>/^[A-Za-z0-9_]+$/.test(k);
function shrink(file,max,q){
  return new Promise((res,rej)=>{
    const url=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{
      const sc=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");
      c.width=Math.max(1,Math.round(im.width*sc));c.height=Math.max(1,Math.round(im.height*sc));
      c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL("image/jpeg",q));
    };
    im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("img"))};
    im.src=url;
  });
}
async function loadPhotos(id){
  const box=$("ph-box");if(!box)return;
  try{
    const d=(await dbx("GET","/photos/"+id))||{};
    phCache[id]=d;{const k=Object.keys(d).filter(k=>okKey(k)&&okImg(d[k])).sort()[0];thumb[id]=k?d[k]:"";draw()}
    if(Object.keys(d).length)photoSet.add(id);else photoSet.delete(id);
    renderPhotos(id);
  }catch(e){
    const b=$("ph-box");if(b&&b.dataset.id==id)b.textContent="โหลดรูปไม่ได้ ตรวจกฎ Firebase ว่ามีข้อ photos หรือยัง";
  }
}
function renderPhotos(id){
  const box=$("ph-box");if(!box||box.dataset.id!=id)return;
  const d=phCache[id]||{},ks=Object.keys(d).filter(k=>okKey(k)&&okImg(d[k])).sort();
  box.className="phg";
  box.innerHTML=ks.map(k=>`<div class="phi"><img src="${d[k]}" alt="" onclick="lightbox(${id},'${k}')"><button class="phx" aria-label="ลบรูป" onclick="delPhoto(${id},'${k}',this)">✕</button></div>`).join("")+
    (ks.length<MAXPH?`<button class="btn o" onclick="addPhoto(${id})">📷 เพิ่มรูป (${ks.length}/${MAXPH})</button>`:`<div class="note" style="grid-column:1/-1">ครบ ${MAXPH} รูปแล้ว ลบรูปเก่าก่อนถึงจะเพิ่มได้</div>`);
}
function lightbox(id,k){
  const src=(phCache[id]||{})[k];if(!okImg(src))return;
  const o=document.createElement("div");
  o.style.cssText="position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.92);display:flex;align-items:center;justify-content:center;padding:12px;cursor:zoom-out";
  const im=document.createElement("img");im.src=src;im.style.cssText="max-width:100%;max-height:100%;border-radius:8px";
  o.appendChild(im);o.onclick=()=>o.remove();document.body.appendChild(o);
}
function addPhoto(id){
  const have=Object.keys(phCache[id]||{}).length;
  if(have>=MAXPH){toast(`ครบ ${MAXPH} รูปแล้ว`);return}
  const inp=document.createElement("input");inp.type="file";inp.accept="image/*";inp.multiple=true;
  inp.onchange=async()=>{
    const fs=[...inp.files].slice(0,MAXPH-have);if(!fs.length)return;
    toast("กำลังอัปโหลดรูป...");let ok=0;
    for(let i=0;i<fs.length;i++){
      try{
        let u=await shrink(fs[i],800,.72);
        if(u.length>220000)u=await shrink(fs[i],640,.6);
        if(u.length>400000)throw new Error("big");
        const k="p"+Date.now()+"_"+i;
        await dbx("PUT","/photos/"+id+"/"+k,u);
        (phCache[id]=phCache[id]||{})[k]=u;ok++;
      }catch(e){toast(e.message==="img"?"เปิดไฟล์รูปนี้ไม่ได้ (ลองรูป JPG/PNG)":"อัปโหลดไม่สำเร็จ ตรวจกฎ Firebase ข้อ photos")}
    }
    if(ok){photoSet.add(id);renderPhotos(id);draw();toast(`เพิ่ม ${ok} รูปแล้ว ✓`)}
  };
  inp.click();
}
async function delPhoto(id,k,btn){
  if(!btn.dataset.s){btn.dataset.s=1;btn.textContent="ลบ?";btn.style.width="auto";btn.style.padding="0 10px";return}
  const prev=(phCache[id]||{})[k];
  if(phCache[id])delete phCache[id][k];
  if(!Object.keys(phCache[id]||{}).length)photoSet.delete(id);
  renderPhotos(id);draw();
  try{await dbx("DELETE","/photos/"+id+"/"+k);toast("ลบรูปแล้ว ✓")}
  catch(e){(phCache[id]=phCache[id]||{})[k]=prev;photoSet.add(id);renderPhotos(id);draw();toast("ลบรูปไม่สำเร็จ")}
}

// ---------- แผนที่ ----------
let map=null,layer=null,placing=null,prevMk=null,mapFit=null,auto=null;
const hasLL=h=>Number.isFinite(h.lat)&&Number.isFinite(h.lng);
function parseLL(u){
  u=String(u||"");
  const m=u.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)||u.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)||u.match(/[?&](?:q|ll|query)=(-?\d+\.\d+)(?:,|%2C)(-?\d+\.\d+)/);
  if(!m)return null;
  const a=+m[1],b=+m[2];
  return a>=30&&a<=40&&b>=128&&b<=146?[a,b]:null; // เฉพาะพิกัดในญี่ปุ่น
}
const filt=()=>{const q=$("q").value.toLowerCase(),min=+$("size").value;return all().filter(h=>(h.name.toLowerCase().includes(q)||(h.tag||"").toLowerCase().includes(q))&&(cityF==="ALL"||cityOf(h)===cityF)&&(area==="ALL"||(area==="FAV"?favs.has(h.id):h.area===area))&&(h.size||0)>=min)};
function initMap(){
  if(map)return true;
  if(typeof L==="undefined"){$("mnote").textContent="โหลดแผนที่ไม่ได้ (ต้องต่ออินเทอร์เน็ต)";return false}
  map=L.map("map").setView([34.6687,135.5013],13);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(map);
  layer=L.layerGroup().addTo(map);
  map.on("click",e=>{if(placing)setLL(placing,e.latlng.lat,e.latlng.lng)});
  return true;
}
function mapDraw(){
  if(!map)return;
  layer.clearLayers();
  const base=filt(),pin=base.filter(hasLL),un=base.filter(h=>!hasLL(h));
  pin.forEach(h=>{
    const ic=L.divIcon({className:"",html:`<div class="pin" style="background:${colorOf(h.area)}">${h.price!=null?"฿"+(h.price/1000).toFixed(1)+"k":"•"}</div>`,iconSize:[54,26],iconAnchor:[27,13]});
    L.marker([h.lat,h.lng],{icon:ic}).addTo(layer).bindPopup(`<b>${esc(h.name)}</b><br>รวม ${nightsOf(h)} คืน ${price(h)} · ⭐️ ${h.score!=null?h.score:"–"} · ${h.size?h.size+" m²":"–"}<br><a href="#" onclick="detail(${h.id});return false">ดูรายละเอียด</a> · <a href="#" onclick="placeFor(${h.id});return false">ย้ายหมุด</a>`);
  });
  if(mapFit!==cityF&&pin.length){map.fitBounds(L.latLngBounds(pin.map(h=>[h.lat,h.lng])),{padding:[30,30],maxZoom:16});mapFit=cityF}
  $("mcount").textContent=`ปักหมุดแล้ว ${pin.length} · ยังไม่ปัก ${un.length}`;
  if(!auto){const n=all().filter(h=>!hasLL(h)).length;$("mauto").innerHTML=n?`<button class="btn g" onclick="autoPin()">🪄 ปักหมุดอัตโนมัติให้ทั้ง ${n} แห่ง</button>`:""}
  $("munpin").innerHTML=un.map(h=>`<div class="card" style="display:flex;gap:8px;align-items:center;padding:10px;margin-bottom:8px"><div style="flex:1;min-width:0"><b style="font-size:15px">${esc(h.name)}</b><div class="rc">${esc(h.area||"")}</div></div><button class="btn o" style="width:auto;min-height:40px;font-size:13px" onclick="findLL(${h.id})">🔎 ค้นหา</button><button class="btn" style="width:auto;min-height:40px;font-size:13px" onclick="placeFor(${h.id})">📍 ปัก</button></div>`).join("");
}
function placeFor(id){
  const h=find(id);if(!h)return;
  closeSheet();toMap();if(!map)return;
  placing=id;map.closePopup();map.getContainer().style.cursor="crosshair";
  $("mnote").innerHTML=`📍 แตะบนแผนที่ตำแหน่งของ <b>${esc(h.name)}</b> <button class="chip on" onclick="endPlace()">ยกเลิก</button>`;
}
function endPlace(){
  placing=null;if(prevMk){prevMk.remove();prevMk=null}
  if(map)map.getContainer().style.cursor="";
  $("mnote").textContent="แตะหมุดเพื่อดูรายละเอียด · ตัวกรองด้านบนใช้ร่วมกับแท็บเลือกโรงแรม";
}
function setLL(id,lat,lng){
  const h=find(id);endPlace();if(!h)return;
  putHotel(id,{...h,lat:+lat.toFixed(6),lng:+lng.toFixed(6)});
}
function showOnMap(id){const _o=$("hotel-others");if(_o)_o.open=true;
  const h=find(id);closeSheet();toMap();if(!map||!h||!hasLL(h))return;
  setTimeout(()=>{map.invalidateSize();map.setView([h.lat,h.lng],17)},90);
}
// ---------- ปักหมุดอัตโนมัติ (ตรวจผลก่อนยืนยัน) ----------
async function geo(name,city){
  try{
    const q=name.replace(/\(.*?\)/g,"").trim()+" "+(city||"Osaka");
    const r=await fetch("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=3&countrycodes=jp&bounded=1&viewbox="+(VB[city]||VB.Osaka)+"&q="+encodeURIComponent(q));
    const d=await r.json();
    const x=(Array.isArray(d)?d:[]).find(o=>["tourism","building"].includes(o.category));
    return x?{lat:+x.lat,lng:+x.lon,label:String(x.display_name||"").split(",").slice(0,3).join(",")}:null;
  }catch(e){return null}
}
const autoMsg=h=>{$("mauto").innerHTML=h};
async function autoPin(){
  if(auto||!initMap())return;
  const todo=all().filter(h=>!hasLL(h));if(!todo.length)return;
  auto={items:[],miss:[],stop:false};const A=auto;
  for(let i=0;i<todo.length&&!A.stop;i++){
    autoMsg(`<div class="card" style="padding:10px"><div class="note" style="margin:0 0 8px">🔎 กำลังค้นหา ${i+1}/${todo.length}: ${esc(todo[i].name)}</div><button class="btn o" style="min-height:40px" onclick="autoCancel()">ยกเลิก</button></div>`);
    const r=await geo(todo[i].name,cityOf(todo[i]));
    if(A.stop)break;
    if(r){
      const mk=L.circleMarker([r.lat,r.lng],{radius:11,color:"#f59e0b",weight:3,fillColor:"#f59e0b",fillOpacity:.35}).addTo(map);
      mk.bindPopup(`<b>${esc(todo[i].name)}</b><br>${esc(r.label)}<br><a href="#" onclick="autoDrop(${todo[i].id});return false">✕ ไม่เอาอันนี้</a>`);
      A.items.push({id:todo[i].id,lat:r.lat,lng:r.lng,mk});
    }else A.miss.push(todo[i].name);
    await new Promise(r=>setTimeout(r,1100));
  }
  if(A.stop)return;
  if(A.items.length)map.fitBounds(L.latLngBounds(A.items.map(i=>[i.lat,i.lng])),{padding:[30,30],maxZoom:16});
  autoShow();
}
function autoShow(){
  if(!auto)return;
  const n=auto.items.length,m=auto.miss.length;
  autoMsg(n?`<div class="card" style="padding:10px"><div class="note" style="margin:0 0 8px">พบตำแหน่ง ${n} แห่ง${m?` · ไม่พบ ${m} แห่ง (ปักเองหรือกด 🔎 ในรายการใต้แผนที่)`:""}<br>ตรวจวงกลมสีส้มบนแผนที่ แตะวงกลมที่ผิดเพื่อลบออก แล้วกดยืนยัน</div><div class="g2"><button class="btn g" style="min-height:44px" onclick="autoConfirm()">✓ ยืนยัน ${n} แห่ง</button><button class="btn o" style="min-height:44px" onclick="autoCancel()">ยกเลิก</button></div></div>`
    :`<div class="card" style="padding:10px"><div class="note" style="margin:0 0 8px">ค้นหาจากชื่อไม่พบเลย (ชื่อโรงแรมเล็ก ๆ มักไม่อยู่ในฐานข้อมูล OpenStreetMap) ใช้ปุ่ม 📍 ปัก หรือวางลิงก์ Google Maps ในฟอร์มแก้ไขแทน</div><button class="btn o" style="min-height:44px" onclick="autoCancel()">ปิด</button></div>`);
}
function autoDrop(id){
  if(!auto)return;
  const i=auto.items.findIndex(x=>x.id===id);
  if(i>=0){auto.items[i].mk.remove();auto.items.splice(i,1);auto.miss.push((find(id)||{}).name||"");map.closePopup();autoShow()}
}
function autoCancel(){
  if(!auto)return;
  auto.stop=true;auto.items.forEach(i=>i.mk.remove());auto=null;mapDraw();
}
async function autoConfirm(){
  if(!auto)return;
  const items=auto.items;auto=null;items.forEach(i=>i.mk.remove());
  autoMsg('<div class="note">กำลังบันทึก...</div>');
  let ok=0;
  await Promise.all(items.map(async it=>{
    const h=find(it.id);if(!h)return;
    const {id:_i,custom:_c,deleted:_d,...body}=h;
    body.lat=+it.lat.toFixed(6);body.lng=+it.lng.toFixed(6);
    try{await db("PUT","/"+it.id,body);remote[it.id]=norm(it.id,body);ok++}catch(e){}
  }));
  cacheSave();chips();draw();mapDraw();
  toast(ok===items.length?`ปักหมุด ${ok} แห่งแล้ว ✓`:`ปักได้ ${ok}/${items.length} แห่ง ตรวจกฎ Firebase`);
}
async function findLL(id){
  const h=find(id);if(!h)return;
  toast("กำลังค้นหาตำแหน่ง...");
  try{
    const r=await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=jp&bounded=1&viewbox="+(VB[cityOf(h)]||VB.Osaka)+"&q="+encodeURIComponent(h.name+" "+cityOf(h)));
    const d=await r.json();
    if(!Array.isArray(d)||!d.length){toast("ไม่พบชื่อนี้ กด 📍 ปัก แล้วแตะบนแผนที่เอง");return}
    const lat=+d[0].lat,lng=+d[0].lon;
    placeFor(id);if(!map)return;
    map.setView([lat,lng],17);
    prevMk=L.circleMarker([lat,lng],{radius:12,color:"#f59e0b",weight:3,fillOpacity:.15}).addTo(map);
    toast("เจอตำแหน่งใกล้เคียง ตรวจแล้วแตะจุดที่ถูกต้อง");
  }catch(e){toast("ค้นหาไม่ได้ กด 📍 ปัก แล้วแตะบนแผนที่เอง")}
}

// ---------- จัดการข้อมูล ----------
function manage(){
  let old=[];try{old=JSON.parse(localStorage.getItem(KEY)||"[]");if(!Array.isArray(old))old=[]}catch(e){old=[]}
  const added=all().filter(h=>h.custom).length,gone=OSAKA.hotels.filter(h=>remote[h.id]&&remote[h.id].deleted).length;
  openSheet("⚙️ จัดการข้อมูล",`<p class="note">${online===false?"⚠️ ออฟไลน์ ใช้ข้อมูลที่เก็บไว้ในเครื่อง":"🟢 เชื่อมต่อฐานข้อมูลกลางแล้ว"} · ที่พักที่ทุกคนเพิ่ม ${added} แห่ง · โรงแรมเดิมที่ถูกลบ ${gone} แห่ง<br>ทุกคนที่เปิดลิงก์นี้เห็นข้อมูลชุดเดียวกัน อัปเดตอัตโนมัติทุก 20 วินาที</p>
    <button class="btn o" onclick="sync().then(()=>toast('รีเฟรชแล้ว'))">🔄 รีเฟรชข้อมูลตอนนี้</button>
    <button class="btn" style="margin-top:8px" onclick="copyData()">📋 คัดลอกสำรองที่พักที่เพิ่ม (JSON)</button>
    ${gone?`<button class="btn o" style="margin-top:8px" onclick="restoreBase()">↩️ กู้คืนโรงแรมเดิมที่ลบ (${gone})</button>`:""}
    ${old.length?`<button class="btn g" style="margin-top:8px" onclick="migrateOld()">⬆️ อัปโหลดที่พักในเครื่องนี้ (${old.length}) ขึ้นฐานข้อมูลกลาง</button>`:""}
    <label class="note" style="display:block;margin-top:14px">วาง JSON เพื่อนำเข้า</label>
    <div class="fm"><textarea id="imp" rows="5" placeholder='[{"name":"...","area":"Namba"}]'></textarea></div>
    <button class="btn o" onclick="importData()">⬆️ นำเข้า</button>`);
}
function copyData(){
  const t=JSON.stringify(all().filter(h=>h.custom).map(({id,custom,...r})=>r),null,2);
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>toast("คัดลอกแล้ว"),()=>toast("คัดลอกไม่สำเร็จ"));else toast("เบราว์เซอร์นี้คัดลอกไม่ได้");
}
const nk=t=>String(t||"").replace(/\(.*?\)|（.*?）/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
function lev(a,b){
  const p=Array.from({length:b.length+1},(_,j)=>j);
  for(let i=1;i<=a.length;i++){let prev=p[0];p[0]=i;for(let j=1;j<=b.length;j++){const t=p[j];p[j]=Math.min(p[j]+1,p[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=t}}
  return p[b.length];
}
function matchHotel(name){ // จับคู่ชื่อ: ตรงกันก่อน แล้วค่อยยอมให้สะกดคลาดเล็กน้อย (เฉพาะกรณีไม่กำกวม)
  const k=nk(name);if(!k)return null;
  const A=all(),ex=A.find(h=>nk(h.name)===k);if(ex)return ex;
  let best=null,bd=99,tie=false;
  for(const h of A){const d=lev(k,nk(h.name));if(d<bd){bd=d;best=h;tie=false}else if(d===bd)tie=true}
  return best&&!tie&&bd<=Math.max(1,Math.floor(k.length*0.1))?best:null;
}
async function importList(a){
  const have=new Set(all().map(h=>h.name.toLowerCase()));const jobs=[];let i=0,upd=0;
  for(const r of a.slice(0,200)){
    if(r&&typeof r.name==="string"&&num(r.lat)!=null&&num(r.lng)!=null){
      const ex=matchHotel(r.name); // ชื่อตรงกับโรงแรมที่มีอยู่ → อัปเดตพิกัด ไม่สร้างซ้ำ
      if(ex){
        const {id:_i,custom:_c,deleted:_d,...b}=ex;b.lat=+num(r.lat).toFixed(6);b.lng=+num(r.lng).toFixed(6);
        jobs.push(db("PUT","/"+ex.id,b));upd++;continue;
      }
    }
    if(!r||typeof r.name!=="string"||!r.name.trim()||have.has(r.name.trim().toLowerCase()))continue;
    const rvs=Array.isArray(r.reviews)?r.reviews.filter(x=>Array.isArray(x)&&typeof x[1]==="string").slice(0,30).map(x=>["+-~".includes(x[0])?x[0]:"~",String(x[1]).slice(0,300),String(x[2]||"").slice(0,40)]):[];
    const map=typeof r.map==="string"&&/^https?:\/\//i.test(r.map)?r.map:"";
    const body={name:r.name.trim().slice(0,120),city:String(r.city||"Osaka").slice(0,40),area:String(r.area||"อื่น ๆ").slice(0,40),size:num(r.size),price:num(r.price),score:num(r.score),tag:String(r.tag||"ที่พักที่เพิ่มเอง").slice(0,60),cm:String(r.cm||"").slice(0,200),map,reviews:rvs};
    if(num(r.lat)!=null&&num(r.lng)!=null){body.lat=num(r.lat);body.lng=num(r.lng)}
    jobs.push(db("PUT","/"+(Date.now()+i++),body));have.add(body.name.toLowerCase());
  }
  await Promise.all(jobs);await sync();return {added:jobs.length-upd,upd};
}
async function importData(){
  let a;try{a=JSON.parse($("imp").value)}catch(e){toast("JSON ไม่ถูกต้อง");return}
  if(!Array.isArray(a)){toast("ต้องเป็นรายการ [ ... ]");return}
  try{const {added,upd}=await importList(a);closeSheet();toast(`เพิ่มใหม่ ${added} · อัปเดตพิกัด ${upd} แห่ง`)}catch(e){toast("นำเข้าไม่สำเร็จ")}
}
async function migrateOld(){
  try{
    const a=JSON.parse(localStorage.getItem(KEY)||"[]");
    const {added}=await importList(a);
    localStorage.removeItem(KEY);closeSheet();toast(`อัปโหลด ${added} แห่งแล้ว`);
  }catch(e){toast("อัปโหลดไม่สำเร็จ")}
}

// ---------- เปรียบเทียบ / ส่ง LINE ----------
function compare(){
  const L=all().filter(h=>sel.includes(h.id)).sort((a,b)=>(a.price??1e12)-(b.price??1e12));
  if(!L.length){toast("เลือกโรงแรมอย่างน้อย 1 แห่งก่อนเปรียบเทียบ");return}
  const rows=[
    ["ราคา / ทั้งทริป",h=>`<b class="compare-price">${price(h)}</b><small>≈ ${night(h)} /คืน</small>`],
    ["ขนาดห้อง",h=>h.size?`${h.size} m²`:"–"],
    ["คะแนนรวม",h=>h.score!=null?`⭐ ${h.score}/10`:"–"],
    ["ทำเล",h=>esc(h.area||"–")],
    ["คะแนนทำเล",h=>h.loc!=null?`${h.loc}/10`:"–"],
    ["รีวิวเว็บจอง",h=>h.rt&&h.rt.length?h.rt.map(x=>`${esc(x[0])} ${x[1]}`).join(" · "):"–"],
    ["ข้อดี / ข้อสังเกต",h=>`${esc(firstRv(h,"+")||"ยังไม่มีข้อมูล")}${firstRv(h,"-")?`<small class="compare-negative">ข้อควรพิจารณา: ${esc(firstRv(h,"-"))}</small>`:""}`]
  ];
  const head=L.map(h=>`<th><div class="compare-hotel"><b>${esc(h.name)}</b><small>${esc(h.tag||h.area||"")}</small><button class="btn o" onclick="detail(${h.id})">ดูรายละเอียด</button></div></th>`).join("");
  const body=rows.map(([label,fn])=>`<tr><th>${label}</th>${L.map(h=>`<td>${fn(h)}</td>`).join("")}</tr>`).join("");
  openSheet("📊 เปรียบเทียบโรงแรม",`<p class="note">เปรียบเทียบจากข้อมูลที่บันทึกไว้ · ราคานี้เป็นราคาอ้างอิงในระบบ ไม่ใช่ราคาสดจากเว็บจอง</p><div class="compare-scroll"><table class="compare-table"><thead><tr><th>หัวข้อ</th>${head}</tr></thead><tbody>${body}</tbody></table></div>${hgCmpBtn()}<div class="note">ราคาอ้างอิง ณ ${esc(OSAKA.priceDate||"ไม่ระบุ")} · ควรเปิดเว็บไซต์จองเพื่อตรวจสอบราคาสุดท้ายและเงื่อนไขห้องพัก</div>`);
}
function copyLine(){
  const L=sel.length?all().filter(h=>sel.includes(h.id)):all();
  let t=`🇯🇵 สรุปที่พักทริปญี่ปุ่น 2027 (${L.length} โรงแรม)\n\n`;
  L.forEach((h,i)=>{t+=`${i+1}. ${h.name} (${CITY_TH[cityOf(h)]||cityOf(h)})${h.booked?" ✅ จองแล้ว":""}\n   📐 ${h.size?h.size+" ตร.ม.":"-"} | 💵 รวม ${nightsOf(h)} คืน ${price(h)}\n   ⭐️ ${h.score!=null?h.score+"/10":"-"} | ${h.tag||""}\n\n`});
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>toast("คัดลอกข้อความสำหรับ LINE แล้ว"),()=>toast("คัดลอกไม่สำเร็จ"));else toast("เบราว์เซอร์นี้คัดลอกไม่ได้");
}

// ---------- แผนหลักของทริป (ข้อมูลอยู่ใน hotels.js → master) ----------
const MP=(OSAKA.master&&OSAKA.master.days)||[],MPE={osaka:"🏙️",kanazawa:"🏮",sg:"🏯"};
const mpFl=i=>{ // เที่ยวบินของวันถึง/วันกลับ: เวลาที่ควรถึงสนามบิน (ฟิก) → เครื่องออก → เครื่องลง
  const f=i===0?F[0]:i===MP.length-1?F[F.length-1]:null;if(!f)return"";
  return `<div class="mp-f"><b>🛫 ถึงสนามบิน ${esc(f.from)}</b><strong>${esc(f.apT||"–")}</strong><small>ออก ${esc(f.depT||"")} → ถึง ${esc(f.to)} ${esc(f.arrT||"")}</small></div>`};
const mpDate=i=>new Date(F[0].arr+i*864e5).toLocaleDateString("th-TH",{timeZone:"Asia/Tokyo",day:"numeric",month:"short"});
function renderMaster(){
  const el=$("mp");
  if(el&&MP.length)el.innerHTML=`<div class="mp-h"><b>🗺️ แผนหลักของทริป</b><small>ฟิกเวลาเฉพาะตั๋วเครื่องบิน ที่เหลือยืดหยุ่น</small></div><div class="mp-row">${MP.map((d,i)=>`<button type="button" class="mp-d mp-${esc(d.k)}${mpFl(i)?" mp-fl":""}" onclick="mpGo(${i})"><small>วัน ${i+1} · ${esc(mpDate(i))}</small><span aria-hidden="true">${MPE[d.k]||"📍"}</span><b>${esc(d.t)}</b><em>🛏 ${esc(d.s)}</em>${mpFl(i)}</button>`).join("")}</div>`;
  const hb=$("mp-hotel");
  if(hb)hb.innerHTML=`<div><b>🏙️ โอซาก้า</b> พักยาวตลอดทริป ${NIGHTS} คืน ไม่เช็กเอาต์ (ของหนักเก็บไว้ตอนไปคานาซาวะ)</div><div><b>🏮 คานาซาวะ</b> 1 คืน · ${esc(mpDate(1))} → ${esc(mpDate(2))}</div>`;
}
function mpGo(i){if(typeof TP!=="undefined"){TP.v="trip";TP.d=i;tpSave()}tab("plan")}
(function(){ // หัวหน้าแรก: ช่วงวันที่และจำนวนคืน (อ่านจากไฟลท์ใน hotels.js)
  const d=$("hx-dates"),n=$("hx-nights");if(!d||!n)return;
  const a=F[0].arrD.split(" "),b=F[F.length-1].depD.split(" "),y=new Date(F[0].arr+324e5).getUTCFullYear();
  d.textContent=a[1]===b[1]?`${a[0]}–${b[0]} ${a[1]} ${y}`:`${F[0].arrD} – ${F[F.length-1].depD} ${y}`;
  n.textContent=`${NIGHTS+1} วัน ${NIGHTS} คืน · โอซาก้า · คานาซาวะ`;
})();
setInterval(tick,1000);tick();chips();draw();renderMaster();
const hotelMapDetails=$("hotel-map-details");if(hotelMapDetails)hotelMapDetails.addEventListener("toggle",()=>{if(hotelMapDetails.open&&map)setTimeout(()=>map.invalidateSize(),120)});
sync();
setInterval(()=>{if(!document.hidden&&!document.body.classList.contains("gm-open"))sync(true)},20000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)sync(true)});

// ---------- อากาศโอซาก้า ----------
const WX="https://api.open-meteo.com/v1/forecast?latitude=34.6937&longitude=135.5023&current=temperature_2m,apparent_temperature,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=Asia%2FTokyo&forecast_days=16";
const NORMAL={hi:9,lo:2}; // ค่าเฉลี่ยหลายปีของต้นเดือนกุมภาพันธ์ที่โอซาก้า (สูงสุด ~9°C ต่ำสุด ~2°C)
const wxIcon=(c,day=1)=>c===0?(day?"☀️":"🌙"):c<=2?(day?"🌤️":"☁️"):c===3?"☁️":c<=48?"🌫️":c<=67?"🌧️":c<=77?"❄️":c<=82?"🌦️":c<=86?"🌨️":"⛈️";
const tcol=t=>{const k=Math.max(0,Math.min(1,(t+2)/30));return `hsl(${215-k*190},82%,${58-k*6}%)`}; // ฟ้า (หนาว) → ส้ม (อุ่น)
const wxText=c=>c==null?"":c===0?"ท้องฟ้าแจ่มใส":c<=2?"มีเมฆบางส่วน":c===3?"เมฆมาก":c<=48?"หมอก":c<=57?"ฝนปรอย":c<=67?"ฝนตก":c<=77?"หิมะตก":c<=82?"ฝนซู่":c<=86?"หิมะตกเป็นช่วง":"พายุฟ้าคะนอง";
const SKY={ // [กลางวัน, กลางคืน] ไล่สีบน→ล่าง
  cl:[["#2f6fd6","#7bb8f6"],["#0a1a3a","#2e4577"]],
  cd:[["#5d7391","#9fb0c4"],["#262e3a","#46515f"]],
  rn:[["#44556c","#7486a0"],["#1d2531","#38444f"]],
  sn:[["#7890ab","#b7c6d8"],["#2d394a","#4e5d72"]]};
const wxSky=(c,day)=>{
  const k=c==null||c<=2?"cl":c===3||(c>=45&&c<=48)?"cd":(c>=71&&c<=77)||c===85||c===86?"sn":"rn";
  const [a,b]=SKY[k][day?0:1];return `linear-gradient(180deg,${a},${b})`;
};
function wxCard(o){ // o: {cur,td,D,lab,tip,rain}
  const {cur,td,D,lab,tip,rain}=o,day=cur?cur.is_day!==0:true,code=cur?cur.weather_code:null;
  const mn=Math.min(...D.map(d=>d.lo))-1,mx=Math.max(...D.map(d=>d.hi))+1,sp=Math.max(1,mx-mn);
  const rows=D.map(d=>{
    const w=Math.max(10,(d.hi-d.lo)/sp*100),l=Math.min(100-w,(d.lo-mn)/sp*100);
    return `<div class="wxr${d.ic?"":" est"}"><span class="wxd">${d.lb}</span><span class="wxi">${d.ic||"·"}</span><span class="wxl">${Math.round(d.lo)}°</span><span class="wxb"><i style="left:${l}%;width:${w}%;background:linear-gradient(90deg,${tcol(d.lo)},${tcol(d.hi)})"></i></span><span class="wxh">${Math.round(d.hi)}°</span></div>`}).join("");
  return `<div class="wx" style="background:${wxSky(code,day)}">
    <div class="wxc"><div class="wxcity">โอซาก้า</div>
      <div class="wxnow">${cur?Math.round(cur.temperature_2m)+"°":"–"}</div>
      <div class="wxcond">${cur?wxIcon(cur.weather_code,day?1:0)+" "+wxText(cur.weather_code):"ดึงอุณหภูมิปัจจุบันไม่ได้ (ออฟไลน์)"}</div>
      <div class="wxhl">${td?`สูงสุด ${Math.round(td.hi)}° · ต่ำสุด ${Math.round(td.lo)}°`:""}${cur?`${td?" · ":""}รู้สึกเหมือน ${Math.round(cur.apparent_temperature)}°`:""}</div></div>
    <div class="wxp"><div class="wxph">📅 ${lab}</div>${rows}</div>
    <div class="wxt2">👕 ${tip}${rain?" · มีโอกาสฝน/หิมะ พกร่มด้วย":""}</div></div>`;
}
let WXHTML="";
function wxOpen(){ // กดช่องอุณหภูมิมุมขวาบน → เปิดรายละเอียดอากาศเป็นแผ่นล่าง
  openSheet("🌡️ อากาศโอซาก้า",WXHTML||'<p class="note">กำลังโหลดข้อมูลอากาศ…</p>');
}
async function wx(){
  const TH=["อา.","จ.","อ.","พ.","พฤ.","ศ.","ส."],J=t=>Math.floor((t+324e5)/864e5)*864e5,days=[];
  for(let t=J(F[0].arr);t<=J(F[F.length-1].dep);t+=864e5){const d=new Date(t);days.push({k:d.toISOString().slice(0,10),lb:`${TH[d.getUTCDay()]} ${d.getUTCDate()}/${d.getUTCMonth()+1}`})}
  let cur=null;const fc={};
  try{const r=await fetch(WX);if(r.ok){const j=await r.json();cur=j.current;j.daily.time.forEach((k,i)=>fc[k]={hi:j.daily.temperature_2m_max[i],lo:j.daily.temperature_2m_min[i],ic:wxIcon(j.daily.weather_code[i]),code:j.daily.weather_code[i]})}}catch(e){}
  const have=days.filter(d=>fc[d.k]).length,live=have>0; // ใช้พยากรณ์จริงเท่าที่มี วันที่ยังไม่มีใช้ค่าเฉลี่ย
  const D=days.map(d=>fc[d.k]?{...fc[d.k],lb:d.lb}:{hi:NORMAL.hi,lo:NORMAL.lo,lb:d.lb,ic:""});
  const avg=D.reduce((s,d)=>s+d.hi,0)/D.length,rain=D.some(d=>d.code>=51);
  const tip=avg<8?"หนาวมาก: ฮีทเทค + เสื้อกันหนาวหนา + ผ้าพันคอ ถุงมือ":avg<13?"หนาว: ฮีทเทค + โค้ทหรือแจ็กเก็ตหนา + ผ้าพันคอ":avg<18?"เย็น: เสื้อหนาวบางหรือแจ็กเก็ต":"อากาศไม่หนาว: เสื้อแขนยาวบางก็พอ";
  const lab=!live?"ค่าเฉลี่ยหลายปีช่วงทริป (พยากรณ์จริงจะขึ้นเมื่อวันเดินทางอยู่ในช่วง 16 วันข้างหน้า)":have<days.length?`พยากรณ์จริง ${have} จาก ${days.length} วัน · วันที่เหลือเป็นค่าเฉลี่ยหลายปี`:"พยากรณ์ช่วงทริป";
  const today=new Date(Date.now()+324e5).toISOString().slice(0,10);
  WXHTML=wxCard({cur,td:fc[today],D,lab,tip,rain});
  if(cur){HXT.osaka={t:Math.round(cur.temperature_2m),ic:wxIcon(cur.weather_code,cur.is_day!==0?1:0)};hxTemp()} // อุณหภูมิมุมขวาบนของหน้าแรก
  hxSnowT();
}
// ---------- หน้าแรก: แตะเพื่อเดินทาง โอซาก้า ⇄ ชิราคาวาโกะ (ตัวละครเดิน ฉากเปลี่ยนเป็นหิมะ) ----------
// (HXT, hxMode, hxBusy, hxSnowAt ย้ายไปประกาศก่อน tick() แล้ว)
function hxTween(to,ms){ // ตัวเลขอุณหภูมิค่อย ๆ เปลี่ยนจากเมืองก่อนหน้า
  const el=$("hx-tv");if(!el)return;cancelAnimationFrame(hxRaf);
  const from=parseInt(String(el.textContent).replace("−","-"),10);
  if(to==null||!isFinite(from)||(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches)){el.textContent=to==null?"–°":to+"°";return}
  const t0=performance.now(),f=t=>{const k=Math.min(1,(t-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;el.textContent=Math.round(from+(to-from)*e)+"°";if(k<1)hxRaf=requestAnimationFrame(f)};
  hxRaf=requestAnimationFrame(f);
}
function hxTemp(){ // ข้อมูลอากาศมาถึงแล้ว: อัปเดตป้ายของเมืองปัจจุบันทันที
  const d=HXT[hxCur],tv=$("hx-tv"),ti=$("hx-ti");if(!tv)return;
  tv.textContent=d?d.t+"°":"–°";ti.textContent=d?d.ic:"🌤️";jlDraw();
}
async function hxSnowT(){ // ดึงอุณหภูมิทั้ง 6 เมืองในคำขอเดียว (Open-Meteo) ทุก 10 นาที
  if(Date.now()-hxSnowAt<6e5&&HXT.osaka)return;hxSnowAt=Date.now();
  try{const r=await fetch("https://api.open-meteo.com/v1/forecast?latitude="+CITY6.map(c=>c[2]).join(",")+"&longitude="+CITY6.map(c=>c[3]).join(",")+"&current=temperature_2m,weather_code,is_day&timezone=Asia%2FTokyo");
    if(r.ok){const arr=await r.json();(Array.isArray(arr)?arr:[arr]).forEach((o,n)=>{const c=o&&o.current;if(c&&CITY6[n])HXT[CITY6[n][0]]={t:Math.round(c.temperature_2m),ic:wxIcon(c.weather_code,c.is_day!==0?1:0)}});hxTemp()}}catch(e){}
}
(function(){ // เกล็ดหิมะ (สี่เหลี่ยมพิกเซล) สร้างครั้งเดียว จะเคลื่อนไหวเฉพาะตอนอยู่ฉากหิมะ
  const box=$("hx-snow");if(!box)return;let s="";
  for(let i=0;i<44;i++){const z=[3,3,4,5][i%4];
    s+=`<i style="--l:${(Math.random()*100).toFixed(1)}%;--s:${z}px;--d:${(5+Math.random()*5).toFixed(1)}s;--dl:-${(Math.random()*9).toFixed(1)}s;--x:${Math.round(-30+Math.random()*60)}px"></i>`}
  box.innerHTML=s;
})();
function hxShow(i,first){ // เดินไปเมืองถัดไป: ฉากค่อย ๆ จางสลับ ตัวเลขค่อย ๆ นับไปที่อุณหภูมิใหม่
  const [k,n]=CITY6[i],hx=$("hx");if(!hx)return;hxI=i;hxCur=k;
  CITY6.forEach(c=>{const im=$(HX_IMG[c[0]]);if(!im)return;const on=c[0]===k;im.classList.toggle("on",on);im.setAttribute("aria-hidden",String(!on));if(on){im.style.animation="none";void im.offsetWidth;im.style.animation=""}});
  hx.classList.toggle("snow",k==="snow");hx.dataset.c=k;const ct=$("hx-city");if(ct){ct.textContent=k==="snow"?"SHIRAKAWA":k.toUpperCase();ct.classList.toggle("long",ct.textContent.length>7)}const co=$("hx-coord"),cc=CITY6[i];if(co&&cc)co.textContent=Math.abs(cc[2]).toFixed(4)+"\u00b0N  "+Math.abs(cc[3]).toFixed(4)+"\u00b0E";
  const d=HXT[k],ti=$("hx-ti"),tl=$("hx-tl");if(tl)tl.textContent=n+"ตอนนี้";if(ti)ti.textContent=d?d.ic:"🌤️";
  if(first)hxTemp();else{hxTween(d?d.t:null,4000);jlDraw()}
}
function hxDesk(){return window.matchMedia&&matchMedia("(min-width:768px)").matches} // จอคอมไม่แสดงกราฟฟิก จึงไม่ต้องเดินเมือง
function hxNext(){if(!hxPaused&&!document.hidden&&!hxDesk()&&!document.body.classList.contains("gm-open"))hxShow((hxI+1)%CITY6.length);hxTimer=setTimeout(hxNext,HX_DWELL)}
function hxGo(){ // ปุ่มหยุด/เดินต่อ
  hxPaused=!hxPaused;const c=$("hx-couple"),b=$("hx-go");
  if(c)c.classList.toggle("walk",!hxPaused);if(b){b.textContent=hxPaused?"▶":"⏸";b.setAttribute("aria-label",hxPaused?"เดินต่อ":"หยุดเดิน");b.title=hxPaused?"เดินต่อ":"หยุดเดิน"}
  const s=document.querySelector(".hx-sky.on");if(s)s.style.animationPlayState=hxPaused?"paused":"running";
}
function hxStart(){const c=$("hx-couple");if(c)c.classList.add("walk");hxShow(0,true);hxSnowT();hxTimer=setTimeout(hxNext,HX_DWELL)}
wx();setInterval(wx,18e5);hxStart();
