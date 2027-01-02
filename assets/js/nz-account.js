/* Account identity is only derived from the official Firebase Auth SDK; a hint is
   used just to avoid loading third-party code for visitors who never signed in. */
const SITE = 'https://nazejinrui.github.io';
const WORKER = 'https://nazejinrui-newton-live.itzukan-official.workers.dev';
const SDK = 'https://www.gstatic.com/firebasejs/11.10.0/';
const HINT = 'nz.account.used.v1';
const PRODUCTS = new Set(['newton-01','eratosthenes-01','pasteur-01','mendel-01','narmer-king-01','galilean-myths-01','persephone-seasons-01','faraday-experiment']);
const here = location.pathname;
const authPage = here === '/login.html' || here === '/account.html';
const status = document.getElementById('site-account-status');
const button = document.getElementById('site-google-login');
const logout = document.getElementById('site-logout');
let auth = null, sdk = null, busy = false;
function hint(value){try{if(value===undefined)return localStorage.getItem(HINT)==='1'; if(value)localStorage.setItem(HINT,'1');else localStorage.removeItem(HINT);}catch{}return false;}
function message(value){if(status)status.textContent=value;}
function verified(user){return Boolean(user?.uid && user.emailVerified && user.providerData?.some(p=>p.providerId==='google.com'));}
function initials(name,email){
  const source=String(name||'').trim()||String(email||'').split('@')[0];
  const words=(source.normalize('NFKC').match(/[\p{L}\p{N}]+/gu)||[]);
  const letters=words.length>1?[...words[0]][0]+[...words[words.length-1]][0]:[...(words[0]||'')].slice(0,2).join('');
  return [...letters.toUpperCase()].slice(0,2).join('')||'\u2713';
}
function setHeader(user){
  const signed=verified(user), a=document.querySelector('.site-nav-account');
  if(!a)return;
  a.href=signed?'/account.html':'/login.html';
  a.setAttribute('aria-label',signed?'マイページ（ログイン中）':'ログイン');
  const label=a.querySelector('.site-nav-account-label');
  if(label)label.textContent=signed?'ログイン中':'ログイン';
  a.querySelector('.site-nav-initials')?.remove();
  if(signed){const badge=document.createElement('span');badge.className='site-nav-initials';badge.setAttribute('aria-hidden','true');badge.textContent=initials(user.displayName,user.email);a.prepend(badge);}
  a.classList.toggle('is-logged-in',signed);
}
function destination(){
  const q=new URLSearchParams(location.search);
  const next=q.get('next'), product=q.get('product');
  if(next==='book'&&PRODUCTS.has(product))return {next:'book',product};
  if(next==='books')return {next:'books'};
  return {next:'home'};
}
function post(route,fields){
  const form=document.createElement('form');form.method='POST';form.action=WORKER+route;
  for(const [name,value] of Object.entries(fields)){const input=document.createElement('input');input.type='hidden';input.name=name;input.value=value;form.append(input);}
  document.body.append(form);form.submit();
}
async function handoff(user,dest){
  if(!verified(user))throw Error('verified');
  const token=await user.getIdToken();
  // Token is transmitted only in top-level HTTPS POST body to our existing Worker.
  post('/site-session',{id_token:token,...dest});
}
function setAccount(user){
  const yes=verified(user);
  const icon=document.querySelector('.account-person-icon');
  if(icon){let badge=icon.querySelector('.account-initials');if(!badge){badge=document.createElement('span');badge.className='account-initials';icon.append(badge);}badge.hidden=!yes;badge.textContent=yes?initials(user.displayName,user.email):'';icon.classList.toggle('is-logged-in',yes);}
  document.getElementById('account-signed-in')?.toggleAttribute('hidden',!yes);
  document.getElementById('account-signed-out')?.toggleAttribute('hidden',yes);
  if(here==='/account.html')message(yes?'ログインしています':'ログインすると、マイページを使えます。');
}
async function init(){
  if(!authPage&&!hint())return;
  try{
    const res=await fetch(WORKER+'/site-login-config',{mode:'cors',credentials:'omit',cache:'no-store',referrerPolicy:'origin'});
    if(!res.ok)throw Error('config');
    const config=await res.json();
    if(config?.projectId!=='nazejinrui-newton-auth'||config.authDomain!=='nazejinrui-newton-auth.firebaseapp.com')throw Error('project');
    const [app,mod]=await Promise.all([import(SDK+'firebase-app.js'),import(SDK+'firebase-auth.js')]);sdk=mod;
    auth = mod.getAuth(app.initializeApp(config));await mod.setPersistence(auth,mod.browserLocalPersistence);
    mod.onIdTokenChanged(auth,user=>{
      if(verified(user))hint(true);else hint(false);
      setHeader(user);setAccount(user);
      if(button){button.disabled=false;message('');}
      // An explicit account click that requires paid library/product access can
      // refresh the Worker session without soliciting Google credentials again.
      if(button&&verified(user)&&!busy){busy=true;handoff(user,destination()).catch(()=>{busy=false;message('ログインの確認に失敗しました。もう一度お試しください。');});}
    },()=>{message('ログイン状態を確認できませんでした。');if(button)button.disabled=true;});
    if(button)button.addEventListener('click',async()=>{
      if(busy)return;busy=true;button.disabled=true;message('Googleの画面でログインしてください。');
      try{
        const provider=new mod.GoogleAuthProvider();const {user}=await mod.signInWithPopup(auth,provider);
        if(!verified(user))throw Error('verified');
        hint(true);await handoff(user,destination());
      }catch(e){busy=false;button.disabled=false;message(e.code==='auth/popup-blocked'?'ポップアップを許可して、もう一度お試しください。':'ログインできませんでした。もう一度お試しください。');}
    });
    if(logout)logout.addEventListener('click',async()=>{if(busy)return;busy=true;try{await mod.signOut(auth);hint(false);post('/site-logout',{});}catch{busy=false;message('ログアウトできませんでした。もう一度お試しください。');}});
    document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0||!verified(auth?.currentUser))return;let url;try{url=new URL(a.href)}catch{return}if(url.origin!==WORKER||url.pathname!=='/book')return;const product=url.searchParams.get('product');const dest=PRODUCTS.has(product)?{next:'book',product}:{next:'books'};e.preventDefault();if(busy)return;busy=true;handoff(auth.currentUser,dest).catch(()=>{busy=false;location.assign(url.href);});});
  }catch{message('ログインの準備ができませんでした。時間をおいてお試しください。');if(button)button.disabled=true;}
}
init();
