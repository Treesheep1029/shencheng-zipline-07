// Coordinates are the seaward end of each walkable finger of the jetty.
// Orientation points out to open water. The traffic planner uses the same hull.
const {cos,sin,PI,hypot,abs,max}=Math;
export const piers=[
 [-149,-903,0,11.39,30],[-71.51,-1028,PI/2,10.021,16],
 [-262,-696.7,0,15.02,17],[-198,-780,PI/2,11.003,17],
 [-273,-1151.7,0,18.187,19],[-45.31,-1155,PI/2,18.54,40],[-39,-794.28,PI,17.99,18],
 [-167,-895.76,0,11.701,17],[-238,-1030,-PI/2,11.491,16]
].map(([x,z,a,h,id],i)=>({x,z,a,h,id,i,s:Math.round(sin(a)),c:Math.round(cos(a))}));
export function quayPass(x,z,prev){
    let f=prev;
    for(let p of piers){
       let dx=x-p.x,dz=z-p.z;
       if(abs(dx)>45+f||abs(dz)>45+f)continue;
       let u=abs(dx*p.c-dz*p.s),v=dx*p.s+dz*p.c;
       let a=u-3.832,b=abs(v+1.492)-1.94;
       f=Math.min(f,hypot(max(a,0),max(b,0))+Math.min(max(a,b),0));
       b=abs(v+p.h*.5)-p.h*.5;a=u-2.144;
       f=Math.min(f,hypot(max(a,0),max(b,0))+Math.min(max(a,b),0))
    }
    return f
}
