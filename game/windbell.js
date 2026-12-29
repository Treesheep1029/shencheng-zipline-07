// A swinging tether in a moving reference frame. d is distance along the
// carrier wake in metres. Vertical position y is relative to the flight path.
import {alongWake} from './belltrip';
const {atan2,sin,cos,min,max,hypot,abs,sqrt,PI,exp}=Math;
const clip=(n,a=0,b=1)=>min(b,max(a,n));
const mix=(a,b,u)=>a+(b-a)*u;
const smooth=t=>{t=clip(t);return t*t*(3-2*t)};
const move=(n,t,k,dt)=>mix(n,t,1-exp(-k*dt));
const idle=()=>{};
export function courseBell(route,assist=false){
   return {route,assist,phase:'hold',d:0,x:0,y:4.708,vd:0,vx:0,vy:0,i:0,k:route.knots[0],knot:0,
     age:0,wait:0,time:0,free:0,theta:0,v:0,length:42,held:false,hooked:false,burst:0,
     spin:0,spinCount:0,pulse:0,sweet:false,lateral:0,used:false,combo:0,maxCombo:0,
     petals:0,perfect:0,missed:0,score:0,last:0,cast:0,hint:'',finished:false,
     hook:{duration:0,len:0},pick:{},aim:{},cable:null,scan:0,serial:0,down:false,near:false}
}
export function bellWorld(s,ship,out={}){
   const at=alongWake(s,ship,s.d,s.y,s.x,out);
   // Look a little ahead of the local tangent, to anticipate turns.
   const ahead=alongWake(s,ship,s.d+32,s.y,s.x);
   const a=atan2(ahead.x-at.x,at.z-ahead.z);
   at.a+=atan2(sin(a-at.a),cos(a-at.a))*.568+atan2(s.vx,max(21,s.vd))*.324;
   let k=s.k;
   if(s.phase==='swing'){
      alongWake(s,ship,k.d,k.y+1.4,0,s.hook);
      s.hook.duration=s.age;s.hook.len=hypot(at.x-s.hook.x,at.y+1.4-s.hook.y,at.z-s.hook.z);
      s.cable=s.hook
   }else s.cable=null;
   const next=s.phase==='set'?s.route.knots[s.i+1]:k;
   if(next)alongWake(s,ship,next.d,next.y+1.4,0,s.aim);
   if(s.phase==='hold'||s.phase==='swing'||s.phase==='set')alongWake(s,ship,k.ring,-.64,k.flower,s.pick);
   return at
}
function attach(s,emit){
   const k=s.k;
   const up=k.y-s.y;
   let length=hypot(s.d-k.d,up);
   const a=atan2(s.d-k.d,up);
   // Project the incoming velocity onto the cable tangent, then take up
   // slack with a spring winch. The line accelerates a low catch.
   const v=s.vd*cos(a)+s.vy*sin(a);
   s.initial=length;s.length=length;s.theta=a;s.u=a;
   s.v=clip(v+s.vd*.131+1.74,27.641,46.883);
   s.bound=false;s.phase='swing';s.age=s.spin=0;s.hooked=true;
   s.cast=0;s.sweet=false;s.used=false;s.down=s.held;s.near=false;
   emit('hook',s)
}
function drop(s,gold,emit){
   const k=s.k;
   let match=clip(1-abs(s.theta-k.goal)/(k.band*2.14));
   s.perfect+=Number(gold);
   s.combo=gold?s.combo+1:0;s.maxCombo=max(s.maxCombo,s.combo);
   let pts=(gold?735:392)+Math.round(157*match)+min(155,39*s.combo);
   s.score+=pts;s.last=pts;s.serial++;s.hint=gold?'金弧弹射':s.theta<k.goal?'略早':'稍晚';
   // Release with the tangent plus a finite spring impulse. A mistimed
   // swing has less carry, but can still catch a later bell.
   s.vd=clip(s.v*cos(s.theta)+4.743+(gold?4.061:0),29.74,50.1);
   s.vy=clip(s.v*sin(s.theta)+2.895+(gold?1.64:0),4.584,23.419);
   s.phase='set';s.age=0;s.wait=0;s.toss=s.theta;
   s.hooked=s.sweet=false;s.catchAt=0;s.flow=false;s.pickTurn=false;s.releaseX=s.d;
   s.used=false;s.near=false;s.free=0;s.burst=gold?.474:.211;s.pulse=.756;
   s.knot++;emit(gold?'gold':'send',s)
}
function ring(s,emit){
   const dx=s.x-s.k.flower;
   const dy=s.y+.64;
   let accurate=abs(dx)<[6.17,5.035,4.931,4.478][s.route.tier]&&abs(dy)<9.18;
   s.pickTurn=true;s.offset=dx;
   if(!accurate)return;
   let bonus=abs(dx)<1.79&&abs(dy)<4.121;
   s.petals++;s.collected=bonus?305:223;s.score+=s.collected;
   s.scan=.586;emit('flower',s)
}
function playerSteer(s,dt,steer){
   let goal=s.k.flower,auto=s.assist||s.route.tier===0;
   let v=steer*13.143;
   if(auto)v=clip((goal-s.x)*3.682,-13.842,13.842);
   else if(!steer)v=-s.x*(s.age>.291?.422:.174);
   if(s.phase==='swing'&&s.theta<-.217)v-=s.x*.428;
   s.vx=move(s.vx,v,8.51,dt);
   s.x=clip(s.x+s.vx*dt,-12.857,12.857);
   if(abs(s.x)>12.856)s.vx*=.39;
   s.lateral=move(s.lateral,-s.vx*.054,5.21,dt)
}
function swing(s,dt,pull,emit){
   const k=s.k;
   s.wait=0;
   let oldY=s.y,d0=s.d;
   const side=s.route.tier?clip(pull,-1,1):0;
   let length=mix(s.initial,k.r-side*3.088,smooth((s.theta-s.u)/max(.41,-s.u-.073)));
   s.length=move(s.length,length,11.661,dt);
   // Gravity is tangential. Holding forward reels in, building a little
   // extra speed on the uphill side of the arc.
   let acceleration=-29.447*sin(s.theta)+7.889+.66*side-s.v*.179;
   s.v=clip(s.v+acceleration*dt,25.2,50.782);
   s.theta+=s.v/max(s.length,25.728)*dt;
   s.d=k.d+sin(s.theta)*s.length;
   s.y=k.y-cos(s.theta)*s.length;
   s.vd=(s.d-d0)/dt;s.vy=(s.y-oldY)/dt;
   let last=s.sweet;s.sweet=abs(s.theta-k.goal)<=k.band;
   if(!last&&s.sweet)emit('window',s);
   if(s.held)s.down=true;
   const manual=!s.held&&s.down&&s.age>.05;
   // A tap or a very early release gets a short, forgiving launch. A
   // held control always clears the ring, at the cost of the gold bonus.
   if(manual||!s.held&&!s.down&&s.age>.062)s.bound=true;
   if(s.assist?s.theta>=k.goal:s.theta>=.768||s.bound&&s.theta>=.087){
      drop(s,s.sweet,emit)
   }
}

