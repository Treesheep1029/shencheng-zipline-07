// Choose a short continuous passage, near a particular landmark, out of
// any valid flight. The stored tape stays intact and a manual trim wins.
import {surface} from './topo';
const {abs,max,min,round,hypot}=Math;
const decks=[[39,14.25],[105,11.18],[134,4.78]];
function shotCost(world,p){
   const h=surface(p),above=p.y-h;
   let speed=hypot(p.vx,p.vz);
   // A recovery to the riverbank should never be part of the automatic cut.
   if(speed>119||above<-.44&&!p.air)return 1200;
   let penalty=speed<6?24:speed<17?4:0;
   if(p.z<-341&&above<17)penalty+=(17-max(0,above))*.69;
   if(p.z>-341&&above<4)penalty+=(4-max(0,above))*.35;
   let r=hypot(p.x+202,p.z-298);
   // The bounding steps are intentionally walkable. Their pink facade
   // is rounded and extends past the rectangular edges at some angles.
   if(r<25){
      for(let [y,w] of decks){
         const gap=hypot(r,p.y+1-y)-w;
         if(gap<4.1)return 166;
         if(gap<7)penalty+=(7-gap)*1.6
      }
   }
   let clear=6;
   for(let b of world.near(p.x,p.z)){
      if(b.pole||b.anchorOnly)continue;
      let dx=abs(p.x-b.x)-b.w*.5,dz=abs(p.z-b.z)-b.d*.5;
      if(dx>clear||dz>clear)continue;
      const dy=max((b.bottom||0)-p.y-1,p.y+1-b.h);
      clear=min(clear,max(dx,dz,dy))
   }
   if(clear<.51)penalty+=38;
   else if(clear<2.33)penalty+=(2.33-clear)*2.87;
   return penalty
}
export function selectShot(world,reel,secs,want,i){
   const fps=12,pre=i===0?.72:.14,post=i===6?1.95:.19;
   const duration=max(.05,reel.span-secs-.09),cost=[0];
   // A prefix sum makes the whole process linear, even on a long run.
   for(let j=0;j<=Math.ceil(reel.span*fps);j++)cost.push(cost[j]+shotCost(world,reel.read(j/fps)));
   let at=min(duration,want),best=Infinity;
   for(let j=1;j<=duration*fps;j++){
      const start=j/fps;
      const begin=max(0,j-round(pre*fps)),end=min(cost.length-1,j+Math.ceil((secs+post)*fps));
      const movement=abs(start-want);
      const x=(cost[end]-cost[begin])/max(1,end-begin)+movement*.177+movement*movement*.009;
      if(x<best){best=x;at=start}
   }
   return at
}
