const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844}});p.setDefaultTimeout(5000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const goto=async h=>p.evaluate(h=>location.hash=h,h),el=s=>p.locator(s).first();
 await p.goto('file://'+process.cwd()+'/Englishbek/index.html');
 await goto('profil');
 await el('#mobile-login').waitFor();
 assert.equal(await el('[name=password]').getAttribute('minlength'),'1');
 await el('[data-eb=toggle]').click();
 assert.equal(await el('[name=password]').getAttribute('minlength'),'8');
 await p.getByText('Parolni ko‘rsatish',{exact:true}).first().click();
 assert.equal(await el('[name=password]').getAttribute('type'),'text');
 for(const [level,id,count] of [['B2',282,120],['C1',399,100],['C2',574,80]]){
  await goto('kurs/'+level);
  await el('a[href="#dars/'+id+'"]').waitFor();
  assert.equal(await p.locator('.lessonlist .lessonrow').count(),count);
  await goto('dars/'+id+'/lugat');
  await el('[data-track="'+id+'-word-24"]').waitFor();
  await goto('dars/'+id+'/test');
  await p.getByText('Savol 1 / 25',{exact:true}).waitFor();
 }
 await p.evaluate(()=>{
  localStorage.setItem('englishbek-v1',JSON.stringify({scores:{1:4},days:{'2026-12-28':330}}));
  localStorage.setItem('englishbek-session-kpbwourlcuwtsxawabzx',JSON.stringify({user:{id:'demo',email:'demo@example.org'},access_token:'mock',expires_at:9999999999}));
 });
 let claimed=0,offline=false;
 await p.route('https://*.supabase.co/**',async r=>{
  const url=r.request().url();
  if(offline)return r.abort();
  let json={};
  if(url.includes('eb_init'))json={tokens:0,gems:0,plan:'free',streak:1};
  if(url.includes('englishbek_accounts'))json=[{display_name:'Demo',level:'B1',scores:{},days:{},revision:1,...r.request().postDataJSON()}];
  if(url.includes('eb_sync_review'))json=[{en:'book',uz:'kitob',stage:0,stamp:1,due:'2026-01-01'}];
  if(url.includes('eb_claim_guest')){claimed++;json=true}
  await r.fulfill({json});
 });
 await goto('profil');await p.reload();
 await p.getByText('Bulutga saqlandi',{exact:true}).waitFor();
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage['eb-coach-v2:demo']).review[0].en),'book');
 let msg='';p.once('dialog',d=>{msg=d.message();return d.dismiss()});
 await el('[data-eb=import]').click();assert(msg.includes('2 ta natija')&&msg.includes('demo@example.org'));assert.equal(claimed,0);
 p.once('dialog',d=>d.accept());await el('[data-eb=import]').click();
 await p.waitForFunction(()=>JSON.parse(localStorage['englishbek-v1:demo']).scores[1]===4);
 await p.getByText('Bulutga saqlandi',{exact:true}).waitFor();
 await el('[data-eb=import]').click();assert.equal(claimed,1);
 offline=true;
 await el('#mobile-profile input').fill('Demo two');await el('#mobile-profile button').click();
 p.once('dialog',d=>{msg=d.message();return d.dismiss()});
 await el('[data-eb=exit]').click();assert(msg.includes('Hali sinxronlanmadi'));
 await p.getByText(/2 soniyadan/).waitFor();await p.getByText(/4 soniyadan/).waitFor();
 offline=false;await el('[data-eb=sync]').click();await p.getByText('Bulutga saqlandi',{exact:true}).waitFor();
 assert.deepEqual(errors,[]);console.log('Profile and advanced lesson checks passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
