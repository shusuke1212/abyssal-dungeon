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
 page.setDefaultTimeout(9000);
 const modal=page.locator("#modal");
 const back=()=>page.keyboard.press("Escape");
 const check=async tag=>{
   const overflow=await page.evaluate(()=>Array.from(document.querySelectorAll("#commands button,.mast button")).filter(b=>b.offsetWidth&&(b.getBoundingClientRect().right>innerWidth+1||b.getBoundingClientRect().bottom>innerHeight+1||b.scrollWidth>b.clientWidth+1)).map(b=>b.innerText));
   console.log(tag,overflow);
   if(process.env.SHOTS)await page.screenshot({path:"/tmp/nav"+tag+".png"});
   assert.deepEqual(overflow,[]);
 };
 for(const [width,height] of [[320,568],[1366,768],[390,844]]){
   await page.setViewportSize({width,height});await check("camp"+width);
 }
 await click("システム");await click("文字を大きくする");await back();await check("large");
 await click("システム");await click("標準の文字に戻す");await click("冒険を保存");
 await click("探索を再開");await click("手帳");assert.equal(await page.locator(".large-map").count(),1);
 await click("これまでの物語");await back();assert.equal(await page.innerText("#dialogTitle"),"手帳");
 await page.locator("#dismiss").click();assert.ok(!await modal.isVisible());
 await click("道具");await click("素材と異常片");await back();await back();
 await click("システム");await click("記録を読み込む");await click("手動保存");
 await click("魔法研究");await click("魔導書");await click("お気に入り");
 assert.match(await page.innerText("#dialogText"),/お気に入り/);
 await click("習得済み");assert.ok((await page.innerText("#dialogButtons")).includes("リターン"));
 await back();await click("探索を再開");await check("hall");
 for(const name of ["進む","進む","右を向く","進む"]){await click(name);await page.waitForFunction(()=>Dungeon.ready());}
 await page.waitForFunction(()=>document.querySelector("#objective").textContent.includes("あなたの手番"));
 await check("battle");
 await page.locator("#foeBody").click();assert.equal(await page.innerText("#dialogTitle"),"部位と地形");await back();
 await page.locator("#gear").click();assert.equal(await page.innerText("#dialogTitle"),"持ち替え");await back();
 await page.setViewportSize({width:320,height:568});await check("fight320");
 assert.deepEqual(errors,[]);
 console.log("PASS camp, system, journal, spell filters, shortcuts and viewport sizing");
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
