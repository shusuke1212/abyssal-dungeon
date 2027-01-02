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
 await click("魔法研究");await click("研究する");
 const node=name=>page.locator(".graph-node").filter({hasText:new RegExp("^"+name+"第")});
 await node("水生成").click();
 assert.ok(await page.locator(".research-detail button").isDisabled());
 assert.ok(await page.getByRole("button",{name:/研究点を振り直す/}).isDisabled());
 assert.match(await page.locator("#dialogText").innerText(),/研究点 3 .*習得 0/);
 for(const name of "水流 冷却 水生成".split(" ")){
   await node(name).click();
   await click("研究する");
 }
 await page.locator("#dialogButtons button").last().click();if(await page.locator("#scene.interior:visible").count())await click("野営地へ");
 page.setDefaultTimeout(6500);
 await page.waitForTimeout(600);
 if(process.env.SHOTS)await page.screenshot({path:"/tmp/camp7.png"});
 await click("休息");await click("休む");
 await click("石門");await click("探索へ進む");
 await click("進む");await click("進む");await click("右を向く");await page.waitForTimeout(350);
 assert.match(await page.innerText("#commands"),/罠を仕込む/);await click("調べる");await click("霜の刻印");await click("水生成");
 if(process.env.SHOTS)await page.screenshot({path:"/tmp/setup7.png"});
 await click("準備を終える");await click("進む");
 const turn=()=>page.waitForFunction(()=>document.querySelector("#objective").textContent.includes("あなたの手番"));
 await turn();assert.match(await page.locator("#poise").innerText(),/冷却/);
 await click("部位と地形");
 await click("水たまり → 冷却");
 await turn();await click("退く");await click("進む");await turn();
 assert.doesNotMatch(await page.locator("#poise").innerText(),/冷却/);
 assert.match(await page.locator("#commands").innerText(),/氷床/);
 assert.deepEqual(errors,[]);console.log("PASS camp, field preparation, trap, ice and retreat");
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
