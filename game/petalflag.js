import * as T from 'three';
import {Batch,flat} from './scenery';
import {mat,TAU,halo,cyl,ellipse} from './atelier';
import {chapters} from './petalbook';
const {sin,cos,PI,max,pow}=Math;
const amber=0xffb52f,gilt=0xffdc62,cream=0xfff9db,scarlet=0xea3954,red=0xc33848,ink=0x351d47,blue=0x2f7893,carbon=0x281e39;
const flowerTones=[
 [0xf9fcff,0xffaead,0xf37a89],[0xffbad2,0xf75a98,0xc73969],[0xffcfba,0xff8564,0xe64646],
 [0xff96bb,0xff5266,0xc52153],[0xff9cd7,0xf23769,0x881545],[0xf2ccff,0xaa77ff,0x6952c9],
 [0xf9fff8,0xa1f0dd,0x57abb6],[0xffefd6,0xff8cba,0xdd347b],[0xffb158,0xf24635,0xac2432],
 [0xfffffa,0xfdeb9f,0xd3885c],[0xffebf0,0xf974a9,0x9a65af],[0xffc44d,0xfb713a,0xbf2345],
 [0xfff594,0xffac37,0xe65b2e],[0xffe1eb,0xfc87ac,0xc72a6e],[0xffdd6e,0xe66c26,0xbb3748],
 [0xffb29d,0xea4563,0x971255],[0xbdc2ff,0x8671f1,0x5c297c],[0xffad61,0xff4c28,0xbd2543],
 [0xffffff,0xb2e7f4,0x549cd4],[0xff8c88,0xe83348,0xaa254e],[0xffef74,0xffad2b,0xcd6836],
 [0xffdeb6,0xff8bbc,0xa952b2],[0xf3f7fd,0xb7b5f2,0x8369be],[0xffb69e,0xff416e,0xad2050]
];
export function flowerPaint(i){return flowerTones[i]}
function blossomBlade(b,l,palette,num=7,twist=0,sharp=0){
   const [tip,mid,root]=palette;
   for(let j=0;j<num;j++){
      const a=j*TAU/num,bend=sin(1.49+j*2.81),rise=.29+.063*bend;
      const p=(u,t,z=0)=>{
         const r=2.958+u*(1.329+bend*.17);
         const w=cos(PI*.5*(2*u-1));
         const bell=pow(max(0,w),.653+sharp);
         const h=.304*r*bell,across=t*h;
         const v=a+twist*u+.053*u*bend;
         return [cos(v)*r-sin(v)*across,sin(v)*r+cos(v)*across,
            u*(rise+.46*u)-.223*w+.239*t*t*bell+.084*sin(v*2)+z]
      };
      for(let i=0;i<8;i++){
         const u=i/8,v=u+.125;
         for(let k of [-1,1]){
            const light=k>0;
            const silk=u<.2?root:u<.51?light?mid:root:light?tip:mid;
            b.face(p(u,0),p(v,0),p(v,k*.76),p(u,k*.76),silk);
            b.face(p(u,k*.76),p(v,k*.76),p(v,k),p(u,k),light?tip:mid);
            b.face(p(u,k),p(v,k),p(v,k*1.036,-.028),p(u,k*1.036,-.028),ink);
         }
         if(i<6)l.face(p(u,0,.018),p(v,0,.018),p(v,.049,.02),p(u,.043,.02),i<3?gilt:cream)
      }
      const frame=(v,r,t,z)=>[r*cos(v)-sin(v)*t,r*sin(v)+cos(v)*t,z];
      for(let sign of [-1,1]){
         const v=a+sign*PI/num;
         l.face(frame(v,2.94,0,.248),frame(v,3.463,sign*.249,.269),
            frame(v,3.863,0,.579),frame(v,3.713,sign*.045,.523),sign>0?gilt:amber)
      }
      const v=a+PI/num;
      ellipse(l,...frame(v,3.052,0,.228),.084,.084,.153,cream,5,3)
   }
}
function trim(b,tint,metal=true){
   if(metal)halo(b,0,0,0,3.06,.156,ink,72,'z');
   halo(b,0,0,.025,3.112,.054,amber,72,'z');
   halo(b,0,0,.05,3.039,.063,tint,72,'z');
   halo(b,0,0,.08,2.96,.021,cream,72,'z');
   halo(b,0,0,.09,2.824,.018,tint,72,'z');
   for(let k=0;k<32;k++){
      const a=k*TAU/32;
      const pt=(r,s,z=.09)=>[r*cos(a)-s*sin(a),r*sin(a)+s*cos(a),z];
      b.face(pt(3.047,.07),pt(2.868,.051),pt(k%4?2.799:2.618,0),pt(2.869,-.046),k%4?cream:gilt)
   }
}
export function bloomGate(v){
   const ring=new T.Group(),front=new Batch(),lights=new Batch(),back=new Batch();
   const count=[7,6,7,5,8,9,7,12,8,7,10,6,6,8,14,7,6,8,6,10,5,9,12,6][v.index];
   blossomBlade(front,lights,flowerTones[v.index],count,.067*sin(v.index),count>10?.47:0);
   trim(lights,chapters[v.chapter][5]);
   for(let j=0;j<24;j++){
      const angle=j*TAU/24;
      const p=(a,r,z)=>[cos(a)*r,sin(a)*r,z];
      const r=4.316+.18*sin(6*angle);
      back.face(p(angle-.106,4.27,-.173),p(angle,4.29,-.174),p(angle+.101,r+.42,-.184),p(angle+.079,r+.298,-.188),j%3?gilt:cream);
      const dot=p(angle+.04,4.857,-.133);
      ellipse(back,...dot,.036,.036,.045,cream,5,3)
   }
   const art=new T.Group();
   art.add(front.mesh(mat.silk,false),lights.mesh(flat,false));
   const outer=back.mesh(flat,false);ring.add(art,outer);
   return {root:ring,art,outer}
}
export function balloon(){
   const b=new Batch(),glow=new Batch(),shaded=new Batch();
   // The flat roof caps a silk lotus lantern. Wire rigging and a hanging
   // gondola make the scale readable on the river crossing.
   const pt=(a,h,r)=>[r*cos(a),h,r*sin(a)];
   const shape=[[-.034,3.761],[-.465,4.178],[-1.53,6.419],[-4.1,8.08],[-6.45,8.493],[-8.18,8.04],[-11.728,5.13],[-13.646,2.515],[-14.01,2.493]];
   cyl(shaded,0,-.117,0,.063,3.737,carbon,36);
   for(let i=0;i<4;i++)halo(glow,0,-.051,0,3.173+i*.15,i%2?.018:.041,i%2?cream:amber,56);
   for(let j=0;j<16;j++){
      const a=j*TAU/16,w=TAU/16;
      for(let i=1;i<shape.length;i++){
         const [u,r]=shape[i-1],[v,s]=shape[i];
         const at=(x,h,r)=>pt(a+x*w,h,r*(1-.029*cos(TAU*x)));
         for(let k=0;k<6;k++){
            const l=k/6,t=(k+1)/6;
            b.face(at(l,u,r),at(t,u,r),at(t,v,s),at(l,v,s),j%2?i<4?0xffec93:0xff8b53:i<4?0xffc981:0xed4750)
         }
         shaded.rod(...at(0,u,r),...at(0,v,s),.066,.064,i%3?amber:cream,5)
      }
      const off=a+w*.5;
      if(!(j%2)){
         for(let i=0;i<3;i++){
            let l=.55*i;
            b.face(pt(off,-7.382,8.121),pt(off-.206,-5+l,10.2),pt(off,-.58-l,10.52),pt(off+.233,-4.1+l,10.096),[0xf86888,0xffc603,cream][i]);
            glow.rod(...pt(off,-6.82,8),...pt(off,-1.3,10.43),.034,.073,cream);
            glow.rod(...pt(off,-1.3,10.43),...pt(off,-.86,10.496),.078,.13,amber)
         }
         glow.rod(...pt(a,-14,2.42),...pt(a,-17.566,2.96),.032,.032,gilt);
         const end=-23+sin(j)*.882;
         b.rod(...pt(a,-18.263,2.876),...pt(a,end,2.82),.053,.216,[scarlet,red],6);
         ellipse(glow,...pt(a,-20,2.85),.171,.284,.171,amber,8,6)
      }
      glow.face(pt(a-.013,-.049,.63),pt(a+w*.16,-.049,1.795),pt(a,-.049,2.951),pt(a-w*.16,-.049,1.876),j%2?amber:gilt)
   }
   for(let i=0;i<shape.length;i+=3)halo(glow,0,shape[i][0],0,shape[i][1],.144,cream,48);
   cyl(shaded,0,-18.455,0,.97,2.521,[blue,ink],16,3.176);
   cyl(glow,0,-17.684,0,.176,3.171,gilt,32);
   cyl(b,0,-14.222,0,.529,2.511,red,32);
   cyl(shaded,0,-13.927,0,.167,2.58,amber,28);
   for(let y of [-18.323,-17.907,-14.084,-.212])halo(glow,0,y,0,y<-15?2.945:y<-1?2.431:3.981,.124,gilt,48);
   const lamp=new T.Group();
   lamp.add(b.mesh(mat.silk,false),shaded.mesh(mat.gold,false),glow.mesh(flat,false));
   return lamp
}

