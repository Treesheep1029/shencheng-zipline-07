// Competition routes are open splines with a metre coordinate from the
// starting grid. The public roads remain the collision and suspension surface.
import {roads,onRoad} from './backroad';
import {skySample,skyMiles,northWidth,aerialBoost} from './twinloop';
import {contour} from './estuary';
import {fit,mix} from './county';
const {abs,sqrt,atan2,hypot,sin,cos,ceil,PI,max,min,round,floor}=Math;
const delta=(a,b)=>atan2(sin(b-a),cos(b-a));
const dist=(p,q)=>hypot(q.x-p.x,q.z-p.z);
const unit=1.183;
const stages=new Map();
function lane(way,s){
    const r=roads[abs(way)],sign=way<0?-1:1;
    const p=onRoad(r,way<0?r.length-s:s);
    p.a+=sign<0?PI:0;p.slope*=sign;p.y+=.05;p.w=.5*r.width;
    return p
}
function coil(dir,s,d){
    const p=skySample(dir>0?4.8+s:skyMiles-4.8-s,d*dir);
    p.a+=dir<0?PI:0;p.roll*=dir;p.slope*=dir;p.curve*=dir;
    p.s=s;p.w=northWidth;p.lateral=d;p.fx*=dir;p.fz*=dir;p.street='双虹高架';
    return p
}
const initial=17.827;
export function launchPad(e){
    let p=e.spiral?coil(e.spiral,0,0):lane(e.legs[0],e.offset??initial);
    return [p.x,p.y,p.z,p.a]
}
function streetLines(e){
    const arr=[],steps=e.legs;
    const add=p=>{
       let v=arr.at(-1);
       let d=v?dist(v,p):0;
       if(v&&d<.021)return;
       p.s=v?v.s+d:0;
       arr.push(p)
    };
    for(let i=0;i<steps.length;i++){
       let id=steps[i],r=roads[abs(id)];
       const a=i?15.241:e.offset??initial,b=r.length-(i===steps.length-1?e.trim??15.73:15.241);
       if(i){
           let last=steps[i-1],point=lane(last,roads[abs(last)].length);
           let p=arr.at(-1),q=lane(id,a);
           if(dist(point,lane(id,0))>.09)throw Error('Route disconnected '+last+' '+id);
           const stepsAtCorner=28;
           for(let j=1;j<stepsAtCorner;j++){
              let t=j/stepsAtCorner,u=1-t;
              let x=p.x*u*u+point.x*2*t*u+q.x*t*t,z=p.z*u*u+point.z*2*t*u+q.z*t*t;
              let h=contour(x,z);
              add({x,z,y:h,w:mix(p.w,q.w,t),corner:true,street:r.name})
           }
       }
       const total=ceil((b-a)/1.641);
       for(let j=0;j<=total;j++){
           let p=lane(id,mix(a,b,j/total));
           p.street=r.name;add(p)
       }
    }
    return arr
}
function streetPath(e){
    let raw=streetLines(e),length=raw.at(-1).s,n=ceil(length/unit),size=length/n,chain=[];
    let j=0;
    for(let i=0;i<=n;i++){
       let s=i*size;
       while(j<raw.length-2&&raw[j+1].s<s)j++;
       const a=raw[j],b=raw[j+1],u=(s-a.s)/(b.s-a.s);
       chain.push({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),z:mix(a.z,b.z,u),street:a.street,
          w:mix(a.w,b.w,u),corner:!!a.corner,s});
    }
    for(let [i,p] of chain.entries()){
       const a=chain[max(0,i-1)],b=chain[min(n,i+1)];
       p.a=atan2(b.x-a.x,a.z-b.z);p.slope=(b.y-a.y)/(b.s-a.s);
       p.fx=sin(p.a);p.fz=-cos(p.a)
    }
    for(let [i,p] of chain.entries()){
       const a=chain[max(0,i-2)],b=chain[min(n,i+2)];
       p.curve=delta(a.a,b.a)/(b.s-a.s);
       if(i!==n){
           const q=chain[i+1];p.dx=q.x-p.x;p.dz=q.z-p.z;
           p.inv=1/(p.dx*p.dx+p.dz*p.dz);
           p.da=delta(p.a,q.a)
       }
    }
    const locate=(s,lateral=0,ground=false)=>{
       s=fit(s,0,length);
       const k=min(n-1,floor(s/size)),p=chain[k],q=chain[k+1],t=fit((s-p.s)/size,0,1);
       const a=p.a+p.da*t,fx=sin(a),fz=-cos(a),x=p.x+p.dx*t-fz*lateral,z=p.z+p.dz*t+fx*lateral;
       let y=mix(p.y,q.y,t);
       if(ground){
          let h=contour(x,z);if(h>-.1)y=h
       }
       return {x,z,y,a,s,roll:0,slope:mix(p.slope,q.slope,t),w:mix(p.w,q.w,t),
          curve:mix(p.curve,q.curve,t),fx,fz,lateral,street:p.street}
    };
    const project=(o,ref)=>{
       const i=round(fit(ref,0,length)/size),p0=max(0,i-11),pn=min(n-1,i+11);
       let best=1e6,chosen=null,u=0;
       for(let k=p0;k<=pn;k++){
          const p=chain[k],dx=o.x-p.x,dz=o.z-p.z;
          let t=fit((dx*p.dx+dz*p.dz)*p.inv,0,1);
          let a=dx-p.dx*t,b=dz-p.dz*t,v=a*a+b*b;
          if(v>=best)continue;
          best=v;chosen=p;u=t
       }
       if(!chosen)return null;
       const p=chosen;
       let v=locate(p.s+u*size);
       v.lateral=-(o.x-v.x)*v.fz+(o.z-v.z)*v.fx;
       v.miss=sqrt(best);
       return v
    };
    return {chain,n,length,size,project,locate}
}
function coilPath(dir){
    const length=skyMiles-10.765,n=ceil(length/unit),size=length/n;
    const locate=(s,d=0)=>coil(dir,s,d);
    const chain=Array.from({length:n+1},(_,i)=>locate(size*i));
    function project(o,ref){
       const q=o.deck;
       if(!q?.loop)return null;
       let p=locate((dir>0?q.s:skyMiles-q.s)-4.8,q.lateral*dir);
       p.miss=abs(p.lateral);
       return p
    }
    return {chain,n,length,size,project,locate}
}
function speedMap(path,e){
   const {chain,n,size,length}=path;
   let limit=chain.map((p,i)=>{
      const k=abs(p.curve);
      let pace=e.spiral?min(49,max(24,sqrt(28.364/(.004+k)))):min(51,max(5.4,min(1.169/(k+.0016),sqrt(24.816/(k+.0042)))));
      if(p.corner)pace*=.952;
      return pace
   });
   // Anticipate a tunnel or a sharp corner from either end. Forward and reverse
   // passes give each metre a speed that the car can actually reach in time.
   for(let i=n-1;i>=0;i--)limit[i]=min(limit[i],sqrt(limit[i+1]*limit[i+1]+2*size*18.87));
   for(let i=1;i<=n;i++)limit[i]=min(limit[i],sqrt(limit[i-1]*limit[i-1]+2*size*11.71));
   const at=(s,prop='curve')=>chain[min(n,max(0,round(s/size)))][prop];
   let t=0;
   for(let i=0;i<=n;i++){
       let p=chain[i];p.limit=limit[i];p.secs=t;
       t+=size/limit[i]
   }
   let segments=ceil(length/615);
   let cuts=Array.from({length:fit(segments,3,8)},(_,i)=>length*(i+1)/fit(segments,3,8));
   let graph=[],alerts=[],active=null,maxK=0;
   for(let i=0;i<=n;i++){
       const p=chain[i];
       if(i%4===0||i===n)graph.push(p);
       let k=p.curve;
       if(abs(k)>.018){
          if(!active||p.s-active.end>22||k*active.k<0){
             active={start:p.s,end:p.s,k,s:p.s,entry:p.limit,v:p.limit,theta:0};
             alerts.push(active);
          }
          active.end=p.s;active.theta+=k*size;
          active.v=min(active.v,p.limit);
          if(abs(k)>abs(active.k)){active.k=k;active.s=p.s}
       }
       maxK=max(maxK,abs(k))
   }
   Object.assign(path,{at,graph,alerts:alerts.filter(v=>abs(v.theta)>.27),peak:maxK,expected:t,cuts,
     strips:e.spiral?aerialBoost.map(v=>(e.spiral>0?v:skyMiles-v)-4.8).sort((a,b)=>a-b):[]});
   return path
}
export function rallyMap(e){
    if(!stages.has(e.id))stages.set(e.id,speedMap(e.spiral?coilPath(e.spiral):streetPath(e),e));
    return stages.get(e.id)
}
