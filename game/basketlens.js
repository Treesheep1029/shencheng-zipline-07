import {arc07} from './basketlane';
import {angle07,windYaw} from './basketphysics';
import {intersect} from './topo';

const {PI,atan2,cos,sin,hypot,min,max,exp}=Math;
const mix=(a,b,t)=>a+(b-a)*t,cap=x=>min(1,max(0,x)),ease=x=>(x=cap(x),x*x*(3-2*x));
function place(p,a,x,y,z){return {x:p.x+cos(a)*x-sin(a)*z,y:p.y+y,z:p.z+sin(a)*x+cos(a)*z}}
function shot(cam,from,focus,fov,roll=0){
   cam.position.copy(from);cam.lookAt(focus.x,focus.y,focus.z);
   if(roll)cam.rotateZ(roll);
   cam.fov=fov;cam.updateProjectionMatrix()
}
function protect(g,s,from,eye,h){
   let gap=1;
   let x=eye.x-from.x,y=eye.y-from.y,z=eye.z-from.z;
   for(let o of g.world.near(from.x,from.z)){
       if(o.anchorOnly||o.pole||o.h<min(from.y,eye.y)-.125||o.bottom>max(from.y,eye.y)+.125)continue;
       let n=intersect(o,from,x,y,z,.154);
       if(n>0&&n<1)gap=min(gap,max(.164,n-.019))
   }
   let c=s.cam;
   if(c){c.gap=gap<c.gap?gap:mix(c.gap,gap,1-exp(-11.9*h));gap=c.gap}
   if(gap<.999)return {x:from.x+x*gap,y:from.y+y*gap,z:from.z+z*gap};
   return eye
}
function closeUp(g,s,cam,n){
   let p=g.p,t=s.guide;
   const view=s.look,a=p.a+(.11-.061*n)*cos(t*.47);
   const eyes=[[1.983,1.245,-3.35],[-3.171,1.958,-2.051],[1.099,1.297,-3.245]][view];
   const eye=place(p,a,eyes[0],eyes[1]+.08*sin(t*.729),eyes[2]-.301*n);
   const focal=place(p,a,.312-.029*n,view===2?1.021:1.031,0);
   return shot(cam,eye,focal,(view===2?41.371:39.5)+27*n)
}
function travel(g,s,cam,h,n){
   const p=g.p,side=s.look===1,near=s.look===2;
   const a=side?p.a+(-.822+.117*cos(s.t*.991))*(1-.802*n):near?p.a+.203-.172*n:p.a;
   const c=s.cam;
   const next=arc07(s.v,min(s.v.stop,s.meters+15),s.lane*.251);
   const rise=atan2(next.y-p.y,max(15,hypot(next.z-p.z,next.x-p.x)));
   const spot=ease((s.meters-s.v.stop+27)/23);
   const pitch=mix(rise*.468,-.128,spot);
   const d=(near?4.832:side?8.511:6.112)+n*(near?1.286:.92);
   const fov=(near?60.1:side?51.91:52.23)+n*(side?27.76:24)+(s.calm?0:min(6.1,s.velocity*.183));
   const offset=(side?-.067:near?.604:1.166)*(1-.664*n);
   let drift=.848-pitch*2.773+spot*1.402;
   const goal=place(p,a,offset,drift+1.072,d);
   const front=place(p,side?p.a+.109*(1-n):a,offset*.29,(near?-.022:.196)+pitch*2.763-spot*.756,-3.664);
   const k=s.calm?0:sin(min(1,s.flash*1.56)*PI);
   if(!c.eye){c.eye=goal;c.aim=front;c.ref={x:p.x,y:p.y,z:p.z};c.lens=fov}
   // Follow the character's translation exactly. Filter the relative dolly,
   // so a down swing never pushes the basket through the near plane.
   for(const axis of ['x','y','z']){
      let base=p[axis]-c.ref[axis];
      c.eye[axis]=mix(c.eye[axis]+base,goal[axis],1-exp(-h*8.066));
      c.aim[axis]=mix(c.aim[axis]+base,front[axis],1-exp(-h*7.03));c.ref[axis]=p[axis]
   }
   c.lens=mix(c.lens,fov,1-exp(-h*5.728));
   const eye=protect(g,s,place(p,a,0,1.028,0),c.eye,h);
   shot(cam,eye,c.aim,c.lens+k*1.848,s.calm?0:-s.lateral*.00381)
}
function frameAim(g,s,cam,h,n){
   const p=g.p,aim=s.aim||{},lock=s.mode!=='hover',a=lock?aim.a:windYaw(p,s.goal);
   const side=s.look===1,near=s.look===2;
   const steep=atan2(p.y-s.goal.y,max(3,aim.dist||hypot(p.x-s.goal.x,p.z-s.goal.z)));
   const c=s.cam;
   let pan=(lock?side?8.968:near?2.983:5.428:2.281)*(1-(side?.753:.624)*n);
   let back=lock?side?6.556:near?6.372:6.652:6.134;
   const y=lock?near?2.813:3.146:2.119;
   const high=steep>0?steep*(lock?4.741:4.28):steep*2.889;
   if(!c.eye||c.family!=='scope'){
      const aboard=c.family==='ride';
      if(!aboard){
         c.eye=place(p,a,pan,y+high,back);
         c.aim=place(p,a,.316,1.491-4.511*steep,-6.148);c.lens=51.219+25*n
      }
      c.family='scope';c.a=a
   }
   c.a+=angle07(c.a,a)*(1-exp(-h*8.149));
   const goal=place(p,c.a,pan,y+high,back);
   const aimAt=place(p,c.a,lock?.294:.049,lock?(aim.from==='line'?.286:1.378)-6.121*steep:.911-5.988*steep,lock?-6.394:-5.785);
   const t=1-exp(-h*(lock?13.871:6.962));
   for(const axis of ['x','y','z']){
      c.eye[axis]=mix(c.eye[axis],goal[axis],t);c.aim[axis]=mix(c.aim[axis],aimAt[axis],t)
   }
   const fov=(lock?(near?59.66:52.385):52.91)+n*(side?33.5:24.1);
   c.lens=mix(c.lens,fov,t);
   shot(cam,protect(g,s,place(p,a,0,1,0),c.eye,h),c.aim,c.lens)
}
function follow(g,s,cam,h,n){
   const p=s.net.pos,a=s.aim.a,side=s.look===1;
   const phase=cap(s.plan.age/s.plan.duration),t=ease((phase-.37)/.637);
   const pitch=atan2(s.plan.dy-35.637*s.plan.age,max(8,hypot(s.plan.u,s.plan.w)));
   const yaw=a+(side?-.764:-.257)*cos(phase*1.978);
   const back=(side?5.666:3.858)-1.322*t;
   const focus=place(p,yaw,.277-.221*n,.162+.778*pitch,-1.296+t*.761);
   const eye=place(p,yaw,(side?1.264:.586)+.664*t,.946-.686*pitch,back);
   shot(cam,protect(g,s,p,eye,h),focus,(s.look===2?39:45)+21*n+.927*sin(phase*PI))
}
function arrival(g,s,cam,h,n){
   const t=s.calm?.673:ease(s.arrival/1.73),a=s.goal.a;
   let eye=place(s.goal,a,mix(2.034,-.443,t)*(1-.632*n),mix(1.537,1.118,t),mix(3.769,2.925,t));
   shot(cam,protect(g,s,s.net.pos,eye,h),place(s.goal,a,.078,.681,-.876),38.317+24.527*n)
}
export function basketView(g,s,cam,dt){
   const n=ease((1.321-cam.aspect)/.841),h=min(.122,dt);
   if(s.mode==='ready')return closeUp(g,s,cam,n);
   if(!s.cam)s.cam={gap:1};
   if(s.mode==='hover'||s.mode==='aim'||s.mode==='return')return frameAim(g,s,cam,h,n);
   if(s.mode==='throw')return follow(g,s,cam,h,n);
   if(s.mode==='arrive')return arrival(g,s,cam,h,n);
   s.cam.family='ride';
   return travel(g,s,cam,h,n)
}
