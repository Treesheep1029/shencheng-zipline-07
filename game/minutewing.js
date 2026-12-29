import * as T from 'three';
import {Batch} from './scenery';
import {halo,ellipse} from './atelier';
import {pure,rods} from './dingkit';
import {quill} from './minutebird';

const {sin,cos,PI,max,min}=Math,tau=2*PI;
const indigo=0x19214c,blue=0x3d4d96,black=0x13162e,violet=0x613155,red=0xe9392f,rose=0x8b1b39,hot=0xff8029;
const brass=0xbf6a32,gilt=0xffcc69,pearl=0xfff4c9,milk=0xf5d8b6;
// A segmented red ribbon with a stitched gilt edge. Twist travels from the
// pivot to the open, swallowtail end and decays while the wing folds.
function streamer(parent){
   const geo=new T.BufferGeometry(),n=21,count=(n+1)*4,pos=new T.BufferAttribute(new Float32Array(count*3),3);
   const colors=new Float32Array(count*3),idx=[],tint=new T.Color();
   for(let j=0;j<=n;j++){
      for(let i=0;i<4;i++){
         let k=j*4+i;
         tint.setHex(i===0||i===3?gilt:j===n-3||j===n-4?hot:j%4===1?0xc81523:red);
         colors.set(tint.toArray(),k*3);
         if(j===0||!i)continue;
         idx.push(k-5,k-1,k,k-5,k,k-4)
      }
   }
   geo.setAttribute('position',pos.setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(colors,3));
   geo.setIndex(idx);
   const mesh=new T.Mesh(geo,pure);mesh.frustumCulled=false;mesh.userData.liveRibbon=true;parent.add(mesh);
   const widths=[-1,-.832,.846,1];
   return (t,rear,side)=>{
      for(let j=0;j<=n;j++){
         const f=j/n,a=f*6.571-t*4.574+side*.384;
         const x=.31+f*.181+sin(a)*f*.207;
         const y=.109-f*.73+sin(a+.261)*f*.31;
         const z=1.429+f*(.93+1.366*rear);
         const angle=f*4.39-.63+.821*sin(a*.711);
         const w=(.057+.067*sin(PI*f))*(1-.18*rear);
         for(let i=0;i<4;i++){
            const h=w*widths[i];
            pos.setXYZ(j*4+i,x+h*cos(angle),y+h*sin(angle),z-(j===n&&i===1?.165:0))
         }
      }
      pos.needsUpdate=true
   }
}
function watch(outer,armor,glow){
   const dial=new T.Group();dial.position.set(.313,.174,.203);outer.add(dial);
   const body=new Batch(),casework=new Batch(),hands=new Batch();
   const p=(j,r,z)=>[r*sin(j*tau/60),r*cos(j*tau/60),z];
   for(let i=0;i<60;i++){
      const accent=i%5===0;
      casework.face(p(i,.32,.056),p(i,.34,-.052),p(i+1,.34,-.052),p(i+1,.32,.056),i%2?gilt:brass);
      body.face([0,0,.026],p(i,.286,.026),p(i+1,.286,.026),null,pearl);
      body.face([0,0,-.037],p(i,.318,-.051),p(i+1,.318,-.051),null,indigo);
      let d=accent?.511:.172;
      body.face(p(i-d,.25,.036),p(i+d,.25,.036),p(i+d,accent?.188:.234,.036),p(i-d,accent?.188:.234,.036),black)
   }
   halo(body,0,0,.043,.276,.014,black,36,'z');
   halo(body,0,0,.059,.302,.024,gilt,36,'z');halo(body,0,0,.03,.16,.004,brass,36,'z');
   halo(body,0,.379,.017,.077,.024,gilt,20,'z');halo(body,0,0,-.061,.215,.026,gilt,18,'z');
   rods(body,[0,.28,.018],[0,.36,.018],.063,brass,8);
   rods(body,[.045,-.036,.059],[-.118,.104,.059],.022,black,6,.013);
   rods(body,[0,0,.059],[.13,.033,.059],.014,black,6,.011);
   hands.face([-.016,-.071,.079],[0,.261,.079],[.016,-.071,.079],null,red);
   ellipse(hands,0,0,.084,.034,.034,.019,rose,8,4);
   const needle=hands.mesh(pure,false);
   dial.add(body.mesh(pure,false),casework.mesh(armor,false),needle);
   return (t,spread,side)=>{
      dial.rotation.x=-.648+.173*sin(t*2.42+side*.33);
      dial.rotation.z=.18+.093*side*sin(t*3.67);
      needle.rotation.z=-t*PI/5*side;
      dial.scale.setScalar(.755+.28*spread)
   }
}
export function watchWing(outer,armor,glow){
   const inner=new Batch(),shine=new Batch(),tip=new T.Group();
   outer.add(tip);tip.position.set(.619,.113,-.094);
   const fan=new Batch();
   for(let i=0;i<6;i++){
      const f=i/5,q=[.043+.222*f,.07+.172*f,-.09];
      const v=[.45+1.521*sin(f*PI*.46),.133+f*.456,1.581-1.885*f];
      quill(fan,q,v,.241-.047*f,i===0?milk:i<4?red:blue,i<4?rose:indigo,i<5)
   }
   quill(fan,[.04,.127,-.13],[2.078,.717,-.517],.183,blue,indigo,true);
   quill(fan,[.073,.248,.047],[1.622,.596,-.136],.176,black,blue,false);
   quill(fan,[.031,.205,.077],[1.311,.537,.413],.187,pearl,milk,false);
   tip.add(fan.mesh(pure,false));
   quill(inner,[.023,.177,.084],[1.118,.361,-.35],.222,blue,indigo,true);
   quill(inner,[.118,.111,.014],[1.842,.453,.15],.177,indigo,blue,false);
   quill(inner,[.055,.084,.015],[.32,.129,1.538],.264,rose,indigo,true);
   quill(inner,[.152,.104,.02],[.693,.146,1.282],.157,black,violet,true);
   quill(inner,[.08,.127,.173],[1.523,.271,1.067],.191,pearl,milk,false);
   rods(shine,[.041,.224,-.075],[1.81,.527,-.052],.024,gilt,6,.013);
   outer.add(inner.mesh(pure,false),shine.mesh(glow,false));
   const turn=watch(outer,armor,glow),flow=streamer(outer);
   return (t,blend,reach,side)=>{
      const pace=max(0,min(1,blend*reach));
      tip.rotation.z=.119-.381*(1-pace)+.184*cos(t*4.474+side*.096);
      tip.rotation.y=-.71*(1-pace)+.087*sin(t*3.544);
      turn(t,pace,side);flow(t,pace,side)
   }
}
