const assert=require('node:assert/strict');
require('../js/floor-plane.js');global.window=global;global.Image=class {constructor(){this.complete=true;this.naturalWidth=640;}};
require('../js/obstacle-art.js');
for(const kind of ['wood','metal','plant','icewall','rock','rubble','barrier']){
 let args;const g={drawImage(...a){args=a;}};assert.equal(ObstacleArt.draw(g,{id:'P20'},{kind},0),true);assert.ok(args);assert.ok(Math.abs(args[2]+args[4]-FloorPlane.HEIGHT)<1e-10,kind);
}
const base=FloorPlane.HEIGHT, height=1.52, top=base-height;
for(const angle of [0,Math.PI/2,Math.PI,3*Math.PI/2,.4])for(const z of [.25,.5,1,2,4,8])for(const side of [-1,0,1]){
 const dx=Math.cos(angle),dy=Math.sin(angle),cx=4.5,cy=4.5,w=480,f=w/1.42,h=240,x=cx+dx*z-dy*side,y=cy+dy*z+dx*side;
 const [,floor]=FloorPlane.project(cx,cy,dx,dy,f,h,w,x,y);
 assert.ok(Math.abs(h+top*f/z+height*f/z-floor)<1e-9);
}
console.log('PASS seven asset contact anchors, 90 projection cases');
