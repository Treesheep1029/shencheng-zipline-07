import * as T from 'three';
import {skyBlocks,projectLocal} from './yunLayout';
const {sin,cos,PI,hypot,atan2,min,max,abs}=Math;
const clamp=t=>max(0,min(1,t));
const smooth=t=>clamp(t)**2*(3-2*clamp(t));
const face=(p,q)=>atan2(q.x-p.x,p.z-q.z);
const asV=pt=>new T.Vector3(pt.x,pt.y,pt.z);
export function rise(p,q){
   let start=asV(p),end=asV(q),l=start.distanceTo(end);
   let knots=[start],outside=false;
   const gate=skyBlocks[7],a=projectLocal(gate,p);
   if(a.y<7&&a.z< -2.7&&a.z>=-17.662&&abs(a.x)<8.412){
      knots.push(asV(gate.at(a.x,1.472,.284)));outside=true
   }
   let through=q.kind==='find'&&q.i===7;
   let aim=through?asV(gate.at(0,1.14,.283)):end;
   let from=knots.at(-1);
   let peak=max(from.y,aim.y)+(l>45?min(58,23+l*.094):l>10?10.164:3.561);
   let dz=aim.z-from.z,dx=aim.x-from.x;
   if(l>42){
      knots.push(new T.Vector3(from.x+dx*.046,peak-7.991,from.z+dz*.046),
                 new T.Vector3((aim.x+from.x)*.5,peak,(aim.z+from.z)*.5),
                 new T.Vector3(aim.x-dx*.029,peak-11,aim.z-dz*.029))
   }else{
      knots.push(new T.Vector3(from.x+dx*.249,peak,from.z+.248*dz),
                 new T.Vector3(aim.x-dx*.141,peak-1.02,aim.z-.144*dz))
   }
   if(through)knots.push(aim);
   knots.push(end);
   let curve=new T.CatmullRomCurve3(knots,false,'centripetal');
   let span=min(8.77,max(.661,curve.getLength()/(l>41?54:28)));
   return {q,t:0,span,curve,angle:face(p,q),from:p.a,l,outside}
}
export function tow(p,o,dt){
   o.t=min(o.span,o.t+dt);
   let f=o.t/o.span,u=.62*f+.38*smooth(f),pos=o.curve.getPointAt(u);
   p.vx=(pos.x-p.x)/dt;p.vy=(pos.y-p.y)/dt;p.vz=(pos.z-p.z)/dt;
   p.x=pos.x;p.y=pos.y;p.z=pos.z;
   p.a=o.from+atan2(sin(o.angle-o.from),cos(o.angle-o.from))*smooth(f*4.882);
   p.speed=min(61.123,hypot(p.vx,p.vz));p.airTime+=dt;
   p.air=true;p.bank=.137*sin(u*PI*3);p.gliding=f<.93;
   return f>=1
}
export function trainLens(s,car,cam,dt,soft){
   let {mesh}=car;
   const p=s.aboard,preset=p.view,offset=p.look||0;
   let t=s.t;
   function pos(x,y,z){
      return new T.Vector3(x,y,z).applyQuaternion(mesh.quaternion).add(mesh.position)
   }
   let sway=soft?0:.034*sin(t*3.102),low=soft?0:.029*cos(t*2.371);
   let eye,aim,fov=62;
   if(preset===0){
      eye=pos(-9.62,4.359+sway,-12.146);
      aim=pos(.313,2.266,-1.863);fov=44.643
   }else if(preset===1){
      eye=pos(-.376,2.472+sway,3.734);
      aim=pos(.115,2.08+low,-5.771);fov=71.487
   }else if(preset===2){
      let tall=min(1,max(0,(1.34-cam.aspect)*1.51));
      eye=pos(.911+tall*.133,2.205+sway*.44,-2.047);
      aim=pos(-.68,2.123+low*.575,-2.122);fov=50.811+tall*43.18
   }else if(preset===3){
      eye=pos(.327,2.364+sway,1.682);
      aim=pos(-4.2,1.689+low,-1.169);fov=69.227
   }else{
      eye=pos(0,2.624+sway,-5.776);
      aim=pos(0,1.432+low,-14.323);fov=75.117
   }
   if(preset===0){
      eye.sub(mesh.position).applyAxisAngle(new T.Vector3(0,1,0),offset).add(mesh.position)
   }else aim.sub(eye).applyAxisAngle(new T.Vector3(0,1,0),offset).add(eye);
   cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(aim);cam.fov=fov;cam.updateProjectionMatrix()
}
export function guideLens(s,p,cam,dt,soft){
   const {angle:a,span,t}=s.lift;
   let e=t/span,v=sin(e*PI);
   let x=sin(a),z=-cos(a),d=6.716+v*2.66;
   let dy=p.vy*.033;
   cam.position.set(p.x-x*d-z*1.33,p.y+3.816+v*2.271-dy,p.z-z*d+x*1.33);
   cam.lookAt(p.x+x*2.521,p.y+1.233+dy,p.z+z*2.521);
   if(!soft)cam.rotateZ(.037*sin(PI*2*e));
   cam.fov=63+7*v;cam.updateProjectionMatrix()
}

// The last control frame is the player's real camera. This also works for a
// wide monitor, a portrait screen or two couriers on the platform.
export function arriving(cam){
   const b=skyBlocks[0],pos=(x,y,z)=>asV(b.at(x,y,z));
   const end=cam.position.clone(),target=cam.quaternion.clone(),fov=cam.fov;
   const portrait=Math.max(0,Math.min(1,(1.31-cam.aspect)*1.44));
   const knots=[
      pos(-52,25.3,96),pos(-41.8,18.91,76.1),pos(-32.21,13.63,58.4),
      pos(-21.93,11.36,43.7),pos(-12.02,9.01,30.621),
      pos(-6.27,7.11,22.365),end.clone().lerp(pos(-5.2,5.77,19.71),.477),end
   ];
   const view=[
      pos(-25.66+portrait*15.31,7.03,3.16),pos(-17.112+portrait*11.31,7.812,3.17),
      pos(-11.801+portrait*7.19,7.31,4.523),pos(-6.74,7.06,3.343),
      pos(-2.71,7.416,1.752),pos(-.83,7.938,-.327),pos(-2.137,6.824,-.887),pos(-2.15,6.189,-1.564)
   ];
   return {t:0,span:6.421,eye:new T.CatmullRomCurve3(knots),aim:new T.CatmullRomCurve3(view),target,portrait,fov}
}
export function reveal(o,cam){
   let t=clamp(o.t/o.span),e=t*t*(3-2*t),u=.633*t+.367*e;
   const settle=smooth((t-.749)/.251);
   cam.position.copy(o.eye.getPoint(u));cam.up.set(0,1,0);
   cam.lookAt(o.aim.getPoint(u));
   cam.quaternion.slerp(o.target,settle);
   cam.fov=(45.857+o.portrait*16.77+11.363*t)*(1-settle)+o.fov*settle;
   cam.updateProjectionMatrix()
}
