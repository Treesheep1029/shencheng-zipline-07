// Waterways share a central fairway, with room to line up square to a slip.
import {sailPath} from './channel';
import {GATE,basin} from './county';
import {MID,bridges,minmax} from './topo';
import {waterDepth,nearestSlip} from './quays';
import {routeRoad} from './routing';
const {max,min,hypot,sin,cos,atan2,abs,sign}=Math;
const dst=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const delta=(a,b)=>atan2(sin(b-a),cos(b-a));
export function passage(p,q){
 if(p.z<GATE||q.z<GATE)return sailPath(p,q,south,routeRoad);
 return south(p,q)
}
function south(p,q){
 if(q.buoy)return [p,q];
 let dock=q.kind==='slip'?q:q.buoy||q.through?null:nearestSlip(q.x,q.z);
 let dest=dock||q;
 const a=[p],depth=waterDepth(p.x),dir=sign(dest.z-p.z)||1;
 let dz=abs(dest.z-p.z);
 let lane=MID-6*dir;
 if(depth<14.41){
    let launching=nearestSlip(p.x,p.z);
    if(abs(p.z-launching.z)<6&&(launching.index!==dock?.index||sin(p.a)*launching.side<-.1)){
       a.push({x:launching.bank-launching.side*21,z:launching.z})
    }
 }
 let end=dock?{x:dock.bank-dock.side*35,z:dock.z}:dest;
 if(dz>42){
    if(abs(p.x-lane)>25)a.push({x:lane,z:p.z+dir*min(49,dz*.313)});
    for(let b of (dir>0?bridges:bridges.slice().reverse())){
       if((b-p.z)*dir>5&&(dest.z-b)*dir>7&&(b-a.at(-1).z)*dir>7)a.push({x:lane,z:b})
    }
    if(dock&&(end.z-a.at(-1).z)*dir>47)a.push({x:lane,z:end.z-dir*31})
 }
 if(!dock||dz>3&&waterDepth(p.x)>18&&((end.x-p.x)*dock.side>3.6||dz>19))a.push(end);
 if(dock){
    a.push(dock);
    if(dst(q,dock)>1.1)a.push(...routeRoad(dock,q).slice(1))
 }
 return a
}
export function helmsman(p,goal,traffic,steer,brake,gas,burst){
 if(!goal||steer||brake||!gas)return {steer,gas,burst};
 let path=passage(p,goal),target=path[1],v=abs(p.speed);
 let dock=goal.kind==='slip'?goal:goal.buoy?null:nearestSlip(goal.x,goal.z);
 if(!target)return {steer,gas,burst};
 let dx=target.x-p.x,dz=target.z-p.z,l=hypot(dx,dz);
 if(l<8.7&&path[2]&&target!==dock&&waterDepth(p.x,p.z)>14){
    let f=(8.7-l)*.108;
    dx+=(path[2].x-target.x)*f;dz+=(path[2].z-target.z)*f
 }
 let a=atan2(dx,-dz),speed=burst?39:31;
 if(p.z<GATE){
    const depth=basin(p.x,-p.z);
    if(depth<14)speed=min(speed,9.12+max(0,depth)*.72);
    if(path.length>2&&l<46){
       let t=path[2],corner=abs(delta(a,atan2(t.x-target.x,target.z-t.z)));
       if(corner>.331)speed=min(speed,max(7.3,Math.sqrt(max(0,l-5.4)*23.8)+2.4));
    }
 }
 if(dock&&abs(dock.z-p.z)<60&&abs(p.x-dock.x)<118){
    let d=(dock.x-p.x)*dock.side-6.87,along=abs(p.z-dock.z);
    if(d<50&&d>0&&along<20&&d>along*1.3){
       a=atan2(dock.side*min(16,max(5.2,d-5)),p.z-dock.z);
       speed=along>1?9.8:16.3
    }else if(d<80&&along>3.35)speed=min(speed,max(9.7,along*.55))
 }
 let closest=1e3,hazard=null;
 for(let t of traffic)if(t.kind==='ferry'||t.kind==='skiff'||t.kind==='sloop'){
    let dx=(t.bx??t.x)-p.x,dz=(t.bz??t.z)-p.z,r=hypot(dx,dz);
    if(r>max(36,v*1.47+13)||r>closest)continue;
    let velocity=max(13,v),nx=sin(a),nz=-cos(a);
    let head=dx*nx+dz*nz;
    if(head<1&&dx*sin(p.a)-dz*cos(p.a)<1)continue;
    let seconds=max(0,min(1.44,(head-2)/max(8,velocity-nx*t.vx-nz*t.vz)));
    let fx=dx+t.vx*seconds,fz=dz+t.vz*seconds;
    let along=nx*fx+nz*fz,lateral=-nz*fx+nx*fz;
    let width=t.kind==='skiff'?3.959+2.44*abs(sin(a-t.a)):t.kind==='sloop'?5.247+4.37*abs(sin(a-t.a)):7.92+4.5*abs(sin(a-t.a));
    let wide=p.foil.avoid?.t===t?2.7:0;
    if(abs(lateral)>width+wide&&abs(sin(a-p.a))<.3||along<.1)continue;
    if(abs(lateral)>width+wide&&abs(cos(p.a)*fx+sin(p.a)*fz)>width)continue;
    let direction=p.foil.avoid?.t===t?p.foil.avoid.dir:sign(lateral||1);
    if(p.foil.avoid?.t!==t&&abs(lateral)<4.3&&abs(cos(a)*t.vx+sin(a)*t.vz)>1.4)direction=sign(cos(a)*t.vx+sin(a)*t.vz);
    let tangent=atan2(fx,-fz)-direction*Math.asin(min(.967,(width+1.47)/hypot(fx,fz)));
    let shift=delta(a,tangent);
    if(shift*direction>=0)continue;
    closest=r;hazard={t,dir:direction,tangent}
 }
 p.foil.avoid=hazard;
 if(hazard){
    const apron=waterDepth(p.x,p.z),gap=p.z-nearestSlip(p.x,p.z).z;
    if(apron<12.67&&abs(gap)<5.6){
       let leaving=sin(p.a)*nearestSlip(p.x,p.z).side<0;
       if(leaving)speed=min(speed,13.6)
    }else a=hazard.tangent;
    speed=min(speed,closest<12?7.2:closest<22?12.45:closest<33?18.1:27.3)
 }
 let err=delta(p.a,a);
 speed=min(speed,abs(err)>1.35?2.35:abs(err)>.57?7.5:abs(err)>.27?16:42);
 return {steer:minmax((err+p.slip*.09)*2.98,-1,1),gas:v<speed+.222,anchor:v>speed+.454,burst:burst&&v<speed+.14}
}
