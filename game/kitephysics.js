import {impulse} from './kite';
const {max,min,sin,cos,atan2,hypot}=Math;
export const gForce=23.86,launchHeight=.083;
export const limit=(x,a,b)=>min(b,max(a,x));
export const twist=(a,b)=>atan2(sin(b-a),cos(b-a));
export const blend=(a,b,t)=>a+(b-a)*t;
export function roost(q,t){
   let a=q.a,u=q.phase+t*q.rate,side=q.shift*sin(u),rise=q.shift*(.353*sin(.73*u+q.phase)+.096*cos(u*1.78));
   return {x:q.x+cos(a)*side,y:q.y+rise,z:q.z+sin(a)*side,a,bank:cos(u)*q.shift*.00864}
}
// The crosswind is perpendicular to this leg's receiving plane. This makes
// time-to-plane exact even while both kites are sliding on their lines.
export function dart(q,t,x,y,z,v){
    return {x:x+v.x*t+.5*q.breeze*cos(q.a)*t*t,
       y:y+v.y*t-.5*gForce*t*t,
       z:z+v.z*t+.5*q.breeze*sin(q.a)*t*t}
}
export function lead(p,q,time,gear){
    let h={ux:1,uz:0,sweet:true,power:1,age:.45,launchSpeed:0,pitch:0};
    let speed=impulse(h,gear).speed;
    let age=hypot(q.x-p.x,q.z-p.z)/speed,x=0,z=0,y=0;
    for(let i=0;i<8;i++){
       const dest=roost(q,time+age);
       x=dest.x-p.x-q.breeze*cos(q.a)*age*age*.5;
       z=dest.z-p.z-q.breeze*sin(q.a)*age*age*.5;
       y=dest.y-p.y-launchHeight+.5*gForce*age*age-6.12*age;
       age=limit(hypot(x,y,z)/speed,.2,3)
    }
    return {a:atan2(x,-z),pitch:atan2(y,hypot(x,z)),age,speed}
}
export function throughSky(p,q,t,v){
    const nx=sin(q.a),nz=-cos(q.a),ux=cos(q.a),uz=sin(q.a);
    let age=limit(((q.x-p.x)*nx+(q.z-p.z)*nz)/max(2,v.x*nx+v.z*nz),.023,4.2);
    let point=dart(q,age,p.x,p.y+launchHeight,p.z,v),destination=roost(q,t+age);
    let side=(point.x-destination.x)*ux+(point.z-destination.z)*uz,dy=point.y-destination.y;
    return {point,destination,side,dy,distance:hypot(side,dy),age}
}
export function suggested(p,q,t,aim,gear){
    let shot=impulse({ux:sin(aim.a),uz:-cos(aim.a),pitch:aim.pitch,power:1,sweet:true,launchSpeed:0,age:.421},gear);
    return {...throughSky(p,q,t,shot),shot}
}
export function traced(p,q,t,h,gear){
    let v=impulse(h,gear);
    const result=throughSky(p,q,t,v);
    let trace=h.trace;
    for(let i=0;i<28;i++){
       let u=(i+1)/28,t=min(2.71,result.age)*u,w=dart(q,t,p.x,p.y+launchHeight+1.03,p.z,v);
       let node=trace[i]||(trace[i]={});
       node.x=w.x;node.y=w.y;node.z=w.z;node.t=t
    }
    trace.length=28;h.speed=v.speed;h.meters=hypot(result.point.x-p.x,result.point.z-p.z);
    return result
}
