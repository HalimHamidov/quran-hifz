const {chromium}=require(process.env.RUNNER_TEMP+'/yasin-qa/node_modules/playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.ttf':'font/ttf'};
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=path.join(process.cwd(),pathname,pathname.endsWith('/')?'index.html':'');
  const bytes=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(bytes);
 }catch{res.writeHead(404).end();}
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 try{
 for(const width of [320,375,430])for(const colorScheme of ['light','dark']){
  const ctx=await browser.newContext({viewport:{width,height:820},colorScheme,serviceWorkers:'block'});
  const pg=await ctx.newPage();const errors=[];const requests=[];
  pg.on('pageerror',e=>errors.push(String(e)));pg.on('request',req=>requests.push(req.url()));
  await pg.goto('http://127.0.0.1:'+server.address().port+'/surahs/036-yasin/',{waitUntil:'domcontentloaded'});
  await pg.locator('#learned').waitFor();
  assert.equal(requests.some(p=>/yasin\/\d+\.webp/.test(p)),false);
  assert.equal(requests.some(p=>p.includes('scene-motion')),false);
  for(const [part,block,lo,hi] of [[5,2,33,36],[7,2,41,44],[10,4,55,58]]){
   await pg.selectOption('#mode','study');
   await pg.locator('button[data-action=block][data-value="'+block+'"]').click();
   const partEl=pg.locator('#part-'+part);
   if(!await partEl.evaluate(d=>d.open))await partEl.locator('summary').click();
   await partEl.locator('[data-action=picture]').click();
   const current=pg.locator('#current'),fig=current.locator('figure');
   await fig.locator('img').scrollIntoViewIfNeeded();
   await fig.locator('img').evaluate(i=>i.decode());
   assert.equal(await current.locator('[lang=ar]').count(),0);
   assert.equal(await pg.locator('#range-summary').isVisible(),false);
   assert.equal(await pg.locator('#player').isVisible(),false);
   assert.equal(await current.getByText('Показать аяты').isVisible(),false);
   const pin=fig.locator('.scene-pin');await pin.focus();await pg.keyboard.press('Enter');
   assert.equal(await fig.locator('.scene-hint').isVisible(),true);
   const reveal=current.getByText('Показать аяты');await reveal.focus();await pg.keyboard.press('Space');
   assert.equal(await current.locator('.picture-answer li').count(),hi-lo+1);
   assert.equal(await current.locator('.picture-answer li small').first().textContent(),'36:'+lo);
   assert.equal(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   const motion=fig.getByRole('button',{name:'Оживить',exact:true});await motion.click();
   await fig.locator('.scene-motion').waitFor();await fig.getByRole('button',{name:'Остановить'}).click();
   assert.equal(await fig.locator('.scene-motion').count(),0);
   await pg.emulateMedia({reducedMotion:'reduce'});assert.equal(await motion.isVisible(),false);
   await pg.emulateMedia({reducedMotion:'no-preference'});
   assert.equal(await current.getByText('Послушать аль-Хусари').isVisible(),true);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS three pilot scenes, keyboard, themes, reduced motion, answers, mobile layout',width,colorScheme);
  await ctx.close();
 }
 }finally{await browser.close();server.close();}
})().catch(err=>{console.error(err);process.exit(1);});
