import * as T from 'three';
const {sin,cos,PI,hypot,floor,atan2}=Math;
const marks=[
 ['浮玉风','白塔、灯塔和湿地',8.161,3,163,[[-312,917],[-223,852],[-108,851],[-20,884],[3,1020],[-4,1168],[-82,1253],[-158,1256],[-215,1175],[-268,1083]]],
 ['花神渡','白塔岛一周',7.317,2,49,[[-329,817],[-354,727],[-280,645],[-179,667],[-144,729],[-165,795],[-216,828],[-286,839]]],
 ['芦花白','北湾观鸟线',7.11,2,16,[...Array.from({length:16},(_,i)=>[-337+27.1*cos(i*PI/8),1083+44.4*sin(i*PI/8)])]],
 ['回音螺','灯塔近岸线',6.487,2,31,[[-273,927],[-211,881],[-105,877],[-60,945],[-31,1051],[-22,1146],[-78,1216],[-148,1209],[-220,1129],[-262,1041]]]
];
function voyage([name,tag,speed,count,start,points],index){
   let curve=new T.CatmullRomCurve3(points.map(([x,n])=>new T.Vector3(x,0,-n)),true,'centripetal');
   curve.arcLengthDivisions=points.length*64;
   let length=curve.getLength();
   const N=Math.ceil(length*2);
   let knots=curve.getSpacedPoints(N);
   for(let i=0;i<=N;i++){
       let a=knots[(i+N-2)%N],b=knots[(i+2)%N];
       let dx=b.x-a.x,dz=b.z-a.z,v=hypot(dx,dz);
       knots[i].vx=dx/v;knots[i].vz=dz/v
   }
   function at(d,v={}){
      let f=((d%length)+length)%length*N/length;
      let j=Math.min(N-1,floor(f)),p=knots[j],q=knots[j+1],t=f-j;
      v.x=p.x+(q.x-p.x)*t;
      v.z=p.z+(q.z-p.z)*t;
      v.vx=p.vx+(q.vx-p.vx)*t;
      v.vz=p.vz+(q.vz-p.vz)*t;
      v.a=atan2(v.vx,-v.vz);
      v.rate=(q.vz*p.vx-q.vx*p.vz)*N/length;
      return v
   }
   return {index,name,tag,speed,count,start,length,at,period:length/speed}
}
export const regattaLines=marks.map(voyage);
export const sloops=regattaLines.flatMap(e=>Array.from({length:e.count},(_,i)=>({hub:{x:-192,z:-941},e,offset:e.start+i*e.length/e.count,lane:e.index})));
export function followWind(unit,t,o={}){
   const {offset,e}=unit,d=offset+t*e.speed;
   e.at(d,o);
   o.bx=o.x;o.bz=o.z;
   // On the open foredeck; the cabin and boom stay behind the pilot.
   let ux=o.vx,uz=o.vz,q=t*1.56+offset*.327;
   o.x+=ux*4.874;o.z+=uz*4.874;o.speed=e.speed;
   o.y=1.113+sin(q)*.068;o.vy=.10608*cos(q);
   o.roll=cos(q*.657)*.034;
   o.vx=e.speed*(ux-uz*4.874*o.rate);o.vz=e.speed*(uz+ux*4.874*o.rate);
   return o
}
