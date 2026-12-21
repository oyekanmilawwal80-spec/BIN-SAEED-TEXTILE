/* BST shared code — loaded by index.html, vendor.html, admin.html */
const SB_URL='https://bzpxnqnoykqexsavvqao.supabase.co';
const SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ6cHhucW5veWtxZXhzYXZ2cWFvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUyMjI3OTgsImV4cCI6MjExMDc5ODc5OH0.608RjVcnMIspoFt9LAAuvqv8I2AR3gtTZj3dfvepie8';
const sb=supabase.createClient(SB_URL,SB_KEY);
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const naira=n=>'₦'+Number(n||0).toLocaleString();
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),3500)}
function modal(html){const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="sheet"><button class="x" aria-label="Close">×</button>${html}</div>`;m.onclick=e=>{if(e.target===m||e.target.className==='x')m.remove()};document.body.append(m);return m}
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>{r.addEventListener('updatefound',()=>{const w=r.installing;w&&w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)toast('New version ready. Refresh the page to update.')})})}).catch(()=>{}));
async function profile(){const{data:{session}}=await sb.auth.getSession();if(!session)return null;const{data}=await sb.from('profiles').select('*').eq('id',session.user.id).single();return data}
function logout(){sb.auth.signOut().then(()=>location.reload())}
function loginForm(el,done,signup=false){
 el.innerHTML=`<form class="card auth"><h2>${signup?'Create account':'Log in'}</h2>${signup?'<input name=name placeholder="Full name" required><input name=phone type=tel placeholder="Phone number (we may call you for delivery)" required><input name=whatsapp type=tel placeholder="WhatsApp number (leave empty if same as phone)">':''}<input name=email type=email placeholder="Email" required><input name=password type=password minlength=6 placeholder="Password (6+ characters)" required><button class=btn>${signup?'Sign up':'Log in'}</button><a href="#" class=sw>${signup?'Have an account? Log in':'New here? Create an account'}</a></form>`;
 el.querySelector('.sw').onclick=e=>{e.preventDefault();loginForm(el,done,!signup)};
 el.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
  if(signup){if(!okPhone(f.phone))return toast('Enter a valid phone number, for example 08012345678');if(f.whatsapp&&!okPhone(f.whatsapp))return toast('Enter a valid WhatsApp number, or leave it empty')}
  const r=signup?await sb.auth.signUp({email:f.email,password:f.password,options:{data:{name:f.name,phone:f.phone,whatsapp:f.whatsapp||f.phone}}}):await sb.auth.signInWithPassword({email:f.email,password:f.password});
  if(r.error)return toast(r.error.message);
  if(signup&&!r.data.session)return toast('Check your email to confirm, then log in.');
  done()}}
async function gate(roles,render){
 const p=await profile(),app=$('#app');
 if(!p){loginForm(app,()=>gate(roles,render));return}
 if(!roles.includes(p.role)){app.innerHTML=`<div class="card auth"><h2>No access</h2><p>This account is a ${esc(p.role)} account and can't open this page.</p><button class=btn onclick="logout()">Log out</button></div>`;return}
 bell(p,roles.includes('admin')?'admin':'vendor');render(p)}
async function bell(p,aud='customer'){
 const el=$('#bell');if(!el||window._bellFor===p.id+aud)return;window._bellFor=p.id+aud;
 el.innerHTML='🔔<b id=nb hidden></b>';let list=[];
 const load=async()=>{const{data}=await sb.from('notifications').select('*').eq('user_id',p.id).in('audience',[aud,'all']).order('created_at',{ascending:false}).limit(30);list=data||[];const u=list.filter(x=>!x.read).length;$('#nb').hidden=!u;$('#nb').textContent=u};
 await load();
 el.onclick=async()=>{
  if('Notification' in window&&Notification.permission==='default')await Notification.requestPermission();
  modal(`<h3>Notifications</h3>${list.map(n=>`<div class="note ${n.read?'':'new'}"><b>${esc(n.title)}</b><p>${esc(n.body)}</p><small>${new Date(n.created_at).toLocaleString()}</small></div>`).join('')||'<p class=muted>Nothing yet.</p>'}`);
  await sb.from('notifications').update({read:true}).eq('user_id',p.id).in('audience',[aud,'all']).eq('read',false);load()};
 sb.channel('n'+p.id).on('postgres_changes',{event:'INSERT',schema:'public',table:'notifications',filter:'user_id=eq.'+p.id},async e=>{
  if(e.new.user_id!==p.id||![aud,'all'].includes(e.new.audience))return;
  toast(e.new.title);load();
  if('Notification' in window&&Notification.permission==='granted'){const r=await navigator.serviceWorker.ready;r.showNotification(e.new.title,{body:e.new.body,icon:'icon-192.png',badge:'icon-192.png'})}}).subscribe()}
