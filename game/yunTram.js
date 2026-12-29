import * as T from 'three';
import {Kit,mat,ellipse} from './atelier';
import {plated,gilt,ivory,bronze,edge,ice,deep,ink} from './yunPier';
import {point,pipe,roll} from './fairing';
import {yunPrint,decoMark} from './yunPrint';
import {style} from './look';
import {lit} from './scenery';
const {PI,cos,sin}=Math;
const sea=0x096064,film=0x13807b,green=0x113d47,hide=0xae5036,walnut=0x542f34,oak=0xa15b38,night=0x191f37;
const signs=[-1,1],radius=1.331,wheelbase=5.327;
const shell=(q,y,a,r=radius)=>[sin(a)*r,y,q*(wheelbase+r*cos(a))];
function endBand(b,q,y,h,R,r,color,i=0,n=24){
    for(let j=i;j<n;j++){
       let a=PI*(j/24-.5),c=a+PI/24;
       b.face(shell(q,y,a,R),shell(q,y+h,a,r),shell(q,y+h,c,r),shell(q,y,c,R),color)
    }
}
function dome(k,q){
   let g=plated(k),b=k.b,l=k.gl,t=k.batch('yunPane');
   for(let [y,h,R,r,c,m] of [
     [.581,.211,1.116,1.257,deep,b],[.792,.107,1.297,1.402,edge,g],[.896,.129,1.391,1.342,bronze,g],
     [1.025,.966,1.327,1.331,sea,g],[1.061,.103,1.341,1.341,film,g],[1.136,.022,1.349,1.349,edge,g],
     [1.916,.054,1.339,1.35,edge,g],[1.966,.079,1.373,1.392,ivory,b],
     [2.041,.055,1.395,1.392,edge,g],[2.091,1.309,1.302,1.278,0xfdd485,t],
     [3.4,.149,1.329,1.366,ivory,b],[3.542,.118,1.391,1.421,edge,g],
     [3.659,.181,1.426,1.363,deep,g],[3.841,.132,1.336,1.102,green,g],[3.973,.059,1.109,.721,edge,g],
     [4.032,.047,.73,0,deep,b]
   ])endBand(m,q,y,h,R,r,c);
   for(let j=-3;j<=3;j++){
      let a=j*PI/6;
      let p=(u,r)=>shell(q,u,a,r);
      point(b,p(2.065,1.338),p(3.411,1.312),.115,ivory,8,.103);
      point(g,p(2.072,1.439),p(3.452,1.412),.022,edge,5);
      if(j)point(g,p(1.063,1.346),p(1.939,1.34),.021,edge,5);
      if(j===0)continue;
      let c=a-Math.sign(a)*PI/12;
      point(g,shell(q,2.066,c,1.316),shell(q,3.39,c,1.291),.025,bronze,4)
   }
   endBand(b,q,3.126,.076,1.319,1.317,walnut);endBand(g,q,3.17,.022,1.324,1.323,edge);
   endBand(l,q,3.437,.028,1.371,1.375,gilt);
   for(let r=0;r<4;r++){
      let R=.29-r*.051;
      const z=wheelbase+1.363+.061*r;
      point(r===3?l:g,[0,1.359,q*z],[0,1.359,q*(z+.065)],R,[walnut,edge,bronze,gilt][r],24);
      if(r===3)ellipse(l,0,1.359,q*(z+.065),R,R,.054,q<0?gilt:0xff4135,16,7)
   }
   for(let j=-4;j<=4;j++){
      let a=j*.122;
      point(g,shell(q,1.553,a*.33,1.357),shell(q,1.929,a,1.351),.019,edge,5,.029)
   }
   for(let s of signs){
      let a=s*.803,u=sin(a);
      let p=[u,1.394,q*6.343];
      ellipse(l,...p,.091,.093,.082,q<0?gilt:0xff3637,8,4);
      point(g,[u,.712,q*6.203],[u,.952,q*6.345],.074,bronze,5)
   }
}
function seat(k,x,z){
   let b=k.b,g=plated(k),s=Math.sign(x);
   b.box(x,1.117,z,.479,.389,2.662,walnut);
   b.box(x,1.343,z,.596,.162,2.684,oak);
   for(let j=-3;j<=3;j++){
      let w=.386*j;
      b.box(x,1.448,z+w,.542,.082,.367,hide);
      b.box(x+.212*s,1.831,z+w,.114,.791,.372,hide)
   }
   g.box(x+.229*s,2.249,z,.179,.069,2.714,edge);
   for(let j of [-1,1]){
      let u=z+1.39*j;
      pipe(g,[[x-.233*s,1.243,u],[x-.233*s,1.726,u],[x+.191*s,1.726,u],[x+.249*s,2.226,u]],.026,edge)
   }
}
function sides(k,prints,s){
   let b=k.b,g=plated(k),m=k.batch('yunPane'),l=k.gl;
   for(let [y,h,x,w,C,a] of [
      [.679,.255,1.19,.18,green,b],[.821,.10,1.311,.132,edge,g],[.969,.161,1.328,.107,bronze,g],
      [3.468,.158,1.298,.151,ivory,b],[3.62,.104,1.343,.139,edge,g],[3.726,.101,1.312,.116,deep,b],[3.814,.059,1.286,.121,edge,g]
   ])a.box(s*x,y,0,w,h,10.683,C);
   for(let j of signs){
      let z=2.11*j;
      b.box(s*1.261,1.506,z,.084,.958,2.815,walnut);
      g.box(s*1.303,1.52,z,.071,.976,2.781,sea);
      g.box(s*1.371,1.979,z,.116,.094,2.787,edge);
      g.box(s*1.359,1.136,z,.051,.047,2.741,edge);
      b.box(s*1.327,2.051,z,.124,.088,2.788,ivory);
      m.box(s*1.309,2.76,z,.015,1.34,2.792,0xffdb8d);
      g.box(s*1.33,3.144,z,.08,.067,2.754,bronze);
      for(let i=-2;i<=2;i++){
         let z1=z+i*.694;
         b.box(s*1.301,2.759,z1,.144,1.349,.089,ivory);
         g.box(s*1.391,2.759,z1,.052,1.349,.023,edge);
         g.box(s*1.348,1.532,z1,.036,.787,.032,edge)
      }
      for(let t of signs){
         let z1=z+t*1.381;
         b.box(s*1.328,2.241,z1,.216,2.381,.119,deep);
         g.box(s*1.442,2.241,z1,.043,2.363,.053,edge);
         l.box(s*1.459,3.31,z1,.051,.169,.11,gilt)
      }
      prints.at(decoMark(2),s*1.396,1.554,z,1.488,.552,s);
      seat(k,s*.913,z);
      b.box(s*1.267,2.214,j*5.144,.164,2.516,.456,green);
      g.box(s*1.363,2.214,j*5.144,.038,2.516,.149,edge);
      l.box(s*1.394,3.134,j*5.144,.027,.416,.092,gilt)
   }
}
function overhead(k){
   const g=plated(k),b=k.b,l=k.gl;
   b.box(0,3.711,0,2.622,.223,10.872,deep);
   g.box(0,3.841,0,2.533,.178,10.92,sea);
   g.box(0,3.948,0,2.314,.133,10.851,deep);
   b.box(0,4.047,0,2.012,.086,10.847,green);
   for(let s of signs){
      g.box(.976*s,4.093,0,.071,.024,10.521,edge);
      g.box(1.187*s,4.019,0,.072,.057,10.618,edge);
      for(let j=0;j<18;j++)l.box(s*.873,4.094,(j-8.5)*.564,.049,.013,.262,j%5?gilt:ice)
   }
   for(let i=-4;i<=4;i++)g.box(0,4.091,1.172*i,1.664,.014,.031,bronze);
   // Folded collector ahead of the roof deck. A clear centre and both
   // running boards are wide enough for two sky couriers.
   const z=-4.763;
   g.box(.639,4.18,z,.73,.192,.964,bronze);
   for(let s of signs){
      let x=.639+.183*s;
      pipe(g,[[x,4.171,z],[x,5.046,z-1.167],[x,6.084,z]],.046,bronze,6);
      pipe(g,[[x,4.202,z],[x,5.046,z+.633],[x,6.084,z]],.035,edge,5);
      for(let [y,u] of [[4.253,z],[5.046,z-1.17],[5.046,z+.633],[6.052,z]]){
         point(b,[x-.072,y,u],[x+.072,y,u],.087,ink,8)
      }
   }
   pipe(g,[[-.18,5.997,z],[.018,6.113,z],[1.302,6.113,z],[1.482,5.957,z]],.047,edge);
   l.box(.639,6.143,z,.37,.061,.217,ice)
}
function cabin(k){
   let b=k.b,g=plated(k),l=k.gl;
   b.box(0,.737,0,2.47,.342,10.732,night);
   b.box(0,.916,0,2.643,.065,10.733,walnut);
   b.box(0,3.607,0,2.473,.208,10.721,walnut);
   for(let s of signs){
      b.rod(0,.714,5.327*s,0,.956,5.327*s,1.214,1.31,walnut,18);
      // The open cabin has a timber floor, a ticket punch, leather loops
      // and opal ceiling lights. End panels close the rounded vestibules.
      for(let i=0;i<16;i++){
         let a=PI*(i/16-.5),d=PI*((i+1)/16-.5);
         b.face([0,.952,5.327*s],shell(s,.952,a,1.294),shell(s,.952,d,1.294),null,oak);
         b.face([0,3.599,5.327*s],shell(s,3.599,a,1.288),shell(s,3.599,d,1.288),null,walnut)
      }
      g.box(.613*s,3.289,0,.056,.063,10.256,edge);
      for(let j=-5;j<=5;j++){
         let x=.621*s,z=.885*j;
         g.box(x,3.19,z,.042,.287,.046,bronze);
         pipe(g,[[x,3.071,z],[x,2.919,z-.091],[x,2.919,z+.091],[x,3.071,z]],.017,gilt,4)
      }
      for(let v of [-1,1]){
         let z=3.607*v;
         g.rod(s*.638,.961,z,s*.638,3.534,z,.03,.037,edge,6);
         g.box(s*.821,3.458,z,.746,.051,.048,edge)
      }
      b.box(0,1.416,5.796*s,1.474,.857,.577,green);
      g.box(0,1.91,5.821*s,1.533,.133,.58,oak);
      l.box(0,1.998,5.764*s,.749,.082,.219,ice);
      for(let x of [-.573,.575])g.rod(x,1.959,5.706*s,x,2.128,5.742*s,.046,.072,bronze,6)
   }
   for(let j=-6;j<=6;j++){
      b.box(j*.189,.954,0,.177,.024,10.737,j%2?oak:0x8c5443)
   }
   for(let i=-2;i<=2;i++){
      let z=i*2.146;
      g.box(0,3.457,z,.451,.105,.753,bronze);
      l.box(0,3.39,z,.397,.073,.692,gilt)
   }
   for(let z of [-4.22,0,4.22])for(let s of signs){
      g.box(1.347*s,.946,z,.264,.07,1.434,edge);
      l.box(1.367*s,.988,z,.064,.029,1.263,ice)
   }
}
function doors(){
   const halves=[];
   for(let j of signs){
      let k=new Kit(0,0,0,[]),m=k.batch('yunPane'),g=plated(k),b=k.b;
      for(let z of [-4.22,0,4.22]){
         let p=z+j*.337;
         b.box(1.321,1.504,p,.163,1.026,.666,green);
         g.box(1.406,1.513,p,.052,.801,.571,film);
         m.box(1.328,2.612,p,.019,1.226,.619,0xffde9b);
         for(let s of signs){
             b.box(1.328,2.213,p+s*.288,.178,2.346,.072,deep);
             g.box(1.418,2.319,p+s*.292,.039,2.166,.029,edge)
         }
         g.box(1.331,2.004,p,.172,.087,.608,edge);
         b.box(1.335,3.308,p,.169,.196,.642,deep);
         g.box(1.443,1.925,p-j*.198,.048,.34,.034,edge);
         for(let y of [1.186,1.83])g.box(1.437,y,p,.017,.021,.482,gilt)
      }
      const a=k.finish();halves.push([j,a])
   }
   return halves
}
function trucks(k){
   let b=k.b,g=plated(k);
   for(let s of signs){
      let v=3.764*s;
      b.box(0,.481,v,1.762,.398,2.638,night);
      for(let u of signs)for(let j of signs){
         let z=v+.793*j;
         roll(b,[[u*.662,.001],[u*.686,.382,ink],[u*.901,.382,deep],[u*.927,.285,bronze],[u*.93,.029,night]],16,.429,z);
         roll(g,[[u*.937,.196],[u*1.019,.141,edge],[u*1.032,0,bronze]],12,.43,z);
         b.box(u*.917,.571,z,.231,.144,1.246,deep)
      }
   }
}
export function skyTram(){
   mat.brasswork||=style(lit.clone(),'brasswork');
   mat.yunPane||=new T.MeshBasicMaterial({color:0xffdfad,transparent:true,opacity:.232,depthWrite:false,vertexColors:true,side:T.FrontSide});
   let pr=yunPrint(),k=new Kit(0,0,890,[]);
   for(let s of signs){dome(k,s);sides(k,pr,s)}
   overhead(k);cabin(k);trucks(k);
   let mesh=k.finish(),leaves=doors();
   mesh.add(pr.mesh(),...leaves.map(v=>v[1]));
   const mirror=leaves.map(([j,m])=>{
      let twin=m.clone();twin.scale.x=-1;mesh.add(twin);return [j,twin]
   });
   mesh.traverse(o=>{o.userData.noMirror=true;if(o.material===mat.yunPane)o.castShadow=false});
   function open(t){
      for(let list of [leaves,mirror])for(let [j,m] of list){m.position.z=j*t*.622;m.position.x=-t*.217}
      for(let [,m] of mirror)m.position.x=t*.217
   }
   return {mesh,open}
}
