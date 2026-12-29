// Express timetable. Distances follow the collector poles and slow down
// smoothly through all four bends. One uninterrupted lap takes 180 seconds.
import {route17,routeStops,lane17,gap17,wrap17} from './dingline';
const {min,max,abs,ceil,floor,sin,cos}=Math;
const N=ceil(route17.length/.53),step=route17.length/N;
export const period17=180;
const curve=new Float64Array(N+1);
function nominal(s){
   const left=route17.sides;
   const m=min(...left.map(q=>abs(wrap17(s-(q.s+q.d+route17.arc*.5)+route17.length*.5)-route17.length*.5)));
   const smooth=max(0,min(1,(m-route17.arc*.59)/39));
   return 8.03+7.97*smooth*smooth*(3-2*smooth)
}
const start=routeStops[0].s;
for(let i=1;i<=N;i++)curve[i]=curve[i-1]+step/nominal((start+(i-.5)*step));
const factor=period17/curve[N];
for(let i=1;i<N;i++)curve[i]*=factor;
curve[N]=period17;
export function timeAlong(s){
    const f=gap17(start,s)/step,k=min(N-1,floor(f));
    return curve[k]+(curve[k+1]-curve[k])*(f-k)
}
export const journeys=routeStops.map((q,i)=>{
   const next=routeStops[(i+1)%17],at=timeAlong(q.s),end=i===16?period17:timeAlong(next.s);
   return {i,q,next,s:q.s,at,end,span:end-at,dist:q.line.dist}
});
export function express17(t,into={}){
    const cycle=floor(t/period17);let now=t-cycle*period17;
    let a=0,b=N;
    while(a+1<b){
       const m=(a+b)>>1;
       if(curve[m]>now)b=m;else a=m
    }
    const u=(now-curve[a])/(curve[b]-curve[a]);
    const s=start+(cycle*N+a+u)*step;
    lane17(s,into);
    let i=0;
    while(i<16&&now>=journeys[i].end)i++;
    const j=journeys[i],v=step/(curve[b]-curve[a]);
    into.track=s;
    into.time=now;into.prev=j.q;into.next=j.next;
    into.dock=null;into.left=gap17(s,j.next.s);
    into.depart=0;into.arrival=16;into.at=12;
    into.progress=(now-j.at)/j.span;
    into.speed=v;into.acc=0;
    into.vx=v*sin(into.a);into.vz=-v*cos(into.a);
    into.doors=0;
    return into
}
