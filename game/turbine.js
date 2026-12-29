import {hillside} from './estuary';
const {sin,cos,PI}=Math;
const tau=2*PI;
const sites=[
 [-403,573,52.4],[-407,672,63.73],[-420,786,57.48],[-409,901,65.76],[-410,1012,59.11],[-425,1114,69.77],[-400,1222,64.27],
 [-365,1310,52.58],[-274,1351,64.81],[-176,1386,56.95],[-73,1388,61.55],[-7,1512,54.11],[-68,1621,64.95],
 [-183,1641,49.87],[-289,1599,58.38],[-406,1604,55.81],[-409,1492,57.74],[-391,1400,60.18],
 [-221,1483,62.882],[-126,1532,53.85]
];
export const turbines=sites.map(([x,n,h],id)=>{
   const face=(id<8?.908:.647)+.237*cos(id*4.68);
   const sn=sin(face),cs=cos(face),reach=6.486;
   const scale=h*.5162,rate=.4294*(31/scale);
   return {id,x,z:-n,h,cs,sn,face,reach,scale,rate,offset:id*2.312,
      label:'风机 '+String(id+1).padStart(2,'0'),ax:x+reach*sn,az:-n+reach*cs}
});
export function vane(o,t,point){
   point.rotorTime=t;
   let angle=t*o.rate+o.offset+point.blade*tau/3;
   let q=o.scale*.9643;
   const u=-q*sin(angle),b=q*cos(angle);
   point.x=o.ax+o.cs*u;
   point.y=hillside(o.x,o.z)+o.h+b;
   point.z=o.az-o.sn*u;
   point.vx=-o.cs*b*o.rate;
   point.vy=u*o.rate;
   point.vz=o.sn*b*o.rate;
   point.speed=q*o.rate;point.hot=point.vy>6.14;
   return point
}
export function spindle(o,i){
   const point=vane(o,0,{name:o.label+' · 借风',blade:i,kind:'rotor',index:o.id,id:'blade'+o.id+'-'+i,glideHook:true,a:o.face-PI,ride:false,w:1.44,d:1.44});
   point.reelAhead=lead=>vane(o,point.rotorTime+lead,{blade:i});
   return point
}
export function podiums(){
 return turbines.map(({label,id,x,z,h,cs,sn})=>({
    id:'mill'+id,kind:'mill',index:id,detail:true,name:label,x:x-3.414*sn,z:z-3.414*cs,
    y:hillside(x,z)+h+2.276
 }))
}