/* Install App widget + splash */
let _ip;
const _standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const _ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if(_standalone){
 const sp=document.createElement('div');sp.id='splash';sp.innerHTML='<img src="icon-192.png" alt=""><p>BIN SAEED TEXTILE</p>';document.body.append(sp);
 setTimeout(()=>sp.classList.add('hide'),700);setTimeout(()=>sp.remove(),1200);
}else{
 const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
 const ua=navigator.userAgent,android=/android/i.test(ua);
 const wrong=android&&(/FBAN|FBAV|Instagram|WhatsApp|Telegram|Snapchat|TikTok|Line\/|; wv\)/i.test(ua)||!/Chrome\//.test(ua)||/OPR|UCBrowser|SamsungBrowser|MiuiBrowser|EdgA/i.test(ua));
 let card=null,pill=null;
 const guide=()=>{
  if(_ios)return modal('<h3>Install on iPhone</h3><p>Apple does not allow one-tap install buttons. It takes 3 taps:</p><p>1. Open this page in <b>Safari</b>.</p><p>2. Tap the <b>Share</b> button (square with an arrow).</p><p>3. Tap <b>Add to Home Screen</b>, then <b>Add</b>.</p>');
  if(wrong){const m=modal('<h3>Open in Chrome to install</h3><p>This page is open inside another app or browser, which cannot install apps.</p><a class="btn" style="text-align:center;text-decoration:none" href="intent://'+location.host+'/#Intent;scheme=https;package=com.android.chrome;end">Open in Chrome</a><button class="btn g" id="cp">Copy link</button>');
   m.querySelector('#cp').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(location.origin+'/');toast('Link copied. Paste it in Chrome.')};return}
  modal('<h3>Install BIN SAEED TEXTILE</h3><p>Your browser did not offer the install window yet. Tap the <b>⋮</b> menu, then <b>Install app</b> or <b>Add to Home screen</b>.</p><p class=muted>If the app is already on your device, open it from your home screen or Start menu.</p><p class=muted style="font-size:12px">Status: '+((ua.match(/(Chrome|Edg|OPR|SamsungBrowser|UCBrowser)\/[\d.]+/)||['unknown browser'])[0])+' · service worker: '+(navigator.serviceWorker&&navigator.serviceWorker.controller?'active':'not active')+' · install event: not received</p>');
 };
 const doInstall=async()=>{
  if(!_ip&&!_ios&&!wrong)await new Promise(r=>setTimeout(r,1200));
  if(_ip){_ip.prompt();const c=await _ip.userChoice;_ip=null;if(c.outcome==='accepted')done();else toast('Installation cancelled');return}
  guide()};
 const done=()=>{
  ls.set('bst_installed','1');ls.del('bst_dismissed');
  if(pill){pill.remove();pill=null}
  if(card){card.classList.add('ok');card.querySelector('.go').textContent='✓ APP INSTALLED';card.querySelector('.go').disabled=true;card.querySelector('p').textContent='BIN SAEED TEXTILE is now on your device. Open it from your home screen or Start menu.';setTimeout(()=>{card&&card.remove();card=null},6000)}};
 const showPill=()=>{if(pill||card)return;pill=document.createElement('button');pill.className='btn inst';pill.textContent='⬇ Install App';pill.onclick=doInstall;document.body.append(pill)};
 const showCard=()=>{
  if(card)return;if(pill){pill.remove();pill=null}
  card=document.createElement('div');card.className='ia';
  card.innerHTML='<img src="icon-192.png" alt="BST"><div class="it"><b>BIN SAEED TEXTILE</b><p>Install our app for a faster and better shopping experience.</p></div><button class="btn go">INSTALL APP</button><button class="ix" aria-label="Close">×</button>';
  card.querySelector('.go').onclick=doInstall;
  card.querySelector('.ix').onclick=()=>{card.remove();card=null;ls.set('bst_dismissed',String(Date.now()));showPill()};
  document.body.append(card)};
 const start=()=>{
  if(ls.get('bst_installed')==='1')return;
  const d=+ls.get('bst_dismissed')||0;
  if(d&&Date.now()-d<7*864e5)showPill();else showCard()};
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();_ip=e;ls.del('bst_installed');if(!card&&!pill)start()});
 addEventListener('appinstalled',done);
 // Android/Windows: show the widget only when the browser has offered install, so the button always installs in one tap.
 setTimeout(()=>{if(_ios||wrong)start()},900);
}

