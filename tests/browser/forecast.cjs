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
 page.setDefaultTimeout(7000);
 await page.locator("#extras summary").click();await page.locator("#startFourth").click();
 await click("魔法研究");await click("全系統");for(const n of ["解析","正規化","解紋の糸"]){await page.locator(".graph-node").filter({hasText:new RegExp("^"+n+"第")}).click();await click("研究する");}await page.locator("#dialogButtons button").last().click();
 await click("進む");await click("進む");await click("右を向く");await click("進む");
 const turn=()=>page.waitForFunction(()=>document.querySelector("#objective").textContent.includes("あなたの手番"));
 await turn();
 assert.match(await page.locator("#growth").innerText(),/経験/);
 assert.match(await page.locator("#xpValue").innerText(),/^[0-9]+ \/ [0-9]+$/);assert.ok(await page.locator("#riskValue").isVisible());
 await page.locator("#commands").getByRole("button",{name:/^魔法/}).click();
 const attack=page.locator(".magic-choice");
 assert.equal(await attack.count(),4);
 for(const i of [1,2,3]){
   assert.ok(await attack.nth(i).isDisabled());assert.match(await attack.nth(i).innerText(),/無効/);
 }
 const expected=Number((await attack.first().innerText()).match(/威力 (\d+)/)[1]);
 if(process.env.SHOTS)await page.screenshot({path:"/tmp/magic8.png"});
 await click("解紋の糸");await turn();
 assert.match(await page.locator("#note").innerText(),new RegExp("−"+expected));
 assert.deepEqual(errors,[]);console.log("PASS B16 magic preview, 3 immunity locks, XP and actual damage",expected);
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
