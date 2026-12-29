import * as T from 'three';
import {skiffs,drift} from './waterloop';
import {person} from './people';
import {mat} from './atelier';
import {Batch} from './scenery';
import {festival} from './waterside';
import {beam} from './tillage';
import {U,noiseGL} from './look';
const {sin,cos,PI,floor,abs,max,min,hypot}=Math,tau=2*PI;
const wood=0x774b31,cedar=0x593b31,dark=0x3b2530,deep=0x303348,gold=0xedb068,oat=0xe7b57e,red=0xca3626,bone=0xf7e0ab;
const cover=[0x324958,0x2e393d,0x335453,0x4d2b34];
function woodwork(i){
    let wall=new Batch(),lamp=new Batch();
    const part=[
       [-4.26,.25,.362],[-3.92,.747,.237],[-2.91,1.052,.096],
       [-1.864,1.209,.037],[0,1.296,.005],[1.872,1.188,.047],[3.317,.961,.107],[4.11,.62,.253]
    ];
    const point=(j,s,d=0,y=0)=>[s*(part[j][1]+d),part[j][2]+y,part[j][0]];
    for(let j=1;j<part.length;j++){
       for(let k=0;k<9;k++){
          let a=2*k/9-1,b=a+2/9;
          wall.face(point(j-1,a),point(j-1,b),point(j,b),point(j,a),k%2?wood:0x885636)
       }
       for(let s of [-1,1]){
          for(let k=0;k<5;k++){
             let a=-.217*k,b=a-.217;
             wall.face(point(j-1,s,a*.29,a),point(j,s,a*.29,a),point(j,s,b*.29,b),point(j-1,s,b*.29,b),k%2?dark:cedar)
          }
          beam(wall,...point(j-1,s),...point(j,s),.153,.152,wood);
          wall.rod(...point(j-1,s,.071,-.174),...point(j,s,.071,-.174),.044,.044,gold,5)
       }
    }
    for(let j of [0,7])wall.face(point(j,1),point(j,-1),point(j,-1,-.103,-1.13),point(j,1,-.103,-1.13),dark);
    for(let s of [-1,1]){
       wall.box(s*1.17,.261,.469,.126,.539,3.354,cedar);
       for(let j=0;j<4;j++){
          let a=-1.141+j*1.081;
          wall.box(s*1.071,.636,a,.114,1.288,.127,wood);
          wall.box(s*1.049,1.16,a,.211,.115,.153,red)
       }
       wall.box(s*1.047,.523,.471,.134,.116,3.281,gold);
       wall.box(s*.884,.29,.476,.356,.24,2.746,wood);
       for(let j=0;j<4;j++)wall.box(s*.863,.406,-.453+j*.58,.343,.067,.472,i%2?red:0x319e99);
       for(let j=0;j<10;j++)wall.box(s*1.108,.82,-1.115+j*.35,.059,.578,.062,cedar)
    }
    // Curved woven mat over the two benches.
    let canopy=cover[i];
    const top=(j,z)=>[-1.151*cos(PI*j/12),1.128+.647*sin(PI*j/12),z];
    for(let j=1;j<=12;j++){
       wall.face(top(j-1,-1.413),top(j,-1.413),top(j,2.393),top(j-1,2.393),j%2?canopy:deep);
       for(let m=0;m<7;m++){
           let z=-1.418+.634*m;wall.rod(...top(j-1,z),...top(j,z),.041,.041,m%3?0x79513e:gold,4)
       }
    }
    for(let j of [-1.369,2.381]){
       wall.box(0,1.137,j,2.382,.139,.116,cedar);
       wall.box(0,1.235,j,2.228,.059,.067,red);
       for(let s of [-1,1])festival(wall,lamp,s*.79,.779,j,.217,i%2?0xff4d27:0xffac4b)
    }
    wall.box(.633,.441,3.461,.134,.866,.172,dark);
    wall.box(.633,.927,3.461,.187,.187,.164,gold);
    for(let i=0;i<2;i++){
       let u=(i*2-1)*.508;
       wall.box(u,.319,-3.798,.191,.391,.183,cedar)
    }
    const result=new T.Group();result.add(wall.mesh(mat.stone),lamp.mesh(mat.lamp,false));return result
}
function paddleman(root,index){
   const rower=person([11,5,13,7][index%4]),guy=rower.userData;
   rower.position.set(.046,.079,2.918);rower.rotation.y=PI+.666;
   root.add(rower);
   let {bones,head,hip,arms,spine}=guy.joints;
   let hat=new Batch();
   hat.rod(0,.228,0,0,.433,0,.468,.068,0xe4ae60,16);
   hat.rod(0,.205,0,0,.231,0,.48,.446,cedar,16);
   hat.rod(0,.314,0,0,.354,0,.319,.221,wood,16);
   for(let i=0;i<16;i++)hat.rod(0,.437,0,.473*cos(tau*i/16),.234,.473*sin(tau*i/16),.009,.015,0xfac574,4);
   bones[head].add(hat.mesh(mat.stone));
   let oar=new Batch();
   oar.rod(0,-3.012,0,0,1.164,0,.051,.044,wood,8);
   oar.rod(0,.537,0,0,1.12,0,.062,.056,oat,8);
   oar.box(0,-2.56,0,.193,1.124,.053,cedar);
   oar.box(0,-2.73,0,.198,.065,.06,gold);
   let tool=oar.mesh(mat.stone);tool.position.set(.654,.862,3.462);
   root.add(tool);
   const up=new T.Vector3(0,1,0),axis=new T.Vector3(),aim=new T.Vector3(),down=new T.Vector3(0,-1,0),dir=new T.Vector3(),inv=new T.Quaternion(),elbow=new T.Vector3(),lateral=new T.Vector3();
   // The same axis drives the paddle, its two grips and the rower's arms.
   const solve=(id,d)=>{
       let [upper,fore]=arms[id],s=id?1:-1,shoulder=bones[upper];
       aim.copy(axis).multiplyScalar(d).add(tool.position);
       rower.children[0].worldToLocal(root.localToWorld(aim));
       bones[spine].worldToLocal(rower.children[0].localToWorld(aim));
       dir.copy(aim).sub(shoulder.position);
       const len=max(.08,min(.618,dir.length())),a=.299,b=.334,along=(len*len+a*a-b*b)/(2*len);
       dir.normalize();lateral.set(.69*s,-1,.31);lateral.addScaledVector(dir,-lateral.dot(dir)).normalize();
       elbow.copy(dir).multiplyScalar(along).addScaledVector(lateral,Math.sqrt(max(0,a*a-along*along)));
       dir.multiplyScalar(len).sub(elbow).normalize();
       shoulder.quaternion.setFromUnitVectors(down,elbow.normalize());
       inv.copy(shoulder.quaternion).invert();bones[fore].quaternion.setFromUnitVectors(down,dir).premultiply(inv)
   };
   return (t,show)=>{
      rower.visible=show;
      axis.set(-.523+.176*sin(t),.664+.038*cos(t),-.522-.142*cos(t)).normalize();
      tool.quaternion.setFromUnitVectors(up,axis);
      if(!show)return;
      guy.walk(0,0,t);
      bones[hip].position.x=.09*cos(t);
      bones[spine].rotation.set(-.176+.099*sin(t),-.36+.286*cos(t),.061*sin(t));
      bones[head].rotation.set(.051,.61+.055*cos(t),-.051);
      rower.updateWorldMatrix(true,true);
      solve(0,.768);solve(1,.328)
   }
}
export function wake(){
   const g=new T.PlaneGeometry(9.2,14.774);
   g.rotateX(-PI/2);g.translate(0,.018,3.251);
   let m=new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U,
      vertexShader:`varying vec2 q;
          void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:noiseGL+`
      uniform float fTime,fNight;
      varying vec2 q;
      void main(){
         vec2 u=q;
         vec2 st=vec2(q.x,q.y-fTime*3.61);
         float f=snoise(st*vec2(3.61,2.33));
         float fine=snoise(st*vec2(14.,11.3));
         float t=clamp((q.y+4.2)/14.677,.0,1.);
         float bow=1.119*smoothstep(-4.5,-1.9,q.y);
         float spread=1.41*pow(t,1.662);
         float edge=abs(abs(q.x)-bow-spread+.432*(f-.5)+.161*(fine-.5));
         float froth=1.-smoothstep(.013,.187+.732*t,edge);
         float hollow=abs(q.x)+q.y*.05;
         float prop=(1.-smoothstep(.1,1.16,hollow))*smoothstep(3.4,4.8,q.y);
         float ripple=(.078+.16*sin(1.773*q.y-4.432*fTime+edge*11.6))*(1.-smoothstep(.31,1.447,edge));
         float intensity=max(.0,froth+.66*prop+ripple)*smoothstep(.256,.698,.56*f+.44*fine);
         float mask=smoothstep(-4.24,-3.71,q.y)*(1.-smoothstep(.236,1.,t));
         gl_FragColor=vec4(mix(vec3(.737,.941,1.135),vec3(.224,.596,.819),fNight),intensity*mask*.764);
      }`
   });
   let mesh=new T.Mesh(g,m);mesh.renderOrder=2;mesh.userData.noMirror=true;return mesh
}
export function shuttles(art){
   const skins=[0,1,2,3].map(woodwork);
   let groups=[],ripples=wake();
   for(let [i,v] of skiffs.entries()){
       let root=new T.Group(),o=drift(v,0,{id:'skiff'+i,kind:'skiff',name:v.name,index:i,line:v.lane,w:1.818,d:1.945,ride:true});
       o.reelAhead=lead=>drift(v,o.waterTime+lead);
       o.boat={x:0,z:0,w:2.25,d:8.267,a:0,kind:'skiff'};
       art.movers.push(o);
       root.add(skins[(i+v.lane)%4].clone());
       let row=paddleman(root,i);
       let crest=ripples.clone();root.add(crest);
       art.scene.add(root);
       groups.push({root,o,v,row,crest})
   }
   function update(t){
       for(let {o,v} of groups){
          o.waterTime=t;drift(v,t,o);
          let b=o.boat;b.x=o.bx;b.z=o.bz;b.a=o.a
       }
   }
   art.runtime.push({x:262,z:-861,fn:update});update(0);
   art.dynamic((x,z,t,q)=>{
       for(let {o,root,row,crest} of groups){
          let d=(o.x-x)**2+(o.z-z)**2;
          root.visible=d<(q?301:171)**2;
          if(!root.visible)continue;
          root.position.set(o.bx,o.y-.072,o.bz);root.rotation.y=-o.a;
          let time=t*2.46+o.index;
          crest.position.y=-.678-root.position.y;
          crest.scale.x=.93+.078*sin(time*1.4);
          row(time,d<(q?97:42)**2)
       }
   })
}
