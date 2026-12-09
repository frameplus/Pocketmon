const assert=require('node:assert/strict');

module.exports=async function testBilingualBattle(browser,url){
 for(const [width,lang] of [[390,'ko'],[1366,'en']]){
  const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.addInitScript(()=>localStorage.setItem('arena.mute','true'));
   await page.goto(url+'/index.html?lang='+lang+'#battle');
   for(const [slot,query,ko,en] of [[0,'blASToise','거북왕','Blastoise'],[1,'리자몽','리자몽','Charizard']]){
    const side=page.locator('#slot'+slot),input=side.locator('input');
    await input.fill(query);
    const first=side.locator('.suggest button').first(),label=await first.innerText();
    assert.ok(label.includes(ko)&&label.includes(en),label);
    await input.dispatchEvent('keydown',{key:'Enter',isComposing:true});
    assert.ok(await first.isVisible());
    await input.press('Enter');
    assert.equal(await side.locator('.poke-name').innerText(),lang==='ko'?ko:en);
   }
   await page.locator('#start').click();
   await page.locator('#skip').click();await page.locator('.recap-copy').waitFor();
   const solo=await page.locator('.recap-copy').innerText();
   assert.match(solo,lang==='ko'?/물 기술은 불꽃 타입에 강해/:/Water moves are strong against Fire/);
   console.log(width,lang,solo);
   await page.goto(url+'/teams.html?lang='+lang);
   const preview=page.locator('#team-preview');
   await preview.locator('.card').first().waitFor();
   assert.equal(await preview.locator('.compare-row').count(),6);
   for(const [slot,query,ko,en] of [[0,'거북왕','거북왕','Blastoise'],[1,'CHARIZARD','리자몽','Charizard']]){
    await preview.locator('.front').nth(slot).click();
    await page.locator('#query').fill(query);
    const first=page.locator('#choices button').first(),label=await first.innerText();
    assert.ok(label.includes(ko)&&label.includes(en),label);
    await page.locator('#query').dispatchEvent('keydown',{key:'Enter',isComposing:true});
    assert.ok(await first.isVisible());
    await page.locator('#query').press('Enter');
    assert.equal(await preview.locator('.poke-name').nth(slot).innerText(),lang==='ko'?ko:en);
   }
   if(width<600){
    await preview.locator('.face-toggle').first().click();
    assert.ok(await preview.locator('.stats').first().isVisible());
   }
   await page.locator('#round-tabs button').nth(1).click();
   assert.notEqual(await preview.locator('.poke-name').first().innerText(),lang==='ko'?'거북왕':'Blastoise');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await page.locator('#launch').click();
   await page.frameLocator('iframe').locator('#skip').waitFor();
   const frame=await page.locator('iframe').boundingBox();assert.equal(frame.width,width);assert.ok(frame.height>735);
   await page.locator('#finish').click();await page.locator('.duel').first().waitFor();
   assert.equal(await page.locator('.duel>button').count(),3);
   assert.match(await page.locator('.duel').first().innerText(),lang==='ko'?/물 기술은 불꽃 타입에 강해/:/Water moves are strong against Fire/);
   assert.equal(errors.length,0,errors.join('\n'));
  }finally{await page.close()}
 }
 console.log('PASS bilingual names, IME, shared cards and arena, and water/fire recaps');
};
