import * as T from 'three';
import {clamp} from './scenery';
import {ribbons} from './drawkite';
import {silkKite} from './kitepaint';
import {kiteTints} from './skyexpress';
import {roost} from './kitephysics';
const {sin,cos,PI,hypot,max,min}=Math;
const kiteCloth=kiteTints.map(c=>new T.Color(c));
const pearl=new T.Color(0xfff8c9),copper=new T.Color(0xffc338),navy=new T.Color(0x211547),coral=new T.Color(0xff4939),frost=new T.Color(0x79fffb);
const pt=()=>new T.Vector3();
// Visible in free camera, photographs and replays. Target rings, on the
// other hand, belong to the HUD layer and never appear on a postcard.
export function windHarbor(scene,layer,gate){
   const root=new T.Group();scene.add(root);root.visible=false;
   const library=[],pool=[],cord=ribbons(root);
   const ring=gate(),ghost=gate(),marker=gate();layer.add(ring,ghost,marker);
   const a=pt(),b=pt(),c=pt(),d=pt(),e=pt(),offset=pt(),tip=pt(),origin=pt(),ball=pt(),cross=pt();
   function tail(base,side,time,index){
      let t=time*4.2+side*.54+index*.748;
      let col=kiteCloth[index],l=[14.33,13.03,19.2,15.2][index];
      for(let j=0;j<=20;j++){
         let h=j/20,phase=t-h*10.52,fan=.16+h*.84;
         let x=side*(1.8+5.2*h+.61*fan*sin(phase*.93));
         let y=-.92-2.55*h+.83*sin(phase)*fan-.47*h*h;
         let z=1.53+l*h;
         let w=(.281+.102*sin(h*PI))*(1-min(1,max(0,(h-.86)/.14)));
         origin.set(x,y,z).applyQuaternion(base.quaternion).add(base.position);
         offset.set(w*cos(phase*.3),w*sin(phase*.3),0).applyQuaternion(base.quaternion);
         c.copy(origin).sub(offset);d.copy(origin).add(offset);
         if(j){
            let color=j===3||j===17||j===18?pearl:col;
            cord.quad(a,b,d,c,color,1);
            cord.line(a,c,.049,copper,.934);cord.line(b,d,.037,pearl,.927);
            if(j%4===0||j>17)cord.line(c,d,.054,pearl,.957)
         }
         a.copy(c);b.copy(d)
      }
   }
   function draw(j,t,index,p,cam){
      if(!j?.stations){root.visible=false;return}
      root.visible=true;cord.begin(cam);
      for(let b of pool)if(b)b.visible=false;
      for(let q of j.stations){
         if(q.n<index-1||q.n>index+4)continue;
         const pos=roost(q,t),type=q.model,k=(q.n%8>=4?4:0)+type;
         let obj=pool[k];
         if(!obj){
            if(!library[type])library[type]=silkKite(type);
            obj=pool[k]=library[type].clone();
            root.add(obj)
         }
         obj.visible=true;obj.position.set(pos.x,pos.y,pos.z);
         let phase=t*(2.18+type*.174)+q.phase;
         obj.rotation.set(.027*sin(phase*.78),-q.a,pos.bank,'YXZ');
         const w=[.123,.083,.111,.097][type];
         obj.children[0].rotation.z=-(w*sin(phase)+.022);
         obj.children[1].rotation.z=w*sin(phase+.17)+.022;
         if(q.n<=index+2&&hypot(pos.x-p.x,pos.z-p.z)<260){
            tail(obj,-1,t,type);tail(obj,1,t,type);
            for(let side of [-1,1]){
               let x=side*2.59,y=-3.08;
               a.set(x,y,1.52).applyQuaternion(obj.quaternion).add(obj.position);
               for(let u=1;u<=6;u++){
                  let h=u/6;
                  b.set(x+.38*h*sin(phase*2-u*.61),y-h*1.23,1.52+h*(1.63+.58*cos(phase*2.11))).applyQuaternion(obj.quaternion).add(obj.position);
                  cord.line(a,b,.092,u===4?pearl:coral,.97,.94,u===6?.02:1);
                  a.copy(b)
               }
            }
         }
      }
      cord.end()
   }
   const line=ribbons(layer);
   function guide(cam,p,s){
      ring.visible=marker.visible=ghost.visible=false;
      line.begin(cam);
      if(!s||s.done||!s.net){line.end();return}
      const q=s.net,pos=roost(q,s.t),drawn=s.phase==='draw',approach=s.phase==='air';
      const r=hypot(p.x-pos.x,p.z-pos.z);
      let bright=drawn&&s.lock||approach&&s.canCatch;
      if(s.phase!=='catch'&&r>2.8){
         ring.visible=true;ring.position.set(pos.x,pos.y,pos.z);ring.rotation.y=-q.a;
         ring.scale.setScalar(s.ring/.85);
         ring.material.uniforms.ink.value.set(bright?0xffbe32:0x27ffed);
         ring.material.uniforms.alpha.value=clamp((r-2.8)/10,0,1)*.86
      }
      if(drawn){
         let k=s.ideal.destination,z=s.ideal.point,success=s.ideal.distance<=s.ring;
         // Actual receiving plane and its predicted position at gold timing.
         if(hypot(k.x-pos.x,k.z-pos.z,k.y-pos.y)>2.3){
            ghost.visible=true;ghost.position.set(k.x,k.y,k.z);ghost.scale.setScalar(s.ring/.85);ghost.rotation.y=-q.a;
            ghost.material.uniforms.ink.value.set(0xffd47f);ghost.material.uniforms.alpha.value=.316
         }
         marker.visible=true;marker.position.set(z.x,z.y,z.z);
         marker.quaternion.copy(cam.quaternion);marker.scale.setScalar(clamp(r*.0311,1.9,4.59));
         marker.material.uniforms.ink.value.set(success?0xffbb34:0xff6374);marker.material.uniforms.alpha.value=.96;
         origin.set(k.x,k.y,k.z);tip.set(z.x,z.y,z.z);
         const w=max(.153,r*.00231);
         for(let i=0;i<4;i++){
            let v=i*PI/2;
            a.set(cos(v),sin(v),0).applyQuaternion(cam.quaternion);
            b.copy(origin).addScaledVector(a,w*1.56);
            c.copy(origin).addScaledVector(a,w*6.13);
            line.line(b,c,w*1.4,navy,.82);line.line(b,c,w*.671,pearl)
         }
         if(!success){
            const n=min(11,2+Math.floor(origin.distanceTo(tip)/5));
            for(let i=0;i<n;i++){
               a.lerpVectors(origin,tip,i/n);b.lerpVectors(origin,tip,(i+.58)/n);
               line.line(a,b,w,coral,.82)
            }
         }
      }
      if(s.phase==='return'||approach&&s.canCatch&&s.airtime-s.age<.562||s.phase==='catch'){
         let pulling=s.phase==='return',point=pulling?roost(s.station,s.t):pos;
         let col=pulling?coral:copper;
         ball.set(p.x,p.y+.88,p.z);
         for(let side of [-1,1]){
            tip.set(point.x+side*1.94*cos(point.a),point.y+.07,point.z+side*1.94*sin(point.a));
            cross.set(0,1,0);e.copy(tip).sub(ball);cross.cross(e).normalize();
            a.copy(ball);
            for(let i=1;i<=16;i++){
               let k=i/16,rise=sin(k*PI);
               b.lerpVectors(ball,tip,k).addScaledVector(cross,side*rise*.815);
               b.y+=rise*(.55+.169*sin(18*s.t-8*k));
               line.line(a,b,.189,col,.21);line.line(a,b,.073,col);line.line(a,b,.031,pulling?pearl:frost);
               a.copy(b)
            }
         }
      }
      line.end()
   }
   function frame(g,d,photo){
      const s=d.step?.cloud;
      if(!s||d.job?.kind!=='airpass'){
         if(root.visible){root.visible=false;guide(g.cam,g.p,null)}
         return
      }
      draw(d.job,s.t,s.index,g.p,g.cam);
      if(!photo)guide(g.cam,g.p,s)
   }
   return {root,frame,draw}
}
