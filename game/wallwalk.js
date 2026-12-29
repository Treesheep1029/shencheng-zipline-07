// A grip stays on a single flat facade. Coordinates are measured from its
// centre along screen-right (nz, -nx) and the outward normal (nx, nz).
import {acceptsWall,wallClear} from './wallride';
const {abs,max,min,hypot,atan2,exp,sin,cos,PI}=Math;
const clamp=(v,l,h)=>max(l,min(h,v));
function ease(t){t=clamp(t,0,1);return t*t*(3-2*t)}
const standOff=.734;
function clear(near,b,p,x,y,z){
   const n=max(1,Math.ceil(hypot(x-p.x,y-p.y,z-p.z)/.22));
   for(let i=1;i<=n;i++){
      const f=i/n;
      if(!wallClear(near,b,p.x+(x-p.x)*f,p.y+(y-p.y)*f,p.z+(z-p.z)*f,.686))return false
   }
   return true
}
// Explicit jump reaches farther than the passive walking catch. The
// existing face sweep checks the whole pull-in before committing the grip.
export function leapToWall(p,yaw,near){
   const x=sin(yaw),z=-cos(yaw);
   for(const b of near(p.x,p.z)){
      const nx=Math.sign(p.x-b.x),nz=Math.sign(p.z-b.z);
      if((x*nx<-.52&&gripFace(p,b,nx,0,near,true))||
         (z*nz<-.52&&gripFace(p,b,0,nz,near,true))){
         p.wallGrip.dy=12.3;
         return true
      }
   }
   return false
}
export function gripFace(p,b,nx,nz,near,fromRun=false){
   if(!b||!acceptsWall(b)||p.y<(b.bottom||0)-.02||p.y>b.h-.39)return false;
   const depth=(nx?b.w:b.d)*.5,edge=(nx?b.d:b.w)*.5-.48;
   const dx=p.x-b.x,dz=p.z-b.z,u=dx*nz-dz*nx;
   const gap=dx*nx+dz*nz-depth;
   if(abs(u)>edge||gap<.389||gap>(fromRun?1.65:.86))return false;
   if(!fromRun&&sin(p.a)*nx-cos(p.a)*nz>-.21)return false;
   const x=b.x+nx*(depth+standOff),z=b.z+nz*(depth+standOff);
   if(!clear(near,b,p,x+u*nz,p.y,z-u*nx))return false;
   const lift=p.air?clamp(p.vy*.52,-2.4,6):0;
   p.wallGrip={b,x,z,nx,nz,edge,u,du:0,dy:lift,age:0,move:0,stride:0,over:0,
      inset:max(0,gap-standOff)};
   p.wallX=nx;p.wallZ=nz;p.a=atan2(-nx,nz);
   p.x=x+u*nz+nx*p.wallGrip.inset;p.z=z-u*nx+nz*p.wallGrip.inset;
   p.wallRun=p.pounce=p.trick=null;
   p.vx=p.vy=p.vz=p.speed=p.bank=p.wallTime=p.kickWindow=p.wallKick=p.landing=0;
   p.doubleUsed=p.dive=p.gliding=false;p.air=p.climbing=true;
   return true
}
function plant(p,y){
   p.y=y;p.wallGrip=null;p.air=p.climbing=p.doubleUsed=false;
   p.speed=p.vy=p.vx=p.vz=0;p.wallCD=.19;p.landing=.14;p.airTime=0
}
function overRim(p,w,dt){
   // Lift both feet above the parapet before moving the body inwards.
   w.over=min(1,w.over+dt/.39);
   const t=w.over,k=ease((t-.33)/.67),rise=ease(t/.33);
   const y=w.base+(w.b.h+.031-w.base)*rise+.25*sin(PI*t);
   const x=w.x+w.nz*w.u-w.inward*w.nx*k,z=w.z-w.nx*w.u-w.inward*w.nz*k;
   p.vx=(x-p.x)/dt;p.vz=(z-p.z)/dt;p.vy=(y-p.y)/dt;
   p.x=x;p.y=y;p.z=z;
   if(t===1){plant(p,w.b.h+.031);return 'top'}
}
export function walkFace(p,dt,horizontal,vertical,near,floor,ceiling,sprint=false){
   const w=p.wallGrip,{nx,nz,b}=w;
   p.a=atan2(-nx,nz);w.age+=dt;
   if(w.over)return overRim(p,w,dt);
   const inv=1/max(1,hypot(horizontal,vertical));
   const approach=(v,target)=>{
      const next=target+(v-target)*exp(-dt*(target?14:23));
      return abs(next)<.016?0:next
   };
   w.du=approach(w.du,4.83*horizontal*inv);
   w.dy=approach(w.dy,(sprint&&vertical>0?14.7:4.83)*vertical*inv);
   const u=clamp(w.u+dt*w.du,-w.edge,w.edge),out=w.inset*(1-ease(w.age/.16));
   let x=w.x+nz*u+nx*out,z=w.z-nx*u+nz*out;
   // Slide along an obstruction rather than losing both input axes.
   if(clear(near,b,p,x,p.y,z)){w.u=u}else{x=p.x;z=p.z;w.du=0}
   let ground=floor(p),y=p.y+dt*w.dy;
   for(const other of near(x,z)){
      if(other===b||other.pole||other.anchorOnly||other.h>p.y+.032)continue;
      if(abs(other.x-x)<other.w*.5+.446&&abs(other.z-z)<other.d*.5+.446)
         ground=max(ground,other.h+.031)
   }
   y=clamp(y,ground,b.h-.42);
   if(!clear(near,b,p,x,y,z)){y=p.y;w.dy=0}
   p.vx=(x-p.x)/dt;p.vz=(z-p.z)/dt;p.vy=(y-p.y)/dt;
   p.x=x;p.z=z;p.y=y;p.speed=hypot(p.vx,p.vz);
   w.move=hypot(p.speed,p.vy);w.stride+=w.move*dt/1.96;
   if(vertical<0&&y<=ground+.04){
      plant(p,ground);return 'floor'
   }
   if(y<(b.bottom||0)-.02)return 'drop';
   if(w.u!==w.blockedAt)w.blockedAt=null;
   if(vertical>0&&y>=b.h-.421&&out===0&&b.h<ceiling-.31&&w.blockedAt==null){
      // Check the whole route first. At a blocked roof, stay available
      // for a sideways move, a kick or an immediate grapple.
      const high=b.h+.031,inside={x,y:high,z};
      w.blockedAt=w.u;
      if(!clear(near,b,p,x,high+.25,z))return;
      // Towers often have a narrow shelf before another storey. A short
      // step onto the shelf is enough to approach the next wall on foot.
      for(const d of [1.8,1.19,.936,.794]){
         if(clear(near,b,inside,x-d*nx,high,z-d*nz)&&
            clear(near,b,{x,y:high+.25,z},x-d*nx,high+.25,z-d*nz)){
            w.blockedAt=null;w.inward=d;w.base=p.y;return overRim(p,w,dt)
         }
      }
   }
}
