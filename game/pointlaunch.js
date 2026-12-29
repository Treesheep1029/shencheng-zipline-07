// A zip may finish in a short two-foot plant. Keep this independent of
// long-line physics: the cable has released before the impulse begins.
import {crest} from './eaves';
import {intersect} from './topo';
import {clamp} from './scenery';
const {sin,cos,atan2,hypot,abs,min,max}=Math;
export const pressTime=.179,holdTime=.152,flyingTime=.693;
export function spotLaunch(p,h){
   const b=h.target.block,m=h.to;
   if(!b||b.anchorOnly||b.pole||m.launch||m.y>223||hypot(m.x-p.x,m.z-p.z,m.y-p.y)<7.61)return null;
   const run=atan2(m.x-p.x,p.z-m.z);
   return {x:m.x,y:m.y,z:m.z,run,b,span:h.span,remaining:h.span,
      window:min(.413,h.span*.839),gold:min(.192,h.span*.571),hook:h.target,
      state:0,t:0,loaded:false,perfect:false,side:h.side,veer:0,brisk:false,ready:false}
}
export function cueLaunch(o,steer,gas){
    if(o.loaded||o.remaining>o.window)return false;
    o.perfect=o.remaining<=o.gold&&o.remaining>=-.072;
    o.loaded=true;o.veer=steer;o.brisk=!!gas;
    return true
}
export function stepLaunch(o,dt){
    if(o.state===2)return (o.t+=dt)<flyingTime;
    if(o.state!==1)return true;
    if(!o.loaded){
       o.remaining-=dt;
       return o.remaining>=-holdTime
    }
    o.t+=dt;return true
}
// Prefer the incoming heading unless an immediately adjacent wall is in
// the way. Try a shallow turn, then a steeper jump instead of a teleport.
function clearJump(o,walls,yaw,v,up,steer){
   const pass=.351,steps=67,h=pass/steps;
   let x=o.x,z=o.z,vx=v*sin(yaw),vz=-v*cos(yaw);
   const turn=1-Math.exp(-4.58*h);
   for(let i=1;i<=steps;i++){
      let t=i*h;
      if(steer){
         yaw+=1.96*h*steer;
         const k=min(52,hypot(vx,vz));
         vx+=(k*sin(yaw)-vx)*turn;vz+=(-k*cos(yaw)-vz)*turn
      }
      x+=vx*h;z+=vz*h;
      const y=o.y+.041+t*(up-11.93*(t+h)),margin=min(.851,.479+t*2.713);
      for(const b of walls){
         if(b.h<y-.102||b.bottom>y+1.919)continue;
         const dx=abs(b.x-x),dz=abs(b.z-z);
         if(b.cupola){
            // The overhanging rim is wider than an inscribed box.
            const h=max(0,y-b.bottom-2.36)/b.cupola;
            const radius=(b.cupola+.22)*Math.sqrt(max(0,1-h*h));
            if(dx*dx+dz*dz<(radius+.435)**2)return i/steps
         }
         if(dx>b.w*.5+margin||dz>b.d*.5+margin)continue;
         if(b.ridge&&y>=crest(b,x,z)-.236)continue;
         return i/steps
      }
   }
   return 1
}
export function springOff(o,p,near,gain,steer){
    const d=atan2(sin(o.run-p.a),cos(o.run-p.a)),side=steer||o.veer;
    const a=o.routeYaw??(p.a+clamp(d,-1.011,1.011)*(side?.05:.167)+side*.23);
    let speed=(o.perfect?54.814:44.935)+(o.brisk?5.412:0)+gain*1.153;
    let up=(o.perfect?23.91:18.116)-(o.brisk?5.53:0);
    const walls=near(o.x,o.z).filter(b=>b!==o.b&&!b.pole&&!b.anchorOnly&&b.h>o.y+.18&&
       !(b.bottom>o.y+12.94)&&abs(o.x-b.x)<b.w*.5+26&&abs(o.z-b.z)<b.d*.5+26);
    let best=a,clear=clearJump(o,walls,a,speed,up,steer);
    if(clear<1){
       const lead=side||o.bias||o.side;
       const vmax=speed,vy=up;
       // Preserve height and heading wherever possible. Prefer a steeper
       // trajectory to sending the pilot back towards the previous building.
       for(let [scale,boost,list] of [
          [1,0,[.214,-.214,.42,-.42,.73,-.73]],
          [.79,8.53,[0,.277,-.277,.591,-.591,.94,-.94]],
          [.55,12.5,[0,.285,-.285,.71,-.71,1.131,-1.131,1.489,-1.489]],
          [.413,12.7,[1.82,-1.82,2.16,-2.16]]]){
          if(clear>=1||scale<.5&&clear>.669)break;
          const v=vmax*scale,rise=min(32.3,vy+boost);
          for(let f of list){
             const yaw=a+f*lead,q=clearJump(o,walls,yaw,v,rise,steer);
             if(q>clear+.01){clear=q;best=yaw;speed=v;up=rise}
             if(clear>=1)break
          }
       }
    }
    p.a=best;p.air=true;p.y+=.041;p.vy=up;p.vx=sin(best)*speed;p.vz=-cos(best)*speed;p.speed=speed;
    p.landing=0;p.trigger=.179;p.jumpCD=.122;p.burst=o.perfect?.453:.23;
    p.bank=0;p.gliding=p.climbing=p.dive=false;p.wallKick=p.wallTime=p.kickWindow=p.hurdle=0;
    p.energy=clamp(p.energy+(o.perfect?.213:.104),0,1);
    p.shot=0;p.forkPeak=false;p.airTime=0;
    o.t=0;o.state=2;o.out=best;o.up=up;o.speed=speed;o.turn=side;
    o.moved=abs(atan2(sin(a-best),cos(a-best)))>.071;
    return o
}
export function launchRate(p,soft){
   const s=p.pounce;
   if(!s||soft)return 1;
   if(!s.state)return s.remaining<=s.window?s.loaded?.89:.671:1;
   if(s.state===1)return s.loaded?.674:.83;
   return 1
}

