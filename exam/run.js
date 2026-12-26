'use strict'
const $=id=>document.getElementById(id),root=$('root'),ask=$('ask'),native=window.ExamAndroid
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const key='englishbek.mock.01', names=['Listening','Reading','Writing','Speaking'], groups=[L,R,W,S],minutes=[45,60,60],letters='ABCDEFGHIJ'
const icons=['M3 16v-5a9 9 0 0118 0v5M3 13h5v8H5q-2 0-2-2zM21 13h-5v8h3q2 0 2-2z','M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15','M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4M13 21h9','M9 5a3 3 0 016 0v7a3 3 0 01-6 0zM5 10v2a7 7 0 0014 0v-2M12 19v4']
let d=JSON.parse(localStorage.getItem(key)||'null')||{history:[]},mode='home',audio=null,stream,rec,playing=false,urls=[],timeout,automatic=false
function save(){try{localStorage.setItem(key,JSON.stringify(d))}catch{notice('Xotira to‘ldi. Javoblar saqlanmadi.')}}
function notice(msg){$('notice').textContent=msg;clearTimeout(timeout);timeout=setTimeout(()=>$('notice').textContent='',4500)}
function confirmDo(msg,fn){ask.querySelector('p').textContent=msg;$('yes').onclick=()=>{ask.close();fn()};ask.showModal()}
const btn=(t,fn,c='')=>`<button class="${c}" onclick="${fn}">${t}</button>`
const hdr=t=>`<header>${btn('‹ Ortga','back()')}<b>${t}</b><time id="clock"></time></header>`
function show(s){root.innerHTML=s;scrollTo(0,0)}
function back(){
 if(ask.open){ask.close();return}
 if(mode==='home'){if(native)native.exit();else location.href='../index.html#kurs';return}
 if(playing==="saving")return; if(playing)return confirmDo('Yozuv to‘xtaydi. Keyin shu savoldan davom etasizmi?',()=>{if(playing==='rec'){if(native)native.stop();else{rec.onstop=null;rec.stop()}}playing=false;home()})
 if(mode==='test')return confirmDo('Bosh sahifaga qaytasizmi? Taymer davom etadi.',home)
 home()
}
function stopMedia(){
 if(audio){audio.pause();audio=null}
 stream?.getTracks().forEach(t=>t.stop());stream=null
 if(native)native.stopPlay()
 urls.forEach(u=>URL.revokeObjectURL(u));urls=[]
}
function home(){
 stopMedia();automatic=false;mode='home'
 const active=d.active
 show(hdr('Englishbek')+`<section class="hero"><div class="tag">Mock 01　 /　 B1 · B2 · C1</div><h1>Multilevel imtihon</h1><p>70 ta savol · 3 ta yozma ish · 8 ta og‘zaki topshiriq</p>
 ${active?btn(names[d.s]+' · Davom etish','resume()','go'):btn('To‘liq sinovni boshlash →','begin(0,true)','go')}
 ${d.done?.length?btn('Natijalar','results()'):''}</section>
 <h2>Alohida mashq</h2><div class="grid">${names.map((n,i)=>`<button onclick="begin(${i},false)"><div class="row"><svg viewBox="0 0 24 24"><path d="${icons[i]}"/></svg><span>0${i+1}</span></div><strong>${n}</strong><small>${['6 qism · 45 daq','5 qism · 60 daq','3 matn · 60 daq','4 qism · mikrofon'][i]}</small></button>`).join('')}</div>
 <details><summary>Imtihon tartibi va maxfiylik</summary><p>Yozma bosqich 2 soat 45 daqiqa. Har bo‘limda alohida taymer ishlaydi. Listening audiosi ikki marta yangraydi. Speaking’da savollar ekranda chiqadi. Mikrofon faqat javob paytida yozadi.</p><p>Javoblaringiz va ovozingiz shu qurilmada qoladi. Yangi sinov avvalgi javoblarni almashtiradi. Bu umumiy qurilma bo‘lsa, yakunda ma’lumotlaringizni o‘chiring.</p><p>Mustaqil mashq. Rasmiy sertifikat berilmaydi. Yozish va gapirishni o‘zingiz yoki ustozingiz baholaydi.</p></details>
 ${d.history.length?'<h2>Oxirgi natijalar</h2>'+d.history.map(h=>'<article>'+esc(h)+'</article>').join(''):''}
 ${d.a?btn('Natijalar va yozuvlarni o‘chirish','erase()'):''}`)
}
function erase(){confirmDo('Barcha sinov javoblari, tarix va yozuvlar o‘chirilsinmi?',async()=>{await clearAudio();d={history:[]};save();home()})}
function begin(s,full){
 confirmDo((full?'To‘liq sinov':names[s])+' boshlansinmi? '+(d.a?'Oldingi javob va yozuvlar o‘chadi. ':'')+(s===0?'Ovozni yoqing. ':'')+'Taymer bo‘lim ochilganda boshlanadi.',async()=>{
 await clearAudio();d={full,a:[{},{},{},{}],done:[],history:d.history,id:Date.now(),marks:{},plays:[],flags:{}};start(s)})
}
function start(s){d.s=s;d.p=0;d.active=true;d.end=s<3?Date.now()+minutes[s]*60000:0;save();resume()}
function resume(){mode='test';if(d.s===3)speak();else if(d.end<=Date.now())finish();else render()}
function tick(){
 if(mode!=='test'||!d.active)return
 if(d.s===3&&!['rec','prep'].includes(playing))return
 const left=Math.max(0,Math.ceil((d.end-Date.now())/1000))
 if($('clock')){$('clock').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');$('clock').className=left<=60?'bad':''}
 if(!left){if(ask.open)ask.close();if(d.s===3)stopRecord();else finish()}
}
setInterval(tick,300)
function finish(){
 stopMedia();d.active=false;d.done.push(d.s);save();results()
}
const all=s=>groups[s].flatMap(g=>g.qs)
const norm=v=>String(v||'').trim().toLowerCase().replace(/[.,!?]+$/,'')
const correct=(q,v)=>q.a.split('|').some(a=>norm(a)===norm(v))
const count=s=>Object.values(d.a[s]).filter(x=>String(x).trim()).length
function enter(i,v){d.a[d.s][i]=v;save();if($('filled'))$('filled').textContent=count(d.s);if($('n'+i))$('n'+i).className=v.trim()?'chosen':''}
function goto(p,i){if(audio&&!audio.paused&&d.s===0&&p!==d.p)return notice('Audio tugagach boshqa qismga o‘ting.');d.p=p;save();render();if(i!=null)$('q'+i).scrollIntoView()}
function flag(i){let k=d.s+'-'+i;d.flags[k]=!d.flags[k];$('f'+i).textContent=d.flags[k]?'★':'☆';$('n'+i).textContent=(d.flags[k]?'★':'')+(i+1);save()}
function send(){let n=[35,35,3][d.s]-count(d.s);confirmDo((n?n+' ta javob bo‘sh. ':'')+'Bo‘limni topshirasizmi? Keyin javobni o‘zgartirib bo‘lmaydi.',finish)}
function render(){
 const s=d.s,p=d.p,g=groups[s],a=d.a[s]
 let h=hdr(names[s]+' · '+(p+1)+'/'+g.length)+`<progress max="${g.length}" value="${p+1}"></progress>`
 if(s===2){
 const [num,title,task]=W[p]
 h+=`<div class="chips">${W.map((w,j)=>btn('Task '+w[0],'goto('+j+')',p===j?'chosen':'')).join('')}</div><div class="split"><article class="copy"><h2>${title}</h2>${p<2?mail+'\n\n':''}<b>${task}</b></article><article><p id="words"></p><textarea aria-label="Answer" spellcheck="false" autocorrect="off" autocapitalize="off" oninput="enter(${p},this.value);words()" placeholder="Write your answer here…">${esc(a[p])}</textarea></article></div>`
 }else{
 const item=g[p],base=g.slice(0,p).reduce((n,x)=>n+x.qs.length,0)
 let idx=0
 h+=`<details><summary>Savollar · <span id="filled">${count(s)}</span> / 35</summary><div class="chips">${g.map((x,j)=>x.qs.map(()=>{let k=idx++;return '<button id="n'+k+'" class="'+(a[k]?.trim()?'chosen':'')+'" onclick="goto('+j+','+k+')">'+(d.flags[s+'-'+k]?'★':'')+(k+1)+'</button>'}).join('')).join('')}</div></details>
 <div class="split"><article class="pane"><div class="tag">Part ${p+1} · ${base+1}–${base+item.qs.length}</div><h2>${item.title}</h2>
 ${s===0?'<div id="player"></div>':''}<div class="copy">${item.body}</div>
 ${s===0&&p===3?'<div class="map">'+Array.from('ABCD✤EFGH').map(c=>'<b>'+c+'</b>').join('')+'</div><center>↑ Entrance</center>':''}
 ${item.qs[0].o.length>4&&!(s===0&&p===3)?item.qs[0].o.map((o,i)=>'<p><b class="ok">'+letters[i]+'</b>　'+o+'</p>').join(''):''}</article><div>`
 h+=item.qs.map(({q,o},j)=>{
 const i=base+j,v=a[i]||''
 return `<article id="q${i}"><div class="row"><b class="ok">Q${i+1}</b><button aria-label="Belgilash" id="f${i}" onclick="flag(${i})">${d.flags[s+'-'+i]?'★':'☆'}</button></div><p>${!s&&!p?'':q}</p>`+
 (!o.length?`<input aria-label="Answer ${i+1}" autocomplete="off" spellcheck="false" value="${esc(v)}" oninput="enter(${i},this.value)">`:o.length>4?`<select aria-label="Match ${i+1}" onchange="enter(${i},this.value)"><option value="">Tanlang</option>${o.map((x,k)=>'<option value="'+esc(x)+'" '+(x===v?'selected':'')+'>'+letters[k]+(x===letters[k]?'':' · '+x)+'</option>').join('')}</select>`:o.map((x,k)=>`<label><input type="radio" name="q${i}" ${v===x?'checked':''} value="${esc(x)}" onchange="enter(${i},this.value)">${letters[k]}. ${x}</label>`).join(''))+'</article>'}).join('')+'</div></div>'
 }
 show(h+'<footer>'+ (p?btn('‹ Oldingi','goto('+(p-1)+')'):'')+btn('Topshirish','send()',p===g.length-1?'go':'')+(p<g.length-1?btn('Keyingi ›','goto('+(p+1)+')','go'):'')+'</footer>')
 if(s===2)words();if(!s)player();tick()
}
function words(){const n=wc(d.a[2][d.p]),[,,,lo,hi]=W[d.p];$('words').textContent=n+' so‘z · Tavsiya '+(lo===hi?'≈50':lo+'–'+hi)}
const wc=v=>v?.trim().split(/\s+/).filter(Boolean).length||0
function player(){
 const n=d.plays[d.p]||0
 $('player').innerHTML=audio&&!audio.paused?'<progress id="ap"></progress><p>Audio · '+(n+1)+' / 2</p>':n>=2?'<p class="ok">✓ 2 / 2</p>':btn('▶ Tinglash · '+(n+1)+' / 2','listen()','go')
}
function listen(){
 let p=d.p;if((d.plays[p]||0)>=2)return
 const t=audio=new Audio('l'+p+'.mp3')
 t.onloadedmetadata=()=>{if(d.position?.[p])t.currentTime=d.position[p]}
 t.ontimeupdate=()=>{if(audio!==t)return;if(!d.position)d.position={};if(Math.floor(t.currentTime)!==d.position[p]){d.position[p]=Math.floor(t.currentTime);save()}if($('ap')&&t.duration)$('ap').value=t.currentTime/t.duration}
 t.onended=()=>{if(t!==audio)return;if(d.position)d.position[p]=0;d.plays[p]=(d.plays[p]||0)+1;save();audio=null;player();if(d.plays[p]<2)listen()}
 t.play().then(player).catch(()=>{if(t===audio){audio=null;player();notice('Ovozni yoqib qayta urinib ko‘ring.')}})
}
function db(op,k,v){
 return new Promise((resolve,reject)=>{
 let r=indexedDB.open('englishbek-exam-audio',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('recordings')
 r.onerror=()=>reject(r.error)
 r.onsuccess=()=>{let b=r.result,t=b.transaction('recordings','readwrite'),st=t.objectStore('recordings')
 let req=op==='clear'?st.clear():op==='get'?st.get(k):st.put(v,k)
 t.oncomplete=()=>{resolve(req.result);b.close()};t.onabort=()=>reject(t.error)}
 })
}
async function clearAudio(){stopMedia();if(native)native.clear();else try{await db('clear')}catch{notice('Brauzer xotirasiga kirish imkoni yo‘q.')}}
function speak(){
 const p=d.p,[part,secs,q]=S[p]
 show(hdr('Speaking · '+(p+1)+'/8')+`<article><div class="tag">Part ${part} · ${secs} s</div>
 ${p>=3&&p<7?'<img src="study.png" alt="Studying alone and in a group">':''}
 <h2 class="copy">${q}</h2>
 ${p===7?'<div class="cols"><p>FOR<br>• Teamwork skills<br>• Shared knowledge<br>• Real workplace experience</p><p>AGAINST<br>• Unequal effort<br>• Conflicting schedules<br>• Unfair marks</p></div>':''}
 ${d.full?'<small>Ovozli savoldan so‘ng yozuv avtomatik boshlanadi. 2 va 3-qismlarda 60 soniya tayyorgarlik beriladi.</small>':'<audio controls preload="none" src="s'+p+'.mp3"></audio>'}</article><footer id="record"></footer>`)
 $('record').innerHTML=btn(d.full?'▶ Tinglash va javob berish':p>=6?'60 s tayyorlanish':'● Javob yozish','prepare()','go')+btn('O‘tkazish','skip()')
}
function skip(){confirmDo('Savolni javobsiz o‘tkazasizmi?',()=>advance(false))}
async function prepare(){
 if(playing)return
 document.querySelector('audio')?.pause()
 try{
 if(native&&!native.allowed()){native.request();notice('Mikrofonga ruxsat bering, so‘ng yana bosing.');return}
 if(!native&&!stream){await db('get',0);stream=await navigator.mediaDevices.getUserMedia({audio:true})}
 if(mode!=='test'){stopMedia();return}
 if(d.full){
 automatic=true
 playing='prompt'
 $('record').innerHTML='<b>Savolni tinglang…</b>'+btn('Savolni o‘tkazish','afterPrompt()')
 const clip=audio=new Audio('s'+d.p+'.mp3')
 clip.onended=afterPrompt
 clip.play().catch(()=>{if(clip===audio){automatic=false;playing=false;stopMedia();speak();notice('Davom etish uchun qayta bosing.')}})
 }else afterPrompt()
 }catch{failMic()}
}
function afterPrompt(){
 if(audio){audio.pause();audio=null}
 if(d.p>=6){playing='prep';d.end=Date.now()+60000;$('record').innerHTML=btn('Tayyorman · Boshlash','recordNow()','go');tick()}else recordNow()
}
function failMic(){playing=false;stopMedia();speak();notice('Mikrofon yoki xotira ishlamadi. Ruxsatlarni tekshirib qayta urining.')}
function recordNow(){
 try{
 if(native){if(!native.record(d.p))throw Error()}
 else{
 let chunks=[];rec=new MediaRecorder(stream)
 rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 rec.onstop=async()=>{try{if(!chunks.length)throw Error();await db('put',d.p,new Blob(chunks,{type:rec.mimeType}));advance(true)}catch{failMic()}}
 rec.start()
 }
 playing='rec';d.end=Date.now()+S[d.p][1]*1000;$('record').innerHTML='<b class="bad">● Yozilmoqda</b>'+btn('Tugatish','stopRecord()');tick()
 }catch{failMic()}
}
function stopRecord(){
 if(playing==='prep')return recordNow()
 if(playing!=='rec')return
 playing='saving'
 if(native){if(native.stop())advance(true);else failMic()}else rec.stop()
}
function advance(ok){
 if(ask.open)ask.close()
 playing=false;if(!automatic||d.p===7)stopMedia();if(ok)d.a[3][d.p]='saved'
 if(d.p===7)finish();else{d.p++;save();speak();if(automatic)prepare()}
}
window.interrupted=()=>{if(playing){automatic=false;playing=false;stopMedia();speak();notice('Yozuv to‘xtadi. Savolga qayta javob bering.')}}
async function replay(i){
 if(native)return native.play(i)
 try{const u=URL.createObjectURL(await db('get',i));urls.push(u);$('clip'+i).src=u;await $('clip'+i).play()}catch{notice('Yozuv topilmadi.')}}
const criteria=[['Vazifadagi barcha bandlarga javob','Uslub va mantiqiy bog‘lanish','So‘z boyligi va aniqlik','Grammatika va imlo'],['Savolga mos, asoslangan fikr','Ravonlik va bog‘lanish','Lug‘at va grammatika','Talaffuz va tushunarlilik']]
function score(s){
 if(s<2){
 let n=all(s).filter((q,i)=>correct(q,d.a[s][i])).length
 return Math.round(n<10?n*3.7:n<18?38+(n-10)*12/7:n<28?51+(n-18)*13/9:65+(n-28)*10/7)
 }
 if(!count(s))return 0
 const arr=criteria[s-2].map((_,j)=>d.marks[s+'-'+j])
 return arr.every(v=>v!=null&&v!=='')?Math.round(arr.reduce((t,x)=>t+Number(x),0)*75/20*count(s)/groups[s].length):null
}
function update(){
 let total=0,ready=d.done.length===4
 for(const s of d.done){
 const v=score(s);if(v==null)ready=false;else total+=v
 $('score'+s).textContent=v==null?'Baholang':v+' / 75'
 }
 const avg=Math.round(total/4),level=avg>=65?'C1':avg>=51?'B2':avg>=38?'B1':'B1 dan quyi'
 $('avg').textContent=ready?level+' · '+avg+' / 75':d.done.length===4?'Baholashni yakunlang':'Bo‘lim natijalari'
 if(d.done.every(s=>score(s)!=null)&&(!d.full||ready)){
 let row=new Date(d.id).toLocaleString('uz-UZ')+' · '+(ready?level+' '+avg+' · ':'')+d.done.map(s=>names[s]+' '+score(s)).join(' / ')
 if(d.logged)d.history.shift()
 d.history.unshift(row);d.history=d.history.slice(0,8);d.logged=true
 }
 save()
}
function mark(k,v){d.marks[k]=v;update()}
function results(){
 mode='results';stopMedia()
 let h=hdr('Tahlil')+`<section class="hero"><div class="tag">Taxminiy natija</div><h2 id="avg"></h2><small>B1 38–50　 B2 51–64　 C1 65–75</small></section>`
 if(d.active)h+=btn('Davom etish','resume()','go')
 else if(d.full&&d.s<3)h+=btn(names[d.s+1]+' bo‘limini boshlash →','start('+(d.s+1)+')','go')
 for(const s of d.done){
 h+=`<article><div class="row"><b>${names[s]}</b><b class="ok" id="score${s}"></b></div>`
 if(s<2){
 const qs=all(s);h+='<p>'+qs.filter((q,i)=>correct(q,d.a[s][i])).length+' / 35 to‘g‘ri · '+(35-count(s))+' ta bo‘sh</p>'
 let i=0
 groups[s].forEach((g,p)=>{
 h+='<details><summary>'+(p+1)+' · '+g.title+'</summary><p class="copy">'+g.body+'</p>'+(s?'':'<audio controls preload="none" src="l'+p+'.mp3"></audio><p class="copy">'+scripts[p]+'</p>')
 for(let q of g.qs){
 const v=d.a[s][i++],ok=correct(q,v)
 h+='<p><b>'+i+'. '+q.q+'</b><br><span class="'+(ok?'ok':'bad')+'">'+(ok?'✓ ':'✕ ')+esc(v||'—')+'</span>'+(ok?'':' → '+q.a.replaceAll('|',' / '))+'</p>'}
 h+='</details>'})
 }else{
 groups[s].forEach((q,i)=>{
 const v=d.a[s][i]
 h+='<details><summary>'+q[0]+' · '+(s===2?q[1]+' · '+wc(v)+' so‘z':v?'Yozuv '+(i+1):'Javobsiz')+'</summary><p class="copy">'+q[2]+'</p>'
 if(s===2){let n=wc(v);h+='<p class="copy">'+esc(v)+'</p><small>'+(n<(i?W[i][3]:45)?'Fikrni misol bilan kengaytiring.':n>(i?W[i][4]:55)?'Ortiqcha tafsilotlarni qisqartiring.':'Hajmi mos.')+' Tavsiya '+(i?W[i][3]+'–'+W[i][4]:'≈50')+' so‘z.</small>'}
 else if(v)h+=btn('▶ Eshitish','replay('+i+')')+(native?btn('To‘xtatish','native.stopPlay()'):'<audio id="clip'+i+'" controls></audio>')
 h+='</details>'})
 if(count(s))h+='<p>O‘zingiz yoki ustoz bilan baholang</p><small>0 — bajarilmagan · 1 — juda zaif · 2 — tez-tez xato · 3 — tushunarli · 4 — aniq va izchil · 5 — erkin va puxta</small>'+criteria[s-2].map((t,j)=>{let k=s+'-'+j;return `<p>${t}<select onchange="mark('${k}',this.value)"><option value="">Tanlang</option>${[0,1,2,3,4,5].map(x=>'<option '+(d.marks[k]==x&&d.marks[k]!==''?'selected':'')+'>'+x+'</option>').join('')}</select></p>`}).join('')
 }
 h+='</article>'
 }
 show(h+'<small>Mustaqil mashq uchun hisob. Listening va Reading taxminiy oraliqlar asosida hisoblanadi. Writing va Speaking uchun mezonlar o‘rtachasi bajarilgan topshiriqlar ulushiga ko‘paytiriladi. Rasmiy Rasch bahosi emas.</small>');update()
}
home()
