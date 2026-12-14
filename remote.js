// Messeze mở từ internet (trang GitHub messeze-view hoặc link Funnel *.ts.net) → dùng y như trên máy văn phòng.
// 1) Hỏi máy văn phòng (/_ping) → 2) chưa đăng nhập thì hiện ô mật khẩu → 3) chạy app (thẻ <script id="mzapp">) với window.claude nối tới máy văn phòng.
// Máy văn phòng tắt / không kết nối được → chạy bản chụp chỉ đọc (view.js) để vẫn xem được.
(function(){
const FUNNEL="https://desktop-h4he93g.tail934bb6.ts.net";
// mở thẳng link Funnel (*.ts.net) hoặc thử trên máy (*.localhost) → cùng máy chủ; mở từ GitHub → gọi sang Funnel
const BASE=/\.(ts\.net|localhost)$/.test(location.hostname)?"":FUNNEL;
let tok="";try{tok=localStorage.getItem("mz_tok")||""}catch(e){}
const setTok=t=>{tok=t||"";try{t?localStorage.setItem("mz_tok",t):localStorage.removeItem("mz_tok")}catch(e){}};
const NF=window.fetch.bind(window);
const isSrv=s=>/^\/(_|w\/|data\/|brands\/)/.test(s)||/^(data|brands)\//.test(s);
const abs=s=>BASE+(s[0]==="/"?s:"/"+s);
// mọi đường dẫn của server (/_…, /w/…, data/, brands/) → máy văn phòng, kèm mã đăng nhập
function rfetch(u,o){const s=typeof u==="string"?u:(u&&u.url)||"";if(!isSrv(s))return NF(u,o);o=Object.assign({},o||{});o.credentials="include";o.headers=Object.assign({},o.headers||{},tok?{"X-Messeze-Token":tok}:{});
 return NF(abs(s),o).then(r=>{if(r.status===401){setTok("");askLogin("Phiên đăng nhập đã hết, đăng nhập lại.")}return r})}
const srv=u=>abs(u)+(tok?(u.includes("?")?"&":"?")+"mzt="+tok:"");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const box=html=>{const d=document.createElement("div");d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");
 d.style.cssText="position:fixed;inset:0;z-index:9999;background:rgba(10,15,30,.72);display:grid;place-items:center;padding:16px;font:16px/1.5 'Be Vietnam Pro','Noto Sans KR',system-ui,sans-serif";d.innerHTML=html;document.body.appendChild(d);return d};
const FORM="background:#fff;color:#1a1b1e;border-radius:14px;padding:22px;max-width:420px;width:100%;display:flex;flex-direction:column;gap:12px";
const BTN="background:#2b5cff;color:#fff;border:0;border-radius:10px;min-height:44px;font:inherit;font-weight:600;cursor:pointer";
const BTN2="background:#f1f3f8;color:#1a1b1e;border:1px solid #dfe3ec;border-radius:10px;min-height:44px;font:inherit;cursor:pointer";
const INP="border:1px solid #dfe3ec;border-radius:10px;padding:10px 12px;min-height:44px;font:inherit;font-size:16px;color:#1a1b1e;background:#fff";

let loginOpen=false;
function askLogin(msg){return new Promise(res=>{if(loginOpen)return;loginOpen=true;const show=()=>{
 const d=box(`<form style="${FORM}"><b style="font-size:19px">Đăng nhập Messeze · 로그인</b>
  <span style="color:#5d6475;font-size:14px">${esc(msg||"Nhập mật khẩu team để dùng Messeze như trên máy văn phòng.")}</span>
  <label style="display:flex;flex-direction:column;gap:4px;font-size:14px;color:#5d6475">Mật khẩu · 비밀번호<input type="password" name="p" required autocomplete="current-password" style="${INP}"></label>
  <span data-err style="color:#d93025;font-size:14px"></span>
  <button style="${BTN}">Đăng nhập</button><button type="button" data-view style="${BTN2}">Chỉ xem bản chụp (không cần mật khẩu)</button></form>`);
 const f=d.querySelector("form"),err=d.querySelector("[data-err]");setTimeout(()=>f.p.focus(),50);
 d.querySelector("[data-view]").onclick=()=>{d.remove();loginOpen=false;res("view")};
 f.onsubmit=async e=>{e.preventDefault();err.textContent="";f.querySelector("button").disabled=true;
  try{const r=await NF(abs("/_login"),{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:f.p.value})}).then(r=>r.json());
   if(r.ok){setTok(r.token);d.remove();loginOpen=false;if(started)location.reload();else res("ok")}else{err.textContent=r.error||"Không đăng nhập được";f.querySelector("button").disabled=false}}
  catch(x){err.textContent="Không kết nối được máy văn phòng.";f.querySelector("button").disabled=false}}};
 if(document.body)show();else addEventListener("DOMContentLoaded",show)})}

