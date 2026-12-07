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

 const ctx=await browser.newContext({viewport:{width:320,height:780},reducedMotion:'reduce',serviceWorkers:'block'});
 const pg=await ctx.newPage(),errors=[];
 pg.on('pageerror',e=>errors.push(String(e)));
 const base='http://127.0.0.1:'+server.address().port+'/surahs/036-yasin/';
 await pg.goto(base+'#ayah-33');
 await pg.locator('#learned').waitFor();
 const studied=await pg.locator('#current article [lang=ar]').first().textContent();
 await pg.locator('#learned').check();
 const saved=await pg.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
 await pg.reload();await pg.locator('#learned').waitFor();
 assert.equal(await pg.locator('#learned').isChecked(),true);
 assert.equal(await pg.locator('#current article [lang=ar]').first().textContent(),studied);
 assert.equal(await pg.locator('#audio').getAttribute('preload'),'none');
 assert.equal(await pg.locator('#audio').isVisible(),true);
 const src=await pg.locator('#audio').getAttribute('src');assert.match(src,/Husary_128kbps\/036033\.mp3$/);
 await pg.locator('[data-action=single-picture]').click();
 await pg.locator('#current [data-scene-hint]').first().press('Enter');
 await pg.locator('[data-action=picture-answer]').press('Enter');
 assert.equal(await pg.locator('#picture-answer li').count(),1);
 assert.equal(await pg.locator('#picture-answer [lang=ar]').textContent(),studied);
 // Navigate to each ayah through its own thumbnail and decode the full card.
 await pg.selectOption('#mode','study');
 let total=0;
 for(let p=0;p<17;p++){
  const part=pg.locator('#part-'+p);
  const blk=await part.evaluate(el=>el.closest('.block').id.slice(6));
  await pg.locator('button[data-action=block][data-value="'+blk+'"]').click();
  if(!await part.evaluate(el=>el.open))await part.locator('summary').click();
  const tiles=part.locator('.ayah-collage button');
  await tiles.first().waitFor({state:'attached'});
  const range=await tiles.evaluateAll(items=>items.map(b=>Number(b.dataset.value)));
  assert.ok(range.length>0);
  for(const n of range){
   await part.locator('.ayah-collage [data-value="'+n+'"]').click();
   const im=pg.locator('#current .scene-frame img');
   await im.scrollIntoViewIfNeeded();await im.evaluate(el=>el.decode());
   assert.match(await im.getAttribute('src'),new RegExp('/ayah/'+String(n).padStart(2,'0')+'[.]webp'));
   assert.equal(await pg.locator('#current article h3').textContent(),'36:'+n);
   assert.equal(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   total++;
  }
 }
 assert.equal(total,83);
 assert.equal(await pg.locator('.scene-motion').count(),0);
 await pg.goto(base+'#ayah-33');await pg.reload();await pg.locator('#learned').waitFor();
 assert.equal(await pg.locator('#learned').isChecked(),true);
 const persisted=await pg.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
 for(const [key,value] of Object.entries(saved)){if(!key.includes('position'))assert.equal(persisted[key],value);}
 console.log('PASS 17 part collages, 83 unique ayah cards, blind single-ayah recall, original Arabic, existing local progress');
 const pageUrl=pg.url();
 const network=[];pg.on('response',r=>{if(r.url().includes('036033.mp3'))network.push(r.status())});
 pg.on('requestfailed',r=>{if(r.url().includes('036033.mp3'))console.log('Audio network',r.failure()?.errorText)});
 await pg.locator('#current [data-action=play]').click();
 try{await pg.waitForFunction(()=>{const a=document.querySelector('audio');return a.readyState>=2&&a.currentTime>.25;},null,{timeout:35000});}
 catch(e){console.log('Audio diagnostics',network,await pg.locator('#audio-status').textContent(),await pg.locator('audio').evaluate(a=>({src:a.currentSrc,error:a.error?.message})));throw e;}
 assert.equal(pg.url(),pageUrl);
 console.log('PASS original al-Husary MP3 decoded and played in place',network);
 await pg.locator('#audio').evaluate(a=>a.pause());
 await pg.locator('[data-action=quick-picture]').click();
 await pg.locator('#current [data-scene-hint]').first().press('Enter');
 await pg.locator('[data-action=picture-answer]').press('Enter');
 await pg.locator('[data-action=picture-play]').click();
 await pg.waitForFunction(()=>{const a=document.querySelector('audio');return a.currentTime>.25&&Number.isFinite(a.duration)});
 await pg.locator('#audio').evaluate(a=>{a.currentTime=Math.max(0,a.duration-.12)});
 await pg.waitForFunction(()=>{const a=document.querySelector('audio');return a.currentSrc.endsWith('036034.mp3')&&a.currentTime>.15},null,{timeout:35000});
 assert.equal(pg.url(),pageUrl);
 assert.equal(await pg.locator('#picture-answer li').count(),4);
 console.log('PASS in-page part recitation advanced from 36:33 to 36:34 without losing the answer');
 assert.deepEqual(errors,[]);
 await ctx.close();
 }finally{await browser.close();server.close();}
})().catch(err=>{console.error(err);process.exit(1);});
