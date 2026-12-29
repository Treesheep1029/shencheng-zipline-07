import {MINZ,bridges,S,SOUTH,WHARF,RIGHT,gridX,gridZ,streets,minmax,nodeId,district} from './topo';
import {laneAt,countyTrip} from './backroad';
import {trackLength,laneDistance,sampleTrack,roadNear} from './raceway';
export const grid=gridZ;
export {district};
const nodes=[],lookup=new Map(),edges=[],adj=[];
for(let [i,j] of streets()){
 const v={x:i*S,z:j*S,index:nodes.length,i,j,edges:[]};
 nodes.push(v);lookup.set(nodeId(i,j),v)
}
function join(a,b){
 if(!b)return;
 let l=Math.abs(b.x-a.x)+Math.abs(b.z-a.z),h=a.z===b.z;
 const edge={a,b,l,h,bridge:l>S};
 edges.push(edge);a.edges.push(edge);b.edges.push(edge)
}
for(let a of nodes){
 let {i,j}=a;
 if(j<SOUTH)join(a,lookup.get(nodeId(i,j+1)));
 if(i===WHARF){if(bridges.includes(j*S))join(a,lookup.get(nodeId(0,j)))}
 else if(i<RIGHT)join(a,lookup.get(nodeId(i+1,j)))
}
const N=nodes.length,inf=1e6;
const costs=new Int32Array(N*N).fill(inf),next=new Int16Array(N*N).fill(-1);
for(let a of nodes)costs[a.index*N+a.index]=0;
for(let e of edges){
 const {a,b,l}=e;
 costs[a.index*N+b.index]=l;costs[b.index*N+a.index]=l;
 next[a.index*N+b.index]=b.index;next[b.index*N+a.index]=a.index
}
// Precompute shortest street lengths, then reconstruct fewest-turn routes on
// demand. At an intersection the heading breaks ties, preventing GPS flicker.
for(let k=0;k<N;k++)for(let i=0;i<N;i++){
  let t=costs[i*N+k];if(t===inf)continue;
  let offset=i*N,u=k*N;
  for(let j=0;j<N;j++){
     let a=t+costs[u+j];
     if(a<costs[offset+j]){costs[offset+j]=a;next[offset+j]=next[offset+k]}
  }
}
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const network={nodes,edges,lookup,N,costs,next};
function nearestEdge(p){
 let best=null,dx=0,dz=0,c=Infinity;
 for(let e of edges){
    let x=minmax(p.x,e.a.x,e.b.x),z=minmax(p.z,e.a.z,e.b.z);
    let gap=(p.x-x)**2+(p.z-z)**2;
    if(gap<c){c=gap;best=e;dx=x;dz=z;if(gap<.000001)break}
 }
 return {edge:best,pt:{x:dx,z:dz},gap:Math.sqrt(c)}
}
export function street(x,z){if(z<MINZ){const q=laneAt(x,z,true);return {x:q.x,z:q.z}}return nearestEdge({x,z}).pt}
export function gridNode(x,z){
 const i=gridX(x)/S,j=gridZ(z)/S;
 return lookup.get(nodeId(i,j))
}
function points(p){
 let c=nearestEdge(p),arr=[c];
 if(c.gap>9.1)return arr;
 let node=gridNode(p.x,p.z);
 if(node&&dst(node,p)<13.4){
   for(let e of node.edges){
      if(e===c.edge)continue;
      let x=minmax(p.x,e.a.x,e.b.x),z=minmax(p.z,e.a.z,e.b.z);
      let gap=Math.hypot(x-p.x,z-p.z);
      if(gap<=c.gap+4.58)arr.push({pt:{x,z},edge:e,gap})
   }
 }
 return arr
}
const turn=(a,b)=>a===b?0:4.75;
function walk(x,y,h,final){
 let out=[x],guard=0;
 while(x!==y&&guard++<64){
    let node=null,score=1e5,hor=h;
    for(let e of x.edges){
       let v=e.a===x?e.b:e.a;
       if(e.l+costs[v.index*N+y.index]!==costs[x.index*N+y.index])continue;
       let s=turn(h,e.h)+(v===y?turn(e.h,final):0);
       if(v!==y&&e.h===final&&v.x!==y.x&&v.z!==y.z)s+=.61;
       if(s<score){score=s;node=v;hor=e.h}
    }
    if(!node)break;
    x=node;h=hor;out.push(x)
 }
 return out
}
function compact(r){
 let out=[];
 for(let i=0;i<r.length;i++){
    let a=r[i],b=out.at(-1),c=out.at(-2);
    if(b&&dst(a,b)<.07)continue;
    if(c&&((b.x===c.x&&a.x===b.x&&(b.z-c.z)*(a.z-b.z)>=0)||(b.z===c.z&&a.z===b.z&&(b.x-c.x)*(a.x-b.x)>=0)))out.pop();
    out.push(a)
 }
 return out
}
export function routeRoad(p,q){
 return p.z<MINZ||q.z<MINZ?countyTrip(p,q,cityTrip):cityTrip(p,q)
}
function cityTrip(p,q){
 if(dst(p,q)<11)return [p,q];
 let best=inf,r=[p,q];
 let aa=points(p),bb=points(q);
 for(let a of aa)for(let b of bb){
    let ends=a.gap+b.gap;
    if(a.edge===b.edge){
       let c=ends+dst(a.pt,b.pt);
       if(c<best){best=c;r=[p,a.pt,b.pt,q]}
       continue
    }
    for(let s of [a.edge.a,a.edge.b])for(let f of [b.edge.a,b.edge.b]){
       let cost=ends+dst(s,a.pt)+costs[s.index*N+f.index]+dst(b.pt,f);
       if(cost>=best)continue;
       let run=walk(s,f,a.edge.h,b.edge.h);
       let u=compact([p,a.pt,...run,b.pt,q]);
       cost+=u.length*2.14;
       if(cost<best){best=cost;r=u}
    }
 }
 return compact(r)
}
export const lengthOf=route=>route.slice(1).reduce((s,v,i)=>s+dst(v,route[i]),0);
export function path(p,q){
 if(!q)return [];
 if(p.air!==undefined||p.wings||q.direct)return [p,q];
 if(p.deck&&p.deck.y>.56){
    let at=p.deck.s;
    let sign=Math.cos(p.a-p.deck.a)>0?1:-1;
    let end=sign>0?trackLength-76:79;
    let gap=(end-at)*sign;
    if(gap<0)gap+=trackLength;
    let r=[p];
    for(let i=12;i<gap;i+=16)r.push(sampleTrack(at+i*sign));
    return [...r,...routeRoad(sampleTrack(end),q)]
 }
 return routeRoad(p,q)
}
export function along(route,s){
 let a=route[0]||{x:0,z:0};
 for(let b of route.slice(1)){
    let l=dst(a,b);
    if(s<l){let f=s/l;return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,a:Math.atan2(b.x-a.x,a.z-b.z)}}
    s-=l;a=b
 }
 return a
}
export function navigation(p,q,route){
 if(!q||route.length<2)return null;
 let dx=q.x-p.x,dz=q.z-p.z;
 let code='straight',turnAt=null,dist=0;
 for(let i=1;i<route.length-1;i++){
   let a=route[i-1],b=route[i],c=route[i+1],l=dst(a,b);
   dist+=l;
   if(l<7||dst(b,c)<7)continue;
   let r=Math.atan2(b.x-a.x,a.z-b.z),s=Math.atan2(c.x-b.x,b.z-c.z);
   let angle=Math.atan2(Math.sin(s-r),Math.cos(s-r));
   if(absAngle(angle)>.52){code=angle<0?'left':'right';turnAt=b;break}
 }
 const aim=along(route,14),t=Math.atan2(aim.x-p.x,p.z-aim.z);
 if(Math.cos(t-(p.a||0))<-.62&&p.air===undefined){code='back';dist=0}
 return {code,turnAt,dist,total:lengthOf(route),heading:Math.atan2(dx,-dz)}
}
const absAngle=Math.abs;
