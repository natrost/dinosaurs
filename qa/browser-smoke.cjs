const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const pages=['index.html','dinos.html','dino.html?id=tyrannosaurus','compare.html?a=dakotaraptor&b=argentinosaurus','timemachine.html','globe.html','color.html','credits.html'];
(async()=>{let failures=0;for(const [engine,viewport] of [[chromium,{width:1440,height:900}],[webkit,{width:390,height:844}],[webkit,{width:820,height:1180}]]){
const browser=await engine.launch();const context=await browser.newContext({viewport,hasTouch:viewport.width<1000,isMobile:viewport.width<1000});for(const path of pages){const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith('http://127.0.0.1:8766')&&r.status()>=400)errors.push(r.status()+' '+r.url())});try{await page.goto('http://127.0.0.1:8766/'+path,{waitUntil:'domcontentloaded'});await page.waitForTimeout(900);
const skip=page.locator('.skip-link');
assert.equal(await skip.getAttribute('href'),'#page');
assert.equal(await page.locator('main').getAttribute('tabindex'),'-1');
assert.equal(await page.locator('.club-nav').getAttribute('aria-label'),'Main navigation');
const currentPath=path.split('?')[0];
if(['index.html','dinos.html','timemachine.html','globe.html','compare.html'].includes(currentPath))assert.equal(await page.locator('.club-nav [aria-current="page"]').getAttribute('href'),currentPath);
if(currentPath==='dino.html')assert.equal(await page.locator('.club-nav [data-section-active="true"]').getAttribute('href'),'dinos.html');
const current=page.locator('.club-nav a[aria-current="page"], .club-nav a[data-section-active="true"]');
if(await current.count() && await current.isVisible()){
  assert.equal(await current.evaluate(e=>new DOMMatrix(getComputedStyle(e,'::after').transform).a),1);
}
if(path==='index.html' && viewport.width===1440){
  const link=page.locator('.club-nav a[href="dinos.html"]');
  const line=()=>link.evaluate(e=>{const cs=getComputedStyle(e,'::after');return {scale:new DOMMatrix(cs.transform).a,origin:parseFloat(cs.transformOrigin),width:e.offsetWidth};});
  assert.equal((await line()).scale,0);
  assert.ok(Math.abs((await line()).origin-(await line()).width)<2);
  await link.hover();
  await page.waitForTimeout(300);
  assert.equal((await line()).scale,1);
  assert.equal((await line()).origin,0);
  await page.mouse.move(0,0);
  assert.ok(Math.abs((await line()).origin-(await line()).width)<2);
  await page.waitForTimeout(300);
  assert.equal((await line()).scale,0);
  assert.equal(await current.evaluate(e=>new DOMMatrix(getComputedStyle(e,'::after').transform).a),1);
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await link.evaluate(e=>getComputedStyle(e,'::after').transitionDuration),'0s');
  await page.emulateMedia({reducedMotion:'no-preference'});
}
await skip.focus();
assert.equal(await skip.evaluate(el=>document.activeElement===el),true);
await page.keyboard.press('Enter');
await page.waitForFunction(()=>location.hash==='#page');
assert.equal(await page.evaluate(()=>document.activeElement.id),'page');
await page.evaluate(()=>{history.replaceState(null,'',location.pathname+location.search);scrollTo(0,0)});
assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,'horizontal overflow');if(path.startsWith('dino.html')||path.startsWith('compare.html')){await page.locator('#ft').fill('3');await page.locator('#in').fill('2');assert.equal(await page.evaluate(()=>localStorage.getItem('dino-kid-height-in')),'38');await page.locator('#in').fill('12');assert.equal(await page.locator('#in').getAttribute('aria-invalid'),'true');assert.equal(await page.evaluate(()=>localStorage.getItem('dino-kid-height-in')),'38');await page.locator('#in').fill('2');assert.ok(await page.locator('#size-scene svg').count());}if(path==='dinos.html'){
  const cards=page.locator('#list .card');
  const filter=(group,value)=>page.locator('[data-group='+group+'][data-value='+value+']');
  assert.equal(await cards.count(),20);
  if(viewport.width===1440){
    const first=cards.first();
    const state=()=>first.evaluate(card=>{const h=card.querySelector('h3'),line=getComputedStyle(h,'::after'),art=card.querySelector('.card-pic img, .card-pic .silhouette');const scale=v=>v==='none'?1:new DOMMatrix(v).a;return {card:scale(getComputedStyle(card).transform),art:scale(getComputedStyle(art).transform),line:scale(line.transform),origin:parseFloat(line.transformOrigin),width:h.offsetWidth};});
    const idle=await state();assert.equal(idle.card,1);assert.equal(idle.line,0);
    await first.hover();
    await page.waitForTimeout(550);
    const over=await state();assert.ok(Math.abs(over.card-1.06)<.001);assert.equal(over.art,1);assert.equal(over.line,1);assert.equal(over.origin,0);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,'card hover overflow');
    await page.mouse.move(0,0);
    const exit=await state();assert.ok(Math.abs(exit.origin-exit.width)<2);
    await page.waitForTimeout(550);
    const off=await state();assert.equal(off.card,1);assert.equal(off.line,0);
    await first.focus();await page.waitForTimeout(550);
    assert.ok((await state()).line===1 || !(await first.evaluate(e=>e.matches(':focus-visible'))));
    await page.emulateMedia({reducedMotion:'reduce'});
    await first.hover();assert.equal((await state()).card,1);
    await page.mouse.move(0,0);await first.evaluate(e=>e.blur());await page.emulateMedia({reducedMotion:'no-preference'});
  }
  await filter('when','jurassic').click();
  assert.ok(page.url().includes('when=jurassic'));
  assert.equal(await filter('when','jurassic').getAttribute('aria-pressed'),'true');
  assert.ok(await cards.count()>0 && await cards.count()<20);
  await page.reload({waitUntil:'domcontentloaded'});
  assert.equal(await filter('when','jurassic').getAttribute('aria-pressed'),'true');
  await filter('ate','piscivore').click();
  assert.equal(await cards.count(),0);
  assert.equal(await page.locator('#none').isVisible(),true);
  await page.locator('#reset').click();
  assert.equal(await cards.count(),20);
  assert.equal(await page.locator('#none').isVisible(),false);
  assert.ok(!page.url().includes('when=')&&!page.url().includes('ate='));
  await page.locator('#sort').selectOption('az');
  const names=await cards.locator('h3').allTextContents();
  assert.deepEqual(names,[...names].sort((a,b)=>a.localeCompare(b)));
  assert.ok(page.url().includes('sort=az'));
  await page.locator('#sort').selectOption('big');
  assert.equal(await cards.first().getAttribute('href'),'dino.html?id=argentinosaurus');
  await page.locator('#sort').selectOption('old');
  assert.ok(!page.url().includes('sort='));
}if(path==='index.html'){
  const all=page.locator('#dig-all'), found=page.locator('#dig-found');
  await all.waitFor();await all.click({timeout:20000});
  await found.waitFor({state:'visible'});
  const name=await page.locator('#dig-name').textContent();
  assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('dino-dig')).length));
  await page.setViewportSize({width:viewport.height,height:viewport.width});
  await page.waitForTimeout(700);
  await found.waitFor({state:'visible'});
  assert.equal(await page.locator('#dig-name').textContent(),name);
  await page.setViewportSize(viewport);
  await page.waitForTimeout(700);
  await found.waitFor({state:'visible'});
  await page.locator('#dig-next').click();
  await all.waitFor({state:'visible'});
  await page.waitForFunction(()=>!document.getElementById('dig-all').disabled);
  assert.equal(await found.isVisible(),false);
}
if(path==='timemachine.html'){
  const range=page.locator('#time-range');
  await range.waitFor({state:'visible'});
  await range.evaluate(e=>{e.value='100';e.dispatchEvent(new Event('input',{bubbles:true}));});
  await page.waitForFunction(()=>Math.abs(Number(document.getElementById('time-year').textContent)-100)<=1);
  assert.equal(await page.locator('#time-period').textContent(),'Cretaceous');
  assert.equal(await page.locator('.tc-slot:not([aria-hidden="true"])').count(),1);
  const initial=await page.locator('#time-current').textContent();
  await page.locator('#time-next').click();
  await page.waitForFunction(old=>document.getElementById('time-current').textContent!==old,initial);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>matchMedia('(prefers-reduced-motion: reduce)').matches && document.querySelectorAll('#time-list-grid .tc-card').length>=20 && !document.querySelector('.tc-slot'));
  assert.equal(await page.locator('#time-list-grid').isVisible(),true);
}if(path==='color.html'){await page.locator('#auto').click();await page.locator('#wipe').click();}assert.deepEqual(errors,[]);console.log('PASS',engine.name(),viewport.width,path);}catch(e){failures++;console.log('FAIL',engine.name(),viewport.width,path,e.message,errors);}finally{await page.close()}}await browser.close()}process.exitCode=failures?1:0})().catch(e=>{console.error(e);process.exitCode=1});
