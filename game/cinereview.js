import * as T from 'three';
import {clamp} from './scenery';
import {intersect,surface} from './topo';
import {borrowCity} from './tracking';
import {pointStage} from './cinedrive';
import {nextCorner,delta} from './cinepath';
import {cineArt} from './cineart';
import {framePair,readPose} from './cinenegative';
import {person} from './people';
import {tether,themes} from './wings';
import {turnRig} from './turnrig';
import {springFX} from './springfx';
import {socketHeight} from './springpath';

export const movieCameras=['自动运镜','游戏视角','迎面特写','横移追拍','高空俯拍','环绕','车载摄影','双机全景'];
const {sin,cos,abs,max,min,hypot}=Math;
const vector=()=>new T.Vector3();
const cache=new WeakMap();
const mix=(a,b,t)=>a+(b-a)*t;
const slide=(p,q,f)=>({x:mix(p.x,q.x,f),y:mix(p.y,q.y,f),z:mix(p.z,q.z,f)});
const shot=(a,b,f)=>a.phase===b.phase&&a.k===b.k&&a.which===b.which?f:0;

function dolly(g,tape){
   const {cam}=g;
   const soft=g.book.save.settings.soften;
   const eye=vector(),goal=vector(),origin=vector(),axis=vector(),right=vector(),forward=vector();
   const temp=vector(),vertical=vector().set(0,1,0),q=new T.Quaternion();
   let choice=0,yaw=0,raise=0,zoom=1;
   // Keep the framing line in front of solid facades and bridge abutments.
   function pin(){
      axis.subVectors(eye,origin);
      let cut=1;
      const list=g.world.near((eye.x+origin.x)*.5,(eye.z+origin.z)*.5);
      for(let o of list){
         if(o.anchorOnly||o.pole||o.h<min(eye.y,origin.y)-.4||o.bottom>max(eye.y,origin.y)+.25)continue;
         const d=intersect(o,origin,axis.x,axis.y,axis.z,.304);
         if(d>.001)cut=min(d,cut)
      }
      if(cut<1){
         eye.copy(origin).addScaledVector(axis,max(.04,cut-.019));
         goal.lerp(origin,1-cut)
      }
      eye.y=max(eye.y,surface(eye)+.312);
      return cut
   }
   function edit(s,t){
      if(soft)return 1;
      switch(s.phase){
        case 'drive':return s.timer<1.87?(s.k%2?6:2):s.turn?4:s.timer<4.768?1:s.timer<8.372?3:4;
        case 'kick':case 'zip':return s.k%2?1:3;
        case 'roof':return s.pair&&s.r?.code==='x'?7:s.r?.code==='h'?3:
              s.r?.n>=4?2:s.r?.n>=2?3:s.k%2?5:1;
        case 'cross':return 7;
        case 'loaded':return 2;
        case 'home':return 6;
        case 'done':return 2;
        default:return 1
      }
   }
   function apply(frame,other,d,c,p,s,t){
      const k=choice||edit(s,t);
      const stunt=!!frame.pose,vehicle=k===6||!stunt;
      const high=stunt&&['kick','zip','cross','home'].includes(s.phase);
      const target=vehicle?c:p;
      const dir=target.a;
      origin.set(target.x,target.y+(vehicle?.802:1.014),target.z);
      let lens=49,roll=0,span=0;
      if(k===1){
         cam.position.fromArray(frame.data,7).lerp(temp.fromArray(other.data,7),d);
         cam.quaternion.fromArray(frame.data,10).slerp(q.fromArray(other.data,10),d);
         lens=mix(frame.data[14],other.data[14],d);
         if(zoom!==1||yaw||raise){
             let dist=max(2.171,origin.distanceTo(cam.position));
             cam.getWorldDirection(axis);goal.copy(cam.position).addScaledVector(axis,dist);
             eye.subVectors(cam.position,origin);eye.applyAxisAngle(vertical,yaw).multiplyScalar(zoom);
             eye.y+=dist*raise;eye.add(origin);goal.lerp(origin,min(1,abs(yaw)*1.617+abs(raise)*1.08));
             pin();cam.position.copy(eye);cam.lookAt(goal)
         }
      }else{
         const rig=s.target,base=stunt?rig.a:c.a;
         let bearing=dir,side=0,height=1.716,depth=-6.9,lead=0,bias=0;
         if(k===2){
            bearing=vehicle?dir:base;depth=vehicle?6.687:high?4.116:3.741;
            side=vehicle?-3.641:high?-2.772:1.584;
            height=vehicle?.113:high?.484:.051;lead=vehicle?-.636:0;
            roll=vehicle?.068:.032;lens=vehicle?36:47
         }else if(k===3){
            bearing=vehicle?dir:base;depth=vehicle?2.246:1.237;
            side=vehicle?7.677:high?7.466:5.192;
            height=vehicle?.724:high?.813:.572;lead=vehicle?1.344:.686;
            lens=vehicle?39:49;roll=-.057;
            if(stunt&&s.target&&s.phase==='zip'){
               const dx=s.target.x-p.x,dz=s.target.z-p.z;
               lead+=clamp(dx*sin(bearing)-dz*cos(bearing),0,7.3)*.319;
               side+=abs(lead)*.788
            }
         }else if(k===4){
            bearing=base;side=vehicle?3.787:2.488;depth=vehicle?-12.89:-7.121;
            height=vehicle?16.544:10.997;lead=vehicle?5.892:1.716;lens=53
         }else if(k===5){
            bearing=dir+(soft?.769:sin(t*.62)*2.176+.703);depth=vehicle?-7.572:-4.352;
            height=(vehicle?1.477:1.248)+.511*sin(t*1.071);lens=46
         }else if(k===6){
            bearing=c.a;
            if(stunt){
               // The wide two-shot tracks the common midpoint. Include
               // the player's full leap as well as both ends of the car.
               const mid=temp.set(p.x,p.y+.934,p.z);
               span=origin.distanceTo(mid);
               origin.lerp(mid,.463);
               side=5.532+span*.728;depth=1.722+span*.386;
               height=1.117+span*.221;
               lens=48
            }else{
               side=2.268;depth=-6.363;lead=2.226;height=.404;lens=47
            }
            roll=-.062
         }else{
            bearing=rig.a;
            if(stunt){
               const a=s.mounts[0],b=s.pair?s.mounts[1]:a;
               const mid=temp.set((a.x+b.x)*.5,(a.y+b.y)*.5+1,(a.z+b.z)*.5);
               origin.lerp(mid,s.phase==='cross'?.741:.516);
               if(high&&s.phase!=='cross'){
                  const stretch=hypot(mid.x-p.x,mid.y-p.y-.892,mid.z-p.z);
                  height=4.724+stretch*.627;side=8.332+stretch;depth=-10.44-stretch*.32;
                  lens=56
               }else{height=4.521;side=5.156;depth=-11.257;lens=47}
            }else{
               side=-4.763;height=4.18;depth=-11.768;lead=5.31;lens=52
            }
            roll=.058
         }
         if(cam.aspect<.93&&vehicle&&!stunt){
            const fit=clamp(.859/cam.aspect,1,1.78);
            side*=fit;depth*=fit;lead*=.467
         }
         forward.set(sin(bearing),0,-cos(bearing));right.set(cos(bearing),0,sin(bearing));
         goal.copy(origin).addScaledVector(forward,lead);
         goal.y+=bias;
         eye.copy(forward).multiplyScalar(depth).addScaledVector(right,side);
         const horizontal=hypot(side,depth);
         eye.applyAxisAngle(axis.set(0,1,0),yaw);
         eye.y=height+raise*horizontal;
         eye.multiplyScalar(zoom).add(origin);
         let lost=pin();
         if(lost<.757&&span&&!yaw&&!raise){
            const alt=temp.copy(eye);
            eye.copy(forward).multiplyScalar(depth).addScaledVector(right,-side);
            eye.y=height;eye.multiplyScalar(zoom).add(origin);
            const second=pin();
            if(second<lost)eye.copy(alt);else lost=second
         }
         cam.position.copy(eye);cam.lookAt(goal);
         if(!soft)cam.rotateZ(roll);
         const tall=max(0,1.534-cam.aspect);
         lens=clamp(lens+tall*19.7+max(0,.739-lost)*29,26,97);
         if(span&&!yaw&&!raise){
            // Angular bounds include the skew caused by banking. Preserve
            // some space at the bottom for the transport controls.
            let extent=0;
            const bound=(x,y,z,pad)=>{
               temp.set(x,y,z).sub(eye);
               const depth=-temp.applyQuaternion(q.copy(cam.quaternion).invert()).z;
               const wide=(abs(temp.x)+pad)/max(.38,cam.aspect);
               extent=max(extent,wide/max(.2,depth),(abs(temp.y)+pad*.62+.616)/max(.2,depth)*1.276)
            };
            bound(c.x,c.y+.672,c.z,2.373);bound(p.x,p.y+.934,p.z,1.189);
            lens=clamp(max(lens,Math.atan(extent)*114.592),29,102)
         }
      }
      cam.fov=lens;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
      return k
   }
   return {apply,view(k){choice=k;yaw=raise=0;zoom=1},zoom(k){zoom=clamp(zoom*k,.29,2.873)},
       drag(dx,dy){yaw+=dx;raise=clamp(raise+dy,-1.213,2.161)}}
}
function crew(g){
   const root=new T.Group(),actor=person(0);
   const p={mesh:actor,foldL:1,foldR:1,bank:0,vy:0,speed:0,air:false,gliding:false,burst:0};
   const cable=tether(root,p,false);
   const ref={scene:root,p,book:g.book,y:0};
   const bend=turnRig(ref),spring=springFX(ref);
   root.add(actor);g.scene.add(root);root.visible=false;
   return {root,actor,p,ref,cable,bend,spring}
}
function restoreHand(a,b,t){
   if(!a)return null;
   const h=b?{...a,...slide(a,b,t)}:{...a};
   h.duration=mix(a.duration??.41,b?.duration??.41,t);
   h.len=mix(a.len??0,b?.len??a.len??0,t);
   return h
}
function stage(s,a,b,t){
   const phase=shot(a,b,t);
   s.phase=a.phase;s.which=a.which;s.pair=a.pair;s.k=a.k;s.got=a.got;s.armAt=a.armAt;
   s.m=mix(a.m,b.m,t);s.t=mix(a.clock,b.clock,t);s.guide=mix(a.guide,b.guide,t);s.timer=mix(a.timer,b.timer,phase);
   s.seat.u=mix(a.u,b.u,t);s.corner=nextCorner(s.v.loop,s.seat.u);
   s.props=a.props;s.want=a.want;
   pointStage(s);
   s.r=a.r&&{...a.r};
   if(s.r&&b.r&&a.r.n===b.r.n&&a.r.code===b.r.code){
      for(let k of ['t','x','winch','blow','reach']){
         if(Number.isFinite(a.r[k])&&Number.isFinite(b.r[k]))s.r[k]=mix(a.r[k],b.r[k],phase)
      }
   }
}
// The race is already frozen on the results screen. Borrow only the car's
// render mesh and the stage pool. Driving, pilot and save data remain untouched.
export function printMovie(g,tape){
   const {cam,U,weather}=g;
   const back=borrowCity(g);
   if(!cache.has(g))cache.set(g,crew(g));
   const {root,actor,p,ref,cable,bend,spring}=cache.get(g);
   const art=cineArt(g),axis=dolly(g,tape);
   const car=g.car,body=car.mesh,renderCar=body.userData;
   const restore={p:body.position.clone(),q:body.quaternion.clone(),filming:U.fFilming.value,
       head:U.fHead.value.clone(),t:g.time,art:g.d.step?.take};
   const s={actor,v:tape.v,mounts:[{},{}],seat:{}},c={style:car.style};
   const tmp=vector(),q=new T.Quaternion();
   let previous=-10,meters=0,reset=true,open=true;
   weather.quick(tape.hour,tape.rain);
   actor.userData.become(tape.lead,tape.suit);actor.userData.paint(themes[tape.theme]||themes[0]);
   actor.userData.shade.visible=false;
   root.visible=body.visible=art.root.visible=true;
   U.fFilming.value=1;
   cable.reset();cable.setLook(tape.theme);bend.clear();spring.clear();
   function frame(time){
      const [a,b,d]=framePair(tape,time);
      stage(s,a,b,d);
      const worldTime=tape.epoch+time,dt=time-previous;
      const cut=dt<0||dt>.181||a.cut||reset;
      if(cut)cable.reset();
      body.position.fromArray(a.data).lerp(tmp.fromArray(b.data),d);
      body.quaternion.fromArray(a.data,3).slerp(q.fromArray(b.data,3),d);
      c.x=body.position.x;c.z=body.position.z;c.groundY=c.y=ref.y=body.position.y;
      c.a=a.a+delta(a.a,b.a)*d;c.steer=mix(a.steer,b.steer,d);c.speed=mix(a.speed,b.speed,d);
      const traveled=mix(a.distance,b.distance,d);
      renderCar.update(traveled-meters,c.steer,a.brake,worldTime,!a.pose);meters=traveled;
      U.fHead.value.set(c.x,c.z,sin(c.a),-cos(c.a));
      actor.visible=!!a.pose;
      if(actor.visible){
         readPose(actor,a.pose,b.pose||a.pose,d);
         p.x=actor.position.x;p.y=actor.position.y;p.z=actor.position.z;
         p.a=Math.atan2(-2*actor.quaternion.y*actor.quaternion.w,1-2*actor.quaternion.y**2);
         p.air=a.air;p.zip=!!a.line;p.handTarget=restoreHand(a.line,b.line,d);
         p.speed=abs(c.speed);
      }else{p.handTarget=null;cable.reset()}
      s.turn=a.turn&&{...a.turn,c};
      if(s.turn&&b.turn?.path===s.turn.path){
         for(let k of ['age','flow','u'])s.turn[k]=mix(a.turn[k],b.turn[k],d)
      }
      const k=axis.apply(a,b,d,c,p,s,time);
      bend.draw(worldTime,s.turn,0);
      if(actor.visible){
         cable.pose(p.handTarget,null,cam,worldTime,cut?.23:dt);
         spring.draw(worldTime,{car:c,point:{y:socketHeight(c)},age:s.phase==='kick'?s.timer:1,okay:true,
             dist:hypot(p.x-c.x,p.y-c.y,p.z-c.z)},0,0)
      }else spring.clear();
      art.draw(s);
      const lead=actor.visible?p:c;
      g.world.motion(worldTime,lead.x,lead.z);
      g.playback(worldTime,lead);
      previous=time;reset=false;
      return {p:c,k,phase:s.phase}
   }
   function hide(){
      if(!open)return;open=false;
      root.visible=false;cable.reset();spring.clear();bend.clear();
      body.position.copy(restore.p);body.quaternion.copy(restore.q);
      renderCar.update(-meters,car.steer,car.brake,restore.t,!g.onFoot);
      art.stop();
      U.fFilming.value=restore.filming;U.fHead.value.copy(restore.head);
      back();
      if(restore.art?.art)art.draw(restore.art)
   }
   return {frame,view(k){axis.view(k);reset=true},zoom:axis.zoom,drag:axis.drag,hide}
}
