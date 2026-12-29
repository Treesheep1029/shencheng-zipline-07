import * as T from 'three';
import {Batch} from './scenery';
import {rods,pure} from './dingkit';
const {PI,cos,sin,min,max}=Math;
const shade=0x162039,blue=0x123859,edge=0xefa349,gold=0xffd06f,cream=0xfff0c1;
const ink=0x05283b,glass=0x037c80,silk=0x11a09a,pink=0xe84e38,light=0xabfff8;
const sea=0x40ffe4,sun=0xffad34;
const spare=[0,1,1,0,1,0,0];
const lamp=(record,i)=>record?.[i]>=0?record[i]:spare[i];
// The two sides of the carriage show the same line, read outwards.
// Keep a stable identifier for garage previews and recolouring after a new ending.
export const routeLights=record=>spare.map((_,i)=>lamp(record,i)).join('');
function pane(b,h,p,k){
   const col=k?sun:sea,shade=k?0xd44b28:0x087585;
   const edgePts=[[.017,.0],[.059,-.132],[.185,-.166],[.345,-.138],[.413,0],[.345,.138],[.185,.166],[.059,.132]];
   const at=([y,r],f,v)=>p(.217+(y-.217)*f,r*f,v);
   for(let j=0;j<8;j++){
      let a=edgePts[j],c=edgePts[(j+1)%8];
      b.face(at(a,1.12,.054),at(c,1.12,.054),at(c,1,.067),at(a,1,.067),ink);
      b.face(at(a,1,.067),at(c,1,.067),at(c,.882,.074),at(a,.882,.074),j%4?gold:cream);
      h.face(at(a,.882,.074),at(c,.882,.074),at(c,.741,.078),at(a,.741,.078),shade);
      h.face(at(a,.741,.078),at(c,.741,.078),p(.223,0,.093),null,col)
   }
   h.face(p(.113,0,.096),p(.214,-.052,.104),p(.327,0,.096),p(.214,.052,.104),k?cream:0xe6ffff);
   h.face(p(.222,-.106,.099),p(.191,0,.103),p(.222,.106,.099),p(.245,0,.103),cream)
}
function vanes(root,glow,record){
   const panels=[];
   for(let i=0;i<7;i++){
      const q=i/6,f=1-q,tilt=.045+.447*q,phi=1.383-1.586*q;
      let base=new T.Group(),b=new Batch(),h=new Batch();
      let x=.161+.526*q,y=.129+.233*q,z=.274-.351*q;
      base.position.set(x,y,z);root.add(base);
      const along=[cos(phi)*cos(tilt),sin(tilt),sin(phi)*cos(tilt)],across=[-sin(phi),0,cos(phi)];
      let len=1.486+.51*q+.357*sin(PI*q),wide=.226+.027*sin(q*PI);
      const p=(a,w=0,v=0)=>[
        a*along[0]+w*across[0]-v*sin(tilt)*cos(phi),
        a*along[1]+v*cos(tilt)-w*.238+.074*sin(PI*a/len),
        a*along[2]+w*across[2]-v*sin(tilt)*sin(phi)];
      const top=i%3===0?glass:silk;
      for(let side of [-1,1]){
         const t=side*wide;
         b.face(p(-.172),p(.531,t*.68,-.045),p(.96,t,-.048),p(.983,0,.039),side>0?blue:top);
         b.face(p(.983,0,.039),p(.96,t,-.048),p(len*.882,t*.711,-.026),p(len),side>0?glass:top);
         b.face(p(.17),p(.956,t*.546),p(len*.913,t*.092,.041),p(.923,0,.058),side>0?blue:ink);
         b.face(p(.888,t*.96,-.021),p(len*.874,t*.735,-.005),p(len),p(len*.82,t*.451,.014),side>0?gold:edge);
         b.face(p(.37,0,.034),p(.813,t*.78,.016),p(.939,t*.79,.023),p(.615,0,.096),cream);
         h.face(p(len*.814,t*.39,.023),p(len*.877,t*.442,.013),p(len+.087),p(len*.782,0,.069),lamp(record,i)?sun:sea)
      }
      const zero=.71+.176*q;
      pane(b,h,(y,r,v)=>p(zero+y,r,v+.092),lamp(record,i));
      rods(b,p(-.116,0,0),p(zero,0,.131),.064,ink,7,.046);
      rods(h,p(0,0,.039),p(zero,0,.159),.025,gold,5,.018);
      rods(b,p(zero+.42,0,.148),p(len,0,.004),.046,edge,5,.008);
      b.face(p(len*.87,.063,.072),p(len*.938,.126,.047),p(len+.189,-.051),p(len*.91,.026,.092),cream);
      base.add(b.mesh(pure,false),h.mesh(glow,false));
      panels.push({base,q,f})
   }
   return (u,t,s)=>{
      for(let {base,q,f} of panels){
          const breath=sin(4.639*t-2.243*q+s*.118);
          base.rotation.set(-.017*f+.088*f*breath,(1-u)*1.081*f-.053*cos(2.49*t+.312*q),
            .189*(1-u)*q+.085*breath,'YXZ');
          base.scale.set(.51+.49*u,1,.29+.71*u)
      }
   }
}
// A little illuminated conductor runs along the double rail, turns around
// at the tip and closes the return circuit through the shoulder clasp.
function runner(rail,t){
   const u=1.651*t+.183;
   return [u+.017,.173+.441*u+.143*sin(u*1.733)+rail*.174,-.077-.063*u-.192*u*u+rail*.186]
}
function wire(root,armor,glow){
   const b=new Batch(),h=new Batch();
   for(let s of [-1,1]){
      for(let i=0;i<16;i++){
         let p=runner(s,i/16),q=runner(s,(i+1)/16);
         rods(b,p,q,.039,blue,6);rods(h,p,q,.042,i%2?gold:cream,6);
         if(i%2===0)rods(b,p,runner(-s,i/16),.034,s<0?glass:ink,6)
      }
   }
   for(let i=0;i<3;i++)rods(b,runner(1,i/3),runner(-1,(i+1)/3),.062,ink,6,.033);
   let a=runner(0,1);
   for(let s of [-1,1]){
      rods(h,runner(s,1),a,.052,gold,6);
      b.face(a,runner(s,1),[2.686,1.891,-1.532],runner(s,.91),s>0?glass:blue)
   }
   h.face(a,[2.089,1.38,-1.038],[2.916,2.241,-1.891],[2.213,1.314,-1.136],light);
   root.add(b.mesh(armor),h.mesh(glow,false));
   const arrow=new Batch();
   for(let s of [1,-1]){
      arrow.face([0,.15,0],[.033,0,s*.126],[.28,0,0],[.033,.0,-s*.126],s>0?cream:sun);
      arrow.face([0,.15,0],[-.347,0,0],[.033,0,s*.126],null,s>0?sea:cream)
   }
   let carriage=arrow.mesh(glow,false);root.add(carriage);
   return (t,s)=>{
      const u=.5-.5*cos(t*2.451+s*.067);
      carriage.position.set(...runner(1.437,u));
      carriage.rotation.set(t*1.82,.183,.321)
   }
}
function loop(root,glow){
   const base=new T.Group(),b=new Batch(),h=new Batch();
   base.position.set(.137,.348,.274);base.rotation.x=-.788;
   const pos=(u,v,z)=>[sin(u*PI/14)*v,cos(u*PI/14)*v,z];
   for(let j=0;j<28;j++){
      b.face(pos(j,.336,0),pos(j+1,.336,0),pos(j+1,.299,.048),pos(j,.299,.048),j%2?edge:gold);
      b.face(pos(j,.299,.048),pos(j+1,.299,.048),pos(j+1,.233,.069),pos(j,.233,.069),shade);
      b.face(pos(j,.233,.069),pos(j+1,.233,.069),[0,0,.068],null,j%2?pink:0xc83a21);
      if(j%4===0)rods(h,pos(j,.253,.074),pos(j,.284,.077),.015,cream,5)
   }
   h.face([-.141,.147,.105],[.142,.147,.105],[.116,.067,.105],[-.166,.067,.105],cream);
   h.face([.111,.137,.104],[.029,.123,.105],[-.108,-.149,.105],[-.034,-.149,.105],cream);
   rods(b,[-.046,-.294,0],[0,-.526,0],.027,edge,6);
   b.face([0,-.432,0],[.149,-.617,.026],[0,-.978,0],[-.117,-.618,.028],pink);
   h.face([0,-.512,.041],[.061,-.628,.041],[0,-.821,.041],[-.061,-.628,.041],cream);
   const frame=b.mesh(pure,false);base.add(frame,h.mesh(glow,false));root.add(base);
   return (t,s)=>{base.scale.x=s;base.rotation.z=.091*sin(t*3.81+s*.491)+.088;base.rotation.x=-.762-.102*cos(t*4.117)}
}
export function yunWing(root,armor,glow,record){
   const wave=vanes(root,glow,record),travel=wire(root,armor,glow),swing=loop(root,glow);
   root.userData.postmarks=routeLights(record);
   return (t,blend,reach,s)=>{
      let u=max(0,min(1,blend*reach));
      wave(u,t,s);travel(t,s);swing(t,s)
   }
}
