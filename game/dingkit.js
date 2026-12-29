import * as T from 'three';
import {Batch} from './scenery';
import {halo,cyl} from './atelier';
import {style} from './look';

export const shell=Object.freeze({
  trim:0xe7ac5e,gilt:0xffd58d,chrome:0xbad1d2,case:0x075a59,rim:0x083d43,bottle:0x096865,
  floor:0x9d5335,oak:0xb86e3d,wine:0x88362e,deep:0x491e24,tyre:0x161827,
  coal:0x161b2a,iron:0x425268,leaf:0x166057,milk:0xffe9c4,bone:0xe7c99c,saffron:0xf78236,sand:0xffc57e,
  glass:0x5f92ab,frost:0x90f4f9,lamp:0xffdf88,tomato:0xec502b
});
export const lacquer=style(new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x9eafa7,shininess:58}),'ding');
export const finish=style(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'cab');
export const brass=style(new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x8e7e4f,shininess:43}),'cab');
export const pane=style(new T.MeshLambertMaterial({color:0x95c9cf,side:T.DoubleSide,depthWrite:false,transparent:true,opacity:.315}),'glassCar');
export const lamps=style(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),'carLight');
export const pure=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const {PI,cos,sin,min,max}=Math;
export function rods(b,a,c,r,col,n=7,rt=r){b.rod(...a,...c,r,rt,col,n)}
export function loop(b,pts,r,col,n=5){
  for(let i=1;i<pts.length;i++)rods(b,pts[i-1],pts[i],r,col,n)
}
export function corners(x,y,w,h,r=0,n=3){
   const a=[];
   r=min(r,min(w,h)*.499);
   for(let i=0;i<4;i++){
     let x1=x+((i===0||i===3)?1:-1)*(w*.5-r),y1=y+(i<2?1:-1)*(h*.5-r);
     for(let k=0;k<=(r?n:0);k++){
       let t=(i+(n?k/n:0))*PI*.5;
       a.push([x1+r*cos(t),y1+r*sin(t)])
     }
   }
   return a
}
export function pad(b,map,x,y,w,h,r,d,c,lip=.012){
    const base=corners(x,y,w,h,r),end=corners(x,y,w-lip*2,h-lip*2,max(.001,r-lip));
    let center=map(x,y,d);
    for(let i=0,j=end.length-1;i<end.length;j=i++){
       let a=map(...end[i],d),p=map(...end[j],d);
       b.face(center,p,a,null,c);
       if(d)b.face(p,map(...base[j],0),map(...base[i],0),a,c)
    }
}
export function glass(b,g,map,x,y,w,h,r=.094){
   const edge=corners(x,y,w,h,r),inside=corners(x,y,w-.106,h-.106,max(.019,r-.057));
   const frame=corners(x,y,w-.055,h-.055,max(.024,r-.027));
   for(let i=0,j=inside.length-1;i<inside.length;j=i++){
     let a=map(...inside[i],.007),p=map(...inside[j],.007);
     g.face(map(x,y,0),p,a,null,shell.glass);
     b.face(map(...edge[i],0),map(...edge[j],0),map(...frame[j],.031),map(...frame[i],.031),shell.chrome);
     b.face(map(...frame[i],.031),map(...frame[j],.031),p,a,shell.coal)
   }
}
let rim;
export function wheels(root){
   if(!rim){
      const {coal,tyre,trim,chrome,case:deep,gilt}=shell;
      const b=new Batch();
      b.rod(-.196,0,0,.047,0,0,.448,.448,tyre,36);
      b.rod(.047,0,0,.086,0,0,.448,.393,tyre,36);
      halo(b,.086,0,0,.332,.064,tyre,36,'x');
      for(let j=0;j<36;j++){
         let a=j*PI/18,z=sin(a)*.447,y=cos(a)*.447;
         rods(b,[.014,y,z],[-.108,y,z],.0076,0x3b3540,4)
      }
      halo(b,.086,0,0,.373,.009,0x484357,32,'x');
      halo(b,.089,0,0,.29,.023,shell.milk,36,'x');
      halo(b,.093,0,0,.251,.017,chrome,36,'x');
      b.rod(.04,0,0,.087,0,0,.262,.264,deep,32);
      halo(b,.09,0,0,.133,.117,deep,32,'x');
      for(let k=0;k<8;k++){
         let a=PI/4*k,y=cos(a),z=sin(a);
         halo(b,.093,y*.197,z*.197,.031,.029,coal,8,'x');
         halo(b,.103,y*.136,z*.136,.016,.015,trim,6,'x')
      }
      b.rod(.094,0,0,.151,0,0,.114,.091,trim,16);halo(b,.151,0,0,.046,.046,gilt,20,'x');
      rim=b.mesh(lacquer)
   }
   const wheels=[];
   for(let side of [-1,1])for(let z of [-2.693,2.693]){
      let m=rim.clone(),axis=new T.Group();
      axis.add(m);root.add(axis);axis.scale.x=side;axis.position.set(side*1.116,.452,z);
      wheels.push({m,axis,pilot:z<0})
   }
   return (s,steer)=>{
      for(let {m,axis,pilot} of wheels){
         m.rotation.x=-s/.454;
         if(pilot)axis.rotation.y=steer
      }
   }
}
export function anchor(root,x,y,z){
   const q=new T.Group();q.position.set(x,y,z);root.add(q);return q
}
export function fan(b,x,y,z){
    cyl(b,x,y,z,.066,.092,shell.iron);
    cyl(b,x,y+.07,z,.033,.11,shell.trim,14);
    for(let k=0;k<3;k++)cyl(b,x,y+.108+.027*k,z,.014,.089,shell.iron)
}