// ── db giống local.js, gọi qua máy văn phòng ──
const J=r=>r.ok?r.json():r.text().then(t=>{throw new Error(t||r.statusText)});
const post=(u,b,o)=>rfetch(u,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b),...(o||{})}).then(J);
const clone=x=>x==null?x:JSON.parse(JSON.stringify(x));
const C=new Map(),CL=new Map(),DL=new Map(),loading=new Map();
const cache=c=>{if(!C.has(c))C.set(c,new Map());return C.get(c)};
const snap=c=>({docs:[...cache(c)].map(([id,d])=>({id,data:()=>clone(d)})),metadata:{fromCache:false},size:cache(c).size});
const dsnap=(c,id)=>{const d=cache(c).get(id);return {id,exists:d!==undefined,data:()=>clone(d),metadata:{fromCache:false}}};
function emit(c,id){(CL.get(c)||new Set()).forEach(f=>{try{f(snap(c))}catch(e){console.error(e)}});(DL.get(c+"/"+id)||new Set()).forEach(f=>{try{f(dsnap(c,id))}catch(e){console.error(e)}})}
function apply(c,id,data){if(!C.has(c))return;const m=cache(c);if(data===null)m.delete(id);else m.set(id,data);emit(c,id)}
function load(c){if(!loading.has(c))loading.set(c,rfetch("/_db/all?c="+encodeURIComponent(c)).then(J).then(L=>{const m=cache(c);m.clear();L.forEach(x=>m.set(x.id,x.data));return m}));return loading.get(c)}
let es=null;function stream(){if(es)return;es=new EventSource(srv("/_db/events"),{withCredentials:true});es.onmessage=e=>{try{const x=JSON.parse(e.data);apply(x.c,x.id,x.data)}catch(_){}};
 es.addEventListener("hello",()=>{for(const c of C.keys()){loading.delete(c);load(c).then(()=>{for(const id of cache(c).keys())emit(c,id);(CL.get(c)||new Set()).forEach(f=>f(snap(c)))})}})}
const split=p=>{const i=p.indexOf("/");return [p.slice(0,i),p.slice(i+1)]};
async function write(op,path,data){const r=await post("/_db/write",{op,path,data});apply(r.c,r.id,r.data);return r}
const db={
 collection(c){return {
  onSnapshot(next,err){stream();const s=CL.get(c)||new Set();CL.set(c,s);s.add(next);load(c).then(()=>{if(s.has(next))next(snap(c))},e=>err&&err(e));return ()=>s.delete(next)},
  async add(data){const r=await write("add",c,data);return {id:r.id}},
  doc(id){return db.doc(c+"/"+id)}}},
 doc(path){const [c,id]=split(path);return {id,
  onSnapshot(next,err){stream();const k=c+"/"+id,s=DL.get(k)||new Set();DL.set(k,s);s.add(next);load(c).then(()=>{if(s.has(next))next(dsnap(c,id))},e=>err&&err(e));return ()=>s.delete(next)},
  set(data){return write("set",path,data).then(()=>{})},
  update(data){return write("update",path,data).then(()=>{})},
  delete(){return write("delete",path).then(()=>{})},
  async get(){await load(c);return dsnap(c,id)}}}};
