const assert=require('node:assert/strict');

module.exports=async function teamPickerScroll(browser,url){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 try{
  await page.goto(url+'/teams.html?lang=ko');
  const slot=page.locator('.member').nth(1),list=page.locator('#choices'),rows=list.locator('button');
  const dex=await page.evaluate(async()=> (await (await fetch('/dex.json')).json()).pokemon);
  await slot.tap();
  const session=await page.context().newCDPSession(page);
  const bounds=await list.boundingBox(),x=bounds.x+bounds.width/2;
  const touch=(type,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:y===undefined?[]:[{x,y}]});
  const query=page.locator('#query'),headerTop=(await query.boundingBox()).y;
  const seel=rows.filter({hasText:'Seel'}).first();
  for(let i=0;i<60 && !(await seel.count());i++){
   await touch('touchStart',bounds.y+bounds.height*.85);
   for(let step=1;step<=5;step++)await touch('touchMove',bounds.y+bounds.height*(.85-step*.13));
   await touch('touchEnd');
  }
  assert.ok(await seel.count(),'touch scrolling reaches Seel (#86)');
  assert.ok(Math.abs((await query.boundingBox()).y-headerTop)<2);
  await seel.tap();
  assert.match(await slot.textContent(),/쥬쥬/);
  await slot.tap();
  assert.equal(await list.evaluate(e=>e.scrollTop),0);
  const checkAll=async expected=>{
   while(await rows.count()<expected.length){
    const previous=await rows.count();
    await list.evaluate(e=>{e.scrollTop=e.scrollHeight});
    await page.waitForFunction(n=>document.querySelectorAll('#choices button').length>n,previous,{timeout:3000});
   }
   assert.deepEqual(await rows.locator('b').allTextContents(),expected.map(p=>p.name));
  };
  await checkAll(dex);
  await query.fill('mega');
  const mega=await page.evaluate(data=>Game.search(Game.index({pokemon:data}),'mega',data.length),dex);
  assert.ok(mega.length>16);
  await checkAll(mega);
  await query.fill('피카츄');
  await rows.first().tap();
  assert.match(await slot.textContent(),/피카츄/);
  console.log('Mobile touch picker: selected Seel in slot 2, verified all '+dex.length+' entries and '+mega.length+' Mega search matches.');
 }finally{await page.close()}
};
