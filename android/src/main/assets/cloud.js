const EB_API_KEY = 'sb_publishable_2rsqJatTNA2FQ1TV2sLjTQ_Uw8rZ7SK';
// This is a public publishable key, never a service-role key.
const EB_URL = 'https://kpbwourlcuwtsxawabzx.supabase.co';
window.EB = (() => {
  const sessionKey = 'englishbek-session-kpbwourlcuwtsxawabzx';
  let session = null, refreshing = null;
  try { session = JSON.parse(localStorage.getItem(sessionKey)); } catch {}
  function persist(s) {
    session = s && s.access_token ? {...s, expires_at: s.expires_at || Math.floor(Date.now()/1000) + (s.expires_in || 3600)} : null;
    try { if(session) localStorage.setItem(sessionKey, JSON.stringify(session)); else localStorage.removeItem(sessionKey); } catch{}
    return session;
  }
  function claims() {
    try {
      const part=session.access_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
      return JSON.parse(atob(part.padEnd(Math.ceil(part.length/4)*4,'=')));
    } catch { return {}; }
  }
  function uid(){return session?.user?.id || claims().sub || null}
  function admin(){return claims()?.app_metadata?.role==='admin'}
  async function http(path,{method='GET',body,token,prefer}={}) {
    const headers={apikey:EB_API_KEY};
    if(token) headers.Authorization='Bearer '+token;
    if(body!==undefined) headers['Content-Type']='application/json';
    if(prefer) headers.Prefer=prefer;
    const abort=new AbortController();
    const timer=setTimeout(()=>abort.abort(),15000);
    let r;
    try {r=await fetch(EB_URL+path,{method,headers,signal:abort.signal,redirect:'error',...(body!==undefined?{body:JSON.stringify(body)}:{})});}
    finally {clearTimeout(timer)}
    let data; try{data=await r.json()}catch{data=null}
    if(!r.ok) {
      let m=data?.msg || data?.message || data?.error_description || data?.error || ('HTTP '+r.status);
      if(/invalid login credentials/i.test(m)) m='Email yoki parol noto‘g‘ri.';
      if(/email not confirmed/i.test(m)) m='Email manzilingizni tasdiqlang.';
      if(/rate limit/i.test(m)) m='Juda ko‘p urinish bo‘ldi. Biroz kutib qayta urinib ko‘ring.';
      const err=new Error(m); err.status=r.status; throw err;
    }
    return data;
  }
  const auth=(path,body)=>http('/auth/v1/'+path,{method:'POST',body});
  async function token(force=false) {
    if(!session)throw new Error('Avval hisobga kiring.');
    if(!force && session.expires_at>Date.now()/1000+60)return session.access_token;
    if(refreshing)return refreshing;
    const rt=session.refresh_token;
    refreshing=auth('token?grant_type=refresh_token',{refresh_token:rt}).then(d=>{
      if (session?.refresh_token!==rt) throw new Error('Hisob almashtirildi.');
      persist(d);return session.access_token;
    }).catch(e=>{
      if(session?.refresh_token===rt && [400,401,403].includes(e.status))persist(null);
      throw e;
    }).finally(()=>refreshing=null);
    return refreshing;
  }
  async function api(path,body,method=body===undefined?'GET':'POST',prefer) {
    let t=await token();
    try{return await http('/rest/v1/'+path,{method,body,token:t,prefer})}
    catch(e){if(e.status!==401)throw e;return http('/rest/v1/'+path,{method,body,token:await token(true),prefer})}
  }
  async function signup(name,email,password) {
    if(Array.from(password).length<8)throw Object.assign(Error('Kamida 8 belgi kiriting.'),{status:400});
    const redirect=location.protocol==='https:'?location.origin+location.pathname:'https://sanjarbek7364.github.io/Englishbek/';
    const d=await auth('signup?redirect_to='+encodeURIComponent(redirect),{email,password,data:{name}});
    return {session:!!persist(d),confirmation:!d?.access_token};
  }
  async function signin(email,password) {
    const d=await auth('token?grant_type=password',{email,password}); persist(d);return d;
  }
  async function signout() {
    try{ await http('/auth/v1/logout?scope=local',{method:'POST',token:await token()}) }catch{}finally{persist(null)}
  }
  async function restoreCallback() {
    const p=new URLSearchParams(location.hash.slice(1));
    if(p.get('type')==='recovery'&&p.has('access_token')){
      const access=p.get('access_token');
      history.replaceState(null,'',location.pathname+'#profil');
      const d=document.createElement('dialog');
      d.className='coach';
      d.innerHTML='<h2>Yangi parol</h2><form><input required minlength="8" type="password" placeholder="Kamida 8 belgi"><input type="password" required placeholder="Parolni takrorlang"><button class="coachBtn">Saqlash</button><p role="status"></p></form>';
      document.body.append(d);d.showModal();
      d.querySelector('form').onsubmit=async e=>{
       e.preventDefault();const [a,b]=d.querySelectorAll('input'),msg=d.querySelector('p');
       if(Array.from(a.value).length<8){msg.textContent='Kamida 8 belgi kiriting.';return}
       if(a.value!==b.value){msg.textContent='Parollar mos emas';return}
       try{await http('/auth/v1/user',{method:'PUT',token:access,body:{password:a.value}});d.close();d.remove();alert('Yangi parol saqlandi.')}catch{msg.textContent='Havolani yangilang yoki boshqa parol tanlang.'}
      };return '';
    }
    if(p.has('access_token')&&p.has('refresh_token')){
      // Require explicit sign-in after email confirmation.
      history.replaceState(null,'',location.pathname+location.search+'#profil');
      return 'Email tasdiqlandi. Hisobga kiring.';
    }
    if(p.has('error_description')){
      const msg=p.get('error_description');history.replaceState(null,'',location.pathname+location.search+'#profil');return msg;
    }
    return '';
  }
  const recover=email=>auth('recover?redirect_to='+encodeURIComponent('https://sanjarbek7364.github.io/Englishbek/'),{email});
  async function erase(password){
    const id=uid(), user=await http('/auth/v1/user',{token:await token()});
    if(!id||user.id!==id)throw Error('Hisobni tekshiring');
    const fresh=await auth('token?grant_type=password',{email:user.email,password});
    if(fresh.user.id!==id||uid()!==id)throw Error('Hisob o‘zgardi');
    await http('/rest/v1/rpc/eb_close_account',{method:'POST',token:fresh.access_token,body:{confirmation:'DELETE'}});
    persist(null);
  }
  const rpc=(name,body={})=>api('rpc/'+name,body);
  const getProgress=()=>api('eb_progress?select=lesson_id,section,best_score,attempts&user_id=eq.'+encodeURIComponent(uid()));
  const getDays=()=>api('eb_days?select=day,seconds&user_id=eq.'+encodeURIComponent(uid())+'&order=day.desc&limit=400');
  const ranking=(limit=100)=>limit>100&&admin()?rpc('eb_admin_list'):rpc('eb_board',{n:limit});
  const messages=(id=uid())=>api('eb_messages?select=id,user_id,sender,body,created_at&user_id=eq.'+encodeURIComponent(id)+'&order=created_at.asc&limit=200');
  const send=(body,id=uid(),sender='learner')=>api('eb_messages',{user_id:id,sender,body},'POST','return=minimal');
  return {email:()=>session?.user?.email||claims().email||"",recover,erase,uid,admin,signin,signup,signout,restoreCallback,token,api,rpc,getProgress,getDays,ranking,messages,send,hasSession:()=>!!session};
})();

