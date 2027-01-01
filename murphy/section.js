/* Englishbek R. Murphy companion — independent local progress and authentic offline audio packs. */
(() => {
  'use strict';
  const lessons=window.EBMurphyData;
  if(!Array.isArray(lessons))throw Error('Missing R. Murphy data');
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const key=()=> 'eb-murphy-progress-v1:'+(window.EB?.uid?.()||'guest');
  const cacheName='englishbek-murphy-audio-v1';
  const local=location.protocol==='file:';
  const path=id=>'./murphy/audio-'+String(id).padStart(2,'0')+'.js';
  const packURL=id=>new URL(path(id),location.href).href;
  const url=(id='',section='',sub='')=>'#murphy'+[id,section,sub].filter(Boolean).map(v=>'/'+v).join('');
  const btn=(action,caption,extra='')=>'<button type="button" data-mu="'+action+'" '+extra+'>'+escape(caption)+'</button>';
  const link=(href,caption,extra='')=>'<a class="mu-button '+extra+'" href="'+href+'">'+escape(caption)+'</a>';
  const read=()=>{try{return JSON.parse(localStorage.getItem(key())||'{}')||{}}catch{return {}}};
  const normalize=s=>String(s??'').normalize('NFKC').trim().toLowerCase().replace(/[‘’`ʻʼ]/g,"'").replace(/\s+/g,' ').replace(/[.!?]+$/,'').trim();
  const writingCorrect=(q,a)=>q.answers.some(x=>normalize(x)===normalize(a));
  let activeAudio=null, audioSerial=0;
  const loaded=new Map();
  function stopAudio(){audioSerial++;if(activeAudio){activeAudio.pause();activeAudio=null}}
  window.addEventListener('hashchange',stopAudio);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAudio()});
  function loadPack(id){
    if(window.EBMurphyAudio?.[id]?.length===30)return Promise.resolve(window.EBMurphyAudio[id]);
    if(loaded.has(id))return loaded.get(id);
    const promise=new Promise((resolve,reject)=>{
      const s=document.createElement('script');s.src=path(id);
      s.onload=()=>{if(window.EBMurphyAudio?.[id]?.length===30)resolve(window.EBMurphyAudio[id]);else{loaded.delete(id);reject(Error('Audio to‘liq emas'));}s.remove()};
      s.onerror=()=>{s.remove();loaded.delete(id);reject(Error('Audio yuklanmadi'));};
      document.head.append(s);
    });
    loaded.set(id,promise);return promise;
  }
  async function savedAudio(id){
    if(local)return true;
    if(!('caches' in window))return false;
    try{return !!(await (await caches.open(cacheName)).match(packURL(id)))}catch{return false}
  }
  async function downloadAudio(id){
    if(local){await loadPack(id);return}
    if(!('caches' in window))throw Error('Bu brauzer oflayn saqlashni qo‘llamaydi.');
    const response=await fetch(packURL(id),{cache:'reload'});
    if(!response.ok)throw Error('Audio faylini yuklab bo‘lmadi.');
    await (await caches.open(cacheName)).put(packURL(id),response);
    // The same package is served by the service worker when offline.
    await loadPack(id);
  }
  function defaults(){
    return {read:false,writing:{i:0,a:{},done:false},choice:{i:0,a:{},done:false},final:{i:0,a:{},done:false},seen:[],card:0,flipped:false,matched:[]};
  }
  function lessonState(all,id){return all[id]||(all[id]=defaults())}
  function score(qs,state,type){return qs.reduce((n,q,i)=>n+Number(type==='writing'?writingCorrect(q,state.a[i]):state.a[i]===q.correct),0)}
  function doneParts(s){return Number(s.read)+Number(s.writing.done&&s.choice.done)+Number(s.matched.length===30)+Number(s.final.done)}
  const layout=(head,body)=>'<header class="mu-hero">'+head+'</header>'+body;
  const status='<p class="mu-status" data-mu-status role="status" aria-live="polite"></p>';
  const bar=(n,max)=>'<progress value="'+n+'" max="'+max+'" aria-label="Jarayon"></progress>';
  function label(l){return l.type==='grammar'?'Grammatika · Unit '+l.unit:'Kundalik ingliz tili'}
  function mount(root){
    if(!root||!root.isConnected)return;
    stopAudio();
    const account=key(), all=read();
    let [,id,section,sub]=location.hash.slice(1).split('/');
    const lesson=lessons.find(l=>String(l.id)===id);
    let s=lesson?lessonState(all,lesson.id):null;
    let selected=null, message='',tone='';
    const live=()=>root.isConnected&&key()===account;
    function save(){
      if(!live())return false;
      try{localStorage.setItem(account,JSON.stringify(all));return true}
      catch{message='Qurilma xotirasi to‘ldi. Natija saqlanmadi.';tone='bad';return false}
    }
    function say(text,type=''){
      message=text;tone=type;const el=root.querySelector('[data-mu-status]');
      if(el){el.textContent=text;el.className='mu-status '+type}
    }
    function audioHeader(){
      return '<div class="mu-audiohead"><span data-mu-audioinfo>30 ta talaffuz</span>'+btn('download',local?'Oflayn audioni tekshirish':'⬇ Audioni yuklab olish','class="mu-secondary"')+'</div>';
    }
    function audioButton(i){return btn('audio','🔊','data-index="'+i+'" class="mu-speaker" aria-label="'+escape(lesson.words[i].en)+' talaffuzi"')}
    function refreshAudio(){
      if(!lesson||!root.querySelector('[data-mu-audioinfo]'))return;
      const node=root.querySelector('[data-mu-audioinfo]');
      savedAudio(lesson.id).then(available=>{if(!live()||!node.isConnected)return;node.textContent=available?'✓ Oflayn audio mavjud':'30 ta talaffuz · yuklab olish mumkin';const b=root.querySelector('[data-mu=download]');if(available&&b){b.textContent='✓ Oflayn mavjud';b.disabled=true}})
    }
    function render(){
      if(!live())return;
      let html='';
      if(!lesson){
        const completed=lessons.filter(l=>all[l.id]?.final?.done).length;
        html=layout('<span class="mu-kicker">ENGLISHBEK · GRAMMATIKA VA AMALIYOT</span><h1>R. Murphy</h1><p>Grammatika va kundalik ingliz tili — navbatma-navbat.</p><div class="mu-progress"><b>'+completed+' / '+lessons.length+' dars yakuniy testi</b>'+bar(completed,lessons.length)+'</div>',
          '<div class="mu-list">'+lessons.map(l=>{const st=all[l.id]||defaults();return '<a class="mu-lesson" href="'+url(l.id)+'"><span class="mu-number '+(l.type==='daily'?'mu-daily':'')+'">'+String(l.id).padStart(2,'0')+'</span><span><small>'+label(l)+'</small><strong lang="en">'+escape(l.title)+'</strong><span>'+escape(l.subtitle)+'</span></span><span class="mu-part">'+doneParts(st)+'/4 ›</span></a>'}).join('')+'</div><p class="mu-muted">'+lessons.length+' ta tayyor dars. Natijalar ushbu qurilmada, hisoblar bo‘yicha alohida saqlanadi. Kurs izohlari va mashqlari Englishbek uchun original tayyorlangan.</p>');
      }else{
        const base=url(lesson.id), title='<a class="mu-back" href="'+(section?base:url())+'">‹ '+(section?'Dars menyusi':'Barcha darslar')+'</a><span class="mu-kicker">'+lesson.id+'-DARS · '+label(lesson)+'</span><h1 lang="en">'+escape(lesson.title)+'</h1><p>'+escape(lesson.subtitle)+'</p>';
        if(!section){
          const tiles=[['explain','Tushuntirish',s.read?'O‘qildi':'Qoidalar, misollar va tarjima','01'],['practice','Mashq',(Object.keys(s.writing.a).length+Object.keys(s.choice.a).length)+'/30 · 2 tur','02'],['words','Yangi so‘zlar',s.matched.length+'/30 moslashtirildi · 3 tur','03'],['final','Yakuniy test',s.final.done?score(lesson.final,s.final,'final')+'/30 to‘g‘ri':Object.keys(s.final.a).length+'/30 javob','04']];
          html=layout(title+'<div class="mu-progress"><b>'+doneParts(s)+' / 4 bo‘lim yakunlandi</b>'+bar(doneParts(s),4)+'</div>','<div class="mu-list">'+tiles.map(([k,t,d,n])=>'<a class="mu-lesson" href="'+url(lesson.id,k)+'"><span class="mu-number">'+n+'</span><span><strong>'+t+'</strong><span>'+escape(d)+'</span></span><span>›</span></a>').join('')+'</div>'+(lesson.id<lessons.length?link(url(lesson.id+1),'Keyingi dars →','mu-secondary'):''));
        }else if(section==='explain'){
          html=layout(title,'<h2>Tushuntirish</h2>'+lesson.rules.map(r=>'<article class="mu-card"><h3>'+escape(r.title)+'</h3><p>'+escape(r.body)+'</p><div class="mu-example"><strong lang="en">'+escape(r.en)+'</strong><span>'+escape(r.uz)+'</span></div></article>').join('')+(lesson.dialogue.length?'<article class="mu-card"><h3>Hayotiy suhbat</h3>'+lesson.dialogue.map(([en,uz])=>'<div class="mu-example"><strong lang="en">'+escape(en)+'</strong><span>'+escape(uz)+'</span></div>').join('')+'</article>':'')+btn('read','O‘qidim, mashqqa o‘tish →','class="mu-primary"'));
        }else if(section==='practice'&&!['writing','choice'].includes(sub)){
          html=layout(title,'<h2>30 ta mashq</h2><div class="mu-list"><a class="mu-lesson" href="'+url(lesson.id,'practice','writing')+'"><span class="mu-number">1</span><span><strong>So‘zni to‘g‘ri shaklga keltiring</strong><span>15 ta yozma mashq · '+Object.keys(s.writing.a).length+'/15</span></span><span>›</span></a><a class="mu-lesson" href="'+url(lesson.id,'practice','choice')+'"><span class="mu-number">2</span><span><strong>Bo‘sh joyni to‘ldiring</strong><span>15 ta variantli mashq · '+Object.keys(s.choice.a).length+'/15</span></span><span>›</span></a></div>');
        }else if(section==='practice'||section==='final'){
          const type=section==='final'?'final':sub,qs=lesson[type],st=s[type],n=qs.length;
          const heading=type==='writing'?'So‘zni to‘g‘ri shaklga keltiring':type==='choice'?'Bo‘sh joyni to‘ldiring':'Yakuniy aralash test';
          let body='<a class="mu-back" href="'+(section==='practice'?url(lesson.id,'practice'):base)+'">‹ Ortga</a><h2>'+heading+'</h2>';
          if(st.done){
            const total=score(qs,st,type);
            body+='<article class="mu-card mu-result"><span>Natija</span><strong>'+total+' / '+n+'</strong><p>'+Math.round(total/n*100)+'% · '+(total>=Math.ceil(n*.8)?'Yaxshi bajarildi!':'Xatolarni ko‘rib, qayta mashq qiling.')+'</p>'+bar(total,n)+'</article>';
            body+='<div class="mu-review">'+qs.map((q,i)=>{const a=st.a[i],ok=type==='writing'?writingCorrect(q,a):a===q.correct;return '<article class="mu-card"><b class="'+(ok?'mu-correct':'mu-wrong')+'">'+(ok?'✓':'✕')+' '+(i+1)+'. '+escape(q.prompt)+'</b><p>Sizning javobingiz: '+escape(type==='writing'?a:q.options[a]??'—')+'</p>'+(!ok?'<p>To‘g‘ri javob: <strong>'+escape(type==='writing'?q.answers[0]:q.options[q.correct])+'</strong></p>':'')+'<small>'+escape(q.why)+'</small></article>'}).join('')+'</div>';
            body+=btn('retry','Qayta boshlash','class="mu-secondary"')+' '+link(type==='writing'?url(lesson.id,'practice','choice'):type==='choice'?url(lesson.id,'words'):base,'Davom etish →','mu-primary');
          }else{
            st.i=Math.max(0,Math.min(n-1,Number(st.i)||0));
            const i=st.i,q=qs[i],a=st.a[i],answered=a!==undefined,feedback=type!=='final'&&answered;
            body+='<div class="mu-meta"><b>Savol '+(i+1)+' / '+n+'</b><span>'+Object.keys(st.a).length+' javob</span></div>'+bar(Object.keys(st.a).length,n)+'<article class="mu-card mu-question"><h3 lang="en">'+escape(q.prompt)+'</h3>';
            if(type==='writing'){
              body+='<p class="mu-hint">Berilgan so‘z: <b>'+escape(q.hint)+'</b></p><form data-mu-writing><label for="mu-answer">Javobingiz</label><input id="mu-answer" name="answer" required autocomplete="off" autocapitalize="none" spellcheck="false" '+(answered?'disabled':'')+' value="'+escape(a??'')+'" placeholder="To‘g‘ri shaklni yozing">'+(!answered?'<button type="submit" class="mu-primary">Tekshirish</button>':'')+'</form>';
            }else{
              body+='<div class="mu-options">'+q.options.map((opt,k)=>btn('pick',String.fromCharCode(65+k)+'. '+opt,'data-index="'+k+'" class="mu-option '+(feedback?(k===q.correct?'mu-good':a===k?'mu-bad':''):(a===k?'mu-selected':''))+'" '+(feedback?'disabled':'')+' aria-pressed="'+(a===k)+'"')).join('')+'</div>';
            }
            if(feedback){const ok=type==='writing'?writingCorrect(q,a):a===q.correct;body+='<div class="mu-feedback '+(ok?'mu-good':'mu-bad')+'"><b>'+(ok?'✓ To‘g‘ri!':'✕ To‘g‘ri javob: '+escape(type==='writing'?q.answers[0]:q.options[q.correct]))+'</b><p>'+escape(q.why)+'</p></div>'}
            body+='</article><div class="mu-nav">'+btn('prev','‹ Oldingi',i===0?'disabled':'')+btn('next',i===n-1?'Natijani ko‘rish':'Keyingi ›',(!answered?'disabled ':'')+'class="mu-primary"')+'</div><div class="mu-dots">'+qs.map((_,j)=>btn('jump',String(j+1),'data-index="'+j+'" class="'+(st.a[j]!==undefined?'mu-answered ':'')+(i===j?'mu-current':'')+'" aria-label="'+(j+1)+'-savol"')).join('')+'</div>';
          }
          html=layout(title,body);
        }else if(section==='words'){
          if(!['list','cards','match'].includes(sub)){
            html=layout(title,'<h2>30 ta yangi so‘z</h2>'+audioHeader()+'<div class="mu-list">'+[['list','So‘zlar ro‘yxati','Tarjima va audio'],['cards','Kartochkalar','30 ta kartochka, tinglash va tarjima'],['match','Moslashtirish',s.matched.length+'/30 juftlik']].map(([k,t,d],i)=>'<a class="mu-lesson" href="'+url(lesson.id,'words',k)+'"><span class="mu-number">'+(i+1)+'</span><span><strong>'+t+'</strong><span>'+escape(d)+'</span></span><span>›</span></a>').join('')+'</div>');
          }else if(sub==='list'){
            html=layout(title,'<a class="mu-back" href="'+url(lesson.id,'words')+'">‹ So‘zlar</a><h2>So‘zlar ro‘yxati</h2>'+audioHeader()+'<div class="mu-list">'+lesson.words.map((w,i)=>'<article class="mu-word"><span class="mu-number">'+(i+1)+'</span><span><strong lang="en">'+escape(w.en)+'</strong><span>'+escape(w.uz)+'</span></span>'+audioButton(i)+'</article>').join('')+'</div>'+link(url(lesson.id,'words','cards'),'Kartochkalarga o‘tish →','mu-primary'));
          }else if(sub==='cards'){
            const i=s.card=Math.max(0,Math.min(29,s.card||0)),w=lesson.words[i];
            html=layout(title,'<a class="mu-back" href="'+url(lesson.id,'words')+'">‹ So‘zlar</a><h2>Kartochkalar</h2>'+audioHeader()+'<div class="mu-meta"><b>'+(i+1)+' / 30</b><span>'+s.seen.length+' ta ko‘rildi</span></div>'+bar(s.seen.length,30)+'<article class="mu-card mu-flash"><small>'+(s.flipped?'Tarjima':'Inglizcha')+'</small><strong lang="'+(s.flipped?'uz':'en')+'">'+escape(s.flipped?w.uz:w.en)+'</strong>'+audioButton(i)+btn('flip',s.flipped?'Inglizchasini ko‘rish':'Tarjimani ochish','class="mu-secondary"')+'</article><div class="mu-nav">'+btn('card-prev','‹ Oldingi',i===0?'disabled':'')+btn('card-next',i===29?'Moslashtirish →':'Keyingi ›','class="mu-primary"')+'</div>');
          }else{
            const remaining=lesson.words.map((_,i)=>i).filter(i=>!s.matched.includes(i));
            let body='<a class="mu-back" href="'+url(lesson.id,'words')+'">‹ So‘zlar</a><h2>Moslashtirish</h2><p>Inglizcha so‘zni tanlang, keyin unga mos tarjimani bosing.</p><div class="mu-meta"><b>'+s.matched.length+'/30 juftlik</b></div>'+bar(s.matched.length,30);
            if(!remaining.length){body+='<article class="mu-card mu-result"><strong>30 / 30</strong><p>Barcha so‘zlar moslashtirildi!</p></article>'+btn('match-reset','Qayta mashq qilish','class="mu-secondary"')+' '+link(url(lesson.id,'final'),'Yakuniy test →','mu-primary')}
            else{
              // Fixed groups of six; array order stays stable after a correct match.
              const start=Math.floor(remaining[0]/6)*6,group=Array.from({length:6},(_,i)=>start+i),right=[...group].sort((a,b)=>((a*17+lesson.id*11)%37)-((b*17+lesson.id*11)%37));
              body+='<div class="mu-match"><div>'+group.map(i=>btn('match-en',lesson.words[i].en,'data-index="'+i+'" '+(s.matched.includes(i)?'disabled class="mu-good"':selected===i?'class="mu-selected"':''))).join('')+'</div><div>'+right.map(i=>btn('match-uz',lesson.words[i].uz,'data-index="'+i+'" '+(s.matched.includes(i)?'disabled class="mu-good"':''))).join('')+'</div></div>';
            }
            html=layout(title,body)
          }
        }else{location.hash=base;return}
      }
      root.innerHTML=html+status;
      if(message)say(message,tone);
      refreshAudio();
    }
    root.onclick=async e=>{
      const b=e.target.closest('[data-mu]');if(!b||b.disabled||!live()||!lesson)return;
      e.stopPropagation();
      const action=b.dataset.mu,i=Number(b.dataset.index);
      if(action==='audio'){
        stopAudio();const serial=audioSerial;b.disabled=true;say('Audio yuklanmoqda…');
        try{
          const pack=await loadPack(lesson.id);if(!live()||serial!==audioSerial)return;
          activeAudio=new Audio(pack[i]);await activeAudio.play();say('Tinglanmoqda: '+lesson.words[i].en);
        }catch{if(live()&&serial===audioSerial)say('Audio ochilmadi. Internetga ulanib audioni yuklab oling.','bad')}
        finally{if(b.isConnected)b.disabled=false}
        return;
      }
      if(action==='download'){
        b.disabled=true;say('Audio yuklanmoqda…');
        try{await downloadAudio(lesson.id);if(live()){say('30 ta audio oflayn foydalanish uchun saqlandi.','ok');refreshAudio()}}
        catch(err){if(live()){say(err.message||'Audio saqlanmadi. Qayta urinib ko‘ring.','bad');b.disabled=false}}
        return;
      }
      if(action==='read'){s.read=true;save();location.hash=url(lesson.id,'practice');return}
      if(action==='flip'){s.flipped=!s.flipped;if(!s.seen.includes(s.card))s.seen.push(s.card);save();render();return}
      if(action==='card-prev'||action==='card-next'){
        if(action==='card-next'&&s.card===29){location.hash=url(lesson.id,'words','match');return}
        s.card=Math.max(0,Math.min(29,s.card+(action==='card-next'?1:-1)));s.flipped=false;save();render();return
      }
      if(action==='match-en'){selected=i;message='';tone='';render();return}
      if(action==='match-uz'){
        if(selected===null){say('Avval inglizcha so‘zni tanlang.');return}
        if(selected===i&&!s.matched.includes(i)){s.matched.push(i);selected=null;save();message='✓ To‘g‘ri moslashtirildi.';tone='ok';render()}
        else say('Mos kelmadi, qayta urinib ko‘ring.','bad');
        return;
      }
      if(action==='match-reset'){if(confirm('Moslashtirish natijasi tozalansinmi?')){s.matched=[];selected=null;save();render()}return}
      if(section!=='practice'&&section!=='final')return;
      const type=section==='final'?'final':sub;
      const st=s[type],qs=lesson[type];
      if(!st||!qs)return;
      if(action==='retry'){if(confirm('Bu mashq natijasini tozalab, qayta boshlaysizmi?')){s[type]={i:0,a:{},done:false};save();render()}return}
      if(st.done)return;
      if(action==='pick'&&(type==='final'||st.a[st.i]===undefined)){if(i>=0&&i<qs[st.i].options.length){st.a[st.i]=i;save();render()}return}
      if(action==='jump'){if(Number.isInteger(i)&&i>=0&&i<qs.length){st.i=i;save();render()}return}
      if(action==='prev'){st.i=Math.max(0,st.i-1);save();render();return}
      if(action==='next'&&st.a[st.i]!==undefined){
        if(st.i===qs.length-1){const left=qs.findIndex((_,j)=>st.a[j]===undefined);if(left>=0){st.i=left;message='Barcha savollarga javob bering.';tone='';}else{st.done=true;message='Natija saqlandi.';tone='ok'}}
        else st.i++;
        save();render()
      }
    };
    root.onsubmit=e=>{
      if(!e.target.matches('[data-mu-writing]')||!live()||!s)return;
      e.preventDefault();e.stopPropagation();
      const st=s.writing,answer=String(new FormData(e.target).get('answer')||'').trim();
      if(!answer||st.a[st.i]!==undefined)return;
      st.a[st.i]=answer.slice(0,160);save();render();
    };
    render();
  }
  const css=document.createElement('style');
  css.textContent=`
  #ebMurphy{--mu-bg:#fff;--mu-ink:#17342d;--mu-line:#d9e6e1;--mu-soft:#e8f5ef;--mu-accent:#116c54;--mu-muted:#536e66;--mu-good:#d7f4e3;--mu-bad:#fbe4e3;max-width:850px;margin:auto;color:var(--mu-ink);font:inherit;line-height:1.5}
  .ebNight #ebMurphy{--mu-bg:#182b32;--mu-ink:#eef7f3;--mu-line:#35514f;--mu-soft:#23443f;--mu-accent:#83d8bd;--mu-muted:#b4cbc3;--mu-good:#164633;--mu-bad:#532d31}
  #ebMurphy *{box-sizing:border-box}
  #ebMurphy h1,#ebMurphy h2,#ebMurphy h3,#ebMurphy p{margin:0 0 12px}
  #ebMurphy h1{font-size:clamp(26px,5vw,39px);line-height:1.15;color:#fff}
  #ebMurphy h2{font-size:21px;color:inherit;margin-top:18px}
  #ebMurphy h3{font-size:17px;color:inherit}
  #ebMurphy .mu-hero{position:relative;display:block;background:linear-gradient(125deg,#173c48,#126651);color:#fff;border-radius:24px;padding:22px;margin:12px 0 16px}
  #ebMurphy .mu-hero p{color:#ddf4ec}
  #ebMurphy .mu-kicker{display:block;color:#a4e2ca;font-size:11px;font-weight:700;letter-spacing:.09em;margin-bottom:9px;text-transform:uppercase}
  #ebMurphy .mu-hero .mu-back{color:#e2f7ed}
  #ebMurphy .mu-progress{display:grid;gap:8px;margin-top:14px}
  #ebMurphy progress{width:100%;height:10px;accent-color:#26b187}
  #ebMurphy .mu-list{display:grid;gap:9px;margin-bottom:15px}
  #ebMurphy .mu-lesson,#ebMurphy .mu-word{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:12px;align-items:center;background:var(--mu-bg);border:1px solid var(--mu-line);border-radius:17px;padding:13px;color:var(--mu-ink);text-decoration:none}
  #ebMurphy .mu-lesson strong,#ebMurphy .mu-word strong{display:block;font-size:16px;line-height:1.35;overflow-wrap:anywhere}
  #ebMurphy .mu-lesson span span,#ebMurphy .mu-word span span,#ebMurphy .mu-lesson small{display:block;color:var(--mu-muted);font-size:13px;margin-top:3px}
  #ebMurphy .mu-number{display:grid;place-items:center;width:42px;height:42px;border-radius:13px;background:#dff0ff;color:#155683;font-size:15px;font-weight:700}
  #ebMurphy .mu-number.mu-daily{background:#dbf3d9;color:#266939}
  #ebMurphy .mu-part{font-size:12px;color:var(--mu-muted)}
  #ebMurphy .mu-card{background:var(--mu-bg);color:var(--mu-ink);padding:16px;border:1px solid var(--mu-line);border-radius:18px;margin:10px 0;overflow-wrap:anywhere}
  #ebMurphy .mu-example{border-left:3px solid #38a586;background:var(--mu-soft);border-radius:8px;padding:10px;margin:8px 0}
  #ebMurphy .mu-example span,#ebMurphy .mu-example strong{display:block}
  #ebMurphy .mu-example span{color:var(--mu-muted);margin-top:4px;font-size:14px}
  #ebMurphy button,#ebMurphy .mu-button,#ebMurphy input{font:inherit;color:var(--mu-ink);min-height:46px;border-radius:13px;border:1px solid var(--mu-line);background:var(--mu-bg);padding:10px 13px;cursor:pointer;text-decoration:none;font-weight:650;overflow-wrap:anywhere}
  #ebMurphy button:disabled{cursor:default;opacity:.6}
  #ebMurphy .mu-button{display:inline-flex;align-items:center;justify-content:center;margin:4px 0}
  #ebMurphy .mu-primary{background:#116c54;color:white;border-color:#116c54}
  #ebMurphy .mu-secondary{background:var(--mu-soft);color:var(--mu-accent)}
  #ebMurphy .mu-back{display:block;color:var(--mu-accent);font-weight:650;font-size:14px;margin:0 0 10px}
  #ebMurphy .mu-nav,#ebMurphy .mu-audiohead,#ebMurphy .mu-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:12px 0}
  #ebMurphy .mu-nav button{flex:1}
  #ebMurphy .mu-hint,#ebMurphy .mu-muted{color:var(--mu-muted);font-size:14px}
  #ebMurphy input{width:100%;font-weight:400;display:block;margin:6px 0 12px;cursor:text}
  #ebMurphy .mu-question h3{font-size:21px;line-height:1.45;white-space:normal}
  #ebMurphy .mu-options{display:grid;gap:8px}
  #ebMurphy .mu-option{text-align:left}
  #ebMurphy .mu-selected{outline:2px solid #28967c;background:var(--mu-soft)}
  #ebMurphy .mu-feedback{padding:12px;border-radius:12px;margin-top:10px}
  #ebMurphy .mu-feedback p{font-size:14px;margin:5px 0 0}
  #ebMurphy .mu-good{background:var(--mu-good);color:var(--mu-ink);border-color:#54b785}
  #ebMurphy .mu-bad{background:var(--mu-bad);color:var(--mu-ink);border-color:#c66868}
  #ebMurphy .mu-correct,#ebMurphy .mu-status.ok{color:#168252}
  #ebMurphy .mu-wrong,#ebMurphy .mu-status.bad{color:#c3484b}
  #ebMurphy .mu-dots{display:flex;gap:5px;overflow-x:auto;padding:4px 0 12px}
  #ebMurphy .mu-dots button{flex:0 0 43px;font-size:13px;padding:4px}
  #ebMurphy .mu-dots .mu-current{outline:2px solid #1f8f73;outline-offset:-2px}
  #ebMurphy .mu-dots .mu-answered{background:var(--mu-soft)}
  #ebMurphy .mu-result{text-align:center;padding:22px}
  #ebMurphy .mu-result strong{display:block;font-size:34px;color:var(--mu-accent)}
  #ebMurphy .mu-review{display:grid;gap:4px}
  #ebMurphy .mu-speaker{width:46px;min-width:46px;padding:6px;background:var(--mu-soft)}
  #ebMurphy .mu-flash{min-height:240px;display:grid;justify-items:center;align-content:center;gap:12px;text-align:center}
  #ebMurphy .mu-flash strong{font-size:clamp(23px,6vw,38px)}
  #ebMurphy .mu-match{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:9px}
  #ebMurphy .mu-match>div{display:grid;gap:8px}
  #ebMurphy .mu-match button{min-height:64px;font-size:14px}
  #ebMurphy .mu-status{font-size:14px;margin:12px 0;min-height:24px}
  #ebMurphy button:focus-visible,#ebMurphy a:focus-visible,#ebMurphy input:focus-visible{outline:3px solid #f3b846;outline-offset:2px}
  @media(max-width:430px){#ebMurphy .mu-hero{padding:17px}#ebMurphy .mu-card{padding:13px}#ebMurphy .mu-lesson,#ebMurphy .mu-word{gap:8px;padding:10px}#ebMurphy .mu-number{width:34px;height:34px}#ebMurphy .mu-lesson strong{font-size:15px}}
  `;
  document.head.append(css);
  window.EnglishbekMurphy={mount};
})();
