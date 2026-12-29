import {ease,heading,angleBetween,flatDist} from './petalpath';
import {crest} from './eaves';
import {pressTime,flyingTime} from './pointlaunch';
const {sin,cos,hypot,min,max,PI}=Math;
const lerp=(a,b,t)=>a+(b-a)*t;
function sling(a,b,settle){
   const span=settle+min(1.61,max(.27,hypot(b.x-a.x,b.z-a.z,b.y-a.y-1.62)/92+.135));
   const peak=min(8.77,max(2.3,2.1+flatDist(a,b)*.05)),h=b.y-a.y;
   function at(t){
      const q=max(0,min(1,t/span)),u=lerp(q,ease(q),.38);
      return {x:lerp(a.x,b.x,u),z:lerp(a.z,b.z,u),y:a.y+h*(h>1.7?1-(1-u)**1.56:u)+sin(PI*u)*peak}
   }
   return {span,at}
}
// A ledge can be diagonal to the racing line. Sample the roof itself, keeping
// both feet clear of its rim and allowing a second runner on a pitched roof.
export function footing(q,a,side,world){
   const b=world&&!q.moored&&world.fly.sockets[q.id]?.block;
   const dx=side*cos(a),dz=side*sin(a);
   if(!b)return {...q,x:q.x+dx*2.14,z:q.z+dz*2.14};
   const walls=world.world.near(q.x,q.z);
   let best=null,value=-Infinity;
   for(let radius of [1.832,1.463,1.124,2.164]){
      for(let i=0;i<32;i++){
         const theta=i*PI/16;
         const x=q.x+radius*cos(theta),z=q.z+radius*sin(theta);
         if(Math.abs(x-b.x)>b.w*.5-.404||Math.abs(z-b.z)>b.d*.5-.404)continue;
         let y=crest(b,x,z)+.05,ok=true;
         for(let o of walls){
            if(o===b||o.pole||o.anchorOnly||o.h+.01<y||o.bottom>y+1.897||
               Math.abs(x-o.x)>o.w*.5+.375||Math.abs(z-o.z)>o.d*.5+.375)continue;
            if(o.h>q.y+.575||Math.abs(x-o.x)>o.w*.5-.15||Math.abs(z-o.z)>o.d*.5-.15){ok=false;break}
            y=max(y,crest(o,x,z)+.046)
         }
         if(!ok)continue;
         const k=dx*cos(theta)+dz*sin(theta);
         const score=k+.862*Math.abs(k)-Math.abs(radius-1.833)*.978-Math.abs(y-q.y)*3.69;
         if(score>value){best={...q,x,y,z};value=score}
      }
   }
   return best||q
}
// A parallel run on the neighbouring edge of the same roof. The runner
// keeps their split times even when out of frame. This also lets the
// broadcast camera jump to any instant without simulating earlier frames.
export function pacePlan(v,path,world){
   // Room for the letter detour and for input landing between two physics
   // steps. The opponent flies the same course at the same pace every time.
   const settle=v.index===18?.071:v.chapter===3?.026:v.index===13?.021:0;
   const list=[],side=(v.index%2?1:-1);
   let from=path[0],start=[.16,.013,-.019,-.08][v.chapter],run=heading(from,path[1]);
   const line=path.map((q,i)=>{
      const a=heading(path[Math.max(0,i-1)],path[Math.min(path.length-1,i+1)]);
      return footing(q,a,side,world)
   });
   from=line[0];
   for(let k=1;k<line.length;k++){
      const to=line[k],end=k===line.length-1,turn=end?run:heading(to,line[k+1]);
      const mode=v.pattern[k-1];
      const low=mode==='l',flip=mode==='b';
      const pulse=.5+.5*sin(v.index*7.37+k*4.187);
      const perfect=pulse<[.51,.619,.739,.89][v.chapter],speed=(perfect?55.26:46.21)+(low?5.413:0);
      const lift=(perfect?23.91:18.116)-(low?5.53:0);
      const travel=end?0:flip?.759:perfect?.52+.137*pulse:.766;
      const jump=t=>({x:to.x+sin(turn)*(speed*t),y:to.y+.041+t*(lift*(flip?.82:1)-11.93*t),z:to.z-cos(turn)*speed*t});
      const zip=sling(from,to,settle);
      const arrive=start+zip.span,delay=perfect?0:[.102,.071,.039,.01][v.chapter];
      const depart=arrive+pressTime+delay;
      const finish=end?arrive:depart+travel;
      const role={k,start,arrive,delay,depart,finish,run,turn,zip,jump,from,to,end,low,flip,perfect,speed};
      list.push(role);
      run=turn;from=jump(travel);start=finish
   }
   function pose(t){
      const r=list.find(m=>m.finish>=t)||list.at(-1);
      const {k,start,arrive,depart,finish,run,turn,zip,jump,to,end,low,flip,perfect}=r;
      const a=t-start;
      const side=k%2?-1:1;
      const wait=t<start,settled=t>arrive&&end;
      const air=t>depart&&!end,latch=t<arrive&&!wait;
      const state=latch?0:air?2:1;
      const remaining=max(0,arrive-t),span=zip.span;
      const age=max(0,t-depart);
      const where=air?jump(age):zip.at(a);
      const before=air?jump(max(0,age-.011)):zip.at(a-.011);
      const vx=(where.x-before.x)/.011,vy=(where.y-before.y)/.011,vz=(where.z-before.z)/.011;
      const loaded=remaining<.137&&!end;
      const runTime=air?age:max(0,t-arrive-r.delay);
      const frame={
         ...where,a:run+angleBetween(run,turn)*ease((a/span-.4)*1.706),vx,vy,vz,speed:hypot(vx,vz),
         air:latch||air,zip:latch,hooked:latch,handTarget:null,gliding:false,bank:0,burst:0,dive:false,
         progress:settled?list.length:wait?0:k-1+max(0,min(1,a/(finish-start))),
         landing:0,foldL:1,foldR:1,trick:null,pounce:null,finished:settled
      };
      if(!wait&&!settled&&!end&&age<flyingTime)frame.pounce={...to,run,out:turn,brisk:low,turn:0,
         state,side,remaining,span,t:runTime,loaded,perfect,ready:remaining<.4,gold:.192};
      if(latch)frame.handTarget={...to,zip:true,len:hypot(to.x-where.x,to.y-where.y,to.z-where.z),
                                      side,span,duration:a};
      if(air&&flip&&age>=.07&&age<.64){frame.trick={dir:-1,duration:.57,t:age-.07,axis:0};frame.pounce=null}
      return frame
   }
   return {list,pose,finish:list.at(-1).arrive,side,line}
}
