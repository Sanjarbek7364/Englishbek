const fs=require('fs'),vm=require('vm'),assert=require('assert');
const code=fs.readFileSync('Englishbek/index.html','utf8');
for(const [,s] of code.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(s);
let data={},callbacks={},user='guest',now=Date.now();
const dummy={append(){},addEventListener(){},querySelectorAll(){return []},querySelector(){return null},children:[],classList:{toggle(_,b){return b}},showModal(){},close(){}};
const ctx={window:{EB:{uid:()=>user}},document:{getElementById:()=>dummy,createElement:()=>({...dummy}),head:dummy,body:dummy,documentElement:dummy,addEventListener(k,f){callbacks[k]=f}},location:{hash:''},MutationObserver:class{observe(){}},localStorage:{getItem:k=>data[k],setItem:(k,v)=>data[k]=v},setInterval(){},Date:class extends Date{constructor(){super(now)}}};
ctx.window.addEventListener=()=>{};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('Englishbek/cloud.js','utf8').split('function englishCoach(').map((v,i)=>i?'function englishCoach('+v:'').join(''),ctx);
const c=ctx.englishCoach({course:[],passedLesson:()=>false});
const read=()=>JSON.parse(data['eb-coach-v2:'+user]);
c.word('tree','daraxt',false);
for(const n of [1,3,7,14]){
 assert.equal(read().review[0].due,new Date(now+86400000*n).toISOString().slice(0,10));
 now+=86400000*n;c.word('tree','daraxt',true,true)
}
assert.equal(read().review.length,0);
c.word('cat','mushuk',false);now+=86400000;c.word('cat','mushuk',false,true);assert.equal(read().review[0].stage,0);
for(let i=0;i<10;i++)c.word('word'+i,'uz',true);
c.listen();c.complete();assert(read().listen&&read().lesson&&read().words.length===10);
user='two';c.listen();assert.equal(read().words.length,0);
now+=86400000;c.complete();assert(!read().listen);
console.log('Scripts, daily tasks, user isolation, day rollover and four review intervals PASS')
