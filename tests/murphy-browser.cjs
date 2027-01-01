// End-to-end browser smoke test: download a pronunciation pack, reload offline,
// and play a saved word. The mock-independent data/UI checks are in murphy.cjs.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs');
const base=process.cwd(),types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png'};
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const file=path.resolve(base,'.'+(pathname==='/'?'/index.html':pathname));
 if(!file.startsWith(base+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
 fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/',browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844}}),p=await context.newPage();
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(15000);
  await p.goto(url);await p.locator('a.mu-home-entry').click();
  await p.locator('#ebMurphy .mu-lesson').first().waitFor();
  assert.equal(await p.locator('#ebMurphy .mu-lesson').count(),20);
  await p.locator('a[href="#murphy/20"]').click();
  await p.locator('a[href="#murphy/20/words"]').waitFor();
  await p.evaluate(()=>location.hash='murphy');
  await p.locator('a[href="#murphy/1"]').click();
  await p.locator('a[href="#murphy/1/practice"]').waitFor();
  assert.equal(await p.locator('#ebMurphy .mu-lesson').count(),4);
  await p.locator('a[href="#murphy/1/practice"]').click();
  await p.locator('a[href="#murphy/1/practice/writing"]').click();
  const answer=await p.evaluate(()=>window.EBMurphyData[0].writing[0].answers[0]);
  await p.locator('#mu-answer').fill(answer);await p.locator('[data-mu-writing] button[type=submit]').click();await p.locator('.mu-feedback.mu-good').waitFor();
  await p.locator('[data-mu=next]').click();await p.reload();await p.locator('#mu-answer').waitFor();
  assert((await p.locator('.mu-meta').innerText()).includes('2 / 15'));
  await p.evaluate(()=>location.hash='murphy/1/words/list');await p.locator('.mu-word').first().waitFor();
  assert.equal(await p.locator('.mu-word').count(),30);
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await p.locator('[data-mu=download]').click();await p.waitForFunction(()=>document.querySelector('[data-mu-audioinfo]')?.textContent.includes('Oflayn audio mavjud'));
  assert(await p.evaluate(async()=>!!await (await caches.open('englishbek-murphy-audio-v1')).match(new URL('./murphy/audio-01.js',location.href))));
  await context.setOffline(true);await p.reload();await p.locator('.mu-word').first().waitFor();
  await p.locator('[data-mu=audio]').first().click();await p.waitForFunction(()=>document.querySelector('[data-mu-status]')?.textContent.includes('Tinglanmoqda:'));
  await p.evaluate(()=>location.hash='murphy/1/words/cards');await p.locator('[data-mu=flip]').click();
  assert((await p.locator('.mu-flash').innerText()).includes('suv sepgich'));
  assert.deepEqual(errors,[]);console.log('PASS: actual browser navigation, persisted answer, offline audio after reload, cards');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
