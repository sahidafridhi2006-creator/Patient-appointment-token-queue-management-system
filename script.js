const DEPTS={General:{p:"G",docs:["Dr. Anita Sharma","Dr. Rohan Mehta","Dr. Kavita Desai","Dr. Manoj Verma"]},Cardiology:{p:"C",docs:["Dr. Vikram Rao","Dr. Sunil Bansal","Dr. Ritu Malhotra"]},Pediatrics:{p:"P",docs:["Dr. Neha Kapoor","Dr. Sameer Khan","Dr. Pooja Iyer","Dr. Anil Gupta"]},Orthopedics:{p:"O",docs:["Dr. Arjun Singh","Dr. Farhan Siddiqui","Dr. Deepa Menon"]},Dermatology:{p:"D",docs:["Dr. Priya Nair","Dr. Aditi Chopra","Dr. Rajiv Saxena"]}};
const AVG=8, KEY="smartcare-queue-v1";
const SLOTS=[];for(let h=9;h<17;h++){SLOTS.push(h+":00");SLOTS.push(h+":30")}
const pad=n=>String(n).padStart(2,"0"), slotLabel=s=>{const[h,m]=s.split(":");return pad(h)+":"+m};
const iso=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const TODAY=iso(new Date());
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let S, tab="book", form={dept:"General",doc:"",date:TODAY,slot:""}, ticket=null, track=null, staffDept="General", flash="";

