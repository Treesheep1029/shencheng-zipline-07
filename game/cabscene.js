import * as T from 'three';
import {person} from './people';
import {contactShadow} from './wardrobe';
import {surface,intersect} from './topo';
import {Batch} from './scenery';
import {sitInCab} from './wutong';
import {distance,turn} from './cabline';
import {ease} from './cabkit';
import {beside} from './nightcab';
const {sin,cos,PI,max,min,atan2,abs}=Math;
const residents=[],delta=x=>atan2(sin(x),cos(x));
const phase=(t,a,b)=>ease((t-a)/(b-a));
const floor=p=>max(.024,surface(p));
const local=(p,x,z)=>({x:p.x+cos(p.a)*x-sin(p.a)*z,z:p.z+sin(p.a)*x+cos(p.a)*z});
const sideOf=(p,q)=>(q.x-p.x)*cos(p.a)+(q.z-p.z)*sin(p.a);
const behind=(p,q)=>(q.z-p.z)*cos(p.a)-(q.x-p.x)*sin(p.a);
function meterSign(){
   let c=document.createElement('canvas'),p=c.getContext('2d');c.width=512;c.height=192;
   let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
   let stamp=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}));
   let last='';
   const write=(title,color)=>{
      if(last===title)return;last=title;
      p.clearRect(0,0,512,192);p.beginPath();p.roundRect(5,5,502,136,42);
      p.moveTo(217,132);p.lineTo(258,186);p.lineTo(300,132);
      p.fillStyle='#151d34';p.fill();
      p.beginPath();p.roundRect(11,11,490,124,38);
      p.moveTo(226,129);p.lineTo(258,171);p.lineTo(290,129);
      p.fillStyle=color;p.fill();
      p.textAlign='center';p.textBaseline='middle';p.font='900 77px "PingFang SC",sans-serif';p.fillStyle='#142238';p.fillText(title,255,75,450);
      map.needsUpdate=true
   };
   return {stamp,write,map}
}
const paint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.955,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
function bay(stop,pass){
   let batch=new Batch(),lit=pass?0xffad43:0x52ffd9,cream=0xfff4cf,dark=0x163c4c;
   const point=(x,z,h=0)=>{
      let v=local(stop,x,z);
      return [v.x,floor(v)+.065+h,v.z]
   };
   const strip=(x,z,w,h,c,r=0)=>{
      let a=x-w/2,b=a+w;
      for(let i=0,k=Math.ceil(h);i<k;i++){
         let f=z+h*(i/k-.5),g=f+h/k;
         batch.face(point(a,f,r),point(a,g,r),point(b,g,r),point(b,f,r),c)
      }
   };
   for(let s of [-1,1]){
      strip(s*1.712,0,.21,8.44,dark);
      strip(s*1.713,0,.116,8.33,lit,.014);
      for(let j of [-1,1]){
         strip(s*1.227,4.08*j,1.08,.226,cream,.023);
         strip(s*1.684,3.612*j,.287,.953,cream,.023);
         const low=point(s*1.877,3.99*j);
         batch.rod(...low,low[0],low[1]+.782,low[2],.072,.033,lit,7);
         batch.rod(low[0],low[1]+.782,low[2],low[0],low[1]+.931,low[2],.053,.069,cream,7)
      }
      for(let i=0;i<5;i++)strip(s*1.43,-2.28+i*1.09,.17,.342,i===2?cream:lit);
      for(let i=0;i<2;i++){
         let z=2.43+i*.728;
         batch.face(point(0,z),point(s*1,z+.45),point(s*1,z+.78),point(0,z+.33),lit)
      }
   }
   let m=batch.mesh(paint,false);m.renderOrder=1;return m
}
function safeStop(g,q,length){
   const sideRoad=q.z< -341;
   for(let d of [0,1.03,-1.03,1.75,-1.75])for(let k of [0,-.41,.312,-.76]){
      let v=beside(q,(sideRoad?2.007:3.73)+k,length+d);
      if(g.world.near(v.x,v.z).some(o=>!o.anchorOnly&&o.h>v.y+.12&&o.bottom<v.y+1.7&&abs(o.x-v.x)<o.w*.5+.36&&abs(o.z-v.z)<o.d*.5+.36))continue;
      if(abs(v.y-q.y)>.56)continue;
      v.y=floor(v);
      return v
   }
   return beside(q,2.15,length)
}
function waitPose(r,g,dt){
   const actor=r.actor,q=r.wait,neck=g.time;
   actor.position.set(q.x,q.y,q.z);
   actor.userData.walk(0,0,neck);
   actor.rotation.y=-turn(q,g.p);
   let {arms,bones,spine,head}=actor.userData.joints;
   const [a,b]=arms[1];
   bones[a].rotation.set(1.786,.258,.736);
   bones[b].rotation.set(1.17,.17+.51*sin(neck*6.271),.18+.186*cos(neck*6));
   bones[spine].rotation.set(-.06,.09,.071);
   bones[head].rotation.set(-.017,.069*cos(neck),-.039);
   r.shadow.visible=true
}
export function newPassenger(g,r){
   const i=r.trip.rider.i;
   const actor=residents[i]||=person(i+1);
   actor.userData.level(true);
   actor.scale.setScalar(1);actor.visible=true;
   let shadow=contactShadow();shadow.position.y=.012;actor.add(shadow);
   let sign=meterSign();
   Object.assign(r,{actor,shadow,sign,doors:g.car.mesh.userData.cab,wait:safeStop(g,r.trip.first,.853)});
   r.doors.reset();
   g.scene.add(actor);g.art.layer.add(sign.stamp);
   g.reflectors();waitPose(r,g,0)
}
export function clearPassenger(r){
   r.doors.reset();
   r.actor.removeFromParent();r.shadow.removeFromParent();
   if(r.paint){r.paint.removeFromParent();r.paint.geometry.dispose()}
   r.sign.stamp.removeFromParent();r.sign.stamp.material.dispose();r.sign.map.dispose()
}
export function labelStop(g,r){
   const c=r.course;
   const waiting=r.phase==='stop',spot=r.turning||!c?null:c.b;
   if(spot!==r.bay){
      if(r.paint){r.paint.removeFromParent();r.paint.geometry.dispose();r.paint=null}
      if(spot&&!c.flyby){
         r.paint=bay(spot,c.b.lane<5||r.rest);g.art.layer.add(r.paint)
      }
      r.bay=spot
   }
   const {stamp,write}=r.sign;
   if(waiting&&!r.turning)waitPose(r,g,0);
   const close=!!spot&&distance(g.p,spot)<84;
   if(r.paint)r.paint.visible=close;
   stamp.visible=close&&!r.turning;
   if(!stamp.visible)return;
   let a=waiting?r.wait:spot,d=distance(g.p,a),f=max(.87,min(2.41,d*.044));
   const y=a.y+(waiting?2.551:2.443)+.17*sin(g.time*3.66);
   const label=waiting?r.trip.rider.name+' · 招手':c.flyby?'途经 · 看景':r.rest?'靠边 · 停留':'靠边 · 下车';
   stamp.position.set(a.x,y,a.z);stamp.scale.set(f*2.066,f*.775,1);
   write(label,waiting?'#ffce5c':c.flyby||r.rest?'#ffb478':'#78ffe0')
}

