// Messeze bản xem chỉ đọc (GitHub Pages): thay window.claude bằng dữ liệu chụp từ máy văn phòng (view/db.json).
// Không sửa được gì; các nút cần server (đo hạng, viết bài…) bị ẩn.
(function(){
const clone=x=>x==null?x:JSON.parse(JSON.stringify(x));
const RO=()=>Promise.reject(Object.assign(new Error("Đây là bản xem chỉ đọc — sửa trên Messeze ở máy văn phòng."),{code:"read_only"}));
let DB=null;const ready=fetch("view/db.json",{cache:"no-store"}).then(r=>r.json()).then(j=>{DB=j;window.claude.builtAt=j._builtAt||"";return j});
const coll=c=>(DB&&DB[c])||{};
const snap=c=>{const o=coll(c);return {docs:Object.keys(o).map(id=>({id,data:()=>clone(o[id])})),metadata:{fromCache:false},size:Object.keys(o).length}};
const dsnap=(c,id)=>{const d=coll(c)[id];return {id,exists:d!==undefined,data:()=>clone(d),metadata:{fromCache:false}}};
const split=p=>{const i=p.indexOf("/");return [p.slice(0,i),p.slice(i+1)]};
const db={
 collection(c){return {onSnapshot(next,err){ready.then(()=>next(snap(c)),e=>err&&err(e));return ()=>{}},add:RO,doc(id){return db.doc(c+"/"+id)}}},
 doc(path){const [c,id]=split(path);return {id,onSnapshot(next,err){ready.then(()=>next(dsnap(c,id)),e=>err&&err(e));return ()=>{}},set:RO,update:RO,delete:RO,async get(){await ready;return dsnap(c,id)}}}};
const users=async()=>{await ready;return Object.entries(coll("_users")).map(([id,u])=>({id,name:u.name}))};
const user={async id(){return "viewer"},async can(){return false},
 async profiles(ids){const L=await users(),o={};L.forEach(u=>{if(!ids||ids.includes(u.id))o[u.id]={name:u.name}});return o},
 async search(q){const L=await users();q=String(q||"").toLowerCase();return L.filter(u=>!q||u.name.toLowerCase().includes(q))}};
// các đường dẫn server của bản máy văn phòng → file đã chụp; còn lại báo chỉ đọc
const F=window.fetch.bind(window);
window.fetch=function(u,o){const s=typeof u==="string"?u:(u&&u.url)||"";
 if(s==="/_sga")return F("view/sga.json",{cache:"no-store"});
 let m=s.match(/^\/_sga\/questions\?brand=([\w-]+)/);if(m)return F("view/questions_"+m[1]+".json",{cache:"no-store"});
 if(/^\/(_|w\/)/.test(s))return Promise.resolve(new Response(JSON.stringify({ok:false,error:"Bản xem chỉ đọc"}),{status:200,headers:{"Content-Type":"application/json"}}));
 if(s.startsWith("/data/"))return F(s.slice(1),o);
 return F(u,o)};
// ẩn các nút chỉ dùng được trên máy văn phòng
const css="#rkrun,#skrun,#skstop,#sgarun,#sgastop,#kck,#kckall,#kclr,#kstop,#qadd,#qnew,#qcat,#qoff,[data-qa],[data-new],[data-plan],#pnew,#chedit,#ago,#asave,#impgo,[data-imp]{display:none!important}";
const st=document.createElement("style");st.textContent=css;(document.head||document.documentElement).appendChild(st);
window.claude={local:true,view:true,builtAt:"",use:async n=>n==="db"?db:n==="user"?user:null};
})();
