const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const web=process.argv[2]==='web';
 const p=await browser.newPage({viewport:{width:web?1280:390,height:844}});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.setDefaultTimeout(10000);
 const loc=s=>p.locator(s),click=s=>loc(s).first().click();
 await p.goto(web?'http://127.0.0.1:8181/':'file://'+process.cwd()+'/staged/index.html');
 await loc('a.tile.start').waitFor();
 if(!web){
  assert(await p.evaluate(()=>!!(document.getElementById('refresh')&&document.querySelector('.lessonrow')&&typeof updateDone==='function')));
  await p.evaluate(()=>updateDone('Darslar yangilangan.'));
  assert(await loc('#refresh').first().isEnabled());
 }
 if(!web){
  await p.evaluate(()=>location.hash='dars/574/lugat');
  await loc('[data-track="574-word-24"]').waitFor();
  await p.evaluate(()=>location.hash='home');
 }
 await click('a.banner[href="#lugat"]');
 for(const [level,count] of Object.entries({A1:1176,A2:1466,B1:2595,B2:2544,C1:1034,C2:974})){
  await click('a[href="#lugat/'+level+'"]');
  await loc('#lookup').waitFor();
  if(!web)assert.equal(parseInt(await loc('#found').textContent()),count);
  assert.equal(await loc('#entries .entry').count(),60);
  await click('[data-more-words]');
  assert.equal(await loc('#entries .entry').count(),120);
  await click('#hideUz');
  await click('#entries summary');
  assert(await loc('#entries details').first().evaluate(d=>d.open));
  await loc('#lookup').fill(await loc('#entries strong').first().textContent());
  assert(await loc('#entries strong').count());
  await click('a[href="#lugat"]');
 }
 await p.evaluate(()=>location.hash='home');
 await click('a.tile.start');
 for(const [level,n] of Object.entries(!web?{A1:1176,A2:1466,B1:2595,B2:2544,C1:1034,C2:974}:{A1:1176,A2:1466,B1:2595,B2:2414,C1:924,C2:884})){
  await loc('.vtLevel').first().waitFor();
  assert.equal(await loc('.vtLevel').count(),6);
  await click('.vtLevel[href="#testlar/'+level+'"]');
  await loc('.vtList button').first().waitFor();
  assert.equal(await loc('.vtList button').count(),n);
  await click('[data-vt=start]');
  await loc('.vtOption').first().waitFor();
  assert.equal(await loc('.vtOption').count(),3);
  assert.equal(await loc('.vtStrip button').count(),n);
  const current=()=>loc('.vtStrip [aria-current]').textContent();
  assert.equal(await current(),'1');
  assert(await loc('#vtBody').innerText().then(v=>v.includes('1 / '+n)));
  await click('[data-answer-id="0"]');
  assert.equal(await loc('.vtStrip .vtOk').count(),1);
  await click('.vtStrip [data-index="1"]');
  assert.equal(await current(),'2');
  await click('.vtOption:not([data-answer-id="1"])');
  assert.equal(await loc('.vtStrip .vtBad').count(),1);
  await click('[data-vt=jump]');
  await loc('.vtJump input').fill(String(n));
  await click('.vtJump button');
  assert.equal(await current(),String(n));
  await p.reload();await loc('.vtOption').first().waitFor();
  assert.equal(await current(),String(n));
  assert.equal(await loc('.vtStrip .vtOk').count(),1);
  assert.equal(await loc('.vtStrip .vtBad').count(),1);
  await click('[data-answer-id="'+(n-1)+'"]');
  await click('[data-vt=next]');
  assert.equal(await current(),'3');
  await click('.vtBar a');
  await click('a[href="#testlar"]');
  console.log('PASS',process.argv[2],level,n);
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})()
