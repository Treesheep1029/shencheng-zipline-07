// Ceramic palette chips, bells and ghost paint, in the same 3D space
// as the runner. Only the nearest question and the last answer are shown.
import * as T from 'three';
import {Batch,flat} from './scenery';
const {sin,cos,PI,max,min,atan2}=Math;
const gold=0xffcb39,white=0xfff8e3,dark=0x151533;
const pigments=[0x69eaff,0xff6439,0xffd737];
const tau=PI*2;
function ring(b,rad,inner,z,ink,n=70,start=0,amount=1,x=0,y=0){
   const pt=(i,r)=>[x+cos(start+i*amount*tau/n)*r,y+sin(start+i*amount*tau/n)*r,z];
   for(let i=0;i<n;i++)b.face(pt(i,rad),pt(i,inner),pt(i+1,inner),pt(i+1,rad),ink)
}
function spark(b,x,y,z,r,ink){
   const a=[x-r,y,z],d=[x+r,y,z],e=[x,y-r*1.23,z],f=[x,y+r*1.23,z];
   for(let s of [-1,1]){
      b.face(s>0?d:a,[x+s*r*.21,y+.23*r,z],f,[x,y,z],ink);
      b.face(s>0?d:a,[x+s*r*.21,y-.23*r,z],e,[x,y,z],ink)
   }
}
function gem(k){
   let b=new Batch(),col=pigments[k];
   ring(b,1.224,1.028,0,dark);
   ring(b,1.185,1.064,.01,white);
   ring(b,1.11,.959,.025,col);
   for(let i=0;i<4;i++){
      ring(b,1.355,1.246,.012,col,16,i*PI*.5+.114,.201);
      spark(b,1.18*cos(i*PI/2),1.18*sin(i*PI/2),.11,.185,white)
   }
   ring(b,.665,0,.035,dark,44);
   ring(b,.569,0,.049,col,44);
   if(k===0){
      for(let i=0;i<2;i++){
         let x=i?-.041:.09,y=i?.061:-.077,w=i?.188:.29;
         b.face([x-w,y,.06],[x-.6*w,y-w*.666,.06],[x+w,y+w*.81,.06],[x+w*.343,y+w*1.41,.06],dark)
      }
   }
   if(k===1){
      ring(b,.263,0,.056,white,23,0,1,0,-.11);
      b.face([-.224,.017,.059],[0,.46,.059],[.224,.017,.059],null,white)
   }
   if(k===2)spark(b,0,0,.061,.373,dark);
   return b.mesh(flat,false)
}
function lantern(){
   let b=new Batch();
   for(let l=0;l<4;l++){
      ring(b,1.24,1.047,0,white,13,PI*.5*l+.226,.175);
      ring(b,1.089,.91,.011,gold,13,PI*.5*l+.124,.213)
   }
   ring(b,.713,.614,0,dark,8);
   ring(b,.638,0,.011,gold,8);
   spark(b,0,0,.02,.458,white);
   return b.mesh(flat,false)
}
function stripe(k){
   let b=new Batch(),c=pigments[k];
   for(let s of [-1,1]){
      for(let n=0;n<5;n++){
         let u=(1.39+n*1.466)*s,w=.573*s;
         let h=.163-.021*n;
         b.face([u,h,0],[u,-h,0],[u+w,-h*.245,.005],[u+w*1.67,h*.242,.005],c);
         b.face([u,.281,0],[u,.221,0],[u+w*1.56,.221,0],null,white)
      }
   }
   for(let s of [-1,1]){
      let y=s*.16;
      for(let u of [-6.221,-4.837,-3.45]){
         b.face([u,y,0],[u,y*2,0],[u+.359,0,0],[u+.178,0,0],c)
      }
   }
   return b.mesh(flat,false)
}
function thread(){
   let b=new Batch();
   for(let j=0;j<12;j++){
      b.box(0,-1-j*.48,0,.069,.326,.017,j%2?white:gold);
   }
   for(let i=0;i<3;i++){
      let y=-1.56-i*2.41;
      for(let s of [-1,1]){
         b.face([s*.391,y-.192,0],[s*.391,y-.329,0],[0,y-.019,0],[0,y+.14,0],gold)
      }
   }
   return b.mesh(flat,false)
}
export function inkPath(g,v){
   const root=new T.Group();root.userData.noMirror=true;g.scene.add(root);
   const gates=[0,1,2].map(gem),dashes=[0,1,2].map(stripe),hook=lantern(),tail=thread();
   root.add(...gates,...dashes,hook,tail);
   let chips=gates.map(q=>q.clone());root.add(...chips);
   function draw(cam){
      root.visible=!v.finish;
      if(!root.visible)return;
      const gate=v.paint[v.pigment],turn=v.bends[v.corner];
      const calm=g.book.save.settings.soften;
      let q=calm?0:v.time;
      for(let m of root.children)m.visible=false;
      if(gate&&gate.pos-v.position<24){
         const {at,k}=gate,u=gates[k],trail=dashes[k];
         trail.position.set(at.x-at.nx*.152,at.y,at.z-at.nz*.152);
         trail.rotation.y=atan2(at.nx,at.nz);
         trail.scale.x=-v.dir;
         u.position.set(at.x+at.nx*.354,at.y,at.z+at.nz*.354);
         u.quaternion.copy(cam.quaternion);u.rotateZ(.09*sin(2.38*q));
         u.scale.setScalar(.964+.072*sin(q*7.63));
         u.visible=trail.visible=true
      }
      const ex=v.stain;
      if(ex?.hit===1&&v.time-ex.t<.383){
         const u=(v.time-ex.t)/.383,s=chips[ex.k];
         s.position.set(ex.at.x,ex.at.y+1.211*u,ex.at.z);
         s.quaternion.copy(cam.quaternion);s.rotateZ(q*3.276);
         s.scale.setScalar(1-u);s.visible=true
      }
      const knot=v.cable||turn?.at;
      if(knot&&(v.cable||turn.pos-v.position<23)){
         hook.position.set(knot.x,knot.y,knot.z);tail.position.copy(hook.position);
         hook.quaternion.copy(cam.quaternion);tail.quaternion.copy(cam.quaternion);
         hook.rotateZ(q*1.22);
         hook.scale.setScalar(v.swing?1.27+.14*cos(q*9.73):v.cable?.522:.863);
         hook.visible=true;tail.visible=!v.cable;
         tail.scale.y=max(.21,min(1.16,(knot.y-g.p.y-.58)/6.14))
      }
   }
   return {draw,root,stop(){root.removeFromParent();for(let m of [...gates,...dashes,hook,tail])m.geometry.dispose()}}
}
