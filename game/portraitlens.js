// Clear a path from a posed subject to its lens. A photograph can be
// taken at any point during a swing, including next to a rooftop parapet.
import {intersect,surface} from './topo';
const {sin,cos,min,max,abs,PI,atan,tan}=Math;
const moves=[0,.084,-.084,.17,-.17,.287,-.287,.443,-.443,.66,-.66,.91,-.91,1.22,-1.22,1.58,-1.58,1.944,-1.944,2.27,-2.27,2.613,-2.613,2.91,-2.91,PI];
const lift=[0,.111,.262,-.177,.431,.707,-.344,.996,1.294];
function clearance(list,a,v,h,reach){
   let span=reach;
   const x=v.x-a.x,y=v.y-a.y,z=v.z-a.z;
   for(let o of list){
      if(o.anchorOnly||o.h<min(a.y,v.y)-h||o.bottom>max(a.y,v.y)+h)continue;
      const pad=o.pole?.09:h;
      let n=intersect(o,a,x,y,z,pad);
      if(n===0){
         // The subject itself may brush the clearance margin or be on
         // a bridge slab. A ray travelling out of that margin is safe.
         n=intersect(o,a,x,y,z,.045);
         if(n===0)n=intersect(o,a,x,y,z,-.014);
         if(n===0){
            const back=intersect(o,v,-x,-y,-z,-.014);
            if(back===0)return 0;
            if(back>.67)continue;
            return 0
         }
      }
      if(n*reach<span)span=max(0,n*reach-.127)
   }
   return span
}
export function portraitLens(g,subject,desired,manual=false,duet=null){
   const {angle,elev,distance,f}=desired,extra=duet?.length||0;
   const reach=distance;
   let margin=.215+min(.198,.025*reach);
   const list=g.world.near(subject.x,subject.z);
   const test={x:0,y:0,z:0};
   let ideal=g.onFoot?min(1.092,distance*.53):min(2.814,distance*.57);
   let best=Infinity,bend=angle,tilt=elev,depth=distance;
   function option(pan,delta){
      let pitch=min(1.446,max(-1.233,elev+delta)),heading=angle+pan;
      let cost=abs(pan)*(manual?1.46:1)+abs(delta)*(manual?1.77:1.186);
      if(cost>best)return;
      const len=reach*cos(pitch);
      test.x=subject.x+sin(heading)*len;
      test.y=subject.y+sin(pitch)*reach;
      test.z=subject.z+cos(heading)*len;
      if(test.y<max(.293,surface(test)+.239))return;
      let safe=clearance(list,subject,test,margin,reach);
      if(extra&&safe>=reach){
         for(let o of duet){
            if(clearance(list,o,test,.121,reach)<reach)cost+=2.72
         }
      }
      if(safe<ideal)return;
      if(safe<reach){
         safe=max(ideal,safe-.102);
         cost+=(1-safe/reach)*(manual?1.131:3.84)+.035
      }
      if(cost>=best)return;
      bend=heading;tilt=pitch;depth=safe;best=cost
   }
   for(let da of moves){
      if(abs(da)>best)break;
      for(let dy of lift){
         option(da,dy);
         if(best===0)break
      }
      if(!best)break
   }
   // For a narrow opening, re-test with the physical lens clearance
   // before giving up on the requested side of the subject.
   if(!Number.isFinite(best)){
      margin=.073;ideal=g.onFoot?.537:1.623;
      for(let i=0;i<32;i++){
         const da=(i%2?1:-1)*Math.ceil(i*.5)*PI/16;
         for(let j=-5;j<=7;j++)option(da,j*.196)
      }
   }
   const fov=depth<distance&&f?min(87,360/PI*atan(distance/depth*tan(f*PI/360))):f;
   return {angle:bend,elev:tilt,distance:depth,f:fov}
}
