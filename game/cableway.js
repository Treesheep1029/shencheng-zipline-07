import {fit,calm} from './county';
const {sin,cos,PI,sqrt,atan2,hypot,min,max,floor}=Math;
const lines=[
 ['水巷线','绣溪口','云茶院',507,818,599,957,19,0xff543b,[[0,8.62],[.334,39.86,2.1],[.758,94.11,3],[1,83.444,1.316]]],
 ['白塔线','云茶院','望湖竹台',613,970,693,899,14,0xffb72f,[[0,81.45],[.429,114.61,1.22],[.713,118.352,1.5],[1,109.11,.81]]],
 ['摘星线','望湖竹台','星河天文台',707,924,706,1359,36,0x2399c1,[[0,108.551],[.154,123.04,2.149],[.456,106.492,5.82],[.707,111.918,4.194],[.91,138.938,3.688],[1,131.048,1.045]]]
];
export const liftLines=lines.map(([name,from,to,x,n,u,m,seconds,color,nodes],index)=>{
    let dx=u-x,dz=n-m,angle=atan2(dx,-dz),length=hypot(dx,dz);
    return {index,name,from,to,x,z:-n,dx,dz,sx:-dz/length,sz:dx/length,length,angle,nodes,color,seconds,rest:5,half:seconds+5}
});
export const track=3.692, wire=3.992;
export function gradeAt(line,t,lateral,o={},speed=0){
   let table=line.nodes,i=1;
   while(i<table.length-1&&t>table[i][0])i++;
   const [l,h]=table[i-1],[r,k,sag]=table[i],u=fit((t-l)/(r-l),0,1);
   o.x=line.x+t*line.dx+line.sx*lateral;
   o.z=line.z+t*line.dz+line.sz*lateral;
   o.y=h+u*(k-h)-4*sag*u*(1-u);
   o.vx=line.dx*speed;o.vz=line.dz*speed;
   o.vy=(k-h-4*sag+8*sag*u)/(r-l)*speed;
   o.speed=hypot(o.vx,o.vy,o.vz);
   return o
}
export function carAt(line,time,side,o={}){
   const {index,seconds,half,angle}=line;
   const p=(time+[9.76,20.661,28.337][index]+(side>0?half:0))%(half*2);
   let returnTrip=p>=half,c=returnTrip?p-half:p;
   let wait=c-seconds;
   let a=fit(c/seconds,0,1),b=1-a,edge=.144;
   const k=1/(1-edge);
   let t=(a<edge?a*a/(2*edge):a>1-edge?1-edge-b*b/(2*edge):a-.5*edge)*k;
   let speed=k*min(1,a/edge,b/edge)/seconds;
   gradeAt(line,returnTrip?1-t:t,side*track,o,returnTrip?-speed:speed);
   let turn=calm((wait-.761)/3.1);
   o.a=angle+(returnTrip?PI:0)+turn*PI;
   o.dir=returnTrip?-1:1;
   o.stopped=wait>=0;o.progress=returnTrip?1-t:t;
   o.target=returnTrip?line.from:line.to;
   return o
}
export function trimWoods(trees){
   let index=0;
   for(let row of trees){
      let {x,y,z,id,size}=row,keep=true;
      for(let line of liftLines){
         let dx=x-line.x,dz=z-line.z;
         let gap=Math.abs(dx*line.sx+dz*line.sz);
         if(gap>10.739)continue;
         let t=(dx*line.dx+dz*line.dz)/(line.length**2);
         if(t*line.length< -12||(t-1)*line.length>12)continue;
         const g=gradeAt(line,t,0);
         if(y+[17.88,19.22,9.82,12.07][id]*size>g.y-5.16){keep=false;break}
      }
      if(keep)trees[index++]=row
   }
   trees.length=index
}
