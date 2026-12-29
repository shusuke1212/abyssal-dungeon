const assert=require('node:assert/strict');
require('../js/floor-plane.js');const F=globalThis.FloorPlane;
for(const angle of [0,Math.PI/2,Math.PI,3*Math.PI/2,.37,1.21]){
 const dx=Math.cos(angle),dy=Math.sin(angle),cx=4.5,cy=4.5,f=338,h=230,w=480;
 for(const z of [.3,.8,1,2,5,12])for(const side of [-2,-.5,0,.5,2]){
  const x=cx+dx*z-dy*side,y=cy+dy*z+dx*side;
  const [sx,sy]=F.project(cx,cy,dx,dy,f,h,w,x,y),[rx,ry,rz]=F.point(cx,cy,dx,dy,f,h,w,sx,sy);
  assert.ok(Math.abs(rx-x)<1e-9&&Math.abs(ry-y)<1e-9&&Math.abs(rz-z)<1e-9);
 }
}
assert.equal(F.material({kind:'water',poison:true}),'poison');assert.equal(F.material({kind:'ice'}),'ice');assert.equal(F.material({kind:'digital',id:'D02'}),'D02');assert.equal(F.material({kind:'digital',id:'D02',resolved:true}),'normal');assert.equal(F.material({kind:'structure',material:'wood'}),'bridge');assert.equal(F.material({kind:'ground'}),'normal');
// Actual raster output: every pixel in a one-cell material must belong to that world cell.
let out;const ctx={createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),putImageData:(b,x,y)=>out={b,y}};
for(const angle of [0,Math.PI/2,Math.PI,.37]){
 const dx=Math.cos(angle),dy=Math.sin(angle),camera={x:4.5,y:4.5},w=160,h=160,horizon=80,f=113;
 F.draw(ctx,w,h,horizon,f,camera,dx,dy,{'6,4':{kind:'lava'}},new Set(),0,0);
 for(let j=0;j<out.b.height;j++)for(let x=0;x<w;x++){
  const [wx,wy]=F.point(camera.x,camera.y,dx,dy,f,horizon,w,x+.5,out.y+j+.5);const p=(j*w+x)*4;const r=out.b.data[p],g=out.b.data[p+1];
  const isLava=r>g*2;assert.equal(isLava,Math.floor(wx)===6&&Math.floor(wy)===4);
 }
}
console.log('PASS floor projection: 180 round trips, four raster views, six material mappings');
