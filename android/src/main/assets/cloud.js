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
  const rpc=(name,body={})=>api('rpc/'+name,body);
  const getProgress=()=>api('eb_progress?select=lesson_id,section,best_score,attempts&user_id=eq.'+encodeURIComponent(uid()));
  const getDays=()=>api('eb_days?select=day,seconds&user_id=eq.'+encodeURIComponent(uid())+'&order=day.desc&limit=400');
  const ranking=(limit=100)=>api('eb_profiles?select=user_id,display_name,tokens,gems,streak,total_seconds,plan&order=tokens.desc,user_id.asc&limit='+limit);
  const messages=(id=uid())=>api('eb_messages?select=id,user_id,sender,body,created_at&user_id=eq.'+encodeURIComponent(id)+'&order=created_at.asc&limit=200');
  const send=(body,id=uid(),sender='learner')=>api('eb_messages',{user_id:id,sender,body},'POST','return=minimal');
  return {uid,admin,signin,signup,signout,restoreCallback,token,api,rpc,getProgress,getDays,ranking,messages,send,hasSession:()=>!!session};
})();