// A red lacquer gate marks the roof where a heat begins or ends.
export function gateway(v,final){
   const b=new Batch(),hot=new Batch();
   const tint=chapters[v.chapter][4];
   for(let f of [-1,1]){
      const x=f*5.119;
      // Light collars and long pennants suspend the
      // crossbeam beyond even the narrow cupolas of the Bund.
      cyl(b,x,2.318,0,5.109,.149,red,12);
      for(let y of [2.321,2.472,5.674,6.055,6.391,7.038,7.173]){
         cyl(b,x,y,0,.09,y<1?.272:.215,amber,12);
         cyl(hot,x,y+.09,0,.025,y<1?.273:.219,cream,12)
      }
      cyl(b,x,2.059,0,.258,.399,ink,8);
      cyl(hot,x,2.03,0,.089,.348,gilt,8);
      for(let i=0;i<3;i++){
         halo(hot,x,1.939-i*.147,0,.306+i*.129,.025,i===1?cream:tint,16)
      }
      for(let k=0;k<5;k++){
         const d=sin(k*1.257)*.114,h=cos(k*1.257)*.114;
         b.rod(x+d,1.94,h,x+d*.52,1.042+.393*sin(k*7.941),h*.52,.026,.021,[amber,red],5)
      }
      cyl(b,x,7.299,0,.545,.151,gilt,8,0);
      for(let k of [0,1]){
         const a=x+(k?.799:-.637)*f;
         const v=k?4.901:5.321;
         b.rod(a,v,0,a,6.177,0,.029,.036,gilt);
         b.box(a,v-.73,0,.092,1.681,.107,scarlet);
         ellipse(hot,a,v-.696,0,.463,.588,.463,k?tint:gilt,10,7);
         for(let y of [v-.15,v-1.307]){
            cyl(b,a,y,0,.114,.277,ink,12);
            halo(hot,a,y+.03,0,.285,.043,cream,12)
         }
         for(let l=-1;l<=1;l++)b.rod(a,v-1.231,0,a+.059*l,v-1.939,0,.035,.041,[amber,red],6)
      }
      for(let i=0;i<9;i++){
         const a=i/9,d=(i+1)/9,t=.53;
         const p=(u,h,z)=>[f*u*6.817,6.272+u*u*u*u*1.084+h,z];
         b.face(p(a,0,t),p(d,0,t),p(d,.963,0),p(a,.963,0),i%2?0x157777:0x215c64);
         b.face(p(a,-.349,t),p(a,0,t),p(d,0,t),p(d,-.349,t),red);
         b.face(p(a,0,-t),p(d,0,-t),p(d,.963,0),p(a,.963,0),blue);
         b.rod(...p(a,0,t),...p(d,0,t),.098,.096,amber,6);
         b.rod(...p(a,.942,0),...p(d,.942,0),.094,.095,amber,6);
         hot.rod(...p(a,-.186,t+.06),...p(d,-.186,t+.06),.028,.031,cream,5)
      }
   }
   for(let j=0;j<18;j++){
      let u=(j-8.5)*.538,v=5.958-.679*cos(u*.329);
      b.face([u-.27,v,.055],[u+.27,v,.055],[u,v-(j%2?.651:.49),.123],null,j%2?tint:cream)
   }
   // Enamel race plaque, independently legible from both sides.
   const label=document.createElement('canvas');label.width=512;label.height=152;
   const c=label.getContext('2d');c.fillStyle='#272147';c.fillRect(0,0,512,152);
   c.strokeStyle='#ffdb87';c.lineWidth=5;c.strokeRect(5,5,502,142);
   c.strokeStyle='#cc8442';c.lineWidth=2;c.strokeRect(15,15,482,122);
   c.textAlign='center';c.fillStyle='#fff9e8';
   c.font='bold 87px "STSong","Songti SC",serif';
   c.fillText(final?'终　点':'花 信 赛',256,107);
   for(let x of [56,456]){c.beginPath();c.moveTo(x,46);c.lineTo(x+15,76);c.lineTo(x,103);c.lineTo(x-15,76);c.fill()}
   let map=new T.CanvasTexture(label);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   const m=new T.MeshBasicMaterial({map});
   const gate=new T.Group(),wood=b.mesh(mat.gold,false),sun=hot.mesh(flat,false);
   gate.add(wood,sun);
   for(let k of [-1,1]){
      const plate=new T.Mesh(new T.PlaneGeometry(3.344,.988),m);
      plate.position.set(0,6.431,.633*k);plate.rotation.y=k>0?0:PI;
      gate.add(plate)
   }
   return {root:gate,dispose(){map.dispose();m.dispose()}}
}
