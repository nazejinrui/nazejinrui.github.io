import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import vm from 'node:vm';

const source=readFileSync(new URL('../assets/js/nz-account.js',import.meta.url),'utf8');
const worker='https://nazejinrui-newton-live.itzukan-official.workers.dev';
// Only local test data. Simulate SDK resolution and real delegated click handler;
// no network, cookies, real Firebase token, or payment.
async function fixture({signed=true,pathname='/book-faraday-experiment.html',search='',login=false}={}){
  let listener=null, posted=null, fallback=null;
  const user={uid:'local-test',emailVerified:true,providerData:[{providerId:'google.com'}],getIdToken:async()=> 'local-test-token'};
  const auth={currentUser:signed?user:null};
  const nodes=()=>({append(){},prepend(){},querySelector(){return null},setAttribute(){},classList:{toggle(){}},addEventListener(){}});
  const document={
    getElementById(id){return login&&id==='site-google-login'?nodes():null},
    querySelector(){return null},createElement(tag){
      let n=nodes();
      if(tag==='form'){n.fields={};n.append=input=>{n.fields[input.name]=input.value};n.submit=()=>{posted={route:n.action,fields:n.fields}}}
      return n
    },body:{append(){}},addEventListener(name,fn){if(name==='click')listener=fn}
  };
  const mockImport=async path=>path.endsWith('firebase-app.js')?{initializeApp:()=>({})}:{getAuth:()=>auth,setPersistence:async()=>{},browserLocalPersistence:{},onIdTokenChanged(a,fn){fn(auth.currentUser)}};
  const context={document,location:{pathname,search,assign:(url)=>{fallback=url}},localStorage:{getItem:()=> '1',setItem(){},removeItem(){}},URL,URLSearchParams,fetch:async()=>({ok:true,json:async()=>({projectId:'nazejinrui-newton-auth',authDomain:'nazejinrui-newton-auth.firebaseapp.com'})}),mockImport};
  vm.createContext(context);
  await vm.runInContext(source.replaceAll('import(SDK+','mockImport(SDK+'),context);
  await new Promise(resolve=>setImmediate(resolve));
  return {async click(product){let prevented=false;listener({target:{closest:()=>({href:worker+'/book'+(product?'?product='+product:'')})},button:0,preventDefault(){prevented=true}});await new Promise(resolve=>setImmediate(resolve));return {prevented,posted,fallback}},get posted(){return posted}};
}
const products=['newton-01','eratosthenes-01','pasteur-01','mendel-01','narmer-king-01','galilean-myths-01','persephone-seasons-01','faraday-experiment'];
for(const product of products){
 let f=await fixture();let result=await f.click(product);assert.equal(result.prevented,true);assert.equal(result.posted.route,worker+'/site-session');assert.equal(result.posted.fields.next,'book');assert.equal(result.posted.fields.product,product);
 f=await fixture({pathname:'/login.html',search:'?next=book&product='+product,login:true});assert.equal(f.posted.fields.next,'book');assert.equal(f.posted.fields.product,product);
 f=await fixture({signed:false});result=await f.click(product);assert.equal(result.prevented,false);assert.equal(result.posted,null);
}
for(const product of ['', 'invalid']){const f=await fixture();const result=await f.click(product);assert.equal(result.posted.fields.next,'books');assert.equal(result.posted.fields.product,undefined)}
// All published /book?product= links must stay in the validated product set.
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()&&!e.name.startsWith('.')&&e.name!=='node_modules'?walk(join(dir,e.name)):e.isFile()&&e.name.endsWith('.html')?[join(dir,e.name)]:[])}
const referenced=new Set();
for(const p of walk(process.cwd())){for(const match of readFileSync(p,'utf8').matchAll(/nazejinrui-newton-live\.itzukan-official\.workers\.dev\/book\?product=([a-z0-9-]+)/g))referenced.add(match[1])}
assert(referenced.has('faraday-experiment'));
for(const product of referenced)assert(products.includes(product),'Missing product route: '+product);
console.log('PASS: signed-in click, signed-out passthrough and post-login product selection for '+products.length+' products; shelf and unknown; all '+referenced.size+' published purchase product IDs');

