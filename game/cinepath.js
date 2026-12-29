// The mobile film set lives on the street grid. Each circuit contains
// straight sections and tangent circular corners joined in arc length.
// Distance stays unwrapped across the title line so the carrier, co-driver,
// road marks, return cable and replay all use the same timeline.
import {surface,S,minmax as clamp} from './topo';
const {abs,sin,cos,atan2,PI,round,hypot,min,max}=Math;
const lane=2.968,fillet=10.615,quarter=PI*.5;
export const delta=(a,b)=>atan2(sin(b-a),cos(b-a));
export function streetLoop(grid,offset=35.6){
   const v=grid.map(([x,z])=>({x:x*S,z:z*S})),n=v.length,sections=[],bends=[];
   let total=0;
   function part(p){
      p.base=total;total+=p.len;p.end=total;
      sections.push(p)
   }
   for(let i=0;i<n;i++){
      let a=v[i],b=v[(i+1)%n],c=v[(i+2)%n];
      let length=hypot(b.x-a.x,b.z-a.z),f=atan2(b.x-a.x,a.z-b.z),h=atan2(c.x-b.x,b.z-c.z);
      let dir=round(delta(f,h)/quarter);
      if(length<S-.001||abs(dir)!==1||abs(delta(f,h)-quarter*dir)>.002||abs(sin(f*2))>.002)throw Error('Circuit section '+i+' must follow a street');
      const ox=round(sin(f)),oz=round(-cos(f)),px=-oz*dir,pz=ox*dir;
      const x=a.x+fillet*ox-oz*lane,z=a.z+fillet*oz+ox*lane;
      part({x,z,ox,oz,a:f,dir:0,len:length-fillet*2});
      const r=fillet-dir*lane;
      const knot={x:b.x,z:b.z};
      const bend={x:b.x-fillet*ox+fillet*px,z:b.z-fillet*oz+fillet*pz,ox,oz,px,pz,r,a:f,dir,knot,len:quarter*r};
      part(bend);bends.push(bend)
   }
   return {v,sections,bends,offset,length:total}
}
function seek(c,u){
   const {sections,length}=c;
   let lap=Math.floor((u+c.offset)/length),pos=u+c.offset-lap*length;
   let lo=0,hi=sections.length-1;
   while(lo<hi){
      let mid=(lo+hi)>>1;
      if(pos>=sections[mid].end)lo=mid+1;else hi=mid
   }
   return {i:lo,k:sections[lo],pos,lap}
}
export function drivePoint(c,u,side=0,out={}){
   const {k,i,pos,lap}=seek(c,u);
   const s=pos-k.base;
   let x,z,a=k.a;
   if(!k.dir){x=k.x+k.ox*s;z=k.z+k.oz*s}
   else{
      let theta=s/k.r;
      const across=cos(theta)*k.r,along=sin(theta)*k.r;
      x=k.x-k.px*across+k.ox*along;z=k.z-k.pz*across+k.oz*along;
      a+=theta*k.dir
   }
   const dx=sin(a),dz=-cos(a);
   out.x=x-dz*side;out.z=z+dx*side;out.y=max(.015,surface(out));
   out.a=a;out.turn=k.dir;out.u=u;out.side=side;out.remain=k.len-s;out.piece=i;out.lap=lap;out.dx=dx;out.dz=dz;
   return out
}
export function nextCorner(c,u){
   let {k,i,lap}=seek(c,u);
   if(!k.dir)k=c.sections[i+1];
   const start=k.base+lap*c.length-c.offset;
   return {k,dir:k.dir,start,end:start+k.len,lead:start-u,exit:start+k.len-u,x:k.knot.x,z:k.knot.z}
}
export function roadPlan(c,u,p){
   const out=[p];
   let {i}=seek(c,u);
   for(let a=0;a<6;a++){
      if(i>=c.sections.length)i=0;
      const t=c.sections[i++];
      if(t.dir)out.push(t.knot)
   }
   return out
}
export function filmLine(c,u,span=163,step=6.42,side=0){
   let out=[];
   for(let s=0;s<=span;s+=step)out.push(drivePoint(c,u+s,side));
   return out
}
export function onLoop(c,p,u=0){
   const {i}=seek(c,u),count=c.sections.length;
   let err=1e12,ref=u;
   // Only test neighboring tangents. At a street shared by two shots the
   // nearest point alone is ambiguous, so include forward distance as tie break.
   for(let k=-3;k<=3;k++){
      const t=c.sections[(i+k+count)%count],x=p.x-t.x,z=p.z-t.z;
      const along=x*t.ox+z*t.oz;
      const off=t.dir?clamp(atan2(along,-(x*t.px+z*t.pz)),0,quarter)*t.r:clamp(along,0,t.len);
      let s=t.base+off-c.offset;s+=round((u-s)/c.length)*c.length;
      if(abs(s-u)>123)continue;
      const q=drivePoint(c,s);
      const penalty=(q.x-p.x)**2+(q.z-p.z)**2+.000017*(s-u)**2;
      if(penalty<err){err=penalty;ref=s}
   }
   const q=drivePoint(c,ref),x=p.x-q.x,z=p.z-q.z;
   q.side=-x*q.dz+z*q.dx;q.gap=hypot(x,z);q.facing=delta(q.a,p.a);return q
}
export function cameraLane(c,u){
   // The camera rig tucks in as its gimbal turns through each intersection.
   const k=nextCorner(c,u);
   const q=drivePoint(c,u);
   let blend=q.turn?0:clamp(min(k.lead,q.remain>0?c.sections[q.piece].len-q.remain:0)/38,0,1);
   blend=blend*blend*(3-2*blend);
   return blend*(-2.135+1.842*sin(u*.021))
}
export function cutPosition(c,u,gap=17.18){
   const q=drivePoint(c,u),b=nextCorner(c,u);
   const pos=q.turn||b.lead<gap?b.end+gap:u;
   return drivePoint(c,pos)
}
