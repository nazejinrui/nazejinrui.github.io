import {readFileSync,writeFileSync,readdirSync,existsSync} from "node:fs";
const root=new URL("../",import.meta.url);
const file=new URL("people.html",root);
const raw=readFileSync(file,"utf8"), newline=raw.includes("\r\n")?"\r\n":"\n";
const books=JSON.parse(readFileSync(new URL("data/books.json",root),"utf8"));
const data=JSON.parse(readFileSync(new URL("data/data.json",root),"utf8"));
const slugs=readdirSync(root).filter(x=>/^person-.+\.html$/.test(x)).map(x=>x.slice(7,-5));
const portraits=new Map();
for(const slug of slugs){
 const page=readFileSync(new URL("person-"+slug+".html",root),"utf8");
 const src=page.match(/<figure class="person-portrait"><img src="([^"]+)"/)?.[1];
 if(!src||!src.replace(/^\//,"").startsWith("assets/images/people/portrait-")||!existsSync(new URL(src.replace(/^\//,""),root)))throw Error("Missing dedicated portrait "+slug);
 const mapPerson=data.peopleCards[slug];
 if(mapPerson&&mapPerson.portrait?.replace(/^\//,"")!==src.replace(/^\//,""))throw Error("Map portrait mismatch "+slug);
 portraits.set(slug,src);
}
const icon=label=>'<span class="people-book-icon" title="'+label+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 6.5C9.5 4.8 6 4.5 2.5 5.4v13.1c3.5-.9 7-.6 9.5 1.1 2.5-1.7 6-2 9.5-1.1V5.4C18 4.5 14.5 4.8 12 6.5Zm0 0v13.1"/></svg><span class="people-book-sr">'+label+'</span></span>';
// People whose existing profiles cover natural-science observation, experimentation,
// physical laws, or applications to medicine/agriculture, including cross-disciplinary
// natural scientists whose current articles focus on mathematics (Archimedes,
// Descartes, Pascal; see https://mathshistory.st-andrews.ac.uk/Biographies/).
// Retain the original
// history categories: a person may appear in more than one category.
const sciencePeople=new Set([
 "hiraga-gennai","mary-anning","archimedes","eratosthenes","al-tusi",
 "descartes","pascal","galileo","kepler","newton","robert-hooke","leeuwenhoek",
 "chladni","faraday","pasteur","maxwell","hertz","einstein","robert-boyle",
 "copernicus","ibn-al-haytham","mendel","darwin","leonardo-da-vinci",
 "nightingale","aoki-konyo","edward-morse"
]);
const seen=new Set();let hasBooks=0;
const html=raw.replaceAll("\r\n","\n").replace(/<li\b([^>]*)><a class="person-card guide-row" href="person-([^"]+)\.html">[\s\S]*?<\/a><\/li>/g,(row,attrs,slug)=>{
 if(!portraits.has(slug)||seen.has(slug))throw Error("Unknown or duplicate person "+slug);
 seen.add(slug);
 let out=row.replace(/<li\b[^>]*>/,'<li'+attrs.replace(/\sdata-has-book\b/g,'')+(books.some(b=>b.personSlug===slug)?' data-has-book':'')+'>');
 if(sciencePeople.has(slug)){
  if(!/data-categories="[^"]+"/.test(out))throw Error("Missing categories "+slug);
  out=out.replace(/data-categories="([^"]+)"/,(_,value)=>{
   const categories=new Set(value.split(/\s+/).filter(Boolean));
   categories.add("science");
   return 'data-categories="'+[...categories].join(" ")+'"';
  });
 }
 out=out.replace(/(<img class="person-thumb" src=")[^"]+(")/,'$1'+portraits.get(slug)+'$2');
 out=out.replace(/\s*<span class="people-book-icon"[^>]*><svg[\s\S]*?<\/svg><span class="people-book-sr">[^<]*<\/span><\/span>/g,'');
 const list=books.filter(b=>b.personSlug===slug);
 if(list.length){
  hasBooks++;
  const free=list.some(b=>b.access==="free"),paid=list.some(b=>b.access==="paid");
  out=out.replace("</small>",' '+icon(free&&paid?"無料・有料絵本あり":free?"無料絵本あり":"有料絵本あり")+"</small>");
 }
 return out;
});
if(seen.size!==slugs.length)throw Error("Directory count differs: "+seen.size+" / "+slugs.length);
if([...sciencePeople].some(slug=>!seen.has(slug)))throw Error("Missing science category person");
const out=newline==="\n"?html:html.replaceAll("\n","\r\n");
if(process.argv.includes("--check")&&out!==raw)throw Error("Stale directory portraits, categories or book badges");
if(!process.argv.includes("--check")&&out!==raw)writeFileSync(file,out);
console.log("Verified "+seen.size+" portrait cards and "+hasBooks+" book filters.");