function cameraSide(g,r){
   // The front third of the door swings out. View it from behind the hinge.
   let p=g.p,s=r.side,at=beside(p,s*.736,.81);at.y=g.y+1.104;
   for(let [x,z,h] of [[3.01,4.42,1.601],[4.15,3.854,1.857],[2.121,5.072,2.167],[4.279,2.765,2.481],[2.24,5.533,3.58]]){
      let q=beside(p,x*s,z);q.y=g.y+h;
      if(g.world.near(at.x,at.z).some(o=>!o.anchorOnly&&intersect(o,at,q.x-at.x,q.y-at.y,q.z-at.z,.31)<1))continue;
      return {x,z,h}
   }
   return {x:1.97,z:4.51,h:3.43}
}
export function boardScene(g,r,arrive){
   let p=g.p,q=arrive?r.trip.last:r.trip.first;
   const s=cos(q.a-p.a)<0?-1:1;
   let waiter=arrive?safeStop(g,r.trip.last,.916):r.wait;
   let side=sideOf(p,waiter),z=behind(p,waiter);
   // Walk around the back if the driver approached from the opposite curb.
   let reach=abs(side)<1.85||s*side<0||abs(z)>.5+2;
   let x=reach?1.926*s:side;
   if(!arrive&&side*s>1.823)x=side;
   if(arrive)x=s*(p.z< -341?2.163:3.301);
   let Z=arrive?1.88:reach?min(3.081,max(1.16,z)):z;
   let from=beside(p,x,Z);
   let end=beside(p,s*1.75,.885);
   let l=distance(from,end);
   let walk=max(.47,min(1.93,l/1.815));
   let stage={s,from,x,z:Z,l,walk,arrive,total:1.941+walk+(arrive?.591:0),elapsed:0};
   r.side=s;r.turning=stage;r.buffer=0;r.manual=0;r.coast=false;r.guiding=false;
   stage.camera=cameraSide(g,r);
   if(arrive)r.doors.board(null);
   p.mesh.add(r.actor);
   p.speed=p.steer=p.slip=p.tilt=p.pitch=0;p.brake=true;
   p.mesh.userData.update(0,0,true,g.time,true);
   p.mesh.rotation.set(p.basePitch||0,-p.a,p.baseRoll||0,'YXZ');
   labelStop(g,r);g.sound.fx('latch',.64)
}
export function boardTick(g,r,dt){
   const h=r.turning,{s,x,z,walk,l,arrive,total}=h;
   const actor=r.actor,time=g.time,p=g.p;
   const t=h.elapsed=min(total,h.elapsed+dt);
   // Play the entry in reverse when leaving. The final wave is a separate beat.
   let u=arrive?max(0,total-t-.591):t,approach=phase(u,0,walk),seat=phase(u,walk,walk+1.193);
   const door=phase(u,walk*.31,walk+.11)*(1-phase(u,walk+1.043,walk+1.736));
   r.doors.door(s,door);
   if(t>walk+.97&&!h.hinge){h.hinge=true;g.sound.fx('latch',.36)}
   p.mesh.userData.update(0,0,true,time,true);
   if(u>walk){
      sitInCab(actor,time,false,0,s,seat);
      r.shadow.visible=false
   }else{
      let X=x+(s*1.75-x)*approach,Z=z+(.885-z)*approach;
      const local=beside(p,X,Z);
      let pitch=(p.basePitch||0),roll=(p.baseRoll||0);
      const road=floor(local)-g.y+pitch*Z-roll*X;
      let move=1.5*l/walk*sin(approach*PI);
      let scale=actor.children[0].scale.y;
      actor.scale.setScalar(1);
      actor.userData.walk(move*dt/scale,move,time);
      let {bones,hip,head,spine,arms}=actor.userData.joints;
      bones[hip].rotation.set(0,0,0);
      for(let [,b] of arms){bones[b].rotation.y=bones[b].rotation.z=0}
      actor.position.set(X,road*(1-approach)+(.91-.918*scale)*approach,Z);
      let from=s*PI/2,ang=-atan2(s*1.75-x,z-.885)+(arrive?PI:0);
      let fade=arrive?phase(t,total-1.1,total-.528):1-phase(t,0,walk*.41);
      let face=-atan2(-x,z);
      let a=ang+delta(from-ang)*phase(approach,.532,1);
      actor.rotation.set(0,a+delta(face-a)*fade,0);
      if(arrive&&fade>0){
         let [a,b]=arms[0];
         bones[a].rotation.set(1.26*fade,.079,-.521*fade);
         bones[b].rotation.set(1.573*fade,fade*.351*cos(time*8),-.216*fade);
         bones[spine].rotation.z=.055*sin(time*4.1);
         bones[head].rotation.x=.121*cos(time*5)
      }
      r.shadow.visible=true
   }
   if(t<total)return false;
   r.doors.door(s,0);r.turning=null;
   if(!arrive){
      r.shadow.visible=false;r.doors.board(actor,s);
      g.sound.fx('ding',.591)
   }else{
      actor.removeFromParent();g.scene.add(actor);
      actor.scale.setScalar(1);actor.position.set(h.from.x,h.from.y,h.from.z);actor.rotation.y=-turn(h.from,p)
   }
   return true
}
const eye=new T.Vector3(),target=new T.Vector3();
export function cabView(g,r,cam){
   const h=r.turning,p=g.p;
   let t=h.elapsed/h.total,s=h.s,{x,z,h:y}=h.camera;
   const moving=g.book.save.settings.soften?0:(h.arrive?1-t:t)-.5;
   let scale=cam.aspect<1?1+(1-cam.aspect)*.867:1;
   let side=.84+(h.arrive?t:1-t)*.542;
   eye.set(s*(side+(x-side)*scale+moving*.29),y+.116*moving+(scale-1)*.53,1+(z-1)*scale-.589*moving);
   target.set(s*side,.983+.026*cos(t*PI),.747);
   p.mesh.updateWorldMatrix(true,false);
   eye.applyMatrix4(p.mesh.matrixWorld);target.applyMatrix4(p.mesh.matrixWorld);
   cam.position.copy(eye);cam.lookAt(target);cam.fov=44+.46*(scale-1);
   cam.updateProjectionMatrix()
}
