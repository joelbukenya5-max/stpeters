const $=i=>document.getElementById(i);const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const F={atype:"Application type",mode:"Day/Boarding",combo:"Combination",surname:"Surname",other:"Other names",prev:"Previous school",gender:"Gender",dob:"Date of birth",rel:"Religion",cit:"Citizenship",pleY:"PLE year",pleI:"PLE index",pleS:"PLE school",pleE:"PLE English",pleM:"PLE Maths",pleSS:"PLE SST",pleSc:"PLE Science",pleA:"PLE aggregate",uceY:"UCE year",uceI:"UCE index",uceS:"UCE school",uceR:"UCE results",pn:"Parent name",po:"Parent occupation",pa:"Address",pt:"Telephone",pr:"Residence",pe:"Email",lc1:"Village LC1",lc2:"Parish LC2",dist:"District",kin:"Next of kin",med:"Health info",food:"Food restrictions"};
const keys=Object.keys(F);
function formHTML(r){const row=(k)=>`<tr><th>${esc(F[k])}</th><td>${esc(r[k])}</td></tr>`;const grp=(t,ks)=>`<h3>${t}</h3><table>${ks.map(row).join("")}</table>`;
return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Application ${esc(r.surname)}</title><style>body{font:13px Arial,sans-serif;margin:24px;color:#000}h1,h2{text-align:center;margin:4px}h3{background:#0b2f6b;color:#fff;padding:4px 8px;margin:14px 0 0}table{border-collapse:collapse;width:100%}th,td{border:1px solid #888;padding:4px 8px;text-align:left;vertical-align:top}th{width:32%;background:#eef}.sig{margin-top:30px;display:flex;gap:30px}.sig div{flex:1;border-top:1px solid #000;padding-top:4px}img{display:block;margin:auto;height:80px;border-radius:16px}@media print{.np{display:none}}</style></head><body onload="setTimeout(()=>print(),400)"><img src="${LOGO}"><h1>ST. PETER’S SECONDARY SCHOOL NANSANA</h1><h2>STUDENT APPLICATION FORM (Forms E, F, I &amp; Declaration)</h2><p style="text-align:center">Submitted: ${esc(r.submittedAt||"")}</p>
${grp("Type of application",["atype","mode","combo"])}${grp("Student data",["surname","other","prev","gender","dob","rel","cit"])}${grp("P.L.E.",["pleY","pleI","pleS","pleE","pleM","pleSS","pleSc","pleA"])}${grp("U.C.E.",["uceY","uceI","uceS","uceR"])}${grp("Parent / guardian",["pn","po","pa","pt","pr","pe","lc1","lc2","dist","kin"])}${grp("Medical",["med","food"])}
<h3>Declaration</h3><p>I have read, understood and accept to abide by the rules and regulations of St. Peter’s Secondary School Nansana. I promise to cooperate with the school administration in all matters of my child’s academic and general behaviour.</p>
<div class="sig"><div>Student signature</div><div>Parent/Guardian name &amp; signature</div><div>Date</div></div><div class="sig"><div>Head teacher’s name &amp; signature</div><div>Date / school stamp</div></div></body></html>`}

const KEY="stpeters_applications";let last=null;
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){return[]}};
const store=a=>localStorage.setItem(KEY,JSON.stringify(a));
function saveFile(name,data,type){const u=URL.createObjectURL(new Blob([data],{type:type||"text/html"}));const a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
function showForm(r){const w=window.open("","_blank");if(w){w.document.write(formHTML(r));w.document.close()}else saveFile("Application-"+r.surname+".html",formHTML(r))}
if(document.body.dataset.page==="apply"){
$("sub").onclick=async()=>{const r={};keys.forEach(k=>r[k]=$(k).value.trim().toUpperCase());r.pe=$("pe").value.trim();const st=$("st");
if(!r.surname||!r.other||!r.pn||!r.pt){st.innerHTML='<div class="msg">Please fill in surname, other names, parent name and telephone.</div>';return}
if(!$("agree").checked){st.innerHTML='<div class="msg">Please accept the declaration.</div>';return}
r.submittedAt=new Date().toISOString().replace("T"," ").slice(0,16);r.id=Date.now()+"-"+Math.random().toString(36).slice(2,6);
let sent=false;$("sub").disabled=true;st.innerHTML='<div class="msg">Sending…</div>';
if(typeof SHEET_URL==="string"&&SHEET_URL){try{await fetch(SHEET_URL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({key:FORM_KEY,row:r})});sent=true}catch(e){}}
r.sent=sent;try{const a=load();a.push(r);store(a)}catch(e){}
if(!sent)$("done").querySelector("p").innerHTML="<b>Could not send online.</b> Please download your form, print it, sign it and bring it to school.";
last=r;$("f").style.display="none";$("done").style.display="block"};
$("dl").onclick=()=>showForm(last)}
if(document.body.dataset.page==="staff"){
const box=$("sx"),rev={};Object.keys(F).forEach(k=>rev[F[k].toLowerCase()]=k);rev.submitted="submittedAt";let rows=load().slice().reverse(),src="this browser";
function parseCSV(s){const o=[];let r=[],f="",q=false;s=s.replace(/^\ufeff/,"");for(let i=0;i<s.length;i++){const c=s[i];if(q){if(c=='"'){if(s[i+1]=='"'){f+='"';i++}else q=false}else f+=c}else if(c=='"')q=true;else if(c==","){r.push(f);f=""}else if(c=="\n"||c=="\r"){if(c=="\r"&&s[i+1]=="\n")i++;r.push(f);f="";if(r.some(x=>x!==""))o.push(r);r=[]}else f+=c}r.push(f);if(r.some(x=>x!==""))o.push(r);return o}
function show(){box.innerHTML='<div class="card"><b>'+rows.length+' applications</b> (from '+esc(src)+')<br><br>'+(typeof STAFF_SHEET_LINK==="string"&&STAFF_SHEET_LINK?'<a class="btn" target="_blank" rel="noopener" href="'+esc(STAFF_SHEET_LINK)+'">Open Google Sheet</a> ':'')+'<button class="btn g" id="lg">Lock</button><p class="msg">To print forms: in the Google Sheet use <b>File → Download → Comma-separated values (.csv)</b>, then choose that file here.</p><input type="file" id="fi" accept=".csv"></div><div class="card tw"><table id="tb"></table></div>';
$("lg").onclick=()=>{sessionStorage.removeItem("ok");gate()};
$("fi").onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{const p=parseCSV(t);if(p.length<2)return;const h=p[0].map(x=>rev[x.trim().toLowerCase()]);rows=p.slice(1).map(c=>{const r={};h.forEach((k,j)=>{if(k)r[k]=c[j]||""});return r}).reverse();src=f.name;show()})};
$("tb").innerHTML="<tr><th>#</th><th>Date</th><th>Name</th><th>Type</th><th>Mode</th><th>Parent tel</th><th></th></tr>"+rows.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.submittedAt)}</td><td>${esc((r.surname||"")+" "+(r.other||""))}</td><td>${esc(r.atype)}</td><td>${esc(r.mode)}</td><td>${esc(r.pt)}</td><td><button class="btn g" data-i="${i}">Print form</button></td></tr>`).join("");
$("tb").querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>showForm(rows[+b.dataset.i]))}
function gate(){if(sessionStorage.getItem("ok")==="1")return show();
box.innerHTML='<div class="card pin"><label>Staff PIN</label><input id="pin" type="password"><br><br><button class="btn" id="go">Open</button><div id="pm"></div></div>';
$("go").onclick=()=>{if($("pin").value===STAFF_PIN){sessionStorage.setItem("ok","1");show()}else $("pm").innerHTML='<div class="msg">Wrong PIN.</div>'}}
gate()}
