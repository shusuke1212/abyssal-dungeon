const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..','..');
(async()=>{
 const server=http.createServer((req,res)=>{const f=path.join(root,new URL(req.url,'http://localhost').pathname);fs.readFile(f,(err,data)=>{if(err){res.writeHead(404);return res.end();}res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp'})[path.extname(f)]||'application/octet-stream');res.end(data);});});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
try{browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]});
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:"no-preference"});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.addInitScript(()=>{
   window.tracks=[];
   const Native=window.Audio;
   window.Audio=function(url){const a=new Native(url);tracks.push(a);return a;};
 });
 await page.goto("http://127.0.0.1:"+server.address().port+"/index.html");
 const click=label=>page.getByRole("button",{name:new RegExp("^"+label)}).first().click();
 await page.locator("#start").click();
 await click("魔法研究");await click("研究する");await click("全系統");
 for(const name of ["加熱","ファイアアロー"]){
   await page.locator(".graph-node").filter({hasText:new RegExp("^"+name+"第")}).click();
   await click("研究する");
 }
 await page.locator("#dialogButtons button").last().click();if(await page.locator("#scene.interior:visible").count())await click("野営地へ");
 await page.waitForFunction(()=>tracks[0]?.currentTime>0);
 await page.locator("#sound").click();
 assert.ok(await page.evaluate(()=>tracks[0].paused));
 await page.locator("#sound").click();
 await click("装備");
 await page.waitForFunction(()=>Array.from(document.querySelectorAll("#loadout img")).filter(i=>i.naturalWidth).length===5);
 if(process.env.SHOTS)await page.screenshot({path:"/tmp/kit.png"});
 await click("閉じる");
 const step=async name=>{await click(name);await page.waitForFunction(()=>Dungeon.ready());};
 await click("石門");
 await click("探索へ進む");
 if(process.env.SHOTS)await page.screenshot({path:"/tmp/gallery.png"});
 await step("進む");await step("進む");await step("右を向く");await step("進む");
 await page.waitForFunction(()=>tracks[1]?.currentTime>0&&document.querySelector("#objective").textContent.includes("あなたの手番"));
 await page.evaluate(()=>{
   window.cues=[];
   const play=Stage.play;Stage.play=(...args)=>{cues.push(args[0]);return play(...args)};
 });
 await page.locator("#commands").getByRole("button",{name:/^魔法/}).click();await page.locator('input[type=search]').fill('火矢');
 await page.locator('.magic-choice').first().click();
 await page.waitForTimeout(280);
 if(process.env.SHOTS)await page.screenshot({path:"/tmp/spell.png"});
 await page.waitForFunction(()=>document.querySelector("#objective").textContent.includes("あなたの手番")||document.querySelector("#foe").hidden);
 for(let i=0;i<3&&await page.locator("#foe").isVisible();i++){await click("斬る");await page.waitForFunction(()=>document.querySelector("#objective").textContent.includes("あなたの手番")||document.querySelector("#foe").hidden);}
 await page.waitForFunction(()=>document.querySelector("#foe").hidden);
 assert.ok(await page.evaluate(()=>cues.includes("death")&&tracks[1].paused&&!tracks[0].paused));
 assert.deepEqual(errors,[]);
 console.log("PASS real-time spell, death cue, inventory, mute and scene music",await page.evaluate(()=>cues));
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
