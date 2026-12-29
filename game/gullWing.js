// White lacquer, gold leaf and celadon enamel. The outer joint sits on
// the same pilot pin on the wearable pair and on the river bird.
import * as T from 'three';
import {Batch} from './scenery';
import {ellipse,halo} from './atelier';
import {pure,lacquer} from './dingkit';
const {PI,sin,cos,max,hypot}=Math;
const bone=0xfffcdf,white=0xf7fcff,cool=0xc4d9e6,blue=0x153363,teal=0x008885,
  tide=0x004c66,green=0x14b9b3,glow=0x7efff0,amber=0xfc9f2b,hot=0xffde6c,bronze=0x95502c,red=0xd82a27;
const rod=(b,a,e,w,q,col,n=5)=>b.rod(...a,...e,w,q,col,n);
function plume(b,m,x,y,z,X,Y,Z,width,col,pulse){
   let dx=X-x,dz=Z-z,len=hypot(dx,dz)||1;
   let u=-dz/len*width,v=dx/len*width;
   function at(t,w=0,k=0){
      return [x+dx*t+w*u,y+(Y-y)*t+.054*sin(t*PI)+k,z+dz*t+w*v+width*t*t*.432]
   }
   const contour=[[0,.25,.027],[.224,.738,.051],[.487,.907,.06],[.782,.723,.038],[.962,.258,.023],[1.,0,.003]];
   for(let j=1;j<contour.length;j++){
      const [a,l,k]=contour[j-1],[f,r,h]=contour[j];
      b.face(at(a,-l),at(a,0,k),at(f,0,h),at(f,-r),col);
      b.face(at(a,0,k),at(a,l),at(f,r),at(f,0,h),col===white?cool:col===teal?tide:col);
      b.face(at(a,-l),at(f,-r),at(f,r),at(a,l),col===white?white:teal);
      rod(b,at(a,-l),at(f,-r),.018,.014,j>2?amber:hot);
      rod(b,at(a,l),at(f,r),.016,.012,bronze)
   }
   b.face(at(.036,0,.063),at(.46,-.41,.061),at(.873,0,.051),at(.39,.31,.063),col===white?bone:col===teal?green:amber);
   if(pulse){
      m.face(at(.453,0,.087),at(.679,-.281,.067),at(.906,0,.055),at(.679,.281,.073),glow);
      rod(m,at(.126,0,.083),at(.481,0,.082),.012,.009,hot)
   }
}
function vane(b,m){
   // A distinct sweeping trailing edge of nine smaller overlapping flights.
   for(let i=0;i<9;i++){
      const n=i/8,col=i===1||i===5?teal:i===0?tide:white;
      plume(b,m,-.12+.36*n,.063+.205*n,.113-.094*n,
          .424+2.195*n,.041+.417*n-.147*n*n,1.642-1.266*n+.082*sin(n*3.2),.177+.05*n,col,i===1||i===5||i===8)
   }
   plume(b,m,-.117,.238,.106,2.893,.598,.356,.187,teal,true);
   plume(b,m,-.14,.284,.093,3.12,.67,.454,.148,white,true);
   // Double taper in the leading spar and an enamel splash under the gold tip.
   rod(b,[-.126,.228,-.09],[1.56,.549,-.013],.094,.068,[bronze,amber,hot,amber,teal],8);
   rod(b,[1.56,.549,-.013],[3.123,.68,.468],.068,.008,[bronze,amber,hot],7);
   for(let i=0;i<5;i++){
      const a=i*.166;
      plume(b,m,-.079+.02*i,.214+i*.012,.156,.349+1.63*a,.27+.331*a,.79-.812*a,.103,i%2?white:teal,i===0)
   }
   for(let i=0;i<3;i++){
      const x=.294+i*.129,y=.348+.035*i,z=.155+i*.046;
      b.face([x-.118,y,z],[x,y+.036,z+.054],[x+.118,y+.037,z],[x,y+.017,z-.054],red)
   }
}
function ring(b,l){
   const o=[.015,.134,.112];
   ellipse(b,...o,.316,.148,.294,tide,16,6);
   halo(b,.015,.281,.112,.245,.041,amber,22);
   halo(b,.015,.309,.112,.148,.036,hot,20);
   halo(l,.015,.284,.112,.204,.011,bone,28);
   ellipse(l,.015,.315,.112,.102,.048,.102,glow,12,6);
   const dot=new Batch();
   for(let i=0;i<6;i++){
      let a=i*PI/3;
      dot.face([.015,.31,.112],[.015+.22*cos(a-.16),.31,.112+.22*sin(a-.16)],[.015+.281*cos(a+.33),.299,.112+.281*sin(a+.33)],null,hot)
   }
   return dot.mesh(pure,false)
}
export function gullWing(parent,mat=lacquer,lights=pure,small=false){
   const arm=new T.Group(),b=new Batch(),e=new Batch();vane(b,e);
   const fan=ring(b,e);
   arm.add(b.mesh(mat,false),e.mesh(lights,false),fan);
   arm.position.set(.16,0,.026);parent.add(arm);
   return (t,spread,reach,side)=>{
      const k=1-reach,a=sin(t*(small?4.366:3.278)+side*.043);
      arm.scale.set(.89+.097*spread,small?.636*spread+.043:.94,.91-.49*k);
      arm.rotation.set(small?.101*a:.035*a,(small?.008:.128)+.516*k+.187*(1-spread),small?(.209*a-.086)*spread:.093+.101*a+.409*k,'YXZ');
      fan.rotation.y=t*side*3.16
   }
}
export function littleGull(){
   const root=new T.Group(),b=new Batch(),e=new Batch();
   // The hook is at the origin. A real metal ring holds the underside.
   halo(b,0,0,0,.154,.037,amber,20,'z');
   halo(e,0,0,.013,.119,.014,hot,20,'z');
   b.rod(0,.14,0,0,.307,0,.064,.124,bronze,10);
   ellipse(b,0,.414,-.094,.319,.284,.816,(i,j)=>j>5?cool:white,20,9);
   ellipse(b,0,.591,-.642,.257,.23,.279,white,17,9);
   b.rod(0,.566,-.845,0,.526,-1.243,.121,.008,[amber,amber,hot,amber,red,bronze],10);
   for(let side of [-1,1]){
      ellipse(b,side*.191,.661,-.795,.055,.062,.066,blue,9,6);
      ellipse(e,side*.22,.68,-.827,.029,.034,.032,glow,8,5);
      const x=side*.273;
      halo(b,x,.475,-.145,.18,.062,bronze,19,'x');
      halo(b,x*1.18,.475,-.145,.17,.027,hot,19,'x');
      ellipse(e,x*1.29,.471,-.145,.05,.081,.082,amber,10,5);
      for(let j=0;j<3;j++){
         let v=.049*j;
         plume(b,e,side*(.123-v),.42-v,.32,side*(.661-v*3),.623-v*2,1.356-v*4,.122,j===1?teal:white,j===1)
      }
      rod(b,[.065*side,.51,.511],[.813*side,.747,1.548],.051,.007,amber);
      rod(e,[.083*side,.434,.273],[.313*side,.611,.824],.041,.008,glow)
   }
   ellipse(e,0,.408,.699,.112,.084,.05,glow,11,6);
   root.add(b.mesh(lacquer,false),e.mesh(pure,false));
   const wings=[-1,1].map(s=>{
      const tree=new T.Group();tree.scale.set(.871*s,1,.772);tree.position.set(s*.113,.412,-.157);
      root.add(tree);
      return gullWing(tree,lacquer,pure,true)
   });
   return {root,fly(t,up){wings[0](t,up,up,-1);wings[1](t,up,up,1)}}
}
export function riverBoard(){
   const b=new Batch(),l=new Batch();
   const rim=(f,u,k=0)=>{
      const width=.372*(1-.121*f*f)*Math.sqrt(max(.001,1-Math.abs(f)**8));
      return [u*width,.147*f**6-.009+k-.042*u*u,1.021*f]
   };
   for(let i=0;i<33;i++){
      const a=i/16.5-1,d=(i+1)/16.5-1;
      for(let s of [-1,1]){
         const q=(x,y,t)=>rim(x,y*s,t);
         for(const [v,w,c] of [[0,.421,teal],[.421,.69,white],[.69,.83,red],[.83,.909,hot],[.909,1,white]]){
            b.face(q(a,v),q(a,w),q(d,w),q(d,v),c);
            b.face(q(a,v,-.086),q(a,w,-.086),q(d,w,-.086),q(d,v,-.086),w>.909?blue:v<.6?teal:white)
         }
         b.face(q(a,1),q(d,1),q(d,1,-.086),q(a,1,-.086),amber);
         rod(l,q(a,1,-.021),q(d,1,-.021),.012,.012,i%3?glow:hot);
         if(i%6<3&&i>1&&i<31)b.face(q(a,.428,.006),q(a,.613,.001),q(d,.473,.008),null,amber)
      }
   }
   for(let s of [-1,1]){
      halo(b,0,.02,.683*s,.118,.034,hot,17);
      halo(l,0,.014,.684*s,.163,.011,glow,19);
      ellipse(b,0,.012,s*.683,.061,.033,.061,red,12,5);
      b.rod(s*.177,-.039,.568,s*.206,-.138,.901,.095,.029,tide,5)
   }
   const root=new T.Group();root.add(b.mesh(lacquer,false),l.mesh(pure,false));return root
}

