/* Englishbek 2.0 — original English lessons + Deutschbek-style 7-section learning. */
'use strict';
const APP_VERSION=2;
const lessons=window.EB_LESSONS;
const levels=[
 ['A1','Beginner','Boshlang‘ich'],
 ['A2','Elementary','Asosiy'],
 ['B1','Intermediate','O‘rta'],
 ['B2','Upper-intermediate','O‘rtadan yuqori'],
 ['C1','Advanced','Ilg‘or'],
 ['C2','Proficiency','Mukammal']
];
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nav=[['home','Bosh sahifa','home'],['kurs','Darslar','book'],['marra','Marra','flame'],['bozor','Bozor','market'],['reyting','Reyting','rank'],['chat','Chat','chat']];
const icons={
 home:'M3 10l9-7 9 7v10h-6v-6H9v6H3z',book:'M3 4h6a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H3z M21 4h-6a3 3 0 0 0-3 3v14a3 3 0 0 1 3-3h6z',
 flame:'M12 22c-4 0-7-3-7-7 0-3 2-5 4-8 0 3 2 4 3 3-1-4 1-7 3-9 4 5 6 9 5 13 0 4-3 7-8 8z',market:'M4 8h16l1 13H3z M8 9V6a4 4 0 0 1 8 0v2',
 chat:'M4 4h16v13H9l-5 4z M8 9h8 M8 13h5',plans:'M3 6h18v12H3z M3 10h18 M7 14h3',
 bell:'M5 17h14c-2-2-2-4-2-7a5 5 0 0 0-10 0c0 3 0 5-2 7z M10 20a2 2 0 0 0 4 0',
 token:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 8v8 M10 10l2-2',
 speaker:'M4 9h4l5-4v14l-5-4H4z M16 9a4 4 0 0 1 0 6 M19 6a8 8 0 0 1 0 12',
 user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0',
 rank:'M8 21h8 M12 17v4 M7 3h10v7a5 5 0 0 1-10 0z M7 5H3v3a4 4 0 0 0 4 4 M17 5h4v3a4 4 0 0 1-4 4',
};
const icon=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const pageNames={...Object.fromEntries(nav.map(([key,label])=>[key,label])),dars:'Dars',profil:'Profil',tariflar:'Tariflar',qongiroq:'Yangiliklar',admin:'Admin panel'};
const sections=[
 ['grammar','Grammatika va qoida','Mavzuni o‘rganing'],
 ['grammar-test','Grammatika testi','+1 / −1 token'],
 ['vocab','Lug‘at','Tinglash, kartochka, moslash'],
 ['vocab-test','Lug‘at testi','+1 / −1 token'],
 ['reading','Matn va talaffuz','Tinglang va takrorlang'],
 ['listening-test','Tinglash testi','+1 / −1 token'],
 ['final-test','Yakuniy test','+3 / −1 token'],
];
const empty=()=>({name:'',scores:{},tokens:0,gems:0,days:{},total_seconds:0,drafts:{},noticeSeen:false,plan:'free'});
let owner=EB.uid()||'guest', state=empty(), connected=false, authMode='login', busy=false, toastTimer, quizBusy=false, studyPending=0, audioPlayer=null, audioEpoch=0, flashIndex=0, flipped=false, matchState=null, chatRecipient=null;
const keyFor=id=>'englishbek-v2:'+id;
function readState(id){
 try {
   const stored=JSON.parse(localStorage.getItem(keyFor(id)));
   if(stored)return {...empty(),...stored};
   if(id==='guest'){
     const old=JSON.parse(localStorage.getItem('englishbek-v1'));
     if(old)return {...empty(),name:old.name||'',tokens:Math.max(0,old.tokens||0),gems:Math.max(0,old.gems||0),days:old.days||{},scores:Object.fromEntries(Object.entries(old.scores||{}).map(([id,val])=>[id+':grammar',val]))};
   }
 }catch{}
 return empty();
}
state=readState(owner);if(owner==='guest'){state.tokens=0;state.gems=0;state.plan='free'}
function save(){try{localStorage.setItem(keyFor(owner),JSON.stringify(state))}catch{}}
function switchOwner(id){owner=id||'guest';state=readState(owner);if(owner==='guest'){state.tokens=0;state.gems=0;state.plan='free'}studyPending=0;chatRecipient=null}
function notify(message){$('toast').textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',4500)}
function route(){return (location.hash.slice(1)||'home').split('/')}
function dayKey(d=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tashkent',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)}
function streak(){return isAccount()?state.serverStreak||0:0}
function todayTime(){const sec=state.days[dayKey()]||0;return Math.floor(sec/60)+' daq '+(sec%60)+' son'}
const scoreKey=(l,section)=>l.id+':'+section;
const passMark=(l,section='final')=>Math.ceil(l.tests[section].length*.8);
const passed=(l,section='final')=>(state.scores[scoreKey(l,section)]||0)>=passMark(l,section);
const passedCount=()=>lessons.filter(l=>passed(l)).length;
const levelFor=l=>levels.find(it=>it[0]===l.level)||levels[0];
const levelLessons=level=>lessons.filter(l=>l.level===level);
const profileLabel=()=>({...{free:'Bepul',pro:'Pro',plus:'Plus'}})[state.plan]||'Bepul';
const isAccount=()=>owner!=='guest'&&EB.hasSession()&&EB.uid()===owner;
const admin=()=>isAccount()&&EB.admin();
const uuid=()=>crypto.randomUUID?crypto.randomUUID():[4,2,2,2,6].map((n,i)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>x.toString(16).padStart(2,'0')).join('')).join('-');
const heading=(title,description='')=>`<div class="pagehead"><h1>${esc(title)}</h1>${description?'<p>'+esc(description)+'</p>':''}</div>`;
const btn=(href,label,cls='')=>`<a class="btn ${cls}" href="${href}">${label}</a>`;
const bar=(current,max)=>`<div class="bar" role="progressbar" aria-label="Bajarilgan qism" aria-valuenow="${current}" aria-valuemin="0" aria-valuemax="${max}"><span style="width:${Math.min(100,current/Math.max(1,max)*100)}%"></span></div>`;
function logo(extra=''){return `<a class="logo ${extra}" href="#home"><span aria-hidden="true">E</span>Englishbek</a>`}
function header(page){
 document.body.classList.toggle('den',page==='home');
 const active=page==='dars'?'kurs':page;
 $('sidebar').innerHTML=logo()+`<nav aria-label="Asosiy menyu">${nav.map(([key,label,sym])=>`<a class="navlink" href="#${key}" ${key===active?'aria-current="page"':''}><span class="navicon">${icon(sym,18)}</span>${label}</a>`).join('')}</nav><div class="sidebarfoot"><a class="navlink" href="#profil"><span class="navicon">${icon('user')}</span>${isAccount()?'Profil':'Hisobga kirish'}</a>${admin()?'<a class="navlink" href="#admin">Admin panel</a>':''}</div>`;
 $('topbar').innerHTML=logo('mobilelogo')+`<div class="crumb"><span>Englishbek</span><span aria-hidden="true">/</span>${esc(pageNames[page]||'Bosh sahifa')}</div><div class="topactions"><a class="topchip" href="#marra">${icon('flame',16)}<span>${streak()} kun</span></a><a class="topchip" href="#bozor">${icon('token',16)}<span>${state.tokens} token</span></a><a href="#qongiroq" class="iconbutton" aria-label="Yangiliklar">${icon('bell')}${state.noticeSeen?'':'<span class="unread"></span>'}</a><a class="avatar" href="#profil" aria-label="Profil">${esc(state.name?[...state.name][0].toUpperCase():'E')}</a></div>`;
}
function lessonRows(items){return `<div class="lessonlist">${items.map(l=>`<a class="lessonrow" href="#dars/${l.id}"><span class="lessonmark ${passed(l)?'talk':''}">${passed(l)?'✓':String(l.number).padStart(2,'0')}</span><span class="lessonbody"><strong lang="en">${esc(l.title)}</strong><small>${esc(l.subtitle)}${passed(l)?' · Yakunlandi':''}</small></span><span class="duration">${l.minutes} daq</span><span class="rowarrow">›</span></a>`).join('')}</div>`}
function levelCards(){return `<div class="levels">${levels.map(([id,name,uz])=>{let ls=levelLessons(id),count=ls.filter(l=>passed(l)).length;return `<a class="levelcard" href="#kurs/${id}"><div class="levelletter">${id}</div><strong>${name}</strong><small>${uz} · ${ls.length} dars</small>${bar(count,ls.length)}</a>`}).join('')}</div>`}
const dashboard=window.englishHome({lessons,passed,streak,getState:()=>state,bar,esc,mobile:false});
Object.assign(pageNames,dashboard.titles);
installLevelTests({dashboard,pageNames,toast:notify,feedback:()=>{},bank:async()=>{const r=await fetch("./words.json");if(!r.ok)throw Error();return r.json()}});
// R. Murphy: a lazy-loaded independent course shared by web, Android and Windows.
(function installMurphySection(){
  const home=dashboard.pages.home;
  const entry=
    '<a class="mu-home-entry" href="#murphy" style="display:flex;align-items:center;justify-content:space-between;gap:12px;background:linear-gradient(125deg,#173c48,#126651);color:white;border-radius:19px;padding:17px;margin:14px 0;text-decoration:none"><span><strong style="display:block;font-size:20px">R. Murphy</strong><small style="display:block;color:#d1f5e9;margin-top:4px">Grammatika va kundalik ingliz tili · 20 dars</small></span><b aria-hidden="true" style="font-size:25px">›</b></a>';
  dashboard.pages.home=(...args)=>{const html=home(...args),anchor='<a class="banner" href="#lugat">';return html.includes(anchor)?html.replace(anchor,entry+anchor):html+entry};
  pageNames.murphy='R. Murphy';
  const assets=new Map();
  function script(path){
    if(assets.has(path))return assets.get(path);
    const promise=new Promise((resolve,reject)=>{
      const s=document.createElement('script');s.src=path;
      s.onload=resolve;s.onerror=()=>{s.remove();reject(Error('Bo‘lim yuklanmadi.'));};
      document.head.append(s);
    }).catch(err=>{assets.delete(path);throw err});
    assets.set(path,promise);return promise;
  }
  dashboard.pages.murphy=()=>{
    queueMicrotask(async()=>{
      const root=document.getElementById('ebMurphy');if(!root)return;
      try{
        if(!window.EBMurphyData)await script('./murphy/data.js');
        if(!window.EnglishbekMurphy)await script('./murphy/section.js');
        if(root.isConnected&&location.hash.startsWith('#murphy'))window.EnglishbekMurphy.mount(root);
      }catch{if(root.isConnected)root.innerHTML='<p>R. Murphy bo‘limini ochib bo‘lmadi. Internetga ulanib qayta urinib ko‘ring.</p><a href="#home">Bosh sahifa</a>';}
    });
    return '<section id="ebMurphy" aria-live="polite"><p>R. Murphy yuklanmoqda…</p></section>';
  };
})();
function course(level){
 if(!levels.some(l=>l[0]===level))return heading('O‘quv dasturi','A1 darajasidan C2 darajasigacha o‘zingizga mos mavzuni tanlang.')+levelCards();
 const items=levelLessons(level),info=levels.find(l=>l[0]===level);
 return `<a class="textlink routeback" href="#kurs">← Barcha darajalar</a>`+heading(info[0]+' · '+info[1],items.length+' ta tayyor dars')+`<div class="actions" style="margin:0 0 14px"><button class="btn ghost" data-action="audio-download" data-level="${level}">⬇ Daraja audiosini oflayn saqlash</button></div>`+lessonRows(items);
}
function audioLine(en,uz,track){
 return `<div class="audio-row"><button type="button" class="audio" data-track="${esc(track)}" data-english="${esc(en)}" aria-label="Tinglash">${icon('speaker',17)}</button><div><strong lang="en">${esc(en)}</strong>${uz?'<span>'+esc(uz)+'</span>':''}</div></div>`;
}
function lessonPage(l,mode){
 const base='#dars/'+l.id,info=levelFor(l),back=`<a class="textlink routeback" href="${base}">← ${l.number}-dars menyusi</a>`;
 const title=`<div class="pagehead"><span class="tag">${info[0]} · ${l.number}-dars</span><h1 lang="en">${esc(l.title)}</h1><p>${esc(l.subtitle)}</p></div>`;
 if(!mode){
   return `<a class="textlink routeback" href="#kurs/${l.level}">← ${l.level} darslari</a>`+title+`<div class="lesson-sections">${sections.map(([key,label,desc],i)=>{let type=key.split('-')[0];return `<a class="sectionlink ${key==='final-test'?'final':''}" href="${base}/${key}"><div class="square">${key.endsWith('-test')&&passed(l,type)?'✓':i+1}</div><div><b>${label}</b><small>${desc}</small></div></a>`}).join('')}</div>`;
 }
 let content='';
 if(mode==='grammar'){
   content=`<section class="card"><h2>Qoida va qo‘llanish</h2>${l.notes.map(([t,b])=>`<p><b>${esc(t)}.</b> ${esc(b)}</p>`).join('')}</section><section class="card"><h2>Misollar</h2>${l.lines.map(([en,uz],i)=>audioLine(en,uz,l.id+'-line-'+i)).join('')}</section><section class="card"><h2>Mustaqil mashq</h2>${l.practice.map(([q,a])=>`<details><summary>${esc(q)}</summary><p lang="en">${esc(a)}</p></details>`).join('')}</section>`+btn(base+'/grammar-test','Grammatika testiga o‘tish →');
 }else if(mode==='vocab'){
   content=`<section class="card"><h2>So‘zlar va iboralar</h2>${l.words.map(([en,uz],i)=>audioLine(en,uz,l.id+'-word-'+i)).join('')}<div class="actions">${btn(base+'/cards','Kartochkalar','ghost')}${btn(base+'/match','Moslashtirish','ghost')}${btn(base+'/vocab-test','Lug‘at testi →')}</div></section>`;
 }else if(mode==='reading'){
   content=`<section class="card"><h2>Tinglang va takrorlang</h2>${l.lines.map(([en,uz],i)=>audioLine(en,uz,l.id+'-line-'+i)).join('')}</section>`+btn(base+'/listening-test','Tinglash testiga o‘tish →');
 }else if(mode==='cards')content=flashcard(l);
 else if(mode==='match')content=matchCard(l);
 else if(mode.endsWith('-test')&&l.tests[mode.split('-')[0]])content=quizCard(l,mode.split('-')[0]);
 else return lessonPage(l,'');
 return back+title+`<div class="reading" id="lessoncontent">${content}</div>`;
}
const points=section=>section==='final'?3:1;
function getQuiz(l,section){
 const id=scoreKey(l,section),saved=state.drafts[id];
 if(saved&&saved.answers.length<=l.tests[section].length&&saved.version===APP_VERSION)return saved;
 const q={version:APP_VERSION,run:uuid(),answers:[],done:false,index:0};state.drafts[id]=q;save();return q;
}
function quizCard(l,section){
 const q=getQuiz(l,section),qs=l.tests[section],total=qs.length,base='#dars/'+l.id;
 if(q.done){
   const next=section==='final'&&q.score>=passMark(l)?lessons[lessons.indexOf(l)+1]:null;
   return `<section class="card testend"><span class="tag">${section==='final'?'Yakuniy test':'Mashq testi'}</span><h2 tabindex="-1">${q.score} / ${total} to‘g‘ri</h2><p>${q.score>=passMark(l,section)?'Ajoyib! Test muvaffaqiyatli yakunlandi.':'Takrorlang va kamida 80% natijaga erishing.'}</p><p><b>${q.reward>=0?'+':''}${q.reward} token</b> · Joriy balans: ${state.tokens}</p><div class="actions"><button type="button" class="btn ghost" data-action="retry">Qayta topshirish</button>${btn(next?'#dars/'+next.id:base,next?'Keyingi dars →':'Dars menyusi')}</div></section>`;
 }
 const index=Math.min(q.index,total-1),question=qs[index],chosen=q.answers[index],all=q.answers.length===total;
 return `<section class="card"><div class="progressline"><b>Savol ${index+1} / ${total}</b><small>+${points(section)} / −1 token</small></div>${bar(q.answers.length,total)}<h3 style="margin-top:15px" tabindex="-1">${esc(question[0])}</h3>${question[4]?`<button class="audio" style="margin-top:12px;width:100%;font-weight:bold" data-track="${esc(question[4].track)}" data-english="${esc(question[4].text)}">${icon('speaker',19)}&nbsp; Audioni tinglash</button>`:''}<div class="answergrid">${question[1].map((opt,i)=>`<button type="button" class="option ${chosen===undefined?'':i===question[2]?'correct':i===chosen?'wrong':''}" data-answer="${i}" ${chosen===undefined?'':'disabled'}>${esc(opt)}</button>`).join('')}</div>${chosen!==undefined?`<p class="feedback" role="status">${chosen===question[2]?'✓ To‘g‘ri!':'✕ Xato javob.'} ${esc(question[3])}</p><button class="btn" data-action="next" ${quizBusy?'disabled':''}>${index<total-1?'Keyingi savol →':quizBusy?'Saqlanmoqda…':'Natijani saqlash'}</button>`:''}${all&&index===total-1&&!q.done&&isAccount()&&!connected?'<p class="auth-status">Hisob natijasini saqlash uchun internet kerak.</p>':''}</section>`;
}
function updateLesson(l,mode,focus){const el=$('lessoncontent');if(!el)return;el.innerHTML=mode==='cards'?flashcard(l):mode==='match'?matchCard(l):quizCard(l,mode.split('-')[0]);if(focus)el.querySelector(focus)?.focus({preventScroll:true})}
function flashcard(l){
 const [en,uz]=l.words[flashIndex];
 return `<section class="card"><div class="progressline"><h2>Kartochkalar</h2><small>${flashIndex+1} / ${l.words.length}</small></div><button type="button" class="card flash" style="width:100%;margin:12px 0" data-action="flip"><strong lang="${flipped?'uz':'en'}">${esc(flipped?uz:en)}</strong><small>Bosib tarjimani ko‘ring</small></button><div class="actions"><button class="btn ghost" data-track="${l.id}-word-${flashIndex}" data-english="${esc(en)}">🔊 Tinglash</button><button class="btn ghost" data-action="previous-card">‹ Oldingi</button><button class="btn" data-action="next-card">Keyingi ›</button></div></section>`;
}
function shuffle(a){return a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1])}
function matchCard(l){
 if(!matchState||matchState.id!==l.id)matchState={id:l.id,selected:null,matched:[],order:shuffle(l.words.map((_,i)=>i))};
 const m=matchState;
 return `<section class="card"><h2>Moslashtiring</h2><p class="muted">Inglizcha so‘zni tanlang, keyin ma’nosini toping.</p><div class="match-grid" style="margin-top:14px"><div class="stack">${l.words.map(([en],i)=>`<button class="option ${m.matched.includes(i)?'matched':m.selected===i?'selected':''}" data-match-left="${i}" ${m.matched.includes(i)?'disabled':''}>${esc(en)}</button>`).join('')}</div><div class="stack">${m.order.map(i=>`<button class="option ${m.matched.includes(i)?'matched':''}" data-match-right="${i}" ${m.matched.includes(i)?'disabled':''}>${esc(l.words[i][1])}</button>`).join('')}</div></div><div class="actions"><b>${m.matched.length}/${l.words.length} juftlik</b><button class="btn ghost" data-action="match-reset">Qayta boshlash</button></div></section>`;
}
function marra(){
 const current=state.days[dayKey()]||0,days=Array.from({length:7},(_,i)=>{let d=new Date();d.setUTCDate(d.getUTCDate()-(6-i));return `<div class="day ${(state.days[dayKey(d)]||0)>=300?'active':''}">${new Intl.DateTimeFormat('uz-Latn',{weekday:'short',timeZone:'Asia/Tashkent'}).format(d)}<br><b>${dayKey(d).slice(-2)}</b></div>`}).join('');
 return heading('Marra','Har kuni darsda faol 5 daqiqa o‘qib marrangizni davom ettiring.')+`<div class="stack"><div class="gridcards"><article class="card"><h2>${streak()} kun</h2><p>Ketma-ket kunlar</p></article><article class="card"><h2>${todayTime()}</h2><p>Bugungi o‘qish vaqti</p>${bar(Math.min(current,300),300)}</article><article class="card"><h2>${passedCount()} / ${lessons.length}</h2><p>Yakunlangan darslar</p></article></div><article class="card"><h2>So‘nggi 7 kun</h2><div class="week">${days}</div></article></div>`;
}
function market(){return heading('Bozor','Testlarda yig‘gan tokenlaringizni olmosga almashtiring.')+`<div class="gridcards"><article class="card"><span class="tileicon">${icon('token')}</span><h2>${state.tokens} token</h2><p>Mashq testlari: +1/−1. Yakuniy test: +3/−1.</p></article><article class="card"><span class="tileicon">◇</span><h2>${state.gems} olmos</h2><p>10 token → 1 olmos.</p><button class="btn" data-action="exchange" ${state.tokens<10||busy?'disabled':''}>10 tokenni almashtirish</button></article><article class="card"><span class="tileicon">${icon('plans')}</span><h2>Tariflar</h2><p>Joriy tarif: ${profileLabel()}</p>${btn('#tariflar','Tariflarni ko‘rish','ghost')}</article></div>`}
function plans(){return heading('Tariflar','Barcha hozirgi darslar bepul ochiq. Pro va Plus haqida administrator bilan bog‘laning.')+`<div class="gridcards"><article class="card"><h2>Bepul</h2><p>40 ta tayyor dars, lug‘at, audio, test va reyting.</p>${btn('#kurs','Darslarni ko‘rish','ghost')}</article><article class="card"><h2>Pro</h2><p>Qo‘shimcha imkoniyatlar uchun administratorga so‘rov.</p>${btn('#chat/pro','Pro haqida so‘rash')}</article><article class="card"><h2>Plus</h2><p>Tarif shartlarini administrator aniqlaydi.</p>${btn('#chat/plus','Plus haqida so‘rash')}</article></div>`}
function notificationPage(){return heading('Yangiliklar','Englishbek 2.0')+`<article class="card"><h2>Yangi Englishbek</h2><p>Britaniya uslubidagi dizayn, A1–C2 darajalari, 40 ta dars, tayyor MP3 talaffuz, yettita dars bo‘limi, serverdagi hisoblar, reyting va chat.</p><p class="muted" style="margin-top:10px">Versiya ${APP_VERSION}</p></article>`}
function profile(){
 const title=esc(state.name||'O‘quvchi');
 const summary=`<section class="card" style="background:linear-gradient(125deg,#112948,#116654);color:white;margin-bottom:16px">
 <div style="display:flex;gap:14px;align-items:center"><b style="border-radius:50%;padding:13px 18px;background:#ffffff25;font-size:22px">${esc(Array.from(state.name||'E')[0].toUpperCase())}</b><div style="overflow-wrap:anywhere"><strong>${title}</strong><br><small>${isAccount()?(connected?'Bulutga ulangan':'Oflayn'):'Mehmon · shu qurilmada'}</small></div></div>
 <div style="display:flex;justify-content:space-between;gap:10px;margin-top:22px"><div><strong>${passedCount()} / ${lessons.length}</strong><br>Darslar</div><div><strong>${streak()}</strong><br>Kun ketma-ket</div><div><strong>${state.tokens}</strong><br>Token</div></div></section>`;
 return heading('Profil')+summary+accountForm();
}
function accountForm(){
 if(isAccount())return '<p>Veb kurs natijalari alohida saqlanadi. Ismingiz va ballaringiz reytingda ko‘rinadi.</p>'+`<section class="card auth-card"><div class="progressline"><h2>${esc(state.name||'O‘quvchi')}</h2><span class="tag">${connected?'Bulutga ulangan':'Oflayn'}</span></div><p class="muted">Tarif: ${profileLabel()} · ${state.tokens} token · ${state.gems} olmos</p><form id="profile-form" class="form" style="margin-top:14px"><label for="learner-name">Ismingiz</label><input class="field" id="learner-name" maxlength="50" required value="${esc(state.name)}"><button type="submit" class="btn" ${busy?'disabled':''}>Saqlash</button></form><div class="actions">${admin()?btn('#admin','Admin panel'):''}<button class="btn ghost" data-action="sync">Yangilash</button><button class="btn ghost" data-action="signout">Chiqish</button></div></section>`;
 return '<p>Veb kurs natijalarini saqlash uchun kiring. Ism va ballar reytingda ko‘rinadi.</p>'+`<section class="card auth-card"><div class="auth-tabs"><button class="btn ${authMode==='login'?'':'ghost'}" data-action="auth-login">Kirish</button><button class="btn ${authMode==='register'?'':'ghost'}" data-action="auth-register">Ro‘yxatdan o‘tish</button></div><form class="form" id="auth-form">${authMode==='register'?'<label for="auth-name">Ismingiz</label><input class="field" id="auth-name" maxlength="50" autocomplete="name" required placeholder="Ismingiz">':''}<label for="auth-email">Email</label><input class="field" id="auth-email" type="email" autocomplete="email" required placeholder="email@example.com"><label for="auth-pass">Parol</label><input class="field" id="auth-pass" type="password" minlength="6" autocomplete="${authMode==='register'?'new-password':'current-password'}" required placeholder="Kamida 6 belgi"><button type="submit" class="btn" ${busy?'disabled':''}>${authMode==='register'?'Hisob yaratish':'Kirish'}</button><p id="auth-status" class="auth-status" role="status"></p></form><div class="actions">${btn('#home','Mehmon sifatida davom etish','ghost')}</div></section>`;
}
function ranking(){return heading('Reyting','Englishbek o‘quvchilarining tokenlari bo‘yicha natijalari.')+(isAccount()?'<section class="card" id="ranking-list"><p class="muted">Yuklanmoqda…</p></section>':`<section class="card"><p>Reytingni ko‘rish uchun hisobga kiring.</p><div class="actions">${btn('#profil','Kirish')}</div></section>`)}
async function loadRanking(){
 const dest=$('ranking-list');if(!dest||!isAccount())return;
 try{const rows=await EB.ranking();if(dest!==$('ranking-list'))return;dest.innerHTML=rows.length?rows.map((r,i)=>`<div class="rank-row" aria-current="${r.is_self}"><div class="rank-number">${i+1}</div><div><b>${esc(r.display_name)}</b><small>${r.streak} kun marra · ${Math.floor(r.total_seconds/60)} daq</small></div><b>${r.tokens} token</b></div>`).join(''):'<p>Hozircha o‘quvchilar yo‘q.</p>'}catch(e){if(dest===$('ranking-list'))dest.textContent='Reytingga ulanib bo‘lmadi: '+e.message}
}
function chat(kind){
 if(!isAccount())return heading('Chat','Administratorga xabar yuboring.')+`<section class="card"><p>Chatdan foydalanish uchun hisobga kiring.</p><div class="actions">${btn('#profil','Kirish')}</div></section>`;
 const initial=kind==='pro'?'Pro tarifi haqida ma’lumot olmoqchiman.':kind==='plus'?'Plus tarifi haqida ma’lumot olmoqchiman.':'';
 return heading('Chat','Administrator bilan shaxsiy suhbat.')+`<section class="card"><div class="messages" id="messages"><p class="muted">Yuklanmoqda…</p></div><form id="chat-form" class="form"><label for="message">Xabar</label><textarea class="field" id="message" maxlength="2000" rows="3" required placeholder="Xabaringizni yozing">${esc(initial)}</textarea><button class="btn" type="submit">Yuborish</button></form></section>`;
}
async function refreshChat(){
 const box=$('messages');if(!box||!isAccount())return;
 const target=route()[0]==='admin'?chatRecipient:owner;if(!target)return;
 try{const rows=await EB.messages(target);if(box!==$('messages'))return;let markup=rows.length?rows.map(r=>`<div class="bubble ${(route()[0]==='admin'?r.sender==='admin':r.sender==='learner')?'mine':''}"><b>${r.sender==='admin'?'Admin':'O‘quvchi'}</b><div>${esc(r.body)}</div><small>${esc(new Date(r.created_at).toLocaleString('uz'))}</small></div>`).join(''):'<p class="muted">Hozircha xabarlar yo‘q.</p>';if(box.innerHTML!==markup){box.innerHTML=markup;box.scrollTop=box.scrollHeight}}catch(e){if(box===$('messages'))box.textContent='Chatga ulanib bo‘lmadi: '+e.message}
}
function adminPanel(){
 if(!admin())return heading('Admin panel','Bu bo‘lim faqat serverda admin huquqi berilgan hisob uchun.')+btn('#profil','Profilga qaytish','ghost');
 return heading('Admin panel','Foydalanuvchilar, tariflar va shaxsiy xabarlar.')+`<div class="stack"><section class="card"><h2>Foydalanuvchilar</h2><div id="admin-users"><p>Yuklanmoqda…</p></div></section><section class="card" id="admin-chat" hidden><h2>Shaxsiy chat</h2><div class="messages" id="messages"></div><form class="form" id="chat-form"><textarea class="field" id="message" rows="3" maxlength="2000" required placeholder="Javob yozing"></textarea><button class="btn" type="submit">Javob yuborish</button></form></section></div>`;
}
async function loadAdmin(){
 const el=$('admin-users');if(!el||!admin())return;
 try{const rows=await EB.ranking(500);if(el!==$('admin-users'))return;el.innerHTML=rows.map(r=>`<div class="rank-row" style="grid-template-columns:1fr auto"><div><b>${esc(r.display_name)}</b><small>${r.tokens} token · ${esc(r.plan)}</small><div class="actions"><select class="field" style="width:auto" aria-label="Tarif" data-user-plan="${r.user_id}">${['free','pro','plus'].map(p=>`<option value="${p}" ${r.plan===p?'selected':''}>${p}</option>`).join('')}</select><button type="button" class="btn ghost" data-admin-plan="${r.user_id}">Saqlash</button></div></div><button class="btn ghost" data-admin-chat="${r.user_id}">Chat</button></div>`).join('')||'<p>Hozircha foydalanuvchilar yo‘q.</p>'}catch(e){if(el===$('admin-users'))el.textContent=e.message}
}
function render(){
 const [page,id,mode]=route(),l=lessons.find(x=>String(x.id)===id);
 const pages = {...dashboard.pages,kurs:course,marra,bozor:market,reyting:ranking,chat,tariflar:plans,profil:profile,qongiroq:notificationPage,admin:adminPanel};
 if(page==='qongiroq'){state.noticeSeen=true;save()}
 if(page==='dars'&&l){header(page);$('main').innerHTML=lessonPage(l,mode);if(mode)preloadTrack(l.id).catch(()=>{});return}
 const safe=Object.hasOwn(pages,page)?page:'home';
 header(safe);$('main').innerHTML=pages[safe](id);
 if(safe==='reyting')loadRanking();if(safe==='chat')refreshChat();if(safe==='admin')loadAdmin();
}
// Audio is supplied as real bundled MP3 data; no device voice needed.
window.EB_AUDIO={};
const audioLoads=new Map();
function audioFile(id){return id<=4?'audio-original.js':'audio-'+(5+Math.floor((id-5)/6)*6)+'.js'}
function preloadTrack(id){
 const path=audioFile(id);
 if(audioLoads.has(path))return audioLoads.get(path);
 const p=new Promise((resolve,reject)=>{const sc=document.createElement('script');sc.src='./'+path;sc.onload=resolve;sc.onerror=()=>{sc.remove();audioLoads.delete(path);reject(new Error('Audio fayl yuklanmadi.'))};document.head.append(sc)});
 audioLoads.set(path,p);return p;
}
function stopAudio(){audioEpoch++;audioPlayer?.pause();audioPlayer=null;window.speechSynthesis?.cancel()}
async function playAudio(b){
 stopAudio();const epoch=audioEpoch;
 try{await preloadTrack(Number(b.dataset.track.split('-')[0]));if(epoch!==audioEpoch)return;const audio=window.EB_AUDIO[b.dataset.track];if(!audio)throw new Error('Audio yo‘q');const player=new Audio(audio);audioPlayer=player;player.onended=()=>window.coach.listen();await player.play();return}
 catch{
   if(epoch!==audioEpoch)return;
   if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){notify('Audio yuklanmadi. Internetga ulanib qayta bosing.');return}
   const voices=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));
   const utt=new SpeechSynthesisUtterance(b.dataset.english);utt.lang='en-GB';utt.voice=voices.find(v=>v.lang==='en-GB')||voices[0]||null;utt.rate=.9;utt.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))notify('Audioni qayta bosing.')};speechSynthesis.speak(utt);
 }
}
async function downloadAudio(level,b){
 if(!('caches'in window)){notify('Bu brauzer oflayn saqlashni qo‘llamaydi.');return}
 b.disabled=true;const text=b.textContent;
 try{const cache=await caches.open('englishbek-course-audio-v1');const files=[...new Set(levelLessons(level).map(l=>audioFile(l.id)))];let i=0;for(const f of files){b.textContent='Yuklanmoqda '+(++i)+'/'+files.length;await cache.add(new URL('./'+f,location.href));}notify('Daraja audiosi oflaynga saqlandi.')}
 catch(e){notify('Audio saqlanmadi: '+e.message)}finally{b.disabled=false;b.textContent=text}
}
async function syncAccount(name=null){
 if(!EB.hasSession())return false;
 const uid=EB.uid();if(!uid)return false;
 if(owner!==uid)switchOwner(uid);
 try{
  const profile=await EB.rpc('eb_init',{p_name:name});
  const [scores,days]=await Promise.all([EB.getProgress(),EB.getDays()]);
  if(owner!==uid||EB.uid()!==uid)return false;
  state.name=profile.display_name;state.plan=profile.plan;state.serverStreak=profile.streak;state.tokens=profile.tokens;state.gems=profile.gems;state.total_seconds=profile.total_seconds;
  state.scores=Object.fromEntries(scores.map(r=>[r.lesson_id+':'+r.section,r.best_score]));state.days=Object.fromEntries(days.map(d=>[d.day,d.seconds]));connected=true;save();return true;
 }catch(e){connected=false;if(!EB.hasSession()){switchOwner('guest')}throw e}
}
function applyResult(l,section,q,score,reward,tokens){
 if(section==='final'&&score>=passMark(l,section))window.coach.complete();
 q.done=true;q.score=score;q.reward=reward;state.tokens=tokens;state.scores[scoreKey(l,section)]=Math.max(state.scores[scoreKey(l,section)]||0,score);save();
}
async function finishQuiz(l,section,q){
 if(quizBusy||q.done)return;
 const finishOwner=owner;
 quizBusy=true;updateLesson(l,section+'-test');
 try{
  if(isAccount()){
   const r=await EB.rpc('eb_submit',{p_lesson:l.id,p_section:section,p_answers:q.answers,p_run:q.run});
   if(owner!==finishOwner)return;
   connected=true;applyResult(l,section,q,r.score,r.reward,r.tokens);
  }else{
   const score=l.tests[section].filter((item,i)=>item[2]===q.answers[i]).length;
   const earn=0;
   applyResult(l,section,q,score,earn,state.tokens);
  }
  header('dars');notify('Natija saqlandi.');
 }catch(e){connected=false;notify('Natija saqlanmadi. Javoblar saqlandi; qayta urinib ko‘ring. '+e.message)}
 finally{quizBusy=false;if(owner===finishOwner&&route()[0]==='dars'&&route()[1]===String(l.id)&&route()[2]===section+'-test')updateLesson(l,section+'-test','h2')}
}
$('main').addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.track){playAudio(b);return}
 const action=b.dataset.action,[page,id,mode]=route(),l=lessons.find(x=>String(x.id)===id);
 if(action==='auth-login'||action==='auth-register'){authMode=action==='auth-login'?'login':'register';render();return}
 if(action==='signout'){await EB.signout();connected=false;switchOwner('guest');render();notify('Hisobdan chiqildi.');return}
 if(action==='sync'){try{await syncAccount();render();notify('Hisob yangilandi.')}catch(e){notify(e.message)}return}
 if(action==='exchange'){
  if(busy||state.tokens<10)return;busy=true;b.disabled=true;const who=owner;
  try{
   if(isAccount()){const r=await EB.rpc('eb_exchange');if(who!==owner)return;state.tokens=r.tokens;state.gems=r.gems;connected=true;}
   else{return notify('Hisobga kiring.')}
   save();notify('1 olmos qo‘shildi.');
  }catch(e){notify('Almashtirilmadi: '+e.message)}
  finally{busy=false;render()}return;
 }
 if(action==='audio-download'){downloadAudio(b.dataset.level,b);return}
 if(b.dataset.adminChat&&admin()){chatRecipient=b.dataset.adminChat;$('admin-chat').hidden=false;refreshChat();$('admin-chat').scrollIntoView({behavior:'smooth'});return}
 if(b.dataset.adminPlan&&admin()){
  const uid=b.dataset.adminPlan,select=[...document.querySelectorAll('[data-user-plan]')].find(x=>x.dataset.userPlan===uid);
  try{await EB.rpc('eb_admin_plan',{p_user:uid,p_plan:select.value});notify('Tarif saqlandi.');loadAdmin()}catch(e){notify(e.message)}return;
 }
 if(page!=='dars'||!l)return;
 if(mode==='cards'){if(action==='flip')flipped=!flipped;else if(action==='previous-card'){flashIndex=(flashIndex+l.words.length-1)%l.words.length;flipped=false}else if(action==='next-card'){flashIndex=(flashIndex+1)%l.words.length;flipped=false}updateLesson(l,mode);return}
 if(mode==='match'){
  if(action==='match-reset')matchState=null;
  else if(b.dataset.matchLeft!==undefined)matchState.selected=Number(b.dataset.matchLeft);
  else if(b.dataset.matchRight!==undefined&&matchState.selected!==null){const n=Number(b.dataset.matchRight);window.coach.word(l.words[matchState.selected][0],l.words[matchState.selected][1],n===matchState.selected);if(n===matchState.selected){matchState.matched.push(n);matchState.selected=null;if(matchState.matched.length===l.words.length)notify('Ajoyib! Barcha so‘zlar topildi.')}else notify('Yana urinib ko‘ring.')}
  updateLesson(l,mode);return;
 }
 if(!mode?.endsWith('-test'))return;const section=mode.split('-')[0],qs=l.tests[section];if(!qs)return;
 const q=getQuiz(l,section);
 if(b.dataset.answer!==undefined&&!q.done&&q.answers[q.index]===undefined){q.answers[q.index]=Number(b.dataset.answer);save();updateLesson(l,mode,'[data-action="next"]')}
 if(action==='next'&&q.answers[q.index]!==undefined&&!q.done){if(q.index+1<qs.length){q.index++;save();updateLesson(l,mode,'h3')}else await finishQuiz(l,section,q)}
 if(action==='retry'&&!quizBusy){delete state.drafts[scoreKey(l,section)];save();updateLesson(l,mode,'h3')}
});
$('main').addEventListener('submit',async e=>{
 e.preventDefault();const form=e.target;
 if(form.id==='auth-form'&&!busy){
  const reg=authMode==='register',status=$('auth-status'),email=$('auth-email').value.trim(),password=$('auth-pass').value,name=reg?$('auth-name').value.trim():null;
  busy=true;form.querySelector('button[type=submit]').disabled=true;status.textContent='Ulanmoqda…';
  try{
    if(reg){const r=await EB.signup(name,email,password);if(r.confirmation){status.textContent='Tasdiqlash xati yuborildi. Emailingizni tekshirib, keyin hisobga kiring.';return}}
    else await EB.signin(email,password);
    await syncAccount(name);
    location.hash='home';render();notify('Hisobga muvaffaqiyatli kirildi.');
  }catch(err){status.textContent=err.message;status.classList.add('error')}
  finally{busy=false;form.querySelector('button[type=submit]')?.removeAttribute('disabled')}
 }
 if(form.id==='profile-form'&&!busy){
  busy=true;form.querySelector('button').disabled=true;
  try{await syncAccount($('learner-name').value.trim());busy=false;notify('Profil saqlandi.');render()}catch(err){notify(err.message)}finally{busy=false;form.querySelector('button')?.removeAttribute('disabled')}
 }
 if(form.id==='chat-form'&&!busy&&isAccount()){
  const input=$('message'),body=input.value.trim(),adminMode=route()[0]==='admin'&&admin();if(!body)return;
  busy=true;form.querySelector('button').disabled=true;
  try{await EB.send(body,adminMode?chatRecipient:owner,adminMode?'admin':'learner');input.value='';await refreshChat()}catch(err){notify('Xabar yuborilmadi: '+err.message)}finally{busy=false;form.querySelector('button')?.removeAttribute('disabled')}
 }
});
window.addEventListener('hashchange',()=>{stopAudio();flashIndex=0;flipped=false;matchState=null;render();window.scrollTo(0,0)});
window.addEventListener('storage',e=>{if(e.key===keyFor(owner)&&!isAccount()){state=readState(owner);if(owner==='guest'){state.tokens=0;state.gems=0;state.plan='free'}header(route()[0]);if(['home','kurs','marra','bozor'].includes(route()[0]))render()}});
let lastActivity=Date.now(),savingStudy=false;
for(const t of ['pointerdown','scroll','keydown'])window.addEventListener(t,()=>lastActivity=Date.now(),{passive:true});
setInterval(async()=>{
 if(document.hidden||route()[0]!=='dars'||Date.now()-lastActivity>120000)return;
 if(!lessons.some(l=>String(l.id)===route()[1]))return;
 const today=dayKey(),previous=state.days[today]||0;
 if(isAccount()){
   studyPending+=5;
   if(studyPending>=30&&!savingStudy){
    savingStudy=true;const who=owner;
    try{const r=await EB.rpc('eb_study',{p_seconds:Math.min(studyPending,30)});if(owner!==who)return;state.serverStreak=r.streak;state.days[r.day]=r.seconds;state.total_seconds=r.total_seconds;studyPending=0;connected=true;save();if(previous<300&&r.seconds>=300){header('dars');notify('Bugungi 5 daqiqalik maqsad bajarildi!')}}
    catch{studyPending=Math.min(studyPending,30);connected=false}finally{savingStudy=false}
   }
 }else{state.days[today]=previous+5;state.total_seconds+=5;save();if(previous<300&&state.days[today]>=300){header('dars');notify('Bugungi 5 daqiqalik maqsad bajarildi!')}}
},5000);
setInterval(()=>{if(!document.hidden&&['chat','admin'].includes(route()[0])&&!busy)refreshChat()},12000);
window.addEventListener('online',()=>{if(isAccount())syncAccount().then(()=>header(route()[0])).catch(()=>{})});
(async()=>{
 window.coach=englishCoach({course:lessons,loadCourse:async()=>{},passedLesson:passed,mobile:false,toast:notify});
 const msg=await EB.restoreCallback();if(owner!==EB.uid()&&EB.uid())switchOwner(EB.uid());render();if(msg)notify(msg);
 if(EB.hasSession()){try{await syncAccount();render()}catch(e){header(route()[0]);notify('Hisobga ulanib bo‘lmadi: '+e.message)}}
})();
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));

