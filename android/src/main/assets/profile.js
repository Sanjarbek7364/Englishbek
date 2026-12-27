// Loaded inside the offline course closure before its initial render.
(() => {
 const client=window.EB, guest='englishbek-v1', table='englishbek_accounts';
 let owner, mode=false, syncing=false, working=false, timer, status='';
 const localSave=save;
 function selectAccount(){
   clearTimeout(timer);
   owner=client.uid();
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
   report('Saqlash kutilmoqda');
   clearTimeout(timer);timer=setTimeout(sync,1200);
 };
 async function sync(){
   if(!owner||syncing||owner!==client.uid())return;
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
     report(state.pending?'Saqlash kutilmoqda':'Bulutga saqlandi');
     if(state.pending)timer=setTimeout(sync,1200);
     const route=getRoute()[0];
     if(route==='profil'&&!document.activeElement.matches('input,select'))render();
     else if(route==='home'||route==='kurs'||route==='marra')render();
   }catch(e){
     if(!client.hasSession()){selectAccount();render();notify('Hisobga qayta kiring.');}
     else report('Sinxronlanmadi · natija telefonda. Qayta urinib ko‘ring.');
   }finally{syncing=false}
 }
 profile=function(){
   const name=state.name||(owner?'O‘quvchi':'Mehmon');
   const levels=['A1','A2','B1','B2','C1','C2'];
   const done=passedCount();
   return heading('Profil')+`<section class="card" style="background:linear-gradient(125deg,#102844,#116654);color:white">
   <div style="display:flex;gap:14px;align-items:center"><b style="border-radius:50%;padding:14px 18px;background:#ffffff24;font-size:22px">${escape(Array.from(name)[0].toUpperCase())}</b><div style="overflow-wrap:anywhere"><strong>${escape(name)}</strong><br><small id="sync-state" role="status">${escape(status)}</small></div></div>
   <div style="display:flex;justify-content:space-between;gap:10px;margin:20px 0 10px"><div><b>${done} / ${lessons.length}</b><br>Darslar</div><div><b>${Object.values(state.days).filter(n=>n>=300).length}</b><br>Faol kun</div><div><b>${state.tokens}</b><br>Token</div></div>
   <progress style="width:100%;accent-color:#72e4bb" max="${lessons.length}" value="${done}"></progress></section>
   ${!owner?`<section class="card"><h2>${mode?'Hisob yaratish':'Hisobga kirish'}</h2>
   <form class="form" id="mobile-login">
   ${mode?'<label>Ismingiz<input required class="field" maxlength="50" name="display" autocomplete="name"></label>':''}
   <label>Email<input required class="field" type="email" autocomplete="email" name="email"></label>
   <label>Parol<input required class="field" type="password" minlength="6" autocomplete="${mode?'new-password':'current-password'}" name="password"></label>
   <button class="btn" type="submit">${mode?'Ro‘yxatdan o‘tish':'Kirish'}</button>
   <small role="status" id="login-info"></small></form>
   <button class="btn ghost" data-eb="toggle">${mode?'Hisobim bor':'Yangi hisob ochish'}</button></section>`:''}
   <section class="card"><form class="form" id="mobile-profile">
   <label>${owner?'Ismingiz':'Mehmon ismi'}<input class="field" name="display" required maxlength="50" value="${escape(state.name)}"></label>
   <label>Darajangiz<select class="field" name="level"><option value="">Tanlang</option>${levels.map(l=>'<option '+(state.level===l?'selected':'')+'>'+l+'</option>').join('')}</select></label>
   <button class="btn">Saqlash</button></form>
   <label style="display:flex;align-items:center;gap:10px;margin:18px 0"><input type="checkbox" id="effects" ${effectsOn()?'checked':''}> Test va mashqlar ovozi</label>
   ${owner?`<p>Android kursi natijalari veb kursidan alohida saqlanadi.</p><div style="display:flex;flex-wrap:wrap;gap:8px"><button class="btn" data-eb="sync">Sinxronlash</button><button class="btn ghost" data-eb="import">Mehmon natijalarini qo‘shish</button><button class="btn ghost" data-eb="exit">Chiqish</button></div>`:''}</section>`;
 };
 document.addEventListener('submit',async e=>{
   const form=e.target;
   if(!['mobile-login','mobile-profile'].includes(form.id))return;
   e.preventDefault();e.stopImmediatePropagation();
   if(working)return;
   const f=new FormData(form),name=String(f.get('display')||'').trim();
   if(form.id==='mobile-profile'){
     if(!name)return notify('Ism kiriting.');
     state.name=name;state.level=f.get('level');state.edited=true;save();render();return;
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
   if(!owner||syncing)return;
   if(act==='sync')return sync();
   if(act==='import'){
     const g=JSON.parse(localStorage.getItem(guest)||'{}');
     for(const k of ['days','scores'])for(const [key,v] of Object.entries(g[k]||{}))state[k][key]=Math.max(state[k][key]||0,v);
     save();render();await sync();
   }
   if(act==='exit'){
     working=true;clearTimeout(timer);
     try{await client.signout();selectAccount();mode=false;render()}finally{working=false}
   }
 });
 window.addEventListener('online',sync);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden||state.pending)sync()});
 if(owner)sync();
})();
