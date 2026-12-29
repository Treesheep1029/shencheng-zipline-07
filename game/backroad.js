import {avenues,gatesNorth,junctions,GATE,viaduct,fit,mix} from './county';
const {min,max,hypot,sin,cos,atan2,ceil,floor,abs}=Math;
const elevations={cape:44.25,observation:117.43,tea:46.155,cedar:61.672,roof:117.72,hill:14.7,summit:91.75,potter:2.331};
export const junction=new Map(Object.entries(junctions).map(([name,[x,n]])=>[name,{x,z:-n,y:elevations[name]??viaduct(x,n),name}]));
const bin=new Map(),buffers=[],cell=37,reach=46,none=[];
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const sample=(p,q,r,s,t)=>{
    let m=.5*(r-p),n=.5*(s-q);
    return q+t*(m+t*(3*(r-q)-2*m-n+t*(2*(q-r)+m+n)))
};
function index(a,b,road,k){
   const dx=b.x-a.x,dz=b.z-a.z;
   const r={a,b,dx,dz,road,k,no:buffers.length,inv:1/(dx*dx+dz*dz),heading:atan2(dx,-dz),size:b.s-a.s};
   buffers.push(r);
   for(let i=floor((min(a.x,b.x)-reach)/cell);i<=floor((max(a.x,b.x)+reach)/cell);i++){
      for(let j=floor((min(a.z,b.z)-reach)/cell);j<=floor((max(a.z,b.z)+reach)/cell);j++){
        const l=i+256*j;let p=bin.get(l);if(!p){p=[];bin.set(l,p)}p.push(r)
      }
   }
}
function buildRoad(road){
   const {a,b,points:c}=road;
   const chain=[];
   const start=junction.get(a),end=junction.get(b);
   for(let i=0;i<c.length-1;i++){
      const p=c[max(0,i-1)],q=c[i],r=c[i+1],s=c[min(i+2,c.length-1)];
      const count=max(4,ceil(hypot(r[0]-q[0],r[1]-q[1])/2.6));
      for(let step=0;step<count;step++){
         let t=step/count;
         let x=sample(p[0],q[0],r[0],s[0],t),z=-sample(p[1],q[1],r[1],s[1],t);
         let prev=chain.at(-1),seg=prev?hypot(x-prev.x,z-prev.z):0;
         if(prev&&seg<.013)continue;
         chain.push({x,y:viaduct(x,-z),z,s:prev?prev.s+seg:0})
      }
   }
   const length=chain.at(-1).s+dist(chain.at(-1),end);
   road.slope=abs(end.y-start.y)/length;
   road.length=length;
   chain.push({x:end.x,y:end.y,z:end.z,s:length});chain[0].y=start.y;
   if(road.style!==2){
      const grade=max(road.style===1?.267:.186,road.slope*1.134),target=chain.map(o=>o.y);
      // A slope-limited grade line, followed by several passes of vertical curve smoothing.
      for(let j=0;j<54;j++){
         for(let i=1;i<chain.length-1;i++){
            let a=chain[i-1],p=chain[i],d=(p.s-a.s)*grade;
            p.y=fit(p.y,a.y-d,a.y+d)
         }
         for(let i=chain.length-2;i>0;i--){
            let p=chain[i],b=chain[i+1],d=(b.s-p.s)*grade;
            p.y=fit(p.y,b.y-d,b.y+d)
         }
         for(let i=1;i<chain.length-1;i++){
            let a=chain[i-1],p=chain[i],b=chain[i+1],t=(p.s-a.s)/(b.s-a.s);
            p.y=mix(p.y,mix(a.y,b.y,t),.621);
            if(j<14)p.y=mix(p.y,target[i],.029)
         }
      }
   }
   // At every junction the approaches share a level landing. Otherwise the
   // inside wheel of a turning vehicle can find two road heights at once.
   const margin=road.style===2?8.11:road.style===1?14.75:12.44,blend=road.style===2?7.2:11;
   const ramp=s=>s<=margin?0:s>=margin+blend?s-margin-.5*blend:(s-margin)**2/(2*blend);
   let old=chain.map(p=>p.y),slot=0,w=length/(2*ramp(length*.5));
   for(let i=1;i<chain.length-1;i++){
      let p=chain[i],where=p.s<=length/2?w*ramp(p.s):length-w*ramp(length-p.s);
      if(road.style===2&&a==='quay'&&b==='pier')where=p.s;
      if(road.style===2&&a==='bund')where=p.s<11?0:p.s<40?40*(p.s-11)/29:p.s;
      if(road.style===2&&a==='quay'&&b==='east')where=p.s;
      while(slot<chain.length-2&&chain[slot+1].s<where)slot++;
      let u=chain[slot],v=chain[slot+1];
      p.y=mix(old[slot],old[slot+1],fit((where-u.s)/(v.s-u.s),0,1))
   }
   if(a==='lock'&&b==='harbor')for(let p of chain){
      let t=fit(min((-p.x-7.75)/29.63,(p.x+192)/51),0,1);
      p.y=.209+5.92*t*t*(3-2*t)
   }
   for(let [i,p] of chain.entries()){
      let u=chain[max(0,i-1)],v=chain[min(i+1,chain.length-1)];
      p.a=atan2(v.x-u.x,u.z-v.z);p.slope=(v.y-u.y)/(v.s-u.s);
      if(i>0)index(chain[i-1],p,road,i-1)
   }
   road.chain=chain;
   return road
}
export const roads=avenues.map(buildRoad);
export const roadSegments=buffers;
export const allMiles=roads.reduce((s,o)=>s+o.length,0);
export function onRoad(road,l){
   let p=road.chain;
   if(l<=0)return {...p[0]};
   let u=0,v=p.length-1;
   if(l>=road.length)return {...p[v]};
   while(v-u>1){let m=(u+v)>>1;if(p[m].s>l)v=m;else u=m}
   let a=p[u],b=p[v],t=(l-a.s)/(b.s-a.s);
   let d=b.a-a.a,angle=a.a+t*atan2(sin(d),cos(d));
   return {x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),z:mix(a.z,b.z,t),a:angle,slope:mix(a.slope,b.slope,t),s:l}
}
export function sideOf(r,d){return {x:r.x+d*cos(r.a),y:r.y,z:r.z+d*sin(r.a)}}
export function laneAt(x,z,full=false){
   const list=bin.get(floor(x/cell)+256*floor(z/cell))||none;
   let pick=null,d2=Infinity,t=0;
   function check(items){
      for(let i=0;i<items.length;i++){
         const r=items[i],vx=x-r.a.x,vz=z-r.a.z;
         const u=fit((vx*r.dx+vz*r.dz)*r.inv,0,1);
         let p=vx-u*r.dx,q=vz-u*r.dz,k=p*p+q*q;
         if(k>=d2)continue;
         d2=k;pick=r;t=u
      }
   }
   check(list);
   if(full&&d2>reach*reach){d2=Infinity;check(buffers)}
   if(!pick)return null;
   // Project onto the actual fan of cross sections used to tessellate a bend.
   if(d2<65){
      for(let n=0;n<3;n++){
          let a=pick.a,b=pick.b;
          let u=(x-a.x)*sin(a.a)-(z-a.z)*cos(a.a),v=(x-b.x)*sin(b.a)-(z-b.z)*cos(b.a);
          if(u<-.0001&&pick.k>0&&n<2){pick=buffers[pick.no-1];continue}
          if(v>.0001&&pick.k+2<pick.road.chain.length&&n<2){pick=buffers[pick.no+1];continue}
          if(u-v>.01)t=fit(u/(u-v),0,1);
          break
      }
   }
   const {a,b,dx,dz,road,heading,size}=pick;
   const l=Math.sqrt(d2),pt={x:a.x+dx*t,y:mix(a.y,b.y,t),z:a.z+dz*t};
   const side=(dz*(pt.x-x)-dx*(pt.z-z))/size;
   return {...pt,road,gap:l,margin:l-road.width*.5,a:heading,s:a.s+size*t,side,slope:(b.y-a.y)/size}
}
export function lanePath(road,start,end,spacing=12){
   const out=[],n=max(1,ceil(abs(start-end)/spacing));
   for(let i=0;i<=n;i++)out.push(onRoad(road,mix(start,end,i/n)));
   return out
}
const adj=new Map([...junction.keys()].map(u=>[u,[]]));
for(let r of roads){
 adj.get(r.a).push([r.b,r,true]);
 adj.get(r.b).push([r.a,r,false])
}
const graph=new Map();
for(let start of junction.keys()){
   const steps=new Map([[start,{d:0,via:null}]]);
   const pending=new Set([start]);
   while(pending.size){
      let v,c=Infinity;
      for(let n of pending)if(steps.get(n).d<c){v=n;c=steps.get(n).d}
      pending.delete(v);
      for(let [b,r,along] of adj.get(v)){
         let cost=c+r.length;
         if(!steps.has(b)||steps.get(b).d>cost){
            steps.set(b,{d:cost,via:v,road:r,back:!along});pending.add(b)
         }
      }
   }
   if(steps.size!==junction.size)throw Error('county network detached');
   graph.set(start,steps)
}
export function followRoads(from,to,sample=13){
  const edges=[],steps=graph.get(from);
  for(let k=to;k!==from;){
     const o=steps.get(k);edges.push([o.road,o.back]);k=o.via
  }
  return edges.reverse().flatMap(([r,rev])=>lanePath(r,rev?r.length:0,rev?0:r.length,sample))
}
function ends(o){
  const {s,road:r}=o;
  return [[r.a,s,0],[r.b,r.length-s,r.length]]
}
function roadLeg(a,b){
   let c=Infinity,p,q;
   if(a.road===b.road)return lanePath(a.road,a.s,b.s);
   for(let v of ends(a))for(let w of ends(b)){
      const d=v[1]+w[1]+graph.get(v[0]).get(w[0]).d;
      if(d<c){p=v;q=w;c=d}
   }
   return [...lanePath(a.road,a.s,p[2]),...followRoads(p[0],q[0]),...lanePath(b.road,q[2],b.s)]
}
function simplify(path){
  let list=[];
  for(let p of path){
     let a=list.at(-2),b=list.at(-1);
     if(b&&dist(p,b)<.168)continue;
     if(a&&(a.x-b.x)*(b.x-p.x)+(a.z-b.z)*(b.z-p.z)>0&&abs((a.z-b.z)*(b.x-p.x)-(a.x-b.x)*(b.z-p.z))<.038)list.pop();
     list.push(p)
  }
  return list
}
export function countyTrip(p,q,city){
   if(dist(p,q)<10)return [p,q];
   let up=p.z<GATE,down=q.z<GATE;
   let a=laneAt(p.x,p.z,true),b=laneAt(q.x,q.z,true);
   if(up&&down)return simplify([p,...roadLeg(a,b),q]);
   if(!up&&!down)return city(p,q);
   let seat=up?a:b,exit=up?q:p,choice,winner=null,best=Infinity,link;
   for(let gate of gatesNorth){
      let u=junction.get(gate),leg=city(u,exit),via=0;
      for(let i=1;i<leg.length;i++)via+=dist(leg[i],leg[i-1]);
      for(let v of ends(seat)){
        let d=via+v[1]+graph.get(v[0]).get(gate).d;
        if(d<best){best=d;winner=gate;choice=v;link=leg}
      }
   }
   let list=[up?p:q,...lanePath(seat.road,seat.s,choice[2]),...followRoads(choice[0],winner),...link];
   if(!up)list.reverse();
   return simplify(list)
}
