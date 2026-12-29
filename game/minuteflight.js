// A 144 Hz pendulum in the tram's moving lane frame. Gameplay and the film
// player use the same input tape. Render rate and the soundtrack never decide
// which ticket the player catches.
import {above17} from './dingline';
import {MID} from './topo';
const {min,max,hypot,sin,cos,atan2,abs,round,PI}=Math;
const smooth=x=>x*x*(3-2*x);
const clamp=(x,a,b)=>max(a,min(b,x)),cap=x=>clamp(x,0,1),square=x=>x*x;
const floor=3.326,dt=1/144;
export const minuteDT=dt;
export const roofBand=s=>[.438,.386,.331,.301][s.v.m];
export const aimLane=dir=>-3.76+4.34*dir;
export const goldBand=s=>s.note?.band??roofBand(s);
export const maxLoan=4.8;
export const roofPrice=2.4,stampPrice=4,starPrice=1.45;
export const minuteScore=s=>round(100*s.points/s.max);
export function minuteState(v){
   const leg=v.legs[0];
   return {
      v,leg,k:0,note:leg.notes[0],i:0,t:0,frame:0,rest:0,done:false,
      u:1.81,y:floor,r:0,du:0,dy:0,dr:0,side:0,planned:0,held:0,
      air:false,hold:null,reel:null,landed:false,star:null,flipping:null,waitUp:false,call:false,
      loan:3.5,rate:1,lit:false,lastRelease:-10,lastGrab:-10,lastLand:-10,delayB:-10,
      stamps:0,perfect:0,streak:0,best:0,miss:0,saves:0,docks:0,goldDocks:0,stars:0,
      points:0,max:v.stamps*stampPrice+v.flips*starPrice+v.legs.length*roofPrice,
      marks:[],tape:[],mistakes:0,runStart:0,early:0,late:0,wrong:0
   }
}
// The paper bird swoops against the direction of travel, allowing the rider
// to overtake it at the bottom of an accelerating arc.
export function minutePoint(track,u,r,y){
   // Slip to the inside of the contact pair on ascent. Stay above the five
   // transverse members of the suspension bridge, then shed the extra lift.
   if(y<9.17){
      const move=smooth(cap((y-floor)/1.485))*smooth(cap((9.17-y)/1.871));
      r-=move*max(0,r+1.281)
   }
   const p=above17(track+u,r,y);
   if(p.z>474&&abs(p.x-MID)<63.7&&y>floor){
      const gap=(35.67-.00941*square(p.x-MID))-p.y;
      if(gap> -3.61)p.y+=(gap>3.61?gap:square(gap+3.61)/14.44)*smooth(cap((y-floor)/7.18))
   }
   return p
}
export function talon(n,t){
   const lead=clamp(n.beat-t,-.91,3.12);
   return {u:n.aim+5.49*lead,y:n.y+n.rope+1.38+8.719*smooth(cap(lead/1.644)),r:aimLane(n.dir)*.72-1.165}
}
export function minuteWindow(s){
   if(s.note)return s.note.beat-s.t;
   return s.leg.dock-s.t
}
function flag(s,type,emit,result=0,lag=0,why=''){
   const q={type,t:s.t,result,lag,why,n:s.note?.number??-1,k:s.k,side:s.side,streak:s.streak,score:minuteScore(s)};
   s.marks.push(q);emit(type,q)
}
export function minutePilot(s){
   const n=s.note;
   let m=0;
   if(s.star&&s.t-s.lastRelease>.144)m|=16;
   if(!n){
      if(s.t>=s.leg.dock-.011)m|=8
   }else{
      if(s.waitUp)return m;
      if(s.t>=n.open&&s.t<n.beat-.008)m|=1;
      if(s.t>=n.open+.113&&s.t<n.beat+.003)m|=n.dir<0?2:n.dir>0?4:0
   }
   return m
}
function seat(s){
   s.air=false;s.u=1.81;s.y=floor;s.r=0;s.du=s.dy=s.dr=0;s.flipping=null
}
function catchRope(s,emit){
   const n=s.note,q=talon(n,s.t),dx=s.u-q.u,dz=q.y-s.y-1.38;
   const l=hypot(dx,dz),th=atan2(dx,dz),span=max(.94,n.beat-s.t);
   const v=clamp(((s.du+5.49)*cos(th)+(s.air?s.dy:8)*sin(th))/max(4,l),-.157,.577);
   const v0=clamp((n.rope-l)/span*.84,-17.61,1.33);
   const vend=-clamp(5.78+(n.y-s.y)*.095,3.77,8.19);
   s.hold={at:s.t,span,len:l,angle:th,speed:v,th,l,v,v0,vend,rate:v0};
   s.lastGrab=s.t;s.air=true;s.landed=false;
   emit('grab',n)
}
function driveSide(s,yaw){
   const diff=yaw-s.r;
   const a=clamp(166*diff-22.96*s.dr,-149,149);
   s.dr=clamp(s.dr+dt*a,-23.64,23.64);
   s.r=clamp(s.r+s.dr*dt,-9.18,1.71)
}
// Position and slope of the winch cam, a cubic with prescribed entrance
// and exit speeds. After the target instant the cam coasts with the rider.
function cam(a,b,v,w,t,span){
   if(t>=span)return [b+(t-span)*w,w];
   const f=t/span,d=b-a,m=span*v,p=3*d-2*m-span*w,q=-2*d+m+span*w;
   return [a+f*(m+f*(p+f*q)),(m+f*(2*p+3*f*q))/span]
}
function swing(s){
   const h=s.hold,n=s.note,q=talon(n,s.t),life=s.t-h.at;
   const [l,rate]=cam(h.l,n.rope,h.v0,h.vend,life,h.span);
   const target=(5.49+7.86)/n.rope;
   const [th,speed]=cam(h.th,0,h.v,target,life,h.span);
   // Gravity, conservation of angular momentum on a shortening line, and
   // limited thrust from the cuff to keep the marked release point reachable.
   const free=(-21.27*sin(h.angle)-2*rate*h.speed)/max(3,l);
   const servo=clamp(101*(th-h.angle)+17.69*(speed-h.speed),-3.651,3.651);
   h.speed=clamp(h.speed+dt*(free+servo),-.69,1.34);
   h.angle=clamp(h.angle+h.speed*dt,-PI,PI);
   h.len=l;h.rate=rate;
   const u=s.u,y=s.y;
   s.u=clamp(q.u+sin(h.angle)*l,max(u-dt*25.73,-1.85),min(u+dt*26,25.36));
   s.y=clamp(q.y-1.38-cos(h.angle)*l,max(floor,y-dt*29.4),min(45.91,y+dt*29.4));
   s.du=(s.u-u)/dt;s.dy=(s.y-y)/dt;
   driveSide(s,aimLane(s.side))
}
function drift(s){
   if(!s.air)return;
   // Sweep past the car, then feather the wings and let it catch up.
   s.du+=dt*((5.74-s.u)*1.313-1.586*s.du);
   s.dy+=dt*(-9.73-.71*s.dy+max(0,13.7-s.y)*4.765-min(0,s.dy)*cap((14.5-s.y)/6)*4.6);
   s.u=clamp(s.u+dt*s.du,-1.85,28);
   s.y=clamp(s.y+dt*s.dy,floor,46.87);
   driveSide(s,aimLane(s.side))
}
function boost(s,q){
   s.loan=min(maxLoan,s.loan+q)
}
function punch(s,emit,forced){
   const n=s.note,lag=s.t-n.beat;
   const distance=hypot(n.aim-s.u,n.y-s.y),right=s.side===n.dir&&abs(aimLane(n.dir)-s.r)<2.85;
   const near=distance<7.93&&s.hold&&s.t-s.hold.at>.423;
   const gold=!forced&&near&&right&&abs(lag)<=n.band;
   const fine=gold?2:!forced&&near&&right&&abs(lag)<=n.band+.179?1:0;
   const why=fine?'':forced?s.hold?'held':'loose':!right?'side':lag< -n.band?'early':!near?'far':'late';
   if(fine){
      s.stamps++;s.streak++;s.best=max(s.streak,s.best);
      if(gold)s.perfect++;
      s.points+=stampPrice*(gold?1:.64);
      if(n.spin)s.star=n;
      boost(s,gold?.571:.255)
   }else{
      s.miss++;s.streak=0;s.mistakes++;
      if(why==='side')s.wrong++;
      if(why==='early')s.early++;
      if(why==='held'||why==='late'||why==='far')s.late++
   }
   flag(s,'stamp',emit,fine,lag,why);
   s.lastRelease=s.t;s.hold=null;
   s.waitUp=forced;
   s.dy=clamp(s.dy,0,13.1);s.du=clamp(s.du,-6.5,12.8);
   s.note=s.leg.notes[++s.i]||null;
   s.planned=0;
   if(!s.note)s.side=0
}
function tumble(s,emit){
   s.flipping={at:s.t,sign:s.star.dir||((s.stars&1)?1:-1)};
   s.dy=max(4.288,s.dy);s.stars++;s.points+=starPrice;boost(s,.357);
   s.star=null;s.delayB=-10;flag(s,'flip',emit,2)
}
function loseStar(s,emit){
   if(!s.star)return;
   flag(s,'noflip',emit);s.star=null;s.mistakes++
}
function fallHome(s,emit,forced){
   const lag=s.t-s.leg.dock,window=roofBand(s);
   const score=!s.air||forced?0:abs(lag)<=window?2:1;
   loseStar(s,emit);
   if(!score){
      s.saves++;s.mistakes++;s.streak=0
   }else{
      s.points+=roofPrice*(score===2?1:.463);
      s.docks++;if(score===2){s.goldDocks++;boost(s,.52)}
   }
   flag(s,'return',emit,score,lag,!s.air?'stay':forced?'late':'');
   s.waitUp=true;
   if(!s.air){s.landed=true;return}
   s.reel={at:s.t,dur:max(.32,min(1.177,s.leg.end-s.t-.081)),u:s.u,r:s.r,y:s.y,
      du:clamp(s.du,-7,9),dy:clamp(s.dy,-6,9),dr:clamp(s.dr,-6,6),score};
   emit('cast',s.reel)
}
function windBack(s,emit){
   const q=s.reel,t=s.t-q.at,f=cap(t/q.dur);
   const x=s.u,y=s.y,z=s.r;
   // Short tether: the dive aims ahead of the moving car and brakes as
   // the rider crosses its roofline. Offset keeps the rider clear of the wires.
   const fz=cap((f-.112)/.888);
   s.u=cam(q.u,1.81,q.du,0,t,q.dur)[0]+sin(PI*f)**2*1.252;
   s.y=max(floor,cam(q.y,floor,q.dy,-1.45,t,q.dur)[0]+sin(PI*f)**2*.93);
   s.r=cam(q.r,0,q.dr,0,fz,.99999)[0]-sin(PI*f)**2*1.677;
   s.du=(s.u-x)/dt;s.dy=(s.y-y)/dt;s.dr=(s.r-z)/dt;
   if(f>=1){
      seat(s);s.reel=null;s.landed=true;s.lastLand=s.t;flag(s,'land',emit,q.score)
   }
}

