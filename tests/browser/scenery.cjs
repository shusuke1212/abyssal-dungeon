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
 await page.locator("#start").click();
 const result=await page.evaluate(async()=>{
   const picture=document.querySelector("#view"),ctx=picture.getContext("2d");
   const board=document.createElement("canvas");
   board.width=5*192;board.height=4*210;
   const g=board.getContext("2d");
   function sample(i){
     g.drawImage(picture,i%5*192,Math.floor(i/5)*210,192,210);
   }
   function draw(tile,code=0,opened=false,dir=0){
     const map=["#######","#.....#","#.."+tile+"..#","#..S..#","#.....#","#######"];
     const key="3,2",set=new Set();
     const f={map,faults:{[key]:code}};
     if(opened)set.add(SidePaths.gateKey(f,key));
     Dungeon.reset(f,new Set(),set,new Set(),{x:3,y:3,dir});
   }
   for(let n=1;n<=15;n++)draw("G",n);
   await Promise.all(performance.getEntriesByType("resource").filter(r=>r.name.includes(".webp")).map(async r=>{
     const img=new Image();img.src=r.name;await img.decode();
   }));
   const pixels=()=>ctx.getImageData(0,0,picture.width,picture.height).data;
   draw(".");const blank=pixels();
   const changed=()=>pixels().some((v,i)=>v!==blank[i]);
   const faults=[];
   for(let n=1;n<=15;n++){
     draw("G",n);sample(n-1);faults.push(changed());
     draw("G",n,true);if(changed())throw Error("Uncleared D"+n);
   }
   draw("R");sample(15);const lit=changed();
   draw("X");sample(16);const exit=changed();
   const entrance={map:["######","#....#","#S...#","#....#","######"]};
   function door(x,y,dir,up){
     Dungeon.reset(entrance,new Set(),new Set(),new Set(),{x,y,dir},{},{},new Set(),{},new Set(),{up});
     return pixels();
   }
   const views=[[2,2,3],[2,1,3],[1,2,3]].map(([x,y,d],k)=>{
     const a=door(x,y,d,false),b=door(x,y,d,true);sample(17+k);
     return b.some((v,i)=>v!==a[i]);
   });
   return {faults,lit,exit,views,shot:board.toDataURL("image/jpeg",.92)};
 });
 if(process.env.SHOTS)fs.writeFileSync("/tmp/scenery15.jpg",Buffer.from(result.shot.split(",")[1],"base64"));
 assert.deepEqual(errors,[]);assert.deepEqual(result.faults,Array.from({length:15},(_,i)=>i!==4));
 assert.ok(result.lit&&result.exit);assert.deepEqual(result.views,[true,true,true]);
 console.log("PASS floor lighting, exit, front/side/near entrance, 15 digital types including hidden wall, all cleared");
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
