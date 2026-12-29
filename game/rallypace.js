import {fit,mix} from './county';
const {min,max,ceil,sin,abs,sqrt,floor,round}=Math;
function order(j,index){
   if(j.rivals===3)return [0,2,1][(j.order+index)%3];
   let place=(j.order*3+[2,3,0,1][index])%4;
   return j.tier>2?place:[0,3,1,2][place]
}
export const clockFor=(j,index,pace=1)=>j.pace*[1,1.038,1.094,1.163][order(j,index)]*pace;
// Each driver has a distinct power curve, hand-tuned finishing pace and
// preferred line. A second pass constrains drivers sharing the same side
// against the car ahead, including where a tight hairpin shortens the inside.
export function paceGrid(map,j,drivers,baseSpeed,pace=1){
   const {chain,n,size}=map;
   const poles=[];
   for(let r of drivers){
      const slot=order(j,r.rank);
      const target=clockFor(j,r.rank,pace);
      const times=new Float32Array(n+1);
      const top=baseSpeed+3.14+(r.rank===2?3.1:r.rank===0?1:.3);
      const origin=round((slot<2?15.58:6.33)/size);
      let t=0,v=0;
      for(let i=origin;i<n;i++){
         let p=chain[i],s=p.s;
         let curvature=fit(21*abs(p.curve),0,1);
         let speed=min(p.limit*(.963+.08*curvature*(r.rank===0?1.6:r.rank===2?.18:1)),top);
         speed*=1+.052*sin(s*.011+2.3*r.rank)+.039*sin(s*.024+5*j.order+r.rank*1.27);
         speed*=1+(r.rank===3?.3:-.2)*fit(p.slope,-.195,.21);
         if(j.spiral&&map.strips.some(u=>u<s&&s<u+38))speed+=4.2;
         let u=min(speed,sqrt(v*v+size*(29.77-r.rank*.631)));
         t+=2*size/max(.8,v+u);v=u;times[i+1]=t
      }
      for(let i=origin;i<=n;i++)times[i]*=target/t;
      r.start=origin*size;
      r.base=(slot%2?1:-1)*(j.order%2?1:-1);
      r.finish=target;r.slot=slot;
      poles[slot]={times,origin,driver:r};
      let cursor=origin;
      r.position=elapsed=>{
         if(elapsed<=0)return r.start;
         while(cursor<n-1&&times[cursor+1]<=elapsed)cursor++;
         while(cursor>origin&&times[cursor]>elapsed)cursor--;
         let a=times[cursor],b=times[cursor+1];
         return min(map.length,(cursor+fit((elapsed-a)/(b-a),0,1))*size)
      }
   }
   for(let slot=2;slot<poles.length;slot++){
      let {times,origin,driver}=poles[slot],lead=poles[slot-2].times;
      for(let i=origin+1;i<n;i++){
         let k=abs(chain[i].curve);
         let gap=ceil((7.13+min(3.971,k*43))/size);
         times[i]=max(times[i],lead[min(i+gap,n)])
      }
      // Only apply the spacing constraint to unavoidable close passes.
      // Smooth the pressure of the queue back into the approach.
      for(let pass=0;pass<4;pass++)for(let i=n-2;i>origin+1;i--){
         let dt=(times[i+1]-times[i-1])*.5;
         let v=max(3,size/max(.0001,dt));
         let prev=times[i]-size/sqrt(v*v+2*size*19);
         times[i-1]=max(times[i-1],min(prev,times[i]-.0092));
         times[i]=min(times[i+1]-.0138,max(times[i],.5*(times[i-1]+times[i+1])-dt*.017))
      }
      driver.finish=times[n]
   }
}
// A stable lane when the bunch is close, with a gentle move to the edge
// for an overtake or a cut towards the apex in open road.
export function riderLane(o,m,v,progress,lane){
    const limit=fit(v.w-1.218,1.873,3.647);
    let d=abs(m-progress),a=fit(1-(d-5.613)/16,0,1);
    let turn=fit(v.curve*13,-.64,.64);
    let desired=1.95+.31*sin(.027*m+o.rank*2.64)+turn*o.base*.667;
    let target=fit(max(1.575,desired),1.52,limit);
    let pass=fit(2.374+o.base*lane,2.02,limit);
    return o.base*mix(target,pass,a*a*(3-2*a))
}
