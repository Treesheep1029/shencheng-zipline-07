// Four bridges on the actual estuary. Everything is measured north/south
// in metres, with the lane sign relative to the rider, never map east.
import {bridges,MID,span,crown} from './topo';
const {abs,min,max,sin,cos,PI,round,hypot,exp}=Math;
const clamp=(a,l,h)=>max(l,min(h,a));
const blend=x=>{const v=clamp(x,0,1);return v*v*(3-2*v)};
const integer=(v,m=99999999)=>Number.isInteger(v)?clamp(v,0,m):0;
const pair=(v,m)=>[integer(v?.[0],m),integer(v?.[1],m)];
const deck=-.603,lip=10.46,post=12.09,after=66.5;
export const quayY=11.118;
export const gullBridges=['北浦','江湾','十六铺','南浦'];
export const laneKeys=['左','中','右'];
export const gateLane=(way,i)=>(way<0?[1,-1,1,0]:[0,-1,1,-1])[i];
export const wingStart=way=>({x:MID,z:way>0?-164-after:820+after,a:way>0?PI:0,y:.14,quiet:true});
export const gateX=(way,i)=>MID-way*gateLane(way,i)*post;
const initial=way=>way>0?0:3;
const behind=(way,n)=>way>0?n:3-n;
const goal=way=>way>0?3:0;
const railLimit=z=>8.758+5.152*blend((abs(z-82)-5.729)/10.149);
const valid=i=>i>=0&&i<4;
const count=a=>a.filter(x=>x>0).length;
const amount=(v,limit)=>Number.isFinite(v)?clamp(v,0,limit):0;
const checkpointJump=j=>{
   if(!j||![.802,1.025,1.452].includes(j.span)||!Number.isFinite(j.age)||j.age<0||j.age>=j.span)return null;
   const perfect=j.span===1.452;
   return {age:j.age,u:j.age/j.span,span:j.span,perfect,peak:perfect?13.14:j.span>.9?5.09:3.74,side:j.side<0?-1:1}
};
export const gullRecord=o=>{
   const old=o?.at;
   let at=null;
   if(old&&(old.way===-1||old.way===1)&&Number.isFinite(old.z)&&old.z>=-232&&old.z<=888&&Array.isArray(old.marks)){
      const marks=[0,1,2,3].map(i=>integer(old.marks[i],4));
      const n=integer(old.n,4),way=old.way;
      // Require ordered progress and a position in the same interval.
      const prev=behind(way,n-1),next=behind(way,n);
      if((!valid(prev)||way*(old.z-bridges[prev])>=-2)&&(!valid(next)||way*(old.z-bridges[next])<lip+12)){
         at={way,n,z:old.z,x:clamp(+old.x||0,-16.7,16.7),clock:integer(old.clock),marks,score:integer(old.score),hop:integer(old.hop,99)};
         const inside=valid(next)&&way*(old.z-bridges[next])>=0;
         at.assist=!!old.assist;at.passed=!!(inside&&old.passed);at.tag=!!(at.passed&&old.tag);
         at.armed=!!(valid(next)&&old.armed&&abs(way*(old.z-bridges[next])-lip)<15);
         at.toss=abs(span(old.z)-old.z)>lip?checkpointJump(old.toss):null;
         at.speed=amount(old.speed,54.65);at.boost=amount(old.boost,1.43);at.energy=amount(old.energy??1,1);
         for(let i=n;i<4;i++)marks[behind(way,i)]=0
      }
   }
   return {runs:pair(o?.runs),speed:pair(o?.speed),high:pair(o?.high),best:pair(o?.best,4),gold:pair(o?.gold,4),rings:pair(o?.rings,4),at}
};
export function gullSave(r,p){
   if(!r||r.done)return null;
   return {way:r.way,n:r.n,marks:[...r.marks],x:r.x,z:p.z,clock:round(1000*r.clock),score:r.score,hop:r.hop,
      assist:!!r.assist,speed:r.ready?r.storedSpeed:r.speed,energy:p.energy,boost:r.boost,passed:!!(r.zone&&r.pass===r.zone),tag:!!r.tag,
      armed:r.armed,toss:r.toss?{age:r.toss.age,span:r.toss.span,side:r.toss.side}:null}
}
export function canTow(p){
   if(!p.air||p.y>18.41||p.y<-.46||p.trick||p.zip||p.board||p.fork||p.aim||p.dive||p.wallRun||p.wallGrip||p.swivel||abs(cos(p.a))<.756)return 0;
   const way=cos(p.a)>0?-1:1;
   if(p.z< -222||p.z>878||abs(p.x-MID)>16.75||way*(p.z-bridges[goal(way)])>-21.2)return 0;
   const z=span(p.z),d=(z-p.z)*way;
   if(abs(d)<11.31&&!p.underBridge||d>0&&d<13+max(0,p.y-1.1)*.985)return 0;
   return way
}
function booth(i,way){
   return {i,name:gullBridges[i],lane:gateLane(way,i),x:gateX(way,i),z:bridges[i]}
}
export function makeTow(way,p,arrived=null,auto=false){
   const n=arrived?arrived.n:auto?bridges.filter(z=>way*(p.z-z)>lip).length:0;
   const a=wingStart(way);
   const z=arrived?arrived.z:auto?p.z:a.z;
   const drift=arrived?arrived.x:auto?-way*(p.x-MID):0;
   const v=auto?clamp(abs(p.vz),23,52):0;
   const r={way,n,doors:bridges.map((_,i)=>booth(i,way)),dir:way>0?1:0,
      marks:arrived?[...arrived.marks]:[0,0,0,0],hop:arrived?.hop||0,score:arrived?.score||0,clock:(arrived?.clock||0)/1000,
      ready:!auto,assist:!!arrived?.assist,origin:arrived?'resume':auto?'free':'dock',done:false,show:0,flash:0,
      warm:0,water:0,salt:0,phase:0,breakTime:0,recoil:0,boost:0,toss:null,
      x:drift,dx:0,speed:v,lift:auto?max(0,p.y-deck):0,
      line:{side:1,duration:auto?0:1,force:0,travel:0,signal:false,surf:true,len:0,x:p.x,y:p.y,z:p.z},
      boat:false,gullRoll:0,held:auto,release:0,armed:false,blink:0,kick:0,first:0,last:null};
   Object.assign(p,{surf:r,air:true,hooked:true,zip:false,gliding:false,climbing:false,aim:false,sweet:false,dive:false,handTarget:r.line,
      x:MID-way*drift,y:deck+r.lift,z,a:a.a,speed:v,vx:0,vy:0,vz:way*v,bank:0,trick:null,pounce:null,board:null,
      underBridge:null,landing:0,push:0,arcAir:.6,airTime:0});
   if(arrived){
      r.storedSpeed=arrived.speed;r.boost=arrived.boost;r.armed=arrived.armed;
      p.energy=arrived.energy;r.toss=arrived.toss?{...arrived.toss}:null;
      if(arrived.passed){r.pass=r.doors[behind(way,n)];r.tag=arrived.tag}
   }
   info(r,p);
   return r
}
function info(r,p){
   const way=r.way,i=behind(way,r.n),zone=r.zone=valid(i)?r.doors[i]:null;
   r.dist=zone?(zone.z-p.z)*way:-1000;
   r.exit=r.dist+lip;
   const speed=r.ready?r.storedSpeed||0:r.speed;
   r.gold=!!zone&&r.exit<=max(3,speed*.254)&&r.exit>=-max(3.21,speed*.207)&&!r.armed;
   r.turn=zone?clamp(round((zone.lane*post-r.x)*.191),-1,1):0;
   r.near=zone&&abs(zone.lane*post-r.x)<4.8;
   p.sweet=r.line.signal=!!r.gold
}
// Water rises into a takeoff ramp before a crossing ferry. The longitudinal
// footprint covers the bow, mast and stern, not just the vessel's centre.
function above(boats,x,z,lead){
   if(!boats)return 0;
   let d=0;
   for(const b of boats){
      const dz=abs(b.z+b.vz*lead-z),dx=abs(b.x+b.vx*lead-x);
      if(dz>34||dx>19)continue;
      const w=4.93+8.84*abs(sin(b.a)),l=5.96+7.33*abs(cos(b.a));
      const h=blend((w+5.05-dx)/5.05)*blend((l+19.93-dz)/19.93);
      d=max(d,h*10.195)
   }
   return d
}
function height(boats,r,x,z,lead,roll){
   let distance=abs(span(z)-z);
   const rise=above(boats,x,z,lead);
   let pass=blend((distance-10.001)/10.877);
   return min(railLimit(z),deck+(.048*sin(z*.32+r.phase*2.37)+.036*cos(x*.91+z*.079))+max(roll,rise*pass))
}
function launch(r,perfect=false){
   const slow=r.speed<27;
   const span=perfect?1.452:slow?.802:1.025;
   r.toss={age:0,u:0,span,peak:perfect?13.14:slow?3.74:5.09,perfect,side:r.dx>1?1:r.dx< -1?-1:r.n%2?1:-1};
   r.kick=.43;r.recoil=.57;
   if(perfect){r.boost=1.43;r.hop++;r.score+=360}
}
export function runTow(p,r,dt,k,boats,effect){
   const way=r.way;
   r.fleet=boats;
   const {grip,gas,brake,hop,shift}=k;
   const aim=r.zone?r.zone.lane*post-r.x:0;
   // Let either thumb override the helmsman. The release still belongs to
   // the rider, including when the assisted line is enabled mid-crossing.
   const steer=k.steer||(r.assist&&abs(aim)>4.1?Math.sign(aim):0);
   r.phase+=dt;
   if(!r.ready)for(const id of ['flash','warm','blink','recoil','boost','kick','breakTime'])r[id]=max(0,r[id]-dt);
   if(r.done){
      r.show+=dt;
      if(!grip)r.liftOff=true;
      if(r.liftOff&&grip&&r.show>.36)return 'again'
   }else if(r.ready){
      if(grip){r.ready=false;r.held=true;r.speed=max(12,r.storedSpeed||0);r.warm=.441;r.line.duration=0;effect('start')}
   }else{
      r.clock+=dt;
      const letGo=r.held&&!grip;
      if(r.gold&&letGo&&!r.armed){
         r.armed=true;r.flash=.512;r.line.signal=true;effect('ready')
      }
      if(grip&&!r.held&&!r.armed){r.line.duration=0;r.kick=.14;effect('catch')}
      r.held=grip;
      r.release=grip?0:r.release+dt;
      if(shift&&r.boost<=0&&p.energy>.297&&grip){
         r.boost=.816;p.energy=max(0,p.energy-.303);effect('boost')
      }
      if((letGo||hop)&&!r.armed&&!r.toss&&r.kick<=0&&r.speed>16&&r.dist>max(58,r.speed*1.354+17)&&abs(span(p.z)-p.z)>16){
         launch(r,false);effect('hop')
      }
      if(r.toss){
         let j=r.toss;
         j.u=min(1,(j.age+=dt)/j.span);
         if(j.u>=1){effect('land',j);r.toss=null;r.kick=.149;r.salt=1}
      }
      const finish=way*(p.z-bridges[goal(way)]);
      const run=r.boost>0?54.65:!grip&&r.release>1.41&&!r.toss?0:brake?23.5:gas?45.831:35.4;
      const target=r.zone?run:clamp((after-finish)*1.67+1.72,5.43,max(run,34));
      r.speed+=(target-r.speed)*(1-exp(-(target?3.841:3.08)*dt));
      if(r.speed<.15&&!target)r.speed=0;
      r.line.travel+=r.speed*dt;
      p.z+=way*r.speed*dt;
      const dx=steer*(r.toss?19:23.7);
      const targetX=post*clamp(round(r.x/post),-1,1);
      if(!r.zone)r.dx+=(-r.x*5.81-r.dx)*(1-exp(-dt*11.06));
      else if(steer)r.dx+=(dx-r.dx)*(1-exp(-8.81*dt));
      else r.dx+=((targetX-r.x)*4.48-r.dx)*(1-exp(-9.23*dt));
      r.x=clamp(r.x+dt*r.dx,-16.531,16.531);
      if(abs(r.x)>=16.53)r.dx*=.671;
      r.lift=max(0,r.lift-(22+.53*r.speed)*dt);
      info(r,p);
      if(r.zone&&r.dist<=0&&r.pass!==r.zone){
         r.pass=r.zone;r.tag=abs(r.x-r.zone.lane*post)<4.84;
         r.score+=r.tag?242:50;
         if(r.tag){r.blink=.51;effect('tag',r.zone)}
      }
      if(r.zone&&r.exit<=0&&(r.armed||!r.gold)){
         const ok=r.armed,tag=r.tag;
         r.last=r.zone;r.marks[r.zone.i]=1+Number(tag)+2*Number(ok);r.n++;
         r.flash=1.48;r.score+=135;
         if(ok)launch(r,true);
         r.lastTag=tag;r.lastGold=ok;
         effect('pass',{i:r.zone.i,gold:ok,tag,dist:r.line.travel});
         r.armed=r.tag=false;info(r,p)
      }
      if(!r.zone&&way*(p.z-bridges[goal(way)])>=after){
         p.z=bridges[goal(way)]+way*after;
         r.dx=0;r.speed=0;r.done=true;r.show=0;r.held=false;
         r.total=count(r.marks);r.perfect=r.marks.filter(v=>v===4).length;
         r.goldCount=r.marks.filter(v=>v>=3).length;r.tags=r.marks.filter(v=>v===2||v===4).length;
         r.seconds=round(r.clock*1000);
         r.score+=r.total===4?max(0,round(2320-35*r.clock)):0;
         effect('finish',r)
      }
   }
   place(p,r,boats,dt)
}
function place(p,r,boats,dt){
   let way=r.way,j=r.toss,u=j?.u||0,z=p.z,x=MID-way*r.x;
   let roll=j?4*u*(1-u)*j.peak:0;
   // Settle the last landing before the end buoy rather than holding
   // the board at its apex when the player pauses to read a score.
   if(r.done){
      const f=blend(r.show/.47);roll*=1-f;
      if(j)j.u=min(1,u+dt*2.39);
      if(f===1)r.toss=null
   }
   let y=height(boats,r,x,z,0,max(roll,r.lift));
   const cleared=(z-bridges[goal(way)])*way;
   const depart=(bridges[initial(way)]-z)*way;
   r.pad=blend((max(cleared,r.origin==='free'?-1:depart)-18.76)/(after-24.14));
   if(r.pad>0)y+=(quayY-y)*r.pad;
   if(r.done)y=quayY;
   const held=r.ready||(!r.done&&(r.held||r.armed));
   const dry=r.ready||r.done;
   const tilt=clamp(r.dx*.0289,-.54,.54);
   p.bank+=(tilt-p.bank)*(1-exp(-dt*6.66));
   p.a=(way>0?PI:0)+p.bank*.558;
   p.vx=dry?0:(x-p.x)/dt;p.vy=dry||r.warm>=.44?0:clamp((y-p.y)/dt,-63,65);p.vz=way*r.speed;
   p.x=x;p.y=y;p.speed=hypot(p.vx,p.vz);
   r.salt=max(0,r.salt-dt*2.991);
   r.water=clamp((1.91-y)*.619,0,1);
   r.boat=y>1.44&&!r.pad&&!j&&r.lift<=.023;
   p.air=true;p.arcAir=.425;
   const dist=abs(span(z)-z);
   if(dist<10.32&&y<2.5){
      if(!p.underBridge)p.underBridge={z:span(z),from:-way,low:y}
   }else p.underBridge=null;
   p.hooked=held;p.handTarget=held?r.line:null;
   const h=r.line,lead=8.741+2.212*blend((dist-8.6)/10),fz=z+way*lead;
   const fx=x+clamp(-way*r.dx*.214,-4.1,4.1)+sin(r.phase*2.25)*.367;
   const pass=abs(span(fz)-fz),hr=height(boats,r,fx,fz,lead/max(19,r.speed),0);
   let fy=max(hr+2.791,y+1.33+2.43*blend((pass-9.44)/10));
   // Keep the hinge, leading feathers and the tether below both the
   // painted arch and the low crossbeams of the elevated railway.
   fy=min(fy,railLimit(fz)+.883);
   if(pass<19.1)fy=min(fy,crown(fx)-2.56+11.5*blend((pass-11.93)/7.17));
   if(dist<22.3||abs(z-82)<17){
      const wrist=y+1.61;
      for(let i=1;i<11;i++){
         const u=i/11,az=z+(fz-z)*u,dx=abs(az-span(az));
         const top=dx<9.642?crown(x+(fx-x)*u)-1.394:abs(az-82)<4.843?11.26:100;
         if(top<20)fy=min(fy,wrist+(top-wrist)/u)
      }
   }
   fy=max(fy,1.291);
   h.x=fx;h.z=fz;h.y=fy;h.duration+=dt;
   h.len=hypot(fx-x,fy-y-1.34,fz-z)+.078;h.force=min(1,r.speed*.0278);
   r.gullRoll+=(.688*p.bank-r.gullRoll)*(1-exp(-dt*6.23));
   p.energy=min(1,p.energy+.091*dt);p.airTime+=dt
}
export function saveTow(s,r){
   const i=r.dir;
   if(r.total===4){
      s.runs[i]++;s.best[i]=max(s.best[i],r.perfect);
      s.rings[i]=max(s.rings[i],r.tags);s.gold[i]=max(s.gold[i],r.goldCount);
      r.record=r.score>s.high[i];s.high[i]=max(s.high[i],r.score);
      r.fast=!s.speed[i]||r.seconds<s.speed[i];if(r.fast)s.speed[i]=r.seconds
   }
   s.at=null
}

