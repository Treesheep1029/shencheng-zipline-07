import * as T from 'three';
import {style} from './look';
import {Batch} from './scenery';
import {bendAt} from './streetturn';
import {surface} from './topo';
import {socketHeight} from './springpath';
const {PI,sin,cos,min,max}=Math,TAU=PI*2;
const light=0x8bfff7,white=0xffffea,yellow=0xffcf46,orange=0xff5637,ink=0x11264b,blue=0x215483;
function drum(){
   const b=new Batch();
   const rod=(y,h,r,r2,c)=>b.rod(0,y,0,0,y+h,0,r,r2,c,22);
   rod(-.385,.742,.247,.247,ink);
   rod(-.17,.364,.27,.27,light);
   for(let d of [-1,1]){
      rod(.203*d,.092*d,.49,.49,blue);
      rod(.297*d,.061*d,.477,.44,yellow);
      rod(.354*d,.073*d,.333,.218,ink);
      rod(.421*d,.092*d,.173,.085,orange);
      for(let i=0;i<6;i++){
         let a=TAU*(i/6+.036*d),x=cos(a),z=sin(a);
         const f=(u,h,v)=>[u*x-v*z,h*d,u*z+v*x];
         b.face(f(.27,.238,-.09),f(.82,.31,.02),f(.737,.231,.15),f(.34,.221,.054),i%2?light:white)
      }
   }
   for(let i=0;i<48;i++){
      if(i%4===0)continue;
      const p=(n,r)=>[cos(TAU*n/48)*r,0,sin(TAU*n/48)*r];
      b.face(p(i,.863),p(i,.989),p(i+1,.989),p(i+1,.863),i%12>8?yellow:light)
   }
   return b
}
function arrows(left){
   const b=new Batch();
   for(let q of [-1,1]){
      const x=q*.484;
      b.face([0,0,-.402],[x,0,.053],[x,0,.387],[0,0,-.091],white);
      if(!left)b.face([0,.01,.016],[x*.957,.01,.44],[x*.957,.01,.636],[0,.01,.216],ink)
   }
   return b
}
function fire(){
   const b=new Batch(),u=(r,a,z)=>[cos(a)*r,sin(a)*r,z];
   for(let i=0;i<36;i++){
      let a=i*TAU/36;
      const h=1+sin(31*i)*.25;
      b.face(u(1.65,a,.012),u(1.73,a,.045),u(1.73,a+TAU/39,.031),u(1.65,a+TAU/39,.019),i%3?yellow:orange);
      b.face(u(1.36,a,.055),u(1.427,a+.039,-.086),u(1.926*h,a+.027,-2.743*h),u(1.573,a,-.461),i%5===0?orange:i%2?white:yellow)
   }
   return b
}
export function turnRig(g){
   const root=new T.Group();root.visible=false;g.scene.add(root);
   const glimmer=(vertexColors=true,transparent=false)=>style(new T.MeshBasicMaterial({vertexColors,side:T.DoubleSide,transparent,depthWrite:!transparent}),'lamp');
   const head=drum().mesh(glimmer(),false);
   const road=glimmer(true,true),skin=glimmer(false),shine=glimmer(false,true);
   const pts=arrows(false).mesh(road,false),steps=new T.InstancedMesh(pts.geometry,road,39);
   const tip=arrows(true).mesh(skin,false),pulses=new T.InstancedMesh(tip.geometry,skin,21);
   const flare=fire().mesh(glimmer(true,true),false);
   const cable=new T.Mesh(new T.CylinderGeometry(.058,.058,1,7),skin);
   const outer=new T.Mesh(new T.CylinderGeometry(.114,.114,1,7),shine);
   const post=new T.Mesh(new T.CylinderGeometry(.087,.14,1,8),shine);
   root.add(head,steps,pulses,post,cable,outer,flare);
   steps.frustumCulled=pulses.frustumCulled=false;
   let a=new T.Vector3(),b=new T.Vector3(),yAxis=new T.Vector3(0,1,0),norm=new T.Vector3(),tag=new T.Object3D();
   function exit(c){
      flare.position.set(c.x,g.y+.779,c.z);flare.rotation.y=-c.a;flare.visible=true
   }
   function draw(t,s,release){
      if(!s&&!release){root.visible=false;return}
      root.visible=true;
      for(let m of [head,cable,outer,post,steps,pulses])m.visible=!!s;
      flare.visible=release>0;
      if(release>0){
         const f=1-release/.644;
         flare.scale.setScalar(.646+f*2.719);flare.material.opacity=(1-f)*(1-f)
      }
      if(!s)return;
      const {c,path}=s,dir=s.dir;
      const hot=s.gold||s.sweet;
      const h=socketHeight(c);
      const side=dir*(c.style===6?.235:.690),length=c.style===6?.985:1.474;
      a.set(c.x+side*cos(c.a)+length*sin(c.a),g.y+(h-g.y)*.631+.157,c.z+side*sin(c.a)-length*cos(c.a));
      b.set(path.knot.x,4.776+.11*sin(t*8),path.knot.z);
      const fade=min(1,s.age*5.743);
      b.lerp(a,(1-fade)**2);
      let len=max(.001,norm.subVectors(b,a).length());
      norm.normalize();
      head.position.copy(b);head.scale.setScalar(fade);head.rotation.y=t*4.151+dir*s.flow*15.35;
      post.scale.y=b.y;post.position.copy(b).y*=.5;
      for(let k of [cable,outer]){
         k.position.copy(a).lerp(b,.5);k.scale.y=len;
         k.quaternion.setFromUnitVectors(yAxis,norm)
      }
      skin.color.setHex(hot?yellow:light);
      shine.color.setHex(hot?orange:0x1482b6);shine.opacity=.457;
      road.color.setHex(hot?yellow:0x68fff9);road.opacity=.807;
      let n=0;
      tag.rotation.order='YXZ';
      const count=min(20,Math.ceil(len*.582));
      for(let i=0;i<count;i++){
         const u=(i/count+1-(t*1.172%1))%1;
         if(u<.074||u>.92)continue;
         const j=((u*21)%1)*.324+.114;
         tag.position.copy(a).lerp(b,u);
         tag.rotation.set(0,-c.a+1.57*dir,u*12);
         tag.scale.set(j,j,j);
         tag.updateMatrix();pulses.setMatrixAt(n++,tag.matrix)
      }
      pulses.count=n;pulses.instanceMatrix.needsUpdate=true;
      n=0;
      for(let x=path.total+8.38;x>s.u+1.887;x-=x>path.begin?2.378:3.485){
         const q=bendAt(path,x);
         const u=max(0,x-path.total);
         q.x+=sin(q.a)*u;q.z-=cos(q.a)*u;
         tag.position.set(q.x,max(.15,surface(q)+.147),q.z);
         tag.rotation.set(0,-q.a,0);
         tag.scale.set(1.354+.223*cos(x*.84+t*4.1),1,1.202);
         tag.updateMatrix();steps.setMatrixAt(n++,tag.matrix)
      }
      steps.count=n;steps.instanceMatrix.needsUpdate=true
   }
   return {root,exit,draw,clear(){root.visible=false;flare.visible=false}}
}
