// One race line for the camera crane, the lead driver and the stunt double.
// The player can pass through the two camera rails by changing lanes. With
// the thumbstick released the co-driver centers the front axle on that lane.
import {cameraLane,drivePoint,nextCorner,onLoop,delta,cutPosition} from './cinepath';
import {socketHeight} from './springpath';
import {vehicleFloor} from './chassis';
import {minmax as clamp} from './topo';
const {min,max,hypot,sin,cos,abs,exp}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
export const remaining=s=>s.armAt-s.seat.u;
export const approach=s=>s.current.turn?0:max(0,s.corner.lead);
export function ready(s){
    return s.phase==='drive'&&s.gap<37.61&&s.gap>5&&remaining(s)<1.461&&s.seat.gap<8.071&&s.front>2&&s.seatSpeed>3.24&&!s.busy
}
export function nearBend(s){
    return s.phase==='drive'&&!s.current.turn&&s.corner.lead<=64.417&&s.corner.lead>-.025
}
export function cornerRequest(g,s){
    if(g.turns.s){g.turns.press();return true}
    if(!nearBend(s))return false;
    g.turns.press(s.corner.dir);
    return !!g.turns.s
}
const stage=(alt)=>({cinema:true,id:alt?40002:40001,ride:true,drive:true,w:4.086,d:9.11,kind:'movie',name:alt?'金眼副机位':'黑猫摄影车',x:0,y:0,z:0,a:0,vx:0,vy:0,vz:0});
function tug(c,p,u,k,t,dt){
   const line=c.v.loop;
   // Keep the extremities of the twin stages inside the night bridge.
   const offset=cameraLane(line,u);
   let side=c.pair?max(-2.147,offset*.554)-4.793*k:offset;
   const q=drivePoint(line,u,side);
   let x=q.x,z=q.z;
   const y=q.y+4.238+.178*sin(t*2.647+k*.873);
   if(dt>0){
      p.vx=clamp((x-p.x)/dt,-56,56);p.vy=clamp((y-p.y)/dt,-11,11);p.vz=clamp((z-p.z)/dt,-56,56)
   }else p.vx=p.vz=p.vy=0;
   p.x=x;p.z=z;p.y=y;p.a=q.a;p.u=u;p.turn=q.turn;p.side=side;p.surface=q.y;p.speed=c.speed;
   return p
}
function link(o,s,c,dt){
   o.a=c.a;
   if(dt>0){
       o.vx=clamp((c.x-o.x)/dt,-44,44);o.vz=clamp((c.z-o.z)/dt,-44,44);o.vy=clamp((socketHeight(c)-o.y)/dt,-8,8)
   }else{o.vx=o.vy=o.vz=0}
   o.x=c.x;o.y=socketHeight(c);o.z=c.z;
   s.seatSpeed=c.speed
}
export function pointStage(s,dt=0){
   const {t,m,mounts}=s;
   tug(s,mounts[0],m,0,t,dt);tug(s,mounts[1],m,1,t,dt);
   s.target=mounts[s.which]
}
export function restoreRoad(g,s,u,rolling=true){
   const q=cutPosition(s.v.loop,u);
   g.gotoCar(q.x,q.y,q.z,q.a,s.model);
   let c=g.p;
   c.speed=rolling?17.46:0;
   s.current=s.seat=q;s.seat.gap=0;s.seat.facing=0;s.seatSpeed=c.speed;
   s.m=q.u+(rolling?29.193:46.763);s.gap=s.m-s.seat.u;s.front=s.gap;
   s.speed=rolling?14.837:0;s.heat=0;s.noise=0;s.stalled=0;s.wrong=0;
   s.phase='drive';s.carrier=null;s.which=0;s.stick=0;s.hold=0;s.lateral=0;s.turnQueued=0;s.lastCorner=-100;
   s.corner=nextCorner(s.v.loop,q.u);
   s.mounts=[stage(false),stage(true)];
   s.pair=s.v.script[s.k].includes('x');
   s.lamp=null;s.block=null;s.pan=0;s.busy=false;s.carStamp=null;
   pointStage(s);s.recover=0;s.fov=0;s.targeting=null;
   return q
}
function pace(s,u){
   const k=nextCorner(s.v.loop,u);
   const cap=k.dir===1?11.668:16.124;
   return clamp(cap+max(0,k.lead-.5)*.574,cap,46)
}
// Co-driver mode follows the actual lane and measures the socket velocity.
// The tangent, wheel roll and suspension use the same distance as the reel.
function carryCar(g,s,dt){
   const car=g.car,base=s.seat,rail=s.carrier;if(!g.spring.active||!rail)return;
   const desired=s.m-(s.phase==='home'?14.287:12.842);
   const target=clamp(s.speed+clamp((desired-base.u)*1.618,-7,9),5.276,29.4);
   const rate=mix(car.speed,min(target,pace(s,base.u)),1-exp(-dt*5.627));
   const u=base.u+dt*max(0,rate);rail.blend+=dt;
   const side=rail.offset*exp(-rail.blend*2.45);
   const q=drivePoint(s.v.loop,u,side);
   const lag=exp(-rail.blend*3.458);
   const prevA=car.a;
   car.x=q.x+rail.dx*lag;car.z=q.z+rail.dz*lag;
   car.a+=delta(car.a,q.a+rail.da*lag);
   car.speed=max(0,rate);
   car.groundY=q.y;
   car.basePitch=mix(car.basePitch||0,clamp((drivePoint(s.v.loop,u+1).y-q.y),-.19,.19),1-exp(-dt*12));
   car.brake=false;
   car.steer=mix(car.steer,clamp(delta(prevA,car.a)/max(dt,.001)*.52,-1,1),1-exp(-dt*13));
   car.slip*=exp(-dt*8);car.pitch*=exp(-dt*7);
   car.tilt=mix(car.tilt,-car.steer*(car.style===6?.42:.074),1-exp(-dt*9));
   s.seat=q;link(g.spring.active.point,s,car,dt)
}
export function beginCarrier(g,s){
   const p=s.seat,k=drivePoint(s.v.loop,p.u,p.side),c=g.car;
   s.carrier={offset:p.side,dx:c.x-k.x,dz:c.z-k.z,da:delta(k.a,c.a),blend:0};
   s.want=false;s.heat=0;s.rideTime=0;s.turnQueued=0
}
export function speedGuide(g,s,dt,human){
   const p=g.p,turning=g.turns.s;
   if(turning)return human;
   const q=s.seat,hold=!!(s.assist||g.down('w')||g.down('shift')),drift=g.down(' '),v=p.speed;
   if(s.assist)human=0;
   const prefer=nearBend(s)?clamp(s.corner.lead/19,0,1):s.current.turn?.12:1;
   if(abs(human)>.182){
       s.hold=.257;s.lateral=clamp(s.lateral+dt*human*8.73,-6.627,2.668)
   }else if((s.hold-=dt)<=0)s.lateral*=exp(-dt*(prefer>.75?1.568:3.413));
   const line=s.v.loop;
   const far=clamp(4.237+v*.243,4.6,11.041);
   const aim=drivePoint(line,q.u+far,s.lateral*prefer);
   let yaw=Math.atan2(aim.x-p.x,p.z-aim.z);
   const rev=v<-.42;
   let da=delta(p.a,yaw);
   if(abs(da)>2&&rev)da=delta(p.a,yaw+Math.PI);
   const turn=clamp(da*(q.turn?2.762:2.474)-p.steer*.268,-1,1);
   const limit=min(pace(s,q.u),s.assist?31.867:50);
   // A missed latch is still drivable. The slower assisted line gives a
   // first-time player room to catch the projection truck on the next straight.
   if(hold&&v>limit)p.speed=max(limit,v-dt*(q.turn?44:32));
   if(hold&&!rev&&!drift&&!s.busy){
       const q=drivePoint(line,s.seat.u+clamp(v*.099,.57,4.02),s.lateral*prefer);
       const heading=q.a+clamp((s.lateral*prefer-s.seat.side)*.132,-.5,.5);
       p.a+=clamp(delta(p.a,heading)*(1-exp(-dt*(prefer<.42?6.94:3.717))),-1.74*dt,1.74*dt)
   }
   return drift?clamp(turn+.51*human,-1,1):turn
}
export function chaseLine(g,s,dt){
   const v=s.v,line=v.loop;
   const driving=!s.carrier;
   const r=driving?onLoop(line,g.car,s.seat.u):s.seat;
   s.seat=r;s.current=r;
   s.corner=nextCorner(line,r.u);s.gap=s.m-r.u;
   s.noise=max(0,s.noise-dt);
   s.seatSpeed=g.car.speed;
   if(driving){
      if(r.gap>8.732||abs(r.facing)>1.738)s.wrong+=dt;else s.wrong=max(0,s.wrong-dt*1.48);
      if(g.turns.s){
          s.wrong=0;s.lateral=0;s.hold=0;
          if(s.assist&&g.turns.s.sweet&&!g.turns.s.gold)g.turns.press()
      }else if((s.assist&&s.corner.lead<24.95||s.turnQueued>0)&&nearBend(s)&&!r.turn)cornerRequest(g,s);
      s.turnQueued=max(0,s.turnQueued-dt)
   }
   const potential=clamp(v.speed+1.811*s.k,15.689,26.136);
   let target;
   if(driving){
      const advance=remaining(s);
      const close=clamp((110-s.gap)/55,0,1);
      const push=clamp(1-clamp(advance,0,89)/89,0,1);
      const pace0=potential*(.211+.789*close)*(1-.389*push);
      // Chase speed is bounded by the shot's dial, not the model of the car.
      // Briefly accelerate if a very fast driver catches the camera too soon.
      const near=max(g.car.speed,0);
      const lead=max(18.155,min(37,18.152+advance*.093));
      target=clamp(max(near+(lead-s.gap)*1.37,pace0),4.334,60);
      if(s.gap<22.174)target=max(target,near+(21.42-s.gap)*2.19);
      else target=min(target,max(pace(s,s.m),near+(21.374-s.gap)*1.964));
      if(s.gap>100)target=min(target,max(3,near*.6));
      if(s.gap>136)s.stalled+=dt;else s.stalled=max(0,s.stalled-dt*2);
      if(s.assist||g.down('w')||near>2.52)s.rolling=true
   }else{
      target=s.phase==='roof'||s.phase==='cross'?min(14.713,pace(s,s.m)):min(12.2,pace(s,s.m));
      if(s.phase==='loaded'&&s.gap>23)target=8.93
   }
   s.speed=mix(s.speed,target,1-exp(-dt*(s.gap<22?8.625:3.231)));
   s.m+=s.speed*dt;
   if(driving)s.m=max(s.m,r.u+8.54);
   pointStage(s,dt);
   if(!driving)carryCar(g,s,dt);
   s.gap=s.m-s.seat.u;
   const c=g.car,b=s.mounts[0];
   s.front=(b.x-c.x)*sin(c.a)-(b.z-c.z)*cos(c.a);
   s.busy=!!g.turns.s||s.current.turn!==0||s.wrong>.315||s.noise>0;
   // Reopen the latch just after a corner, never through a building.
   if(s.corner.lead<5.2&&(s.gap>34||s.corner.dir*delta(s.seat.a,s.target.a)>.619))s.busy=true;
   s.span=hypot(b.x-c.x,b.z-c.z,b.y-vehicleFloor(c));
   if(driving){
      s.want=ready(s);
      if(s.want)s.heat=min(6,s.heat+dt);else s.heat=0
   }
}
export function roadProps(s){
    const c=s.v.loop,append=[];
    const end=s.armAt;
    let n=s.k+1;
    for(let x=s.seat.u+37.68;x<end+12.26;x+=67.17){
       const clear=nextCorner(c,x);
       if(clear.lead<20){x=clear.end+24.6;if(x>end+5)break}
       const sign=(n++ + s.v.index)%2?-1:1;
       const side=s.v.part||s.v.second?sign<0?-4.692:.721:0;
       append.push({p:drivePoint(c,x,side),u:x,side,type:'disk',done:false});
       if((s.v.part||s.v.second)&&x+27<end&&nextCorner(c,x).lead>44){
          const off=side<0?.559:-4.756;
          append.push({p:drivePoint(c,x+26,off),u:x+26,side:off,type:'gate',done:false})
       }
    }
    return append
}
export function roadMarks(s,g,dt){
   if(s.phase!=='drive'||g.onFoot)return;
   let bonus=false;
   for(let a of s.props){
      if(a.done)continue;
      let d=a.u-s.seat.u;
      if(d>12)break;
      if(d<-.78){a.done=true;continue}
      if(d>1.291)continue;
      const gap=abs(s.seat.side-a.side);
      if(a.type==='disk'&&gap<1.827){
         s.tokens++;a.done=true;s.chain++;bonus=true;
         g.sound.fx('pass',.372);g.vibrate(.045,.187);
         g.p.speed=min(49.877,g.p.speed+4.06);g.burst(a.p.x,a.p.y+1.78,a.p.z,'glide')
      }else if(a.type==='gate'&&gap<2.19){
         s.blocks++;a.done=true;s.chain=0;g.p.speed*=.61;s.noise=.457;
         g.vibrate(.136,.356);g.sound.fx('clink',.419);g.burst(a.p.x,a.p.y+.96,a.p.z,'skid')
      }
   }
   return bonus
}
