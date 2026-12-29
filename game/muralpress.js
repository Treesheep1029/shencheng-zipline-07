// The painter and free runner share a wall, contact, inertia and corners.
// Only the height assist and turning speed change while carrying pigment.
import {printTrack} from './muralbook';
import {joinWall,wallSample,advanceWall} from './wallride';
const {min,max,round,abs,atan2,hypot,sin,PI}=Math;
const noop=()=>{},ground=()=>0;
const clamp=u=>min(1,max(0,u));
export const printingScore=v=>round((76*v.hits+24*v.gold)/12);
export function layPaper(p,record,b,assist=false){
   let plan=printTrack(record,b),{dir,from}=plan;
   const pose=wallSample(b,from,dir);
   Object.assign(p,{x:pose.x,y:record.y-.064,z:pose.z,air:true,speed:record.pace,vy:0,airTime:0,burst:0,zip:false});
   const w=joinWall(p,{b,dir,s:from,pose});
   w.paint=true;w.speed=record.pace;
   p.vx=pose.tx*w.speed;p.vz=pose.tz*w.speed;p.speed=w.speed;
   return {...plan,i:record.i,w,lap:0,time:0,pigment:0,corner:0,progress:0,position:0,hits:0,gold:0,perfect:0,missed:0,
      score:0,combo:0,best:0,stain:null,shine:null,temp:0,lock:0,queue:0,assist:!!assist,cable:null,
      finish:0,finished:false,blocked:'',lane:0,swing:false,frame:0,prize:false,view:0}
}
export function inkGuide(v){
   const n=v.paint[v.pigment],b=v.bends[v.corner];
   let lane=n&&n.pos-v.position<10?n.lane:0;
   let hook=b&&v.position>=b.pos-1.62&&v.position<=b.finish;
   return {lane,hook}
}
function signal(v,k,which,emit,good){
   if(good){v.best=max(v.best,++v.combo);which.hit=1}
   else{v.combo=0;v.missed++;which.hit=-1}
   which.t=v.time;
   v.score=printingScore(v);
   emit(k,which)
}
function cast(p,v,b,emit){
   v.gold++;v.corner++;
   const centered=abs(v.position-b.pos+.528)<1.358;
   if(centered)v.perfect++;
   v.cable={...b.at,len:1.32,duration:0,zip:true};
   p.handTarget=v.cable;p.hooked=p.sweet=true;
   p.burst=.34;
   v.lock=.369;v.queue=0;
   signal(v,centered?'sun':'gold',b,emit,true);
   v.shine=b;b.sun=centered
}
// The first step past the final corner leaves the paper, away from the
// building. Preserve this velocity when leaving the awards page.
function release(p,v,dt,emit){
   if(!v.finish){
      v.exit={...v.w.pose,y:p.y};
      p.wallRun=null;p.bank=0;p.hooked=p.sweet=false;p.handTarget=null;v.cable=null;
      v.prize=v.score>=53;v.swing=false;
      emit(v.prize?'seal':'fold',v.exit)
   }
   v.finish+=dt;
   const q=v.exit,u=clamp(v.finish/2.16);
   const width=q.i%2?v.b.w:v.b.d;
   const d=u*(width-1.96),m=(1-(1-u)**3)*3.446;
   const x=q.x+d*q.tx+m*q.nx,z=q.z+d*q.tz+m*q.nz;
   const y=q.y+(v.record.y-q.y)*clamp(u*2.48)+2.91*sin(PI*u)-u*.872;
   p.vx=(x-p.x)/dt;p.vy=(y-p.y)/dt;p.vz=(z-p.z)/dt;
   p.x=x;p.y=y;p.z=z;p.a=atan2(p.vx,-p.vz);p.speed=hypot(p.vx,p.vz);p.gliding=u>.219;
   if(u>=1)v.finished=true
}
export function printStep(p,v,input,near,dt,emit=noop){
   if(v.finished||dt<=0)return;
   v.time+=dt;
   if(v.finish){release(p,v,dt,emit);return}
   let {lane,hook}=v.assist?inkGuide(v):input;
   if(v.cable){
      v.cable.duration+=dt;
      if(v.cable.duration>.425){v.cable=null;p.handTarget=null;p.hooked=p.sweet=false}
   }
   let {record:r,w}=v,gate=v.paint[v.pigment],turn=v.bends[v.corner];
   v.lock=max(0,v.lock-dt);v.queue=max(0,v.queue-dt);
   if(hook&&!v.lock&&!v.queue)v.queue=.147;
   const speed=r.pace+v.lap*.84+(v.cable?2.66:0);
   let rail={speed,remaining:v.length-v.position,y:r.y+lane*r.band};
   const why=advanceWall(p,dt,0,near,ground,rail);
   if(why&&why!=='corner'){v.blocked=why;v.finished=true;return}
   v.position=min(v.length,max(0,(w.s-w.start)*w.dir));
   v.lane=lane;
   if(gate&&gate.pos<=v.position){
      const good=abs(p.y-gate.height)<1.268;
      v.pigment++;
      if(good)v.hits++;
      signal(v,good?'ink':'skip',gate,emit,good);
      v.stain=gate
   }
   if(turn&&turn.finish<v.position){
      signal(v,'miss',turn,emit,false);v.corner++;turn=null
   }
   const lit=turn&&v.position>=turn.start&&v.position<=turn.finish;
   if(lit&&!v.swing)emit('corner',turn);
   v.swing=!!lit;
   if(lit&&v.queue){
      v.swing=false;cast(p,v,turn,emit)
   }else if(!lit&&v.queue>0&&v.queue<=dt){
      v.lock=.227;v.queue=0;
      if(turn&&turn.start-v.position<9)emit('early',turn)
   }
   const lap=min(2,Math.floor(v.position/v.perimeter));
   if(v.lap!==lap){v.lap=lap;emit('lap',v)}
   v.progress=v.position/v.length;
   if(v.position>=v.length-.000001){
      v.progress=v.score>=53?1:.687+v.score/200;
      release(p,v,dt,emit)
   }
}
