// The airborne liner 海棠. Slender brass leaves, a two-storey lacquer hull
// and two inflated silk outriggers. Its local -Z axis points toward the bow.
import * as T from 'three';
import {Batch} from './scenery';
import {TAU,ellipse,cyl,halo,mat} from './atelier';
import {style} from './look';
import {shape,breadth,deckHeight,colorsS as C,freeEdge} from './skydeck';
const {sin,cos,abs,sqrt,PI,hypot,pow,min,max,round}=Math;
const {ink,night,marine,sea,foam,sun,cream,bone,wood,oak,peach,rose,dark,red,brass,glint,bronze,light,white,cyan}=C;
export const bodyAlloy=()=>style(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'airframe');
const sides=[-1,1];
export const trim=(b,p,q,r,c,n=5)=>b.rod(...p,...q,r,r,c,n);
const notch=(b,p,r,c,n=6)=>{for(let j=1;j<p.length;j++)trim(b,p[j-1],p[j],r,c,n)};
export function flower(b,x,y,z,r,c,gem,axis='y',ratio=.68){
  let look=axis==='x'?(u,v)=>[x,y+v,z+u]:axis==='z'?(u,v)=>[x+u,y+v,z]:(u,v)=>[x+u,y,z+v];
  let p=(a,d)=>look(d*r*cos(a),d*r*sin(a));
  for(let f=0;f<5;f++){
    let a=f*TAU/5-PI*.5;
    let q=[[-.54,.355],[-.419,.674],[-.362,.936],[-.14,1.06],[0,.916],[.14,1.06],[.362,.936],[.419,.674],[.54,.355]];
    let base=look(0,0);
    for(let j=1;j<q.length;j++){
      let u=q[j-1],v=q[j];
      b.face(base,p(a+u[0],u[1]),p(a+v[0],v[1]),null,j%2?c:gem)
    }
  }
}
function frame(b,g,h){
   // Variable sheer and taper. Follow the very same profiles as foot contact.
   let shell=[
     [.063,1,cream,0],[-.279,1.007,red,0],[-.667,1.019,rose,0],[-1.007,1.015,brass,.001],
     [-1.227,1.013,ink,.002],[-1.341,1.009,cream,.004],[-1.742,1.002,marine,.01],
     [-3.715,.974,glint,.024],[-3.968,.959,sea,.028],[-4.7,.952,rose,.048],
     [-5.026,.918,night,.067],[-6.83,.815,glint,.089],[-7.112,.803,dark,.101],
     [-8.502,.676,red,.129],[-9.671,.509,marine,.17],[-10.01,.426,brass,.19],[-10.414,.341,ink,.214],[-10.817,0,ink,.241]
   ];
   let vec=(z,w,r,j)=>[r*w*shell[j][1],shell[j][0]+deckHeight(0,z)*(1-j/shell.length),z*(1-shell[j][3])];
   for(let side of sides)for(let i=1;i<shape.length;i++){
      let [l,L]=shape[i-1],[r,R]=shape[i];
      for(let j=0;j<shell.length-1;j++){
         b.face(vec(l,L,side,j),vec(r,R,side,j),vec(r,R,side,j+1),vec(l,L,side,j+1),shell[j][2])
      }
      let n=max(1,round((r-l)/1.147)),px=(t,y,w,u=.01)=>{
         let z=l+(r-l)*t,x=L+(R-L)*t;
         return [side*(x*w+.032),y+deckHeight(0,z)*.66,z*(1-u)]
      };
      for(let j=0;j<n;j++){
         let t=(j+.5)/n,k=.361/n;
         if(abs(px(t,0,1)[0])<1.7)continue;
         g.face(px(t-k,-1.94,1.007,.011),px(t+k,-1.94,1.007,.011),px(t+k,-3.443,.986,.023),px(t-k,-3.443,.986,.023),j%5===3?0xffaf6e:0xffdfa1);
         g.face(px(t-k,-5.328,.916,.069),px(t+k,-5.328,.916,.069),px(t+k,-6.322,.864,.082),px(t-k,-6.322,.864,.082),i%3===1?0x96e9e4:0xffdd8d);
         if(j%2===0)trim(h,px(t,-1.723,1.014),px(t,-3.746,.977,.024),.048,bronze);
         if(j===0)trim(b,vec(l,L,side,7),vec(l,L,side,13),.099,brass)
      }
      g.face(px(0,-.442,1.026,0),px(1,-.442,1.026,0),px(1,-.556,1.026,0),px(0,-.556,1.026,0),light)
   }
   b.box(0,-10.079,-1,.451,.951,57.381,marine);
   g.box(0,-10.63,0,.263,.22,48.23,light);
   for(let i=-2;i<=2;i++){
      let z=i*11.4;
      for(let j=0;j<3;j++)cyl(b,0,-11.27+j*.278,z,.239,.712+j*.247,j===1?rose:brass,12);
      ellipse(g,0,-11.904,z,.513,.951,.513,i?light:cyan,8,6);
      cyl(b,0,-13.022,z,.436,.184,brass,8,.26)
   }
   // The long point on the prow and gilded transverse whale tails.
   for(let s of sides){
      notch(b,[[s*3.39,1.18,-38.6],[s*.671,1.68,-42.623],[0,2.04,-45.417]],.237,brass,7);
      b.face([.26*s,-5.12,-38.6],[.62*s,1.141,-41.22],[0,2.04,-45.417],[0,-1.36,-42.913],dark);
      b.face([.25*s,-4.916,-38.5],[0,-1.19,-43.32],[0,-1.752,-44.503],[.18*s,-5.46,-38],glint);
      for(let j=0;j<4;j++){
         let y=.72-j*.532;
         let pt=(x,z,h=0)=>[s*x,y+h,z];
         b.face(pt(.153,-41.655),pt(5.21-j*.61,-43.74,.897),pt(2.174,-41.26,.21),pt(.34,-40.525,-.308),j%2?sea:brass);
         trim(g,pt(.18,-41.655),pt(5.16-j*.61,-43.74,.891),.062,j%2?foam:light)
      }
   }
   ellipse(g,0,2.098,-45.48,.499,.627,.499,0xff775a,11,7);
   for(let j=0;j<3;j++)halo(b,0,2.267,-45.48,.782,.047,glint,20,['x','y','z'][j]);
   for(let d of sides){
      let t=d<0?-31.4:29.1;
      for(let j=0;j<4;j++){
         let u=t-d*j*1.26;
         const pt=(x,z,y=0)=>[x,-7.45+y,u+z];
         b.face(pt(2,0),pt(0,d*.847,-.691),pt(-2,0),pt(0,-d*.841,-1.11),j%2?brass:dark)
      }
   }
}
function gondola(b,g,h,s){
   let x=s*17.386,y=-2.298,z=1.176;
   let cross=(f,ang,d=0)=>{
      let r=pow(max(.0001,1-f*f),.4843);
      let scale=.993+.007*cos(ang*18);
      return [x+s*cos(ang)*(6.226*scale*r+d),y+.232*f*f+sin(ang)*(6.677*scale*r+d),z+34.361*f]
   };
   // Alternating cloth panels, brass hoops and pointed swooshes wrap
   // around the real curved surface, including the underside.
   let N=36,M=32;
   for(let j=0;j<N;j++){
      let a=j*TAU/N,k=(j+1)*TAU/N;
      let upper=sin(a+PI/N)>.16,outer=cos(a+PI/N)>.756;
      for(let i=0;i<M;i++){
         let f=sin((i/M-.5)*PI),u=sin(((i+1)/M-.5)*PI);
         let color=upper?j%4<2?0xffe7b8:0xfff4d7:j%4<2?0x1a5264:marine;
         if(abs(cos(a+PI/N))>.944)color=sin(a+PI/N)<0?dark:red;
         let tip=i<=3||i>=M-4;
         if(tip)color=abs(i-15.5)>14?dark:red;
         if(i===3||i===M-4||i===5||i===M-6)color=i%2?brass:glint;
         if(i===18&&upper)color=peach;
         if(i===19)color=rose;
         if(outer&&i===16)color=dark;
         b.face(cross(f,a),cross(f,k),cross(u,k),cross(u,a),color)
      }
      for(let [f,c,w] of [[-.887,glint,.012],[-.622,red,.021],[-.587,brass,.006],[-.226,brass,.008],[.257,red,.016],[.53,red,.017],[.76,rose,.024],[.821,brass,.012]]){
        b.face(cross(f-w,a,.062),cross(f-w,k,.062),cross(f+w,k,.062),cross(f+w,a,.062),c)
      }
      if(j%2===0){
          for(let i=0;i<24;i++){
             let f=sin((i/24-.5)*PI),u=sin(((i+1)/24-.5)*PI);
             h.face(cross(f,a-.009,.046),cross(f,a+.009,.046),cross(u,a+.009,.046),cross(u,a-.009,.046),upper?0xd69555:0x316476)
          }
      }
   }
   for(let j of [.118,-.118,-.749]){
      for(let i=0;i<62;i++){
         let f=sin((i/62-.5)*PI)*.972,u=sin(((i+1)/62-.5)*PI)*.972;
         g.face(cross(f,j-.014,.125),cross(u,j-.014,.125),cross(u,j+.014,.125),cross(f,j+.014,.125),j>0?white:light)
      }
   }
   for(let j=-12;j<=12;j++){
      let f=j*.052;
      let pts=(u,v)=>cross(f+u*.016,v*.046,.131);
      g.face(pts(-1,0),pts(0,1.001),pts(1,0),pts(0,-1.001),j%4===0?cyan:white)
   }
   // Lacquer petals on the two cream silk chambers.
   for(let k of [-.41,.029,.385,.664]){
       let a=k>.3?1.082:.938;
       for(let j=0;j<6;j++){
          let size=k>.611?.814:1;
          let pt=(l,r,d=.166)=>{
              let u=l+j*PI/3;
              return cross(k+cos(u)*r*.138*size,a+sin(u)*r*.66,d)
          };
          b.face(cross(k,a,.152),pt(-.44,.59),pt(-.122,.974),pt(0,.775),j%2?rose:0xf1614c);
          b.face(cross(k,a,.152),pt(0,.775),pt(.166,.961),pt(.453,.64),j%2?0xf67759:rose);
          g.face(pt(0,.06,.203),pt(.138,.282,.203),pt(0,.489,.203),pt(-.14,.278,.203),glint)
       }
   }
   // Keel, platforms and support brackets.
   for(let f of [-.69,-.318,0,.319,.69]){
      let [u,v,w]=cross(f,-1.81);
      notch(b,[[5*s,-8.101,w*.936],[11.8*s,-9.66,w],[u,v,w]],.203,brass);
      trim(b,[6*s,-6.253,w-3],[16*s,-8.527,w],.14,marine);
      trim(b,[7*s,-6.263,w+3],[16*s,-8.527,w],.14,marine)
   }
   // Tall swept tail, carrying vertical signal lanterns.
   let P=(r,y,v)=>[x+s*r,y,v];
   const quads=(a,d,j,f,c)=>{
      for(let l of [-.24,.24])b.face(...[a,d,j,f].map(p=>P(l,p[0],p[1])),c);
      for(let [p,q] of [[a,d],[d,j]])b.face(P(-.24,...p),P(.24,...p),P(.24,...q),P(-.24,...q),brass)
   };
   quads([1.7,24],[11.337,37.682],[11.299,40.942],[-2.153,34.136],red);
   quads([1.52,24.02],[-2.21,34.56],[-4.3,34.84],[-1.216,23.01],night);
   for(let j=0;j<3;j++){
      let y=5.66+j*1.5;
      b.face(P(.25,y,29.612+1.92*j),P(.25,y+.91,30.862+1.94*j),P(.25,y+1.17,38.44+.682*j),P(.25,y+.27,37.814+.69*j),j%2?glint:cream)
   }
   notch(g,[P(.29,1.654,24),P(.29,11.41,37.646),P(.29,11.32,40.967)],.092,s<0?0xff5869:0x67ffaf);
   for(let i of [-1,1]){
      b.face(P(i*.06,0,24.89),P(i*9.8,.183,34),P(i*9.56,.47,36.191),P(i*.091,-.079,32.966),sea);
      b.face(P(i*1.622,.136,31.83),P(i*9.6,.512,35.642),P(i*9.668,.496,36.871),P(i*.71,.099,33.56),red);
      trim(g,P(i*.06,.017,24.89),P(i*9.81,.216,34),.087,light)
   }
}
function fanUnit(mount,body,baked){
   const k=new Batch(),g=new Batch(),v=new Batch();
   let rail=[
      [3.882,-1.171,ink],[3.762,-.427,marine],[3.78,.667,night],[3.899,.873,glint],
      [4.142,1.041,cream],[4.435,1.058,red],[4.868,.872,brass],[5.095,.574,red],
      [5.108,.329,marine],[5.128,-.078,night],[5.037,-.37,red],[4.745,-.776,marine],
      [4.092,-1.256,brass],[3.882,-1.171,brass]
   ];
   for(let j=0;j<rail.length-1;j++){
      let [r,y,col]=rail[j],[t,h]=rail[j+1];
      for(let i=0;i<48;i++){
         let p=(a,t,y)=>[cos(a*TAU/48)*t,y,sin(a*TAU/48)*t];
         k.face(p(i,r,y),p(i+1,r,y),p(i+1,t,h),p(i,t,h),j===5&&i%12<2?bone:col)
      }
   }
   for(let j=0;j<8;j++){
      let a=j*PI/4;
      let at=(l,y,t=0)=>[sin(a)*l+cos(a)*t,y,cos(a)*l-sin(a)*t];
      trim(k,at(.4,-.691),at(4.299,-.548),.116,bronze);
      trim(k,at(4.314,1.016),at(4.932,.701),.047,glint);
      g.face(at(4.193,1.096,-.54),at(4.401,1.093,-.54),at(4.401,1.093,.54),at(4.193,1.096,.54),white);
      v.face(at(.382,.15,-.227),at(2.19,.011,-.714),at(2.414,.354,.217),at(.512,.323,.193),sea);
      v.face(at(2.19,.011,-.714),at(3.381,-.064,-1.06),at(3.577,.26,-.304),at(2.414,.354,.217),marine);
      v.face(at(3.191,-.039,-.997),at(3.397,-.05,-1.061),at(3.56,.283,-.276),at(3.368,.289,-.214),foam);
      v.face(at(3.298,-.043,-1.035),at(3.34,-.053,-1.051),at(3.51,.278,-.289),at(3.446,.29,-.214),glint)
   }
   cyl(k,0,-1.69,0,.96,.393,night,16,.821);cyl(k,0,-.803,0,.656,.819,brass,16);
   cyl(v,0,-.214,0,.982,.782,red,16,.598);
   cyl(v,0,.747,0,.387,.704,brass,16,.411);
   ellipse(g,0,-1.612,0,.64,.336,.64,cyan,12,6);
   halo(g,0,1.144,0,.352,.061,white,22);
   halo(g,0,-1.122,0,3.973,.064,cyan,48);
   halo(g,0,.899,0,3.906,.051,light,48);
   let root=new T.Group(),rim=k.mesh(body,true),spin=v.mesh(body,false),lit=g.mesh(mat.lamp,false);
   root.add(rim,spin,lit);
   return {root,spin}
}
export function architecture(group){
   const b=new Batch(),h=new Batch(),g=new Batch(),m=bodyAlloy();
   const fans=[];
   let proto=fanUnit(group,m);
   frame(b,g,h);
   for(let s of sides){
      gondola(b,g,h,s);
      for(let j of sides){
         const x=s*25.43,z=j*23.369,y=-2.391;
         let unit=!fans.length?proto.root:proto.root.clone();
         unit.position.set(x,y,z);
         group.add(unit);fans.push([j*s,unit.children[1]]);
         let brace=(w,h,d)=>[w*s,h,d*j];
         for(let n of [-1,1]){
           let p=brace(9.539,-5.441,21.39+n*1.61),u=brace(24.334,-2.786,23.369+n*1.52);
           trim(b,p,u,.461,brass,8);
           trim(h,brace(11,-6.383,20.597+n*2),u,.213,night,6)
         }
         for(let i=0;i<4;i++){
             let u=brace(24.477,-2.362,23.52);
             let k=brace(24.1,-2.2,23+.52*i);
             b.face(brace(9.323,-1.121,17.18+i*1.61),brace(10,-1.141,19.393+i*1.611),
                [k[0],k[1],k[2]+.83*j],k,i%2?cream:red)
         }
         trim(b,brace(8.28,-3.16,24.81),brace(23.753,-2.724,23.522),.332,marine,6)
      }
      for(let j of [-1,0,1]){
         let z0=21*j;
         for(let t of sides){
            let a=[8.45*s,-5.94,z0+t*2.39],u=[17.16*s,-1.12,z0+t*1.641];
            trim(b,a,u,.348,bronze,7);
            trim(h,[11.028*s,-1.562,z0+t*1.652],[16.211*s,-4.822,z0+t*2.25],.124,brass)
         }
      }
   }
   // Raised bow ornament in the shape of a five-petalled crabapple.
   flower(g,0,2.164,-45.971,1.444,peach,rose,'z');
   ellipse(g,0,2.16,-46.024,.257,.261,.056,white,12,7);
   halo(b,0,2.166,-45.923,1.534,.062,brass,40,'z');
   let extra=h.mesh(m,false);group.add(b.mesh(m,true),g.mesh(mat.lamp,false),extra);
   return (t,near)=>{
      if(!group.visible)return;
      for(let [side,spin] of fans)spin.rotation.y=t*7.8*side+.117*sin(t*.783);
      extra.visible=near
   }
}
