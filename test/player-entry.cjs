const assert=require('node:assert/strict');
module.exports=async function playerEntry(browser,url){
 for(const [player,width,height] of [['Henry',390,844],['Ricky',1366,850]]){
  const page=await browser.newPage({viewport:{width,height}});
  try{
   await page.goto(url+'/?lang=en#battle');
   assert.equal(await page.getByRole('heading',{name:'Card Arena'}).count(),1);
   const options=page.getByRole('link');
   assert.equal(await options.count(),2);
   for(const link of await options.all()){
    const box=await link.boundingBox();
    assert.ok(box.x>=0&&box.x+box.width<=width+1&&box.y+box.height<=height);
   }
   await page.getByRole('link',{name:'PLAY AS '+player.toUpperCase()}).click();
   const cover=page.locator('#player-cover');
   await cover.waitFor();
   const image=cover.locator('img');
   await image.evaluate(el=>el.decode());
   assert.match(await image.getAttribute('src'),new RegExp('/'+player.toLowerCase()+'-cover\\.'));
   assert.equal(await cover.locator('a').count(),0);
   if(player==='Henry')await cover.locator('button').click();
   await cover.waitFor({state:'hidden',timeout:7000});
   await page.locator('#start').waitFor();
   assert.equal(new URL(page.url()).searchParams.get('lang'),'en');
   await page.locator('.brand').click();
   await page.getByRole('link',{name:'PLAY AS RICKY'}).waitFor();
  }finally{await page.close()}
 }
 console.log('PASS portrait/desktop player selection, both covers, skip, auto-entry and return home');
};
