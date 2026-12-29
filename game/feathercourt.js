import * as T from 'three';
import {Batch,flat,random} from './scenery';
import {cyl,ellipse,halo,mat,TAU} from './atelier';
import {hues} from './featherball';

const {PI,sin,cos,abs,sqrt,max}=Math;
const paper=0xffeccb,red=0xf73638,yolk=0xffae22,jade=0x04636b,black=0x312239;
const font='"Songti SC","STSong","Noto Serif SC","PingFang SC",serif';
function runner(){
   const cv=document.createElement('canvas');cv.width=2048;cv.height=592;
   const g=cv.getContext('2d'),r=random(623);
   let c=g.createLinearGradient(0,0,0,592);
   c.addColorStop(0,'#137879');c.addColorStop(.8,'#124e63');c.addColorStop(.81,'#113a50');c.addColorStop(1,'#122741');
   g.fillStyle=c;g.fillRect(0,0,2048,592);
   g.translate(1024,296);
   g.strokeStyle='#ffeecc';g.lineWidth=5;
   function stripe(a,b,w,h,c){g.fillStyle=c;g.fillRect(a,b,w,h)}
   function ring(x,y,r,f,s){
      g.beginPath();g.arc(x,y,r,0,TAU);
      if(f){g.fillStyle=f;g.fill()}
      if(s){g.strokeStyle=s;g.stroke()}
   }
   for(let sign of [1,-1]){
      g.save();g.scale(sign,1);
      for(let i=0;i<19;i++){
         let x=i*54+56;
         g.beginPath();g.moveTo(x,-296);g.lineTo(x+153,296);g.lineWidth=18;
         g.strokeStyle='#6fffff09';g.stroke()
      }
      ring(1021,-17,296,'#183b53','#ffd58b');ring(1018,-17,259,'#d74434','#fee6ac');
      ring(1001,-17,195,'#dc5a3c','#ffb46c');
      g.lineWidth=7;ring(968,-17,114,'#fd8654','#fcdea9');
      for(let i=0;i<9;i++){
         const a=(i-4)*.31;
         stripe(45+85*i,-228,43,6,'#adecce');stripe(58+84*i,201,38,4,'#83bfbd');
         ring(968-228*cos(a),-17-228*sin(a),8,'#ffd284')
      }
      for(let i=0;i<16;i++){
         stripe(214+i*43,-155,i%4?3:6,i%4?17:34,'#9ccfc5');
         stripe(214+i*43,116,i%4?3:6,i%4?17:34,'#9ccfc5')
      }
      for(let j=0;j<5;j++){
         g.beginPath();g.strokeStyle=j===3?'#ffb969':'#f8e0b2';g.lineWidth=4+j*1.65;
         g.moveTo(36,-32+j*16);g.bezierCurveTo(93+j*22,-65,142+j*31,-37,296+j*26,-83+j*20);g.stroke()
      }
      stripe(0,-273,1024,6,'#f8dda3');stripe(0,267,1024,5,'#f8dda3');
      stripe(0,232,1024,4,'#ef8766');stripe(1000,-268,7,539,'#f9dea8');
      g.restore()
   }
   g.lineWidth=10;ring(0,-24,186,'#164659','#ffe3b8');ring(0,-24,161,'#d64744','#1e3540');
   g.lineWidth=4;ring(0,-24,145,false,'#ffbe72');
   for(let i=0;i<14;i++){
      let a=TAU*i/14;g.save();g.translate(116*sin(a),116*cos(a)-24);g.rotate(-a);stripe(-4,-8,8,22,'#f9be88');g.restore()
   }
   g.fillStyle='#fdefd2';g.textAlign='center';g.textBaseline='middle';g.font='900 185px '+font;g.fillText('毽',0,-11);
   for(let j of [-1,1]){
      g.font='900 61px '+font;g.fillText('弄 堂 花 毽',j*606,21);
      g.font='bold 22px sans-serif';g.fillStyle='#84d3c2';g.fillText('申 城    ·    友 邻 社',j*601,76);g.fillStyle='#fff4d8'
   }
   g.font='800 36px sans-serif';g.fillText('申 城 飞 索         ✦         0 7         ✦         弄 堂 花 毽',0,234);
   for(let i=0;i<39000;i++)stripe(r()*2048-1024,r()*592-296,1+6*r(),1+r()*2,r()>.4?'#efdbb31c':'#14163525');
   const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
   const m=new T.Mesh(new T.PlaneGeometry(10.62,3.078).rotateX(-PI*.5),new T.MeshBasicMaterial({map:tex}));
   m.receiveShadow=true;return m
}

