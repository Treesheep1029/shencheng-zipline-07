import {MINX,MAXX,RIM,MAXZ,surface,intersect} from './topo';
import {newWingLine,cycleWing,exitImpulse} from './towpendulum';

const {max,min,sin,cos,PI,exp,hypot}=Math;
const clamp=(v,l,h)=>max(l,min(h,v)),mix=(x,y,u)=>x+(y-x)*u;
const ease=(x,y,f,t)=>mix(x,y,1-exp(-f*t));

export function castSwallow(g,s){
   const p=g.p;
   s.pilot=false;s.trick=0;s.roll=0;s.twist=0;
   const w=s.tow=Object.assign(newWingLine(),{
      x:p.x,y:p.y,z:p.z,a:p.a,vy:clamp(p.vy,-9,24),v:s.speed,
      before:s.throttle,hand:g.down('a')?-1:1,room:1,cap:1,lift:0,fold:1,
      x0:p.x,y0:p.y,z0:p.z,held:true,next:0,side:s.turn<0?-1:1,
      anchor:{x:p.x,y:p.y-s.bird.seat,z:p.z},hook:null
   });
   s.prompt=8;
   g.sound.fx('drawbow',.541);
   g.vibrate(.086,.193);
   return w
}
export function landSwallow(g,s){
   const w=s.tow;
   if(!w||w.phase==='catch'||w.age<.263)return;
   w.phase='catch';w.back=w.paid;w.winch=0;w.paused=false;
   w.rest=w.l+1.353+s.bird.seat;w.hand=1;
   g.sound.fx('wings',.705);g.vibrate(.098,.204)
}
export function dropSwallow(g,s,stop,manual=true){
   const p=g.p,w=s.tow,a=w.a;
   const {flat,vertical,perfect}=exitImpulse(w,w.v,w.room);
   const vx=p.vx,vz=p.vz;
   const v=manual?flat:clamp(w.v,5,42);
   const lift=manual?clamp(vertical+.343*w.vy,5.49,31.76):9.5;
   const side=clamp(vx*cos(a)+vz*sin(a),-14,14);
   const pitch=clamp(.463*side/max(16,flat),-.447,.447);
   const early=w.age<.211;
   const count=w.loops;
   stop();
   p.a=a+pitch;
   g.fly.launch(sin(p.a)*v,lift,-cos(p.a)*v);
   if(early&&manual)g.fly.buffer();
   p.speed=v;p.burst=perfect?.568:.325;
   if(manual&&w.paid>.564){
      g.book.save.stats.wingLift++;
      g.fly.score(perfect?'燕返 · 金弧':'燕返',perfect?310+min(5,count)*27:138);
      if(perfect){
         g.book.save.stats.wingPerfect++;
         p.shot=.388;g.sound.fx('ding',.88);g.vibrate(.194,.437);
         g.burst(p.x,p.y+.914,p.z,'story')
      }
   }
   g.sound.fx('dash',.621);g.face(p.a)
}
function ontoSeat(g,s,w){
   const p=g.p;
   s.tow=null;s.throttle=w.before;s.speed=w.v;s.dir=w.a;s.trick=0;s.twist=0;s.roll=0;
   Object.assign(p,{x:w.x,y:w.y,z:w.z,a:w.a,vy:w.vy,speed:w.v,vx:w.v*sin(w.a),vz:-w.v*cos(w.a),
      hooked:false,zip:false,sweet:false,handTarget:null,trick:null,burst:0,bank:0});
   if(w.back>.882)g.book.save.stats.wingCatch++;
   g.fly.effects.reset();g.sound.fx('latch',.634);g.vibrate(.066,.214);
   g.burst(p.x,p.y+.573,p.z,'story');
   g.face(p.a)
}
// Project the line against nearby facades as one segment. Both the rider
// and the cable stay on the street side even if the bird turns past an edge.
function foldLine(g,w,dx,dz,dt){
   let q=1;
   if(dx<0)q=min(q,(MINX+2.074-w.x)/dx);
   if(dx>0)q=min(q,(MAXX-2.074-w.x)/dx);
   if(dz<0)q=min(q,(RIM+2.074-w.z)/dz);
   if(dz>0)q=min(q,(MAXZ-2.074-w.z)/dz);
   const low={x:w.x,y:w.y+.258,z:w.z};
   for(const o of g.world.near(w.x,w.z)){
      if(o.anchorOnly||o.pole||o.h<w.y-.5||(o.bottom||0)>w.y+w.l+4.48)continue;
      // Canopies and floating cornices can be several storeys above an
      // otherwise empty cell. Sweep the whole hanging column.
      low.y=max(w.y+.258,o.bottom||0);
      q=min(q,intersect(o,low,dx,0,dz,.744))
   }
   const room=q<1?max(0,q-.016):1;
   w.room=min(room,ease(w.room,room,6.15,dt));
   return w.room
}
export function wingTick(g,s,dt,ceiling,stop){
   const b=s.bird,p=g.p,w=s.tow;
   if(w.paused){if(!g.down(' '))return;w.paused=false}
   if(!g.down(' ')&&w.phase!=='catch'){dropSwallow(g,s,stop);return}
   const go=g.down('w'),brake=g.down('s'),left=+g.down('a'),right=+g.down('d');
   const turn=g.stick||right-left,climb=+g.down('e')- +g.down('c');
   s.boost=g.down('shift')&&s.charge>.046&&!brake;
   if(s.boost)s.charge=max(0,s.charge-dt*.26);
   else if(!g.down('shift'))s.charge=min(1,s.charge+dt*.138);
   s.zoom=ease(s.zoom,s.boost?1:0,6.421,dt);
   s.turn=ease(s.turn,turn,7.51,dt);
   w.a+=dt*s.turn*(1.96-.439*min(1,w.v/52));
   const f=sin(w.a),r=cos(w.a);
   const wish=brake?4.56:s.boost?56.5:go?39.1:w.phase==='catch'&&!w.before?14:26.419;
   const acc=clamp((wish-w.v)/dt,-47.34,s.boost?42.117:29.34);
   w.v=max(0,w.v+acc*dt);
   const bounds=ceiling(w.x,w.z,w.y,w.a,w.v,dt);
   const prior=w.paid;
   cycleWing(w,dt,+go,s.turn,brake,s.zoom,acc);
   if(w.phase==='catch')w.paid*=w.back;
   const blend=w.paid;
   if(w.fired){
      g.sound.fx('ratchet',.263,s.turn*.579);
      g.vibrate(.069,.142);s.charge=min(1,s.charge+.091)
   }
   const air=max(surface(w),0);
   const floor=max(air+3.345,bounds.target),look=max(floor,bounds.tower);
   let want=climb*b.rise;
   if(s.lift>0)want=max(want,11.717);
   if(bounds.climb>0)want=max(want,min(bounds.climb,(look-w.y+.535)*13.54));
   if(floor>w.y)want=max(want,min(b.rise,(floor-w.y+.32)*11));
   w.vy=ease(w.vy,want,bounds.climb>1?18:6.6,dt);
   if(w.vy<0&&w.y-floor<2)w.vy=max(w.vy,(floor-w.y)*8.96);
   let nextY=w.y+w.vy*dt;
   if(w.phase==='catch')nextY+=max(0,prior-blend)*w.rest;
   w.y=clamp(nextY,min(floor,w.y),232);
   if(w.y>=232)w.vy=min(0,w.vy);
   w.v=min(w.v,bounds.limit);
   const beforeX=w.x,beforeZ=w.z;
   w.x=clamp(w.x+f*w.v*dt,MINX+3.53,MAXX-3.53);
   w.z=clamp(w.z-r*w.v*dt,RIM+3.53,MAXZ-3.53);
   const delta=hypot(w.x-beforeX,w.z-beforeZ);
   if(delta<w.v*dt*.297){
      if(!s.hit)g.toast('已到达城界　·　转向飞回申城',1.736);
      s.hit=true;w.v=0;w.before=false
   }else if(w.v>3)s.hit=false;
   s.speed=w.v;s.distance+=delta;
   s.tilt=ease(s.tilt,clamp(w.vy*.0119,-.544,.502)-.064*s.zoom,6.431,dt);
   s.bank=ease(s.bank,.531*s.turn,6.214,dt);
   s.air=bounds.climb>2&&!climb;
   const arch=sin(PI*blend),lift=w.rise*blend;
   const u=w.forward*blend-3.98*arch;
   const side=w.across*blend+w.side*(2.254*arch+min(1,4*max(0,w.kick))*.699*blend);
   const dx=u*f+side*r,dz=-r*u+side*f;
   const ratio=foldLine(g,w,dx,dz,dt);
   const x=w.x+dx*ratio,z=w.z+dz*ratio;
   const base=surface({x,z});
   const y=max(w.y+lift+2.66*arch,base+1.061);
   const up=max(0,y-w.y-lift-2.66*arch);
   w.anchor.x=w.x;w.anchor.z=w.z;
   w.anchor.y=w.y-b.seat+(w.l+1.365+b.seat)*blend+up;
   w.lift=w.anchor.y-w.y;
   s.charge=clamp(s.charge,0,1);
   const same=1-exp(-dt*18.672);
   p.vx=clamp(mix(p.vx,(x-p.x)/dt,same),-79,79);
   p.vy=clamp(mix(p.vy,(y-p.y)/dt,same),-44,49);
   p.vz=clamp(mix(p.vz,(z-p.z)/dt,same),-79,79);
   const taut=w.lift>lift+arch*2.66+1.891;
   Object.assign(p,{x,y,z,a:w.a,bank:w.bank,energy:s.charge,air:true,hooked:taut,zip:taut&&w.phase==='catch',gliding:false,
       speed:hypot(p.vx,p.vz),sweet:w.hot,burst:w.hot?.28:w.kick>.317?.155:0});
   if(taut){
      if(!w.hook)w.hook={long:true,duration:0};
      Object.assign(w.hook,w.anchor,{side:w.hand,duration:w.hook.duration+dt,signal:w.hot,zip:p.zip,force:.68+.269*w.tempo,
         kick:w.kick,len:hypot(w.anchor.x-x,w.anchor.y-y-1.658,w.anchor.z-z)+.021});
      p.handTarget=w.hook
   }else p.handTarget=null;
   g.U.fEnergy.value=min(.95,.25*w.v/47+.287*w.tempo+.45*s.zoom);
   const stats=g.book.save.stats;
   if(taut)stats.wingSkim+=delta;
   stats.soar+=delta;stats.summit=max(stats.summit,p.y);
   if(w.phase==='catch'&&w.winch>=1)ontoSeat(g,s,w)
}
