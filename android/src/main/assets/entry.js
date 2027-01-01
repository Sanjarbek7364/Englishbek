function examEntry(){
 const head=document.querySelector('.coursehead')
 if(!head||document.getElementById('mockEntry'))return
 const link=document.createElement('a')
 link.id='mockEntry'
 link.href=location.pathname.startsWith('/android_asset/')?'englishbek://exam':'./exam/index.html'
 link.style.cssText='display:flex;align-items:center;justify-content:space-between;background:linear-gradient(115deg,#1d3646,#185951);color:#f8ffff;border-radius:18px;padding:17px;margin:14px 0;text-decoration:none;border:1px solid #36756c'
 link.innerHTML='<span><b style="font-size:18px">Multilevel imtihon</b><small style="display:block;color:#ade8db;margin-top:4px">B1 · B2 · C1　 /　 4 bo‘lim</small></span><b style="font-size:24px;color:#82f5ce">→</b>'
 head.after(link)
}
new MutationObserver(examEntry).observe(document.getElementById('main'),{childList:true})
examEntry()

window.coach=englishCoach({course:lessons,loadCourse:()=>loadSection('lessons'),passedLesson:passed,mobile:true,toast:notify});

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

installLevelTests({dashboard,pageNames,toast:notify,feedback:feedbackSound,bank:async()=>{
 await Promise.all([loadSection('dictionary'),loadSection('lessons')]);
 const bank={};
 for(const [level,dict] of Object.entries(window.ebDictionary)){
  const m=new Map();
  for(const [en,uz] of [...dict,...lessons.filter(x=>x.level===level).flatMap(x=>x.words)]){
   const k=en.trim().toLowerCase();
   if(!m.has(k))m.set(k,[k==='i'?'I':en.trim(),[]]);
   const translations=m.get(k)[1];
   if(!translations.includes(uz.trim()))translations.push(uz.trim());
  }
  bank[level]=Array.from(m.values());
 }
 return bank
}});

// R. Murphy: a lazy-loaded independent course shared by web, Android and Windows.
(function installMurphySection(){
  const home=dashboard.pages.home;
  const entry=
    '<a class="mu-home-entry" href="#murphy" style="display:flex;align-items:center;justify-content:space-between;gap:12px;background:linear-gradient(125deg,#173c48,#126651);color:white;border-radius:19px;padding:17px;margin:14px 0;text-decoration:none"><span><strong style="display:block;font-size:20px">R. Murphy</strong><small style="display:block;color:#d1f5e9;margin-top:4px">Grammatika va kundalik ingliz tili · 10 dars</small></span><b aria-hidden="true" style="font-size:25px">›</b></a>';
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
