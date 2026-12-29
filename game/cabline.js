import {routeRoad,street} from './routing';
import {surface} from './topo';
import {beside} from './nightcab';
const {sin,cos,min,max,hypot,atan2,sqrt,abs}=Math;
export const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
export const turn=(a,b)=>atan2(b.x-a.x,a.z-b.z);
const delta=a=>atan2(sin(a),cos(a));
const clamp=(x,a,b)=>max(a,min(x,b));
const blend=(a,b,u)=>({x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u});
const ease=(u)=>{u=clamp(u,0,1);return u*u*(3-2*u)};
function spine(a,b,instant){
   let A=a.center||street(a.x,a.z),B=b.center||street(b.x,b.z);
   if(instant||distance(A,B)<19){
      let pts=[a,beside(a,0,-10),beside(b,0,9),b],line=[];
      for(let i=0;i<=15;i++){
         let t=i/15,u=blend(pts[1],pts[2],t);
         line.push(blend(blend(blend(a,pts[1],t),u,t),blend(u,blend(pts[2],b,t),t),t))
      }
      return line
   }
   let points=[];
   for(let q of routeRoad(A,B)){
      const k=points.length;
      if(k&&distance(q,points[k-1])<.13)continue;
      if(k>1&&abs(delta(turn(points[k-1],q)-turn(points[k-2],points[k-1])))<.038)points.pop();
      points.push(q)
   }
   let line=[],m=0;
   function push(p){
      const f=line.at(-1);
      let n=f?Math.ceil(distance(f,p)/2.7):1;
      for(let j=1;j<=n;j++){
         let v=j<n?blend(f,p,j/n):{x:p.x,z:p.z},last=line.at(-1);
         if(last){
            let l=distance(last,v);
            if(l<.132&&p!==points.at(-1))continue;
            m+=l
         }
         v.s=m;line.push(v)
      }
   }
   push(A);
   for(let i=1;i<points.length-1;i++){
      const u=points[i-1],v=points[i],w=points[i+1];
      const change=abs(delta(turn(u,v)-turn(v,w)));
      let cut=min(v.z< -341?11.7:15.35,distance(u,v)*.465,distance(v,w)*.465);
      if(change<.335||cut<1.75){push(v);continue}
      let L=blend(v,u,cut/distance(u,v)),R=blend(v,w,cut/distance(v,w));
      push(L);
      for(let k=1;k<=10;k++){
         let f=k/10;
         push(blend(blend(L,v,f),blend(v,R,f),f))
      }
   }
   push(B);
   if(line.length<2)return [a,b];
   // Ease away from the parked curb and shelter passengers from abrupt lane changes.
   return line.map((p,i)=>{
      let axis=turn(line[max(0,i-1)],line[min(line.length-1,i+1)]);
      const u=1-ease(p.s/min(36,m*.48)),v=1-ease((m-p.s)/min(39,m*.48));
      const offset=(p.z< -341?1.163:.315)*(1-u-v);
      return {x:p.x+(a.x-A.x)*u+(b.x-B.x)*v+cos(axis)*offset,z:p.z+(a.z-A.z)*u+(b.z-B.z)*v+sin(axis)*offset}
   })
}
export function cabCourse(a,b,pick=false,flyby=false){
   const raw=spine(a,b,pick);
   const line=[];
   for(let p of raw)if(!line.length||distance(p,line.at(-1))>.073)line.push(p);
   if(line.length<2)line.push({...b,x:b.x+.1});
   let total=0;
   for(let [i,p] of line.entries()){
      if(i)total+=distance(line[i-1],p);
      p.s=total;
      p.a=turn(line[max(0,i-1)],line[min(line.length-1,i+1)]);
      p.y=max(.043,surface(p))
   }
   // Limit speed from local curvature, then propagate braking distances back
   // through the curve. This handles an S-bend as a single connected lane.
   let next=flyby?19:0;
   for(let j=line.length-1;j>=0;j--){
      let p=line[j],u=line[max(0,j-1)],v=line[min(j+1,line.length-1)];
      let bend=abs(delta(v.a-u.a))/max(.1,v.s-u.s);
      let cap=bend>.009?clamp(sqrt(16.05/bend),6.67,28):28;
      let grade=abs(v.y-u.y)/max(.1,v.s-u.s);
      p.v=min(cap,sqrt(next*next+2*13.86*(v.s-p.s)),grade>.22?17:grade>.149?21:28);
      next=p.v
   }
   return {a,b,pick,line,total,flyby,s:0,last:0,off:0,remaining:total,timeout:0}
}
export function sample(c,s){
   const {line}=c;
   if(s<=0)return line[0];
   if(s>=c.total)return line.at(-1);
   let lo=0,hi=line.length-1;
   while(hi>lo+1){let i=(lo+hi)>>1;if(line[i].s<s)lo=i;else hi=i}
   const a=line[lo],b=line[hi],w=(s-a.s)/(b.s-a.s);
   return {...blend(a,b,w),s,a:a.a+delta(b.a-a.a)*w,y:a.y+(b.y-a.y)*w,v:a.v+(b.v-a.v)*w}
}
export function locate(c,p){
   let best=1e8,k=0,v=0;
   const large=c.off>12;
   for(let i=large?1:max(c.last-22,1);i<min(c.line.length,large?1e6:c.last+54);i++){
      let a=c.line[i-1],b=c.line[i],dx=b.x-a.x,dz=b.z-a.z;
      let t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz),0,1);
      let qx=p.x-a.x-t*dx,qz=p.z-a.z-t*dz,r=qx*qx+qz*qz;
      if(r<best){k=i-1;best=r;v=a.s+(b.s-a.s)*t}
   }
   c.last=k;c.off=sqrt(best);c.s=v;c.remaining=c.total-v
}
export function directions(r,p){
   const c=r.course;
   if(!c)return [p];
   if(c.off>9)return routeRoad(p,c.b);
   let q=[p];
   for(let i=c.last+1;i<c.line.length-1;i++){
      const b=c.line[i];
      if(distance(q.at(-1),b)<5.7)continue;
      let n=q.length;
      if(n>1&&abs(delta(turn(q[n-2],q[n-1])-turn(q[n-1],b)))<.087)q.pop();
      q.push(b)
   }
   q.push(c.b);return q
}

