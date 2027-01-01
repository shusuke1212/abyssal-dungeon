const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..','..');
(async()=>{
 const server=http.createServer((req,res)=>{const f=path.join(root,new URL(req.url,'http://localhost').pathname);fs.readFile(f,(err,data)=>{if(err){res.writeHead(404);return res.end();}res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.css':'text/css','.webp':'image/webp'})[path.extname(f)]||'application/octet-stream');res.end(data);});});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
try{browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]});
 const page=await browser.newPage({viewport:{width:1440,height:960},reducedMotion:"reduce"});
 page.setDefaultTimeout(10000);
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const base="http://127.0.0.1:"+server.address().port+"/index.html";
 await page.goto(base);
 const click=label=>page.getByRole('button',{name:new RegExp('^'+label)}).first().click();   const report=await page.evaluate(async()=>{
     document.body.innerHTML='<div id="art"></div>';
     const root=document.querySelector('#art');
     root.style='display:grid;grid-template-columns:repeat(12,120px);position:fixed;inset:0;background:#121018';
     const pixels=await Promise.all(Arsenal.ids.map(async id=>{
       const img=new Image(120,120);img.src='assets/weapons/'+id+'.webp';root.append(img);
       await img.decode();if(img.naturalWidth!==256)throw Error(id);
       const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
       canvas.getContext('2d').drawImage(img,0,0,96,96);
       return canvas.toDataURL();
     }));
     return new Set(pixels).size;
   });
   assert.equal(report,96);
   await page.screenshot({path:'/tmp/rc95-weapons.png'});
   console.log('PASS 96 decoded, visually distinct WebPs');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