// Each vane follows a bowed shaft. Small slots at the tip separate its barbs.
function plume(b,x,y,z,angle,l,w,bend,c,d){
   const fx=cos(angle),fz=sin(angle);
   const pt=(t,u=0)=>{
      let k=((.017+.073*t)*l+sin(t*1.81)*t*bend)+.011*abs(u);
      let wind=(u*w)*sqrt(max(0,4*t*(1-t)))*(.51+.58*t);
      return [x+k*fx+wind*fz,y+t*l-.23*k,z+k*fz-wind*fx]
   };
   for(let j=0;j<12;j++){
      const t=j/12,n=(j+1)/12;
      for(let side of [1,-1]){
         let ink=j<2?d:j===7?paper:j>9?d:c;
         b.face(pt(t),pt(t-.008,side),pt(n,side*(j>6?.70:.9)),pt(n),ink)
      }
      b.rod(...pt(t),...pt(n),.004-j*.00022,.004-(j+1)*.00022,paper,4)
   }
}
function shuttle(b,x,y,z,spin=0){
   for(let [i,c] of [black,yolk,red,black,paper,yolk].entries()){
      cyl(b,x,y+.011*i,z,.011,i<3?.068:.054,c,16)
   }
   cyl(b,x,y+.066,z,.078,.023,red,10,.019);
   cyl(b,x,y+.09,z,.021,.026,yolk);
   for(let i=0;i<6;i++)plume(b,x,y+.12,z,i*TAU/6+spin,.289+.067*sin(i*5),.065,.082+.054*cos(i*6.81),[red,0xffb128,0x73fff4,0xf63f73,paper,0xfd8123][i],i%2?red:yolk)
}
export function feather(){
   const b=new Batch();shuttle(b,0,0,0);return b.mesh(flat,false)
}
function toys(b,light,x,z,k){
   const r=random(651+k);
   let x1=x-.476*k;
   // Bentwood stool, bamboo basket, spare shuttles and tea flask.
   for(let side of [1,-1]){
      for(let j of [1,-1])b.rod(x+.199*side,0,z+j*.155,x+.125*side,.365,z+j*.094,.02,.017,j>0?0xa34828:0xe48336);
      b.box(x+.175*side,.134,z,.043,.028,.29,red)
   }
   cyl(b,x,.35,z,.055,.254,0xb92b33,16);
   cyl(b,x,.405,z,.009,.248,0xe6603b,16);
   for(let [y,h,d,c] of [[0,.288,.086,jade],[.271,.079,.074,paper],[.35,.072,.059,yolk]]){
      cyl(b,x,.415+y,z,h,d,c,12)
   }
   for(let i=0;i<3;i++)halo(b,x,.452+i*.085,z,.09,.004,0xffbe73,12);
   b.box(x,.57,z+.114,.037,.235,.033,black);
   b.box(x,.66,z+.086,.037,.033,.097,black);
   b.box(x,.456,z+.086,.037,.033,.097,black);
   cyl(b,x1,0,z,.313,.212,0xc2753c,24,.263,false);
   cyl(b,x1,.182,z,.035,.242,0x6d392e,24);
   for(let j=1;j<=7;j++)halo(b,x1,j*.043,z,.217+.0071*j,.011,j===3||j===6?red:0xf9b56c,22);
   for(let i=0;i<18;i++){
      let a=i*TAU/18;
      b.rod(x1+.214*sin(a),0,z+.214*cos(a),x1+.263*sin(a),.331,z+.263*cos(a),.009,.012,0xf8b968,5)
   }
   for(let j=0;j<8;j++){
      let a=j*TAU/8+1;
      plume(light,x1+.168*sin(a),.21,z+.144*cos(a),PI/2-a,.382+.155*r(),.085,r()*.132,[red,yolk,0x09efc9,0xff6795][j%4],paper)
   }
}
function flag(b,light,x,z,side){
   let gold=0xd08a4d,dark=0x642f2e;
   cyl(b,x,.0,z,.08,.28,dark,10,.252);
   cyl(b,x,.08,z,.077,.217,gold,10,.198);
   cyl(b,x,.157,z,2.812,.029,dark,8,.022);
   for(let i=0;i<8;i++)cyl(b,x,.188+i*.343,z,.078,.037,yolk,8,.036);
   b.box(x-.33*side,2.761,z,.847,.035,.042,0xab6443);
   ellipse(light,x,2.97,z,.062,.075,.062,yolk,8,4);
   for(let i=0;i<3;i++){
      let u=x+side*(.009-.276*i),y=2.614-.155*i;
      b.rod(u,y,z,u,2.762,z,.009,.009,dark);
      let col=i===1?red:paper;
      ellipse(light,u,y-.154,z,.148,.186,.148,(n,q)=>q===1||q===8?yolk:n%4===0&&i===1?0xff822a:col,16,10);
      for(let k=0;k<2;k++)cyl(b,u,y+.029-.369*k,z,.031,.073,black,10);
      for(let k=-1;k<2;k++)b.rod(u+.029*k,y-.33,z,u+.042*k,y-.47-.071*(1-abs(k)),z,.012,.017,i===1?yolk:red)
   }
   for(let i=0;i<3;i++){
      let angle=side<0?0:PI;
      plume(light,x,.227,z,angle-.56+i*.54,.75+.43*(i%2),.109,.27,[red,paper,yolk][i],red)
   }
}
export function playingDeck(){
   const root=new T.Group(),b=new Batch(),l=new Batch(),posts=new Batch();
   b.box(0,-.058,0,10.76,.107,3.185,0x6c292e);
   for(let k of [-1,1]){
      l.box(0,-.056,k*1.59,10.763,.038,.014,0xffb451);
      b.box(0,-.005,k*1.565,10.765,.032,.041,red);
      b.box(5.357*k,-.01,0,.051,.056,3.17,red);
      for(let x=0;x<=5;x++)for(let j of [-1,1]){
         posts.box((5.154-x*1.975)*j,-.627,k*1.375,.166,1.22,.174,0x704032)
      }
      posts.box(0,-.255,1.481*k,10.548,.321,.112,0x7b392c);
      for(let i=0;i<4;i++){
         posts.box(0,-.137-i*.174,1.496*k,10.731,.075,.104,i===0?red:0xca6931)
      }
      posts.box(k*5.274,-.223,0,.154,.291,3.095,0xa14b2f);
      flag(b,l,k*5.01,-1.14,k);
      toys(b,l,k*4.932,-.734,k);
      for(let d of [-1,1]){
          for(let s of [-1,1])b.rod(k*4.996+d*.16,0,.795+s*.149,k*4.996+d*.146,.4,.795+s*.114,.029,.023,0x972e37);
          b.box(k*4.996+d*.161,.137,.795,.047,.038,.32,0xbd4a2f)
      }
      cyl(b,k*4.996,.374,.826,.06,.276,0xb02e33,16);
      cyl(b,k*4.996,.434,.826,.016,.272,0xf1aa53,16)
   }
   let base=posts.mesh();base.position.y=-.025;base.visible=false;
   root.add(b.mesh(),l.mesh(mat.lamp,false),runner(),base);
   return {root,base}
}
export function gate(){
   const root=new T.Group(),layers=[];
   for(let k=0;k<3;k++){
      const b=new Batch();
      const c=hues[k],d=k===1?0xce5534:k===2?0xbd1d4c:jade;
      for(let z of [-.033,.033]){
         halo(b,0,0,z,.47,.075,d,40,'z');
         halo(b,0,0,z*1.05,.459,.047,c,40,'z');
         halo(b,0,0,z*1.103,.497,.009,paper,40,'z')
      }
      for(let i=0;i<12;i++){
         let a=i*TAU/12;
         let pt=(x,r)=>[r*cos(a+x),r*sin(a+x),.041];
         b.face(pt(.103,.51),pt(0,.568+(i%3===0?.107:0)),pt(-.103,.51),null,i%3===0?paper:c)
      }
      const m=b.mesh(mat.lamp,false);root.add(m);layers.push(m)
   }
   return {root,layers}
}
export function markSpot(){
   const root=new T.Group(),layers=[],pulse=[];
   for(let k=0;k<3;k++){
      const b=new Batch(),a=new Batch();
      const c=hues[k];
      for(let x of [-1,1]){
         for(let z of [-1,1]){
             b.face([x*.816,0,z*.08],[x*.706,0,z*.696],[x*.5,0,z*.499],[x*.558,0,z*.08],c)
         }
      }
      halo(b,0,.004,0,.674,.026,c,36);
      halo(b,0,.004,0,.625,.014,0xfdefc8,36);
      halo(a,0,.011,0,.657,.046,c,36,'z');
      halo(a,0,.014,.004,.692,.009,0xfffaef,36,'z');
      const m=b.mesh(mat.lamp,false),n=a.mesh(mat.lamp,false);root.add(m,n);layers.push(m);pulse.push(n)
   }
   return {root,layers,pulse}
}
