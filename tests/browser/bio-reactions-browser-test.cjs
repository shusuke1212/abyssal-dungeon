const assert=require('node:assert/strict'),{chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..','..');
(async()=>{
 const server=http.createServer((req,res)=>{const f=path.join(root,new URL(req.url,'http://localhost').pathname);fs.readFile(f,(err,data)=>{if(err){res.writeHead(404);return res.end();}res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'})[path.extname(f)]||'application/octet-stream');res.end(data);});});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
 const btn=name=>page.locator('#commands').getByRole('button',{name:new RegExp('^'+name)});
 const click=async name=>{await btn(name).click();await page.waitForTimeout(150);};
 const dialog=name=>page.locator('#modal').getByRole('button',{name:new RegExp('^'+name)});
 const text=id=>page.locator('#'+id).textContent();
 const ready=()=>page.waitForFunction(()=>document.querySelector('#objective').textContent.includes('あなたの手番'));
 const cast=async name=>{await click('魔法');await page.locator('input[type=search]').fill(name);await page.locator('.magic-choice').filter({hasText:name}).first().click();await page.waitForFunction(()=>document.querySelector('#objective').textContent.includes('あなたの手番')||document.querySelector('#foe').hidden);};
 await page.locator("#extras summary").click();
 await page.locator('#testB3').click();await click('左を向く');await click('進む');await click('進む');await click('右を向く');
 async function start(material,energy){
  await click('魔法');await page.getByLabel('構成物質',{exact:true}).selectOption(material);await page.getByLabel('エネルギー源',{exact:true}).selectOption(energy);
  await dialog('分類を適用').click();await dialog('実験体と戦う').click();await ready();
 }
 await start('metal','mana');await cast('ファイアアロー');assert.match(await text('ctbOrder'),/敵HP 60\/60/);
 await cast('腐食');assert.match(await text('spellStatus'),/敵：腐食/);await click('退く');
 await start('information','data');await click('斬る');await ready();assert.match(await text('ctbOrder'),/敵HP 60\/60/);
 await cast('ヌル');assert.match(await text('ctbOrder'),/動力 50%/);await cast('ヌル');assert.match(await text('note'),/生体戦で勝利。動力停止/);
 await click('魔法');assert.match(await text('dialogFields'),/前回の戦闘：勝利.*動力 0%/s);await dialog('閉じる').click();
 await start('water','neutral');await cast('アイスニードル');assert.match(await text('spellStatus'),/敵：冷却/);assert.match(await text('ctbOrder'),/敵75/);
 assert.equal(errors.length,0,errors.join('\n'));console.log('PASS Chromium mobile viewport: B3 metal corrosion/fire resistance, information power stop, water freezing, no page errors');
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
