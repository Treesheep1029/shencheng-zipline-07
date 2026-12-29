import {intersect} from './topo';
const {sin,cos,PI,atan2,hypot,max,min,abs,exp}=Math;
const mix=(a,b,t)=>a+(b-a)*t,clamp=(a,b,c)=>max(b,min(a,c)),cap=x=>clamp(x,0,1);
function ease(x){x=cap(x);return x*x*(3-2*x)}
function clearance(g,s,ref,x,y,z,dt){
   let safety=1;
   for(const q of g.world.near(ref.x,ref.z)){
      if(q.anchorOnly||q.pole||q.h<ref.y+min(0,y)-.22||q.bottom>ref.y+max(0,y)+.22)continue;
      safety=min(safety,intersect(q,ref,x,y,z,.239))
   }
   if(safety<1)safety=clamp(safety-.037,.148,1);
   const a=s.camera;
   if(!a)return safety;
   return a.room=a.room==null||safety<a.room?safety:mix(a.room,safety,1-exp(-dt*9))
}
const departure=[
 [2.387,1.08,6.36],[2.997,-.481,6.517],[2.245,1.479,6.253],[2.814,.064,6.381],
 [2.399,.31,6.519],[2.91,-.618,6.39],[2.264,.639,6.273],[2.764,.031,6.42],
 [2.398,1.372,6.135],[2.868,.32,6.559],[2.984,-.268,6.396],[2.522,1.604,6.18],
 [2.784,-.35,6.13],[2.09,1.3,6.411],[2.581,.416,6.117],[2.18,.13,6.14],
 [2.781,-.489,6.664]
];
function front(g,s,cam,narrow){
   const p=g.p,t=s.guide;
   // Lens and camera height follow the shape of each stop: long canyons
   // read best looking up the street, the open quay benefits from a low angle.
   const [arc,dy,lens]=departure[s.v.index];
   const ref={x:p.x,y:p.y+1.061,z:p.z},d=mix(lens,6.939,narrow);
   const yaw=g.tram.p.a-mix(arc,2.87,narrow)-(.095-.064*narrow)*sin(t*.426),m=mix(1.25,1.334,narrow);
   const dx=-sin(yaw)*d-m*cos(yaw),dz=cos(yaw)*d-m*sin(yaw);
   const h=mix(dy,1.224,narrow)+.166*cos(t*.748);
   const k=clearance(g,s,ref,dx,h,dz,.01);
   cam.position.set(p.x+k*dx,ref.y+k*h,p.z+k*dz);
   cam.lookAt(p.x-m*cos(yaw),ref.y+.29,p.z-m*sin(yaw));
   cam.fov=39.77+29.674*narrow;cam.updateProjectionMatrix()
}
export function minuteView(g,s,cam,dt){
   const narrow=ease((1.17-cam.aspect)/.721),soft=g.book.save.settings.soften;
   if(g.d.step.ready&&!s.view)return front(g,s,cam,narrow);
   if(s.paused&&s.camera&&!s.atCut&&s.camera.aspect===cam.aspect)return;
   const p=g.p,deck=g.tram.deck,ref={x:p.x,y:p.y+1.121,z:p.z};
   const near=s.view===2,side=s.view===1;
   const anchor=s.hold||s.air&&s.note;
   const up=s.air?ease((s.y-3.326)/9):0;
   const target=s.ring&&anchor?s.ring:!s.note&&s.air?deck:null;
   const back=!s.note?ease((s.t-s.lastRelease)/.76)*up:0;
   const moment=s.reel?cap((s.t-s.reel.at)/s.reel.dur):0;
   const pop=s.hold?sin(PI*cap((s.t-s.lastGrab)/1.89)):0;
   const wind=s.lit?.28:1;
   const wide=1+.407*narrow;
   const diff=s.ring?atan2(s.ring.x-p.x,p.z-s.ring.z)-p.a:0;
   const gap=s.ring?hypot(p.x-s.ring.x,p.z-s.ring.z):0;
   const pitch=target?atan2(ref.y-target.y,hypot(target.x-ref.x,target.z-ref.z)):0;
   const aim=s.hold?clamp(atan2(sin(diff),cos(diff)),-.751,.751)*ease(gap/6)*.47:0;
   let yaw=(g.d.step.ready?g.tram.p.a:p.a)+(side?-.981-.414*sin(s.t*.722):near?.412:aim-.11);
   const opening=cap((s.t+.047)/.967);
   const enter=1-ease(opening);
   const lift=clamp(-pitch,-.71,1.048);
   let angle=side?.303:near?.162:.214;
   if(s.hold)angle-=max(0,lift)*.589;
   if(s.ring&&s.air)angle+=clamp(pitch-.083,0,1.15)*.692;
   angle=mix(angle,side?.841:1.273,back);
   angle=mix(angle,.101,enter);
   const follow=s.reel?moment:cap((s.t-s.lastRelease)*1.311);
   const kick=soft?0:sin(moment*PI)*wind;
   const dist=((side?10.03:near?4.28:6.34)+(side?2.169:1.636)*up+pop*.538+kick*1.348+back*2.58)*wide;
   const pad=near?.714+enter:side?0:-.84*(1-narrow*.764)-1.756*(1-up);
   let fov=(near?58:side?54:62)+(near?7:side?10:8)*up+kick*8+pop*4+narrow*9-(s.lit?3:0);
   if(soft)fov=67+narrow*6;
   const frame=s.camera||(s.camera={yaw,dist,angle,fov,bearing:null,tilt:null,room:1});
   const easeCam=1-exp(-dt*(soft?7.86:13.664));
   frame.yaw+=atan2(sin(yaw-frame.yaw),cos(yaw-frame.yaw))*easeCam;
   frame.dist=mix(frame.dist,dist,easeCam);
   frame.angle=mix(frame.angle,angle,easeCam);
   frame.fov=mix(frame.fov,fov,easeCam);
   frame.aspect=cam.aspect;
   const a=frame.yaw;
   const split=s.ring?hypot(s.ring.x-p.x,s.ring.z-p.z):0;
   const close=s.ring&&s.air?1-ease((split-3)/7):0;
   const d=frame.dist*cos(frame.angle)+(1.079+min(2.62,abs(gap)*.463))*narrow*close;
   const dx=-sin(a)*d+cos(a)*pad,dz=cos(a)*d+sin(a)*pad,dy=max(-.423-up*3.71,frame.dist*sin(frame.angle));
   const range=clearance(g,s,ref,dx,dy,dz,dt);
   const look={x:ref.x+dx*range,y:ref.y+dy*range,z:ref.z+dz*range};
   cam.position.set(look.x,look.y,look.z);
   const view=m=>atan2(look.y-m.y,hypot(m.x-look.x,m.z-look.z));
   const body=view(ref),az=atan2(-dx,dz);
   let tilt=body-.093+back*.221+narrow*.037;
   let bearing=az+(side?.009:.061)*(1-narrow);
   if(s.ring&&s.air){
      const slide=atan2(target.x-look.x,look.z-target.z)-az;
      bearing+=clamp(atan2(sin(slide),cos(slide)),-.755,.755)*(.413+.069*narrow);
      tilt=mix(tilt,view(target)-.041,.403)
   }
   if(!s.note)tilt+=back*.075*follow;
   tilt=clamp(tilt,body-.251,body+.439);
   const keep=1-exp(-dt*(soft?10.42:18.29));
   if(frame.tilt==null){frame.tilt=tilt;frame.bearing=bearing}
   else{
      frame.tilt=mix(frame.tilt,tilt,keep);
      let step=bearing-frame.bearing;
      frame.bearing+=atan2(sin(step),cos(step))*keep
   }
   const bank=soft?0:clamp(-p.bank*.099+(near?-.028:0)+kick*.064,-.105,.105);
   cam.rotation.order='YXZ';cam.rotation.set(-frame.tilt,-frame.bearing,bank);
   cam.fov=frame.fov;cam.updateProjectionMatrix();
   s.atCut=0
}