/* Nigeria states (36 + FCT) and the vendor "delivery by state" box */
const NG=['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT Abuja','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara'];
function dlabel(x){const k=Object.keys(x.delivery_fees||{});return k.length?k.length+' states':(+x.delivery_fee?naira(x.delivery_fee):'free')}
function stateBox(cur){cur=cur||{};return `<details class="sbx" ${Object.keys(cur).length?'open':''}><summary>🚚 Delivery cost by state (optional)</summary><small>Tick each state you deliver to and type its amount. States left unticked will not be delivered to. If you tick none, the single delivery cost above is used for every state.</small><input class="sq" placeholder="Search state"><div class="row" style="margin:6px 0"><input class="sv" type="number" min="0" placeholder="Amount (₦)" style="flex:2"><button type="button" class="btn s" data-sp>Apply to ticked</button></div><div class="row" style="margin-bottom:6px"><button type="button" class="btn s g" data-sa>Tick all shown</button><button type="button" class="btn s g" data-sn>Clear all</button></div><div class="stl">${NG.map(s=>`<label class="sr" data-n="${s.toLowerCase()}"><input type="checkbox" value="${s}" ${s in cur?'checked':''}><span>${s}</span><input type="number" min="0" class="am" value="${cur[s]==null?'':cur[s]}" placeholder="₦"></label>`).join('')}</div></details>`}
function bindStates(root){const d=root.querySelector('.sbx');if(!d)return;
 d.querySelector('.sq').oninput=e=>{const q=e.target.value.toLowerCase();d.querySelectorAll('.sr').forEach(r=>r.hidden=!r.dataset.n.includes(q))};
 d.addEventListener('click',e=>{const t=e.target,rows=[...d.querySelectorAll('.sr')],ck=r=>r.querySelector('[type=checkbox]');
  if('sa' in t.dataset)rows.forEach(r=>{if(!r.hidden)ck(r).checked=true});
  else if('sn' in t.dataset)rows.forEach(r=>ck(r).checked=false);
  else if('sp' in t.dataset){const v=d.querySelector('.sv').value;rows.forEach(r=>{if(ck(r).checked)r.querySelector('.am').value=v})}});
 d.addEventListener('input',e=>{if(e.target.classList.contains('am')&&e.target.value!=='')e.target.closest('.sr').querySelector('[type=checkbox]').checked=true})}
function readStates(root){const o={};root.querySelectorAll('.sr').forEach(r=>{const k=r.querySelector('[type=checkbox]');if(k.checked)o[k.value]=+r.querySelector('.am').value||0});return o}

/* Phone helpers: Nigerian numbers (08012345678, 2348012345678, +2348012345678) and international (+44...) */
function okPhone(n){const d=String(n||'').replace(/[\s\-()]/g,'');return /^(\+?234|0)\d{10}$/.test(d)||/^\+\d{10,15}$/.test(d)}
function cleanPhone(n){return String(n||'').replace(/[^\d+]/g,'')}
function intl(n){let d=String(n||'').replace(/\D/g,'');if(d.startsWith('00'))d=d.slice(2);if(d.startsWith('0'))d='234'+d.slice(1);return d}
