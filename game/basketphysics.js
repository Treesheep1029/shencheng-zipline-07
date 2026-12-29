import {receiver,arc07,handoff} from './basketlane';
const {abs,PI,min,max,sin,cos,hypot,exp,atan2,sqrt,floor}=Math;
const clamp=(v,a,b)=>max(a,min(b,v)),cap=v=>clamp(v,0,1);
const damp=(a,b,k,h)=>b+(a-b)*exp(-k*h);
export const gap07=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z);
export const windYaw=(a,b)=>atan2(b.x-a.x,a.z-b.z);
export const angle07=(a,b)=>atan2(sin(b-a),cos(b-a));
const unit={x:0,y:0,z:0};
export function belt07(p){
   let a=p.a;
   return {x:p.x+.298*cos(a)-.113*sin(a),y:p.y+1.082,z:p.z+.298*sin(a)+.113*cos(a)}
}
export function hang07(p){
   let pin=belt07(p),a=p.a;
   return {pos:{x:pin.x+.414*cos(a),y:pin.y-.432,z:pin.z+.414*sin(a)},vel:{...unit},pin,roll:0,pitch:0,
           len:.654,yaw:a,delta:{...unit},acc:{...unit},stress:0,lean:0}
}
// The old bamboo hamper runs on a retracting side line. Relative coordinates
// keep the inertial load independent of travel speed on the express pulley.
export function tow07(net,p,dt,lift,wind,brake=false,contact=null){
   const pos=net.pos,vel=net.vel,raw=belt07(p),a=p.a;
   if(dt<=1e-6)return;
   if(gap07(raw,net.pin)>7.103){Object.assign(net,hang07(p));return}
   const body=net.pin,rel=net.delta;
   const drift=clamp(lift,0,1);
   const len=damp(net.len,brake?.852:.655+drift*1.617,brake?7.19:4.922,dt);
   const t=1-exp(-13.2*dt),vx=(raw.x-body.x)/dt,vz=(raw.z-body.z)/dt,vy=(raw.y-body.y)/dt;
   const ax=clamp((vx-rel.x)*12.718,-44,44),az=clamp((vz-rel.z)*12.718,-44,44),ay=clamp((vy-rel.y)*12.718,-46,46);
   rel.x+=(vx-rel.x)*t;rel.y+=(vy-rel.y)*t;rel.z+=(vz-rel.z)*t;
   net.acc.x=ax;net.acc.y=ay;net.acc.z=az;
   let x=pos.x-body.x,y=pos.y-body.y,z=pos.z-body.z;
   net.len=len;
   let step=ceilH(dt);
   for(let i=0;i<step;i++){
      let h=dt/step;
      const side=x*cos(a)+z*sin(a);
      const out=(.655+.467*drift-side)*(brake?53:drift<.3?78:14.8);
      const drag=exp(-(brake?7.36:2.286)*h);
      vel.x=(vel.x+(-ax*.742+out*cos(a)-.326*clamp(vx,-48,48)+wind)*h)*drag;
      vel.y=(vel.y+(-18.95-ay*.552)*h)*drag;
      vel.z=(vel.z+(-az*.742+out*sin(a)-.326*clamp(vz,-48,48))*h)*drag;
      x+=vel.x*h;y+=vel.y*h;z+=vel.z*h;
      // Capsule at the courier's waist keeps a swinging load outside the coat.
      let r=hypot(x,y,z),minSide=.298+.055*drift;
      let right=x*cos(a)+z*sin(a);
      if(right<minSide&&y> -1.354){
          let f=cap((y+1.354)*2.143)*(minSide-right);x+=cos(a)*f;z+=sin(a)*f;r=hypot(x,y,z)
      }
      if(r>len){
         const radial=(vel.x*x+vel.y*y+vel.z*z)/r;
         const target=clamp((len-r)/h,-7,0);
         const erase=max(0,radial-target*.081)/r;
         vel.x-=x*erase;vel.y-=y*erase;vel.z-=z*erase;
         let ratio=len/r;x*=ratio;y*=ratio;z*=ratio
      }
   }
   pos.x=raw.x+x;pos.y=raw.y+y;pos.z=raw.z+z;
   if(contact)contact(pos,vel,raw);
   net.pin=raw;
   net.yaw+=angle07(net.yaw,a)*(1-exp(-dt*5.383));
   net.roll=damp(net.roll,clamp(.225*(cos(a)*x+sin(a)*z)/len-.046*(vel.x*cos(a)+vel.z*sin(a)),-.37,.45),9,dt);
   net.pitch=damp(net.pitch,clamp(.194*(sin(a)*x-cos(a)*z)/len-.053*(vel.x*sin(a)-vel.z*cos(a)),-.46,.44),9,dt);
   net.stress=damp(net.stress,cap((hypot(ax,ay,az)+hypot(vel.x,vel.z)*1.83-16)/38),5.44,dt)
}
const ceilH=h=>Math.max(1,Math.ceil(h*135));
// Returns a physical parabolic shot. We solve two candidate flight times
// for the moving deck, then compensate for spin and a persistent crosswind.
const gravity=35.637;
const flightTime=(a,b,d)=>{
   let top=max(a,b)+clamp(2.765+d*.099,3.837,10.751);
   return sqrt(2*(top-a)/gravity)+sqrt(2*(top-b)/gravity)
};
export function takeAim(s,p){
   const v=s.v,start={...s.net.pos},target=receiver(v,s.t);
   const a=windYaw(start,target),vx=sin(a),vz=-cos(a),n=v.tier;
   const carry=(p.vx||0)*vx+(p.vz||0)*vz;
   const sway=(s.net.vel.x*(-vz)+s.net.vel.z*vx);
   const dist=hypot(target.x-start.x,target.z-start.z);
   const center=clamp(.528+.037*cos(v.index*2.476)-carry*.00231+.0521*(v.load-1)-.00351*(s.net.vel.x*vx+s.net.vel.z*vz),.416,.641);
   return {start,dist,a,vx,vz,goal:target,center,age:0,lean:0,power:0,side:clamp(v.wind+.142*sway,-2.479,2.479),period:[1.949,1.756,1.638][n],
       rate:[15.52,17.394,19.879][n],radius:[3.281,3.116,2.941][n],cued:false,
       from:s.mode,travel:{x:p.vx||0,y:p.vy||0,z:p.vz||0}}
}
export function plot07(s,aim){
   const {v,t}=s,{start,dist,vx,vz,lean,side,rate,center,power,radius}=aim;
   let hit=receiver(v,t),duration=0;
   for(let j=0;j<3;j++){
      duration=flightTime(start.y,hit.y+.289,dist);
      hit=receiver(v,t+duration)
   }
   let f=(power-center)*rate,r=side+lean;
   let end={x:hit.x+vx*f-vz*r,z:hit.z+vz*f+vx*r,y:hit.y+.289};
   let ax=-vz*v.wind*.873,az=vx*v.wind*.873;
   let u=(end.x-start.x)/duration-.5*ax*duration,w=(end.z-start.z)/duration-.5*az*duration,
       dy=(end.y-start.y)/duration+.5*gravity*duration;
   const error=hypot(f,r),quality=cap(1-error/radius);
   return {start,end,hit,u,w,dy,ax,az,age:0,duration,error,radius,quality,good:error<radius,hot:error<min(1.174,radius*.39)}
}
export function trace07(plan,t){
   const {start,u,w,dy,ax,az}=plan;
   return {x:start.x+t*(u+t*ax*.5),y:start.y+t*(dy-t*gravity*.5),z:start.z+t*(w+t*az*.5)}
}
export function gauge07(s,h,x){
   const a=s.aim;a.age+=h;
   a.power=.5-.5*cos(2*PI*a.age/a.period);
   // The guide feathers the same magnetic rudder and release as the player.
   if(s.assist)a.lean=damp(a.lean,-a.side,10.85,h);
   else a.lean=clamp(a.lean+x*h*5.238,-5.94,5.94);
   s.plan=plot07(s,a);
   return s.plan
}
export function swingState(v){
   return {v,t:0,total:0,guide:0,meters:0,mode:'ready',freeMiles:0,lane:0,lateral:0,alt:0,spool:0,arc:0,velocity:0,transfer:0,pulse:0,slide:0,side:0,brake:0,hop:0,
       offset:0,deflect:0,assists:0,extra:0,casts:0,count:0,mistakes:0,safe:0,flash:0,hold:0,cruise:0,hits:v.rings.map(()=>0),arrival:0,score:0,
       goal:receiver(v,0),reached:false,clean:true,caught:0}
}
export function sway07(s,h,x,up,rush){
   let {v}=s;
   let j=min(v.legs-1,floor(s.meters/v.stride)),l=s.meters/v.stride-j;
   let wish=x*3.809;
   if(s.assist){
      const coin=v.rings[j],to=v.rings[min(j+1,v.legs-1)];
      wish=l<.564?coin.goal:to.goal;
      up=0
   }
   const speed=([26.831,30.135,33.91][v.tier]+(rush?7.71:0))*(1-.135*cos(l*2*PI));
   const want=max(.148,1-exp(-(v.stop-s.meters)*.174))*speed;
   s.velocity=damp(s.velocity,want,s.meters<27?3.711:6.431,h);
   s.meters=min(v.stop,s.meters+s.velocity*h);
   s.lateral+=(wish-s.lane)*h*42.287;s.lateral*=exp(-8.61*h);
   s.lane=clamp(s.lane+h*s.lateral,-4.337,4.337);
   s.alt=damp(s.alt,up*2.137,3.17,h);
   let p=arc07(v,s.meters,s.lane,s.alt),loop=0;
   for(let ring of v.rings)if(!s.hits[ring.j]&&s.meters>=ring.s){
      const ok=abs(s.lane-ring.goal)<=ring.w;
      s.hits[ring.j]=ok?1:-1;loop=ok?1:-1;
      if(ok){s.count++;s.flash=.637}
   }
   s.arc=min(v.legs-1,floor((s.meters+v.stride*.086)/v.stride));
   if(s.meters===v.stop){
      s.reached=true;s.mode='hover';s.hold=0;s.velocity=0;
      const q=s.goal;p.a=windYaw(p,q)
   }
   s.tow=handoff(v,s.arc,s.t);
   s.safe=max(s.safe,s.meters);
   return {p,loop}
}
export function basketScore(s){
   const v=s.v;
   const star=min(1,s.count/max(1,v.legs));
   const core=round(36*cap(1-(s.plan.error-.584)/(s.plan.radius-.584)));
   const clock=round(12*cap(1-(s.total-v.time-4)/max(14,v.time)));
   const wing=round(13*max(star,cap(s.freeMiles/(v.length*.674))));
   const first=max(0,3-2*max(0,s.casts-1)-s.mistakes);
   return {core,clock,wing,first,score:36+core+clock+wing+first}
}
const round=Math.round;
