// Loaded inside the offline course closure before its initial render.
(() => {
 const client=window.EB, guest='englishbek-v1', table='englishbek_accounts';
 let owner, mode=false, syncing=false, working=false, timer, status='';
 const localSave=save;
 let delay=0,again=false;
 const reviewKey=id=>'eb-coach-v2:'+id;
 const coachData=id=>JSON.parse(localStorage.getItem(reviewKey(id))||'{"review":[]}');
 const pending=()=>state.pending||Object.keys(state.outbox||{}).length||coachData(owner).changes?.length||coachData(owner).review.some(x=>x.stamp==null);
 function schedule(){
   if(delay)return;
   clearTimeout(timer);timer=setTimeout(sync,1200);
 }
 window.queueReview=schedule;
 async function reviews(id){
   const v=coachData(id);
   const sent=new Map(v.review.filter(x=>x.stamp==null).map(x=>[x.en,{...x,stamp:0}]));
   for(const x of v.changes||[])sent.set(x.en,x);
   const rows=await client.rpc('eb_sync_review',{changes:[...sent.values()]});
   if(id!==owner||id!==client.uid())return;
   const current=coachData(id),merged=new Map(rows.map(x=>[x.en,x]));
   current.changes=(current.changes||[]).filter(x=>sent.get(x.en)?.stamp!==x.stamp);
   for(const x of current.changes){if(x.stage===4)merged.delete(x.en);else merged.set(x.en,x)}
   current.review=[...merged.values()];
   localStorage.setItem(reviewKey(id),JSON.stringify(current));
 }
 function uuid(){
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{
    const n=crypto.getRandomValues(new Uint8Array(1))[0]&15;
    return (c==='x'?n:(n&3)|8).toString(16)
  });
 }
 function passwordButtons(){
  for(const field of document.querySelectorAll('input[type=password]')){
   if(field.dataset.toggleReady)continue;
   field.dataset.toggleReady='1';
   const button=document.createElement('button');
   button.type='button';button.className='btn ghost';button.textContent='Parolni ko‘rsatish';
   button.onclick=()=>{
    field.type=field.type==='password'?'text':'password';
    button.textContent=field.type==='text'?'Parolni yashirish':'Parolni ko‘rsatish';
   };
   (field.closest('label')||field).after(button);
  }
 }
 new MutationObserver(passwordButtons).observe(document.body,{childList:true,subtree:true});
 passwordButtons();
 function selectAccount(){
   clearTimeout(timer);
   delay=0;again=false;owner=client.uid();
   storageKey=owner?guest+':'+owner:guest;
   state={...defaults,scores:{},days:{},b1Expanded:true};
   state=load();quiz=null;
   if(!owner){if((state.tokens||state.gems)&&!state.legacyWallet)state.legacyWallet={tokens:state.tokens,gems:state.gems};state.tokens=0;state.gems=0;state.plan='free';state.serverStreak=0}
   status=owner?'Ulanmoqda…':'Mehmon · shu telefonda';
 }
 selectAccount();
 function report(msg){
   status=msg;
   if($('sync-state'))$('sync-state').textContent=msg;
 }
 const body=()=>({display_name:state.name||'',level:state.level||null,scores:state.scores,days:state.days});
 save=function(){
   if(!owner)return localSave();
   state.pending=true;localSave();
   report('Saqlash kutilmoqda');schedule();
 };
 async function sync(){
   if(!owner||owner!==client.uid())return;
   if(syncing){again=true;return}
   clearTimeout(timer);again=false;
   syncing=true;
   const id=owner;
   try{
     const wallet=await client.rpc('eb_init',{p_name:state.edited?state.name:null});
     if(owner!==id||client.uid()!==id)return;
     Object.assign(state,{tokens:wallet.tokens,gems:wallet.gems,serverStreak:wallet.streak,plan:wallet.plan});
     for(const [l,q] of Object.entries(state.outbox||{})){
       if(client.uid()!==id)return;
       const r=await client.rpc('eb_mobile',{l:Number(l),a:q.a});
       if(owner!==id)return;
       state.tokens=r.tokens;
       if(JSON.stringify(state.outbox[l])===JSON.stringify(q))delete state.outbox[l];
       if(quiz?.done&&quiz.id===Number(l)){quiz.reward=r.reward;if(r.reward)notify('+'+r.reward+' token')}
       localSave();
     }
     const path=table+'?user_id=eq.'+encodeURIComponent(id);
     const [remote]=await client.api(path);
     if(owner!==id||id!==client.uid())return;
     if(!remote){
       if(!state.name){
         const user=await client.rpc('eb_init');
         if(owner!==id)return;
         state.name=state.name||user.display_name;
       }
       state.pending=true;
     }
     if(state.pending){
       if(remote&&remote.revision!==state.rev){
         for(const k of ['scores','days']){
           for(const [key,n] of Object.entries(remote[k])){
             if(/^\d+(?:-\d{1,2}){0,2}$/.test(key))state[k][key]=Math.max(state[k][key]||0,n);
           }
         }
         if(!state.edited)state.name=remote.display_name;
         if(!state.edited)state.level=remote.level;
       }
       const payload=body(),sent=JSON.stringify(payload);
       const [row]=await client.api(remote?path+'&revision=eq.'+remote.revision:table,payload,remote?'PATCH':'POST','return=representation');
       if(!row)throw Error('retry');
       if(owner!==id)return;
       state.rev=row.revision;
       state.pending=sent!==JSON.stringify(body());
       if(!state.pending)state.edited=false;
     }else{
       Object.assign(state,{name:remote.display_name,level:remote.level,scores:remote.scores,days:remote.days,rev:remote.revision});
     }
     localSave();
     await reviews(id);
     if(id!==owner||client.uid()!==id)return;
     delay=0;
     report(pending()?'Saqlash kutilmoqda':'Bulutga saqlandi');
     if(pending())schedule();
     const route=getRoute()[0];
     if(route==='profil'&&!document.activeElement.matches('input,select'))render();
     else if(route==='home'||route==='kurs'||route==='marra')render();
   }catch(e){
     if(!client.hasSession()){selectAccount();render();notify('Hisobga qayta kiring.');}
     else if(owner===id){
       delay=Math.min(120000,delay?delay*2:2000);
       report('Natija telefonda · '+delay/1000+' soniyadan so‘ng qayta urinamiz.');
       clearTimeout(timer);timer=setTimeout(sync,delay);
     }
   }finally{syncing=false;if(again&&!delay&&owner)schedule()}
 }
 profile=function(){
   const name=state.name||(owner?'O‘quvchi':'Mehmon');
   const levels=['A1','A2','B1','B2','C1','C2'];
   const done=passedCount();
   return heading('Profil')+`<section class="card" style="background:linear-gradient(125deg,#102844,#116654);color:white">
   <div style="display:flex;gap:14px;align-items:center"><b style="border-radius:50%;padding:14px 18px;background:#ffffff24;font-size:22px">${escape(Array.from(name)[0].toUpperCase())}</b><div style="overflow-wrap:anywhere"><strong>${escape(name)}</strong><br>${owner?'<small>'+escape(client.email())+'</small><br>':''}<small id="sync-state"  role="status">${escape(status)}</small></div></div>
   <div style="display:flex;justify-content:space-between;gap:10px;margin:20px 0 10px"><div><b>${done} / ${lessons.length}</b><br>Darslar</div><div><b>${Object.values(state.days).filter(n=>n>=300).length}</b><br>Faol kun<br><small>kamida 5 daqiqa o‘qilgan kun</small></div><div><b>${state.tokens}</b><br>Token</div></div>
   <progress style="width:100%;accent-color:#72e4bb" max="${lessons.length}" value="${done}"></progress></section>
   ${!owner?`<section class="card"><h2>${mode?'Hisob yaratish':'Hisobga kirish'}</h2>
   <form class="form" id="mobile-login">
   ${mode?'<label>Ismingiz<input required class="field" maxlength="50" name="display" autocomplete="name"></label>':''}
   <label>Email<input required class="field" type="email" autocomplete="email" name="email"></label>
   <label>Parol<input required class="field" type="password" minlength="${mode?8:1}" placeholder="${mode?'Kamida 8 belgi':'Parol'}" autocomplete="${mode?'new-password':'current-password'}" name="password"></label>
   <button class="btn" type="submit">${mode?'Ro‘yxatdan o‘tish':'Kirish'}</button>
   <small role="status" id="login-info"></small></form>
   <button class="btn ghost" data-eb="toggle">${mode?'Hisobim bor':'Yangi hisob ochish'}</button></section>`:''}
   <section class="card"><form class="form" id="mobile-profile">
   <label>${owner?'Ismingiz':'Mehmon ismi'}<input class="field" name="display" required maxlength="50" value="${escape(state.name)}"></label>
   <label>Darajangiz<select class="field" name="level"><option value="">Tanlang</option>${levels.map(l=>'<option '+(state.level===l?'selected':'')+'>'+l+'</option>').join('')}</select></label>
   <button class="btn">Saqlash</button></form>
   <label style="display:flex;align-items:center;gap:10px;margin:18px 0"><input type="checkbox" id="effects" ${effectsOn()?'checked':''}> Test va mashqlar ovozi</label>
   ${owner?`<p>Bu ilovadagi natijalar saytdagi natijalarga qo‘shilmaydi.</p><div style="display:flex;flex-wrap:wrap;gap:8px"><button class="btn" data-eb="sync">Sinxronlash</button><button class="btn ghost" data-eb="import">Mehmon natijalarini qo‘shish</button><button class="btn ghost" data-eb="exit">Chiqish</button></div>`:''}</section>`;
 };
 document.addEventListener('submit',async e=>{
   const form=e.target;
   if(!['mobile-login','mobile-profile'].includes(form.id))return;
   e.preventDefault();e.stopImmediatePropagation();
   if(working)return;
   const f=new FormData(form),name=String(f.get('display')||'').trim();
   if(form.id==='mobile-profile'){
     if(!name)return notify('Ism kiriting.');
     state.name=name;state.level=f.get('level');state.edited=true;save();render();notify('Saqlandi');return;
   }
   const info=$('login-info');working=true;info.textContent='Ulanmoqda…';
   try{
     const email=f.get('email').trim(),pw=f.get('password');
     if(mode){
       const r=await client.signup(name,email,pw);
       if(r.confirmation){info.textContent='Emaildagi havolani tasdiqlang, keyin hisobga kiring.';form.reset();return}
     }else await client.signin(email,pw);
     selectAccount();render();await sync();
   }catch(err){info.textContent=err.status?err.message:'Internetni tekshirib qayta urinib ko‘ring.'}
   finally{working=false}
 },true);
 document.addEventListener('click',async e=>{
   const b=e.target.closest('[data-eb]');if(!b||working)return;
   const act=b.dataset.eb;
   if(act==='toggle'){mode=!mode;render();return}
   if(!owner)return;
   if(act==='sync')return sync();
   if(act==='import'){
     const id=owner;
     working=true;
     try{
       const g=JSON.parse(localStorage.getItem(guest)||'{}');
       const ledger=JSON.parse(localStorage.getItem(guest+'-imports')||'{}'),items=[];
       for(const k of ['scores','days']){
        for(const [key,v] of Object.entries(g[k]||{})){
         if(!/^\d+(?:-\d{1,2}){0,2}$/.test(key)||!Number.isFinite(v)||v<0)continue;
         const tag=k+'/'+key+'/'+v;
         const slot=ledger[tag]||{id:uuid()};
         ledger[tag]=slot;
         if(!slot.done)items.push({k,key,v,slot});
        }
       }
       if(!items.length)return notify('Yangi mehmon natijasi yo‘q.');
       const count=items.filter(x=>x.k==='scores').length;
       if(!confirm(items.length+' ta natija ('+count+' ta dars, '+(items.length-count)+' ta kun) '+(client.email()||id)+' hisobiga qo‘shilsinmi?'))return;
       localStorage.setItem(guest+'-imports',JSON.stringify(ledger));
       if(!await client.rpc('eb_claim_guest',{ids:items.map(x=>x.slot.id)}))throw Error('claim');
       if(owner!==id||client.uid()!==id)return;
       for(const {k,key,v,slot} of items){
        state[k][key]=Math.max(state[k][key]||0,v);
        slot.done=true;
       }
       save();
       const snapshot=JSON.parse(localStorage.getItem(storageKey)||'{}');
       if(!items.every(x=>snapshot[x.k]?.[x.key]>=x.v))throw Error('storage');
       localStorage.setItem(guest+'-imports',JSON.stringify(ledger));
       render();notify('Qo‘shildi');await sync();
     }catch(err){notify(err.message.includes('guest_taken')?'Natija boshqa hisobga qo‘shilgan.':'Qo‘shilmadi. Internet va xotirani tekshiring.')}
     finally{working=false}
   }
   if(act==='exit'){
     if(pending()&&!confirm('Hali sinxronlanmadi, baribir chiqasizmi?'))return;
     working=true;clearTimeout(timer);
     try{await client.signout();selectAccount();mode=false;render()}finally{working=false}
   }
 });
 window.addEventListener('online',sync);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden||state.pending)sync()});
 if(owner)sync();
})();
