import * as T from 'three';
import {Batch} from './scenery';
import {halo,ellipse} from './atelier';
import {pure,rods,loop,lacquer} from './dingkit';
const {sin,cos,PI,pow}=Math,tau=PI*2;
const ink=0x111632,blue=0x2f4284,cobalt=0x20275b,corn=0x596ac0,red=0xe33739,wine=0x8d2038,flame=0xff643c,
  gold=0xf8b647,amber=0xca6b29,white=0xfff2d6,light=0xffe086,cream=0xffdaae,black=0x221326,mint=0x61ffdb;
const blend=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
const shine=c=>[gold,c,light,gold,amber,white,gold,amber];
function piece(b,g,metal=false){
   if(!b.p.length)return;
   const v=b.mesh(metal?lacquer:pure,false);g.add(v);return v
}
function edge(b,a,e,r=.014,c=gold){rods(b,a,e,r,c,5)}
function plate(b,p,c){for(let i=2;i<p.length;i++)b.face(p[0],p[i-1],p[i],null,c)}
function gears(p,side,z,y,x,r,n,spins){
   const g=new T.Group();p.add(g);g.position.set(x*side,y,z);
   const b=new Batch();
   halo(b,0,0,0,r*.85,r*.092,gold,36,'x');halo(b,.003*side,0,0,r*.67,.008,white,32,'x');
   halo(b,0,0,0,r*.29,r*.089,light,18,'x');
   ellipse(b,side*.029,0,0,.021,r*.183,r*.183,mint,10,6);
   function at(i,f){let u=tau*i/n;return [.007*side,r*f*sin(u),r*f*cos(u)]}
   for(let i=0;i<n;i++){
      b.face(at(i-.25,.786),at(i-.159,1.058),at(i+.159,1.058),at(i+.25,.786),i%2?light:amber);
      if(!(i%2))b.face(at(i-.42,.198),at(i-.13,.79),at(i+.13,.79),at(i+.42,.198),gold)
   }
   piece(b,g);spins.push([g,side*(r>.2?1:-1)*.415/r])
}
function hull(root,spins){
   const b=new Batch(),metal=new Batch(),pts=[
     [-1.703,1.267,.02,.016],[-1.328,1.306,.26,.139],[-1.077,1.324,.376,.319],[-.769,1.306,.398,.366],
     [-.456,1.222,.446,.395],[-.147,1.156,.54,.416],[.299,1.16,.491,.359],[.79,1.17,.327,.249],
     [1.299,1.292,.093,.083],[1.448,1.331,.014,.014]
   ];
   const tint=(i,j)=>{
      if(!i)return j>3?amber:j>1?gold:light;
      if(j===0)return i<4?blue:ink;
      if(j===1)return i%3===0?blue:cobalt;
      if(j===2)return i<=2?ink:i<7?black:blue;
      if(j===3)return i<4?wine:i<7?black:wine;
      if(j===4)return i<3?red:i<4?wine:cream;
      if(j===5)return i===3?red:white;
      return cream
   };
   for(let side of [-1,1]){
      function f(i,j){
         const [z,y,w,h]=pts[i],a=PI*j/7;
         return [w*side*sin(a),y+h*cos(a),z]
      }
      for(let i=0;i<pts.length-1;i++)for(let j=0;j<7;j++)b.face(f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1),tint(i,j));
      ellipse(b,side*.339,1.427,-1.116,.086,.115,.124,black,11,7);
      ellipse(b,side*.397,1.442,-1.119,.041,.074,.077,gold,11,6);
      ellipse(b,side*.414,1.454,-1.129,.043,.063,.059,ink,12,5);
      ellipse(b,side*.45,1.483,-1.158,.021,.022,.023,white,8,4);
      plate(b,[[.298*side,1.536,-1.221],[.293*side,1.617,-.912],[.396*side,1.527,-.615],[.368*side,1.492,-.984]],corn);
      edge(b,[.295*side,1.562,-1.228],[.284*side,1.653,-.801],.009,light);
      loop(b,[[0,1.266,-1.716],[.261*side,1.285,-1.326],[.371*side,1.284,-1.049]],.013,black,4);
      for(let k=0;k<3;k++){
         const base=[(.069+.126*k)*side,1.657-.057*k,-.845],end=[(.106+k*.163)*side,1.839-.081*k,-.123+.141*k];
         plate(b,[base,[base[0]+.129*side,base[1]-.111,base[2]+.106],end],k===2?red:blue);
         edge(b,base,end,.008)
      }
      // The brass and enamel mechanism is visible through the side window.
      const bezel=[];
      for(let i=0;i<=32;i++){
         let a=i*tau/32;
         bezel.push([side*(.549-.032*cos(a)),1.175+.328*sin(a),.035+.603*cos(a)]);
         if(i)b.face([side*.544,1.175,0],bezel[i],bezel[i-1],null,black)
      }
      loop(metal,bezel,.031,shine(gold),6);
      gears(root,side,-.149,1.179,.59,.257,16,spins);
      gears(root,side,.265,1.179,.585,.156,12,spins);
      const plates=[[.133*side,1.159,-.64],[.592*side,1.31,-.442],[.519*side,1.561,-.754]];
      plate(b,plates,cobalt);loop(b,plates,.016,gold);
      // Hinges descend towards the hook. The center of its ring is local 0,0,0.
      rods(metal,[.197*side,.838,-.077],[0,.326,.016],.067,shine(amber),8,.104);
      ellipse(b,.193*side,.812,-.077,.085,.086,.092,amber,10,5)
   }
   for(let i=0;i<28;i++){
      const p=k=>[.316*cos(k*tau/28),.316*sin(k*tau/28),.016];
      rods(metal,p(i),p(i+1),.061,shine(light),8);
      rods(b,p(i),p(i+1),.043,light,7)
   }
   ellipse(b,0,.446,.017,.119,.119,.118,amber,11,7);
   rods(b,[0,.396,0],[0,.548,-.027],.139,shine(gold),12,.13);
   for(let j=0;j<8;j++){
      const a=j*PI/4,x=.122*sin(a),z=.122*cos(a);
      edge(b,[x,.409,z],[x,.535,z-.022],.011,light)
   }
   plate(b,[[0,1.487,-1.306],[-.058,1.568,-1.093],[0,1.657,-.919],[.058,1.568,-1.093]],gold);
   piece(b,root);piece(metal,root,true)
}
// A feather is a folded sheet with a raised spar. Inset foils follow the
// projected crease, so both the upper surface and the underside read in flight.
export function quill(b,a,d,w,c1,c2,crest){
   const len=Math.hypot(d[0]-a[0],d[2]-a[2]),nx=(d[2]-a[2])/len,nz=(a[0]-d[0])/len;
   const edgeAt=(f,z,h=0)=>{
      const p=blend(a,d,f);
      return [p[0]+nx*z*w,p[1]+h,p[2]+nz*z*w]
   };
   const ridge=[a,edgeAt(.34,0,.095),edgeAt(.79,0,.043),d];
   for(let i of [-1,1]){
      const outline=[edgeAt(0,.29*i,-.042),edgeAt(.38,i,-.037),edgeAt(.772,.557*i,-.018),d];
      for(let j=0;j<3;j++){
         b.face(ridge[j],outline[j],outline[j+1],j<2?ridge[j+1]:null,i>0?c1:c2);
         if(crest||j>0)edge(b,outline[j],outline[j+1],.011,j===2?light:amber)
      }
      if(crest){
         const a=blend(ridge[1],outline[1],.662),c=blend(outline[2],d,.183),d1=blend(ridge[2],outline[2],.555);
         b.face(a,c,d1,null,i>0?flame:gold)
      }
   }
   loop(b,ridge,.013,crest?light:gold,4)
}
function wing(root,d){
   const elbow=new T.Group(),tip=new T.Group();
   root.add(elbow);elbow.position.set(.332*d,1.424,-.397);
   elbow.add(tip);tip.position.set(1.434*d,.066,-.472);
   let b=new Batch();
   for(let j=0;j<6;j++){
      let x=.129+j*.191;
      quill(b,[x*d,.065-.017*j,.056-.057*j],[(.617+.254*j)*d,.164+.05*j,1.531-.196*j],.217,
        j<2?cream:red,j<2?white:wine,true)
   }
   for(let j=0;j<4;j++){
      const x=.193+.27*j;
      quill(b,[x*d,.184,-.127-.065*j],[(x+.75)*d,.247,.737-.169*j],.236,j===0?cobalt:white,j%2?cream:blue,false)
   }
   quill(b,[0,.211,.127],[1.53*d,.176,-.624],.213,blue,cobalt,false);
   rods(b,[0,.036,-.069],[1.434*d,.066,-.472],.067,shine(light),9);
   ellipse(b,1.434*d,.066,-.472,.143,.128,.144,amber,10,5);
   halo(b,1.434*d,.19,-.472,.132,.031,light,14);
   ellipse(b,1.434*d,.19,-.472,.088,.058,.088,red,8,4);
   ellipse(b,1.434*d,.244,-.472,.034,.016,.034,white,8,4);
   piece(b,elbow);
   b=new Batch();
   for(let j=5;j>=0;j--){
      const f=j*.2;
      const tipX=1.019+1.449*sin(f*1.371);
      const q=[(.061+f*.14)*d,.063+.01*j,.057-.035*j];
      const tail=[tipX*d,.498+pow(f,3)*.258,1.618-.441*j];
      quill(b,q,tail,.281-.011*j,j>2?blue:j===2?red:wine,j>2?ink:red,j<4)
   }
   quill(b,[-.031*d,.19,-.014],[1.887*d,.711,-.826],.213,blue,corn,false);
   quill(b,[.087*d,.231,.072],[1.645*d,.584,-.143],.231,cream,red,false);
   for(let n=0;n<3;n++){
      const u=.22+n*.33;
      const a=[u*d,.219+n*.082,-.147+.026*n];
      const q=[(u+.47)*d,.388+n*.091,-.521+.112*n];
      const w=[(u+.564)*d,.275+n*.068,.164+.016*n];
      plate(b,[a,q,w],n===1?cobalt:blue);loop(b,[a,q,w],.011,gold)
   }
   piece(b,tip);
   const tail=new T.Group();root.add(tail);tail.position.set(.147*d,1.19,.682);
   b=new Batch();
   quill(b,[0,0,0],[1.482*d,.456,2.576],.33,cobalt,wine,true);
   quill(b,[.027*d,-.033,.155],[.891*d,.166,1.762],.219,red,cream,false);
   quill(b,[-.102*d,.108,.11],[.533*d,.297,1.148],.219,blue,cobalt,false);
   piece(b,tail);
   return {elbow,tip,tail,d}
}
export function mechanicalSwallow(parent){
   const root=new T.Group(),spins=[];parent.add(root);root.name='十七路 · 报时燕';
   hull(root,spins);
   const arms=[wing(root,-1),wing(root,1)];
   function pose(t,lift,roll,speed=1){
      const ph=t*speed*tau*1.343;
      for(let {elbow,tip,tail,d} of arms){
         elbow.rotation.set(.147*sin(ph-.53),d*(.008+.176*sin(ph+1.15)),d*(.132+.554*lift*sin(ph)+roll));
         tip.rotation.set(-.215*cos(ph),d*(-.29-.263*sin(ph)),d*(.14+.661*sin(ph-1.13)*lift));
         tail.rotation.set(-.126*cos(ph-.937),d*(-.061+.087*sin(ph*.561)),d*(.102+.123*cos(ph-.92)))
      }
      for(const [g,w] of spins)g.rotation.x=w*t
   }
   return {root,pose,arms}
}
