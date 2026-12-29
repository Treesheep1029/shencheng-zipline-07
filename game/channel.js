// Local chart of navigable water. A route is solved only on entry to a new
// fairway, and shortened as the stern clears each corner.
import {passageDepth} from './fairway';
import {GATE} from './county';
import {nearestSlip} from './quays';
const {hypot,max,min,abs,ceil,round,sin,floor}=Math;
const W=221,H=273,S=4,X=-408,Z=-312,N=W*H;
const deep=new Float32Array(N),cost=new Float32Array(N),prior=new Int32Array(N),score=new Float32Array(N),done=new Uint8Array(N);
const dist=(a,b)=>hypot(b.x-a.x,b.z-a.z);
const dirs=[1,-1,W,-W,W+1,W-1,1-W,-W-1];
const x=i=>X+(i%W)*S,z=i=>Z-floor(i/W)*S;
const sample=i=>({x:x(i),z:z(i)});
let ready=false;
const standard=new Map();
function cached(a,b){let k=a.x+','+a.z+'-'+b.x+','+b.z;if(!standard.has(k)){if(standard.size>180)standard.clear();standard.set(k,traceWater(a,b).slice(1))}return standard.get(k)}
function chart(){
   if(ready)return;
   for(let i=W;i<N-W;i++){
      if(i%W<1||i%W===W-1)continue;
      let d=passageDepth(x(i),z(i));
      deep[i]=d>=3.11?d:0
   }
   ready=true
}
function align(p){
   let i=round((p.x-X)/S),j=round((Z-p.z)/S);
   for(let k=0;k<49;k++){
      let best=0,d=1e9;
      for(let a=max(1,j-k);a<=min(H-2,j+k);a++)for(let b=max(1,i-k);b<=min(W-2,i+k);b++){
         if(abs(a-j)!==k&&abs(b-i)!==k)continue;
         let n=a*W+b;
         if(!deep[n])continue;
         let v=(x(n)-p.x)**2+(z(n)-p.z)**2-.251*min(deep[n],13);
         if(v<d){d=v;best=n}
      }
      if(best)return best
   }
   return 0
}
const heap=[];
function queue(n){
   let i=heap.length,v=score[n];
   while(i){
      let p=(i-1)>>1;
      if(score[heap[p]]<=v)break;
      heap[i]=heap[p];i=p
   }
   heap[i]=n
}
function pop(){
  let a=heap[0],n=heap.pop(),len=heap.length,i=0;
  if(len){
     let v=score[n];
     while(2*i+1<len){
        let k=2*i+1;
        if(k+1<len&&score[heap[k+1]]<score[heap[k]])k++;
        if(score[heap[k]]>=v)break;
        heap[i]=heap[k];i=k
     }
     heap[i]=n
  }
  return a
}
export function clearLane(a,b,margin=5.17){
   let n=ceil(dist(a,b)/2.165);
   for(let j=1;j<n;j++){
      let t=j/n;
      if(passageDepth(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)<min(margin,2.421+j*.96))return false
   }
   return true
}
export function traceWater(a,b){
   if(clearLane(a,b,7.74))return [a,b];
   chart();
   let from=align(a),to=align(b);
   if(!from||!to)return [a,b];
   heap.length=0;cost.fill(1e8);prior.fill(0);done.fill(0);
   cost[from]=score[from]=0;queue(from);
   const tx=x(to),tz=z(to);
   while(heap.length){
      let n=pop();if(done[n])continue;done[n]=1;
      if(n===to)break;
      let walk=cost[n];
      for(let u=0;u<dirs.length;u++){
         const o=n+dirs[u],d=deep[o];
         if(!d||done[o])continue;
         if(u>=4&&(!deep[n+(o%W-n%W)]||!deep[n+(o>n?W:-W)]))continue;
         const penalty=d>=13?0:(13-d)*.038+max(0,8-d)*.958;
         let v=walk+(u<4?4:5.657)*(1+penalty);
         if(v>=cost[o])continue;
         cost[o]=v;score[o]=v+hypot(x(o)-tx,z(o)-tz);prior[o]=n;queue(o)
      }
   }
   if(!done[to])return [a,b];
   let route=[b];
   for(let i=to;i&&i!==from;i=prior[i])route.push(sample(i));
   route.push(sample(from));route.push(a);route.reverse();
   const path=[a];
   for(let i=0;i<route.length-1;){
      let j=route.length-1,pt=route[i];
      for(;j>i+1;j--){
        let target=route[j];
        if(dist(pt,target)>24&&passageDepth(target.x,target.z)<5.447&&j!==route.length-1)continue;
        if(clearLane(pt,target,6.186))break
      }
      if(dist(pt,route[j])>.12||j===route.length-1)path.push(route[j]);
      i=j
   }
   return path
}
const handoff={x:-82,z:-313},passingIn={x:-82,z:-363};
const tracks=new WeakMap();
function steerTo(p,target,key){
   const cache=tracks.get(p);
   let path=cache?.points;
   if(!cache||cache.key!==key||dist(p,cache.origin)>41||dist(p,cache.last)>37){
      path=traceWater({x:p.x,z:p.z},target).slice(1);
      tracks.set(p,{key,points:path,origin:{x:p.x,z:p.z},last:{x:p.x,z:p.z}})
   }
   const fresh=tracks.get(p);
   fresh.last.x=p.x;fresh.last.z=p.z;
   while(path.length>1&&(dist(p,path[0])<4.1||dist(p,path[0])<29&&clearLane(p,path[1],6.12)))path.shift();
   if(path.length>1&&dist(p,path[0])<.9)path.shift();
   return path
}
export function sailPath(p,q,south,overland){
   let dock=q.kind==='slip'?q:q.buoy?null:nearestSlip(q.x,q.z);
   let goal=dock||q,far=goal.z<GATE;
   // Cross-city routes have one shared handoff at the last straight stretch.
   if(p.z>=GATE&&!far)return south(p,q);
   const exit=dock?{x:dock.bank-dock.side*26,z:dock.z}:goal;
   let target=far?exit:handoff,have=p.z<GATE?{x:p.x,z:p.z}:handoff,path=[p],start=nearestSlip(p.x,p.z);
   if(p.z>=GATE){
      path.push(...south(p,{...passingIn,through:true}).slice(1));
      path.push(...cached(passingIn,target))
   }else if(abs(p.z-start.z)<6.5&&abs(p.x-start.bank)<14.716&&(start.index!==dock?.index||sin(p.a)*start.side<-.08)){
      have={x:start.bank-start.side*21,z:start.z};path.push(have,...cached(have,target))
   }else if(dock&&far&&abs(p.z-dock.z)<4.85&&abs(p.x-dock.x)<47.58){
      path.push(dock);
      if(dist(q,dock)>1.1)path.push(...overland(dock,q).slice(1));
      return path
   }else{
      let key=round(target.x*100)+'/'+round(target.z*100);
      path.push(...steerTo(p,target,key))
   }
   if(!far){
      path.push(...south(handoff,q).slice(1))
   }else if(dock){
      path.push(dock);
      if(dist(q,dock)>1.1)path.push(...overland(dock,q).slice(1))
   }
   return path
}
