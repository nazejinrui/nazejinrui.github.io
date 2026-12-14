import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const source=readFileSync(new URL("../assets/js/map.js",import.meta.url),"utf8");
// Run production URL handling with a minimal history, without starting the map UI.
const main=/\binit\(\);\s*$/;
assert.match(source,main);
const location={hash:"",pathname:"/",search:""};
const update=(_,__,path)=>{location.hash=new URL(path,"https://example.test").hash};
const map=runInNewContext(source.replace(main,'')+'\n'+
  'model={categories:[{id:"math"},{id:"tools"}],bookSpreadPreview:{entries:[{key:"genji",id:43},{key:"edo-print",title:"Edo printing"}]}};'+
  'byId=new Map([[43,{id:43,categories:["math"],region:"japan"}],[20,{id:20,categories:["tools"]}]]);'+
  'searchIndex.set(43,"pythagoras");'+
  '({state,url,readURL,detailStory});',
  {URLSearchParams,location,history:{pushState:update,replaceState:update},document:{getElementById:()=>null},matchMedia:()=>({matches:false})});
const check=(category="all",id=null,timeline="standard",q="",expected="",japanOnly=false)=>{
  Object.assign(map.state,{category,id,timeline,q,japanOnly});
  map.url();
  assert.equal(location.hash,expected);
  Object.assign(map.state,{category:"all",id:null,timeline:"standard",q:"",japanOnly:false});
  map.readURL();
  assert.deepEqual([map.state.category,map.state.id,map.state.timeline,map.state.q,map.state.japanOnly],[category,id,timeline,q,japanOnly]);
};
check();
check("all",43,"standard","","#story-43");
check("math",null,"standard","","#category-math");
check("math",43,"standard","","#category=math&story=43");
check("math",20,"standard","","#category=math&story=20");
check("math",43,"japan","pythagoras","#view=japan&q=pythagoras&category=math&story=43");
check("all",null,"standard","","#region=japan",true);
check("math",43,"japan","pythagoras","#view=japan&region=japan&q=pythagoras&category=math&story=43",true);
location.hash="#region=japan&story=20";
map.readURL();
assert.equal(map.state.id,null);
location.hash="#story-999";
map.readURL();
assert.equal(map.state.id,null);
location.hash="#view=japan&region=japan&q=pythagoras&category=math&story=43&tag-story=edo-print";
map.readURL();
assert.equal(map.state.id,43);
assert.equal(map.state.category,"math");
assert.equal(map.state.japanOnly,true);
assert.equal(map.state.q,"pythagoras");
assert.equal(map.detailStory().title,"Edo printing");
map.url();
assert.equal(location.hash,"#view=japan&region=japan&q=pythagoras&category=math&story=43&tag-story=edo-print");
location.hash="#tag-story=unknown";
map.readURL();
assert.equal(map.detailStory(),undefined);
console.log("Story URL round trips passed.");
