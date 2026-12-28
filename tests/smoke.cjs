const {chromium}=require('playwright'),assert=require('assert');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
try{
const p=await browser.newPage({viewport:{width:390,height:840}}),errs=[];
p.on('pageerror',e=>{errs.push(e.message);console.log(e.message,e.stack?.slice(0,165))});
p.setDefaultTimeout(7000);
await p.goto('file://'+process.cwd()+'/Englishbek/index.html');
assert(await p.evaluate(()=>!!(document.getElementById('refresh')&&document.querySelector('.lessonrow')&&typeof updateDone==='function')));
await p.evaluate(()=>updateDone('Ilova va darslar yangilangan.'));
assert(await p.locator('#refresh').isEnabled());
let click=a=>p.locator('[data-coach="'+a+'"]').first().click(),go=async a=>{await p.evaluate(h=>location.hash=h,a);await p.waitForTimeout(220)};
console.log((await p.locator('body').innerText()).slice(0,195));
await click('place');for(let i=0;i<12;i++)await click('pick0');console.log(await p.locator('dialog').innerText());await click('close');
await click('words');await click('pick0');await click('close');
await p.evaluate(()=>coach.word('elephant','fil',false));await p.clock.install();
for(const n of [1,3,7,14]){
 await p.clock.setFixedTime(new Date(await p.evaluate(()=>Date.now())+86400000*n));
 await p.evaluate(()=>coach.word('elephant','fil',true,true))
}
assert(await p.evaluate(()=>!JSON.parse(localStorage['eb-coach-v2:guest']).review.some(x=>x.en==='elephant')));
await go('profil');await click('theme');await click('remind');await click('enable');await click('disable');await click('close');
await click('recover');await click('close');
await go('dars/1/audio');console.log((await p.locator('main').innerText()).slice(0,150));
await click('voice');await click('mic');await p.waitForTimeout(600);await click('mic');await p.waitForTimeout(250);assert(await p.locator('dialog audio').isVisible());await click('close');
await go('dars/1/test');for(let i of [0,1,0,0,2]){await p.locator('[data-answer="'+i+'"]').first().click();await p.locator('[data-action=next]').click()}
await go('home');assert((await p.locator('#coachHome').innerText()).includes('Dars · 1/1'));await go('kurs');assert(await p.locator('#mockEntry').count());assert(!errs.length);await go('home');
await p.locator('a.tile.start').click();
await p.locator('.vtLevel').first().waitFor();
assert.equal(await p.locator('.vtLevel').count(),6);
for(const [l,n] of Object.entries({A1:1176,A2:1466,B1:2595,B2:2544,C1:1034,C2:974})){
 await p.locator('.vtLevel[href="#testlar/'+l+'"]').click();
 await p.locator('.vtList button').first().waitFor();
 assert.equal(await p.locator('.vtList button').count(),n);
 await go('testlar')
}
await go('testlar/B1');
await p.locator('[data-vt=start]').click();
await p.locator('.vtOption').first().waitFor();
assert.equal(await p.locator('.vtStrip button').count(),2595);
await p.locator('[data-answer-id="0"]').click();
assert.equal(await p.locator('.vtStrip .vtOk').count(),1);
await p.locator('[data-vt=next]').click();
await p.locator('.vtOption:not([data-answer-id="1"])').first().click();
assert.equal(await p.locator('.vtStrip .vtBad').count(),1);
await p.locator('[data-vt=jump]').click();
await p.locator('.vtJump input').fill('2595');
await p.locator('.vtJump button').click();
assert.equal(await p.locator('.vtStrip [aria-current]').textContent(),'2595');
await p.reload();
await p.locator('.vtOption').first().waitFor();
assert.equal(await p.locator('.vtStrip [aria-current]').textContent(),'2595');
assert.equal(await p.locator('.vtStrip .vtBad').count(),1);
await p.locator('[data-vt=next]').click();
assert.equal(await p.locator('.vtStrip [aria-current]').textContent(),'3');
assert.deepEqual(errs,[]);
console.log('Six levels, all words, B1 answers, jump, persistence PASS');

}finally{await browser.close()}})()
