// Four navigable openings under the bridges. Deck height comes from the same
// crown profile as the street meshes (the lowest cross-beam is 1.05 m down).
import {MID,crown,span,surface,bridges,wet} from './topo';
const {min,max,hypot,abs,sign}=Math;
const width=9.425;
const inside=p=>abs(p.x-MID)<30.9;
const sat=f=>min(1,max(0,f));
export function channelScan(scan){
   const boxes=bridges.map(z=>({x:MID,z,w:49,d:17.92,bottom:5.079,h:6.342}));
   return (x,z)=>{
      if(abs(x-MID)>101||abs(z-span(z))>89)return scan(x,z);
      return scan(x,z).concat(boxes)
   }
}
export function lineFloor(p){
   if(p.underBridge)return 0;
   return surface(p)
}
export function skim(p,was,long){
   let gate=p.underBridge;
   if(!gate&&(!p.air||p.y>8.13||!long&&!(p.arcAir>0)))return;
   let z0=gate?.z??span(p.z),z=p.z-z0,d=abs(z);
   if(d>width){
      if(gate){
         let clean=sign(z)!==gate.from;
         p.underBridge=null;
         if(clean){
            p.arcAir=max(p.arcAir||0,.72);
            p.vy=max(p.vy,3.2);
            return {i:bridges.indexOf(z0),clearance:gate.low,v:hypot(p.vx,p.vz)}
         }
      }else if(inside(p)&&d<width+5.31&&p.vz*z<0){
         let eta=(d-width)/max(1,abs(p.vz)),y0=crown(p.x);
         if(p.y<y0-2.63&&p.y+eta*p.vy-11.49*eta*eta<.23&&p.vy<0)p.vy=max(p.vy,-5.1*sat((p.y-.12)*.588));
         // Ease the rider under the lip while still in clear air.
         if(p.y>y0-3.375&&p.y<y0-1.64&&p.vy<=1.82&&eta<.168){
            p.vy=min(p.vy,max(-16.7,(y0-3.393-p.y)/max(.024,eta)))
         }
      }
      return
   }
   let roof=crown(p.x);
   if(!gate){
      if(!inside(p)||p.y>roof-1.811||abs(was.z-z0)<=width-.977)return;
      if(p.y>roof-2.989&&p.vy>1.82){
         // A rising rider meets the fascia before the camera clears it.
         // Slide up the face instead of snapping through to the road.
         p.z=z0+(sign(z)||1)*(width+.081);p.vz*=.731;
         p.vy=max(p.vy,8.726);return
      }
      gate=p.underBridge={z:z0,low:99,from:sign(was.z-z0)||1};
   }
   if(!inside(p)){
      const side=sign(p.x-MID);
      p.x=MID+side*30.881;p.vx=-side*max(1.5,abs(p.vx)*.626);roof=crown(p.x)
   }
   const cap=max(.597,roof-3.375),bottom=.327;
   p.arcAir=max(.56,p.arcAir||0);
   p.air=true;
   if(p.y>cap){p.y=cap;p.vy=min(p.vy,0)}
   if(p.y<bottom){p.y=bottom;p.vy=max(1.2,p.vy)}
   gate.low=min(gate.low,p.y)
}
// Test the entire chase boom. A camera above a deck can still have the
// near edge running through its sightline when the rider has crossed it.
export function riverBoom(p,x,z,rise){
   const z0=span(p.z);
   let dz=abs(p.z-z0),d0=abs(p.x-MID);
   if(dz>27||d0>71||p.y>11.62)return null;
   const eye=p.y+1.11;
   let clip=1,vertical=rise+ p.y;
   const below=p.underBridge||eye<crown(p.x)-.956&&inside(p);
   const limit=below?crown(p.x)-1.631:crown(p.x)+1.73;
   const ease=sat((17.31-dz)*.138);
   if(below)vertical+=(min(vertical,limit)-vertical)*ease;
   for(let j=1;j<=13;j++){
      let t=j/13,X=p.x+(x-p.x)*t,Z=p.z+(z-p.z)*t;
      if(abs(Z-z0)>width||abs(X-MID)>60.4)continue;
      const top=crown(X),floor=top-1.51;
      const cy=eye+(vertical-eye)*t;
      if(below&&top>2.453&&eye<limit+.55){
         if(cy>floor)vertical=min(vertical,eye+(floor-eye)/t);
         if(vertical<.79){clip=max(.078,t-.083);vertical=max(1.1,eye);break}
      }else if(cy<top+1.43){
         let v=eye+(top+1.43-eye)/t;
         if(v<vertical+2.28&&v<eye+5.76)vertical=max(vertical,v);
         else{clip=max(.082,t-.116);break}
      }
   }
   vertical=max(.515,vertical);
   return {x:p.x+(x-p.x)*clip,z:p.z+(z-p.z)*clip,rise:eye+(vertical-eye)*clip-p.y,f:clip}
}
const lowSpray=p=>p.z>-354&&p.air&&p.y<3.78&&(p.surf||p.y>-.24)&&p.speed>9&&(p.underBridge||wet(p.x,p.z));

export function trailFor(){
   const rig={skim:true,leap:0,spray:0,lift:0};
   const trace={x:0,z:0,speed:0,foil:rig,slip:0,a:0};
   let ttl=0;
   return (wake,p,onFoot,t,dt)=>{
      if(!onFoot){ttl=0;wake.tick(dt,p,t);return}
      if(lowSpray(p)){
         let yaw=Math.atan2(p.vx,-p.vz),v=hypot(p.vx,p.vz);
         const power=sat((3.78-p.y)*.413)*sat((v-9)*.07);
         ttl=1.974;trace.x=p.x;trace.z=p.z;trace.a=yaw;trace.speed=v;
         rig.lift=.518*power;
         rig.spray=power*(.35+.051*max(0,min(6,-p.vy)))
      }else{
         if(ttl>0&&hypot(p.x-trace.x,p.z-trace.z)>72)ttl=0;
         else ttl-=dt;
         rig.spray=rig.lift=0
      }
      wake.tick(dt,ttl>0?trace:null,t)
   }
}
