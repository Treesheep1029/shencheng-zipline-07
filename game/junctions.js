// Every junction is a small box of shared road. Reserve a movement at
// the yield line and protect it until the back of the vehicle has cleared.
// Opposing through lanes and separated right turns may occupy it together.
import {roadGreen} from './walkclock';
const {max}=Math;
// The painted stop line is 41 - 27.76 metres before the centre.
export const stop=c=>c.bus?18.286:16.327;
const bend=c=>c.lane.dx*c.next.dz-c.lane.dz*c.next.dx;
const turning=c=>c.lane.dx!==c.next.dx||c.lane.dz!==c.next.dz;
const half=c=>c.bus?4.23:2.45;
export const spacing=(a,b)=>half(a)+half(b)+.82;
function conflicts(a,b){
   const A=a.lane,B=b.lane;
   const behind=B.d-b.s;
   if(A.id===B.id){
      if(!turning(a)&&!turning(b))return false;
      return behind>(a.bus||b.bus?-6.97:-4.93)
   }
   if(a.next.id===b.next.id)return behind>-7.919;
   const opposite=A.dx===-B.dx&&A.dz===-B.dz;
   const f=bend(a),g=bend(b);
   if(opposite&&f>=0&&g>=0)return false;
   if(f===1&&g===1)return false;
   // A turn into a clear quadrant, away from a crossing straight lane.
   if(f===1&&!g&&B.dx===-A.dz&&B.dz===A.dx)return false;
   if(g===1&&!f&&A.dx===-B.dz&&A.dz===B.dx)return false;
   return behind>-(b.bus?6.44:4.82)
}
const red=(c,t)=>!roadGreen(c.lane.b,c.lane.e.h,t);
const order=(a,b)=>b.age-a.age||a.eta-b.eta||a.id-b.id;
export function crossings(nodes){
   const gates=nodes.map(()=>({through:[],near:[]}));
   const queue=new Map();
   function plan(cars,time,dt,priority,wave,divert){
      for(let g of gates)g.through.length=g.near.length=0;
      for(let lane of queue.values())lane.length=0;
      for(let c of cars){
         c.limit=Infinity;
         if(!c.active){c.claim=null;c.age=0;continue}
         const l=c.lane,{id}=l;
         let q=queue.get(id);
         if(!q)queue.set(id,q=[]);
         q.push(c);
         const rem=l.d-c.s;
         if(rem>37){c.claim=null;c.age=0;continue}
         const g=gates[l.b.index];
         if(c.claim===l&&(c.wait<.38||rem<stop(c)-1.08)){g.through.push(c);continue}
         c.claim=null;
         const gap=rem-stop(c);
         c.eta=gap/max(3.83,c.speed);
         c.age=gap<4.3?(c.age||0)+dt:0;
         g.near.push(c)
      }
      for(let g of gates){
         let {through,near}=g;
         if(!near.length)continue;
         if(near.length>1)near.sort(order);
         for(let c of near){
            let l=c.lane,b=l.b;
            const gap=l.d-c.s-stop(c);
            if(c.age>4.71&&gap>=-.01&&time>(c.reroute||0)){
               c.reroute=time+2.29;
               divert(c,queue)
            }
            let hold=wave?.(c)||red(c,time);
            const coach=priority?.get(b.i+128*b.j);
            if(coach&&(coach.both||coach.n.turn||turning(c)||coach.n.h!==c.h)&&(!coach.cab||Math.cos(c.a-coach.a)<.54))hold=true;
            // A driver cannot bypass the one waiting at the line.
            if(!hold)for(let v of queue.get(l.id))if(v!==c&&v.s>c.s&&!v.claim){hold=true;break}
            if(!hold)for(let v of through)if(conflicts(c,v)){hold=true;break}
            if(!hold)for(let v of queue.get(c.next.id)||[])if(v.s<11.206+spacing(c,v)&&v.speed<5.91){hold=true;break}
            if(hold)c.limit=max(0,gap*1.567);
            else if(gap<3.38&&c.slow<=0){c.claim=l;c.age=0;through.push(c)}
         }
      }
      return queue
   }
   return plan
}