// ── người dùng: chọn tên một lần (giống trên máy văn phòng) ──
let me=null;try{me=localStorage.getItem("mz_local_uid")}catch(e){}
const users=()=>rfetch("/_users").then(J);
function askName(){return new Promise(res=>{const show=async()=>{let L=[];try{L=await users()}catch(e){}
 const d=box(`<form style="${FORM}"><b style="font-size:19px">Bạn là ai? · 누구신가요?</b><span style="color:#5d6475;font-size:14px">Tên này hiện ở mục người nhập / người phụ trách. Chỉ hỏi một lần trên máy này.</span>
  ${L.length?`<div style="display:flex;flex-wrap:wrap;gap:8px">${L.map(u=>`<button type="button" data-u="${esc(u.id)}" style="border:1px solid #dfe3ec;background:#f1f3f8;border-radius:999px;min-height:40px;padding:4px 14px;cursor:pointer;font:inherit">${esc(u.name)}</button>`).join("")}</div>`:""}
  <label style="display:flex;flex-direction:column;gap:4px;font-size:14px;color:#5d6475">${L.length?"Hoặc nhập tên mới":"Tên của bạn"}<input name="n" required maxlength="40" style="${INP}"></label>
  <button style="${BTN}">Vào hệ thống</button></form>`);
 const done=id=>{me=id;try{localStorage.setItem("mz_local_uid",id)}catch(e){}d.remove();res(id)};
 d.querySelectorAll("[data-u]").forEach(b=>b.onclick=()=>done(b.dataset.u));
 d.querySelector("form").onsubmit=async e=>{e.preventDefault();const n=d.querySelector("input").value.trim();if(!n)return;try{const r=await post("/_users",{name:n});done(r.id)}catch(err){alert(err.message)}}};
 if(document.body)show();else addEventListener("DOMContentLoaded",show)})}
const user={
 async id(){if(me){try{const L=await users();if(L.some(u=>u.id===me))return me}catch(e){return me}}return askName()},
 async can(){return true},
 async profiles(ids){const L=await users(),o={};L.forEach(u=>{if(!ids||ids.includes(u.id))o[u.id]={name:u.name}});return o},
 async search(q){const L=await users();q=String(q||"").toLowerCase();return L.filter(u=>!q||u.name.toLowerCase().includes(q))}};
async function sample(prompt,o){o=o||{};const r=await post("/_ai",{prompt:String(prompt)},{signal:o.signal});if(o.onText)o.onText({text:r.text});return {text:r.text,truncated:false}}

// ── khởi động ──
let started=false;
function runApp(){const s=document.getElementById("mzapp");if(!s||started)return;started=true;const n=document.createElement("script");n.textContent=s.textContent;document.body.appendChild(n)}
function viewMode(note){const s=document.createElement("script");s.src="view.js";s.onload=()=>{window.claude.offline=note||"";runApp()};s.onerror=()=>{document.body.insertAdjacentHTML("afterbegin",'<p style="padding:24px">Không kết nối được máy văn phòng.</p>')};document.head.appendChild(s)}
window.claude={local:true,remote:true,base:BASE,srv,use:async n=>n==="db"?db:n==="user"?user:n==="sample"?sample:null};
async function boot(){
 let ping=null;try{const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),8000);
  ping=await NF(abs("/_ping"),{credentials:"include",headers:tok?{"X-Messeze-Token":tok}:{},signal:ctl.signal,cache:"no-store"}).then(r=>r.json());clearTimeout(t)}catch(e){ping=null}
 if(!ping){if(BASE)return viewMode("Máy văn phòng đang tắt hoặc mất kết nối — đang xem bản chụp.");document.body.insertAdjacentHTML("afterbegin",'<p style="padding:24px">Không kết nối được máy văn phòng.</p>');return}
 if(!ping.auth&&ping.remote){const r=await askLogin(ping.hasPassword===false?"Máy văn phòng chưa đặt mật khẩu truy cập từ xa — tạm thời chỉ xem được bản chụp.":"");if(r==="view"){if(BASE)return viewMode("");return}}
 window.fetch=rfetch;runApp()}
if(document.readyState==="loading")addEventListener("DOMContentLoaded",boot);else boot();
})();
