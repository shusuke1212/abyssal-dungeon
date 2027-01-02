const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..','..');
(async()=>{
 const server=http.createServer((req,res)=>{const f=path.join(root,new URL(req.url,'http://localhost').pathname);fs.readFile(f,(err,data)=>{if(err){res.writeHead(404);return res.end();}res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'})[path.extname(f)]||'application/octet-stream');res.end(data);});});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
try{browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]});
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:"+server.address().port+"/index.html");
 const click=label=>page.getByRole("button",{name:new RegExp("^"+label)}).first().click();
 await page.locator("#start").click();
 await click("魔法研究");await click("研究する");await click("全系統");
 for(const name of "加熱 水流 腐食".split(" ")){
   await page.locator(".graph-node").filter({hasText:new RegExp("^"+name+"第")}).click();
   await click("研究する");
 }
 await page.locator("#dialogButtons button").last().click();if(await page.locator("#scene.interior:visible").count())await click("野営地へ");
 await click("石門");
 await click("探索へ進む");
 if(process.env.SHOTS)await page.screenshot({path:"/tmp/hall.png"});
 await click("進む");await click("進む");await click("右を向く");await click("進む");
 await page.waitForFunction(()=>document.querySelector("#objective").textContent.includes("あなたの手番"));
 await page.waitForTimeout(500);
 page.setDefaultTimeout(6500);
 await click("部位と地形");
 if(process.env.SHOTS)await page.screenshot({path:"/tmp/parts6.png"});
 await click("鉄環");
 await page.locator("#commands").getByRole("button",{name:/^魔法/}).click();
 await click("物性");
 await click("腐食");
 await page.waitForFunction(()=>document.querySelector("#objective").textContent.includes("あなたの手番"));
 await click("部位と地形");
 assert.match(await page.locator("#dialogButtons").innerText(),/破壊済み/);
 await page.locator("#dialogButtons button").nth(2).click();
 await page.waitForFunction(()=>document.querySelector("#objective").textContent.includes("あなたの手番"));
 await click("持ち替え");await click("鐘楼の戦槌");
 await click("武器技");
 if(process.env.SHOTS)await page.screenshot({path:"/tmp/skill6.png"});
 await click("落鐘");
 await page.waitForTimeout(900);
 assert.deepEqual(errors,[]);console.log("PASS mobile targeting, armor corrosion, field spell and hammer signature");
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
