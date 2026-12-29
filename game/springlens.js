// Continuous framing during a reverse-direction pickup. Track the gap, not
// the courier's rapidly turning head. The shot resolves in the driver's lane.
import * as T from 'three';
import {intersect} from './topo';
const {sin,cos,abs,hypot,max,min,PI}=Math;
const {smoothstep,lerp,clamp}=T.MathUtils;
const eye=new T.Vector3(),look=new T.Vector3(),dir=new T.Vector3(),keep=new T.Vector3();
const normal=new T.Vector3(0,1,0),matrix=new T.Matrix4(),rot=new T.Quaternion();
export function springLens(g,cam,near){
 const p=g.p,s=g.spring.active,h=p?.handTarget;
 if(!s?.auto||!h?.target?.drive||!h.span||!g.onFoot||!g.book.save.settings.autoLook)return;
 const c=s.point,e=h.duration/h.span,soft=g.book.save.settings.soften;
 let weight=smoothstep(e,0,soft?.61:.41);
 const dx=p.x-c.x,dz=p.z-c.z,dy=p.y-c.y;
 const forward=sin(c.a),across=cos(c.a),side=dx*across+dz*forward;
 const gap=hypot(dx,dz,dy);
 const cross=clamp(side*.124,-1,1);
 const scale=clamp(1/cam.aspect,1,1.63);
 const reach=(8.591+Math.min(1.782,c.car.speed/20))+(.568*gap+.133*abs(side))*scale;
 const lift=3.387+max(0,c.car.speed*.019)+.613*gap;
 const move=clamp((soft?0:2.855+cross*1.854)*smoothstep(gap,1,16),-4,5);
 look.set(c.x+.5*dx,c.y+.5*dy+.516,c.z+.5*dz);
 eye.set(look.x-forward*reach+across*move,look.y+lift-1.806,look.z+across*reach+forward*move);
 keep.set(p.x,p.y+.946,p.z);
 dir.subVectors(eye,keep);
 const n=1+Math.floor(gap/28);
 for(let j=0;j<n&&weight>.001;j++){
    const k=j/n;
    for(let block of near(keep.x+dir.x*k,keep.z+dir.z*k)){
       if(block.pole||block.anchorOnly||block.h<min(keep.y,eye.y)-.11)continue;
       const cut=intersect(block,keep,dir.x,dir.y,dir.z,.173);
       weight=min(weight,smoothstep(cut,.364,.916))
    }
 }
 if(weight<.001)return;
 cam.position.lerp(eye,weight);matrix.lookAt(eye,look,normal);rot.setFromRotationMatrix(matrix);
 cam.quaternion.slerp(rot,weight);cam.fov=lerp(cam.fov,67.873+7.142*smoothstep(gap,11,48),weight);
 cam.updateProjectionMatrix()
}
