"use strict";
// One world-space plane for paving and obstacle materials. World cells are 1 x 1.
(function(root){
 const HEIGHT=.6435, SIZE=64;
 const colors={normal:[65,52,40],water:[36,84,107],poison:[73,48,107],lava:[188,57,15],mud:[74,57,39],ice:[126,175,188],solid:[65,64,65],sand:[128,112,82],slime:[99,71,117],gap:[4,4,9],bridge:[98,80,56],cracks:[85,75,65],charged:[55,65,95],hotwater:[100,76,58],D02:[4,4,10]};
 function material(s){if(!s||s.resolved)return 'normal';if(s.id==='D02')return 'D02';if(s.kind==='structure')return s.material==='wood'?'bridge':'cracks';if(s.kind==='water'&&s.poison)return 'poison';return Object.hasOwn(colors,s.kind)?s.kind:'normal';}
 function point(cx,cy,dx,dy,focal,horizon,w,x,y){const z=focal*HEIGHT/(y-horizon), side=(x-w/2)*z/focal;return [cx+dx*z-dy*side,cy+dy*z+dx*side,z];}
 function project(cx,cy,dx,dy,focal,horizon,w,x,y){const rx=x-cx,ry=y-cy,z=rx*dx+ry*dy;return [w/2+focal*(ry*dx-rx*dy)/z,horizon+focal*HEIGHT/z];}
 const images=new Map();
 function preload(){
 for(const id of ["0","1","2"]){
   const img=new Image();img.onload=()=>{
     const c=document.createElement("canvas");c.width=c.height=SIZE;
     const g=c.getContext("2d");g.drawImage(img,0,0,SIZE,SIZE);
     images.set(id,g.getImageData(0,0,SIZE,SIZE).data);
   };img.src="assets/tower"+id+".webp";
 }
 for(const key of Object.keys(colors)){if(key==='gap')continue;const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=c.height=SIZE;const g=c.getContext('2d'); // Crop only the material-dominated central foreground, not the scene edges.
 const sx=img.width*.28,sy=img.height*.48,sw=img.width*.44,sh=img.height*.47;g.drawImage(img,sx,sy,sw,sh,0,0,SIZE,SIZE);images.set(key,g.getImageData(0,0,SIZE,SIZE).data);};img.src=key==='normal'?'assets/crypt2.webp':'assets/obstacles/'+key+'.webp';}}
 let buffer=null;
 function draw(g,w,h,horizon,focal,camera,dx,dy,env,burned,digital,time,upper,lights=[],holes=[]){
 const top=Math.max(0,Math.floor(horizon)+1),rows=h-top;if(rows<=0)return;
 if(!buffer||buffer.width!==w||buffer.height!==rows)buffer=g.createImageData(w,rows);
 const data=buffer.data, tiles=new Map(), contacts=new Map();for(const [key,s] of Object.entries(env)){if(burned.has(key))continue;const m=material(s);if(!s.resolved&&['wood','metal','plant','icewall','rock','rubble'].includes(s.kind))contacts.set(key,s.kind);if(m!=='normal')tiles.set(key,{m,s,tex:images.get(m),color:colors[m]});}
 for(const key of holes)tiles.set(key,{s:{},m:"D02",color:colors.D02});
 if(upper)upper.forEach((row,y)=>[...row].forEach((id,x)=>{
   if("012".includes(id))tiles.set(x+","+y,{s:{},m:"seal",tex:images.get(id)});
 }));
 for(let j=0;j<rows;j++){const y=top+j+.5,z=focal*HEIGHT/(y-horizon),step=z/focal, side=(.5-w/2)*step;let wx=camera.x+dx*z-dy*side,wy=camera.y+dy*z+dx*side;const light=Math.max(.22,Math.min(1,1.05/(1+z*.17)));let lastX=NaN,lastY=NaN,tile,contact;
 for(let x=0;x<w;x++,wx-=dy*step,wy+=dx*step){const ix=Math.floor(wx),iy=Math.floor(wy),u=wx-ix,v=wy-iy;if(ix!==lastX||iy!==lastY){tile=tiles.get(ix+','+iy);contact=contacts.get(ix+','+iy);lastX=ix;lastY=iy;}let r,b,c;const m=tile?.m||'normal',col=tile?.color|| (digital>=4?[43,55,57]:colors.normal);const tex=tile?.tex||(m==="normal"&&images.get("normal"));
 if(tex){const p=(Math.min(63,Math.floor(v*SIZE))*SIZE+Math.min(63,Math.floor(u*SIZE)))*4;r=tex[p];b=tex[p+1];c=tex[p+2];}else{[r,b,c]=col;const noise=((ix*17+iy*31+Math.floor(u*24)*7+Math.floor(v*24)*13)&7)-3;r+=noise;b+=noise;c+=noise;}
 if(m==='bridge'&&tile.s.missing&&u>.34&&u<.66&&!tile.s.roots){r=4;b=4;c=8;}
 if(m==='bridge'&&tile.s.roots&&Math.abs(Math.sin(u*25+v*9))<.16){r=84;b=111;c=41;}
 if(m==='solid'){const avg=(r+b+c)/3;r=avg*.85;b=avg*.88;c=avg*.94;} // extinguished lava is no longer glowing
 if(m==='hotwater'){r=r*.8+45;b=b*.65+18;c=c*.55;}
 if(m==='D02'||m==='gap'){
   r=3;b=3;c=7;
   const voidTex=m==='D02'&&images.get(m);
   if(voidTex){
     const i=(Math.floor(v*SIZE)*SIZE+Math.floor(u*SIZE))*4;
     const alpha=voidTex[i+3]/255;
     r+=voidTex[i]*alpha;b+=voidTex[i+1]*alpha;c+=voidTex[i+2]*alpha;
   }
 }
 if(tile?.s.electric||m==='charged'){if(Math.abs(Math.sin(u*24+v*12+Math.sin(v*45)*2+time/180))<.045){r=165;b=219;c=255;}}
 const edge=Math.min(u,1-u,v,1-v), seam=edge<Math.min(.045,Math.max(.009,step*.65))?.52:1;
 const shadow=contact ? 1-.38*Math.max(0,1-((u-.5)/.48)**2-((v-.5)/.40)**2)**2 : 1;
 if(m==='normal')for(const [lx,ly] of lights){
   const f=Math.max(0,1-((wx-lx)**2+(wy-ly)**2)/4)**2;
   r+=f*(digital?22:62);b+=f*54;c+=f*(digital?83:39);
 }
 const l=light*seam*shadow*(m==='seal'?1.85:m==='lava'?1.5:1);const p=(j*w+x)*4;data[p]=r*l;data[p+1]=b*l;data[p+2]=c*l;data[p+3]=255;
 }}g.putImageData(buffer,0,top);
 }
 if(typeof Image!=="undefined")preload();
 root.FloorPlane={HEIGHT,material,point,project,preload,draw};
})(typeof window!=='undefined'?window:globalThis);