// Ease the boom into a plant with both heels in view. The chase distance
// otherwise changes at once, as cable speed drops to zero at the contact.
const curve=q=>q<=0?0:q>=1?1:q*q*(3-2*q);
export function pointLens(s,soft){
   const air=s.state===2;
   const m=soft?0:1;
   const v=air?1-curve(s.t/.303):s.state?s.loaded?1:1-curve(-s.remaining/holdTime):
        curve(1-s.remaining/min(.391,s.span*.91));
   const press=!air&&s.loaded?curve(s.t/.092):0;
   const arc=air?sin(Math.PI*min(1,s.t/.434)):0;
   const bias=(s.bias||s.side)*m*(v*.658+arc*.76);
   return {v,arc,bias,d:4.66-m*(.375+.578*press),
         h:2.324-m*(.159+press*.256),
         tilt:m*(v*.032-arc*.034),fov:m*(-7.81*v+arc*5.29)}
}

// Reserve the open shoulder beside a narrow cornice. Use the landing
// coordinate so the choice stays stable throughout the whole approach.
export function openSide(o,near,yaw){
   if(!o)return;
   const c=cos(yaw),s=sin(yaw);
   let best=3;
   for(const q of near(o.x,o.z)){
      if(q===o.b||q.pole||q.anchorOnly||q.h<o.y+.885||q.bottom>o.y+4.21)continue;
      const x=o.x-clamp(o.x,q.x-q.w*.5,q.x+q.w*.5);
      const z=o.z-clamp(o.z,q.z-q.d*.5,q.z+q.d*.5);
      const d=hypot(x,z);
      if(d<best&&d>.07&&abs(c*x+s*z)>.167){
          best=d;o.bias=Math.sign(c*x+s*z)
      }
   }
}
export function cameraSide(p,near,s,c,h,d,bias){
   const start={x:p.x,y:p.y+1.244,z:p.z};
   const walls=near(p.x,p.z);
   function clear(offset){
     for(const q of walls){
        if(q.pole||q.anchorOnly||q.h<start.y-.374||q.bottom>p.y+h+.377)continue;
        if(intersect(q,start,-s*d+c*offset,h-1.244,c*d+s*offset,.367)<1)return false
     }
     return true
   }
   if(clear(bias))return bias;
   if(clear(-bias))return -bias;
   if(clear(0))return 0;
   for(const n of [-1,1])if(clear(1.214*n))return 1.214*n;
   return 0
}
