const $=s=>document.querySelector(s),page=document.body.dataset.page,[P,W]=DB.T;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const today=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),dmy=d=>d.split('-').reverse().join('-');
const sum=(a,k)=>Math.round(a.reduce((s,r)=>s+ +r[k],0)*100)/100,uniq=a=>new Set(a.map(r=>r.place.trim().toLowerCase()).filter(Boolean)).size;
function toast(m,bad){const t=$('#toast');t.textContent=m;t.className=bad?'bad show':'show';clearTimeout(t.h);t.h=setTimeout(()=>t.className='',4000)}
$('nav').innerHTML='<b><i class="fa-solid fa-meteor"></i><span>MY DAILY RECORD</span></b><button id="mini" aria-label="Collapse sidebar"><i class="fa-solid fa-bars"></i></button>'+[['dashboard','house','Overview'],['petrol','gas-pump','Petrol & KM'],['work','list-check','Daily Work'],['history','clock-rotate-left','History'],['reports','chart-pie','Reports']].map(([p,i,n],x)=>`<a href="${p}.html" class="${p===page?'on':''} ${x>2?'extra':''}"><i class="fa-solid fa-${i}"></i><span>${n}</span></a>`).join('')+'<a href="#" id="acct" class="extra"><i class="fa-solid fa-gear"></i><span>Settings</span></a><button id="more"><i class="fa-solid fa-ellipsis"></i><span>More</span></button>';
document.body.classList.toggle('mini',localStorage.mdr_mini==='1');
$('#mini').onclick=()=>localStorage.mdr_mini=document.body.classList.toggle('mini')?'1':'';
$('#more').onclick=()=>document.body.classList.toggle('more');
const F={[P]:[['entry_date','Date','date'],['petrol_amount','Petrol amount (₹)','number'],['kilometres','Kilometres','number'],['place','Place visited'],['notes','Description / notes','area']],
[W]:[['entry_date','Date','date'],['work_description','Work description','area'],['customer_name','Customer / company'],['place','Place'],['status','Status','select'],['notes','Notes','area']]};
const field=([k,l,type='text'],v='')=>{const a=`name="${k}" ${k==='notes'?'':'required'}`;return `<label>${l}${type==='area'?`<textarea ${a}>${esc(v)}</textarea>`:type==='select'?`<select ${a}>${['Completed','Pending','In Progress'].map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('')}</select>`:`<input ${a} type="${type}" value="${esc(v)}" ${type==='number'?'min="0" step="0.01"':''}>`}</label>`};
const form=(t,r={entry_date:today})=>`<form data-t="${t}" data-id="${r.id||''}" class="card">${F[t].map(f=>field(f,r[f[0]])).join('')}<button>${r.id?'Save changes':'Save entry'}</button></form>`;
const card=(t,r)=>`<article class="card"><small>${dmy(r.entry_date)}</small>${t===P?`<h3>₹${esc(r.petrol_amount)} · ${esc(r.kilometres)} km</h3><p>${esc(r.place)}</p>`:`<h3>${esc(r.work_description)}</h3><p>${esc(r.customer_name)}, ${esc(r.place)}</p><em data-s="${esc(r.status)}">${esc(r.status)}</em>`}<p>${esc(r.notes)}</p><button data-edit="${r.id}" data-t="${t}">Edit</button> <button class="del" data-del="${r.id}" data-t="${t}">Delete</button></article>`;
const cards=(t,a)=>a.length?`<div class="grid">${a.map(r=>card(t,r)).join('')}</div>`:'<p class="empty"><i class="fa-regular fa-folder-open"></i><br>No records yet.</p>';
const newest=a=>a.sort((x,y)=>(y.entry_date+y.created_at).localeCompare(x.entry_date+x.created_at));
const stats=a=>`<div class="grid">${a.map(([l,v])=>`<div class="card stat">${l}<strong>${v}</strong></div>`).join('')}</div>`;
let charts=[],limit=30;
function chart(id,labels,data,label,type='bar'){if(!window.Chart)return;Chart.defaults.color='#929bb2';const ring=type==='doughnut',x=$('#'+id).getContext('2d'),g=x.createLinearGradient(0,0,0,280),col=type==='line'?'#00d9ff':'#8855ff';g.addColorStop(0,col+'aa');g.addColorStop(1,col+'05');
charts.push(new Chart(x,{type,data:{labels,datasets:[{label,data,backgroundColor:ring?['#3ddc97','#377dff','#ffb648']:g,borderColor:ring?'#10152b':col,borderWidth:2,tension:.4,fill:true,borderRadius:6}]},options:{maintainAspectRatio:false,plugins:{title:{display:ring,text:label}},scales:ring?{}:{x:{grid:{display:false}},y:{beginAtZero:true,grid:{color:'#ffffff0d'}}}}}))}
const box=id=>`<div class="card chart"><canvas id="${id}"></canvas></div>`;
const days=(a,k)=>{const d=[...new Set(a.map(r=>r.entry_date))].sort();return[d.map(dmy),d.map(x=>sum(a.filter(r=>r.entry_date===x),k))]};
const state={date:page==='petrol'||page==='work'?today:'',month:'',year:'',q:'',sort:'new',tab:P};
state.q=new URLSearchParams(location.search).get('q')||'';
function filtered(t){const s=state,a=newest(DB.list(t)).filter(r=>(!s.date||r.entry_date===s.date)&&(!s.month||r.entry_date.slice(5,7)===s.month)&&(!s.year||r.entry_date.startsWith(s.year))&&(!s.q||[r.place,r.notes,r.work_description,r.customer_name].join(' ').toLowerCase().includes(s.q.toLowerCase())));return s.sort==='old'?a.reverse():a}
function list(){const t=page==='petrol'?P:page==='work'?W:state.tab,a=filtered(t),shown=a.slice(0,limit);let h='';
if(t===P){const d=[...new Set(a.map(r=>r.entry_date))];h=stats([['Petrol total','₹'+sum(a,'petrol_amount')],['Total km',sum(a,'kilometres')]]);if(page==='history')h+=d.slice(0,limit).map(x=>{const g=a.filter(r=>r.entry_date===x);return `<p>${dmy(x)}: ₹${sum(g,'petrol_amount')}, ${sum(g,'kilometres')} km</p>`}).join('')}
h+=page==='work'?['Pending','In Progress','Completed'].map(s=>`<h2>${s}</h2>`+cards(W,shown.filter(r=>r.status===s))).join(''):cards(t,shown);
$('#list').innerHTML=h+(a.length>limit?'<button data-more>Show more</button>':'')}
let month=today.slice(0,7);
const inMonth=(t,m=month)=>DB.list(t).filter(r=>r.entry_date.startsWith(m)).sort((a,b)=>a.entry_date.localeCompare(b.entry_date));
function render(){charts.forEach(c=>c.destroy());charts=[];let h='';
if(page==='dashboard'){const p=DB.list(P),w=DB.list(W),tp=p.filter(r=>r.entry_date===today),tw=w.filter(r=>r.entry_date===today),mp=inMonth(P),hr=new Date().getHours();
const yd=new Date(Date.parse(today)-864e5).toISOString().slice(0,10),yp=p.filter(r=>r.entry_date===yd),diff=Math.round((sum(tp,'petrol_amount')-sum(yp,'petrol_amount'))*100)/100;
const kpi=(i,l,v,n)=>`<div class="card kpi"><i class="fa-solid fa-${i}"></i>${l}<strong>${v}</strong><small>${n}</small></div>`,inr=n=>'₹'+n.toLocaleString('en-IN');
$('main').innerHTML=`<header><div><h1>Good ${hr<12?'morning':hr<17?'afternoon':'evening'}</h1><p>${new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}. Small records, clear progress.</p></div><input id="find" type="search" placeholder="Search history, press Enter" aria-label="Search history"></header><section class="hero"><h2>Your day. Your records. Your progress.</h2><p>Everything you track, organized in one place.</p><a class="btn" href="petrol.html">+ Add Petrol Entry</a> <a class="btn alt" href="work.html">+ Add Work Activity</a></section><div class="kpis">`+kpi('gas-pump',"Today's petrol",inr(sum(tp,'petrol_amount')),yp.length?`${diff<0?'Down':'Up'} ${inr(Math.abs(diff))} from yesterday`:`${tp.length} entries`)+kpi('route',"Today's distance",sum(tp,'kilometres')+' km',`${uniq([...tp,...tw])} places`)+kpi('circle-check','Work completed',tw.filter(r=>r.status==='Completed').length,`of ${tw.length} activities today`)+kpi('wallet','Monthly expense',inr(sum(mp,'petrol_amount')),`${sum(mp,'kilometres')} km this month`)+'</div><div class="charts">'+['c1','c2','c3','c4'].map(box).join('')+'</div><h2>Recent petrol</h2>'+cards(P,newest(p).slice(0,5))+'<h2>Recent work</h2>'+cards(W,newest(w).slice(0,5));
const ms=[...new Set(p.map(r=>r.entry_date.slice(0,7)))].sort().slice(-12),st=['Completed','In Progress','Pending'];
chart('c1',...days(mp,'petrol_amount'),'Daily petrol ₹','line');chart('c2',...days(mp,'kilometres'),'Daily km','line');chart('c3',ms,ms.map(m=>sum(inMonth(P,m),'petrol_amount')),'Monthly expense ₹');chart('c4',st,st.map(x=>w.filter(r=>r.status===x).length),'Work status','doughnut')}
else if(page==='reports'){const p=inMonth(P),w=inMonth(W),d=days(p,'petrol_amount'),km=days(p,'kilometres')[1];
$('main').innerHTML=`<h1>Monthly report</h1><label>Month<input type="month" id="month" value="${month}"></label><p>${['PDF','Excel','CSV','Print'].map(x=>`<button data-x="${x}">${x}</button>`).join(' ')}</p>`+stats([['Petrol','₹'+sum(p,'petrol_amount')],['Km',sum(p,'kilometres')],['Petrol entries',p.length],['Places',uniq([...p,...w])],['Work',w.length],['Completed',w.filter(r=>r.status==='Completed').length],['Pending',w.filter(r=>r.status==='Pending').length],['In progress',w.filter(r=>r.status==='In Progress').length]])+box('c1')+box('c2')+box('c3')+`<h2>Daily summary</h2><table><tr><th>Date<th>Petrol ₹<th>Km</tr>${d[0].map((x,i)=>`<tr><td>${x}<td>${d[1][i]}<td>${km[i]}`).join('')}</table>`+[P,W].map(t=>{const a=t===P?[...p].sort((a,b)=>a.place.localeCompare(b.place)):w;return `<h2>${t===P?'Place-wise records':'Work activities'}</h2><table><tr>${F[t].map(f=>`<th>${f[1]}`).join('')}</tr>${a.map(r=>`<tr>${F[t].map(f=>`<td>${esc(f[0]==='entry_date'?dmy(r[f[0]]):r[f[0]])}`).join('')}`).join('')}</table>`}).join('');
const [y,m]=month.split('-').map(Number),prev=new Date(Date.UTC(y,m-2,1)).toISOString().slice(0,7);
chart('c1',...d,'Petrol ₹ by date');chart('c2',d[0],km,'Km by date','line');chart('c3',[prev,month],[sum(inMonth(P,prev),'petrol_amount'),sum(p,'petrol_amount')],'Petrol comparison ₹')}
else{const t=page==='work'?W:P;
$('main').innerHTML=`<h1>${{petrol:'Petrol and km',work:'Work done',history:'History'}[page]}</h1>`+(page==='history'?`<p><button data-tab="${P}">Petrol</button> <button data-tab="${W}">Work</button></p><div class="grid"><label>Search<input data-f="q" value="${esc(state.q)}"></label><label>Date<input type="date" data-f="date" value="${state.date}"></label><label>Month<select data-f="month"><option value="">All</option>${[...Array(12)].map((_,i)=>{const v=String(i+1).padStart(2,'0');return `<option ${v===state.month?'selected':''}>${v}</option>`}).join('')}</select></label><label>Year<input type="number" data-f="year" value="${state.year}"></label><label>Sort<select data-f="sort"><option value="new">Newest</option><option value="old" ${state.sort==='old'?'selected':''}>Oldest</option></select></label></div>`:form(t)+`<label>Search<input data-f="q"></label><label>Show date (clear for all)<input type="date" data-f="date" value="${state.date}"></label>`)+'<div id="list"></div>';list()}}
function exportData(x){if(x==='Print')return print();const p=inMonth(P),w=inMonth(W);if(!p.length&&!w.length)return toast('No records for this month',1);
const rows=t=>(t===P?p:w).map(r=>Object.fromEntries(F[t].map(f=>[f[1],r[f[0]]]))),name='daily-record-'+month;
if(x==='CSV'){const q=v=>`"${String(v??'').replace(/^([=+\-@])/,"'$1").replace(/"/g,'""')}"`,text=[P,W].map(t=>[t,F[t].map(f=>q(f[1])),...rows(t).map(r=>Object.values(r).map(q))].join('\n')).join('\n\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/csv'}));a.download=name+'.csv';a.click()}
else if(x==='Excel'){const b=XLSX.utils.book_new();[P,W].forEach(t=>XLSX.utils.book_append_sheet(b,XLSX.utils.json_to_sheet(rows(t)),t));XLSX.writeFile(b,name+'.xlsx')}
else{const d=new jspdf.jsPDF('l');d.text(`MY DAILY RECORD ${month}: Rs.${sum(p,'petrol_amount')}, ${sum(p,'kilometres')} km, ${w.length} activities`,14,12);[P,W].forEach(t=>d.autoTable({startY:t===P?18:d.lastAutoTable.finalY+8,head:[F[t].map(f=>f[1].replace('₹','Rs.'))],body:rows(t).map(Object.values)}));d.save(name+'.pdf')}}
const dlg=$('dialog');
addEventListener('click',async e=>{const b=e.target.closest('button,#acct');if(!b)return;const d=b.dataset;
if(b.id==='acct'){e.preventDefault();dlg.innerHTML=!DB.sb?'<p>Cloud not configured. Records are saved on this device only.</p><button data-close>Close</button>':DB.uid!=='local'?`<p>Signed in. ${DB.pending()} unsynced.</p><button data-sync>Sync now</button> <button data-out>Sign out</button> <button data-close>Close</button>`:'<form id="login"><label>Email<input name="email" type="email" required></label><label>Password<input name="password" type="password" minlength="6" required></label><button value="in">Sign in</button> <button value="up">Create account</button> <button type="button" data-close>Close</button></form>';dlg.showModal()}
else if('close'in d)dlg.close();else if('sync'in d){await DB.sync();dlg.close()}else if('out'in d)DB.logout();
else if(d.del){if(confirm('Delete this record?')){DB.remove(d.t,d.del);render();toast('Deleted')}}
else if(d.edit){dlg.innerHTML=form(d.t,DB.list(d.t).find(r=>r.id===d.edit))+'<button data-close>Cancel</button>';dlg.showModal()}
else if(d.tab){state.tab=d.tab;limit=30;list()}else if('more'in d){limit+=30;list()}else if(d.x)try{exportData(d.x)}catch(err){toast('Export failed. Connect to the internet and reload.',1)}});
addEventListener('submit',async e=>{e.preventDefault();const f=e.target,b=e.submitter,v=Object.fromEntries(new FormData(f));if(b.disabled)return;b.disabled=true;
try{if(f.id==='login')await DB.login(v.email,v.password,b.value==='up');else{DB.save(f.dataset.t,v,f.dataset.id||undefined);toast('Saved');dlg.close();render()}}catch(err){toast('Not saved: '+err.message,1)}setTimeout(()=>b.disabled=false,800)});
addEventListener('keydown',e=>{if(e.target.id==='find'&&e.key==='Enter')location.href='history.html?q='+encodeURIComponent(e.target.value)});
addEventListener('input',e=>{const k=e.target.dataset.f;if(k){state[k]=e.target.value;limit=30;list()}else if(e.target.id==='month'&&e.target.value){month=e.target.value;render()}});
addEventListener('synced',()=>{if(!dlg.open&&!document.activeElement.closest('form'))render()});
addEventListener('online',()=>DB.sync());addEventListener('storage',()=>{if(!document.activeElement.closest('form'))render()});
render();DB.sync();if('serviceWorker'in navigator)navigator.serviceWorker.register('service-worker.js');

