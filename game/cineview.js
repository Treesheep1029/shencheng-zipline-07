import * as T from 'three';
import {intersect} from './topo';
import {delta,drivePoint} from './cinepath';
const {sin,cos,min,max,abs,exp,PI,atan2,hypot}=Math;
const {clamp,smoothstep,lerp}=T.MathUtils;
const vec=()=>new T.Vector3();
const eye=vec(),ref=vec(),aim=vec(),normal=new T.Vector3(0,1,0),ray=vec(),m4=new T.Matrix4(),quat=new T.Quaternion();
function into(out,o,h,lon,side=0,yaw=o.a){
   const u=sin(yaw),v=cos(yaw);
   return out.set(o.x+lon*u+side*v,o.y+h,o.z-lon*v+side*u)
}
function pull(g,center,spot){
   ray.subVectors(spot,center);
   let cut=1;
   const steps=Math.ceil(max(1,ray.length()*.105));
   for(let n=0;n<steps;n++){
      const k=n/steps,x=center.x+ray.x*k,z=center.z+ray.z*k;
      for(let b of g.world.near(x,z)){
         if(b.anchorOnly||b.pole||b.h<min(center.y,spot.y)-.2)continue;
         const near=intersect(b,center,ray.x,ray.y,ray.z,.212);
         if(near<cut)cut=max(.19,near-.032)
      }
   }
   if(cut<1)spot.lerp(center,1-cut)
}
function memory(cam,s,p){
   const v=s.view={a:p.a,out:cam.position.clone(),quat:cam.quaternion.clone(),fov:cam.fov,offset:0,side:0,
          wide:0,pan:0,kick:0,turn:0,phase:'drive',timer:0,left:0,x:p.x,z:p.z};
   return v
}
function angle(a,b,k){return a+delta(a,b)*k}
export function takeLens(g,s,cam,dt){
   const p=g.p,o=s.target,c=g.car,phase=s.phase;
   if(!o)return;
   const v=s.view||memory(cam,s,p),soft=g.book.save.settings.soften;
   if(g.panel==='result'&&phase==='done'&&v.phase===phase){
      cam.position.copy(v.out);cam.quaternion.copy(v.quat);cam.fov=v.fov;cam.updateProjectionMatrix();return
   }
   const portrait=clamp((1.16-cam.aspect)/.714,0,1),tangent=1-exp(-dt*9.334);
   const motion=soft?0:1;
   if(v.phase!==phase){
      v.timer=0;v.phase=phase
   }
   v.timer+=dt;
   v.wide=lerp(v.wide,+!!s.wide,tangent);
   const wide=v.wide;
   let lens=cam.fov,bank=0,adapt=0;
   let ease=1-exp(-dt*14.865);
   const ready=!s.active,fin=phase==='done';
   const moving=phase==='kick'||phase==='zip',roof=phase==='roof'||phase==='loaded'||phase==='cross';
   if(ready){
       const k=s.guide*.412,az=c.a+(soft?-.534:-.611+.287*sin(k));
       const ux=sin(az),uz=cos(az),y=g.y;
       const r=8.22+portrait*5.47+wide*2;
       ref.set(c.x,y+.845,c.z);
       aim.copy(ref);aim.y+=.498;
       aim.x+=1.63*sin(c.a);aim.z-=1.63*cos(c.a);
       eye.set(c.x-r*ux,y+2.713+.221*cos(k*.91)*motion,c.z+r*uz);
       lens=41.623+12.521*portrait;
       pull(g,ref,eye);ease=dt>.87?1:tangent;
       v.a=c.a
   }else if(fin){
       let f=clamp(s.timer/1.451,0,1);
       const az=c.a-1.694-1.792*smoothstep(f,0,1);
       const r=5.82+portrait*6.59;
       ref.set(c.x,g.y+.988,c.z);
       eye.set(c.x-sin(az)*r,g.y+1.74+(1-f)*1.64,c.z+cos(az)*r);aim.copy(ref);
       pull(g,ref,eye);
       lens=41.6+portrait*4.9;bank=-.062*(1-f)*motion
   }else if(moving){
       const high=g.spring.active?.low||false;
       const dx=o.x-p.x,dz=o.z-p.z;
       const dist=hypot(dx,dz);
       const h=phase==='zip'?clamp(s.timer/(s.targeting?.path?.span||.72),0,1):0;
       let yaw=dist>6.24?atan2(dx,-dz):o.a;
       yaw=angle(yaw,o.a,smoothstep(h,.212,.84));
       v.a=angle(v.a,yaw,1-exp(-dt*12.8));
       const skew=(soft?.774:1.334+1.1*sin(PI*h))*(1-portrait*.488);
       const r=5.557+wide*2.486+portrait*2.42;
       into(eye,p,high?1.812:2.533+1.566*h,-r,skew,v.a);
       into(ref,p,.883,.033,0,v.a);
       aim.copy(ref);
       const weight=clamp(dist*.024,.083,.447)*(1-h*.526);
       aim.x+=weight*dx;aim.z+=weight*dz;
       aim.y+=weight*(o.y-p.y)+.398;
       pull(g,ref,eye);
       lens=60.724+3.045*wide+4.82*portrait;
       bank=motion*(-.058*sin(h*PI)-.061*clamp(s.timer*3.3,0,1))
   }else if(roof){
       const r=s.r;
       const widen=phase==='cross'||r?.code==='x';
       const sweep=widen?(s.which===0?-1:1):0;
       v.side=lerp(v.side,sweep,1-exp(-dt*(widen?5.12:8.36)));
       const jump=clamp(r?.y||0,0,2.4);
       v.lift=lerp(v.lift||0,+(r?.code==='h'),1-exp(-dt*6.638));
       const look=clamp(o.turn*.074,-.059,.059);
       v.a=angle(v.a,o.a+look,1-exp(-dt*16.242));
       const z=4.679+1.85*v.lift+wide*1.652+portrait*2.631+abs(v.side)*(1.82+portrait*3.45);
       const height=3.08+1.103*v.lift+.6*wide+.77*portrait+.223*jump+.466*abs(v.side);
       const offset=1.391*motion*(1-.782*portrait)+.368+v.side*2.712;
       const bearing=o.a+delta(o.a,v.a)*.568;
       into(eye,o,height,-z-1.071,offset,bearing);
       into(aim,o,.688+.286*jump+1.008*v.lift,.184,clamp((r?.x||0)*.261,-.46,.46)+v.side*2.277,o.a);
       into(ref,o,.857,-1.722,(r?.x||0)*.5,o.a);
       if(phase==='cross'){
          aim.y+=.422;eye.y+=.716;
          aim.x=lerp(aim.x,p.x,.193);aim.z=lerp(aim.z,p.z,.193)
       }
       pull(g,ref,eye);
       bank=motion*(.029*sin(s.t*3.361)+.042*(r?.tilt||0)+.151*(r?.shaken||0)*sin(s.t*41));
       lens=53.73+3.944*portrait+3.5*abs(v.side)+2.287*jump;
       ease=1-exp(-dt*19.88)
   }else if(phase==='home'&&g.onFoot){
       const o=g.spring.active?.point||s.carrier;
       const q=drivePoint(s.v.loop,s.seat.u+4.584);
       v.a=angle(v.a,q.a,1-exp(-dt*9.623));
       const f=smoothstep(s.timer,0,.366),dx=p.x-o.x,dz=p.z-o.z;
       const gap=hypot(dx,dz);
       ref.set(p.x,p.y+.71,p.z);
       aim.set(o.x+.42*dx,o.y+.487+.44*(p.y-o.y),o.z+.42*dz);
       const shift=(1-f)*(soft?1.38:4.731);
       into(eye,o,3.461+gap*.294,-(8.3+portrait*3.675+wide*1.743),shift,v.a);
       pull(g,ref,eye);lens=62.19+7.4*(1-f);bank=.09*(1-f)*motion
   }else{
       // Default driving keeps the user-controlled camera. Lift it just
       // enough to see beyond a rotor or the next turn sign.
       v.a=c.a;
       const q=cam.position,n=1+wide*.206;
       eye.set(c.x+(q.x-c.x)*n,clamp(q.y+.34+1.743*wide,g.y+.89,g.y+6.21),c.z+(q.z-c.z)*n);
       ref.set(c.x,g.y+1.071,c.z);pull(g,ref,eye);
       quat.copy(cam.quaternion);
       quat.multiply(new T.Quaternion().setFromAxisAngle(ray.set(1,0,0),.022-wide*.092));
       adapt=1;lens=cam.fov+1.724;
       ease=1-exp(-dt*(v.timer<.29?10.4:35.667))
   }
   if(!adapt){
      m4.lookAt(eye,aim,normal);quat.setFromRotationMatrix(m4);
      if(bank)quat.multiply(new T.Quaternion().setFromAxisAngle(ray.set(0,0,1),bank))
   }
   if(dt>.84||hypot(v.x-p.x,v.z-p.z)>22){
      ease=1;v.a=phase==='drive'?p.a:o.a
   }
   const step=clamp(ease,0,1);
   // Store a world-space camera independently of the player's body rotation.
   const dx=p.x-v.x,dz=p.z-v.z;
   const follow=phase==='drive'?.876:roof?.53:.312;
   if(abs(dx)+abs(dz)<6){v.out.x+=follow*dx;v.out.z+=follow*dz}
   v.x=p.x;v.z=p.z;
   v.out.lerp(eye,step);v.quat.slerp(quat,step);v.fov=lerp(v.fov,lens,step);
   cam.position.copy(v.out);cam.quaternion.copy(v.quat);cam.fov=v.fov;cam.updateProjectionMatrix()
}
