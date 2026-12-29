import * as T from 'three';
import {person} from './people';
import {themes} from './wings';
import {contactShadow} from './wardrobe';
import {addProps,attend} from './gestures';

const {PI,sin,cos,atan2}=Math;
export function playerOnSet(k,variant,x,z,yaw,theme){
   const root=person(variant),mesh=root.children[0],actor=root.userData;
   if(!variant)actor.paint(themes[theme]||themes[0]);else actor.level(true);
   root.position.set(x,0,z);root.rotation.y=yaw;
   k.scene.add(root);
   const shade=actor.shade||contactShadow();
   if(!actor.shade)root.add(shade);
   shade.position.y=.024;
   const props=variant?addProps(root,variant):null;
   const {bones,head,spine,hip,legs,arms}=actor.joints;
   let sitting=false;
   function pose(t,state,look=null,walking=0,dt=.016,mood=0){
      const rest=state==='chat'||state==='seat'||state==='listen'||state==='mix';
      const talk=state==='chat'||state==='speak',seated=state==='mix';
      const breath=sin(t*2.47),wave=sin(t*1.764),scan=cos(t*.939+.3),glance=sin(t*3.237+1.42);
      if(rest||sitting){
         bones[hip].rotation.set(0,0,0);
         for(let q of arms)bones[q[1]].rotation.set(0,0,0)
      }
      actor.walk(walking*dt,walking,t);
      shade.visible=!rest;
      if(props)props.phone.visible=props.parasol.visible=false;
      if(rest){
        const lift=(.561/mesh.scale.y);
        bones[hip].position.set(0,lift,.015);
        bones[hip].rotation.set(-.067,0,0);
        bones[spine].rotation.set((seated?-.179:-.069)+.024*breath,.108*scan+.078*mood,.026*wave,'YXZ');
        for(let i=0;i<2;i++){
          let s=i?1:-1,[leg,shin,shoe]=legs[i];
          const pitch=1.539+.054*s;
          bones[leg].rotation.set(pitch+.067,0,s*.117);
          bones[shin].rotation.set(-pitch-.079-.16*s,0,0);
          bones[shoe].rotation.set(.079+.16*s,0,-s*.116);
          const [arm,elbow]=arms[i];
          let play=talk&&i===1;
          bones[arm].rotation.set(.471+(play?.384+.199*wave:.087*breath),.133*s,s*.274);
          bones[elbow].rotation.set(1.241+(play?.13+.382*glance:.124*wave),.079*s,-.074*s);
        }
        actor.scarf(t)
      }else if(props){
        attend(root,t,dt,null,props,false,variant,100,state==='speak'?'explain':state)
      }
      if(look||rest){
        let rx=look?look.x-root.position.x:0,rz=look?look.z-root.position.z:-1;
        let yaw=look?atan2(-rx,-rz)-root.rotation.y:0;
        let turn=T.MathUtils.clamp(atan2(sin(yaw),cos(yaw)),-.996,.996);
        let pitch=look?T.MathUtils.clamp(atan2(look.y-(rest?1.244:1.601),Math.hypot(rx,rz)),-.44,.451):-.176;
        bones[head].rotation.set(pitch+.068+(seated?-.161:0)+.038*wave+(talk?.059*glance:0),turn*.812+.051*scan,.047*breath+.082*mood,'YXZ');
        bones[spine].rotation.y+=turn*.173
      }
      sitting=rest
   }
   k.clean(()=>{
      shade.geometry.dispose();shade.material.dispose();
      mesh.skeleton.dispose();
      if(!variant)mesh.geometry.dispose()
   });
   return {root,mesh,pose}
}