// Project a lead vehicle onto the next few bends, not onto the current
// heading. A slower truck can be in our lane while around a hairpin.
function pace(g,c,p,v,limit,r){
   r.yielding=false;
   if(!g.cityLife)return limit;
   const horizon=11+v*.42+v*v/30;
   const line=c.line;
   function watch(o){
      if(!o.active||abs(o.x-p.x)>horizon+7||abs(o.z-p.z)>horizon+7)return;
      let best=1e5,along=0,facing=0,y=0;
      for(let i=max(0,c.last-2);i<line.length-1&&line[i].s<c.s+horizon+7;i++){
         let a=line[i],b=line[i+1],d=b.s-a.s,dx=(b.x-a.x)/d,dz=(b.z-a.z)/d;
         let x=o.x-a.x,z=o.z-a.z;
         let t=clamp(x*dx+z*dz,0,d);
         let dist=(x-t*dx)**2+(z-t*dz)**2;
         if(dist>=best)continue;
         best=dist;y=a.y+(b.y-a.y)*t/d;along=a.s+t-c.s;
         facing=dx*sin(o.a)-dz*cos(o.a)
      }
      const l=o.service?8.761:o.bus?7.208:5.682,flow=o.speed||0;
      if(along<.22||along>horizon+l||abs(y-(o.groundY||0))>2.516)return;
      let cross=abs(facing)<.66;
      if(!cross&&facing<0&&!(best<4.81||o.next&&o.lane?.d-o.s<9&&o.lane?.dx!==o.next?.dx))return;
      if(facing<0&&best<4.81)cross=true;
      let lane=cross?min(7,2.31+flow*.426):o.service?2.74:2.29;
      if(best>lane*lane)return;
      if(cross&&flow>1.2&&best>5.1){
         let t=min(1.5,along/max(6,v));
         let fx=o.x+sin(o.a)*t*flow,fz=o.z-cos(o.a)*t*flow;
         if(distance(sample(c,c.s+along),{x:fx,z:fz})>lane*.85)return
      }
      let u=cross?0:max(0,flow*facing),gap=along-l;
      const target=max(0,min(sqrt(u*u+2*13.371*max(0,gap-1)),u+(gap-1.38)*1.224));
      if(target<limit){limit=target;r.yielding=true}
   }
   for(let o of g.cityLife.visible)watch(o);
   for(let o of g.transit.cars)watch(o);
   return limit
}
export function cabSteer(g,r,dt,human,guide){
   let c=r.course,p=g.p; r.brake=0;r.coast=false;r.guiding=false;
   if(!c)return human;
   if(human||g.down('s')||g.down(' ')||g.down('shift'))r.manual=.33;
   r.manual=max(0,r.manual-dt);
   if(!guide||r.manual||!g.down('w'))return human;
   r.guiding=true;
   const v=max(0,p.speed),s=c.s,remaining=c.remaining;
   let seek=sample(c,s+clamp(2.54+.347*v,3.54,11.79));
   let aim=turn(p,seek);
   if(!c.flyby&&remaining<5.1){
      let end=c.line.at(-1),t=1-ease((remaining-.35)/4.5);
      aim+=delta(end.a-aim)*t
   }
   let da=delta(aim-p.a+p.slip*.45);
   let cap=sample(c,s+.66).v;
   if(r.phase==='ride'&&r.trip.wish==='beat'&&!r.happy)cap=min(cap,(r.trip.extra[1]-6)/3.6);
   if(!c.flyby&&remaining<23){
      let safe=.89;
      cap=min(cap,sqrt(2*12.95*max(0,remaining-safe)),max(.923,remaining*2.14))
   }
   if(!c.flyby&&distance(p,c.b)<1.462)cap=0;
   if(c.off>3.4||abs(da)>.661)cap=min(cap,10.31);
   cap=pace(g,c,p,v,cap,r);
   if(v>cap+.15||!cap)r.brake=min(25,10.4+(v-cap)*6.2);
   else if(v>=cap-.163)r.coast=true;
   return clamp(da*(v<9?2.56:2.33)-p.steer*.166,-1,1)
}
export function resetCabLane(g,r,manual=true){
   if(r.phase==='stop'){
      let [x,y,z,a]=r.trip.origin;
      r.course=cabCourse({x,y,z,a},r.trip.first,true)
   }
   const c=r.course;
   if(!c)return;
   const q=sample(c,c.pick?0:max(0,min(c.s-15,c.total-25)));
   const remember=g.angleMode;
   g.gotoCar(q.x,q.y,q.z,q.a,10,g.p.color);
   if(!manual&&remember)for(let i=0;i<remember;i++)g.changeView();
   c.off=c.timeout=0;locate(c,g.p);
   r.speed=0;r.manual=r.stuck=r.autoHold=r.still=0;r.buffer=0;r.recalled++;g.snap();
   g.toast(manual?(r.phase==='stop'?'已回到接客点前方':'已回到路线，乘客还在车上'):'前方受阻，领航已帮你重新并线',1.6)
}