function installLevelTests({dashboard,pageNames,bank,feedback,toast}){
 const codes=['A1','A2','B1','B2','C1','C2'];
 const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const style=document.createElement('style');
 style.textContent=`
 #vocabTest{color:#163049;--tile:#edf3fa;--edge:#d6e2ed;--ink:#173953;--muted:#557083;--accent:#006ea5;--bg:#fff;--ok:#176c47;--bad:#b03140;max-width:760px;margin:auto;min-width:0;font-size:16px;line-height:1.45}
 #vocabTest *{box-sizing:border-box}
 #vocabTest :is(button,a,input){color:var(--ink);font:inherit;font-weight:650;background:var(--tile);border:1px solid var(--edge);border-radius:15px;min-height:46px;padding:10px 13px;text-decoration:none;cursor:pointer;display:flex;align-items:center;gap:10px;justify-content:center;min-width:0}
 #vocabTest :is(button,a):active{transform:scale(.98)}
 #vocabTest .vtLead{background:linear-gradient(125deg,#113454,#095c62);color:white;border-radius:22px;padding:22px;margin:12px 0}
 #vocabTest h2{font-size:24px;margin:0;color:inherit}
 #vocabTest .vtGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
 #vocabTest .vtLevel{align-items:stretch;flex-direction:column;background:var(--bg);padding:17px;text-align:left;gap:5px}
 #vocabTest .vtLevel b{color:var(--accent);font-size:28px}
 #vocabTest small{font-size:13px;font-weight:500}
 #vocabTest progress{width:100%;accent-color:#12a778;height:10px}
 #vocabTest .vtBar{display:flex;gap:8px;justify-content:space-between;align-items:center;margin:10px 0;flex-wrap:wrap}
 #vocabTest .vtPrimary{background:#08765e;color:#fff;border:none;width:100%;margin:12px 0}
 #vocabTest .vtList button{width:100%;border-radius:0;text-align:left;justify-content:start;background:var(--bg);border:0;border-bottom:1px solid var(--edge);overflow-wrap:anywhere}
 #vocabTest .vtList span{flex:1}
 #vocabTest .vtList small{color:var(--muted)}
 #vocabTest .vtQuiz{background:#141e27;color:#f3f7fd;--tile:#1d2b3c;--ink:#f3f7fd;--edge:#33465c;--ok:#68e4b2;--bad:#ff9ca7;--accent:#48c9ff;border-radius:22px;padding:14px;overflow:hidden}
 .ebNight #vocabTest{--bg:#192c3b;--tile:#1d3246;--edge:#364b60;--ink:#ecf5fa;--accent:#62cbff;--muted:#b3c7db;color:var(--ink);--ok:#68e4b2;--bad:#ff9ca7}
 #vocabTest .vtStrip{overflow-x:auto;display:flex;gap:6px;padding:8px 0 12px;scrollbar-width:thin;scrollbar-color:#39536a transparent}
 #vocabTest .vtStrip button{padding:4px;min-width:46px;border-radius:13px;font-size:14px}
 #vocabTest .vtStrip [aria-current]{box-shadow:inset 0 0 0 2px #38c5ff;background:#10394b;color:white}
 #vocabTest .vtOk{background:#134b3e;color:var(--ok);border-color:#239970}
 #vocabTest .vtBad{background:#512932;color:var(--bad);border-color:#a64959}
 #vocabTest .vtQ{text-align:center;padding:22px 4px 28px;overflow-wrap:anywhere}
 #vocabTest .vtQ strong{display:block;font-size:clamp(25px,5vw,36px);line-height:1.2;margin:12px 0}
 #vocabTest .vtOption{justify-content:start;text-align:left;width:100%;padding:10px;margin:10px 0;min-height:60px;box-shadow:0 3px #0a121b;overflow-wrap:anywhere}
 #vocabTest .vtOption b{background:#ffffff12;padding:6px 10px;border-radius:10px}
 #vocabTest .vtOption:disabled{opacity:1;cursor:default}
 #vocabTest .vtOption.vtOk:after{content:'✓';margin-left:auto}
 #vocabTest .vtOption.vtBad:after{content:'✕';margin-left:auto}
 #vocabTest .vtClock{color:#fdd477;font-variant-numeric:tabular-nums}
 #vocabTest input{width:100%;font-weight:400}
 #vocabTest .vtJump{display:flex;gap:8px;margin:10px 0}
 #vocabTest .vtNav{display:flex;gap:8px;margin-top:16px}
 #vocabTest .vtNav button{flex:1}
 #vocabTest .vtNav button:last-child{background:#08765e;color:white}
 #vocabTest .vtNav button:disabled{opacity:.45}
 `;
 document.head.append(style);
 const home=dashboard.pages.home;
 dashboard.pages.home=(...args)=>{
  const t=document.createElement('template');t.innerHTML=home(...args);
  const link=t.content.querySelector('a.tile.start');
  if(link){link.href='#testlar';link.querySelector('small').textContent='A1 – C2 · So‘zlar'}
  return t.innerHTML
 };
 pageNames.testlar='Test yechish';
 let cache;
 const storage=level=>'eb-level-test:v1:'+(window.EB?.uid()||'guest')+':'+level;
 function read(level){
  try{return JSON.parse(localStorage.getItem(storage(level)))||{i:0,a:{},seconds:0}}catch{return {i:0,a:{},seconds:0}}
 }
 const fmt=n=>n.toLocaleString('en-US').replaceAll(',',' ');
 dashboard.pages.testlar=level=>{
  const mode=location.hash.split('/')[2];
  queueMicrotask(async()=>{
   const root=document.getElementById('vocabTest');if(!root)return;
   try{
    cache ||= await bank();
    if(!root.isConnected)return;
    if(!codes.includes(level)){
     root.innerHTML='<div class="vtLead"><small>TEST YECHISH</small><h2>Darajani tanlang</h2>Har bir so‘z uchun bitta savol</div><div class="vtGrid">'+codes.map(c=>{
       const total=cache[c].length,done=Object.keys(read(c).a).length;
       return '<a class="vtLevel" href="#testlar/'+c+'"><b>'+c+'</b><span>'+fmt(total)+' ta test</span><progress max="'+total+'" value="'+done+'"></progress><small>'+done+' ta yechildi →</small></a>'
     }).join('')+'</div>';return
    }
    run(root,level,mode,cache[level]);
   }catch{root.innerHTML='<p>So‘zlar yuklanmadi. Qayta urinib ko‘ring.</p><a href="#home">Bosh sahifa</a>'}
  });
  return '<section id="vocabTest">So‘zlar yuklanmoqda…</section>'
 };
 function run(root,level,mode,words){
  const s=read(level),key=storage(level),n=words.length,base='#testlar/'+level;
  const save=()=>{if(storage(level)===key)try{localStorage.setItem(key,JSON.stringify(s))}catch{toast('Xotira to‘ldi. Test saqlanmadi.')}};
  const state=i=>s.a[i]===undefined?'':s.a[i]===i?'vtOk':'vtBad';
  const answered=()=>Object.keys(s.a).length;
  const right=()=>Object.keys(s.a).filter(i=>s.a[i]===+i).length;
  const $=sel=>root.querySelector(sel);
  const button=(act,label,extra='')=>'<button type="button" data-vt="'+act+'" '+extra+'>'+label+'</button>';
  function list(){
   root.innerHTML='<div class="vtBar"><a href="#testlar">‹ Darajalar</a><b>'+level+' · '+fmt(n)+' ta test</b></div><div class="vtLead"><h2>'+level+' so‘zlari</h2>'+answered()+' / '+fmt(n)+' yechildi · '+right()+' to‘g‘ri</div>'+button('start',answered()===n?'Natijani ko‘rish':answered()||s.i?'Davom etish · '+(s.i+1)+'-savol':'Testni boshlash','class="vtPrimary"')+'<input type="search" placeholder="So‘z yoki tarjimani qidiring" aria-label="So‘z qidirish"><div class="vtList"></div>';
   const input=$('input');
   function filter(){
    const q=input.value.trim().toLowerCase();
    $('.vtList').innerHTML=words.map(([en,translations],i)=>{
     const uz=translations.join('; ');if(!(en+' '+uz).toLowerCase().includes(q))return '';
     return button('go','<small>'+(i+1)+'</small><span>'+esc(en)+'<br><small>'+esc(uz)+'</small></span>'+(state(i)==='vtOk'?'✓':state(i)?'✕':'›'),'data-index="'+i+'"')
    }).join('')||'<p>So‘z topilmadi.</p>'
   }
   input.oninput=filter;filter()
  }
  function jump(i){
   if(!Number.isInteger(i)||i<0||i>=n)return;
   s.i=i;save();if(mode!=='quiz'){location.hash=base+'/quiz';return}draw()
  }
  function options(i){
   let seed=(i+1)*6781+level.charCodeAt(0);
   const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const ids=[i];
   while(ids.length<3){
    const j=Math.floor(rnd()*n);
    if(!ids.some(k=>words[k][1].some(t=>words[j][1].includes(t))))ids.push(j)
   }
   const k=Math.floor(rnd()*3);[ids[k],ids[0]]=[ids[0],ids[k]];return ids
  }
  const time=()=>String(Math.floor(s.seconds/60)).padStart(2,'0')+':'+String(s.seconds%60).padStart(2,'0');
  function draw(){
   const i=s.i,done=s.a[i]!==undefined;
   if(!$('.vtStrip')){
    root.innerHTML='<div class="vtQuiz"><div class="vtBar"><a href="'+base+'">‹ '+level+'</a><b class="vtClock">◷ '+time()+'</b>'+button('jump','№ O‘tish')+'</div><div id="vtTarget"></div><div class="vtStrip" aria-label="Savol raqamlari">'+words.map((_,k)=>button('go',k+1,'class="'+state(k)+'" data-index="'+k+'"')).join('')+'</div><div id="vtBody"></div></div>'
   }
   const strip=$('.vtStrip'),active=strip.children[i];
   strip.querySelector('[aria-current]')?.removeAttribute('aria-current');
   active.className=state(i);active.setAttribute('aria-current','step');
   strip.scrollLeft+=active.getBoundingClientRect().left-strip.getBoundingClientRect().left-strip.clientWidth/2+active.offsetWidth/2;
   $('#vtBody').innerHTML='<div class="vtBar"><b>'+level+' · '+(i+1)+' / '+n+'</b><small>'+answered()+' yechildi</small></div><div class="vtQ"><small>To‘g‘ri tarjimani tanlang</small><strong lang="en">'+esc(words[i][0])+'</strong></div>'+options(i).map((k,j)=>button('pick','<b>F'+(j+1)+'</b> '+esc(words[k][1].join('; ')),'data-answer-id="'+k+'" class="vtOption '+(done?(k===i?'vtOk':k===s.a[i]?'vtBad':''):'')+'" '+(done?'disabled':''))).join('')+'<div role="status">'+(done?(s.a[i]===i?'✓ To‘g‘ri!':'✕ To‘g‘ri javob · '+esc(words[i][1].join('; '))):'')+'</div><div class="vtNav">'+button('prev','‹ Oldingi',i?'':'disabled')+button('next',answered()===n?'Natija':i===n-1?'Javobsiz ›':'Keyingi ›')+'</div>'+ (answered()>right()?button('wrong','Xatolar · '+(answered()-right()),'style="margin-top:12px"'):'')
  }
  function results(){
   root.innerHTML='<div class="vtLead"><h2>'+level+' · Natija</h2><p>'+right()+' / '+n+' to‘g‘ri · '+(n-right())+' xato</p>Vaqt · '+time()+'</div>'+button('go','Javoblarni ko‘rish','data-index="0"')+'<a href="#testlar">Darajalar</a>'+button('reset','Qayta boshlash','class="vtPrimary"')
  }
  root.onclick=e=>{
   const b=e.target.closest('[data-vt]');if(!b||storage(level)!==key)return;
   const i=s.i;
   switch(b.dataset.vt){
    case 'start':if(answered()===n)location.hash=base+'/result';else jump(i);break;
    case 'go':jump(+b.dataset.index);break;
    case 'prev':jump(i-1);break;
    case 'next':if(answered()===n)location.hash=base+'/result';else jump(i<n-1?i+1:words.findIndex((_,k)=>s.a[k]===undefined));break;
    case 'wrong':{const errors=Object.keys(s.a).filter(k=>s.a[k]!==+k).map(Number);jump(errors.find(k=>k>i)??errors[0]);break}
    case 'jump':{
     const t=$('#vtTarget');t.innerHTML=t.children.length?'':'<form class="vtJump"><input type="number" aria-label="Savol raqami" required min="1" max="'+n+'" placeholder="1 – '+n+'"><button>O‘tish</button></form>';
     if(t.firstChild){t.firstChild.onsubmit=ev=>{ev.preventDefault();const num=+t.querySelector('input').value;t.replaceChildren();jump(num-1)};t.querySelector('input').focus()}break}
    case 'pick':if(s.a[i]===undefined){
     s.a[i]=+b.dataset.answerId;save();draw();const ok=s.a[i]===i;
     window.coach?.word(words[i][0],words[i][1].join('; '),ok);feedback(ok)
    }break;
    case 'reset':b.textContent='Tasdiqlash · natijani tozalash';b.dataset.vt='confirm';break;
    case 'confirm':s.a={};s.i=0;s.seconds=0;save();location.hash=base;break
   }
  };
  if(mode==='quiz'){
   draw();
   const tick=setInterval(()=>{
    if(!root.isConnected||key!==storage(level)){clearInterval(tick);return}
    if(!document.hidden&&answered()<n){s.seconds++;$('.vtClock').textContent='◷ '+time();if(s.seconds%10===0)save()}
   },1000);
   const keys=e=>{if(e.target.tagName==='INPUT')return;
    if(/^F[123]$/.test(e.key)){e.preventDefault();root.querySelectorAll('.vtOption')[Number(e.key[1])-1]?.click()}
   };
   document.addEventListener('keydown',keys);
   window.addEventListener('hashchange',()=>{clearInterval(tick);document.removeEventListener('keydown',keys);save()},{once:true})
  }else if(mode==='result'&&answered()===n)results();else list()
 }
}
