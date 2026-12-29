import * as T from 'three';
import {Batch} from './scenery';
import {TAU,halo,cyl,ellipse} from './atelier';
const {sin,cos,PI,max,min,pow}=Math;
const ink=0x3b1939,berry=0xb11645,coral=0xf63858,silk=0xff9c98,paper=0xffebc1,jade=0x13a898,glowA=0x91ffec,gold=0xf1a744;
export function flowerWing(outer,armor,glow){
   const shaft=new Batch(),lit=new Batch();
   const center=new T.Group();outer.add(center);center.position.set(1.068,.369,.214);
   // A clockwork bearing and a feather-shaped counterweight.
   const p=(x,y,z)=>[x,y+(.34*x),z+.203*x];
   for(let v of [-1,1]){
      shaft.rod(...p(0,.11,.14*v),...p(.95,.017,.091*v),.071,.046,ink,6);
      lit.rod(...p(.069,.166,.12*v),...p(1.04,.088,.069*v),.024,.016,gold,5);
      shaft.face(p(.171,.112,.14*v),p(.786,.058,.336*v),p(1.302,-.091,.136*v),p(.814,.044,.013*v),berry)
   }
   cyl(shaft,1.068,.321,.214,.223,.258,ink,13);
   halo(lit,1.068,.356,.214,.308,.03,jade,20);
   shaft.rod(1.068,.226,.214,1.068,.891,.214,.123,.076,gold,10);
   outer.add(shaft.mesh(armor),lit.mesh(glow,false));
   const ring=new T.Group(),b=new Batch(),g=new Batch(),pedal=new T.Group();
   center.add(ring,pedal);
   halo(b,0,.04,0,1.021,.051,ink,48);halo(g,0,.035,0,.964,.012,glowA,40);
   for(let i=0;i<18;i++){
      let a=i*TAU/18,vec=(r,v,z)=>[cos(a)*r-sin(a)*z,v,sin(a)*r+cos(a)*z];
      for(let s of [-1,1]){
         b.face(vec(.979,.067,0),vec(1.013,.076,.137*s),vec(1.195,.058,.104*s),vec(1.221,.069,0),s>0?gold:paper);
         b.face(vec(1.013,.076,.137*s),vec(1.013,.023,.137*s),vec(1.195,.017,.104*s),vec(1.195,.058,.104*s),ink)
      }
      const u=vec(1.089,.093,0);
      ellipse(g,...u,.033,.021,.033,i%3?paper:glowA,5,3)
   }
   for(let i=0;i<6;i++){
      let a=i*PI/3;
      b.rod(0,.017,0,1.03*cos(a),.044,1.03*sin(a),.025,.043,jade,5)
   }
   ring.add(b.mesh(armor),g.mesh(glow,false));
   const canopy=new Batch(),rim=new Batch();
   const rows=[0,.16,.297,.47,.668,.807,.857,.951,1],color=[berry,gold,silk,paper,coral,ink,berry,gold];
   for(let i=0;i<6;i++){
      let a=i*TAU/6;
      // Each lobe has a crease, a scalloped edge and two colored hems.
      const fold=(q,d,l=0)=>{
         let f=a+q*PI/18;
         let len=(1.385-.135*pow(Math.abs(q)/3,2)-(q===0?.098:0))*d;
         let y=.628-.43*pow(d,1.43)+.026*d*cos(q*PI)-.078*pow(q/3,2)*d;
         return [cos(f)*len,y+l,sin(f)*len]
      };
      for(let q=-3;q<3;q++){
         for(let j=0;j<rows.length-1;j++){
            let u=rows[j],v=rows[j+1];
            let tint=j===4&&q%2?0xe72555:j===3?i%2===1?paper:0xffdda1:j===6&&q%2?0xe4223e:color[j];
            canopy.face(fold(q,u),fold(q+1,u),fold(q+1,v),fold(q,v),tint)
         }
         for(let j of [.315,.743,.925]){
            rim.face(fold(q,j,.018),fold(q+1,j,.018),fold(q+1,j+.019,.018),fold(q,j+.019,.018),j>.81?gold:paper)
         }
      }
      for(let q of [-3,0]){
         for(let k=1;k<rows.length;k++){
            let u=fold(q,rows[k-1],.029),v=fold(q,rows[k],.029);
            canopy.rod(...u,...v,.018,.017,q===-3?ink:gold,4)
         }
      }
      const vec=(j,r,h)=>[cos(a)*j-sin(a)*r,h,sin(a)*j+cos(a)*r];
      canopy.face(vec(.37,0,.614),vec(.65,-.136,.506),vec(.838,0,.448),vec(.65,.136,.506),berry);
      rim.face(vec(.462,0,.628),vec(.668,-.051,.536),vec(.749,0,.498),vec(.668,.051,.536),paper);
      const tip=fold(-3,1,.005);
      ellipse(rim,...tip,.046,.05,.046,glowA,6,4);
      const sector=(q,v,d)=>[cos(a+q)*d,v,sin(a+q)*d];
      for(let j of [-1,1]){
         canopy.face(sector(0,.621,.056),sector(.287*j,.67,.259),sector(.183*j,.771,.545),sector(0,.759,.472),j>0?coral:berry)
      }
   }
   cyl(canopy,0,.69,0,.201,.156,gold,16,.108);
   ellipse(rim,0,.817,0,.118,.113,.118,glowA,12,6);
   halo(rim,0,.727,0,.179,.014,paper,16);
   pedal.add(canopy.mesh(armor),rim.mesh(glow,false));
   let tassels=[];
   for(let i=0;i<2;i++){
      let b=new Batch(),g=new Batch(),root=new T.Group();
      root.position.set(1.069+(i?.443:-.364),.36,.971);
      b.rod(0,0,0,0,-.53,.39,.019,.015,gold,4);
      b.rod(0,-.515,.397,0,-.427,.511,.052,.117,berry,7);
      b.rod(0,-.427,.511,0,-.714,.624,.106,.049,coral,7);
      ellipse(g,0,-.382,.51,.068,.068,.067,glowA,7,4);
      for(let j=-1;j<2;j++){
        b.rod(0,-.71,.61,j*.11,-1.274,.922,.024,.011,j?berry:gold,4)
      }
      root.add(b.mesh(armor),g.mesh(glow,false));outer.add(root);tassels.push(root)
   }
   return (t,blend,reach,s)=>{
      let set=max(.01,min(1,reach*.45+blend*.55));
      center.rotation.set(-.19,.14,.22+.093*sin(3.36*t+s*.33),'XZY');
      center.scale.z=.323+.667*set;
      pedal.rotation.y=-.67*t;
      ring.rotation.y=.588*t+.319;
      pedal.scale.set(set,.44+.67*(1-set)+.623,.892*set+.073);
      for(let i=0;i<tassels.length;i++){
         tassels[i].rotation.x=-.84+.152*cos(7*t+s*.615+i*2);tassels[i].rotation.z=.192+.159*sin(5.126*t+i*.611)
      }
   }
}
