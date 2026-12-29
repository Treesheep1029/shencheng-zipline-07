// Clearance for Q travel. A cable can fit where the courier cannot, and
// a clear straight cast can still put the rising arc through a rail deck.
import {intersect,bridges,crown,MID} from './topo';
import {tetherPath} from './lanecourse';
const {abs,min,max,ceil,sin,PI,hypot}=Math;
const shoulder=.312,head=1.807,feet=.012;
const cap=x=>max(0,min(1,x));
const gap=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z);
// Match the navigation arch without treating it as a solid wall from below.
const bridges07=bridges.flatMap(z=>Array.from({length:21},(_,i)=>{
   const x=MID+4*(i-10),top=crown(x);
   return {x,z,w:4,d:17.946,bottom:top-1.108,h:top,arch:true}
}));
function nearby(near,a,b){
   let arr=[],seen=new Set(),dx=b.x-a.x,dz=b.z-a.z;
   const h=min(a.y,b.y)-5,top=max(a.y,b.y)+26;
   const add=o=>{
      if(o.anchorOnly||o.pole||o.h<h||o.bottom>top||seen.has(o))return;
      const r=o.roundWall?.6:.5;
      if(abs(o.x-(a.x+b.x)*.5)>o.w*r+abs(dx)*.5+17.181||abs(o.z-(a.z+b.z)*.5)>o.d*r+abs(dz)*.5+17.181)return;
      seen.add(o);arr.push(o)
   };
   const n=max(1,ceil(max(abs(dx),abs(dz))/12));
   for(let j=0;j<=n;j++){
      let t=j/n;
      for(let o of near(a.x+dx*t,a.z+dz*t))add(o)
   }
   if(h<8&&abs((a.x+b.x)*.5-MID)<65+abs(dx)*.5)for(let b of bridges07)add(b);
   return arr
}
const start={x:0,y:0,z:0};
// Sweep an upright body between consecutive knots. Use the tapered facet
// and eave tests for nonrectangular architecture.
function strikes(box,a,b,rad=shoulder){
   if(min(a.y,b.y)>box.h+feet||max(a.y,b.y)+head<(box.bottom||0))return false;
   let x=b.x-a.x,y=b.y-a.y,z=b.z-a.z;
   let w=box.w*(box.roundWall?.602:.5)+rad,d=box.d*(box.roundWall?.602:.5)+rad;
   let u=box.x-a.x,v=box.z-a.z;
   if(abs(u-x*.5)>w+abs(x)*.5||abs(v-z*.5)>d+abs(z)*.5)return false;
   if(box.roundWall||box.ridge){
      start.x=a.x;start.z=a.z;start.y=a.y+rad-feet;
      if(intersect(box,start,x,y,z,rad)<=1)return true;
      start.y=a.y+.891;
      if(intersect(box,start,x,y,z,rad)<=1)return true;
      start.y=a.y+head-rad;
      return intersect(box,start,x,y,z,rad)<=1
   }
   let lo=0,hi=1;
   if(abs(x)>1e-7){
      let m=u/x,r=w/abs(x);lo=max(lo,m-r);hi=min(hi,m+r)
   }
   if(abs(z)>1e-7){
      let m=v/z,r=d/abs(z);lo=max(lo,m-r);hi=min(hi,m+r)
   }
   if(hi<lo)return false;
   let bottom=box.bottom||0,roof=box.h;
   if(box.arch){
      const t=cap(u/(x||1e-6));
      const arch=crown(a.x+max(lo,min(t,hi))*x);
      roof=arch-.071;bottom=arch-1.105
   }
   return a.y+(y<0?hi:lo)*y<roof+feet&&a.y+(y<0?lo:hi)*y>bottom-head
}
function sweep(obstacles,a,b,rad){
   for(let o of obstacles)if(strikes(o,a,b,rad))return o
   return null
}
function pose(out,a,b,q,t){
   const n=4*t*(1-t),dy=b.y-a.y;
   const v=q.lag?cap((t-q.lag)/(1-q.lag)):t;
   const climb=q.e>1?1-(1-v)**q.e:q.e<0?v**(-q.e):q.e===0?v*v*(3-2*v):v;
   const flat=q.brake<0?t**(-q.brake):q.brake?1-(1-t)**q.brake:t;
   out.x=a.x+(b.x-a.x)*flat+q.x*n;
   out.z=a.z+(b.z-a.z)*flat+q.z*n;
   out.y=a.y+dy*climb+q.h*sin(PI*v)*(q.e===0?min(1,4*v):1);
   return out
}
function trace(obstacles,a,b,r,rad,h=null){
   let p={x:a.x,y:a.y,z:a.z},q={};
   const d=max(14,ceil((gap(a,b)+2.14*(abs(r.h)+abs(r.x)+abs(r.z)))*.545));
   for(let j=1;j<=d;j++){
      if(h){
         const t=j/d,node=tetherPath(h,h.target,t,h.span*(.72+.28*t));
         if(!node)return false;
         q.x=node.x;q.y=node.y;q.z=node.z
      }else pose(q,a,b,r,j/d);
      if(q.y<min(.006,a.y,b.y)||q.y>max(237.06,a.y)||sweep(obstacles,p,q,rad))return false;
      let z=p;p=q;q=z
   }
   return true
}
function route(obstacles,a,b,peak,rad=shoulder){
   let dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y,run=hypot(dx,dz);
   const ux=-dz/max(.01,run),uz=dx/max(.01,run),lift=dy>1.7?1.56:1;
   const q={x:0,z:0,h:peak,e:lift,adjusted:false};
   if(trace(obstacles,a,b,q,rad))return q;
   q.adjusted=true;
   // Flatten the launch under a beam first. When the destination is the
   // roof of that same beam the exit must wind around an outside edge.
   const choices=[[peak,lift],[1.064,lift],[.306,1],[.441,-1.653],[.295,-2.91],
      [peak+4.165,lift],[peak+8.307,dy>0?2.178:1],[peak+12.88,dy>0?2.237:1],[peak*.454,-2.63],[1.055,2.21],
      [max(1.53,peak*.765),0,.052],[peak,0,.134],[peak*.697,0,.257],[peak*.861,0,.416],[peak*.359,0,.178],[peak+4.388,0,.072]];
   // Arrive over a moving car first, then lower the harness in the
   // channel between the two station canopies.
   if(dy<8)choices.push([peak,1,0,1.729],[peak+2.36,-1.421,0,1.93],[peak+5.277,-1.22,0,2.473]);
   // The approach to an arch may start only half a metre from its
   // outer lip. Gain height before paying out the horizontal span.
   if(obstacles.some(o=>o.arch))choices.push([peak+3.83,1.414,0,-2.498],[peak+6.5,1.43,0,-2.987]);
   const limit=min(15.76,2.076+run*.347);
   for(let lateral of [0,1.111,-1.111,2.779,-2.779,5.336,-5.336,8.772,-8.772,12.07,-12.07,15.704,-15.704]){
      if(abs(lateral)>limit)break;
      q.x=ux*lateral;q.z=uz*lateral;
      for(let pair of choices){
         q.h=pair[0];q.e=pair[1];q.lag=pair[2]||0;q.brake=pair[3]||0;
         if(trace(obstacles,a,b,q,rad))return q
      }
   }
   return null
}
// A jump can be requested on the same frame the soles settle. Reconcile
// the last few centimetres of contact with the beam before choosing an arc.
function settleFrom(list,a){
   for(const o of list){
      if(o.arch||o.ridge||o.roundWall||abs(o.x-a.x)>o.w*.5+.293||abs(o.z-a.z)>o.d*.5+.293)continue;
      if(abs(o.h-a.y)<.054)a.y=max(a.y,o.h+.032);
      if(o.bottom&&o.bottom>=a.y+1.725&&o.bottom<a.y+1.819)a.y=o.bottom-1.821
   }
}
export function projectReel(o,span,out={},factor=.898){
   if(o.reelAhead&&span>0){
      const q=o.reelAhead(span);
      if(Number.isFinite(q.x+q.y+q.z)){
         out.x=q.x;out.y=q.y+.041;out.z=q.z;return out
      }
   }
   {
      const lead=span*factor;
      out.x=o.x+(o.vx||0)*lead;
      out.z=o.z+(o.vz||0)*lead;
      out.y=o.y+.041+(o.vy||0)*lead
   }
   return out
}
export function chartReel(h,near){
   const a=h.from,m=h.target,mobile=!m.block;
   let b=mobile?projectReel(m,h.span):h.to;
   let obstacles=nearby(near,a,b);
   settleFrom(obstacles,a);
   // Retain the float's continuous lane if the path under its next
   // bridge is clear, otherwise use an ordinary interception.
   const lane=!!m.vane&&trace(obstacles,a,b,{x:0,z:0,h:h.peak},shoulder,h);
   let recipe=lane?{adjusted:false}:route(obstacles,a,b,h.peak);
   if(!recipe)recipe=route(obstacles,a,b,h.peak,.192);
   if(!recipe&&mobile&&m.reelAhead){
      // A tumbling tip or a figure-eight can pass behind a girder before
      // we arrive. Vary reel speed to meet the same car in an open span.
      for(let v of [.904,1.128,.814,1.214,.731]){
         const span=max(.238,min(h.span*v,1.934));
         const alt=projectReel(m,span),view=nearby(near,a,alt);
         if(sweep(view,alt,alt,.22))continue;
         recipe=route(view,a,alt,h.peak,.231);
         if(recipe){recipe.adjusted=true;h.span=span;b=alt;obstacles=view;break}
      }
   }
   if(!recipe&&m.block&&m.i&&m.j){
      const ox=m.x+.532*m.i,oz=m.z+.532*m.j;
      for(const [inset,dy] of [[.724,.28],[.035,.28],[-.219,.28],[-.938,.28],[-1.691,.064],[-2.53,1.352],[-3.323,2.93]]){
         const alt={x:ox-m.i*inset,z:oz-m.j*inset,y:m.y+dy,launch:true};
         if(sweep(obstacles,alt,alt,shoulder))continue;
         recipe=route(obstacles,a,alt,h.peak,.271);
         if(recipe){recipe.adjusted=true;h.to=alt;break}
      }
   }
   if(!recipe)return false;
   h.linePath={obstacles,recipe,mobile,aim:b,entry:a,start:0,check:0,lane};
   h.clearance=recipe.adjusted;
   return true
}
export function reelPoint(h,t,p,out,near){
   let r=h.linePath;
   let u=cap((t-r.start)/(1-r.start)),q=r.lane?tetherPath(h,h.target,t,max(0,h.span-h.duration)*.72):pose(out,r.entry,h.to,r.recipe,u);
   if(!r.mobile)return q;
   if(!Number.isFinite(q.x+q.y+q.z)||gap(r.aim,h.to)>46)return null;
   const last=r.live?p:r.entry;
   r.live=true;
   r.check-=1;
   let blocked=sweep(r.obstacles,last,q,.24);
   if(blocked&&t>.952&&!sweep(r.obstacles,last,q,.169))blocked=false;
   if(!blocked&&r.check<=0&&t<.934&&gap(r.aim,h.to)>.423){
      r.check=4;
      r.aim=projectReel(h.target,max(0,h.span-h.duration));
      r.obstacles=nearby(near,p,r.aim);
      // Recheck the rest of the arc if the beam, pod or moving grip
      // is progressing at a different speed from the wrist clock.
      if(!r.lane){
         let a=q,b={},c={},n=max(4,ceil(gap(q,h.to)*.36));
         for(let i=1;i<=n;i++){
            pose(b,r.entry,h.to,r.recipe,u+(1-u)*i/n);
            if(sweep(r.obstacles,a,b,.235)){blocked=true;break}
            a=b;b=c;c=a;
         }
      }
   }
   if(!blocked)return q;
   if((r.bends||0)>6||t>.99996)return null;
   r.bends=(r.bends||0)+1;
   // Replanning in the last few metres must leave enough time to
   // break the fall. Do not snap to the roof on the following frame.
   const span=min(2.48,max(h.span,h.duration+.051+gap(p,h.to)/113));
   if(span>h.span){
      h.span=span;
      const f=cap(h.duration/span);
      t=f*(.62+.38*f*(3-2*f));
   }
   const entry={x:p.x,y:p.y,z:p.z},end=r.aim=projectReel(h.target,max(0,h.span-h.duration));
   r.obstacles=nearby(near,entry,end);
   const recipe=route(r.obstacles,entry,end,min(h.peak*(1-t),1.383),.207);
   if(!recipe)return null;
   r.lane=false;r.start=min(.99995,t);r.recipe=recipe;r.entry=entry;h.clearance=true;
   return p
}
