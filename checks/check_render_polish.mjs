// Production post pipeline and Three cameras, with a counter in place of GPU
// submissions. Counts measure rendering work, not hardware FPS or GPU time.
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import * as T from 'three';
const dev=existsSync(new URL('../engine.js',import.meta.url));
const root=new URL(dev?'../':'../game/',import.meta.url);
const {outputFiles}=await build({stdin:{resolveDir:fileURLToPath(root),contents:`
 export {ink,visual} from './ink';
 export {U,mirrorOffset} from './look';
 export {followShadow,renderRatio} from './renderQuality';
 export {cameraClock} from './framePace';
`},define:{DEBUG:'false'},platform:'node',format:'cjs',bundle:true,write:false});
const mod={exports:{}};
new Function('module',outputFiles[0].text)(mod);
const {ink,visual,U,mirrorOffset,followShadow,cameraClock,renderRatio}=mod.exports;
const near=(a,b,e=1e-8)=>assert(Math.abs(a-b)<e,[a,b].join(' != '));
for(const [radius,distance,classic] of [[58,196,false],[46,Math.hypot(55,68,80),true]]){
 const light=new T.DirectionalLight(),shadow=light.shadow;
 Object.assign(shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,far:375});
 shadow.mapSize.set(2048,2048);shadow.camera.updateProjectionMatrix();
 const pos=new T.Vector3(),sample=new T.Vector3(),delta=new T.Vector3();
 let max=0,prior=0,count=0;
 const texel=radius/1024;
 function phase(){
    light.updateMatrixWorld();light.target.updateMatrixWorld();shadow.updateMatrices(light);
    sample.set(0,0,0).applyMatrix4(shadow.matrix).multiplyScalar(2048);
    return Math.max(Math.abs(sample.x-Math.round(sample.x)),Math.abs(sample.y-Math.round(sample.y)))
 }
 const rays=classic?[[-55,68,-80]]:[[-.82,.81,-.54],[.94,1.33,-.28],[-.88,.51,-.48],[-.78,1.19,-.62]];
 for(const dir of rays){
   const ray=new T.Vector3(...dir).normalize();
   for(let i=0;i<2048;i++){
      const x=-212+i*.251,y=43+Math.sin(i*.0061)*32,z=590-i*.79;
      pos.set(x,y,z);
      // Prior game's whole-metre world-axis rounding.
      const target=light.target.position;
      if(classic)target.set(Math.round(x/2)*2,Math.floor(y/4)*4,Math.round(z/2)*2);
      else target.set(Math.round(x),Math.round(y),Math.round(z));
      light.position.copy(target).addScaledVector(ray,distance);
      prior=Math.max(prior,phase());
      followShadow(light,pos,ray,distance);
      assert(target.distanceTo(pos)<=texel*Math.SQRT1_2+1e-10);
      near(delta.subVectors(light.position,target).normalize().distanceTo(ray),0);
      max=Math.max(max,phase());count++
   }
 }
 assert(max<1e-8&&prior>.48);
 console.log(classic?'Classic':'Night',count,'shadow transforms, texel',texel.toFixed(7),'m, max phase error (texels)',prior.toFixed(5),'->',max.toExponential(2))
}
for(const hz of [60,120,144]){
 const clock=cameraClock(),dt=1/hz;
 for(let i=0;i<100;i++)near(clock(dt),dt);
 const spike=dt*3,first=clock(spike);
 assert(first>dt&&first<=dt*2.01);
 let total=first;
 for(let i=0;i<50;i++)total+=clock(dt);
 near(total,spike+50*dt);
 console.log(hz+' Hz camera hitch', (spike*1000).toFixed(2),'->',(first*1000).toFixed(2),'ms, time conserved')
}
for(const [q,expected] of [[1,4200000],[2,4800000],[3,8294400]]){
 near(renderRatio(q,false,3840,2160,1)**2*8294400,expected,.01);
 for(const [w,h] of [[1920,1080],[2560,1440]])near(renderRatio(q,false,w,h,1),1)
}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(63,16/9,.09,1120);
const cover=new T.Group(),proxy=new T.Group();
cover.userData={noMirror:true,approximate:true,reflection:proxy};proxy.visible=false;scene.add(cover,proxy);
const matrix=new T.Matrix4(),clip=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
let captures=0,primary=0,worldUpdates=0,target=null,tex=null,fail=false,bufferW=1920,bufferH=1080;
const renderer={
 shadowMap:{autoUpdate:true},extensions:{has:()=>true},info:{reset(){},render:{}},
 getContext:()=>({getInternalformatParameter:()=>[4,2]}),
 getDrawingBufferSize:s=>s.set(bufferW,bufferH),setRenderTarget:t=>target=t,getRenderTarget:()=>target,
 render(s,c){
   if(s!==scene)return;
   if(scene.matrixWorldAutoUpdate){scene.updateMatrixWorld();worldUpdates++}
   if(c===cam){
      primary++;assert(cover.visible&&!proxy.visible);assert.equal(U.fTrack.value.w,3);return
   }
   assert(!cover.visible&&proxy.visible&&!this.shadowMap.autoUpdate);
   assert.equal(U.fTrack.value.w,0);assert.equal(U.fMirror.value,null);
   if(fail)throw Error('injected');
   captures++;tex=target.texture;
   const projection=cam.projectionMatrix.clone();projection.elements[8]*=-1;
   matrix.copy(clip).multiply(projection).multiply(c.matrixWorldInverse);
   assert(c.projectionMatrix.elements.every(Number.isFinite));
   const point=new T.Vector3(0,0,-22).applyMatrix4(cam.matrixWorld);
   point.y=.016;
   const original=point.clone().project(cam),reflected=point.project(c);
   near(original.x,-reflected.x);near(original.y,reflected.y);
   assert.equal(target.width,[0,320,512,800][visual.quality])
 }
};
const draw=ink(renderer,cam,scene);
U.fTrack.value.w=3;U.fNight.value=1;U.fDamp.value=.35;
function frame(expected,advance=1/60,indoor=false){
 const count=captures,updates=worldUpdates;
 U.fTime.value+=advance;
 draw(null,null,null,indoor);
 assert.equal(worldUpdates-updates,1);
 assert(scene.matrixWorldAutoUpdate);
 const state=visual.stats.mirror;
 if(expected)assert.equal(state,expected);
 assert.equal(captures-count,+(state==='draw'));
 if(state==='off'){assert.equal(U.fMirrorOn.value,0);assert.equal(U.fMirror.value,null)}
 else{
   assert(U.fMirrorOn.value>0);
   assert.equal(U.fMirror.value,tex);
   assert(U.fMirrorMatrix.value.equals(matrix),'capture matrix must stay with texture')
 }
 return state
}
cam.rotation.order='YXZ';cam.rotation.x=-.23;
for(const [q,total] of [[1,40],[2,60],[3,120]]){
 visual.quality=q;
 const base=captures;
 for(let i=0;i<120;i++){
   cam.position.set(-82,13,360-i*.31);frame();
 }
 assert.equal(captures-base,total);
 console.log('Moving river q='+q, captures-base,'mirror draws / 120 frames, width',tex.image.width)
}
visual.quality=2;
for(const [q,total] of [[1,30],[2,40],[3,120]]){
 visual.quality=q;
 const base=captures;
 for(let i=0;i<120;i++)frame();
 assert.equal(captures-base,total)
}
visual.quality=2;
cam.position.set(470,3,300);
for(let i=0;i<120;i++)frame('off');
U.fDamp.value=.82;
frame('draw');frame('reuse');
cam.rotation.y+=.22;frame('draw');
cam.rotation.x=1.19;frame('off');
cam.position.y=235;cam.rotation.x=-1.1;frame('off');
cam.position.set(-82,2,310);cam.rotation.x=-Math.PI/2;U.fDamp.value=.11;
frame('draw');near(U.fMirrorOn.value,1);
for(const height of [.55,1.85]){
 cam.position.y=height;cam.rotation.x=-1.15;frame();
 let valid=0;
 for(let j=0;j<45;j++)for(let i=0;i<80;i++){
    const u=(i+.5)/80,v=(j+.5)/45;
    const pt=new T.Vector3(u*2-1,v*2-1,.5).unproject(cam).sub(cam.position);
    pt.multiplyScalar((-.71-height)/pt.y).add(cam.position);
    pt.y=mirrorOffset-pt.y;pt.applyMatrix4(U.fMirrorMatrix.value);
    near(pt.x,1-u);near(pt.y,v);valid++
 }
 console.log('Low river view',height,'m, valid projections',valid)
}
cam.position.set(-24,1.85,310);
for(let i=0;i<4;i++){
 cam.rotation.set(-1.15,(-90+i)*Math.PI/180,0);frame();near(U.fMirrorOn.value,1)
}
cam.position.set(0,8,310);cam.rotation.set(-.21,-Math.PI/2,0);frame('off');
cam.rotation.y=Math.PI/2;frame('draw');
cam.setViewOffset(2400,1400,400,100,1600,900);cam.updateProjectionMatrix();frame('draw');
cam.clearViewOffset();cam.updateProjectionMatrix();frame('draw');
cam.position.set(212,8,-823);frame('draw');
frame('draw',0);frame('draw',-2);visual.stillFrame=true;frame('draw');visual.stillFrame=false;
U.fCivilHour.value+=3;frame('draw');
frame('off',1/60,true);frame('draw');
draw(new T.Scene(),new T.PerspectiveCamera());assert.equal(U.fMirror.value,null);frame('draw');
visual.reflection=false;frame('off');visual.reflection=true;frame('draw');
draw.restore();frame('draw');draw.rebuild();frame('draw');
cam.fov=42;cam.updateProjectionMatrix();frame('draw');
bufferH=800;frame('draw');
visual.quality=0;frame('off');
visual.quality=2;fail=true;renderer.shadowMap.autoUpdate=false;
assert.throws(()=>frame(),/injected/);
assert(!renderer.shadowMap.autoUpdate&&cover.visible&&!proxy.visible&&target===null);
assert.equal(U.fTrack.value.w,3);assert.equal(U.fMirror.value,null);
fail=false;frame('draw');
console.log('Dry night 0/120, wet streets, sky, height, water edges, pan, offset, stills, toggles, restore and exception safety OK.',primary,'primary draws')
