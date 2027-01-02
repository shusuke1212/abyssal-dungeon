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
 const click=async label=>(await page.locator('#modal').isVisible()?page.locator('#modal'):page).getByRole('button',{name:new RegExp('^'+label)}).first().click();
 await page.locator("#start").click();
 await click("商人");await click("購入");await click("灯守の短剣");
 await click("売却する");
 const menu=page.locator("#dialogButtons");
 await click("鉄の剣");
 assert.ok(await menu.getByText("売却",{exact:false}).first().isDisabled());
 await click("戻る");await click("樵の手斧");
 await click("名前を付ける");await page.getByRole("textbox",{name:"武器の名前"}).fill("相棒");await click("保存");
 await click("☆ 保護する");
 for(const label of ["廃棄","売却"])assert.ok(await menu.getByRole("button",{name:new RegExp("^"+label)}).isDisabled());
 await click("倉庫へ移す");await click("倉庫");
 assert.match(await menu.innerText(),/★ 相棒/);
 await click("閉じる");await click("システム");await click("冒険を保存");
 await page.reload();await click("続きから");await click("手動保存");
 await click("倉庫");await click("取り出す");
 await click("★ 相棒");await click("★ 保護を解除");await click("売却");await click("やめる");
 await click("売却");await click("売却する");
 assert.doesNotMatch(await menu.innerText(),/相棒/);
 await click("閉じる");await click("手帳");await click("武器図鑑");
 assert.match(await page.locator("#dialogText").innerText(),/4 \/ 96/);
 await click("閉じる");await click("装備");await page.locator("#loadout figure").first().click();
 for(const width of [320,390,430,1024]){
   await page.setViewportSize({width,height:width===1024?768:844});
   assert.ok(await page.locator(".dialog").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   if(width===390)await page.screenshot({path:"/tmp/pack9.png"});
 }
 assert.deepEqual(errors,[]);
 console.log("PASS duplicate purchase, naming, locked sale/discard, vault, save/reload, confirmation, collection and mobile/desktop widths");
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
