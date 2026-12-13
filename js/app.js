import {auth,db,onAuthStateChanged,signOut,createUserWithEmailAndPassword,signInWithEmailAndPassword,sendEmailVerification,sendPasswordResetEmail,ref,runTransaction,push,set,get,child,update,onValue} from './firebase-config.js';
const ADMIN='admin@modulos.in',$=s=>document.querySelector(s),page=document.body.dataset.page;
const esc=s=>String(s??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=(m,ok=true)=>{const t=$('#toast');t.textContent=m;t.className='show'+(ok?'':' err');setTimeout(()=>t.className='',3800)};
const when=t=>new Date(t).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'});
const cls=s=>s==='resolved'?'done':s==='in-progress'?'progress':'';
const emsg=c=>({'auth/invalid-credential':'Wrong email or password.','auth/email-already-in-use':'Email already registered. Please login.','auth/weak-password':'Password must be6+ characters.','auth/too-many-requests':'Too many attempts. Try again later.','auth/invalid-email':'Please enter a valid email address.','auth/user-not-found':'No account found with this email.','auth/missing-password':'Please enter your password.','auth/network-request-failed':'Network error. Check your connection.'}[c]||'Something went wrong. Try again.');
let user=null;

$('#menuBtn')?.addEventListener('click',()=>$('#nav').classList.toggle('open'));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

// Visitor counter (once per browser session) — rules deploy ke baad chalega; fail silently
if(page!=='admin'&&!sessionStorage.getItem('mv')){sessionStorage.setItem('mv','1');runTransaction(ref(db,'stats/visitors'),v=>(v||0)+1).catch(()=>{})}
const lv=$('#liveVisitors');
if(lv)onValue(ref(db,'stats/visitors'),s=>{lv.textContent=(s.val()||0)+'+'},()=>{const box=lv.closest('div');if(box)box.style.display='none'});

// ---------- Announcement bar (offers / notices from admin) ----------
if(page!=='admin'){
  const zone=document.createElement('div');zone.className='topzone';document.body.prepend(zone);
  const bar=document.createElement('div');bar.className='annbar';bar.hidden=true;if(page!=='dashboard'&&!sessionStorage.getItem('annHide'))zone.appendChild(bar);
  let items=[],idx=0,timer=null;
  const paint=()=>{
    if(!items.length){bar.hidden=true;return}
    const a=items[idx],url=/^https?:\/\//i.test(a.link||'')?a.link:'';
    bar.innerHTML=`<span class="aico" aria-hidden="true">\u{1F4E2}</span><a class="atxt"${url?` href="${esc(url)}" target="_blank" rel="noopener"`:''}>${esc(a.text)}</a><button class="aclose" aria-label="Dismiss">&times;</button>`;
    bar.hidden=false;
    bar.querySelector('.aclose').onclick=()=>{sessionStorage.setItem('annHide','1');bar.remove();clearInterval(timer)};
  };
  onValue(ref(db,'announcements'),s=>{
    const all=Object.values(s.val()||{}).filter(a=>a&&a.active!==false).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
    items=all.filter(a=>a.type!=='banner');
    idx=0;paint();clearInterval(timer);
    if(items.length>1)timer=setInterval(()=>{idx=(idx+1)%items.length;paint()},6000);
    // ----300x250 banner ad (image/video + click-through redirect) ----
    if(!sessionStorage.getItem('adHide')&&!zone.querySelector('.adwrap')){
      const ad=all.find(a=>a.type==='banner'&&/^https?:\/\//i.test(a.media||''));
      if(ad){
        const href=/^https?:\/\//i.test(ad.link||'')?ad.link:'#';
        const raw=driveDirect(ad.media||'');
        const media=/^https?:\/\//i.test(raw)?raw:'';
        const isVid=ad.fmt?ad.fmt==='video':/\.(mp4|webm|ogg)(\?|$)/i.test(ad.media||'');
        const creative=isVid
          ?`<video src="${esc(media)}" autoplay muted loop playsinline preload="metadata" aria-label="${esc(ad.text||'Advertisement')}"></video>`
          :`<img src="${esc(media)}" alt="${esc(ad.text||'Advertisement')}" loading="lazy">`;
        const wrap=document.createElement('div');wrap.className='adwrap';
        wrap.innerHTML=`<span class="adlbl">Advertisement</span><a class="adbox" href="${esc(href)}" target="_blank" rel="noopener sponsored">${creative}</a><button class="adclose" aria-label="Close ad">&times;</button>`;
        zone.appendChild(wrap);
        wrap.querySelector('.adclose').onclick=()=>{sessionStorage.setItem('adHide','1');wrap.remove()};
      }
    }
  },()=>{});
}
// ---------- Floating announcement popup (dashboard) ----------
if(page==='dashboard'&&!sessionStorage.getItem('annPopHide')){
  onValue(ref(db,'announcements'),s=>{
    if(sessionStorage.getItem('annPopHide')||document.querySelector('.annpop'))return;
    const a=Object.values(s.val()||{}).filter(x=>x&&x.active!==false&&x.text).sort((x,y)=>(y.createdAt||0)-(x.createdAt||0))[0];
    if(!a)return;
    const url=/^https?:\/\//i.test(a.link||'')?a.link:'';
    const pop=document.createElement('div');pop.className='annpop';
    pop.innerHTML=`<button class="pclose" aria-label="Close">&times;</button><div class="pico">\u{1F389}</div><div class="ptxt"><b>Fresh from Modulos</b><p>${esc(a.text)}</p>${url?`<a href="${esc(url)}" target="_blank" rel="noopener">Learn more &rarr;</a>`:''}</div>`;
    document.body.appendChild(pop);
    setTimeout(()=>pop.classList.add('show'),600);
    pop.querySelector('.pclose').onclick=()=>{sessionStorage.setItem('annPopHide','1');pop.classList.remove('show');setTimeout(()=>pop.remove(),450)};
  },()=>{});
}
// premium header shadow on scroll
addEventListener('scroll',()=>{const h=document.querySelector('header');if(h)h.classList.toggle('scrolled',scrollY>8)},{passive:true});
// ---------- Support team grid (contact page) ----------
const agGrid=$('#agentGrid');
if(agGrid){
  const DEF=[
    {name:'Aarav Menon',role:'Support Lead \u00B7 Tickets & billing',phone:'+917736512393',photo:'images/agent-1.jpg'},
    {name:'Diya Sharma',role:'Customer Success \u00B7 Onboarding',phone:'+917736512393',photo:'images/agent-2.jpg'},
    {name:'Rohan Iyer',role:'Technical Support \u00B7 Web & Apps',phone:'+917736512393',photo:'images/agent-3.jpg'}];
  const renderAgents=rows=>{
    agGrid.innerHTML=rows.map(a=>{
      const ph=/^images\/[\w.-]+$/.test(a.photo||'')?a.photo:'';
      const av=ph?`<img src="${esc(ph)}" alt="${esc(a.name)}" loading="lazy">`:`<span>${esc((a.name||'?').trim().slice(0,1).toUpperCase())}</span>`;
      return `<div class="agent"><div class="aav">${av}<i class="online" title="Online"></i></div><h3>${esc(a.name)}</h3><p>${esc(a.role||'')}</p>${a.phone?`<a class="aph" href="tel:${esc(String(a.phone).replace(/\s+/g,''))}"><i class="fa-solid fa-phone"></i> ${esc(a.phone)}</a>`:''}</div>`;
    }).join('');
  };
  renderAgents(DEF);   // instant team even before rules v5 publish
  onValue(ref(db,'agents'),s=>{
    const rows=Object.values(s.val()||{}).filter(a=>a&&a.name);
    renderAgents(rows.length?rows:DEF);
  },()=>{});
}
const nextUrl=()=>{const n=new URLSearchParams(location.search).get('next')||'';return /^[\w-]+\.html(\?[\w=&-]*)?(#[\w-]+)?$/.test(n)?n:'dashboard.html'};

onAuthStateChanged(auth,u=>{
  user=u;const b=$('#authBtn'),adm=u&&u.email===ADMIN;
  if(b){b.textContent=u?(adm?'Admin':'Dashboard'):'Sign Up / Login';b.href=u?(adm?'admin.html':'dashboard.html'):'login.html'}
  if(page==='login')loginState(u);
  if(page==='dashboard')u?initDash(u):location.replace('login.html?next='+encodeURIComponent('dashboard.html'+location.search));
  if(page==='admin')initAdmin(u);
});
document.querySelectorAll('[data-logout]').forEach(b=>b.addEventListener('click',async()=>{try{await signOut(auth)}finally{location.href='index.html'}}));

// Login activity tracking (admin dashboard ke liye)
const trackLogin=async u=>{
  try{await update(ref(db),{[`users/${u.uid}/lastLoginAt`]:Date.now(),[`users/${u.uid}/email`]:u.email})}catch(e){console.warn('track profile',e)}
  try{await push(ref(db,'logins'),{uid:u.uid,email:u.email,at:Date.now()})}catch(e){console.warn('track login',e)}
};

// ---------- Contact form (login + verified email required) ----------
const cf=$('#contactForm');
cf?.addEventListener('submit',async e=>{
  e.preventDefault();if(cf.website&&cf.website.value)return;
  if(!user){toast('Please sign in to send a message.',false);return setTimeout(()=>location.href='login.html?next='+encodeURIComponent('index.html#contact'),1200)}
  await user.reload();
  if(!user.emailVerified){toast('Please verify your email first.',false);return setTimeout(()=>location.href='dashboard.html',1200)}
  try{const sus=await get(ref(db,'suspend/'+user.uid));if(sus.val()===true){toast('Your account is suspended. Contact support@modulos.in.',false);return}}catch(e){}
  await user.getIdToken(true);
  const btn=cf.querySelector('button');btn.disabled=true;
  try{
    await set(push(ref(db,'contacts')),{uid:user.uid,email:(cf.email&&cf.email.value.trim())||user.email,name:cf.name.value.trim().slice(0,100),phone:cf.phone?cf.phone.value.trim().slice(0,30):'',service:cf.service?cf.service.value:'general',message:cf.message.value.trim().slice(0,2000),createdAt:Date.now()});
    cf.reset();toast('Message sent! We will reply by email within24 hours.');
  }catch(err){console.error(err);toast('Could not send: '+(err.code||err.message),false)}
  btn.disabled=false;
});

// ---------- Login / Register / Email verification ----------
function loginState(u){
  const v=$('#vbox'),f=$('#fbox');if(!v||!f)return;
  if(!u){v.hidden=true;f.hidden=false;return}
  if(u.emailVerified){location.replace(u.email===ADMIN?'admin.html':nextUrl());return}
  f.hidden=true;v.hidden=false;$('#vmail').textContent=u.email;
}
const af=$('#authForm');
if(af){
  let mode='login';
  document.querySelectorAll('.tabs button[data-m]').forEach(b=>b.addEventListener('click',()=>{
    mode=b.dataset.m;document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));
    $('#nameRow').hidden=mode!=='register';$('#authSubmit').textContent=mode==='register'?'Create account':'Sign in';
  }));
  af.addEventListener('submit',async e=>{
    e.preventDefault();const btn=$('#authSubmit');btn.disabled=true;
    try{
      if(mode==='register'){
        const c=await createUserWithEmailAndPassword(auth,af.email.value.trim(),af.password.value);
        await set(ref(db,'users/'+c.user.uid),{name:af.name.value.trim().slice(0,100),email:c.user.email,createdAt:Date.now(),lastLoginAt:Date.now()});
        await trackLogin(c.user);
        await sendEmailVerification(c.user);toast('Verification link sent to your email. Check inbox & spam.');
      }else{const c=await signInWithEmailAndPassword(auth,af.email.value.trim(),af.password.value);await trackLogin(c.user)}
    }catch(err){toast(emsg(err.code),false)}
    btn.disabled=false;
  });
  $('#vcheck').onclick=async()=>{await auth.currentUser.reload();if(auth.currentUser.emailVerified){await auth.currentUser.getIdToken(true);loginState(auth.currentUser)}else toast('Not verified yet. Click the link in your email.',false)};
  $('#vresend').onclick=()=>sendEmailVerification(auth.currentUser).then(()=>toast('Verification email sent.')).catch(e=>toast(emsg(e.code),false));
}
// Forgot password → reset link on email (login.html + admin.html dono par)
$('#forgot')?.addEventListener('click',async e=>{
  e.preventDefault();
  const form=af||af2;
  const em=form&&form.email?(form.email.value||'').trim():'';
  if(!em){toast('Enter your email first, then click Forgot password.',false);form&&form.email&&form.email.focus();return}
  try{await sendPasswordResetEmail(auth,em);toast('Password reset link sent to your email. Check inbox & spam.')}
  catch(err){toast(emsg(err.code),false)}
});

// Google Drive share link → direct-download URL (so <video>/<img> can load it)
const driveDirect=u=>{if(!/drive\.google\.com|docs\.google\.com/.test(u||''))return u||'';const m=/\/file\/d\/([\w-]{10,})/.exec(u)||/[?&]id=([\w-]{10,})/.exec(u);return m?'https://drive.google.com/uc?export=download&id='+m[1]:u};
// Announcement form: show banner fields only when Type = Banner ad (top-level, auth-independent UI)
$('#antype')?.addEventListener('change',()=>{const r=$('#adRow');if(r)r.hidden=$('#antype').value!=='banner'});

// ---------- Chat helpers ----------
function listen(tid,box,viewer,typingEl){
  const un1=onValue(ref(db,'ticketMessages/'+tid),s=>{
    box.innerHTML=Object.values(s.val()||{}).sort((a,b)=>a.createdAt-b.createdAt).map(m=>`<div class="b ${m.from===viewer?'me':''}"><small>${m.from==='admin'?'Modulos Support':m.from==='agent'?'Support Assistant':'Customer'} &middot; ${esc(when(m.createdAt))}</small>${esc(m.text)}</div>`).join('')||'<p class="lead" style="align-self:center;margin:auto">No messages yet.</p>';
    box.scrollTop=box.scrollHeight;
  },()=>{box.innerHTML='<p class="lead" style="align-self:center;margin:auto">Could not load messages.</p>'});
  let un2=()=>{};
  if(typingEl){
    const role=viewRole(viewer);
    un2=onValue(ref(db,'typing/'+tid),s=>{
      const now=Date.now();const v=s.val()||{};
      const ents=Object.entries(v);
      const agT=ents.some(([uid,t])=>uid==='agent'&&typeof t==='number'&&now-t<3500);
      const typing=agT||ents.some(([uid,t])=>uid!=='agent'&&uid!==auth.currentUser?.uid&&typeof t==='number'&&now-t<3500);
      typingEl.hidden=!typing;
      if(typing)typingEl.querySelector('em').textContent=agT?'Support Assistant is typing…':(role==='admin'?'Customer is typing…':'Modulos Support is typing…');
    },()=>{typingEl.hidden=true});
  }
  return()=>{un1();un2()};
}
const viewRole=v=>v==='admin'?'admin':'user';
const sendMsg=(tid,from,uid,text)=>set(push(ref(db,'ticketMessages/'+tid)),{from,uid,text,createdAt:Date.now()});

// Typing presence: input par heartbeat (throttled), send/blur par clear
function typingController(tid,uid,role){
  if(!tid||!uid)return{bind(){},clear(){}};
  let last=0,pend=null,alive=true;
  const stamp=ref(db,`typing/${tid}/${uid}`);
  const poke=()=>{if(!alive)return;const n=Date.now();if(n-last<1200)return;last=n;set(stamp,n).catch(()=>{})};
  const clear=()=>{alive=false;clearTimeout(pend);set(stamp,null).catch(()=>{})};
  return{bind(input){
    input.addEventListener('input',()=>{if(!alive)return;poke();clearTimeout(pend);pend=setTimeout(()=>set(stamp,null).catch(()=>{}),3200)});
    input.addEventListener('blur',()=>set(stamp,null).catch(()=>{}));
  },clear};
}

// ---------- User dashboard ----------
let dInit=false;
async function initDash(u){
  if(dInit)return;dInit=true;$('#who').textContent=u.email;
  if(!u.emailVerified){
    $('#vcard').hidden=false;const vm=$('#vmail');if(vm)vm.textContent=u.email;
    $('#vcheck').onclick=async()=>{await u.reload();if(u.emailVerified){await u.getIdToken(true);location.reload()}else toast('Not verified yet. Click the link in your email.',false)};
    $('#vresend').onclick=()=>sendEmailVerification(u).then(()=>toast('Verification email sent.')).catch(e=>toast(emsg(e.code),false));
    return;
  }
  // Suspended account check — admin block kiya toh ticket UI band
  try{const sus=await get(ref(db,'suspend/'+u.uid));if(sus.val()===true){$('#suspended').hidden=false;return}}catch(e){console.warn('suspend check',e)}
  $('#app').hidden=false;
  const tf=$('#ticketForm'),sv=new URLSearchParams(location.search).get('service');if(sv)tf.service.value=sv;
  let tickets={},cur=null,unsub=null,typC=null;
  // dual source: userTickets (proper rules) + /tickets filtered by uid (deployed/old rules fallback)
  const list=()=>{const rows=Object.entries(tickets).sort((a,b)=>b[1].createdAt-a[1].createdAt);
    $('#tlist').innerHTML=rows.map(([id,t])=>`<div class="titem ${id===cur?'on':''}" data-id="${esc(id)}"><b>${esc(t.subject)}</b><small>${esc(t.service)} &middot; ${esc(when(t.createdAt))}</small><span class="pill ${cls(t.status)}">${esc(t.status)}</span></div>`).join('')||'<p class="lead">No tickets yet.</p>'};
  const head=()=>{const t=tickets[cur];if(!t)return;$('#ctitle').textContent=t.subject;$('#cmeta').textContent=t.service;
    const s=$('#cstat');s.textContent=t.status;s.className='pill '+cls(t.status);const off=t.status==='resolved';
    $('#msgText').disabled=off;$('#msgText').placeholder=off?'This ticket is resolved':'Type a message…'};
  const open=id=>{cur=id;tf.hidden=true;$('#chat').hidden=false;unsub&&unsub();unsub=listen(id,$('#msgs'),'user',typingEl());head();list();startTyping(id)};
  const typingEl=()=>document.querySelector('#chat .typing');
  const startTyping=id=>{typC&&typC.clear();typC=typingController(id,u.uid,'user');const i=$('#msgText');i&&typC.bind(i)};
  // ---------- Human-like support assistant (auto) ----------
  let agentBusy=false;
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const poke=async tid=>set(ref(db,`typing/${tid}/agent`),Date.now()).catch(()=>{});
  const pokeOff=async tid=>set(ref(db,`typing/${tid}/agent`),null).catch(()=>{});
  function agentBrain(q,tk){
    q=String(q||'').toLowerCase();
    const fb=["I've noted this and I'm looping in a senior teammate for you. \u{1F64C}",
      "Meanwhile you can reach our team directly \u2014 \u{1F4DE} +91 77365 12393 \u00B7 \u2709\uFE0F support@modulos.in",
      "Please give us about20 minutes \u2014 a new agent will join this chat shortly. \u{1F64F}"];
    if(/human|agent|person|representative|speak|talk to|call me|baat/.test(q))return fb;
    if(/price|cost|budget|rate|charge|quote|pricing/.test(q))return ["Pricing depends on scope and features \u2014 we share a custom quote within24 hours of your brief.","You can also reach us directly: \u{1F4DE} +91 77365 12393 \u00B7 \u2709\uFE0F support@modulos.in"];
    if(/status|progress|update/.test(q)){const st=tk&&tk.status?tk.status:'open';return ['Your ticket is currently "'+st+'".',st==='resolved'?'If you need anything more, just reply here and we will reopen it.':'Our team is on it \u2014 you can also nudge us at \u{1F4DE} +91 77365 12393.'];}
    if(/hour|timing|time|office|schedule|open|close/.test(q))return ["We're available9 AM \u20139 PM IST, Monday to Saturday.","Outside those hours? Drop your message here or mail support@modulos.in \u2014 we reply first thing."];
    if(/contact|number|phone|email|mail|whatsapp|reach/.test(q))return ["Here's how to reach the team directly:","\u{1F4DE} +91 77365 12393 \u00B7 \u2709\uFE0F support@modulos.in"];
    if(/service|what do you|offer|kya karte/.test(q))return ["We do web & app development, UI/UX & graphic design, video editing, social media marketing, YouTube production and gaming support.","Open the Services menu on our site for the full list!"];
    if(/thank|thanks|great|nice|awesome/.test(q))return ["Happy to help! \u{1F60A}","Anything else \u2014 just type here; a human agent from our team will jump in."];
    if(/^(hi|hello|hey|namaste|hy)\b/.test(q.trim()))return ["Hey! \u{1F44B} I'm the Modulos support assistant.","I can help with services, pricing, status and timings \u2014 or connect you to our team. What do you need?"];
    return fb;
  }
  async function agentReply(tid,greet){
    if(agentBusy)return;
    try{
      const snap=await get(ref(db,'ticketMessages/'+tid));
      const msgs=Object.values(snap.val()||{}).sort((a,b)=>a.createdAt-b.createdAt);
      const lastA=msgs.filter(m=>m.from==='admin').reduce((t,m)=>Math.max(t,m.createdAt||0),0);
      const lastU=msgs.filter(m=>m.from==='user').reduce((t,m)=>Math.max(t,m.createdAt||0),0);
      if(lastA&&lastU&&(lastU-lastA)<30*60000)return;         // fresh human convo — stay out
      if(msgs.filter(m=>m.from==='agent').length>=8)return;   // cap
      if(!greet&&(!msgs.length||msgs[msgs.length-1].from!=='user'))return;
      agentBusy=true;
      const parts=greet?["Hi! I'm your Modulos support assistant \u{1F44B}","I can help with services, pricing, status and timings \u2014 or connect you to our team. What can I help with?"]
        :agentBrain(msgs.length?msgs[msgs.length-1].text:'',tickets[tid]);
      for(let i=0;i<parts.length;i++){
        await poke(tid);await sleep(1200+Math.random()*1400);   // human-like think time
        await sendMsg(tid,'agent',u.uid,parts[i]);
        if(i<parts.length-1){await sleep(700+Math.random()*800);await poke(tid)}
      }
      await pokeOff(tid);
    }catch(e){console.warn('assistant:',e);try{await pokeOff(tid)}catch(_){}}
    agentBusy=false;
  }
  $('#newT').onclick=()=>{cur=null;unsub&&unsub();typC&&typC.clear();$('#chat').hidden=true;tf.hidden=false;list()};
  $('#tlist').onclick=e=>{const el=e.target.closest('.titem');el&&open(el.dataset.id)};
  onValue(ref(db,'userTickets/'+u.uid),s=>{if(s.exists())Object.assign(tickets,s.val()||{});list();head()},()=>{/* deployed rules me denied — fallback se aayega */});
  onValue(ref(db,'tickets'),s=>{
    const all=s.val()||{};
    for(const[id,t]of Object.entries(all))if(t.uid===u.uid)tickets[id]=t;
    list();head();
  },()=>{/* proper rules me user ko collection read nahi — userTickets se aayega */});
  tf.onsubmit=async e=>{
    e.preventDefault();const btn=tf.querySelector('button');btn.disabled=true;
    const id=push(ref(db,'tickets')).key,now=Date.now(),service=tf.service.value,subject=tf.subject.value.trim().slice(0,120),description=tf.description.value.trim().slice(0,3000);
    const tkt={uid:u.uid,email:u.email,service,subject,description,status:'open',createdAt:now};
    const uTkt={service,subject,status:'open',createdAt:now};
    try{
      await u.getIdToken(true);
      try{await update(ref(db),{['tickets/'+id]:tkt,[`userTickets/${u.uid}/${id}`]:uTkt})}
      catch(err){if(err.code==='PERMISSION_DENIED')await set(ref(db,'tickets/'+id),tkt);else throw err}
      try{await sendMsg(id,'user',u.uid,description)}catch(err){console.warn('first message failed:',err)}
      tickets[id]=tkt;tf.reset();toast('Ticket raised! You can chat with us here.');open(id);setTimeout(()=>agentReply(id,true),700);
    }catch(err){console.error('Ticket error:',err);toast('Could not raise ticket: '+(err.code||err.message),false)}
    btn.disabled=false;
  };
  $('#msgForm').onsubmit=async e=>{
    e.preventDefault();const i=$('#msgText'),text=i.value.trim();if(!text||!cur)return;i.value='';
    typC&&typC.clear();
    try{await sendMsg(cur,'user',u.uid,text);agentReply(cur,false)}catch(err){console.error(err);toast('Message not sent: '+(err.code||err.message),false);i.value=text}
  };
}

// ---------- Admin ----------
let aInit=false;
function initAdmin(u){
  const al=$('#alogin'),dn=$('#denied'),pn=$('#panel');
  al.hidden=!!u;dn.hidden=true;pn.hidden=true;
  if(!u)return;
  if(u.email!==ADMIN||!u.emailVerified){dn.hidden=false;const w=$('#deniedWho');if(w)w.textContent='Currently logged in as: '+(u.email||'');return}
  pn.hidden=false;if(aInit)return;aInit=true;
  let tickets={},cur=null,unsub=null,typC=null;
  onValue(ref(db,'stats/visitors'),s=>$('#sv').textContent=s.val()||0,()=>{});
  document.querySelectorAll('.tabs button[data-v]').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));
    ['tv','mv','uv','an','ag','sec'].forEach(id=>$('#'+id).hidden=id!==b.dataset.v)});
  const list=()=>{const rows=Object.entries(tickets).sort((a,b)=>b[1].createdAt-a[1].createdAt);
    $('#st').textContent=rows.length;$('#so').textContent=rows.filter(r=>r[1].status!=='resolved').length;
    $('#tlist').innerHTML=rows.map(([id,t])=>`<div class="titem ${id===cur?'on':''}" data-id="${esc(id)}"><b>${esc(t.subject)}</b><small>${esc(t.email)} &middot; ${esc(t.service)}</small><span class="pill ${cls(t.status)}">${esc(t.status)}</span></div>`).join('')||'<p class="lead">No tickets yet.</p>'};
  const head=()=>{const t=tickets[cur];if(!t)return;$('#ctitle').textContent=t.subject;$('#cmeta').textContent=t.email+' · '+t.service;
    const s=$('#cstat');s.textContent=t.status;s.className='pill '+cls(t.status);$('#resolveBtn').textContent=t.status==='resolved'?'Reopen':'Mark resolved'};
  const setStatus=(id,st)=>update(ref(db),{[`tickets/${id}/status`]:st,[`userTickets/${tickets[id].uid}/${id}/status`]:st})
    .catch(err=>{if(err.code==='PERMISSION_DENIED')return update(ref(db),{[`tickets/${id}/status`]:st});throw err});
  onValue(ref(db,'tickets'),s=>{tickets=s.val()||{};list();head()},()=>{});
  $('#tlist').onclick=e=>{const el=e.target.closest('.titem');if(!el)return;cur=el.dataset.id;$('#chat').hidden=false;unsub&&unsub();unsub=listen(cur,$('#msgs'),'admin',document.querySelector('#chat .typing'));head();list();
    typC&&typC.clear();typC=typingController(cur,u.uid,'admin');const i=$('#msgText');i&&typC.bind(i)};
  $('#resolveBtn').onclick=()=>setStatus(cur,tickets[cur].status==='resolved'?'open':'resolved').then(()=>toast('Status updated.')).catch(()=>toast('Update failed.',false));
  $('#msgForm').onsubmit=async e=>{
    e.preventDefault();const i=$('#msgText'),text=i.value.trim();if(!text||!cur)return;i.value='';
    typC&&typC.clear();
    try{await sendMsg(cur,'admin',u.uid,text)}
    catch(err){console.error(err);toast('Message not sent: '+(err.code||err.message),false);i.value=text;return}
    // status auto-change fail hone par message WET send ho chuka hai — alag se handle karo
    if(tickets[cur]&&tickets[cur].status==='open')setStatus(cur,'in-progress').catch(err=>{console.warn('auto-status:',err);toast('Reply sent, but status update failed.',false)});
  };
  onValue(ref(db,'contacts'),s=>{
    const rows=Object.values(s.val()||{}).sort((a,b)=>b.createdAt-a.createdAt);$('#sc').textContent=rows.length;
    $('#mrows').innerHTML=rows.map(r=>`<tr><td>${esc(when(r.createdAt))}</td><td><b>${esc(r.name)}</b><br><a href="mailto:${esc(r.email)}">${esc(r.email)}</a><br>${esc(r.phone||'')}</td><td>${esc(r.message)}</td></tr>`).join('')||'<tr><td colspan="3">No messages yet.</td></tr>';
  },()=>{});
  // ---------- Users & Logins (registered users, last login, block/unblock) ----------
  let profiles={},susp={};
  const renderUsers=()=>{
    $('#su').textContent=Object.keys(profiles).length;
    $('#urows').innerHTML=Object.entries(profiles).map(([uid,u])=>{
      const blocked=susp[uid]===true;
      return `<tr><td><b>${esc(u.name||'—')}</b><br><a href="mailto:${esc(u.email||'')}">${esc(u.email||'')}</a></td><td>${u.createdAt?esc(when(u.createdAt)):'—'}</td><td>${u.lastLoginAt?esc(when(u.lastLoginAt)):'—'}</td><td><span class="pill ${blocked?'blocked':'done'}">${blocked?'Blocked':'Active'}</span> <button class="btn sm o" data-block="${esc(uid)}">${blocked?'Unblock':'Block'}</button></td></tr>`;
    }).join('')||'<tr><td colspan="4">No users yet.</td></tr>';
  };
  onValue(ref(db,'users'),s=>{profiles=s.val()||{};renderUsers()},()=>{});
  onValue(ref(db,'suspend'),s=>{susp=s.val()||{};renderUsers()},()=>{});
  onValue(ref(db,'logins'),s=>{
    const rows=Object.values(s.val()||{}).sort((a,b)=>b.at-a.at).slice(0,50);
    $('#lrows').innerHTML=rows.map(r=>`<tr><td>${esc(when(r.at))}</td><td>${esc(r.email)}</td></tr>`).join('')||'<tr><td colspan="2">No logins yet.</td></tr>';
  },()=>{});
  $('#urows').onclick=async e=>{
    const btn=e.target.closest('[data-block]');if(!btn)return;
    const uid=btn.dataset.block,blocked=susp[uid]===true;
    btn.disabled=true;
    try{await set(ref(db,'suspend/'+uid),!blocked);toast(blocked?'User unblocked.':'User blocked. Ticket/chat ab band.',!blocked?true:true)}
    catch(err){toast('Action failed: '+(err.code||err.message),false)}
    btn.disabled=false;
  };
  // ---------- Announcements (offers / site banner) ----------
  let anns={};
  const renderAnn=()=>{
    $('#anrows').innerHTML=Object.entries(anns).sort((a,b)=>(b[1].createdAt||0)-(a[1].createdAt||0)).map(([id,a])=>
      `<tr><td>${esc(a.text)}${a.type==='banner'?` <span class="pill progress">300×250 ad</span>`:''}${a.link?`<br><small style="color:var(--mut);word-break:break-all">${esc(a.link)}</small>`:''}</td><td><span class="pill ${a.active!==false?'done':'blocked'}">${a.active!==false?'Visible':'Hidden'}</span></td><td><button class="btn sm o" data-antoggle="${esc(id)}">${a.active!==false?'Hide':'Show'}</button> <button class="btn sm o" data-andel="${esc(id)}">Delete</button></td></tr>`).join('')
      ||'<tr><td colspan="3">No announcements yet.</td></tr>'};
  onValue(ref(db,'announcements'),s=>{anns=s.val()||{};renderAnn()},()=>{});
  $('#annForm')?.addEventListener('submit',async e=>{
    e.preventDefault();const tx=$('#antx');const text=tx.value.trim();if(!text)return;
    const type=$('#antype')?$('#antype').value:'text';
    const media=$('#admedia')?$('#admedia').value.trim():'';
    const link=$('#adlink')?$('#adlink').value.trim():'';
    if(type==='banner'&&(!/^https?:\/\//i.test(media)||!/^https?:\/\//i.test(link))){toast('Banner needs valid creative URL + link (https://…)',false);return}
    const rec={text:text.slice(0,240),type,active:$('#anon').checked,createdAt:Date.now()};
    if(type==='banner'){rec.media=media.slice(0,500);rec.link=link.slice(0,500);rec.fmt=$('#adfmt')?$('#adfmt').value:'video'}
    try{await push(ref(db,'announcements'),rec);tx.value='';if($('#admedia'))$('#admedia').value='';if($('#adlink'))$('#adlink').value='';toast(type==='banner'?'Banner ad published.':'Announcement published.')}
    catch(err){toast('Publish failed: '+(err.code||err.message),false)}});
  $('#anrows').onclick=async e=>{
    const tg=e.target.closest('[data-antoggle]'),dl=e.target.closest('[data-andel]');
    try{
      if(tg)await update(ref(db,'announcements/'+tg.dataset.antoggle),{active:anns[tg.dataset.antoggle].active===false});
      if(dl)await set(ref(db,'announcements/'+dl.dataset.andel),null);
      if(tg||dl)toast('Updated.');
    }catch(err){toast('Action failed: '+(err.code||err.message),false)}};
  // ---------- Support team agents ----------
  let agents={};
  const renderAg=()=>{
    $('#agrows').innerHTML=Object.entries(agents).map(([id,a])=>
      `<tr><td><b>${esc(a.name)}</b></td><td>${esc(a.role||'')}</td><td>${esc(a.phone||'\u2014')}</td><td><button class="btn sm o" data-agdel="${esc(id)}">Remove</button></td></tr>`).join('')
      ||'<tr><td colspan="4">No agents added yet \u2014 the site shows the default team until you add your own.</td></tr>'};
  onValue(ref(db,'agents'),s=>{agents=s.val()||{};renderAg()},()=>{});
  $('#agentForm')?.addEventListener('submit',async e=>{
    e.preventDefault();const n=$('#agname'),r=$('#agrole');
    if(!n.value.trim()||!r.value.trim())return;
    try{
      await push(ref(db,'agents'),{name:n.value.trim().slice(0,60),role:r.value.trim().slice(0,90),
        phone:($('#agphone')?.value||'').trim().slice(0,30),photo:($('#agphoto')?.value||'').trim().slice(0,200),createdAt:Date.now()});
      n.value='';r.value='';const p=$('#agphone'),ph=$('#agphoto');if(p)p.value='';if(ph)ph.value='';
      toast('Agent added to the site.');
    }catch(err){toast('Add failed: '+(err.code||err.message),false)}});
  $('#agrows').onclick=async e=>{
    const b=e.target.closest('[data-agdel]');if(!b)return;
    try{await set(ref(db,'agents/'+b.dataset.agdel),null);toast('Agent removed.')}
    catch(err){toast('Remove failed: '+(err.code||err.message),false)}};
  // ---------- Security log (flagged visitors) ----------
  onValue(ref(db,'security'),s=>{
    const rows=Object.entries(s.val()||{}).map(([id,v])=>({id,...v})).sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,50);
    $('#secrows').innerHTML=rows.map(r=>
      `<tr><td>${esc(when(r.at))}</td><td><span class="pill blocked">${esc(r.signal||'flag')}</span></td><td class="ualog">${esc(r.ua||'')}</td><td>${esc(r.path||'/')}</td></tr>`).join('')
      ||'<tr><td colspan="4">No flagged events \u2014 site is clean.</td></tr>';
  },()=>{});
  $('#secClear')?.addEventListener('click',async()=>{
    try{await set(ref(db,'security'),null);toast('Security log cleared.')}
    catch(err){toast('Clear failed: '+(err.code||err.message),false)}});
}
const af2=$('#adminForm');
af2?.addEventListener('submit',async e=>{e.preventDefault();try{const c=await signInWithEmailAndPassword(auth,af2.email.value.trim(),af2.password.value);await trackLogin(c.user)}catch(err){toast(emsg(err.code),false)}});

