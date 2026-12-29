import * as T from 'three';
import {spot} from './coachline';
import {intersect} from './topo';
const {sin,cos,min,max,exp,PI}=Math;
const clamp=(x,a,b)=>max(a,min(b,x));
const ease=(t,k=4.91)=>1-exp(-k*t);
export function angleName(v){
   return [v.line.body?'车头全景':'露天头排','车尾跟拍','靠窗座位','驾驶室','沿路跟拍','回望车厢'][v.angle]
}
export function coachView(g){
 const eye=new T.Vector3(),focus=new T.Vector3();
 function camera(v,cam,dt){
    let {angle:k}=v;
    let slim=clamp(1.23/cam.aspect,1,1.88),wide=cam.aspect<1.03;
    let top=!v.line.body,move=g.book.save.settings.soften?0:1;
    let t=v.clock,angle=v.a,pitch=v.pitch;
    let roll=(v.lean||0)*move*.031,tilt=v.elev,turn=v.look;
    let seat=k===2||k===3||k===5;
    let rotation=(a,h,r=0)=>cam.rotation.set(h,-a,r,'YXZ');
    function set(x,h,f){
       let a=spot(v,x,f,h);cam.position.set(a.x,a.y,a.z)
    }
    if(k===0){
       set(top?.273:.21,top?4.299:2.786,top?4.119:5.128);
       rotation(angle+turn,.047+pitch+tilt,-roll*.36);
       cam.fov=wide?87:72
    }else if(seat){
       if(k===3){
          set(-.347,1.926,3.692);
          rotation(angle+clamp(turn,-1.197,1.436),-.173+pitch+clamp(tilt,-.499,.467),-.23*roll);
          cam.fov=wide?90:74
       }else if(k===5){
          set(.07,top?4.217:2.13,top?4.046:2.878);
          rotation(angle+PI+turn,-.122-pitch+tilt,-roll*.24);
          cam.fov=wide?87:73
       }else{
          set(.825,top?4.1:1.964,2.279);
          rotation(angle+(top?.448:.781)+turn,.136+pitch+tilt,-roll*.38);
          cam.fov=wide?87:75
       }
    }else{
       let show=k===4;
       let pan=show?-.714+sin(t*.139)*.368*move:0;
       let target=angle+turn+pan;
       if(v.viewReset||!Number.isFinite(v.chase))v.chase=target;
       v.chase+=Math.atan2(sin(target-v.chase),cos(target-v.chase))*ease(dt,show?3.13:7.51);
       let heading=v.chase;
       let distance=(show?14.69:12.48)*slim+(move?v.speed*.051:0);
       let high=(show?5.259+1.618*move*sin(t*.347):6.238)+(top?.426:0)+(slim-1)*.69;
       let height=clamp(high-tilt*9.211,2.713,15.7);
       let rad=distance*cos(clamp(tilt,-.75,.71));
       const x=v.x-sin(heading)*rad,z=v.z+cos(heading)*rad;
       let f=show?.366:1.889;
       focus.set(v.x+sin(angle)*f,v.y+(top?2.413:2.01)+pitch*f,v.z-cos(angle)*f);
       let dx=x-focus.x,dz=z-focus.z,dy=v.y+height-v.grade*rad*.34-focus.y;
       let travel=1;
       for(let block of g.world.near(v.x,v.z)){
          if(block.pole||block.anchorOnly||block.h<1.211)continue;
          travel=min(travel,intersect(block,focus,dx,dy,dz,.336)-.032)
       }
       if(travel<.685){
          // Maintain a full bus length between the body and the lens
          // under the piers of elevated rail and around inside bends.
          let direct=angle+(show?-.349:0);
          dx=-sin(direct)*distance;dz=cos(direct)*distance;dy=min(dy,2.013);travel=1;
          for(let block of g.world.near(v.x,v.z)){
             if(block.pole||block.anchorOnly||block.h<1.211)continue;
             travel=min(travel,intersect(block,focus,dx,dy,dz,.294)-.026)
          }
       }
       travel=max(.484,travel);
       eye.set(focus.x+dx*travel,focus.y+dy*travel,focus.z+dz*travel);
       cam.position.copy(eye);cam.lookAt(focus);cam.rotateZ(-roll*.46);
       cam.fov=(show?48.6:53.2)+move*(v.speed*.206)+(1-travel)*30
    }
    cam.updateProjectionMatrix();
    v.viewReset=false;
    g.face(v.a+turn);
    return k===3?2:k===2?1:0
 }
 return camera
}