// Feed the upcoming junction to the same signal controller as the scheduled
// buses. Straight-ahead cars keep moving while crossing turns wait their turn.
export function cabLights(g,priority){
   const r=g.d?.step?.taxi,c=r?.course;
   if(!c||g.p.z< -390||!r.guiding||r.turning)return priority;
   const out=r.priority||=new Map();
   out.clear();
   if(priority)for(let [k,a] of priority)out.set(k,a);
   // Look as far ahead as the time for a city bus to cross from rest.
   // Allow for acceleration, but keep distant traffic moving round bends.
   const ramp=clamp((29.84-max(0,g.p.speed))/9.73,0,3.06);
   const ahead=4.57*29.84-4.865*ramp*ramp+6.45;
   for(let i=c.last;i<c.line.length;i++){
      let a=c.line[i];if(a.s>c.s+ahead)break;
      if(a.z< -339)continue;
      let x=Math.round(a.x/82),z=Math.round(a.z/82),k=x+z*128;
      if(x===-1||abs(a.x-x*82)>9.74||abs(a.z-z*82)>9.74||out.has(k))continue;
      let old=sample(c,a.s-12),next=sample(c,a.s+16);
      let turn=abs(delta(old.a-next.a))>.736;
      out.set(k,{cab:true,n:{turn,h:abs(sin(old.a))>.702},a:old.a})
   }
   return out
}