function englishCoach({course,loadCourse,passedLesson,mobile,toast}){
 const main=document.getElementById('main'), client=window.EB;
 const key=()=> 'eb-coach-v2:'+ (client.uid()||'guest');
 const date=(plus=0)=>{const d=new Date();d.setDate(d.getDate()+plus);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 function read(){
  let v;try{v=JSON.parse(localStorage.getItem(key()))}catch{}
  v=v||{review:[]};
  if(v.today!==date())Object.assign(v,{today:date(),words:[],listen:false,lesson:false});
  return v
 }
 function change(fn){const v=read();fn(v);try{localStorage.setItem(key(),JSON.stringify(v))}catch{toast('Xotira to‘ldi. Natija saqlanmadi.')}}
 const intervals=[1,3,7,14];
 function word(en,uz,right,scheduled=false){
  change(v=>{
   if(right&&!v.words.includes(en))v.words.push(en);
   const old=v.review.find(x=>x.en===en);
   if(right&&(!scheduled||!old||old.due>date()))return;
   const stage=right?old.stage+1:0;
   v.review=v.review.filter(x=>x.en!==en);
   const row={en,uz,stage,due:date(intervals[stage]||0),stamp:Math.max(Date.now(),(old?.stamp||0)+1,(v.lastStamp||0)+1)};
   if(stage<4)v.review.push(row);
   if(client.uid()){
    v.lastStamp=row.stamp;
    v.changes=[...(v.changes||[]).filter(x=>x.en!==en),row];
    window.queueReview?.();
   }
  })
 }
 const due=v=>v.review.filter(x=>x.due<=date());
 const lesson=()=>course.find(l=>l.id===read().suggest&&!passedLesson(l))||course.find(l=>!passedLesson(l))||course[0];
 const btn=(a,t)=>'<button type="button" class="coachBtn" data-coach="'+a+'">'+esc(t)+'</button>';
 const style=document.createElement('style');
 style.textContent=`
 .coach{background:#fff;color:#132f37;padding:18px;border:1px solid #dce7e5;border-radius:22px;margin:14px auto;line-height:1.5;max-width:760px;box-shadow:0 6px 22px #13384209}
 .coach h2{font-size:21px;margin:0 0 8px;color:inherit}.coach small{color:inherit}
 .coachGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:8px;margin:10px 0}
 .coachBtn,.coach a,.coach input{font:inherit;font-weight:600;border-radius:14px;border:0;background:#e5f5ef;color:#095848;min-height:48px;display:flex;align-items:center;justify-content:center;padding:10px 12px;cursor:pointer;text-decoration:none;text-align:center;box-sizing:border-box;overflow-wrap:anywhere}
 .coach input{width:100%;margin:10px 0;background:#f2f5f7;color:#173744}
 .coachBtn:active{transform:scale(.98)}.coachBtn:focus-visible{outline:3px solid #f8ac32}
 .coach progress{width:100%;height:12px;accent-color:#14a47d}
 .coach .lead{display:flex;align-items:center;justify-content:space-between;gap:8px}
 .coach .mark{color:#fff;background:#106d60;padding:5px 11px;border-radius:20px}
 .coach dialog,dialog.coach{width:min(92vw,490px);max-height:84vh;position:fixed;inset:0;margin:auto;box-sizing:border-box;overflow:auto}
 dialog.coach::backdrop{background:#071e29aa}.coach audio{width:100%}
 .coach .coachBtn{width:100%;margin:4px 0}.coach .danger{background:#ffebe9;color:#8e2525}
 .audio-row>.coachBtn{font-size:13px;padding:6px;min-width:50px}.audio-row:has(>.coachBtn){display:flex;flex-wrap:wrap}.audio-row>div{flex:1;min-width:100px}
 .btn,.option,button.audio{min-height:46px}button.audio{min-width:46px}
 html.ebNight,html.ebNight body,html.ebNight :is(main,.pack,.app,.shell,header,nav,.topbar,.bottomnav){color-scheme:dark;background:#0d1924!important;color:#eef7ff!important}
 html.ebNight :is(.card,.tile,.lessonrow,.panel,.coach,.option,.field,.audio-row,details,.lesson,.topchip,.identity,.person,.tool,.pack .pair a){background:#192c3b!important;color:#ecf5fa!important;border-color:#354e60!important}
 html.ebNight :is(h1,h2,h3,p,strong,small,summary,label,.muted,.name,.line,.textlink){color:inherit!important}
 html.ebNight :is(.coachBtn,.coach a,.coach input,.btn.ghost){background:#244c50;color:#aff6df}
 html.ebNight .option.correct{background:#135842!important}html.ebNight .option.wrong{background:#783636!important}
 `;
 document.head.append(style);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&modal.open)modal.close()});
 const night=()=>document.documentElement.classList.toggle('ebNight',localStorage.getItem('eb-night')==='yes');
 night();
 const modal=document.createElement('dialog'); modal.className='coach';document.body.append(modal);
 let cleanup=()=>{};
 modal.addEventListener('close',()=>{cleanup();cleanup=()=>{};modal.replaceChildren()});
 window.addEventListener('hashchange',()=>modal.close());
 function open(title,body){
  modal.innerHTML='<div class="lead"><h2>'+esc(title)+'</h2><button class="coachBtn" style="width:48px" data-coach="close" aria-label="Yopish">×</button></div>'+body+'<p role="status"></p>';
  if(!modal.open)modal.showModal();
 }
 const message=t=>{if(modal.open)modal.querySelector('[role=status]').textContent=t;else toast(t)};
 function paint(){
  const page=location.hash.slice(1).split('/')[0]||'home';
  main.querySelectorAll('button[data-english][data-track]').forEach(b=>{
   if(!b.dataset.recordReady){b.dataset.recordReady='1';b.insertAdjacentHTML('afterend',btn('voice','Yozish'))}
  });
  if(!['home','profil','sozlamalar','xatolar'].includes(page)||!main.children.length||main.querySelector('#coachHome'))return;
  const v=read(),l=lesson(),count=Math.min(10,v.words.length),pct=Math.round((Number(v.lesson)+count/10+Number(v.listen))*100/3);
  const box=document.createElement('section');box.id='coachHome';box.className='coach';
  const review=btn('review','Takrorlash · '+due(v).length);
  box.innerHTML=page==='home'?`<div class="lead"><h2>Bugungi reja</h2><b class="mark">${pct}%</b></div>
  <progress max="100" value="${pct}" aria-label="Bugungi reja"></progress>
  <div class="coachGrid"><a href="#dars/${l.id}/${mobile?'test':'final-test'}">Dars · ${+v.lesson}/1</a>${btn('words','So‘z · '+count+'/10')}<a href="#dars/${l.id}/${mobile?'audio':'reading'}">Tinglash · ${+v.listen}/1</a></div>
  <div class="coachGrid">${review}${btn('place','Daraja testi')}</div>
  <a href="#dars/${l.id}">${v.suggest?'Tavsiya':'Davom etish'} · ${esc(l.level)} — ${esc(l.title)} →</a>`:
  page==='xatolar'?review:`<h2>O‘qish sozlamalari</h2><div class="coachGrid">${btn('theme',night()?'Kunduzgi rejim':'Tungi rejim')}${btn('place','Daraja testi')}${btn('remind','Kunlik eslatma')}</div>${page==='profil'?(client.uid()?btn('remove','Hisobni o‘chirish'):btn('recover','Parolni tiklash')):''}`;
  const identity=main.querySelector('.identity');
  if(page==='home'&&identity)identity.after(box);else main.prepend(box)
 }
 function refresh(){main.querySelector('#coachHome')?.remove();paint()}
 new MutationObserver(paint).observe(main,{childList:true,subtree:true});paint();
 const questions=[
 ['I ___ from Tashkent.','am','is','are'],['She ___ tea every day.','drinks','drink','drinking'],
 ['We ___ home yesterday.','went','go','gone'],['I have lived here ___ 2021.','since','for','during'],
 ['If I had time, I ___ travel.','would','will','am'],['She asked where I ___.','lived','did live','do live'],
 ['By Friday I ___ the report.','will have finished','am finish','have finishing'],['I wish I ___ that yesterday.','had known','would know','know'],
 ['Rarely ___ such dedication.','have I seen','I have seen','I saw'],['The proposal was shelved. What happened?','It was put aside.','It was signed.','It became law.'],
 ['His praise was faint at best.','He was hardly enthusiastic.','He was delighted.','He praised loudly.'],['The concession proved moot.','It no longer mattered.','It was decisive.','It was mandatory.']
 ];
 function placement(i=0,score=0){
  if(i===questions.length){
   const level=['A1','A2','B1','B2','C1','C2'][Math.min(5,Math.floor(score/2))];
   const l=course.find(x=>x.level===level&&!passedLesson(x))||course.find(x=>x.level===level);
   change(v=>v.suggest=l.id);
   open('Tavsiya · '+level,'<p>'+score+'/12 to‘g‘ri. Bu taxminiy baho. Natijalaringiz o‘zgarmaydi.</p><a href="#dars/'+l.id+'">'+esc(l.title)+' →</a>');refresh();return
  }
  const [q,...opts]=questions[i];ask('Daraja testi · '+(i+1)+'/12',q,opts,ok=>placement(i+1,score+Number(ok)))
 }
 function ask(title,q,opts,next){
  const a=[...new Set(opts)];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  open(title,'<p lang="en">'+esc(q)+'</p>'+a.map((o,i)=>btn('pick'+i,o)).join(''));
  modal.querySelectorAll('[data-coach^=pick]').forEach((b,i)=>b.onclick=()=>next(a[i]===opts[0]))
 }
 async function practice(review){
  const id=key();await loadCourse();if(key()!==id)return;
  const v=read(),l=lesson(),all=course.filter(x=>x.level===l.level).flatMap(x=>x.words||[]).filter(x=>typeof x[1]==='string');
  const pool=[...(l.words||[]),...all,...course.flatMap(x=>x.words||[])];
  const item=review?due(v)[0]:pool.find(x=>!v.words.includes(x[0])&&!v.review.some(r=>r.en===x[0]));
  if(!item||(!review&&v.words.length>=10)){
   const first=v.review.map(x=>x.due).sort()[0];
   open(review?'Takrorlash':'Kunlik so‘zlar','<p>'+(review?(first?'Keyingi takrorlash · '+first:'Hozircha xatolar yo‘q.'):'Bugungi mashq tugadi!')+'</p>');return
  }
  const [en,uz]=review?[item.en,item.uz]:item;
  const opts=[uz,...all.filter(x=>x[0]!==en&&x[1]!==uz).map(x=>x[1]).sort(()=>Math.random()-.5).slice(0,3)];
  ask(review?'Takrorlash':'So‘zlar · '+v.words.length+'/10',en,opts,ok=>{
   word(en,uz,ok,review);refresh();
   open(ok?'To‘g‘ri!':'Ertaga takrorlaymiz','<p>'+esc(en)+' — '+esc(uz)+'</p>'+btn(review?'review':'words','Davom etish'))
  })
 }
 function voice(b){
  const original=b.previousElementSibling;
  open('Talaffuz','<p>'+esc(original.dataset.english)+'</p>'+btn('original','Asl audio')+btn('mic','Ovozimni yozish')+'<audio controls hidden></audio><small>20 soniyagacha. Yozuv oynani yopganda o‘chadi.</small>');
  const out=modal.querySelector('audio'),mic=modal.querySelector('[data-coach=mic]'),src=modal.querySelector('[data-coach=original]');
  let recorder,stream,url,tid,dead=false;
  const stop=()=>{clearTimeout(tid);if(recorder?.state==='recording')recorder.stop();stream?.getTracks().forEach(t=>t.stop())};
  cleanup=()=>{dead=true;stop();out.pause();if(url)URL.revokeObjectURL(url)};
  src.onclick=()=>{out.pause();original.click()};
  mic.onclick=async()=>{
   if(recorder?.state==='recording'){stop();return}
   mic.disabled=true;out.pause();
   try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(dead){stop();return}
    recorder=new MediaRecorder(stream);const chunks=[];
    recorder.ondataavailable=e=>chunks.push(e.data);
    recorder.onstop=()=>{
     stream.getTracks().forEach(t=>t.stop());
     if(dead)return;
     if(url)URL.revokeObjectURL(url);
     out.src=url=URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType}));out.hidden=false;
     mic.textContent='Qayta yozish';src.disabled=false
    };
    recorder.start();mic.textContent='To‘xtatish';src.disabled=true;tid=setTimeout(stop,20000);
   }catch{stop();message('Mikrofonga ruxsat bering va qayta urining.')}finally{mic.disabled=false}
  }
 }
 const native=window.StudyReminder;
 let last='';
 setInterval(()=>{
  const t=localStorage.getItem('eb-time');
  if(!native&&t&&last!==date()&&new Date().toTimeString().slice(0,5)===t){
   last=date();if(window.Notification?.permission==='granted')new Notification('Englishbek',{body:'Bugungi rejangizni davom ettiring.'});else toast('Dars vaqti!')
  }
 },20000);
 document.addEventListener('click',async e=>{
  const pick=e.target.closest('[data-pick]');
  if(pick&&location.hash.endsWith('/lugat')){
    const box=pick.closest('.drill'),answer=box?.querySelector('[data-pick="'+box.dataset.key+'"]');
    if(answer)word(box.querySelector('h3').textContent,answer.textContent,pick===answer)
  }
  const b=e.target.closest('[data-coach]');if(!b)return;
  const a=b.dataset.coach;
  try{
   if(a==='close')modal.close();
   if(a==='theme'){localStorage.setItem('eb-night',night()?'no':'yes');night();refresh()}
   if(a==='voice')voice(b);
   if(a==='place')placement();
   if(a==='review'||a==='words')await practice(a==='review');
   if(a==='remind'){
    const t=localStorage.getItem('eb-time');
    open('Kunlik eslatma','<p>'+(t?'Yoqilgan · '+esc(t):'O‘chiq')+'</p><input type="time" aria-label="Eslatma vaqti" value="'+esc(t||'19:00')+'">'+btn('enable','Yoqish')+btn('disable','O‘chirish')+(native?'':'<small>Kompyuterda ilova ochiq bo‘lishi kerak.</small>'))
   }
   if(a==='enable'){
    const t=modal.querySelector('input').value;if(!t)return;
    if(native&&!native.set(t))return message('Bildirishnomaga ruxsat bering, so‘ng Yoqish tugmasini qayta bosing.');
    if(!native&&window.Notification?.permission==='default')await Notification.requestPermission();
    localStorage.setItem('eb-time',t);message('Har kuni · '+t)
   }
   if(a==='disable'){native?.set('');localStorage.removeItem('eb-time');message('Eslatma o‘chirildi.')}
   if(a==='recover')open('Parolni tiklash','<input type="email" placeholder="Email" required>'+btn('send','Havola yuborish'));
   if(a==='send'){
    const email=modal.querySelector('input');if(!email.reportValidity())return;
    await client.recover(email.value.trim());message('Hisob mavjud bo‘lsa, tiklash havolasi emailingizga keladi.')
   }
   if(a==='remove')open('Hisobni o‘chirish','<p>Hisobingiz, dars natijalari va mukofotlaringiz butunlay o‘chadi. Tasdiqlash uchun parolingizni va DELETE so‘zini kiriting.</p><input type="password" placeholder="Parol"><input placeholder="DELETE">'+btn('erase','Butunlay o‘chirish'));
   if(a==='erase'){
    const [p,c]=modal.querySelectorAll('input');if(!p.value||c.value!=='DELETE')return message('Parol va DELETE ni kiriting.');
    const id=client.uid(),k=key();b.disabled=true;
    await client.erase(p.value);
    localStorage.removeItem(k);
    for(const name of Object.keys(localStorage))if(name.startsWith('englishbek')&&name.includes(id))localStorage.removeItem(name);
    location.reload()
   }
  }catch(err){b.disabled=false;message(err.message||'Qayta urinib ko‘ring.')}
 });
 return {word,listen:()=>change(v=>v.listen=true),complete:()=>change(v=>v.lesson=true)}
}
