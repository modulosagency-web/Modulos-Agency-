import {auth,db,onAuthStateChanged,signOut,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendEmailVerification,sendPasswordResetEmail,reload,ref,runTransaction,push,set,get,child,update,onValue} from './firebase-config.js';
const ADMIN='admin@modulos.in',$=s=>document.querySelector(s),page=document.body.dataset.page;
const field=(form,name)=>form?.elements?.namedItem(name);
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)'),saveData=Boolean(navigator.connection?.saveData);
function tuneAmbientVideo(v){
  if(!v)return;
  v.muted=true;v.loop=true;v.playsInline=true;
  if(reduceMotion.matches||saveData){v.pause();v.removeAttribute('autoplay');v.preload='none';return}
  v.setAttribute('autoplay','');
  if(v.hasAttribute('data-lazy-video')&&(v.dataset.videoLoaded!=='true'||v.dataset.inView!=='true'))return;
  v.play()?.catch(()=>{});
}
function loadLazyVideo(v){
  if(!v||v.dataset.videoLoaded==='true')return false;
  const source=v.querySelector('source[data-src]');if(!source)return false;
  source.src=source.dataset.src;source.removeAttribute('data-src');v.dataset.videoLoaded='true';v.load();return true;
}
const isPasswordIdentity=u=>Boolean(u&&Array.isArray(u.providerData)&&u.providerData.some(p=>p.providerId==='password'));
let user=null,authProvider=null,disposableDomainsPromise=null;
const isPortalUser=u=>Boolean(u&&authProvider==='password'&&isPasswordIdentity(u)&&u.emailVerified===true);
const normalizeEmail=value=>String(value||'').trim().toLowerCase();
const emailDomain=email=>{const parts=String(email||'').split('@');if(parts.length!==2||!parts[0]||!parts[1])return'';try{return new URL('https://'+parts[1]).hostname.toLowerCase().replace(/\.$/,'')}catch(e){return''}};
async function loadDisposableDomains(){if(!disposableDomainsPromise){disposableDomainsPromise=fetch(new URL('../assets/auth/disposable-email-domains.json',import.meta.url),{cache:'force-cache'}).then(r=>{if(!r.ok)throw new Error('blocklist-unavailable');return r.json()}).then(rows=>{if(!Array.isArray(rows))throw new Error('blocklist-unavailable');return new Set(rows.map(x=>String(x).trim().toLowerCase()).filter(Boolean))}).catch(e=>{disposableDomainsPromise=null;throw e})}return disposableDomainsPromise}
async function isDisposableEmail(email){const domain=emailDomain(email);if(!domain)return false;const blocked=await loadDisposableDomains(),labels=domain.split('.');for(let i=0;i<labels.length-1;i++)if(blocked.has(labels.slice(i).join('.')))return true;return false}
const esc=s=>String(s??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=(m,ok=true)=>{const t=$('#toast');if(!t)return;t.textContent=String(m??'');t.className='show'+(ok?'':' err');setTimeout(()=>t.className='',4200)};
const when=t=>new Date(t).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'});
const cls=s=>s==='resolved'?'done':s==='in-progress'?'progress':'';
const emsg=c=>({'auth/operation-not-allowed':'Email/password sign-in is not enabled in Firebase Authentication yet.','auth/invalid-email':'Enter a valid email address.','auth/weak-password':'Use a password with at least 8 characters.','auth/email-already-in-use':'An account already uses this email. Sign in or reset its password.','auth/invalid-credential':'Email or password was not accepted. Check your details and try again.','auth/user-disabled':'This account is disabled. Contact support@modulos.in.','auth/internal-error':'Firebase rejected this registration. Use a non-disposable email address and try again.','auth/network-request-failed':'Network error. Check your connection.','auth/too-many-requests':'Too many attempts. Wait a little, then try again.','auth/missing-email':'Enter your email address.','auth/missing-password':'Enter your password.'}[c]||'Could not complete that request. Please try again.');

const menuBtn=$('#menuBtn'),nav=$('#nav');
menuBtn?.setAttribute('aria-expanded','false');
menuBtn?.addEventListener('click',()=>{if(!nav)return;const open=nav.classList.toggle('open');menuBtn.setAttribute('aria-expanded',String(open));});
nav?.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');menuBtn?.setAttribute('aria-expanded','false')}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('open')){nav.classList.remove('open');menuBtn?.setAttribute('aria-expanded','false');menuBtn?.focus()}});
// Selected primary calls-to-action use a brief, soft synthetic tap; visitors can switch it off.
const soundPrefKey='modulos:ui-sounds';let uiSoundsEnabled=true,uiAudioContext=null;
try{uiSoundsEnabled=localStorage.getItem(soundPrefKey)!=='off'}catch(e){}
function playUiSound(){
  if(!uiSoundsEnabled)return;
  const AudioContextCtor=window.AudioContext||window.webkitAudioContext;if(!AudioContextCtor)return;
  try{
    uiAudioContext??=new AudioContextCtor();
    if(uiAudioContext.state==='suspended')uiAudioContext.resume().catch(()=>{});
    const now=uiAudioContext.currentTime,osc=uiAudioContext.createOscillator(),gain=uiAudioContext.createGain();
    osc.type='sine';osc.frequency.setValueAtTime(720,now);osc.frequency.exponentialRampToValueAtTime(520,now+.075);
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.018,now+.009);gain.gain.exponentialRampToValueAtTime(.0001,now+.09);
    osc.connect(gain);gain.connect(uiAudioContext.destination);osc.start(now);osc.stop(now+.095);
  }catch(e){}
}
const soundToggle=document.createElement('button'),footerCopy=document.querySelector('footer .copy');
if(footerCopy){
  soundToggle.type='button';soundToggle.className='brand-sound-toggle';soundToggle.setAttribute('aria-label','Toggle subtle interface sound effects');soundToggle.setAttribute('aria-pressed',String(uiSoundsEnabled));soundToggle.textContent=uiSoundsEnabled?'Sounds on':'Sounds off';
  soundToggle.addEventListener('click',()=>{uiSoundsEnabled=!uiSoundsEnabled;try{localStorage.setItem(soundPrefKey,uiSoundsEnabled?'on':'off')}catch(e){}soundToggle.setAttribute('aria-pressed',String(uiSoundsEnabled));soundToggle.textContent=uiSoundsEnabled?'Sounds on':'Sounds off'});
  footerCopy.appendChild(soundToggle);
}
document.addEventListener('click',e=>{if(e.isTrusted&&e.target instanceof Element&&e.target.closest('[data-ui-sound]'))playUiSound()},true);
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
    const a=items[idx],url=/^https:\/\//i.test(a.link||'')?a.link:'';
    bar.innerHTML=`<span class="aico" aria-hidden="true">\u{1F4E2}</span><a class="atxt"${url?` href="${esc(url)}" target="_blank" rel="noopener"`:''}>${esc(a.text)}</a><button class="aclose" aria-label="Dismiss">&times;</button>`;
    bar.hidden=false;
    bar.querySelector('.aclose').onclick=()=>{sessionStorage.setItem('annHide','1');bar.remove();clearInterval(timer)};
  };
  onValue(ref(db,'announcements'),s=>{
    const all=Object.values(s.val()||{}).filter(a=>a&&a.active!==false).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
    items=all.filter(a=>a.type!=='banner');
    idx=0;paint();clearInterval(timer);
    if(items.length>1&&!reduceMotion.matches)timer=setInterval(()=>{idx=(idx+1)%items.length;paint()},6000);
    // ----300x250 banner ad (image/video + click-through redirect) ----
    if(!sessionStorage.getItem('adHide')&&!zone.querySelector('.adwrap')){
      const ad=all.find(a=>a.type==='banner'&&/^https:\/\//i.test(a.media||''));
      if(ad){
        const href=/^https:\/\//i.test(ad.link||'')?ad.link:'#';
        const raw=driveDirect(ad.media||'');
        const media=/^https:\/\//i.test(raw)?raw:'';
        const isVid=ad.fmt?ad.fmt==='video':/\.(mp4|webm|ogg)(\?|$)/i.test(ad.media||'');
        const creative=isVid
          ?`<video src="${esc(media)}" autoplay muted loop playsinline preload="metadata" data-ambient-video aria-label="${esc(ad.text||'Advertisement')}"></video>`
          :`<img src="${esc(media)}" alt="${esc(ad.text||'Advertisement')}" loading="lazy">`;
        const wrap=document.createElement('div');wrap.className='adwrap';
        wrap.innerHTML=`<span class="adlbl">Advertisement</span><a class="adbox" href="${esc(href)}" target="_blank" rel="noopener sponsored">${creative}</a><button class="adclose" aria-label="Close ad">&times;</button>`;
        zone.appendChild(wrap);
        tuneAmbientVideo(wrap.querySelector('video'));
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
    const url=/^https:\/\//i.test(a.link||'')?a.link:'';
    const pop=document.createElement('div');pop.className='annpop';
    pop.innerHTML=`<button class="pclose" aria-label="Close">&times;</button><div class="pico">\u{1F389}</div><div class="ptxt"><b>Fresh from Modulos</b><p>${esc(a.text)}</p>${url?`<a href="${esc(url)}" target="_blank" rel="noopener">Learn more &rarr;</a>`:''}</div>`;
    document.body.appendChild(pop);
    setTimeout(()=>pop.classList.add('show'),600);
    pop.querySelector('.pclose').onclick=()=>{sessionStorage.setItem('annPopHide','1');pop.classList.remove('show');setTimeout(()=>pop.remove(),450)};
  },()=>{});
}
// premium header shadow on scroll
addEventListener('scroll',()=>{const h=document.querySelector('header');if(h)h.classList.toggle('scrolled',scrollY>8)},{passive:true});
// ---------- Support team grid: only render contacts entered by an admin ----------
const agGrid=$('#agentGrid');
if(agGrid){
  const renderAgents=rows=>{
    if(!rows.length){agGrid.innerHTML='<p class="lead">No support-agent profiles are published here yet. Contact MODULOS by email or phone.</p>';return;}
    agGrid.innerHTML=rows.map(a=>{
      const photo=/^images\/[\w.-]+$/.test(a.photo||'')?a.photo:'';
      const avatar=photo?`<img src="${esc(photo)}" alt="${esc(a.name)}" loading="lazy">`:`<span>${esc((a.name||'?').trim().slice(0,1).toUpperCase())}</span>`;
      const phone=String(a.phone||'').replace(/[^+\d]/g,'').slice(0,16);
      return `<div class="agent"><div class="aav">${avatar}</div><h3>${esc(a.name)}</h3><p>${esc(a.role||'')}</p>${phone?`<a class="aph" href="tel:${esc(phone)}"><i class="fa-solid fa-phone"></i> ${esc(a.phone)}</a>`:''}</div>`;
    }).join('');
  };
  onValue(ref(db,'agents'),s=>renderAgents(Object.values(s.val()||{}).filter(a=>a&&typeof a.name==='string'&&a.name.trim())),()=>renderAgents([]));
}
const nextUrl=()=>{const n=new URLSearchParams(location.search).get('next')||'';const safe=/^[\w-]+\.html(\?[\w=&-]*)?(#[\w-]+)?$/.test(n)?n:'dashboard.html';return safe==='admin.html'?'dashboard.html':safe};
const trackLogin=async u=>{
  const key='modulos:lastLoginUid';
  try{
    if(sessionStorage.getItem(key)===u.uid)return;
    const now=Date.now(),profileRef=ref(db,'users/'+u.uid),snap=await get(profileRef),old=snap.val()||{};
    if(snap.exists()) await update(profileRef,{name:(u.displayName||old.name||'').toString().slice(0,100),email:u.email,lastLoginAt:now});
    else await set(profileRef,{name:(u.displayName||'').toString().slice(0,100),email:u.email,createdAt:now,lastLoginAt:now});
    await push(ref(db,'logins'),{uid:u.uid,email:u.email,at:now});
    sessionStorage.setItem(key,u.uid);
  }catch(e){console.warn('Login profile/log entry not written; check deployed RTDB rules.',e)}
};
function restoreAuthPanel(){const form=$('#authForm'),verify=$('#verifyPanel'),tabs=$('#authTabs'),forgot=$('#forgotPassword');if(form)form.hidden=false;if(verify)verify.hidden=true;if(tabs)tabs.hidden=false;if(forgot)forgot.hidden=false}
function showVerificationPanel(u){const form=$('#authForm'),verify=$('#verifyPanel'),tabs=$('#authTabs'),forgot=$('#forgotPassword'),email=$('[data-verify-email]');if(page==='login'&&$('#fbox'))$('#fbox').hidden=false;if(page==='admin'&&$('#alogin'))$('#alogin').hidden=false;if(form)form.hidden=true;if(tabs)tabs.hidden=true;if(forgot)forgot.hidden=true;if(verify)verify.hidden=false;if(email)email.textContent=u?.email||'your email address'}
function setAuthMode(mode){const form=$('#authForm');if(!form||page!=='login')return;const signup=mode==='signup';form.dataset.mode=signup?'signup':'signin';const password=field(form,'password'),submit=form.querySelector('[type="submit"]'),note=$('#signupNotice'),forgot=$('#forgotPassword');if(password)password.autocomplete=signup?'new-password':'current-password';if(submit)submit.textContent=signup?'Create account':'Sign in';if(note)note.hidden=!signup;if(forgot)forgot.hidden=signup;document.querySelectorAll('[data-auth-mode]').forEach(b=>{const active=b.dataset.authMode===(signup?'signup':'signin');b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active))})}
document.querySelectorAll('[data-auth-mode]').forEach(b=>b.addEventListener('click',()=>setAuthMode(b.dataset.authMode)));
document.querySelectorAll('[data-auth-form]').forEach(form=>form.addEventListener('submit',async e=>{
  e.preventDefault();const submit=form.querySelector('[type="submit"]'),email=normalizeEmail(field(form,'email')?.value),password=String(field(form,'password')?.value||''),signup=form.dataset.mode==='signup';
  if(!email||!password){toast('Enter your email address and password.',false);return}
  if(submit?.disabled)return;if(submit)submit.disabled=true;
  try{
    if(signup){
      if(form.dataset.signupDisabled==='true'||email===ADMIN){toast('The admin address is reserved and cannot be claimed through public signup.',false);return}
      if(password.length<8){toast('Use a password with at least 8 characters.',false);return}
      let disposable=false;try{disposable=await isDisposableEmail(email)}catch(err){toast('Signup is paused because the email policy could not be checked. Please try again later.',false);return}
      if(disposable){toast('Temporary and disposable email addresses are not accepted. Use a permanent mailbox.',false);return}
      const result=await createUserWithEmailAndPassword(auth,email,password);
      if(field(form,'password'))field(form,'password').value='';
      try{await sendEmailVerification(result.user);toast('Verification link sent. Check your inbox before signing in.',true)}catch(err){console.warn('Account created; verification email could not be sent.',err);toast('Account created. Use “Resend verification link” below to try again.',false)}
      showVerificationPanel(result.user);
      return;
    }
    await signInWithEmailAndPassword(auth,email,password);
    if(field(form,'password'))field(form,'password').value='';
  }catch(err){console.error('Portal authentication:',err);toast(emsg(err?.code),false)}
  finally{if(submit)submit.disabled=false}
}));
document.querySelectorAll('[data-resend-verification]').forEach(b=>b.addEventListener('click',async()=>{
  const current=auth.currentUser;if(!current){toast('Sign in again to request a verification link.',false);return}
  b.disabled=true;try{await sendEmailVerification(current);toast('Verification link sent to '+(current.email||'your inbox')+'.')}catch(err){console.warn('Verification resend failed:',err);toast(err?.code==='auth/too-many-requests'?'Please wait before requesting another verification email.':'Could not send the link. Check your connection and try again.',false)}finally{b.disabled=false}
}));
async function refreshEmailVerification(){
  const current=auth.currentUser;if(!current){toast('Sign in with your email and password first.',false);return}
  try{
    await reload(current);await current.getIdToken(true);const token=await current.getIdTokenResult();authProvider=token.claims?.firebase?.sign_in_provider||'';user=current;
    if(authProvider!=='password'||!isPasswordIdentity(current)){toast('This portal accepts email/password sign-in only.',false);return}
    if(!current.emailVerified){toast('Email is not verified yet. Open the link in your inbox, then try again.',false);return}
    await trackLogin(current);toast('Email verified. Opening your portal.');
    if(page==='login')loginState(current);else if(page==='admin')initAdmin(current);else if(page==='dashboard')initDash(current);
  }catch(err){console.warn('Verification refresh failed:',err);toast('Could not refresh your account yet. Check your connection and retry.',false)}
}
document.querySelectorAll('[data-refresh-verification]').forEach(b=>b.addEventListener('click',refreshEmailVerification));
$('#forgotPassword')?.addEventListener('click',async()=>{
  const form=$('#authForm'),email=normalizeEmail(field(form,'email')?.value);if(!email){toast('Enter your email address first.',false);field(form,'email')?.focus();return}
  try{await sendPasswordResetEmail(auth,email);toast('If an account exists for that address, a password-reset email has been sent.')}
  catch(err){console.warn('Password reset request:',err);toast(err?.code==='auth/too-many-requests'?'Too many requests. Wait a little, then try again.':err?.code==='auth/network-request-failed'?'Network error. Check your connection.':'If an account exists for that address, a password-reset email has been sent.')}
});
let authRevision=0;
onAuthStateChanged(auth,async u=>{
  const revision=++authRevision;
  if(!u){user=null;authProvider=null;const b=$('#authBtn');if(b){b.textContent='Sign in';b.href='login.html'}if(page==='login'){const f=$('#fbox');if(f)f.hidden=false;restoreAuthPanel()}if(page==='dashboard')location.replace('login.html?next='+encodeURIComponent('dashboard.html'+location.search));if(page==='admin')initAdmin(null);return}
  let token;try{token=await u.getIdTokenResult()}catch(err){console.warn('Could not inspect auth token:',err);return}
  if(revision!==authRevision)return;
  authProvider=token.claims?.firebase?.sign_in_provider||'';
  if(authProvider!=='password'||!isPasswordIdentity(u)){
    user=null;if(page==='login'||page==='admin')toast('The MODULOS portal uses email/password accounts only. Sign in with a password-enabled account.',false);
    await signOut(auth).catch(()=>{});return;
  }
  user=u;
  if(!u.emailVerified){const b=$('#authBtn');if(b){b.textContent='Verify email';b.href='login.html'}if(page==='login')loginState(u);if(page==='dashboard')location.replace('login.html?next='+encodeURIComponent('dashboard.html'+location.search));if(page==='admin')initAdmin(u);return}
  const signedInEmail=document.querySelector('#contactForm')?.elements?.namedItem('email');if(signedInEmail)signedInEmail.value=u.email||'';
  await trackLogin(u);
  const b=$('#authBtn'),adm=u.email?.toLowerCase()===ADMIN;if(b){b.textContent=adm?'Admin':'Client portal';b.href=adm?'admin.html':'dashboard.html'}
  if(page==='login')loginState(u);if(page==='dashboard')initDash(u);if(page==='admin')initAdmin(u);
});
document.querySelectorAll('[data-logout]').forEach(b=>b.addEventListener('click',async()=>{sessionStorage.removeItem('modulos:lastLoginUid');try{await signOut(auth)}finally{location.href='index.html'}}));

// ---------- Contact form (verified email/password users only) ----------
const cf=$('#contactForm');
cf?.addEventListener('submit',async e=>{
  e.preventDefault();if(cf.website&&cf.website.value)return;
  if(!isPortalUser(user)){toast('Verify your email and sign in before sending a message.',false);return setTimeout(()=>location.href='login.html?next='+encodeURIComponent(location.pathname.endsWith('/contact.html')?'contact.html#contactForm':'index.html#contact'),700)}
  const name=String(field(cf,'name')?.value||'').trim().slice(0,100),message=String(field(cf,'message')?.value||'').trim().slice(0,2000);
  const phone=String(field(cf,'phone')?.value||'').trim().replace(/[^+\d() .-]/g,'').slice(0,30);
  const emailField=field(cf,'email');if(emailField)emailField.value=user.email||'';
  const services=new Set(['development','designing','video-editing','social-media-marketing','youtube-production','gaming-support','general']);
  const serviceField=field(cf,'service'),service=services.has(serviceField?.value)?serviceField.value:'general';
  if(name.length<2||message.length<10){toast('Add your name and a message of at least 10 characters.',false);return}
  try{const sus=await get(ref(db,'suspend/'+user.uid));if(sus.val()===true){toast('Your account is suspended. Contact support@modulos.in.',false);return}}catch(e){}
  const btn=cf.querySelector('button');btn.disabled=true;
  try{
    await set(push(ref(db,'contacts')),{uid:user.uid,email:user.email,name,phone,service,message,createdAt:Date.now()});
    cf.reset();if(emailField)emailField.value=user.email||'';toast('Message sent.');
  }catch(err){console.error('Contact form:',err);toast('Could not send. Check your connection or Firebase access rules.',false)}
  btn.disabled=false;
});

// ---------- Email/password login; email verification gates the portal ----------
function loginState(u){
  const f=$('#fbox');if(!u){if(f)f.hidden=false;restoreAuthPanel();return}
  if(authProvider==='password'&&!u.emailVerified){if(f)f.hidden=false;showVerificationPanel(u);return}
  if(!isPortalUser(u)){if(f)f.hidden=false;return}
  if(f)f.hidden=true;location.replace(u.email.toLowerCase()===ADMIN?'admin.html':nextUrl());
}

// Google Drive share link → direct-download URL (so <video>/<img> can load it)
const driveDirect=u=>{if(!/drive\.google\.com|docs\.google\.com/.test(u||''))return u||'';const m=/\/file\/d\/([\w-]{10,})/.exec(u)||/[?&]id=([\w-]{10,})/.exec(u);return m?'https://drive.google.com/uc?export=download&id='+m[1]:u};
// Announcement form: show banner fields only when Type = Banner ad (top-level, auth-independent UI)
$('#antype')?.addEventListener('change',()=>{const r=$('#adRow');if(r)r.hidden=$('#antype').value!=='banner'});

// ---------- Chat helpers ----------
function listen(tid,box,viewer,typingEl){
  const un1=onValue(ref(db,'ticketMessages/'+tid),s=>{
    box.innerHTML=Object.values(s.val()||{}).sort((a,b)=>a.createdAt-b.createdAt).map(m=>`<div class="b ${m.from===viewer?'me':''}"><small>${m.from==='admin'?'Support team':(m.from==='assistant'||m.from==='agent')?'Automated helper':'You'} &middot; ${esc(when(m.createdAt))}</small>${esc(m.text)}</div>`).join('')||'<p class="lead" style="align-self:center;margin:auto">No messages yet.</p>';
    box.scrollTop=box.scrollHeight;
  },()=>{box.innerHTML='<p class="lead" style="align-self:center;margin:auto">Could not load messages.</p>'});
  let un2=()=>{};
  if(typingEl){
    const role=viewRole(viewer);
    un2=onValue(ref(db,'typing/'+tid),s=>{
      const now=Date.now();const v=s.val()||{};
      const ents=Object.entries(v);
      const agT=ents.some(([uid,t])=>uid==='assistant'&&typeof t==='number'&&now-t<3500);
      const typing=agT||ents.some(([uid,t])=>uid!=='assistant'&&uid!=='agent'&&uid!==auth.currentUser?.uid&&typeof t==='number'&&now-t<3500);
      typingEl.hidden=!typing;
      if(typing)typingEl.querySelector('em').textContent=agT?'Automated helper is typing…':(role==='admin'?'Customer is typing…':'Support team is typing…');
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
  if(!isPortalUser(u)){location.replace('login.html?next='+encodeURIComponent('dashboard.html'));return}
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
  // ---------- Clearly labelled deterministic automated ticket helper ----------
  let agentBusy=false;
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const poke=async tid=>set(ref(db,`typing/${tid}/assistant`),Date.now()).catch(()=>{});
  const pokeOff=async tid=>set(ref(db,`typing/${tid}/assistant`),null).catch(()=>{});
  function agentBrain(q,tk){
    q=String(q||'').toLowerCase().trim();
    if(/status|progress|update/.test(q)){const st=tk&&tk.status?tk.status:'open';return [`Ticket status: ${st}.`,'This is an automated reply. The admin can respond in this ticket.'];}
    if(/price|cost|budget|rate|charge|quote|pricing/.test(q))return ['Pricing depends on the project scope.','Please share the requirements here or contact support@modulos.in.'];
    if(/service|what do you|offer|kya karte/.test(q))return ['Services listed here include development, design, video, social media, YouTube production and gaming support.','This is an automated helper; use the ticket chat for a message to the team.'];
    if(/contact|number|phone|email|mail|whatsapp|reach/.test(q))return ['Contact: support@modulos.in · +91 77365 12393.'];
    if(/^(hi|hello|hey|namaste|hy)\b/.test(q))return ['Hello. I am the automated ticket helper.','Ask about ticket status or contact support@modulos.in.'];
    return ['Your message is saved in this ticket.','This is an automated helper; the admin can reply here.'];
  }
  async function agentReply(tid,greet){
    if(agentBusy)return;
    try{
      const snap=await get(ref(db,'ticketMessages/'+tid));
      const msgs=Object.values(snap.val()||{}).sort((a,b)=>a.createdAt-b.createdAt);
      const lastA=msgs.filter(m=>m.from==='admin').reduce((t,m)=>Math.max(t,m.createdAt||0),0);
      const lastU=msgs.filter(m=>m.from==='user').reduce((t,m)=>Math.max(t,m.createdAt||0),0);
      if(lastA&&lastU&&(lastU-lastA)<30*60000)return;         // fresh human convo — stay out
      if(msgs.filter(m=>m.from==='assistant').length>=8)return;   // cap
      if(!greet&&(!msgs.length||msgs[msgs.length-1].from!=='user'))return;
      agentBusy=true;
      const parts=greet?['Hello. I am the automated ticket helper.','Ask about ticket status or contact support@modulos.in.']
        :agentBrain(msgs.length?msgs[msgs.length-1].text:'',tickets[tid]);
      for(let i=0;i<parts.length;i++){
        await poke(tid);await sleep(180);   // brief indicator before an automated response
        await sendMsg(tid,'assistant',u.uid,parts[i]);
        if(i<parts.length-1){await sleep(120);await poke(tid)}
      }
      await pokeOff(tid);
    }catch(e){console.warn('assistant:',e);try{await pokeOff(tid)}catch(_){}}
    agentBusy=false;
  }
  $('#newT').onclick=()=>{cur=null;unsub&&unsub();typC&&typC.clear();$('#chat').hidden=true;tf.hidden=false;list()};
  $('#tlist').onclick=e=>{const el=e.target.closest('.titem');el&&open(el.dataset.id)};
  onValue(ref(db,'userTickets/'+u.uid),s=>{tickets=s.val()||{};list();head()},()=>toast('Tickets could not load. Check Firebase database rules.',false));
  tf.onsubmit=async e=>{
    e.preventDefault();const btn=tf.querySelector('button');if(btn.disabled)return;
    const service=String(tf.service.value||'').trim(),subject=String(tf.subject.value||'').trim().slice(0,120),description=String(tf.description.value||'').trim().slice(0,3000);
    const allowed=new Set(['development','designing','video-editing','social-media-marketing','youtube-production','gaming-support']);
    if(!isPortalUser(u)){toast('Verify your email and sign in again.',false);return}
    if(!allowed.has(service)||subject.length<4||description.length<10){toast('Choose a service, enter a subject (4+ chars) and details (10+ chars).',false);return}
    const last=Number(sessionStorage.getItem('modulos:lastTicketAt')||0);
    if(Date.now()-last<15000){toast('Please wait a few seconds before raising another ticket.',false);return}
    btn.disabled=true;
    const id=push(ref(db,'tickets')).key,now=Date.now();
    const tkt={uid:u.uid,email:u.email,service,subject,description,status:'open',createdAt:now};
    const uTkt={service,subject,status:'open',createdAt:now};
    try{
      await u.getIdToken(true);
      await update(ref(db),{['tickets/'+id]:tkt,[`userTickets/${u.uid}/${id}`]:uTkt});
      sessionStorage.setItem('modulos:lastTicketAt',String(now));
      tickets[id]=uTkt;tf.reset();toast('Ticket created. You can continue in the ticket chat.');open(id);
      try{await sendMsg(id,'user',u.uid,description);setTimeout(()=>agentReply(id,true),500)}catch(err){console.warn('Ticket saved; initial message failed.',err);toast('Ticket saved, but the first message did not send. Try again in chat.',false)}
    }catch(err){console.error('Ticket error:',err);toast('Ticket could not be saved. Check your connection and Firebase rules.',false)}
    btn.disabled=false;
  };
  $('#msgForm').onsubmit=async e=>{
    e.preventDefault();const i=$('#msgText'),text=String(i.value||'').trim().slice(0,2000);if(!text||!cur)return;
    const last=Number(sessionStorage.getItem('modulos:lastChatAt')||0);if(Date.now()-last<1200){toast('Please wait a moment before sending another message.',false);return}
    const ticket=tickets[cur];if(ticket?.status==='resolved'){toast('This ticket is resolved. Ask the admin to reopen it first.',false);return}
    i.value='';typC&&typC.clear();
    try{await sendMsg(cur,'user',u.uid,text);sessionStorage.setItem('modulos:lastChatAt',String(Date.now()));agentReply(cur,false)}catch(err){console.error('Ticket message:',err);toast('Message not sent. Please try again.',false);i.value=text}
  };
}

// ---------- Admin ----------
let aInit=false;
function initAdmin(u){
  const al=$('#alogin'),dn=$('#denied'),pn=$('#panel');
  al.hidden=!!u;dn.hidden=true;pn.hidden=true;
  if(!u){al.hidden=false;restoreAuthPanel();return}
  if(authProvider==='password'&&!u.emailVerified){al.hidden=false;showVerificationPanel(u);return}
  if(!isPortalUser(u)||u.email?.toLowerCase()!==ADMIN){dn.hidden=false;const w=$('#deniedWho');if(w)w.textContent='Signed in account: '+(u.email||'');return}
  pn.hidden=false;if(aInit)return;aInit=true;
  let tickets={},cur=null,unsub=null,typC=null;
  onValue(ref(db,'stats/visitors'),s=>$('#sv').textContent=s.val()||0,()=>{});
  document.querySelectorAll('.tabs button[data-v]').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));
    ['tv','mv','uv','an','ag'].forEach(id=>{const panel=$('#'+id);if(panel)panel.hidden=id!==b.dataset.v})});
  const list=()=>{const rows=Object.entries(tickets).sort((a,b)=>b[1].createdAt-a[1].createdAt);
    $('#st').textContent=rows.length;$('#so').textContent=rows.filter(r=>r[1].status!=='resolved').length;
    $('#tlist').innerHTML=rows.map(([id,t])=>`<div class="titem ${id===cur?'on':''}" data-id="${esc(id)}"><b>${esc(t.subject)}</b><small>${esc(t.email)} &middot; ${esc(t.service)}</small><span class="pill ${cls(t.status)}">${esc(t.status)}</span></div>`).join('')||'<p class="lead">No tickets yet.</p>'};
  const head=()=>{const t=tickets[cur];if(!t)return;$('#ctitle').textContent=t.subject;$('#cmeta').textContent=t.email+' · '+t.service;
    const s=$('#cstat');s.textContent=t.status;s.className='pill '+cls(t.status);$('#resolveBtn').textContent=t.status==='resolved'?'Reopen':'Mark resolved'};
  const setStatus=(id,st)=>update(ref(db),{[`tickets/${id}/status`]:st,[`userTickets/${tickets[id].uid}/${id}/status`]:st});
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
    try{await set(ref(db,'suspend/'+uid),!blocked);toast(blocked?'User unblocked.':'User blocked. Ticket/chat disabled.')}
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
    if(type==='banner'&&(!/^https:\/\//i.test(media)||!/^https:\/\//i.test(link))){toast('Banner needs valid HTTPS creative URL + link (https://…)',false);return}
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
      ||'<tr><td colspan="4">No support-agent profiles are published yet.</td></tr>'};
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

}

document.querySelectorAll('[data-current-year]').forEach(el=>el.textContent=String(new Date().getFullYear()));
// Lazy video previews start only near the viewport; controls can still request playback when autoplay is paused.
const lazyVideoObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
  const v=entry.target;
  if(entry.isIntersecting){
    v.dataset.inView='true';
    if(!reduceMotion.matches&&!saveData){loadLazyVideo(v);tuneAmbientVideo(v)}
  }else{
    v.dataset.inView='false';
    if(v.hasAttribute('data-pause-offscreen'))v.pause();
  }
}),{threshold:.18,rootMargin:'120px 0px'});
document.querySelectorAll('[data-lazy-video]').forEach(v=>{
  v.dataset.inView='false';
  const userStart=()=>{
    if(v.dataset.videoLoaded==='true')return;
    v.dataset.userRequested='true';
    v.addEventListener('loadeddata',()=>{if(v.dataset.userRequested==='true')v.play()?.catch(()=>{})},{once:true});
    const loaded=loadLazyVideo(v);if(loaded)v.play()?.catch(()=>{});
  };
  v.addEventListener('pointerdown',userStart,{passive:true});
  v.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')userStart()});
  lazyVideoObserver.observe(v);
});
// Respect reduced-motion and data-saver settings; native controls remain available.
document.querySelectorAll('[data-ambient-video]').forEach(tuneAmbientVideo);
function refreshAmbientVideos(){document.querySelectorAll('[data-ambient-video]').forEach(v=>{if(v.hasAttribute('data-lazy-video')&&v.dataset.inView==='true'&&!reduceMotion.matches&&!saveData)loadLazyVideo(v);tuneAmbientVideo(v)})}
reduceMotion.addEventListener?.('change',refreshAmbientVideos);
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
