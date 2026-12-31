// Run with node tools/weapon-art.cjs. The game loads the finished SVGs directly.
const fs=require("node:fs"),path=require("node:path");
global.window=global;require("../js/chapter");require("../js/arsenal");
const colors={木:"#ba7950",骨:"#efdbbc",鉄:"#adb9c6",鋼:"#b6cee8",石:"#aaa598",銀:"#edf6ff",水晶:"#70e3f6",黒曜石:"#9572cc",琥珀:"#ffa434",情報:"#d783ff"};
const out=path.resolve(__dirname,"../assets/weapons");
for(const [i,id] of Arsenal.ids.entries()){
 const {family:f,grade:g,mat}=Chapter.gear[id],c=colors[mat],accent=["#a57749","#c3ac73","#89dece","#b58aff","#ffc758"][g];
 const v=i%7,h=(i*7)%13,r=10+v*2;
 let art="";
 const p=(d,fill="url(#m)",line="#16141c",width=1.3)=>art+='<path d="'+d+'" fill="'+fill+'" stroke="'+line+'" stroke-width="'+width+'" stroke-linejoin="round"/>';
 const l=(d,color="#fff3d5",width=1)=>p(d,"none",color,width);
 const rect=(x,y,w,b,fill)=>p('M'+x+' '+y+'h'+w+'v'+b+'h-'+w+'Z',fill);
 const both=fn=>{for(const a of [1,-1]){art+='<g transform="scale('+a+' 1)">';fn();art+='</g>';}};
 const gold="url(#g)",dark="#28212a",grip="#4c2920";
 function jewel(x,y,s){
  p(`M${x} ${y-s}l${s} ${s} -${s} ${s} -${s} -${s}Z`,accent,"#321d18");
  p(`M${x} ${y-s+2}l${-s+2} ${s-2}h${s-2}Z`,"#fff9de","none");
 }
 const short=["knife","throw","fist"].includes(f),shaft=["hammer","lance","staff","pick","sickle","hatchet"].includes(f);
 const guard=short?58:88;
 if(f!=="bow"){rect(-6,shaft?-89:guard,12,shaft?224:135-guard,shaft?"url(#w)":grip);
 if(shaft)l("M-3 -72V128","#c78752",2);
 for(let y=shaft?35:guard;y<132;y+=7)l(`M-6 ${y+3}l12 -5`,"#150f15",4);
 for(const y of [130,guard,guard-5,...(shaft?[-61,-54,-48,26]:[])])rect(-9,y,18,5,gold);
 jewel(0,140,7+g);}
 if(f==="iron"||f==="knife"||f==="lance"||id==="trident"){
  const base=f==="lance"?-48:guard,tip=short?-92-h*2:-141+h,w=f==="lance"?12+v:10+i%5*1.8;
  both(()=>{
    p(`M0 ${tip} L${w+v} ${tip+29+h} L${w-2} ${base-26} L${w+3} ${base-17} L${w-3} ${base} H0Z`);
    l(`M0 ${tip+2}L${w+v-1} ${tip+30+h} L${w-3} ${base-26}`,"#fffcdd",1.5);
    if(id==="trident")p("M0 -49L32 -72L39 -127L24 -106L26 -80L0 -70Z");
    if(f!=="lance")p(`M0 ${base-10}l${30+h} ${-v-3}l10 -12l-2 20L0 ${base+7}Z`,gold);
  });
  p(`M0 ${tip}L${w*.67} ${tip+36} L4 ${base-12}L0 ${base}Z`,"#13122088","none");
  l(`M0 ${tip+22}V${base-12}`,c,2);
  for(let k=0;k<g+1;k++)jewel(0,base-21-k*10,3);
  jewel(0,base-3,9+g);
 }else if(f==="hatchet"||f==="pick"||f==="sickle"){
  const head=()=>{
   if(f==="hatchet")p(`M-4 -105Q32 -99 44 ${-130+h}Q81 -85 ${42+v} -28Q34 -66 -4 -73Z`);
   else p(`M-5 -100Q${73+v} -116 61 ${f==="pick"?-45+h:-5+h}Q50 -78 -6 -74Z`);
   l(f==="hatchet"?"M45 -120Q70 -81 47 -40":"M4 -96Q50 -99 58 -59","#ffefce",2);
   l("M7 -88L32 -90L44 -81",accent,2);jewel(28,-88,4+g);
  };
  if(f==="pick"||id==="frostaxe")both(head);else{head();p("M0 -75L-31 -92L-5 -99Z",gold);}
  rect(-11,-108,22,38,gold);jewel(0,-88,10);
 }else if(f==="hammer"){
  both(()=>{p(`M0 -112H29L40 ${-119-v}L${52+h} -112V-64L40 -56L29 -64H0Z`);rect(28,-116,9,55,gold);l("M3 -105H25M4 -73H25",accent,2);});
  rect(-14,-120,28,63,gold);jewel(0,-88,r);
 }else if(f==="staff"){
  both(()=>{p(`M0 -50Q${50+h} -94 ${28-v} -130L20 -95L0 -74Z`,gold);jewel(24,-100,4+g);});
  p(`M0 -144L${r} -112L10 -86L0 -72L-13 -90L-${r} -112Z`,c);
  p("M0 -143L0 -73L-10 -98Z","#ffffff99","none");jewel(0,-64,10);
 }else if(f==="bow"||f==="crossbow"){
  const cross=f==="crossbow";art+='<g transform="'+(cross?'translate(0,-64) rotate(90) scale(.60,.77)':'translate(-17,0)')+'">';
  for(const a of [1,-1]){
   art+='<g transform="scale(1,'+a+')">';
   l("M35 123L50 0","#d3c8ac",1.5);
   p(`M0 0Q${-30-v} 46 35 128Q${41+h} 111 22 90Q0 52 15 0Z`);
   l("M6 12Q-5 55 28 101",accent,3);jewel(6,45,6+g);art+="</g>";
  }
  rect(-5,-20,22,40,gold);art+="</g>";
  if(cross){rect(-12,-103,24,203,"url(#w)");rect(-5,-120,10,164,gold);p("M0 -137L14 -97L0 -105L-14 -97Z");}
  else{rect(-12,-9,16,18,grip);l("M-33 0H63",gold,4);p("M-55 0L-22 -8L-25 0L-22 8Z");}
 }else if(f==="whip"){
  const d=`M0 92C-138 -46 19 -155 52 -63S-53 37 -32 -42Q-12 -86 ${h+12} -46`;
  l(d,dark,15);l(d,"url(#m)",10);l(d,accent,2);jewel(h+12,-46,r*.6);
 }else if(f==="fist"){
  p("M-22 80L-48 4L-32 -22L44 -20L38 71L0 96Z",gold);
  for(let j=-2;j<2;j++){let x=j*22; p(`M${x} 8v-62l10 ${-r-j*3}l11 15v60Z`);jewel(x+10,-28,7);}
  jewel(0,39,27);
 }else{
  for(const a of [-1,1,0]){art+='<g transform="translate(0,65) rotate('+a*(17+v)+')">';p("M0 8L-15 -75L0 -147L15 -75Z");l("M0 -136V0",accent,2);jewel(0,-62,8);art+="</g>";}
 }
 if(g===4){
   if(id==="rift")both(()=>{
     p("M9 -90L32 -116L27 -61L16 -50L31 -78L12 -56Z",c);
     p("M6 70L43 25L35 66L62 45L44 82L10 92Z",gold);
     l("M0 54L-5 34L6 8L-3 -15L2 -45","#f6e4ff",3);
   });
   else if(f==="staff")both(()=>{
     p("M0 -58C50 -76 59 -118 14 -143Q42 -112 20 -100Z",gold);
     jewel(45,-115,9);
   });
   else if(f==="hatchet")both(()=>{
     p("M0 -98L37 -135L54 -120L27 -101L9 -80Z",gold);
     p("M-6 -85L-54 -105Q-66 -70 -31 -29L-17 -68Z");
     jewel(32,-76,8);
   });
   else if(f==="lance")both(()=>{
     p("M5 -46L36 -69L46 -124L26 -94L27 -75Z");
     p("M2 -46L23 -24L40 -52L23 -41Z",gold);
   });
   else both(()=>{
     p("M4 87L37 29L37 -27L24 6L20 -40L10 -2L16 45Z",gold);
     p("M10 -38L26 -112L41 -124L31 -64Z");
     jewel(26,32,7);
   });
 }else if(g>=2){
   both(()=>{p(`M5 ${guard}l${20+v} -25l-5 22l-15 11Z`,gold);});
 }
 if(g>1)both(()=>{for(let j=0;j<g;j++)jewel(13+j*4,guard+8+j*6,2.5);});
 const grad=(id,colors)=>'<linearGradient id="'+id+'" x2="100%" y2="14%">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join("")+'</linearGradient>';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256"><defs>
 ${grad("m",["#29212e",c,"#fffce9",c,"#282433",c])}${grad("g",["#5b3321","#d8a350","#fff3b4","#916034","#442622"])}${grad("w",["#21161a","#92552d","#301b15"])}
 <radialGradient id="a"><stop stop-color="${accent}" stop-opacity=".29"/><stop offset="1" stop-color="#100e14"/></radialGradient></defs>
 <rect width="256" height="256" fill="#121018"/><rect width="256" height="256" fill="url(#a)"/>
 <g fill="none" stroke="${accent}" opacity=".3"><circle cx="128" cy="128" r="98"/><circle cx="128" cy="128" r="92" stroke-dasharray="2 7"/><path d="M128 14L242 128L128 242L14 128Z"/></g>
 <g transform="translate(128 128) rotate(${f==="bow"?21:39}) scale(${f==="fist"?1.17:f==="bow"?.85:shaft?.88:.98}) translate(0 ${f==="fist"?-35:0})">${art}</g></svg>`;
 fs.writeFileSync(path.join(out,id+".svg"),svg);
}
