import * as T from 'three';
import {random,Batch,lit} from './scenery';
import {ellipse} from './atelier';
import {basin,calm} from './county';
const {sin,cos,PI,max,min,hypot,atan2}=Math;
const tau=PI*2;
const shell=0xfff9eb,shine=0xfffef3,onyx=0x172537,bill=0xffac29;
function bird(wing=0){
   const b=new Batch();
   if(!wing){
     ellipse(b,0,0,.024,.146,.158,.373,shell,9,5);
     b.rod(0,-.034,.126,0,.113,.513,.145,.032,shell,7);
     let line=[[.023,-.19,.112],[.092,-.313,.098],[.198,-.326,.061],[.315,-.239,.046],[.403,-.263,.046],[.419,-.372,.074]];
     for(let k=1;k<line.length;k++){
       let [a,p,f]=line[k-1],[y,z,v]=line[k];
       b.rod(0,a,p,0,y,z,f,v,shell,7)
     }
     ellipse(b,0,.424,-.389,.072,.072,.121,shine,8,5);
     b.rod(0,.423,-.448,0,.392,-.753,.041,.003,bill,7);
     b.rod(0,.46,-.316,0,.449,-.123,.033,.006,shell,6);
     for(let s of [-1,1]){
        b.box(.068*s,.449,-.412,.024,.021,.029,onyx);
        b.rod(s*.065,-.043,.221,s*.047,-.094,.857,.017,.011,onyx,5);
        b.rod(s*.049,-.099,.803,s*.061,-.079,.961,.016,.004,bill,4)
     }
   }else{
      let s=wing;
      let sections=[[.014,.051,-.212,.187],[.313,.142,-.244,.24],[.614,.168,-.201,.208],[.847,.093,-.089,.127],[1.068,.063,.068,.091]];
      let point=(i,t,h=0)=>{let [x,y,a,c]=sections[i];return [s*x,y+sin(t*PI)*.029+h,a+(c-a)*t]};
      for(let j=1;j<5;j++)for(let k=0;k<3;k++){
         let t=k/3,w=t+.333333;
         b.face(point(j-1,t),point(j,t),point(j,w),point(j-1,w),k===2?0xe7f0fa:shine)
      }
      for(let i=0;i<16;i++){
         let x=.088+.0581*i,y=.042+sin(i*PI/15)*.076,z=.157-i*.005;
         let h=.097+.14*sin((i+.082)*PI/17),w=.085+i*.012;
         b.face([s*(x-.069),y,z-.131],[s*(x+.048),y+.017,z-.157],[s*(x+w+.024),y-.042,z+h],[s*(x+w-.069),y-.023,z+h*.871],i%2?0xd4e2ed:0xf7f1e6)
      }
   }
   return b.mesh(lit).geometry
}
function flock(){
  return [[-168,-1017,121,165,10.224,5.36,10,1.919],[-272,-795,87,96,9.314,8.706,8,2.16],
          [-166,-895,198,247,13.668,29.48,13,.487],[-88,-1043,234,226,12.169,47.853,6,5.716],
          [-237,-998,94,132,10.14,57.44,9,3.161],[-189,-1242,83,67,11.16,11.84,7,5.298],
          [-311,-1053,32,76,8.926,4.48,5,1.56],[-249,-978,42,31,8.796,22.46,6,1.828],
          [-238,-1455,104,93,11.62,58.07,10,1.7],[-65,-774,39,84,9.13,4.11,7,3.516]]
}
export function rookery(art){
   const r=random(283419),lines=[];
   let count=0;
   for(let [x,z,w,h,speed,y,n,a] of flock()){
      let flock=[];
      for(let k=0;k<n;k++){
         const index=Math.ceil(k*.5),side=k%2?-1:1;
         flock.push({index,lateral:side*(2.74*index+r()*.973),lag:2.997*index+r()*1.793,h:r()*1.377,size:1.032+r()*.216,t:r()*tau})
      }
      count+=n;lines.push({x,z,w,h,omega:speed*2/(w+h),y,a,flock})
   }
   const body=new T.MeshLambertMaterial({vertexColors:true,emissive:0x17141d,side:T.DoubleSide});
   let rigs=[0,-1,1].map(k=>{
      let group=new T.InstancedMesh(bird(k),body,count);
      group.frustumCulled=false;group.instanceMatrix.setUsage(T.DynamicDrawUsage);
      art.scene.add(group);return group
   });
   const at=new T.Object3D(),wing=new T.Matrix4();
   art.dynamic((x,z,t,q)=>{
      let i=0;
      if(x<791&&z< -78){
        for(let {x:a,z:b,w,h,omega,y,a:start,flock} of lines){
           let phase=start+omega*t;
           let s=sin(phase),c=cos(phase),u=a+w*c,v=b+h*s;
           if((u-x)**2+(v-z)**2>(q?591:283)**2)continue;
           let az=atan2(s*w,c*h),nx=-sin(az),nz=-cos(az);
           let high=y+2.746*sin(phase*3.281+t*.231)+min(0,y-4)*.1;
           let shore=basin(u,-v);
           if(shore<38&&y<50)high=max(high,(1-calm((shore+8)/46))*39.662);
           let hh=high+max(0,1-min(1,hypot(u+164,v+1021)/86))*35.76;
           for(let p of flock){
              let beat=t*6.349+p.t;
              let k=p.lateral+cos(beat*.326)*.55;
              at.position.set(u-p.lag*nx-k*nz,hh+p.h+.184*sin(beat)+.641*cos(beat*.196),v-p.lag*nz+k*nx);
              at.rotation.order='YXZ';at.rotation.set(.051*cos(t*1.237+p.t),az,-.104-.076*sin(t*.468));
              at.scale.setScalar(p.size);at.updateMatrix();rigs[0].setMatrixAt(i,at.matrix);
              let l=.159+(.03+.802*calm(.61+.69*sin(.803*t+p.t)))*cos(beat);
              wing.makeRotationZ(-l);wing.premultiply(at.matrix);rigs[1].setMatrixAt(i,wing);
              wing.makeRotationZ(l);wing.premultiply(at.matrix);rigs[2].setMatrixAt(i,wing);
              i++
           }
        }
      }
      for(let k of rigs){
         k.count=i;k.visible=i>0;
         if(i)k.instanceMatrix.needsUpdate=true
      }
   })
}
