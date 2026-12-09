const assert=require('node:assert/strict');

module.exports=async function testResultHome(browser,url){
 for(const [width,lang] of [[390,'ko'],[1366,'en']]){
  const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
  try{
   await page.addInitScript(()=>localStorage.setItem('arena.mute','true'));
   const hit={kind:'move',i:0,j:1,move:85,round:2,damage:58,hp:[12,0],max:[110,153],effect:'strong',matchup:{type:13,defender:[10,3],factor:2}};
   let battles=0;
   await page.route('**/api/battle/25/6',route=>{battles++;return route.fulfill({json:{winner:0,initial:[110,153],events:[hit]}})});
   await page.goto(url+'/index.html?lang='+lang+'#battle');
   const result=page.locator('#result'),brand=page.locator('header .brand');
   const home=async()=>{
    await page.getByRole('link',{name:'PLAY AS HENRY'}).click();
    await page.getByRole('button',{name:'Continue to the arena'}).click();
    await page.locator('#chooser').waitFor({state:'visible'});
   };
   const finish=async button=>{
    await button.click();await page.locator('#skip').click();await result.waitFor({state:'visible'});
   };
   await finish(page.locator('#start'));
   const reason=await result.locator('.recap-copy').innerText();
   assert.match(reason,lang==='ko'?/10만볼트[\s\S]*전기 기술은 비행 타입에 강해[\s\S]*리자몽.*2배/:/Thunderbolt[\s\S]*Electric moves are strong against Flying[\s\S]*2 times.*Charizard/);
   assert.match(await result.locator('.finish-line').innerText(),/58 → 0/);
   await finish(result.getByRole('button',{name:'RETRY',exact:true}));
   await result.getByRole('button',{name:'HOME',exact:true}).click();await home();
   assert.equal(battles,2);
   await finish(page.locator('#start'));await brand.click();await home();
   await finish(page.locator('#start'));
   await page.locator('nav a[href="#dex"]').click();await brand.click();await home();
   assert.equal(new URL(page.url()).hash,'#battle');
   assert.equal(await page.locator('#slot0 .poke-name').innerText(),lang==='ko'?'피카츄':'Pikachu');
   assert.equal(await page.locator('#slot1 .poke-name').innerText(),lang==='ko'?'리자몽':'Charizard');
  }finally{await page.close()}
 }
 console.log('PASS RETRY, HOME, brand from result/dex, preserved pair, type multiplier and final HP');
};
