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
 assert.equal(await page.innerText("#riskValue"),"0%");assert.equal(await page.innerText("#xpValue"),"0 / 28");
 await click("システム");await click("冒険を保存");
 const seed=await page.evaluate(()=>localStorage.getItem("abyss.campaign.1"));
 for(const [floor,x,y,dir] of [[2,12,4,1],[10,12,4,1],[1,1,7,3],[0,1,7,3]]){
   await page.evaluate(({seed,floor,x,y,dir})=>{
     const save=JSON.parse(seed),data=JSON.parse(save.data),r=data.run;
     data.phase="explore";data.pose={x,y,dir};r.floor=r.deepest=floor;
     if(floor===10)r.cycle=2;
     Arsenal.equip(r,r.pack.items.find(o=>o.id==="hatchet"));
     save.data=JSON.stringify(data);
     let h=0;for(let i=0;i<save.data.length;i++)h=(Math.imul(h,31)+save.data.charCodeAt(i))>>>0;
     save.check=h;localStorage.setItem("abyss.campaign.1",JSON.stringify(save));
   },{seed,floor,x,y,dir});
   await page.reload();await click("続きから");await click("手動保存");
   await page.waitForFunction(()=>Dungeon.ready());
   await page.waitForTimeout(500);
   await page.screenshot({path:"/tmp/up"+floor+".png"});
   if(floor>1){
     const pixels=()=>page.evaluate(()=>document.getElementById("view").toDataURL());
     const still=await pixels();
     await page.waitForTimeout(230);
     assert.equal(await pixels()===still,true,"reduced motion");
     await page.emulateMedia({reducedMotion:"no-preference"});
     await page.waitForFunction(before=>document.getElementById("view").toDataURL()!==before,still);
     await page.emulateMedia({reducedMotion:"reduce"});
     continue;
   }
   await click("調べる");
   if(floor){
     await click("階段を上る");
     assert.equal(await page.evaluate(()=>Dungeon.ahead().tile),"X");
   }else await page.waitForFunction(()=>document.querySelector("#floor").textContent.includes("地上"));
 }
 assert.deepEqual(errors,[]);console.log("PASS portal animation and reduced motion, B2 upstairs to B1 and camp");
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
