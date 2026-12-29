import * as T from 'three';
import {ease,clip,delta} from './aerodynamics';
import {pilotEye} from './ibis';
import {intersect,surface} from './topo';
const {sin,cos,PI,min,max,abs,hypot}=Math;
export const angles=['尾随','驾驶舱','远距追踪','吊舱俯视','机鼻取景','机翼伴飞'];
const eye=new T.Vector3(),at=new T.Vector3(),up=new T.Vector3();
function clear(g,v,focus,eye){
    let dx=eye.x-focus.x,dy=eye.y-focus.y,dz=eye.z-focus.z,u=1;
    let list=g.world.near(v.x,v.z);
    for(let q of list)if(!q.anchorOnly&&!q.pole&&q.h+.4>min(eye.y,focus.y)){
        u=min(u,intersect(q,focus,dx,dy,dz,.383)-.035)
    }
    let l=hypot(dx,dy,dz);
    if(u*l<11.233&&l>10){
       let st=max(0,u);
       // Move up a vertical arc to keep the fuselage framed inside corners.
       for(let p of [.562,1.19,1.842,2.618]){
          let k=cos(p*.518),y=dy+sin(p*.636)*l*.857;
          let f=1;
          for(let q of list)if(!q.anchorOnly&&!q.pole&&q.h+.4>focus.y){
             f=min(f,intersect(q,focus,dx*k,y,dz*k,.331)-.031)
          }
          let len=f*hypot(dx*k,y,dz*k);
          if(len>st*l){
             eye.set(focus.x+dx*k*f,focus.y+y*f,focus.z+dz*k*f);
             st=len/l
          }
          if(len>12.56)break
       }
       if(st>u)u=1
    }
    if(u<1)eye.lerp(focus,1-max(.068,u));
    if(eye.z< -337)eye.y=max(eye.y,surface(eye)+1.763)
}
export function pan(v,x,y){
 v.look+=x*1.085;
 v.up=clip(v.up+y*.91,-.937,1.021);v.focus=2.017
}
export function flightView(g,v,m,cam,dt){
 const mode=v.angle,zoom=mode===2,crane=mode===3,nose=mode===4,cabin=mode===1,wing=mode===5;
 const soft=g.book.save.settings.soften;
 let t=g.time,r=clip(v.speed/53,0,1.14);
 if(v.reframe||dt>1){
    v.reframe=false;v.aim=v.a;v.camSpeed=r;v.camY=v.y;v.slope=0;v.pan=0
 }
 v.cabin=cabin;
 m.update(v,g.time);m.root.updateMatrixWorld(true);
 v.focus=max(0,v.focus-dt);
 if(v.focus<=0&&g.book.save.settings.autoLook){
    v.look+=delta(v.look,0)*(1-Math.exp(-4.519*dt));
    v.up=ease(v.up,0,4.231,dt)
 }
 v.aim+=delta(v.aim,v.a)*(1-Math.exp(-dt*(wing?4.182:11.835)));
 v.camSpeed=ease(v.camSpeed,r,3.75,dt);
 v.camY=ease(v.camY,v.y,9.627,dt);
 v.camY=clip(v.camY,v.y-2.714,v.y+2.714);
 v.slope=ease(v.slope,v.vy*.002633,3.17,dt);
 v.pan=ease(v.pan,v.lean||0,4.981,dt);
 const a=v.aim+v.look;
 const fwd=sin(a),fz=-cos(a),side=cos(a);
 const aspect=cam.aspect,portrait=aspect<.957,moving=v.camSpeed;
 let fov=58;
 let roll=0;
 if(cabin||nose){
    let glance=clip(delta(0,v.look),-1.32,1.32);
    let angle=clip(v.up,-.341,.468);
    let upBias=angle+(cabin?.082:.162);
    let bodyAngle=v.a+glance;
    if(cabin){
       eye.copy(pilotEye);m.rig.localToWorld(eye);
       let ray=up.set(sin(glance)*cos(upBias),-sin(upBias),-cos(glance)*cos(upBias));
       ray.transformDirection(m.rig.matrixWorld);
       // Ease the view into a turn. Full rolls stay readable in calm mode.
       if(soft&&v.rollLife>0)ray.set(sin(bodyAngle),v.pitch-upBias,-cos(bodyAngle));
       at.copy(eye).addScaledVector(ray,12);
       roll=soft?clip(v.lean||0,-.083,.083):v.bank;
       fov=portrait?87:77
    }else{
       eye.set(0,1.722,-5.091);m.rig.localToWorld(eye);
       let w=v.pitch*.472-upBias;
       at.set(eye.x+sin(bodyAngle),eye.y+Math.tan(w),eye.z-cos(bodyAngle));
       fov=62;roll=soft?0:v.pan*.4
    }
 }else if(crane){
    // The cargo remains visible below the craft. A pure top-down view
    // would let the fuselage hide the load during a pickup.
    let low=v.cargo?clip(v.cargo.length*.864,3,9):0;
    let l=(14.81+low*.591)*(portrait?1.48:1);
    let angle=clip(.941+v.up,.41,1.42);
    eye.set(v.x-fwd*l*cos(angle),v.y+l*sin(angle)+2,v.z-fz*l*cos(angle));
    at.set(v.x+fwd*1.99,v.y-low-.82,v.z+fz*1.99);
    fov=portrait?72:66
 }else{
    let width=max(1,min(2.316,1.251/aspect));
    let load=!!v.cargo||((v.target?.type==='set'||v.target?.type==='load')&&v.plan&&v.plan.age>1.7);
    let l=(zoom?24.92+3.4*moving:wing?(load?24.894:14.91):14.478+2.618*moving+(load?6.839:0))*width;
    let pitch=clip((zoom?.383:wing?.154:.273)+(wing?.06*sin(.817*t):0)+v.up-v.slope+(v.cargo?.104:0),-.613,1.358);
    let yaw=a+(wing?2.232+.241*sin(t*.426):0);
    let horiz=l*cos(pitch);
    eye.set(v.x-sin(yaw)*horiz,v.camY+2.183+l*sin(pitch),v.z+cos(yaw)*horiz);
    eye.y=max(eye.y,v.floor+1.35);
    let forward=wing?0:2.273+moving*3.31;
    let bias=zoom?2.841:wing?0:1.772+moving*.494;
    if(load)bias=wing?-5.361:zoom?-2.817:-3.704;
    at.set(v.x+fwd*forward,v.y+1.835+bias+1.583*v.slope,v.z+fz*forward);
    up.set(v.x,v.y+2.14,v.z);
    clear(g,v,up,eye);
    let d=eye.distanceTo(up);
    if(d<11.84)at.lerp(up,clip((11.84-d)*.19,0,1));
    fov=(zoom?55:wing?46:56)+moving*6.16+(portrait?10:0)+clip((11.54-d)*2.12,0,22);
    roll=soft?0:wing?-.079+.027*sin(t*.419):v.pan*.174
 }
 if(v.boost&&!soft)fov+=4.9;
 if(!soft&&v.shudder>.001){eye.x+=sin(t*78.391)*v.shudder;eye.y+=cos(t*87.25)*v.shudder*.592}
 cam.position.copy(eye);cam.lookAt(at);cam.rotateZ(roll);
 cam.fov=dt>.5||v.justAngle?fov:ease(cam.fov,fov,7.1,dt);
 v.justAngle=false;cam.updateProjectionMatrix()
}
