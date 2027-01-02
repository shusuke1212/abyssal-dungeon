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
 for(const cycle of [1,2]){
   await page.evaluate(({cycle,seed})=>{
     const s=JSON.parse(seed),d=JSON.parse(s.data);
     d.phase="explore";d.pose={x:12,y:4,dir:1};
     d.run.floor=d.run.deepest=2;d.run.cycle=cycle;
     s.data=JSON.stringify(d);
     let h=0;for(let i=0;i<s.data.length;i++)h=(Math.imul(h,31)+s.data.charCodeAt(i))>>>0;
     s.check=h;localStorage.setItem("abyss.campaign.1",JSON.stringify(s));
   },{cycle,seed});
   await page.reload();await click("続きから");await click("手動保存");
   await page.waitForFunction(()=>Dungeon.ready());
   await page.waitForTimeout(500);
   if(cycle===1){
     assert.match(await page.innerText("#commands"),/空間を調べる/);await click("調べる");assert.match(await page.innerText("#note"),/揺れている/);
     await page.screenshot({path:"/tmp/p1.png"});
   }
   await click("魔法研究");await click("全系統");
   const learn=async n=>{
     await page.locator(".graph-node").filter({hasText:new RegExp("^"+n+"第")}).click();
     const b=page.getByRole("button",{name:/^研究する/}).first();
     assert.equal(await b.isDisabled(),cycle===1);
     if(cycle===2)await b.click();
   };
   await learn("解析");
   if(cycle===1)continue;
   await learn("復号");await page.locator("#dialogButtons button").last().click();
   assert.match(await page.innerText("#commands"),/空間を調べる/);await click("調べる");await click("解析");await click("分岐 1階へ");
   await click("システム");await click("冒険を保存");await page.reload();await click("続きから");await click("手動保存");
   assert.match(await page.innerText("#floor"),/分岐/);
   await page.screenshot({path:"/tmp/p2.png"});
   await click("分岐を移動");await click("本編に戻る");assert.equal(await page.evaluate(()=>Dungeon.key()),"12,4");
 }
 // Simulate a pre-1.0 file with no lap counter. Migration must not change the pose.
 await page.evaluate(seed=>{
   const s=JSON.parse(seed),d=JSON.parse(s.data);d.phase="explore";d.pose={x:12,y:4,dir:1};
   d.run.floor=d.run.deepest=2;
   for(const k of ["cycle","earned","memories","rooms","anchor","side"])delete d.run[k];
   s.data=JSON.stringify(d);
   let h=0;for(let i=0;i<s.data.length;i++)h=(Math.imul(h,31)+s.data.charCodeAt(i))>>>0;
   s.check=h;localStorage.setItem("abyss.campaign.1",JSON.stringify(s));
 },seed);
 await page.reload();await click("続きから");await click("手動保存");
 await click("システム");await click("旧版の周回を引き継ぐ");await click("クリア済み・2周目に移行");
 assert.equal(await page.evaluate(()=>Dungeon.key()),"12,4");
 assert.match(await page.innerText("#commands"),/空間を調べる/);await click("調べる");assert.match(await page.innerText("#dialogTitle"),/ポータル/);
 await page.evaluate(()=>{
   const k="abyss.campaign.1.auto",s=JSON.parse(localStorage.getItem(k)),d=JSON.parse(s.data);
   const id=SidePaths.maps.findIndex(f=>f.route===2&&f.n===5),f=SidePaths.maps[id];
   d.run.floor=d.run.deepest=10;d.run.side=id;d.run.anchor={x:12,y:4,dir:1};
   d.run.rooms[id]={environment:{},sites:{},bio:{},step:0};
   for(const n of ["map","opened","seen","defeated","rested","burned"])d.run.rooms[id][n]={$set:[]};
   const y=f.map.findIndex(a=>a.includes("Z"));d.pose={x:1,y,dir:3};
   s.data=JSON.stringify(d);let h=0;for(let i=0;i<s.data.length;i++)h=(Math.imul(h,31)+s.data.charCodeAt(i))>>>0;
   s.check=h;localStorage.setItem("abyss.campaign.1",JSON.stringify(s));
 });
 await page.reload();await click("続きから");await click("手動保存");
 await page.waitForFunction(()=>Dungeon.ready());assert.match(await page.innerText("#commands"),/空間を調べる/);await click("調べる");
 assert.match(await page.innerText("#note"),/先に進めない/);
 await page.waitForTimeout(400);await page.screenshot({path:"/tmp/closed100.png"});
 console.log("PASS old cycle import and sealed side space");
 assert.deepEqual(errors,[]);console.log("PASS mobile cycle gate, first portal, research, branch persistence and return");
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
