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
 if(process.env.OLD_SAVE){
   const raw=fs.readFileSync(process.env.OLD_SAVE,"utf8"),state=JSON.parse(JSON.parse(raw).data);
   await page.evaluate(s=>localStorage.setItem("abyss.campaign.1",s),raw);
   await page.reload();await click("続きから");await click("手動保存");
   assert.deepEqual(await page.evaluate(()=>Dungeon.position()),state.pose);
   await click("システム");await click("冒険を保存");
   const next=await page.evaluate(()=>JSON.parse(JSON.parse(localStorage.getItem("abyss.campaign.1")).data));
   for(const key of ["hp","mp","weapon","armor","level","xp","floor","loot","learnedSpells"])assert.deepEqual(next.run[key],state.run[key]);
   console.log("PASS RC8 save load and re-save",state.pose);
   await page.reload();
 }
 const check=async selector=>{
   for(const width of [320,390,430]){
     await page.setViewportSize({width,height:width===320?640:width===390?844:932});
     const over=await page.locator(selector).evaluateAll(nodes=>nodes.filter(b=>b.clientWidth&&(b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1||b.innerText.includes("〔")||b.innerText.includes("undefined"))).map(b=>b.innerText));
     assert.deepEqual(over,[],selector+" width "+width+" "+over.join(" / "));
   }
 };
 await page.locator("#start").click();
 await click("魔法研究");await click("研究する");await click("全系統");await check(".graph-node");assert.equal(await page.locator(".graph-node").count(),65);
 await page.locator("#dialogButtons button").last().click();if(await page.locator("#scene.interior:visible").count())await click("野営地へ");
 await click("魔法研究");await click("研究する");await click("全系統");await click("魔導書");await check("#dialogButtons button");
 const book=await page.locator("#dialogButtons").innerText();
 for(const n of ["ファイアアロー","アイスニードル","サンダーボルト","ヒール","パワーアップ","パワーダウン","バリア","ポイズン","キュアポイズン","ポイズンガード","ヘイスト","スロウ","リターン","裂帛の風","解紋の糸"])assert.ok(book.includes(n),n);
 await page.locator("#dialogButtons button").last().click();if(await page.locator("#scene.interior:visible").count())await click("野営地へ");
 await click("石門");await click("探索へ進む");
 await click("進む");await click("進む");await click("右を向く");await click("進む");
 await page.waitForFunction(()=>document.querySelector("#objective").textContent.includes("あなたの手番"));
 await page.locator("#commands").getByRole("button",{name:/^魔法/}).click();
 await check(".magic-choice");
 if(process.env.SHOTS)await page.screenshot({path:"/tmp/words-mobile.png"});
 const search=page.locator('input[type=search]');
 for(const [alias,name] of [["火矢","ファイアアロー"],["発火","ファイアアロー"],["治癒","ヒール"],["氷針","アイスニードル"],["雷撃","サンダーボルト"],["耐毒","ポイズンガード"],["解毒","キュアポイズン"]]){
   await search.fill(alias);assert.ok((await page.locator(".magic-choice").allInnerTexts()).some(t=>t.startsWith(name)),alias);
 }
 await search.fill("MP");await search.fill("");for(const cat of ["回復","防御・強化","弱体","物性"]){await click(cat);await check(".magic-choice");}
 assert.deepEqual(errors,[]);console.log("PASS spell names, old search aliases, library, research and battle buttons at 320 / 390 / 430");
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
