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
 page.setDefaultTimeout(10000);
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const base="http://127.0.0.1:"+server.address().port+"/index.html";
 await page.goto(base);
 const click=label=>page.getByRole('button',{name:new RegExp('^'+label)}).first().click();
 await page.locator("#start").click();
 await click("魔法研究");await click("研究する");await click("全系統");
 for(const name of ["加熱","ファイアアロー"]){
   await page.locator(".graph-node").filter({hasText:new RegExp("^"+name+"第")}).click();await click("研究する");
 }
 await page.locator("#dialogButtons button").last().click();if(await page.locator("#scene.interior:visible").count())await click("野営地へ");
 await click("システム");await click("冒険を保存");
 // Camp save with one boss defeated and an extensively used attack spell.
 await page.evaluate(()=>{
   const key="abyss.campaign.1",save=JSON.parse(localStorage.getItem(key)),data=JSON.parse(save.data);
   data.run.progress[4].defeated.$set.push("7,2");data.run.deepest=5;data.run.pack.practice.fire=70;
   save.data=JSON.stringify(data);
   let h=0;for(let i=0;i<save.data.length;i++)h=(Math.imul(h,31)+save.data.charCodeAt(i))>>>0;
   save.check=h;localStorage.setItem(key,JSON.stringify(save));
 });
 await page.reload();await click("続きから");await click("手動保存");
 await click("魔法研究");await click("研究する");await click("全系統");await click("研究点を振り直す");await click("やめる");
 assert.match(await page.locator("#dialogText").innerText(),/習得 2/);
 await click("研究点を振り直す");await click("振り直す");
 assert.match(await page.locator("#dialogText").innerText(),/研究点 12 .*習得 0/);
 for(const name of ["加熱","ファイアアロー"]){
   await page.locator(".graph-node").filter({hasText:new RegExp("^"+name+"第")}).click();await click("研究する");
 }
 assert.match(await page.locator(".research-detail").innerText(),/Lv.5・70回/);
 assert.ok(await page.getByRole("button",{name:/研究点を振り直す/}).isDisabled());
 await page.locator("#dialogButtons button").last().click();if(await page.locator("#scene.interior:visible").count())await click("野営地へ");
 await click("システム");await click("冒険を保存");
 const pack=await page.evaluate(()=>JSON.parse(JSON.parse(localStorage.getItem("abyss.campaign.1")).data).run.pack);
 assert.equal(pack.spent,1);assert.equal(pack.practice.fire,70);
 assert.deepEqual(errors,[]);
 console.log("PASS cancel reset, full refund, single ticket spend, retained mastery after relearning, persistence");
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
