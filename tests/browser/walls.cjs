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
 for(const [floor,x,y,dir] of [[2,9,4,1],[10,9,4,1],[23,2,3,1],[28,3,2,2]]){
   await page.evaluate(({seed,floor,x,y,dir})=>{
     const save=JSON.parse(seed),data=JSON.parse(save.data),r=data.run;
     data.phase="explore";data.pose={x,y,dir};r.floor=r.deepest=floor;
     if(floor>=23)delete r.progress[floor].environment["3,3"];
     Arsenal.equip(r,r.pack.items.find(o=>o.id==="hatchet"));
     save.data=JSON.stringify(data);
     let h=0;for(let i=0;i<save.data.length;i++)h=(Math.imul(h,31)+save.data.charCodeAt(i))>>>0;
     save.check=h;localStorage.setItem("abyss.campaign.1",JSON.stringify(save));
   },{seed,floor,x,y,dir});
   await page.reload();await click("続きから");await click("手動保存");
   await page.waitForFunction(()=>Dungeon.ready());
   await page.waitForTimeout(450);
   assert.equal(await page.innerText("#riskLabel"),"汚染");
   await page.screenshot({path:"/tmp/b"+(floor+1)+"wall.png"});
   assert.match(await page.innerText("#commands"),/障害物を調べる/);await click("調べる");
   assert.doesNotMatch(await page.locator("#modal").innerText(),/古い木の柵|解除（試験）/);
   if(floor===10){
     assert.match(await page.innerText("#modal"),/鉄格子|金属/);
     continue;
   }
   const before=await page.evaluate(()=>document.getElementById("view").toDataURL());
   await page.locator("input[type=search]").fill("ファイアアロー");
   const fire=page.locator(".magic-choice").first();
   assert.ok(await fire.isDisabled());assert.match(await fire.innerText(),/未習得/);
   await click("樵の手斧で突破");
   await page.waitForTimeout(350);
   assert.notEqual(await page.evaluate(()=>document.getElementById("view").toDataURL()),before);
   await page.screenshot({path:"/tmp/b"+(floor+1)+"open.png"});
   await click("進む");
   if(floor===2){await page.waitForFunction(()=>Dungeon.key()==="10,4");continue;}
   await page.waitForFunction(()=>Dungeon.key()==="3,3");
 }
 assert.deepEqual(errors,[]);console.log("PASS B3/B11 east approach and B24 and B29 from west and north: old save without wall data, research lock, axe and passage");
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
