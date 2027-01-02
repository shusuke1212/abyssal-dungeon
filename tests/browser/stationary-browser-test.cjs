const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..','..');
(async()=>{
 const server=http.createServer((req,res)=>{const f=path.join(root,new URL(req.url,'http://localhost').pathname);fs.readFile(f,(err,data)=>{if(err){res.writeHead(404);return res.end();}res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'})[path.extname(f)]||'application/octet-stream');res.end(data);});});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
 const btn=(name)=>page.locator('#commands').getByRole('button',{name:new RegExp('^'+name)});
 const click=async name=>{await btn(name).click();await page.waitForTimeout(120);};
 const note=()=>page.locator('#note').textContent();
 const key=()=>page.evaluate(()=>Dungeon.key());
 const cast=async name=>{await click('魔法');await page.locator('input[type=search]').fill(name);await page.locator('.magic-choice').filter({hasText:name}).first().click();};
 await page.locator("#extras summary").click();
 await page.locator('#testB1').click();
 // From 1,9 south: move east twice then south twice, face the iron gate.
 await click('左を向く');await click('進む');await click('進む');await click('右を向く');await click('進む');await click('進む');
 assert.equal(await key(),'3,11');assert.equal(await page.evaluate(()=>Dungeon.ahead().key),'3,12');
 // Count actual gate render calls for the next synchronous refresh.
 await page.evaluate(()=>{window.gateDraws=0;const orig=ObstacleArt.draw;ObstacleArt.draw=function(g,o,s,t){if(s?.id==='P06')window.gateDraws++;return orig.call(this,g,o,s,t);};});
 const before=await page.locator('#view').evaluate(c=>c.toDataURL());
 await cast('腐食');assert.match(await note(),/劣化 [123]/);assert.equal(await key(),'3,11');
 assert.equal(await btn('時間経過').count(),0);
 await page.waitForFunction(()=>document.querySelector('#note').textContent.includes('安全な地面'),{},{timeout:5000});
 assert.equal(await key(),'3,11');assert.notEqual(await page.locator('#view').evaluate(c=>c.toDataURL()),before);
 await click('調べる');assert.match(await page.locator('#dialogText').textContent(),/安全な地面.*通行可/);await page.getByRole('button',{name:'再設置（試験）'}).click();
 assert.equal(await key(),'3,11');await click('調べる');assert.match(await page.locator('#dialogText').textContent(),/金属.*通行不可/);await page.getByRole('button',{name:'閉じる',exact:true}).click();
 await cast('腐食');await cast('時間加速');assert.match(await note(),/安全な地面.*通行可/);assert.equal(await key(),'3,11');await click('進む');assert.equal(await key(),'3,12');
 await page.reload();await page.locator('#start').click();await page.locator("#scene").getByRole("button",{name: /石門/}).tap();await page.getByRole('button',{name:/探索へ進む/}).click();
 assert.equal(await page.locator('#dev').isVisible(),false);assert.equal(await btn('時間経過').count(),0);
 const start=await key(),time=await page.locator('#worldTime').textContent();await page.waitForTimeout(1200);
 assert.equal(await key(),start);assert.notEqual(await page.locator('#worldTime').textContent(),time);assert.equal(errors.length,0,errors.join('\n'));
 console.log('PASS Chromium: clock-driven corrosion with stationary player, reset, time acceleration, traversal, normal-mode clock, no page errors');
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
