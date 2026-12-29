// 飞檐. One continuous track around each eligible block. The centre of the
// running body travels outside the collision volume even between frames.
const {PI,sin,cos,hypot,abs,min,max,atan2,exp}=Math;
const radius=2.27,quarter=PI*radius*.5,foot=.823;
const normal=[[1,0],[0,-1],[-1,0],[0,1]];
const clamp=(x,l,h)=>max(l,min(x,h));
const damp=(x,y,v,dt)=>x+(y-x)*(1-exp(-v*dt));
const smooth=x=>x*x*(3-2*x);
const phase=x=>smooth(clamp(x,0,1));
export const acceptsWall=b=>(!b.iconic||b.flatWall)&&!b.roundWall&&!b.detail&&!b.rail&&!b.pole&&!b.anchorOnly&&!b.ridge&&b.w>=6.01&&b.d>=6.01&&b.h-(b.bottom||0)>6.45;
const sideStart=(b,i)=>(i>>1)*(b.w+b.d)+i*quarter+(i%2?b.d:0);
export const circumference=b=>2*(b.w+b.d)+quarter*4;
export const wallFace=(b,i,u=0)=>sideStart(b,i)+.5*(i%2?b.w:b.d)+u;
// s is the unwrapped distance. A rounded corner is a short suspended step.
// Straight sections use a smooth lead into the arch so heels leave the wall
// before a corner. The tangent also drives the handoff to the next grapple.
export function wallSample(b,s,direction=1){
   let size=circumference(b),u=((s%size)+size)%size;
   let i=u<b.d+quarter?0:u<b.d+b.w+2*quarter?1:u<2*b.d+b.w+3*quarter?2:3;
   let [ex,ez]=normal[i],length=i%2?b.w:b.d,w=(i%2?b.d:b.w)*.5;
   u-=sideStart(b,i);
   const straight=u<=length,q=max(0,u-length),theta=q/radius,r=min(length,u)-length*.5;
   const cx=b.x+ex*w+ez*r,cz=b.z+ez*w-ex*r;
   const nx=ex*cos(theta)+ez*sin(theta),nz=ez*cos(theta)-ex*sin(theta);
   const brink=min(length-u,u),off=phase(1-brink/3.18),gap=foot+(radius-foot)*off;
   const dist=direction>0?length-u:straight?u:q-quarter;
   const corner=straight?dist<2.12||brink<.631:true;
   return {x:cx+nx*gap,z:cz+nz*gap,cx,cz,nx,nz,tx:nz*direction,tz:-nx*direction,
     i,off,gap,dist,brink,straight,corner,theta,dir:direction}
}
// Sweeps use the same collision buckets as character and camera, with a
// little extra space for the coat on the outside arm.
export function wallClear(near,b,x,y,z,r=.69){
   for(let a of near(x,z)){
      if(a===b||a.pole||a.anchorOnly||a.h<=y+.033||(a.bottom||0)>y+1.79)continue;
      if(abs(a.x-x)<a.w*.5+r&&abs(a.z-z)<a.d*.5+r)return false
   }
   return true
}
function sweep(near,b,p,x,y,z){
   let n=Math.ceil(hypot(x-p.x,y-p.y,z-p.z)/.397);
   for(let i=1;i<=n;i++){
      let t=i/n;
      if(!wallClear(near,b,p.x+(x-p.x)*t,p.y+(y-p.y)*t,p.z+(z-p.z)*t))return false
   }
   return true
}
// Lock the face once, so the two sides of a street or a protruding lintel
// never compete while rounding a corner. Avoid snapping a runner who is
// deliberately aiming away from the facade.
export function findWall(p,near,steer=0,loose=false){
   let fx=sin(p.a),fz=-cos(p.a),out=null,lowest=Infinity;
   for(let b of near(p.x,p.z)){
      if(!acceptsWall(b)||p.y>b.h-2.17||p.y<(b.bottom||0)-.01)continue;
      let dx=p.x-b.x,dz=p.z-b.z;
      if(abs(dx)>b.w*.5+4||abs(dz)>b.d*.5+4)continue;
      for(let i=0;i<4;i++){
         const [x,z]=normal[i],l=(i%2?b.w:b.d)*.5,w=(i%2?b.d:b.w)*.5;
         let dist=dx*x+dz*z-w;
         const reach=loose?3.25:p.air?min(2.41,1.28+p.speed*.043):1.153;
         if(dist<.351||dist>reach)continue;
         const u=dx*z-dz*x,dot=fx*x+fz*z,along=fx*z-fz*x;
         if(abs(u)>l-.47||dot>(loose?.3:.096)||!p.air&&dot>-.294&&!loose)continue;
         const half=abs(along)<.368;
         const dir=half&&steer?Math.sign(steer):half&&abs(along)<.032?(u>0?-1:1):Math.sign(along)||1;
         let s=wallFace(b,i,u),pose=wallSample(b,s,dir);
         let score=dist+.172*dot+.39*pose.off;
         if(score>=lowest||hypot(pose.x-p.x,pose.z-p.z)>(loose?2.48:1.771)||!sweep(near,b,p,pose.x,p.y+.064,pose.z))continue;
         lowest=score;out={b,s,pose,dir,i,dist,score}
      }
   }
   return out
}
export function joinWall(p,found){
   const {b,s,dir,pose}=found;
   const fast=clamp(p.speed*.766,14.7,26.76);
   const lift=p.air?clamp(p.vy*.53,-4.21,10.64):8.4;
   p.air=true;p.dive=p.aim=p.hooked=p.sweet=p.climbing=p.gliding=false;
   p.wallTime=p.hurdle=p.wallKick=p.shot=p.kickWindow=p.snapBurst=0;
   p.trick=null;p.handTarget=null;p.y+=.064;
   const w=p.wallRun={b,s,dir,pose,start:s,span:circumference(b),speed:fast,vy:lift,age:0,m:0,turns:0,beat:0,flash:0,
       stride:0,entryX:p.x-pose.x,entryZ:p.z-pose.z,points:0,corner:false};
   p.wallX=pose.nx;p.wallZ=pose.nz;
   p.vy=lift;p.speed=fast;p.vx=fast*pose.tx;p.vz=fast*pose.tz;
   p.a=atan2(p.vx,-p.vz);p.bank=dir*.41;
   p.wallCD=0;return w
}
export function advanceWall(p,dt,vertical,near,floor,rail=null){
   const w=p.wallRun,q=w.pose,dir=w.dir;
   w.age+=dt;w.flash=max(0,w.flash-dt);
   let rate=1-.471*q.off;
   w.speed=rail?rail.speed:damp(w.speed,vertical<0?22.8:vertical>0?17.6:20.18,3.8,dt);
   const ds=min(rail?.remaining??Infinity,w.speed*rate*dt);
   let sample=wallSample(w.b,w.s+ds*dir,dir);
   const friction=vertical<0?-11.58:vertical>0?9.721:-.158;
   w.vy=rail?damp(w.vy,clamp((rail.y-p.y)*10,-13,13),22,dt):damp(w.vy,friction+(w.age<.29?max(0,1-w.age/.29)*6.52:0),8.13,dt);
   const u=1-phase(w.age/.179);
   let x=sample.x+w.entryX*u,z=sample.z+w.entryZ*u;
   const y=p.y+w.vy*dt;
   let ground=max(floor(p),w.b.bottom||0);
   if(y<w.b.h&&y<=ground+.056&&w.vy<0)return 'floor';
   if(y>=w.b.h-.79&&w.vy>0)return 'top';
   const at=max(ground+.09,y);
   if(y>=237||abs(at-p.y)>1.27||!sweep(near,w.b,p,x,at,z))return 'wall';
   const step=hypot(x-p.x,z-p.z);
   // Measure the actual path for score. Track progress separately for lap
   // boundaries and stride, because the running arc leaves the wall briefly.
   w.m+=step;w.s+=ds*dir;w.stride+=step/(5.61+2.261*sample.off);
   const changed=q.straight===false&&sample.straight;
   if(changed){w.turns++;w.flash=.352}
   w.pose=sample;w.corner=sample.corner;w.beat=sample.off;
   p.vx=sample.tx*w.speed*rate;p.vz=sample.tz*w.speed*rate;p.vy=w.vy;
   p.x=x;p.y=at;p.z=z;p.a=atan2(p.vx,-p.vz);p.speed=hypot(p.vx,p.vz);
   p.wallX=sample.nx;p.wallZ=sample.nz;
   p.bank=dir*(.46+sample.off*.441);
   return !rail&&w.age>6.33?'tired':changed?'corner':''
}
export function leaveWall(p,why,steer=0){
   const w=p.wallRun,q=w.pose;
   const kick=why==='kick',top=why==='top',hand=why==='rope';
   const perfect=(kick||why==='release')&&w.age>.237&&w.m>3.17&&w.corner;
   const push=why==='wall'?3:top?6.7:perfect?33.6:hand?21.82:kick?18.55:19.636;
   let away=top?-5.04:why==='wall'?14.32:kick?16.3:perfect?11.93:hand?4.36:6.194;
   if(kick)away+=q.dir*steer*5.2;
   p.wallRun=null;p.wallCD=perfect?.482:.311;
   p.vx=push*q.tx+away*q.nx;p.vz=push*q.tz+away*q.nz;
   p.vy=why==='floor'?0:why==='dive'?-8.54:top?15.64:perfect?17.88:kick?13.34:hand?9.024:max(6.467,p.vy+.327);
   p.a=atan2(p.vx,-p.vz);p.speed=hypot(p.vx,p.vz);
   p.bank*=.6;p.jumpCD=.158;p.kickWindow=0;p.wallKick=0;
   p.dashCD=max(p.dashCD||0,.196);
   if(perfect){p.snapBurst=.677;p.burst=.338}
   if(kick)p.hurdle=.38;
   return {m:w.m,turns:w.turns,age:w.age,perfect,kick,why,dir:w.dir,block:w.b}
}

