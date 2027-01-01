/* Read-only unit/integration checks for the new companion section. */
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const source=p=>fs.readFileSync(p,'utf8');
let user='guest',saved=new Map(),status={textContent:'',className:''},audioInfo={textContent:'',isConnected:true},button={disabled:false,textContent:''};
const mockCache=new Map();
const cacheStore={async match(k){return mockCache.get(String(k))},async put(k,r){mockCache.set(String(k),r)}};
const location={protocol:'https:',href:'https://example.test/Englishbek/',hash:'#murphy'};
let audioPlayed=false;
const context={
 window:{EB:{uid:()=>user==='guest'?null:user},addEventListener(){},caches:{}},
 document:{addEventListener(){},createElement(tag){return {tag,remove(){},textContent:''}},head:{append(el){if(el.tag==='script'){const name=el.src.replace('./','');vm.runInContext(source(name),context);el.onload()}}}},
 location,URL,console,caches:{async open(){return cacheStore}},fetch:async()=>({ok:true}),Audio:class{constructor(src){assert(src.startsWith('data:audio/mpeg;base64,'))}async play(){audioPlayed=true}pause(){}},
 localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},
 FormData:class{constructor(form){this.form=form}get(k){return this.form.answer}},
 confirm:()=>true
};
vm.createContext(context);
vm.runInContext(source('murphy/data.js'),context);
const lessons=context.window.EBMurphyData;
assert.equal(lessons.length,20);
const unique=new Set();
for(const l of lessons){
 assert.equal(l.type,l.id%2?'grammar':'daily');assert.equal(l.words.length,30);
 assert.equal(l.writing.length,15);assert.equal(l.choice.length,15);assert.equal(l.final.length,30);
 assert.equal(new Set([...l.writing,...l.choice,...l.final].map(q=>q.prompt)).size,60);
 for(const w of l.words){assert(!unique.has(w.en.toLowerCase()));unique.add(w.en.toLowerCase());assert(w.uz)}
 for(const q of [...l.choice,...l.final]){assert.equal(new Set(q.options).size,3);assert(q.correct>=0&&q.correct<3)}
 vm.runInContext(source('murphy/audio-'+String(l.id).padStart(2,'0')+'.js'),context);
 const pack=context.window.EBMurphyAudio[l.id];assert.equal(pack.length,30);
 for(const clip of pack){const bytes=Buffer.from(clip.split(',')[1],'base64');assert(bytes.length>1000);assert(bytes.subarray(0,3).toString()==='ID3'||bytes[0]===255)}
}
assert.equal(unique.size,600);
vm.runInContext(source('murphy/section.js'),context);
const root={isConnected:true,innerHTML:'',querySelector(sel){if(sel==='[data-mu-status]')return status;if(this.innerHTML.includes('data-mu-audioinfo')){if(sel==='[data-mu-audioinfo]')return audioInfo;if(sel==='[data-mu=download]')return button}return null}};
function go(path){location.hash='#murphy'+path;context.window.EnglishbekMurphy.mount(root)}
async function act(action,i){await root.onclick({stopPropagation(){},target:{closest(){return {dataset:{mu:action,index:String(i??'')},disabled:false,isConnected:true}}}})}
function write(answer){root.onsubmit({preventDefault(){},stopPropagation(){},target:{matches:()=>true,answer}})}
const state=()=>JSON.parse(saved.get('eb-murphy-progress-v1:'+user)||'{}');
(async()=>{
 go('');assert.equal((root.innerHTML.match(/class="mu-lesson"/g)||[]).length,20);
 for(const l of lessons){
  go('/'+l.id);assert.equal((root.innerHTML.match(/class="mu-lesson"/g)||[]).length,4);
  go('/'+l.id+'/explain');assert(root.innerHTML.includes('Tushuntirish'));await act('read');
  go('/'+l.id+'/practice/writing');
  for(const q of l.writing){write(q.answers[0].toUpperCase());assert(root.innerHTML.includes('✓ To‘g‘ri!'));await act('next')}
  assert(state()[l.id].writing.done);assert(root.innerHTML.includes('15 / 15'));
  go('/'+l.id+'/practice/choice');
  for(const q of l.choice){await act('pick',q.correct);await act('next')}
  assert(state()[l.id].choice.done);assert(root.innerHTML.includes('15 / 15'));
  go('/'+l.id+'/words/list');assert.equal((root.innerHTML.match(/class="mu-word"/g)||[]).length,30);
  go('/'+l.id+'/words/cards');await act('flip');assert(root.innerHTML.includes(l.words[0].uz));await act('card-next');assert.equal(state()[l.id].card,1);
  go('/'+l.id+'/words/match');for(let i=0;i<30;i++){await act('match-en',i);await act('match-uz',i)}
  assert.equal(state()[l.id].matched.length,30);
  go('/'+l.id+'/final');for(const q of l.final){await act('pick',q.correct);await act('next')}
  assert(state()[l.id].final.done);assert(root.innerHTML.includes('30 / 30'));
  go('/'+l.id);assert(root.innerHTML.includes('4 / 4 bo‘lim yakunlandi'));
 }
 go('/1/words/list');await act('download');assert(mockCache.size===1);await act('audio',0);assert(audioPlayed);
 user='different';go('/1');assert(root.innerHTML.includes('0 / 4 bo‘lim yakunlandi'));user='guest';go('/1');assert(root.innerHTML.includes('4 / 4 bo‘lim yakunlandi'));
 console.log('PASS: all 20 lessons, all 1200 correct answers, all 600 matching pairs, flashcards, user isolation, 600 MP3 payloads and audio download/playback code paths');
 // Service worker: install core, preserve cached audio on activation, use dedicated
 // Murphy pack while offline, and keep old course audio after cache version change.
 const scopes='https://example.test/Englishbek/',stores=new Map(),events={};let offline=false;
 const abs=k=>new URL(typeof k==='string'?k:k.url,scopes).href;
 const response={ok:true,clone(){return this}};
 const caches={async open(name){if(!stores.has(name))stores.set(name,new Map());const m=stores.get(name);return{async addAll(assets){for(const a of assets)m.set(abs(a),response)},async keys(){return [...m.keys()].map(url=>({url}))},async match(k){return m.get(abs(k))},async put(k,v){m.set(abs(k),v)}}},async keys(){return [...stores.keys()]},async delete(n){return stores.delete(n)},async match(k){for(const m of stores.values()){if(m.has(abs(k)))return m.get(abs(k))}}};
 const self={location:{origin:'https://example.test'},registration:{scope:scopes},clients:{async claim(){}},async skipWaiting(){},addEventListener:(n,f)=>events[n]=f};
 vm.runInNewContext(source('sw.js'),{self,caches,URL,Promise,Response:{error:()=>null},fetch:async()=>{if(offline)throw Error('offline');return response}});
 const old=await caches.open('englishbek-v2-runtime');await old.put('./audio-5.js',response);
 const audio=await caches.open('englishbek-murphy-audio-v1');await audio.put('./murphy/audio-01.js',response);await audio.put('./murphy/audio-20.js',response);
 let p;events.install({waitUntil:x=>p=x});await p;events.activate({waitUntil:x=>p=x});await p;
 offline=true;
 const request=async(path,mode='cors')=>{let result;events.fetch({request:{method:'GET',url:abs(path),mode},respondWith:x=>result=x,waitUntil(){}});return result};
 assert(await request('./murphy/audio-01.js'));assert(await request('./murphy/audio-20.js'));assert(await request('./murphy/data.js'));assert(await request('./words.json'));assert(await request('./audio-5.js'));assert(await request('./','navigate'));
 console.log('PASS: PWA offline core, downloaded Murphy audio, legacy audio migration, dictionary JSON and navigation');
})().catch(e=>{console.error(e);process.exitCode=1});