function seed(){
 const names=["Ravi Kumar","Meera Joshi","Imran Ali","Sunita Devi","Karan Patel"];
 const st={appts:[],seq:{}};
 Object.keys(DEPTS).forEach(d=>st.seq[d]=0);
 names.forEach((n,i)=>{const d=i<3?"General":i==3?"Cardiology":"Pediatrics";addTo(st,{name:n,phone:"98100000"+pad(i+10),dept:d,doctor:DEPTS[d].docs[0],date:TODAY,slot:SLOTS[i],type:"booked"})});
 st.appts[0].status="serving";
 return st;
}
function addTo(st,a){
 a.seqNo=++st.seq[a.dept];a.token=DEPTS[a.dept].p+"-"+String(a.seqNo).padStart(3,"0");
 a.status="waiting";a.id=Date.now()+Math.random();a.created=Date.now();st.appts.push(a);return a;
}
function load(){try{const r=localStorage.getItem(KEY);if(r)return JSON.parse(r)}catch(e){}return seed()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
S=load();

const queue=d=>S.appts.filter(a=>a.dept===d&&a.date===TODAY&&(a.status==="waiting"||a.status==="serving")).sort((a,b)=>a.seqNo-b.seqNo);
const serving=d=>S.appts.find(a=>a.dept===d&&a.date===TODAY&&a.status==="serving");
function ahead(a){return queue(a.dept).filter(x=>x.status==="waiting"&&x.seqNo<a.seqNo).length+(serving(a.dept)&&serving(a.dept).seqNo<a.seqNo?1:0)}
function callNext(d){const s=serving(d);if(s)s.status="done";const n=queue(d).find(x=>x.status==="waiting");if(n)n.status="serving";save();render()}

function dates(){const o=[];for(let i=0;i<7;i++){const d=new Date();d.setDate(d.getDate()+i);o.push([iso(d),i==0?"Today":d.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"})])}return o}
function taken(){return S.appts.filter(a=>a.doctor===form.doc&&a.date===form.date&&a.slot&&a.status!=="skipped").map(a=>a.slot)}

const TABS=[["book","Book appointment"],["track","Track my token"],["board","Live board"],["staff","Reception"]];
function renderNav(){document.getElementById("nav").innerHTML=TABS.map(([k,l])=>`<button class="${tab===k?"on":""}" data-tab="${k}">${l}</button>`).join("")}

function vBook(){
 const docs=DEPTS[form.dept].docs; if(!docs.includes(form.doc))form.doc=docs[0];
 const t=taken(), now=new Date(), nowM=now.getHours()*60+now.getMinutes();
 const slotsHtml=SLOTS.map(s=>{const [h,m]=s.split(":").map(Number);const past=form.date===TODAY&&h*60+m<=nowM;const dis=t.includes(s)||past;
  return `<button type="button" data-slot="${s}" class="${form.slot===s?"on":""}" ${dis?"disabled":""}>${slotLabel(s)}</button>`}).join("");
 let tk="";
 if(ticket)tk=`<div class="card" style="border-color:var(--pri)"><h3>✓ Appointment confirmed</h3><div class="token">${ticket.token}</div>
  <p>${esc(ticket.name)} · ${ticket.dept} · ${esc(ticket.doctor)}<br>${ticket.date===TODAY?"Today":ticket.date} at ${slotLabel(ticket.slot)}</p>
  <div class="msg">${ticket.date===TODAY?`People ahead of you right now: <b>${ahead(ticket)}</b> · est. wait <b>${ahead(ticket)*AVG} min</b>.`:"Your token becomes active on the day of your visit. Arrive 10 minutes early."}</div>
  <button class="btn alt" data-go="track" data-tok="${ticket.token}">Track this token</button></div>`;
 return `<h2>Book an appointment</h2>${tk}
 <form id="bookForm" class="card" autocomplete="off">
  <div class="grid">
   <div><label>Full name</label><input name="name" required maxlength="60" placeholder="Patient name"></div>
   <div><label>Mobile number</label><input name="phone" required pattern="[0-9]{10}" maxlength="10" inputmode="numeric" placeholder="10-digit number"></div>
   <div><label>Department</label><select name="dept">${Object.keys(DEPTS).map(d=>`<option ${d===form.dept?"selected":""}>${d}</option>`).join("")}</select></div>
   <div><label>Doctor</label><select name="doc">${docs.map(d=>`<option ${d===form.doc?"selected":""}>${d}</option>`).join("")}</select></div>
   <div><label>Date</label><select name="date">${dates().map(([v,l])=>`<option value="${v}" ${v===form.date?"selected":""}>${l}</option>`).join("")}</select></div>
  </div>
  <label>Time slot</label><div class="slots">${slotsHtml}</div>
  <p class="mute">Greyed-out slots are booked or already passed.</p>
  <button class="btn" type="submit">Confirm &amp; get token</button>
 </form>`;
}

function statusCard(a){
 const q=a.date===TODAY&&(a.status==="waiting"||a.status==="serving"), n=ahead(a), s=serving(a.dept);
 let body;
 if(a.status==="serving")body=`<div class="msg"><b>It’s your turn.</b> Please proceed to ${esc(a.doctor)}’s room.</div>`;
 else if(a.status==="done")body=`<div class="msg">Consultation completed. Thank you for visiting.</div>`;
 else if(a.status==="skipped")body=`<div class="msg">Your token was skipped. Please contact the reception desk.</div>`;
 else if(a.date!==TODAY)body=`<div class="msg">Scheduled for ${a.date} at ${slotLabel(a.slot||"9:00")}. Your live queue position starts on that day.</div>`;
 else body=`<div class="grid"><div class="stat"><b class="big">${n}</b><span class="mute">patients ahead</span></div><div class="stat"><b class="big">~${n*AVG}m</b><span class="mute">estimated wait</span></div></div>
   <div class="bar"><i style="width:${Math.max(6,100-n*15)}%"></i></div>`;
 return `<div class="card"><div class="row" style="justify-content:space-between"><div><div class="token">${a.token}</div><div>${esc(a.name)}</div><div class="mute">${a.dept} · ${esc(a.doctor)}</div></div><span class="pill ${a.status}">${a.status}</span></div>
 <p class="mute">Now serving in ${a.dept}: <b>${s?s.token:"—"}</b></p>${body}</div>`;
}
function vTrack(){
 let res="";
 if(track!==null){const k=track.trim().toUpperCase();const list=S.appts.filter(a=>a.token===k||a.phone===track.trim());
  res=list.length?list.map(statusCard).join(""):`<div class="msg">No token found. Check your token (e.g. G-003) or the mobile number used while booking.</div>`}
 return `<h2>Track my token</h2><form id="trackForm" class="card"><label>Token number or mobile number</label>
 <div class="row"><input name="q" style="flex:1;min-width:180px" required value="${track?esc(track):""}" placeholder="e.g. G-003"><button class="btn" type="submit">Check status</button></div></form>${res}`;
}

function vBoard(){
 return `<h2>Live queue board</h2><p class="mute">Updates automatically every few seconds.</p><div class="grid">`+Object.keys(DEPTS).map(d=>{
  const s=serving(d),w=queue(d).filter(x=>x.status==="waiting");
  return `<div class="card"><h3>${d}</h3><div class="mute">Now serving</div><div class="token">${s?s.token:"—"}</div>
  <div class="mute" style="margin-top:8px">Next in line</div><div>${w.slice(0,4).map(x=>`<span class="pill waiting">${x.token}</span>`).join(" ")||"<span class='mute'>No one waiting</span>"}</div>
  <p class="mute">${w.length} waiting · ~${w.length*AVG} min to clear</p></div>`}).join("")+`</div>`;
}

function vStaff(){
 const d=staffDept,all=S.appts.filter(a=>a.dept===d&&a.date===TODAY).sort((a,b)=>a.seqNo-b.seqNo);
 const c=st=>all.filter(a=>a.status===st).length, s=serving(d);
 return `<h2>Reception console</h2>
 <div class="card"><div class="row"><label style="margin:0">Department</label><select id="sd" style="max-width:220px">${Object.keys(DEPTS).map(x=>`<option ${x===d?"selected":""}>${x}</option>`).join("")}</select></div>
 <div class="grid" style="margin-top:12px"><div class="stat"><b>${c("waiting")}</b><span class="mute">waiting</span></div><div class="stat"><b>${c("serving")}</b><span class="mute">in room</span></div><div class="stat"><b>${c("done")}</b><span class="mute">completed</span></div><div class="stat"><b>${c("skipped")}</b><span class="mute">skipped</span></div></div>
 <div class="row" style="margin-top:12px"><div style="flex:1"><div class="mute">Now serving</div><div class="big">${s?s.token+" · "+esc(s.name):"—"}</div></div>
 <button class="btn" data-next="${d}" ${queue(d).length?"":"disabled"}>Call next ▶</button></div></div>
 <div class="card"><h3>Add walk-in patient</h3><form id="walkForm" class="row"><input name="name" required placeholder="Name" style="flex:2;min-width:140px"><input name="phone" required pattern="[0-9]{10}" maxlength="10" placeholder="Mobile" style="flex:1;min-width:120px"><button class="btn alt" type="submit">Issue token</button></form>${flash?`<div class="msg">${flash}</div>`:""}</div>
 <div class="card scroll"><h3>Today’s queue — ${d}</h3><table><tr><th>Token</th><th>Patient</th><th>Doctor</th><th>Type</th><th>Status</th><th></th></tr>`+
 (all.map(a=>`<tr><td><b>${a.token}</b></td><td>${esc(a.name)}</td><td>${esc(a.doctor)}</td><td>${a.type}</td><td><span class="pill ${a.status}">${a.status}</span></td><td>${a.status==="waiting"?`<button class="btn alt sm" data-skip="${a.id}">Skip</button>`:""}</td></tr>`).join("")||`<tr><td colspan="6" class="mute">No patients today.</td></tr>`)+
 `</table><p><button class="btn alt sm" data-reset="1">Reset demo data</button></p></div>`;
}

function render(){
 renderNav();
 const v={book:vBook,track:vTrack,board:vBoard,staff:vStaff}[tab];
 document.getElementById("app").innerHTML=v();
}

document.addEventListener("click",e=>{
 const t=e.target.closest("button");if(!t)return;
 if(t.dataset.tab){tab=t.dataset.tab;render()}
 else if(t.dataset.go){tab="track";track=t.dataset.tok;render()}
 else if(t.dataset.slot){form.slot=t.dataset.slot;render()}
 else if(t.dataset.next)callNext(t.dataset.next);
 else if(t.dataset.skip){const a=S.appts.find(x=>String(x.id)===t.dataset.skip);if(a)a.status="skipped";save();render()}
 else if(t.dataset.reset){S=seed();save();ticket=null;flash="";render()}
});
document.addEventListener("change",e=>{
 const n=e.target.name,v=e.target.value;
 if(e.target.id==="sd"){staffDept=v;flash="";render();return}
 if(!e.target.closest("#bookForm"))return;
 if(n==="dept"){form.dept=v;form.doc="";form.slot=""}
 else if(n==="doc"){form.doc=v;form.slot=""}
 else if(n==="date"){form.date=v;form.slot=""}
 else return;
 render();
});
document.addEventListener("submit",e=>{
 e.preventDefault();const f=new FormData(e.target);
 if(e.target.id==="bookForm"){
  if(!form.slot){alert("Please choose a time slot.");return}
  ticket=addTo(S,{name:f.get("name").trim(),phone:f.get("phone"),dept:form.dept,doctor:form.doc,date:form.date,slot:form.slot,type:"booked"});
  form.slot="";save();render();window.scrollTo(0,0);
 }else if(e.target.id==="trackForm"){track=f.get("q");render()}
 else if(e.target.id==="walkForm"){
  const a=addTo(S,{name:f.get("name").trim(),phone:f.get("phone"),dept:staffDept,doctor:DEPTS[staffDept].docs[0],date:TODAY,slot:"",type:"walk-in"});
  flash="Token <b>"+a.token+"</b> issued to "+esc(a.name)+".";save();render();
 }
});
function tick(){document.getElementById("clock").textContent=new Date().toLocaleString("en-IN",{weekday:"short",hour:"2-digit",minute:"2-digit"})}
setInterval(()=>{tick();if(tab==="board")render()},5000);tick();render();