;(()=>{/* animated background */
const c=document.createElement('canvas'),x=c.getContext('2d');if(!x)return;c.id='sky';c.setAttribute('aria-hidden','true');document.body.prepend(c);
const still=matchMedia('(prefers-reduced-motion: reduce)'),rnd=Math.random;let w,h,dots,raf;
function size(){const r=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;c.width=w*r;c.height=h*r;x.setTransform(r,0,0,r,0,0);
dots=Array.from({length:w<760?90:220},()=>{const z=rnd();return{x:rnd()*w,y:rnd()*h,r:.4+z*1.4,v:3+z*14,a:.15+z*.5,c:['#00e5ff','#ffffff','#b026ff','#ffd166'][rnd()*4|0]}});draw(0)}
function draw(t){x.clearRect(0,0,w,h);const s=t/1000;
['#00e5ff','#812bff','#146bff','#ff2daa'].forEach((col,i)=>{x.beginPath();for(let p=0;p<=w+24;p+=24){const y=h*(.3+i*.17)+Math.sin(p/(170+i*40)+s*(.12+i*.03)+i*2)*h*.08+Math.sin(p/90-s*.1)*12;p?x.lineTo(p,y):x.moveTo(p,y)}
x.strokeStyle=col;[[14,.035],[5,.08],[1,.4]].forEach(([l,a])=>{x.lineWidth=l;x.globalAlpha=a;x.stroke()})});
for(const d of dots){x.globalAlpha=d.a;x.fillStyle=d.c;x.beginPath();x.arc(d.x,((d.y-s*d.v)%h+h)%h,d.r,0,7);x.fill()}x.globalAlpha=1}
const loop=t=>{draw(t);raf=requestAnimationFrame(loop)};
function run(){cancelAnimationFrame(raf);if(still.matches||document.hidden)draw(0);else raf=requestAnimationFrame(loop)}
addEventListener('resize',()=>{if(innerWidth!==w||Math.abs(innerHeight-h)>120){size();run()}});
document.addEventListener('visibilitychange',run);still.addEventListener?.('change',run);size();run()})();