// ---------- scroll progress bar (compositor-friendly scaleX) ----------
const prog=document.getElementById('prog');
if(prog){addEventListener('scroll',()=>{const h=document.documentElement;const max=h.scrollHeight-h.clientHeight;prog.style.transform='scaleX('+(max>0?h.scrollTop/max:0)+')'},{passive:true})}
// ---------- stats count-up (fires once, skips non-numeric like liveVisitors) ----------
document.querySelectorAll('.stats b').forEach(b=>{
 const m=(b.textContent||'').trim().match(/^(\d+)(\+|%|h)?$/); if(!m)return;
 const end=+m[1],suf=m[2]||'';
 const io2=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io2.disconnect();
  const t0=performance.now(),dur=750;
  const tick=t=>{const k=Math.min(1,(t-t0)/dur);const ease=1-Math.pow(1-k,3);b.textContent=Math.round(end*ease)+suf;if(k<1)requestAnimationFrame(tick)};
  requestAnimationFrame(tick)}),{threshold:.4});
 io2.observe(b);
});
// ---------- a11y: mark active nav item ----------
try{
 const pn=(document.body.dataset.page||'').replace('.html','');
 document.querySelectorAll('#nav > a, #nav .dd > a').forEach(a=>{
  const h=(a.getAttribute('href')||'').split('#')[0].replace('.html','');
  if(h && pn && h===pn && h!=='index') a.setAttribute('aria-current','page');
  if(h==='index' && pn==='home') a.setAttribute('aria-current','page');
 });
}catch(e){}
