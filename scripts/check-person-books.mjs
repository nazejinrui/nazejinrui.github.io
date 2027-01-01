import {readFileSync,readdirSync,existsSync} from "node:fs";
import assert from "node:assert/strict";
const root=new URL("../",import.meta.url);
const books=JSON.parse(readFileSync(new URL("data/books.json",root),"utf8"));
let count=0;
for(const file of readdirSync(root).filter(x=>/^person-.+\.html$/.test(x))){
 const slug=file.slice(7,-5), list=books.filter(b=>b.personSlug===slug);
 const html=readFileSync(new URL(file,root),"utf8");
 const cards=html.match(/<section class="person-books"[\s\S]*?<\/section>/g)??[];
 assert.equal(cards.length,Number(list.length>0),file);
 if(!list.length)continue;
 assert.ok(html.indexOf(cards[0])>html.indexOf('<header class="person-hero'),file);
 assert.ok(html.indexOf(cards[0])<html.indexOf('id="person-life"'),file);
 assert.equal((cards[0].match(/class="person-book-card"/g)??[]).length,list.length,file);
 for(const b of list){
  const href='/book-'+b.id+'.html';
  assert.ok(cards[0].includes('href="'+href+'"'),file);
  assert.ok(cards[0].includes('/assets/images/'+b.image),file);
  assert.ok(existsSync(new URL(href.slice(1),root)),href);
  const matches=[...html.matchAll(/href="([^"]+)"/g)].filter(x=>x[1].replace(/^\//,"")===href.slice(1));
  assert.equal(matches.length,1,file+' '+href);
  count++;
 }
}
console.log("Verified "+count+" person-book links, one catalogue card per book.");
