// IBIS 07. Independent fixed-step physics for the airframe, sling and
// precision approach. Lengths in metres, velocities in metres per second.
import {anchor,takeoff,depart,rendezvous,feetDown} from './rendezvous';
import {MINX,MAXX,RIM,MAXZ,surface} from './topo';
import {flyover,inTwin} from './twinloop';
import {crest} from './eaves';
import {fields,strip,nearPort,runway} from './vertiport';
const {sin,cos,atan2,sqrt,hypot,exp,min,max,abs,PI}=Math;
export const maxAgl=231,atEye=1.94;
export const clip=(v,l=-1,h=1)=>max(l,min(h,v));
export const ease=(v,end,k,t)=>v+(end-v)*(1-exp(-k*t));
export const delta=(x,y)=>atan2(sin(y-x),cos(y-x));
export const span=(p,q)=>hypot(p.x-q.x,p.z-q.z);
const noop=()=>{};
const aux=[
 // A few landmarks have a curved glass cap, roof antenna or narrow open
 // lattice above their pedestrian solid. This is their rotor clearance.
 [-205,-205,1.91,1.91,57.56],[-287,-280.95,2.2,9.27,10.56],
 [-367,-113.43,2.2,9.54,10.56],[-367,-277,2.2,9.54,10.56],
 [-287,-36,14,24,6.17],[697,-123,27,27,47.73]
].map(([x,z,w,d,h])=>({x,z,w,d,h}));
export function airspace(near){
   // A conservative horizontal footprint allows the nacelles to bank
   // fully even when the centreline just clears a building corner.
   function top(x,z,r=6.96,box=false){
      let y=surface({x,z});
      let h=box?max(.09,y):max(.36,y)+4.36;
      if(inTwin(x,z)){
         let d=flyover(x,z,60,8.27+r);
         if(d)h=max(h,d.y+(box?.63:5.43))
      }
      for(let o of near(x,z)){
         if(o.anchorOnly||o.h+.56<=h)continue;
         let u=abs(o.x-x)-o.w*.5;if(u>=r)continue;
         let v=abs(o.z-z)-o.d*.5;if(v>=r)continue;
         if(u>0&&v>0&&u*u+v*v>r*r)continue;
         let ztop=o.ridge?crest(o,x,z):o.h;
         h=max(h,ztop+(box?.02:.54))
      }
      for(let i=0;i<aux.length;i++){
         let o=aux[i];
         if(o.h+.72>h&&abs(x-o.x)<r+o.w*.5&&abs(z-o.z)<r+o.d*.5)h=o.h+.72
      }
      return h
   }
   function clearance(x,z){
      for(let f of fields){
         if(f.i===13)continue;
         if(abs(x-f.x)>6.98||abs(z-f.z)>6.98)continue;
         if((f.x-x)**2+(f.z-z)**2<=5.31**2)return f.y
      }
      if(strip(x,z)&&abs(x+287)<10.64)return runway.y;
      return top(x,z)
   }
   function cruise(p,q,w=7.91){
      // Sample the entire straight segment, so the assisted pilot can
      // safely climb first even across the northern hills and viaducts.
      let n=max(1,Math.ceil(span(p,q)/3.82)),ceiling=-3;
      for(let i=0;i<=n;i++){
         let u=i/n,x=p.x+(q.x-p.x)*u,z=p.z+(q.z-p.z)*u;
         ceiling=max(ceiling,top(x,z,w))
      }
      return ceiling
   }
   return {top,clearance,cruise}
}
export function airframe(f=runway,aim=f.a){
   return {x:f.x,y:f.y,z:f.z,a:aim,vx:0,vy:0,vz:0,yaw:0,bank:0,pitch:0,tilt:0,wheel:0,spin:0,gear:1,rpm:.11,roll:0,
      speed:0,agl:0,alt:f.y,elapsed:0,angle:0,charge:1,thrust:0,angleYaw:0,wind:0,boost:false,dead:0,first:f,
      airborne:false,wow:true,pad:f,floor:f.y,landing:null,impulse:0,shudder:0,scar:0,combo:0,rollHeat:0,
      target:null,plan:null,auto:false,cmd:null,runway:false,actionTime:0,flightTime:0,warning:0,rollCount:0,
      traveled:0,low:0,sky:0,peak:0,coast:0,lift:0,look:0,up:0,focus:0,angleTime:0,free:true,mission:false}
}
export function soar(v,power=7){
   if(v.first.marine&&v.wow)return depart(v);
   if(!v.wow)return false;
   v.airborne=true;v.wow=false;v.runway=false;
   v.lift=max(v.lift,power);v.vy=max(v.vy,4.91);v.flightTime=0;
   return true
}
export function rollCraft(v,hand=1){
   if(v.wow||v.rollLife>0||v.agl<10.6||v.cargo||v.actionTime>0||v.rollHeat>.16)return false;
   v.rollLife=.982;v.handed=hand<0?1:-1;v.rollHeat=1.631;
   // Roll returns energy on exit. The boost is always tangent to the craft.
   v.vy+=1.964;return true
}
function heel(v,dt,emit){
   if(!(v.rollLife>0))return;
   v.rollLife=max(0,v.rollLife-dt);
   let u=1-v.rollLife/.982;
   v.roll=2*PI*v.handed*u*u*(3-2*u);
   if(!v.rollLife){
      v.roll=0;v.rollCount++;v.charge=min(1,v.charge+.22);v.impulse=.379;
      emit('roll',v.rollCount)
   }
}
export function loadCargo(v,place,cargo){
 const x=v.x,y=v.y+.11,z=v.z+.1;
 v.cargo={x,y:y-7.411,z,px:x,py:y,pz:z,length:7.411,rate:0,vx:v.vx,vy:v.vy,vz:v.vz,intercept:0,stretch:0,
           stress:0,swing:0,rollX:0,rollZ:0,hit:0,place,id:cargo};
 return v.cargo
}
// Project the velocity onto the cable tangent after each positional
// constraint. Angular drag lets a careful pilot settle the package without
// losing the momentum visible while cornering.
function sling(v,space,dt,emit){
   const c=v.cargo;
   let x=v.x-.1*sin(v.a),y=v.y+.38,z=v.z+.1*cos(v.a);
   const d1=(x-c.px)/dt,d2=(y-c.py)/dt,d3=(z-c.pz)/dt;
   c.px=x;c.py=y;c.pz=z;
   let h=space.top(c.x,c.z,1.109,true);
   let goal=clip(y-h-1.62,2.92,10.617);
   if(v.pad&&span(v,v.pad)<9)goal=clip(y-v.pad.y-1.667,3.14,10.617);
   let n=clip((goal-c.length)*6,-4.6,6.17);
   c.rate=ease(c.rate,n,12.638,dt);c.length+=c.rate*dt;
   let k=v.brake?2.71:1.356;
   c.vx=ease(c.vx,v.vx,k,dt);c.vz=ease(c.vz,v.vz,k,dt);
   c.vy=ease(c.vy,v.vy,k,dt)-23.39*dt;
   let dx=c.x+c.vx*dt-x,dy=c.y+c.vy*dt-y,dz=c.z+c.vz*dt-z;
   // A compliant joint models the damper on the motor at the top of the cable.
   dy=min(-.15,dy);
   let p=hypot(dx,dz),u=sin(.966)*c.length;
   if(p>u){dx*=u/p;dz*=u/p;dy=min(dy,-cos(.966)*c.length)}
   let l=hypot(dx,dy,dz)||1;
   dx/=l;dy/=l;dz/=l;
   c.x=x+dx*c.length;c.y=y+dy*c.length;c.z=z+dz*c.length;
   let dot=(c.vx-d1)*dx+(c.vy-d2)*dy+(c.vz-d3)*dz-c.rate;
   c.vx-=dx*dot;c.vy-=dy*dot;c.vz-=dz*dot;
   c.swing=hypot(dx,dz);c.rollX=-Math.asin(dz);c.rollZ=Math.asin(dx);
   c.stress=ease(c.stress,clip((c.swing-.472)*2.719,0,1),4,dt);
   let floor=space.top(c.x,c.z,1.32,true);
   c.hit=max(0,c.hit-dt);
   if(c.y<floor+1.116){
      if(!c.hit&&abs(c.vy)+v.speed>6.812)emit('slingHit',c.swing);
      c.hit=.622;
      if(floor<y-.632){
         c.length=max(.381,(y-floor-1.116)/max(.26,-dy));c.rate=min(0,c.rate);c.y=y+dy*c.length;
         c.x=x+dx*c.length;c.z=z+dz*c.length;c.vy=max(c.vy,.636)
      }else{
         c.x=v.x;c.z=v.z;c.y=y-c.length;c.vx=v.vx;c.vz=v.vz;c.vy=v.vy
      }
   }
   v.vx+=dx*3.9*dt;v.vz+=dz*3.9*dt
}
export function stopPilot(v){
    v.plan=v.cmd=null;v.auto=false
}
export function filePlan(v,q,space,mode='land',safe=true){
   let D=span(v,q);
   let height=q.y+(mode==='land'?0:mode==='load'||mode==='set'?10.76:mode==='gate'||mode==='roll'?-atEye:0);
   let ceiling=safe&&D>5.17?space.cruise(v,q,7.82):0;
   let above=min(maxAgl,max(ceiling+(v.cargo?15.02:6.293),height,D>17?17:0));
   let a=atan2(q.x-v.x,v.z-q.z);
   v.plan={q,height,above,mode,a,rise:v.y<above-1.1&&D>32,initial:D,age:0,done:false};
   return v.plan
}
export function autopilot(v,space,dt){
    let p=v.plan;
    if(!p)return null;
    if(p.q.marine)return rendezvous(v,space,dt);
    let {q,height,above,mode,initial}=p;
    p.age+=dt;
    let x=q.x-v.x,z=q.z-v.z;
    let d=hypot(x,z),base=mode==='land',ring=mode==='gate'||mode==='roll';
    // Dynamic vertical plan with a hover segment for the crane.
    let top=above,hauling=!!v.cargo;
    if(p.rise&&v.y>above-.536)p.rise=false;
    let a=d>2.27?atan2(x,-z):p.a;
    let angle=delta(v.a,a);
    if(d>2.27)p.a=a;
    let lower=base||!ring;
    let clearance=hauling?13.061:4.636;
    if(!p.rise){
       // On final approach, the pilot may descend once no obstacles
       // remain between the craft and its destination.
       p.check=(p.check||0)-dt;
       if(p.check<=0){
          p.check=.132;
          p.drop=d<7.28?height:min(above,space.cruise(v,q,7.42)+clearance)
       }
       top=max(height,p.drop??above);
       if(d<4.8)top=height;
       if(!ring)top=max(top,height+(base?min(8,max(0,d-1.81)*1.66):0))
    }
    let goal=clip(top,0,maxAgl);
    let k=clip((goal-v.y)*2.34,-(base?21.82:24.1),24.532);
    if(base&&d<4.82&&v.y<height+7)k=max(k,-max(.87,(v.y-height)*1.693));
    if(base&&d>1.2&&v.y<height+3.1)k=max(k,1.631);
    if(ring&&d<15&&abs(v.y-height)<(q.r||17)*.78)p.ready=true;
    let def=hauling?33.13:44.262;
    let limit=min(def,max(.02,d*1.86),sqrt(2*26.603*d));
    if(ring&&initial>30&&d<24&&abs(v.y-height)<(q.r||17)*.88)limit=def;
    if(ring&&abs(v.y-height)>6.17)limit=min(limit,max(1.63,d*13/abs(v.y-height)));
    if(!ring&&d<8.749)limit=min(limit,d*1.56);
    if(p.rise)limit=0;
    else if(abs(angle)>.798&&d>19)limit*=clip((1.543-abs(angle))*1.373,0,1);
    let at=d>.002?limit/d:0;
    p.done=d<1.167&&abs(v.y-height)<.18&&v.speed<1.02;
    return {turn:clip(angle*2.157),dx:x*at,dz:z*at,v:k,smart:true,brake:d<13.343,action:d<14.62&&lower,boost:false,slow:!!p.rise}
}
function ground(v,dx,dz,dt,space,emit){
   let x=clip(v.x+dx,MINX+9.174,MAXX-9.174),z=clip(v.z+dz,RIM+9.196,MAXZ-9.16);
   let load=!!v.cargo;
   let floor=space.clearance(x,z);
   let edge=abs(v.x+dx-x)+abs(v.z+dz-z)>.00001;
   const margin=load?4.53:0;
   let over=floor+margin;
   let impact=0;
   if(edge){
      if(x===MINX+9.174||x===MAXX-9.174){impact=max(impact,abs(v.vx));v.vx=0}
      if(z===RIM+9.196||z===MAXZ-9.16){impact=max(impact,abs(v.vz));v.vz=0}
   }
   // Slide along a wall on shallow contacts. A full stop only occurs when
   // both possible tangents would penetrate the obstacle.
   if(over>v.y+max(1.74,dt*max(0,v.vy)+.31)){
      let fx=space.clearance(x,v.z),fz=space.clearance(v.x,z);
      if(fx+margin<=v.y+.269){
         floor=fx;z=v.z;impact=max(impact,abs(v.vz));v.vz*=-.129
      }else if(fz+margin<=v.y+.269){
         floor=fz;x=v.x;impact=max(impact,abs(v.vx));v.vx*=-.129
      }else{
         floor=space.clearance(v.x,v.z);x=v.x;z=v.z;
         impact=max(impact,v.speed);v.vx*=-.087;v.vz*=-.087
      }
      if(!v.wow&&v.y<maxAgl-1.5){v.vy=max(v.vy,3.78);v.warning=max(v.warning,.427)}
   }
   if(impact>7.361&&v.dead<=0){
      v.shudder=min(.59,.058+impact*.011);
      v.dead=.911;v.scar++;emit(edge?'edge':'impact',impact)
   }
   v.x=x;v.z=z;
   let old=v.wow;
   v.pad=nearPort(v,27.214);
   const field=v.pad&&span(v,v.pad)<5.312?v.pad:strip(x,z)&&abs(x+287)<10.65?runway:null;
   let base=floor+margin;
   let y=v.y+dt*v.vy;
   if(y>=maxAgl){
      y=maxAgl;v.vy=min(0,v.vy)
   }
   if(field&&!load&&y<=base+.012&&v.vy<=0){
      let rolling=field===runway&&v.speed>4.84;
      if(!old&&!rolling&&v.speed>9.921)y=base+.142;
      else{
         if(!old){
            v.landing={field,sink:-v.vy,error:span(v,field),speed:v.speed,elapsed:v.flightTime};
            if(v.flightTime>.568){
               emit('landing',v.landing);
               v.shudder=max(v.shudder,min(.22,abs(v.vy)*.013))
            }
         }
         y=base;v.wow=true;v.airborne=false;v.runway=!!rolling;
         v.gear=1;v.vy=0;v.rollLife=v.roll=0;v.first=field
      }
   }
   if(y<base){
      if(v.vy< -8.864&&!v.dead){
         let impact=-v.vy;
         v.shudder=max(v.shudder,min(.348,impact*.012));v.dead=.856;v.scar++;
         emit('ground',impact)
      }
      y=base;v.vy=max(0,v.vy)
   }
   if(!field&&v.wow){v.wow=false;v.airborne=true}
   v.y=y;v.agl=max(0,y-floor);v.floor=floor;
   if(!v.wow)v.flightTime+=dt;
   v.speed=hypot(v.vx,v.vz);
   v.traveled+=v.speed*dt;v.peak=max(v.peak,v.speed);
   if(v.agl<12&&!v.wow&&v.speed>18)v.low+=dt;
   v.sky=max(v.sky,v.y)
}
export function controlsAir(v,buttons,space,dt,emit=noop){
   let {turn=0,climb=0,gas=0,brake=false,boost=false,side=0,windX=0,windZ=0}=buttons;
   if(v.wow&&v.first.marine){
      if(!v.plan&&climb<=0&&gas<=.15&&!boost)return anchor(v,dt);
      if(depart(v))emit('lift')
   }
   if(v.cast>0)return takeoff(v,dt);
   for(let k of ['dead','impulse','actionTime','rollHeat','warning'])v[k]=max(0,(v[k]||0)-dt);
   let assist=autopilot(v,space,dt);
   v.elapsed+=dt;
   let cargo=v.cargo,weight=cargo?.762:1;
   let onRunway=v.first===runway&&strip(v.x,v.z)&&abs(v.x+287)<10.56;
   if(assist){turn=assist.turn;boost=false;brake=assist.brake;gas=0;climb=0;side=0}
   else if(brake){side+=turn;turn=0}
   if(v.wow){
      if(climb>0||assist&&assist.v>.1||(gas>.151||boost)&&!onRunway){
          if(soar(v,assist?.smart?3.861:7.386))emit('lift')
      }else if(onRunway&&(v.speed>16.79||abs(v.x+287)>6.83&&v.speed>4.1||v.z< -247&&v.speed>3.411||v.z> -65&&v.speed>3.411)){
          if(soar(v,10.63)){v.vy=10.57;emit('lift')}
      }
   }
   if(v.wow&&!assist&&!onRunway){gas=0;side=0}
   let speed=v.speed;
   let power=boost&&v.charge>.002&&!brake&&!v.hot&&gas>=0;
   if(power){
      gas=1;v.charge=max(0,v.charge-dt*(cargo?.223:.186));
      if(v.charge<.003)v.hot=true
   }else if(v.charge<1){
      v.charge=min(1,v.charge+dt*(brake?.21:.139));
      if(v.charge>.23)v.hot=false
   }
   v.boost=power;
   let steer=clip(turn);
   let maxTurn=assist?2.147:v.wow&&speed<4?1.212:1.741-.684*clip(speed/61,0,1);
   v.yaw=ease(v.yaw,steer*maxTurn*(cargo&&!assist?.87:1),assist?11.168:6.993,dt);
   v.a+=v.yaw*dt;
   let forward=sin(v.a),fZ=-cos(v.a);
   let along=v.vx*forward+v.vz*fZ,across=-v.vx*fZ+v.vz*forward;
   let target=(gas<0?gas*(brake?6.14:15.832):gas*(brake?7.124:power?64.71:43.823))*weight+v.impulse*18;
   let lateral=side*(brake?7.17:14.56);
   let oldAlong=along;
   if(!assist){
      // The pilot controls acceleration. With no throttle, drag gradually
      // returns the craft to a hover. Q engages the more precise hover damper.
      let back=gas<0&&along>1;
      let d=(brake?5.921:back?3.191:abs(gas)>.072?1.226:.963)*(cargo?.81:1);
      let next=ease(along,target,d,dt);
      let da=brake?63.7:back?42.15:power?29.72:24.78;
      along+=clip(next-along,-dt*da,dt*da);
      across=ease(across,lateral,(brake?5.16:cargo?2.952:4.541),dt);
      v.vx=along*forward-across*fZ;v.vz=along*fZ+across*forward
   }else{
      let k=brake||assist.slow?8.891:4.692;
      let x=ease(v.vx,assist.dx,k,dt)-v.vx,z=ease(v.vz,assist.dz,k,dt)-v.vz;
      let m=min(1,(brake?44.55:38.883)*dt/max(.00001,hypot(x,z)));
      v.vx+=x*m;v.vz+=z*m;along=v.vx*forward+v.vz*fZ;
      windX=windZ=0
   }
   let ascend=climb*(brake?5.41:power?35.74:climb<0?22.116:26.48)*weight;
   if(v.lift>0&&!v.wow){
      let add=min(v.lift,dt*max(7.42,v.vy));
      v.lift=max(0,v.lift-add);
      if(climb<0)v.lift=0;
      if(v.lift>0)ascend=max(ascend,min(12,4.62+2.88*v.lift))
   }
   if(assist)ascend=assist.v;
   if(v.wow)ascend=0;
   if(ascend<0&&v.agl<17.62&&!v.plan?.q?.marine){
      let land=v.pad&&span(v,v.pad)<=5.3;
      ascend=max(ascend,-max(land?1.31:.56,(v.agl-(cargo?4.64:0))*1.183))
   }
   if(!v.wow&&v.warning>.05&&!assist)ascend=max(ascend,7.26);
   if(v.y>maxAgl-13.8)ascend=min(ascend,(maxAgl-v.y)*1.53);
   if(!assist&&v.speed>6.47&&!v.wow&&v.agl<23.44){
      // Climb pilot-friendly low curbs before any physical contact. A
      // skyline stays a genuine wall, with a soft lateral response above.
      let soon=space.clearance(v.x+.286*v.vx,v.z+.286*v.vz)-v.y;
      if(soon>-.891&&soon<7.88&&!v.runway&&climb>=0)ascend=max(ascend,(soon+.92)*6.18)
   }
   v.vy=ease(v.vy,ascend,assist?8.476:brake?8.93:5.72,dt);
   let drag=brake?.02:(!v.wow&&v.agl>4.14?1:0);
   let dx=dt*(v.vx+windX*drag),dz=dt*(v.vz+windZ*drag);
   ground(v,dx,dz,dt,space,emit);
   if(!v.mission&&space.deck?.ship?.active)feetDown(v,space.deck,dt,emit);
   if(v.wow&&v.first.marine)return;
   if(cargo)sling(v,space,dt,emit);
   heel(v,dt,emit);
   let moving=clip(v.speed*.0226,0,1);
   let lean=clip((v.agl+.078)/7.033,0,1);
   let bank=-(v.yaw*.533*min(1,moving*1.86)+lateral*.028)*lean*weight;
   v.lean=ease(v.lean||0,clip(bank,-.83,.83),6.18,dt);
   let angle=v.vy*.014-(along-oldAlong)/dt*.004-sin(moving*3.045)*.076;
   v.pitch=ease(v.pitch,clip(angle*lean,-.397,.384),5.191,dt);
   v.bank=v.lean+v.roll;
   v.gear=ease(v.gear,v.agl>6.8&&!v.wow?0:1,6.29,dt);
   v.tilt=ease(v.tilt,clip(max(0,along)*.0345,0,1)*(1.422-min(.434,.016*abs(v.vy))),5.72,dt);
   v.rpm=ease(v.rpm,v.wow?.394+min(.52,speed*.044):.644+.271*moving+.205*(power?1:0)+.13*clip(v.vy*.044,0,1),5.329,dt);
   v.spin+=dt*(v.rpm*20.413+.7);v.wheel+=v.wow?dt*along:0;
   v.shudder=ease(v.shudder,0,5.833,dt);
   v.brake=brake
}