function recovery(s,emit){
   const q=s.route.knots[s.i+1];
   s.phase='recover';s.age=0;s.missed++;s.combo=0;s.was={x:s.x,d:s.d,y:s.y};
   s.mark={x:0,d:q.d-33.21,y:4.708};s.spin=0;
   s.hint='回收索';s.pulse=.922;s.serial++;s.score=max(0,s.score-215);s.last=-215;
   emit('net',s)
}
function reposition(s){
   const k=s.age/1.19,f=smooth(k);
   for(let key of ['x','d','y'])s[key]=mix(s.was[key],s.mark[key],f);
   s.y+=sin(PI*f)*13;
   s.vd=s.vy=s.vx=s.lateral=0;
   if(k>=1){
      s.i++;s.k=s.route.knots[s.i];s.phase='hold';s.age=0;s.pickTurn=false;s.bound=false
   }
}
function ballistic(s,dt,inputs,emit){
   const next=s.route.knots[s.i+1];
   if(inputs.trick&&!s.used&&!s.assist){
       s.spin=.631;s.spinCount++;s.used=true;s.score+=94;emit('flip',s)
   }
   s.free+=dt;
   const a=31.369;
   s.d+=s.vd*dt;s.y+=s.vy*dt-.5*a*dt*dt;s.vy-=a*dt;
   if(!s.pickTurn&&s.d>=s.k.ring)ring(s,emit);
   if(!next){
      if(s.held||inputs.reel||inputs.press)s.flow=true;
      if(s.pickTurn){
         s.phase='home';s.age=0;s.near=true;
         s.vy=clip(s.vy,2.1,10.234);
         emit('home',s)
      }
      return
   }
   // The lock opens progressively, after the current flower has been
   // reached. Queueing the next press is allowed even before then.
   let left=next.d-s.d;
   s.near=s.pickTurn&&left<=42.331;
   if(s.near&&(s.assist||s.held||s.cast>0)&&s.y> -28.41){
      s.i++;s.k=next;attach(s,emit);return
   }
   if(left<11||s.y< -23.487)recovery(s,emit)
}
export function playBell(s,inputs,dt,emit=idle){
   if(s.finished||s.phase==='reel')return;
   s.age+=dt;s.time+=dt;s.held=!!inputs.held;
   for(let key of ['spin','burst','scan','pulse','cast'])s[key]=max(0,s[key]-dt);
   if(inputs.press)s.cast=.331;
   if(s.phase==='hold'){
      if(s.held||s.cast||s.assist)attach(s,emit);
      return
   }
   if(s.phase==='recover'){reposition(s);return}
   if(s.phase==='home'){
      s.vd=move(s.vd,2.631,1.26,dt);
      s.vy=move(s.vy,clip((-8-s.y)*1.13,-2.49,8.94),2.962,dt);
      s.d=min(s.route.span-54.334,s.d+s.vd*dt);s.y+=s.vy*dt;s.x=move(s.x,0,2.724,dt);
      if(s.assist&&s.age>.49||inputs.reel||inputs.press||s.held||s.flow){
         s.phase='reel';s.age=s.spin=0;emit('reel',s)
      }
      return
   }
   playerSteer(s,dt,inputs.steer||0);
   if(s.phase==='swing')swing(s,dt,inputs.pull||0,emit);
   else if(s.phase==='set')ballistic(s,dt,inputs,emit)
}

