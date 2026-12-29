import * as T from 'three';
import {Batch,flat} from './scenery';
const {sin,cos,PI}=Math;
const ink=0x49203e,foil=0xffa723,sun=0xffdd58,ivory=0xfff8c2,teal=0x51faed,red=0xff5432;
function band(b,r,s,from,to,k,z=0,n=8){
   const at=(v,d)=>[cos(v)*d,sin(v)*d,z];
   for(let i=0;i<n;i++){
      let a=from+(to-from)*i/n,h=from+(to-from)*(i+1)/n;
      b.face(at(a,r),at(h,r),at(h,s),at(a,s),k)
   }
}
function wreath(b){
   for(let i=0;i<8;i++){
      const angle=i*PI*.25,a=angle-.365,t=angle+.365;
      band(b,1,.96,a,t,ink);
      band(b,.996,.965,a+.004,t-.004,foil,.002);
      band(b,.977,.959,a+.007,t-.007,ivory,.005);
      band(b,1.027,1.017,a+.038,t-.038,sun,-.01);
      let p=(r,f,z=.008)=>[r*cos(angle)-f*sin(angle),r*sin(angle)+f*cos(angle),z];
      b.face(p(.873,0),p(1.07,.111),p(1.043,0,.055),p(1.07,-.111),red);
      b.face(p(.877,0,.037),p(1.032,.084,.055),p(.997,0,.066),p(1.035,-.081,.059),sun);
      b.face(p(1.185,0),p(1.079,.057),p(1.041,0,.148),p(1.079,-.057),ivory);
      for(let k of [-1,1]){
         b.rod(...p(1.068,.091*k),...p(1.125,.189*k,.041),.019,.006,foil);
         b.rod(...p(1.034,.142*k),...p(1.056,.232*k),.009,.009,teal)
      }
   }
}
export function swiftGates(g,s){
   const root=new T.Group(),ring=s.v.ring,art=new T.Group();root.add(art);
   root.userData.noMirror=true;
   let back;
   if(ring){
      const [x,y,z,a,r]=ring;
      root.position.set(x,y,z);root.rotation.y=-a;root.scale.setScalar(r);
      let b=new Batch();wreath(b);art.add(b.mesh(flat,false));
      const c=new Batch();
      for(let i=0;i<32;i++){
         let a=i*PI/16;
         band(c,1.135,1.123,a-.041,a+.042,i%4?ivory:teal,0,2)
      }
      back=c.mesh(flat,false);back.position.z=-.033;root.add(back);
      g.scene.add(root)
   }
   function draw(){
      if(!ring)return;
      let t=s.ready+s.t;
      root.visible=(!['back','wall'].includes(s.v.style)||s.t>(s.v.style==='back'?2.67:2.331))&&!s.hits;
      art.rotation.z=.117*sin(t*1.471);
      back.rotation.z=-.473*t;
      back.scale.setScalar(.972+.031*sin(t*4.36))
   }
   function stop(){
      root.removeFromParent();root.traverse(o=>{if(o.isMesh)o.geometry.dispose()})
   }
   draw();return {root,draw,stop}
}
