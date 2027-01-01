const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..','..');
(async()=>{
 const server=http.createServer((req,res)=>{const f=path.join(root,new URL(req.url,'http://localhost').pathname);fs.readFile(f,(err,data)=>{if(err){res.writeHead(404);return res.end();}res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'})[path.extname(f)]||'application/octet-stream');res.end(data);});});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
try{browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]});
 for(const viewport of [{width:390,height:844},{width:1366,height:768}]){
  const page=await browser.newPage({viewport,reducedMotion:"reduce"});
  page.setDefaultTimeout(12000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
  const click=label=>page.getByRole("button",{name:new RegExp("^"+label)}).first().click();
  await page.locator("#start").click();
  await click("野営地を歩く");for(let i=0;i<5;i++)await click("進む");
  await click("探索へ進む");
  await click("右を向く");await click("進む");
  const pose=await page.evaluate(()=>Dungeon.position());
  assert.equal(pose.dir,1);
  await click("システム");await click("冒険を保存");
  await page.reload();await page.locator("#continueGame").click();await click("手動保存");
  assert.deepEqual(await page.evaluate(()=>Dungeon.position()),pose);
  assert.equal(await page.locator('#opening').isVisible(),false);
  assert.deepEqual(errors,[]);
  await page.close();console.log("PASS save and reload",viewport);
 }
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
