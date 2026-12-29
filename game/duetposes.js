import * as T from 'three';
const {PI,min,max,cos,sin,atan2,hypot,tan}=Math;
export const duoPoses=['定格','碰拳','合播','背靠背','挥手','迎风','远望'];
// Compose around the two people, preserving the world positions and live
// skeletons on entry, even in the middle of a swing. All changes are private
// to the photo session. Align along the strip of ground already free of walls.
export function photoDuet(g){
   const people=[g.ped,g.duo.actor],at=people.map(o=>o.position.clone());
   const focus=at[0].clone().lerp(at[1],.5),snap=[];
   for(let root of people){
      const mesh=root.children[0];
      for(let b of [root,mesh,...mesh.skeleton.bones])snap.push([b,b.position.clone(),b.quaternion.clone(),b.scale.clone()])
   }
   const along=at[1].clone().sub(at[0]),dx=along.x,dz=along.z;
   const gap=hypot(dx,dz),ideal=atan2(-dz,dx);
   let bearing=ideal,side=1;
   if(cos(g.ped.rotation.y-ideal)<0){bearing+=PI;side=-1}
   const normal=new T.Vector3(-sin(bearing),0,-cos(bearing));
   const inward=new T.Vector3(dx,0,dz).normalize();
   function undo(){
      for(let [o,v,q,s] of snap){o.position.copy(v);o.quaternion.copy(q);o.scale.copy(s)}
   }
   function arrange(pose){
      undo();
      if(!pose||g.p.air)return;
      const span=min(gap,[1,1.115,.834,.643,1.04,1.41,.904][pose]);
      const middle=focus.clone().addScaledVector(normal,.255);middle.y+=1.343;
      for(let i=0;i<2;i++){
         const a=people[i],s=(i?-1:1)*side,d=i?-1:1;
         a.position.copy(focus).addScaledVector(inward,-d*span*.5);
         a.position.y=at[i].y;
         a.rotation.y=bearing+s*[0,0,-.081,1.19,.066,0,-.178][pose];
         const t=i?5.64:2.71;
         if(pose===1){
            const target=middle.clone().addScaledVector(inward,-d*.047);
            a.userData.pose('bump',t,{side:s,target})
         }else if(pose===2)a.userData.pose(a.userData.role?'call':'salute',t);
         else if(pose===3){a.userData.pose('backstage',t,s);a.userData.scarf(t)}
         else if(pose===4)a.userData.pose('signal',t,s);
         else if(pose===5)a.userData.pose(i?'salute':'wing',t);
         else a.userData.walk(0,0,t)
      }
   }
   function frame(mode,pose,fov){
      const tall=g.cam.aspect<.87,air=g.p.air,glide=g.p.gliding;
      let angle=bearing+(pose===6?.126:PI-.047);
      let y=[0,.963,1.278,1.431][mode],distance=[0,4.26,2.94,2.482][mode],elev=.051;
      let spread=people[0].position.distanceTo(people[1].position);
      let margin=(mode===3?.834:pose===4?1.416:pose===5?1.798:1.188);
      if(air){
         angle=g.ped.rotation.y+[0,.3,2.85,3.07][mode];y=1;
         margin=glide?[0,7.924,4.3,1.3][mode]:1.759;
         distance=max([0,7.5,5.35,4.21][mode],(absVertical()+1.98)/(2*tan(fov*PI/360)));
         elev=[0,.25,.18,-.11][mode]
      }
      distance=max(distance,(spread+margin)*.546/(g.cam.aspect*tan(fov*PI/360)));
      if(tall)elev+=.044;
      return {angle,distance,y,elev}
   }
   function absVertical(){return Math.abs(at[0].y-at[1].y)}
   return {undo,arrange,frame,focus}
}
