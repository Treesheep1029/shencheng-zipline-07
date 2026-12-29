import * as T from 'three';
import {U} from './look';
import {pressTime,flyingTime,holdTime} from './pointlaunch';
const {min,max,cos,sin,PI,hypot,abs}=Math,TAU=2*PI;
const {smoothstep}=T.MathUtils;
export function plumeLayer(parent,capacity=9000,order=4){
   const geometry=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(capacity*3),3),
      colors=new T.BufferAttribute(new Float32Array(capacity*4),4);
   geometry.setAttribute('position',positions.setUsage(T.DynamicDrawUsage));
   geometry.setAttribute('color',colors.setUsage(T.DynamicDrawUsage));
   const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,fog:false});
   material.forceSinglePass=true;
   const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=mesh.visible=false;mesh.userData.noMirror=true;mesh.renderOrder=order;
   parent.add(mesh);
   const colorsCache=new Map();
   let n=0;
   function v(p,c,a){
      positions.setXYZ(n,p[0],p[1],p[2]);colors.setXYZW(n,c.r,c.g,c.b,min(1,max(0,a)));n++
   }
   function petal(a,b,c,d,color,opacity=1,fade=opacity){
      if(n+6>capacity||opacity<=.002&&fade<=.002)return;
      if(!color.isColor){
         if(!colorsCache.has(color))colorsCache.set(color,new T.Color(color));
         color=colorsCache.get(color)
      }
      v(a,color,opacity);v(b,color,opacity);v(c,color,fade);
      if(d){v(a,color,opacity);v(c,color,fade);v(d,color,fade)}
   }
   function done(){
      geometry.setDrawRange(0,n);mesh.visible=n>0;
      if(n){
          for(let a of [positions,colors]){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}
      }
      n=0
   }
   function clear(){n=0;mesh.visible=false}
   function dispose(){mesh.removeFromParent();geometry.dispose();material.dispose()}
   return {petal,done,clear,dispose,mesh}
}
const gold=0xffad26,cream=0xfff6d6,blush=0xff485e,ink=0x3c1938,melon=0x34ffe0;
export function springPetals(parent,primary){
   const {petal,done,clear}=plumeLayer(parent,5304);
   const foot=new T.Vector3();
   function draw(p,base){
      const o=p.pounce;
      if(!o||!Number.isFinite(o.y)){clear();return}
      const soft=U.fCalm.value>.5;
      const rich=U.fDetail.value>.5;
      const air=o.state===2;
      const out=air?o.t:0;
      const ready=o.ready||o.state;
      const golds=o.loaded?o.perfect:ready&&o.remaining<=o.gold&&o.remaining>=-.072;
      const tint=golds?gold:ready?melon:base;
      const accent=golds?blush:ready?base:melon;
      const aa=o.out??o.run,dx=sin(aa),dz=-cos(aa);
      const xyz=(x,y,z)=>[o.x-dz*x+dx*z,o.y+y,o.z+dx*x+dz*z];
      const arc=(a,r,h=.051)=>xyz(r*sin(a),h,r*cos(a));
      // The two blades on the crown meet at the leading edge on contact.
      const age=o.state?o.loaded?o.t:abs(o.remaining):0;
      const f=air?min(1,out/.377):0;
      const opening=1-(1-f)**2;
      const cock=o.loaded?air?1:min(1,age/pressTime):0;
      const on=air?1-f:o.state?o.loaded?1:1-smoothstep(age,.057,holdTime):
          smoothstep(o.span-o.remaining,0,.119);
      const approach=o.state?0:smoothstep(o.remaining,0,o.span);
      const far=1+.842*approach;
      const radius=far*(1.142+(soft?0:4.13*opening)-cock*.336);
      const twist=(soft?0:1)*(.549*approach+.078*age+.642*opening);
      const petals=(f,r,w,u,v,al,col,t=8)=>{
          let start=arc(f+u,r),end=arc(f+u,r+w);
          for(let i=1;i<=t;i++){
             const a=f+u+i/t*(v-u),s=arc(a,r),e=arc(a,r+w);
             petal(start,end,e,s,col,al);start=s;end=e
          }
      };
      if(primary&&on>.011){
         // Broken gilded arcs with an ink edge remain legible above pale concrete.
         const edge=.063*far;
         const weight=on*(ready?.975:.693);
         for(let i=0;i<4;i++){
            const a=twist+i*PI*.5;
            petals(a,radius-.026,edge+.057,.074,1.524,.557*weight,ink,11);
            petals(a,radius,edge,.089,1.491,weight,tint,11);
            petals(a,radius-.143*far,.018*far,.091,1.21,.772*weight,cream,8);
            if(rich)for(let j=0;j<5;j++){
               const b=a+.143+.097*j;
               petal(arc(b,radius-.186*far),arc(b+.043,radius-.186*far),
                  arc(b+.043,radius-.264*far),arc(b,radius-.264*far),cream,.942*weight)
            }
         }
         for(let sign of [-1,1]){
            const f=sign*(.099+approach*.727);
            for(let k of [0,PI]){
               let a=k+f;
               const head=arc(a,radius+.146*far,.061),tip=arc(a+sign*.501,radius+.418*far,.054);
               const notch=arc(a+sign*.227,radius+.194*far,.059);
               petal(head,arc(a+sign*.343,radius+.118*far),tip,null,tint,weight);
               petal(head,notch,arc(a+sign*.127,radius+.347*far),null,cream,weight)
            }
            const arrow=(x,z,h=.064)=>xyz(sign*x*far,h,radius+z*far);
            petal(arrow(0,.181),arrow(.379,.007),arrow(.226,.277),arrow(0,.554),tint,weight);
            petal(arrow(0,.375),arrow(.086,.322),arrow(0,.456),null,cream,weight)
         }
         if(rich&&o.loaded&&!soft){
            for(let i=0;i<36;i++){
               const a=i*TAU/36,r=radius-.25+.172*cos(i*2.287);
               const h=(.133+.18*cos(i*11)+.221*cock)*(1+.541*opening);
               const u=arc(a,r,.037),v=arc(a+.028,r,.037);
               petal(u,v,arc(a+.087,r+.032,h),null,i%3?tint:cream,weight,0)
            }
         }
      }
      if(soft||!o.loaded){done();return}
      const ash=1-smoothstep(out,.112,.528);
      if(primary&&rich&&ash>.001){
         const t=out+cock*.137;
         for(let i=0;i<34;i++){
             const a=i*2.4,r=.307+(1+.83*cos(i*2.764))*t*(air?4.877:1.98);
             let lum=.697+.267*cos(i*.482),w=(.029+.034*lum)*ash;
             let u=sin(a)*r,b=cos(a)*r-.3*opening;
             let y=.024+max(0,(2.053+1.572*sin(i*1.273))*t-4.1*t*t);
             let fold=t*6+a,tip=cos(fold)*w,lobe=sin(fold)*w;
             const z=xyz(u,y+1.962*w,b),l=xyz(u-tip,y,b+lobe),m=xyz(u,y-1.483*w,b),h=xyz(u+tip,y,b-lobe);
             petal(z,l,m,null,i%4?tint:cream,ash);
             petal(z,m,h,null,i%3?cream:accent,.919*ash)
         }
      }
      if(!air||out<=.004){done();return}
      const weight=.987*(1-smoothstep(out,.291,flyingTime));
      // Taper a ribbon away from each moving heel. Parameterising by seconds
      // keeps it stable in slow motion, after a seek and at low render rates.
      const rig=p.mesh.userData.joints;
      const k=min(.176,max(.002,out)),vel=max(14,hypot(p.vx,p.vz));
      const x=p.vx/vel,z=p.vz/vel;
      for(let i=0;i<2;i++){
         let sign=i?1:-1;
         rig.bones[rig.legs[i][2]].getWorldPosition(foot);
         const loc=(j,lane,side)=>{
            const u=j/18,span=k*u;
            const flutter=u*.092*sin(17*u-out*9)*sign;
            const width=side*(1-u*u)*(1+.51*sin(u*3.41))*(lane?.017:.054);
            const stripe=width+lane*(.097+.51*u);
            const across=sign*(u*u*(.39+.17*lane)+.829*stripe)+flutter;
            const along=span*vel;
            let y=foot.y-(p.vy+11.89*span)*span+.76*stripe-.075+flutter*.418;
            if(u>0&&out-span<.057)y=max(y,o.y+.047);
            return [foot.x-x*along-z*across,y,foot.z-z*along+x*across]
         };
         for(let c=0;c<(rich?2:1);c++){
           let l=loc(0,c,-1),r=loc(0,c,1);
           for(let j=1;j<=18;j++){
              let a=loc(j,c,-1),b=loc(j,c,1);
              const fade=weight*(c?.704:.933);
              petal(l,r,b,a,c?accent:j<3?cream:tint,(1-(j-1)/18)*fade,(1-j/18)*fade);l=a;r=b
           }
         }
      }
      done()
   }
   return {draw,clear}
}
