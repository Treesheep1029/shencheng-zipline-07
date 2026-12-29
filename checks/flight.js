import {windMemory,chaseWind} from '../game/retake';
import {playFlight,safeReel} from '../game/silver';
import {shelvesFrom,outTrack,inTrack,isSame} from '../game/tracery';
import assert from 'node:assert/strict';
let checks=0,races=0;
for(const hz of [19,24,30,32,49,60,75,87,120,165,239]){
 const p={x:50,z:650,y:45,air:true,a:0,speed:23,hooked:true,
    handTarget:{x:20,y:50,z:650,long:true,side:1,chain:[{x:6,y:37,z:642},{x:13,y:38,z:643},{x:20,y:48,z:645},{x:20,y:50,z:650}]}};
 const g={book:{save:{theme:0}},p,time:0,onFoot:true,active:true,d:{},ped:{userData:{role:0}},weather:{hour:18.3,rain:0}};
 for(const k of 'plane skyway cycle tram transit theatre storm birds pageant'.split(' '))g[k]={s:null};
 const echo=windMemory(g),near=()=>[];
 let frame=0;
 function step(t){
    for(let i=0;i<t*hz;i++){
       frame++;
       p.z=650-23*frame/hz;p.handTarget={...p.handTarget,z:p.z-5};
       p.handTarget.chain=p.handTarget.chain.map((a,j)=>({...a,z:p.z-7+j}));
       g.time+=1/hz;
       echo.tick(1/hz)
    }
 }
 step(.8);assert(!echo.available);step(1.2);
 assert(echo.available);
 for(let s of [2,21,3,5,7,21,3,6]){
   step(s);
   const clip=echo.take(),film=playFlight(clip);assert(clip.span<=24);
   if(frame/hz>24.2)assert.equal(clip.span,24);
   assert(safeReel(clip,clip.marks.length));assert.deepEqual(clip,echo.take());
   for(let i=0;i<clip.span*15;i+=1){
     const t=i/15,at=film.read(t);assert(Math.abs(at.z-(650-23*(clip.epoch+t)))<.022);
     assert.equal(at.handTarget.chain.length,4);
     assert(Math.abs(at.handTarget.chain[1].z-at.z+6)<1.37);
     checks++
   }
   for(const trim of [0,.02,.051,.34,.9,1.61,2.23]){
     if(clip.span-2*trim<6)continue;
     const line=chaseWind(near,film,clip,trim,clip.span-trim);
     assert(line?.rival?.mirror);
     const restored=shelvesFrom([JSON.parse(JSON.stringify(line))])[0];
     const r=restored.rival;
     assert(r?.mirror);assert(isSame(line,restored));
     assert.equal(r.ghost.marks.length,line.points.length-1);
     assert(Math.abs(r.value-r.ghost.marks.at(-1))<.001);
     const cut=playFlight(r.ghost);
     const expected=film.read(Math.round(trim*15)/15);
     assert(Math.abs(expected.z-cut.read(0).z)<.01);
     assert(Math.abs(cut.read(r.value).z-line.points.at(-1)[2])<1.54);
     const shared=inTrack(outTrack({...line,best:r},true),near);
     assert(shared.rival);assert(!shared.rival.mirror);assert(!shared.best);
     races++
   }
 }
 const prev=echo.take();p.air=p.hooked=false;p.speed=0;
 g.onFoot=false;echo.tick(.01);assert.deepEqual(prev,echo.take());g.onFoot=true;
 p.air=true;step(.35);assert.deepEqual(prev,echo.take());
 step(1.5);assert(echo.take().span<2.2);p.x-=80;echo.tick(.01);step(.1);assert(echo.take().span>1.2);
 echo.reset();assert(!echo.available)
}
console.log('飞行回放检查通过，共核验 '+checks+' 个姿态和 '+races+' 条对赛航线。')
