import * as T from 'three';
import {Kit,halo,ellipse} from './atelier';
import {point} from './fairing';
import {shortcuts} from './yunBook';
import {deep,bronze,jade,ice,gilt,plated,slice} from './yunPier';
const {sin,cos,PI}=Math;
function ticket(){
   let k=new Kit(0,0,722,[]),g=plated(k);
   g.box(0,0,0,.923,.517,.072,bronze);
   k.gl.box(0,0,0,.887,.47,.079,gilt);
   for(let s of [-1,1]){
      let z=.045*s;
      g.box(.251*s,0,z,.041,.439,.016,deep);
      for(let j=-3;j<=3;j++)g.box(.342*s,.05*j,z,.082,.019,.018,j%2?deep:bronze);
      halo(g,-.111*s,0,z,.157,.014,deep,21,'z');
      slice(g,-.111*s,0,z,.0,.089,0,PI*2,deep,4);
      for(let t of [-1,1])g.box(0,.177*t,z,.841,.014,.012,deep)
   }
   return k.finish()
}
function marker(){
   let k=new Kit(0,0,1,[]);
   for(let j=0;j<4;j++){
      let t=j*PI*.5;
      slice(k.gl,0,.0,0,.868,.922,t+.161,t+1.348,ice,16,'y');
      slice(k.gl,0,.012,0,1.01,1.044,t+.353,t+1.196,gilt,9,'y')
   }
   for(let i=0;i<16;i++){
      let a=i*PI*.125,x=.991*cos(a),z=.991*sin(a);
      k.gl.rod(x,0,z,x,i%4===0?.318:.126,z,.024,.009,i%4===0?gilt:ice,4)
   }
   return k.finish()
}
function feather(){
   let k=new Kit(0,0,412,[]);
   for(let s of [-1,1]){
      const a=[0,.141,.0],b=[s*.681,.281,-.211],c=[s*.175,.026,-.02],d=[s*.411,-.348,.177],e=[0,-.073,.021];
      k.gl.face(a,b,c,e,gilt);k.gl.face(e,c,d,null,0xff9641);
      point(k.b,e,b,.018,bronze,4)
   }
   ellipse(k.gl,0,.154,0,.109,.134,.118,gilt,8,4);
   halo(k.gl,0,0,0,.821,.031,0xffb632,36,'z');
   halo(k.b,0,0,0,.885,.014,jade,36,'z');
   for(let j=0;j<4;j++){
      let a=j*PI*.5;
      k.gl.box(.873*cos(a),.873*sin(a),0,.097,.099,.084,gilt)
   }
   return k.finish()
}
export function cloudMarks(region){
   let root=new T.Group(),face=ticket(),base=marker();
   root.add(face,base);region.root.add(root);
   let f=feather(),stamps=shortcuts.map((q,i)=>{
      let v=i?f.clone():f;
      v.scale.setScalar(1.417);v.position.copy(q);root.add(v);return v
   });
   let ring=marker();ring.scale.set(5.021,3.37,5.021);root.add(ring);
   let preview=marker();preview.scale.setScalar(3.17);root.add(preview);
   function frame(cam,t,s,v,q,film){
      root.visible=!film;
      if(film)return;
      base.visible=face.visible=!!q&&!s.aboard&&!s.challenge&&q.kind==='find';
      ring.visible=!!s.challenge&&!!q;
      let next=ring.visible?region.perches[s.challenge.index+1]:null;
      preview.visible=!!next;
      if(base.visible){
         let height=q.y+(q.air?.0:.146);
         face.position.set(q.x,height+.867+.16*sin(2.71*t),q.z);
         let l=cam.position.distanceTo(face.position);
         face.scale.setScalar(1.04+Math.min(l*.021,3.3));
         face.rotation.set(.036,t*1.779,.206,'YXZ');
         base.position.set(q.x,height,q.z);
         base.rotation.y=-.523*t;
         base.scale.setScalar(1+.046*cos(2.211*t));
      }
      if(ring.visible){
         ring.position.set(q.x,q.y+3.247,q.z);
         ring.quaternion.copy(cam.quaternion);
         ring.rotateX(PI*.5);ring.rotateY(t*.916);
         if(next){
            preview.position.set(next.x,next.y+3.14,next.z);
            preview.quaternion.copy(cam.quaternion);preview.rotateX(PI*.5);preview.rotateY(t*.582)
         }
      }
      for(let [i,m] of stamps.entries()){
         m.visible=!s.challenge&&!v.stamps.includes(i);
         if(!m.visible)continue;
         m.position.y=shortcuts[i].y+1.293+.223*sin(t*1.775+i);
         m.quaternion.copy(cam.quaternion);
         m.rotateY(.32*cos(t*2.24+i));m.rotateZ(.103*sin(t*2.351+i))
      }
   }
   return {frame,root}
}