function segment(s,emit){
   if(s.t<s.leg.end-1e-7)return;
   if(!s.landed){
      if(!s.reel)fallHome(s,emit,true);
      if(s.reel)seat(s);s.reel=null
   }
   if(s.k===s.v.legs.length-1){
      s.t=s.v.duration;s.done=true;s.rate=1;s.lit=false;emit('end');return
   }
   s.k++;s.leg=s.v.legs[s.k];s.note=s.leg.notes[0];s.i=0;
   s.call=false;s.landed=false;s.planned=0;s.side=0;
   emit('leg',s.leg)
}
function tick(s,keys,emit){
   const m=typeof keys==='function'?keys(s):keys;
   const down=m&~s.held;
   if(s.held!==m){
      if(s.tape.length<2700)s.tape.push(s.frame*64+m);
      s.held=m
   }
   if(!(m&1))s.waitUp=false;
   if(s.flipping&&s.t-s.flipping.at>=.528)s.flipping=null;
   if(down&16)s.delayB=s.t;
   if(s.note){
      const n=s.note;
      if((m&6)&&s.t>=n.open-.581){
         const side=(m&6)===6?0:(m&2)?-1:1;
         s.planned=side;
         if(s.hold&&s.side!==side){s.side=side;emit('hand',side)}
      }
      if(!s.hold&&!s.waitUp&&m&1&&s.t>=n.open-.271&&s.t>=s.lastRelease+.297){
         loseStar(s,emit);
         s.side=s.planned;
         catchRope(s,emit)
      }
      if(s.hold&&!(m&1))punch(s,emit,false);
      else if(s.t>=n.until)punch(s,emit,true)
   }
   if(s.star&&(m&16||s.t-s.delayB<.153))tumble(s,emit);
   if(!s.note&&!s.reel&&!s.landed){
      if(down&8||down&1&&!s.waitUp)s.call=true;
      if(s.call&&s.t-s.lastRelease>=.199)fallHome(s,emit,false);
      else if(s.t>=s.leg.dock+roofBand(s)+.129)fallHome(s,emit,true)
   }
   s.lit=!!(m&32)&&s.loan>.002&&!s.landed&&!s.reel;
   s.rate=s.lit?.542:1;
   if(s.lit)s.loan=max(0,s.loan-dt/s.rate);
   s.frame++;s.t=s.frame*dt;
   if(s.hold)swing(s);
   else if(s.reel)windBack(s,emit);
   else drift(s);
   segment(s,emit)
}
const noop=()=>{};
export function advanceMinute(s,elapsed,keys,emit=noop){
   s.rest+=elapsed;
   while(s.rest>=dt-1e-9&&!s.done){
      s.rest-=dt;
      tick(s,keys,emit)
   }
   return s
}
export function minuteTape(tape){
   let k=0;
   return s=>{
      while(k&&tape[k-1]>>6>s.frame)k--;
      while(k<tape.length&&tape[k]>>6<=s.frame)k++;
      return k?tape[k-1]&63:0
   }
}
