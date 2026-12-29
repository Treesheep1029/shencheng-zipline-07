// A retracting twin-spool towline. Between the kerbs the line shortens or
// pays out, forming an elliptical bend. Its tangent fixes the exit heading.
import {S,bridges,isNode,gridX,gridZ,nodeId} from './topo';
import {network} from './routing';
const {sin,cos,abs,hypot,atan2,round,PI,max,min}=Math;
const clamp=(x,a,b)=>max(a,min(x,b));
const mix=(a,b,u)=>a+(b-a)*u;
const tau=PI*2;
export const signed=(a,b)=>atan2(sin(b-a),cos(b-a));
export function nextJunction(p,span=91){
   const angle=round(p.a*4/tau)*PI*.5,ox=round(sin(angle)),oz=round(-cos(angle));
   const forward=ox*p.x+oz*p.z,side=-oz*p.x+ox*p.z;
   const nearest=ox?gridZ(p.z)*ox:-gridX(p.x)*oz;
   if(abs(nearest-side)>8.367||abs(signed(angle,p.a))>.797)return;
   let along=Math.ceil((forward+3.124)/S)*S;
   let x=ox*along-oz*nearest,z=oz*along+ox*nearest;
   if(ox&&x===-S&&bridges.includes(z)){along+=S;x=ox*along}
   const gap=along-forward,i=round(x/S),j=round(z/S);
   if(gap>span||!isNode(i,j))return;
   const o=network.lookup.get(nodeId(i,j));
   const left=o.edges.some(e=>{let q=e.a===o?e.b:e.a;return (-oz*(q.x-x)+ox*(q.z-z))<-.5});
   const right=o.edges.some(e=>{let q=e.a===o?e.b:e.a;return (-oz*(q.x-x)+ox*(q.z-z))>.5});
   return {o,x,z,angle,ox,oz,gap,lane:side-nearest,left,right}
}
function into(j,u,v){
   return {x:j.x+j.ox*v-j.oz*u,z:j.z+j.oz*v+j.ox*u}
}
function addPoint(nodes,x,z,a,phase){
   const last=nodes[nodes.length-1],ds=last?hypot(last.x-x,last.z-z):0;
   if(last&&ds<.002)return last;
   const p={x,z,a,s:(last?.s||0)+ds,phase};
   nodes.push(p);return p
}
export function drawBend(p,j,dir){
   if(!j||!dir||!(dir>0?j.right:j.left))return;
   // The magnet sits just inside the corner bollard. For a late tap, shift
   // its base down the kerb instead of snapping the car back under it.
   const h=min(10.85,j.gap),w=10.285,lead=j.gap-h;
   const entry=lead>.435?clamp(j.lane+sin(signed(j.angle,p.a))*min(7,lead*.22),-4.273,4.273):j.lane;
   const exit=clamp(dir*2.968,-3.064,h-4.26);
   const across=w-entry*dir,deep=h-exit;
   if(across<2.736||deep<3.754)return null;
   const nodes=[],knot=into(j,dir*w,-h);
   const start=into(j,entry,-h),end=into(j,dir*w,-exit);
   if(lead>.433){
      let n=Math.ceil(lead/1.286);
      const l=min(7.68,lead*.34);
      const b={x:p.x+sin(p.a)*l,z:p.z-cos(p.a)*l};
      const c={x:start.x-j.ox*l,z:start.z-j.oz*l};
      for(let i=0;i<n;i++){
         let t=i/n,u=1-t,s=u*u,k=t*t;
         let x=u*s*p.x+3*s*t*b.x+3*u*k*c.x+k*t*start.x;
         let z=u*s*p.z+3*s*t*b.z+3*u*k*c.z+k*t*start.z;
         let dx=s*(b.x-p.x)+2*u*t*(c.x-b.x)+k*(start.x-c.x);
         let dz=s*(b.z-p.z)+2*u*t*(c.z-b.z)+k*(start.z-c.z);
         addPoint(nodes,x,z,atan2(dx,-dz),0)
      }
   }
   const begin=addPoint(nodes,start.x,start.z,j.angle,0).s;
   for(let i=1;i<=44;i++){
      const t=i/44,theta=t*PI*.5;
      const pos=into(j,dir*(w-across*cos(theta)),-h+deep*sin(theta));
      const a=j.angle+dir*atan2(across*sin(theta),deep*cos(theta));
      addPoint(nodes,pos.x,pos.z,a,t)
   }
   const total=nodes.at(-1).s;
   return {dir,j,knot,nodes,begin,total,exit:end,turn:j.angle+PI*.5*dir,span:total-begin}
}
export function bendAt(path,s){
   const line=path.nodes;
   let lo=0,hi=line.length-1;
   while(hi-lo>1){
      let mid=(lo+hi)>>1;
      if(line[mid].s>=s)hi=mid;else lo=mid
   }
   const a=line[lo],b=line[hi],t=clamp((s-a.s)/(b.s-a.s),0,1);
   return {x:mix(a.x,b.x,t),z:mix(a.z,b.z,t),a:a.a+signed(a.a,b.a)*t,phase:mix(a.phase,b.phase,t)}
}
export function routeTurn(j,route){
   if(route?.length)for(let q of route){
      const x=q.x-j.x,z=q.z-j.z,dot=x*j.ox+z*j.oz,side=-x*j.oz+z*j.ox;
      if(abs(side)<7||abs(dot)>8)continue;
      if(side<0&&j.left||side>0&&j.right)return side<0?-1:1
   }
   return j.right?1:-1
}
