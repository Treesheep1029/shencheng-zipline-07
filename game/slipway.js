import {glowSign,TAU,panel,cyl,halo} from './atelier';
import {QUAY,BANK,MID} from './topo';
import {launchZ,nearestSlip} from './quays';
const navy=0x292941,alum=0x9294a6,ink=0x15172f,gold=0xffae3e,apricot=0xea6b46,mint=0x33f9f9,white=0xf9eddc,papaya=0xffce67;
const {abs,min,max,sin,cos,PI}=Math;
export const opening=z=>abs(nearestSlip(MID,z).z-z)<5.79;
export function slipway(k,left,z,coast){
 const b=k.b,g=k.gl;
 const bank=coast??(left?BANK:QUAY);
 const sign=left?-1:1;
 let p=z-k.z;
 if(coast==null&&(z<k.z-82||z>=k.z+82))return;
 const X=u=>bank-k.x-u*sign;
 const Y=u=>.124-max(0,u)*.139;
 const point=(u,a,y=0)=>[X(u),Y(u)+y,p+a];
 const B=(x,y,t,w,h,d,c)=>b.box(X(x),y,p+t,w,h,d,c);
 const G=(x,y,t,w,h,d,c)=>g.box(X(x),y,p+t,w,h,d,c);
 const bar=(m,u,x,y,v,d,e,r,c)=>m.rod(...point(u,x,y),...point(v,d,e),r,r,c,6);
 const sheet=(m,u,t,v,d,y,c)=>m.face(point(u,t,y),point(u,d,y),point(v,d,y),point(v,t,y),c);
 B(-3.63,-.062,0,7.268,.372,11.722,0x364164);
 sheet(b,0,-5.861,9.16,5.861,0,0x41526e);
 b.face(point(0,-5.861),point(9.16,-5.861),point(9.16,-5.861,-.36),point(0,-5.861,-.36),navy);
 for(let i=-8;i<9;i++)sheet(b,i*.853,-5.781,i*.853+.029,5.781,.006,ink);
 for(let s of [-1,1]){
    const t=5.66*s;
    for(let u of [-6.76,-3.25,0,2.89,5.73,8.46]){
       let y=Y(u);
       B(u,y+.331,t,.273,.692,.26,navy);
       G(u,y+.69,t,.289,.191,.278,mint);
       B(u,y+.181,t,.293,.233,.292,gold)
    }
    for(let [u,v] of [[-6.8,0],[0,8.68]]){
       bar(b,u,t,.399,v,t,.399,.093,alum);
       bar(g,u,t,.563,v,t,.563,.044,mint);
       sheet(g,u,s*4.39,v,s*4.519,.036,0x38caff);
       sheet(b,u,s*3.53,v,s*3.594,.021,white)
    }
    for(let j=0;j<18;j++){
       let u=-6.741+j*.772,v=u+.427;
       b.face(point(u,4.884*s,.026),point(v,4.884*s,.026),point(v+.41,5.39*s,.026),point(u+.41,5.39*s,.026),j%2?ink:papaya)
    }
    const t2=6.31*s;
    B(-.093,1.83,t2,.481,3.62,.448,navy);
    B(-.11,3.634,t2,.617,.412,.603,alum);
    G(-.11,3.811,t2,.521,.339,.509,mint);
    for(let q of [-1,1]){
       G(.186*q-.114,2.31,t2,.228,1.354,.239,mint);
       B(-4.23,1.083,t2,.683,2.088,.512,navy);
       G(-4.23,1.436,t2,.714,.901,.536,0x4c7efd)
    }
    for(let x of [-4.21,2.91]){
       let point=(dx,dz)=>[X(x+dx),Y(x+dx)+.036,p+dz*s];
       let j=x<0?1:-1;
       for(let r of [-1,1])for(let i=0;i<2;i++){
          let q=j*(.37+i*.891);
          g.face(point(q,1.97),point(q+j*.491,1.97+r*.841),point(q+j*.048,1.97+r*.841),point(q-j*.41,1.97),mint)
       }
    }
    let anchor=10.68;
    cyl(b,X(anchor),-1.25,p+t,.86,.401,apricot,12,.273);
    cyl(b,X(anchor),-.398,p+t,.615,.25,white,9,.114);
    cyl(g,X(anchor),.197,p+t,.19,.163,mint,8)
 }
 for(let j=-3;j<=3;j++){
    B(-4.477,.141,j*.544,.113,.026,.39,0x2a2a46);
    B(-2.14,.141,j*.544,.106,.026,.39,0x2a2a46)
 }
 // Marine trident mark on the launch platform.
 for(let s of [-1,1]){
    bar(g,-.92,0,.046,-.236,.992*s,.046,.076,mint);
    bar(g,-.236,.992*s,.046,.84,.692*s,.046,.076,mint);
    bar(g,.84,.692*s,.046,.84,0,.046,.076,mint);
    bar(g,.002,.482*s,.046,.002,0,.046,.052,mint)
 }
 bar(g,-.615,0,.047,.733,0,.047,.049,mint);
}
