import * as T from 'three';
import {Kit,mat,TAU,ellipse,cyl,halo,glowSign,panel,sin,cos} from './atelier';
import {roadNear,HALF} from './raceway';
import {tileDist} from './topo';
const {PI,abs}=Math;
const teal=0x166674,rust=0xd25f3b,gold=0xffae39,white=0xffead2,brick=0xc04545,dark=0x283148,lime=0xcaf85d,
 windows=0x304162,lights=0x74e5fa,pink=0xf84b85;
const hues=[0xca4843,0xc8652c,0x237078,0x477595,0x438981,0xdba340,0x7f395b];
function crate(k,x,z,y=0,col=teal,long=12.67){
 let b=k.b,h=3.09;
 k.box(x,y,z,long,h,3.85,col);
 for(let sign of [-1,1]){
   let t=x+sign*(long*.5+.048);
   for(let s of [-1,1]){
     b.box(t,y+h*.5,z+s*.87,.118,h-.12,.123,0xe2cca7);
     b.box(x,y+h*.5+s*1.46,z,long+.24,.145,3.912,dark)
   }
   b.box(t,y+h*.5,z,.086,h,.13,dark);
   b.box(x+long*.25,y+2.17,z+1.946*sign,1.41,.49,.068,white)
 }
 for(let j=0;j<10;j++)b.box(x+(j-4.5)*(long-1)/10,y+h*.51,z,.152,h-.19,3.961,col)
}
function crane(k,x,z,side=1,animate){
 let b=k.b,g=k.gl;
 for(let q of [-1,1]){
    let a=x+q*3.1;
    k.box(a,0,z,2.64,4.88,9.58,dark);
    b.rod(a,4.47,z,x+q*1.91,26,z,1.25,.92,0xe78441,6)
 }
 for(let f=0;f<5;f++){
    let y=5.9+f*3.69;
    for(let sign of [-1,1])b.rod(x+sign*2.92,y,z,x-sign*2.42,y+3.61,z,.23,.23,brick,5)
 }
 k.solid(x,z,5.03,2.43,26,4.67);
 k.box(x,25.35,z,6.21,7.68,6.42,0xf8ad50);
 b.box(x+side*2.73,28.83,z,2.65,3.65,5.86,windows);
 b.rod(x,32.24,z,x+side*2,45,z,.67,.46,brick,6);
 k.box(x+side*9,31.56,z,41.67,1.28,3.92,rust);
 for(let s of [-1,1]){
   let dz=z+1.64*s;
   b.rod(x-10*side,32.43,dz,x+2*side,45,dz,.15,.149,dark,6);
   b.rod(x+2*side,45,dz,x+29*side,32.26,dz,.15,.146,dark,6);
   g.box(x+side*9,32.14,z+1.98*s,41.68,.21,.072,gold);
   b.box(x+side*9,34.72,dz,41.72,.29,.31,0xf26034);
   for(let q=0;q<12;q++){
      let t=x+(q*3.43-11.5)*side;
      b.rod(t,32.51,dz,t+3.43*side,34.72,dz,.154,.151,rust,5);
      b.rod(t+3.43*side,32.51,dz,t,34.72,dz,.154,.151,rust,5);
   }
 }
 k.solid(x+2*side,z,1.21,1.1,45,32.81);
 g.box(x+2*side,45.34,z,.64,.81,.75,0xff352a);
 let t=x+21*side;
 for(let a of [-1,1])b.rod(t+a*1.67,31.56,z,t+a*1.67,21.5,z,.066,.063,0x45284c,5);
 b.rod(t,21.5,z,t,20.7,z,.71,.65,rust,6);
 crate(k,t,z,17.56,teal,9.47)
}
function warehouse(k,x,z,w,d,h,id=14,tone=0xaca4ac){
 const b=k.b,g=k.gl;
 k.box(x,0,z,w,h,d,tone);
 k.box(x,h,z,w+.78,.43,d+.76,dark);
 let count=Math.floor(w/5.8);
 for(let s of [-1,1]){
    let dz=z+s*(d*.5+.064),dx=x+s*(w*.5+.08);
    b.box(x,h-.247,dz,w+.44,.619,.262,rust);
    for(let i=0;i<count;i++){
       let t=x+(i+.5-count*.5)*(w/count);
       b.box(t,h*.37,dz,w/count-.52,h*.73,.251,dark);
       for(let l=0;l<8;l++)b.box(t,h*.086*(l+.58),dz+s*.147,w/count-.681,h*.074,.092,0x7b8397);
       b.box(t,h*.716,dz+.347*s,w/count-.33,.134,1.17,dark);
       g.box(t,h*.725,dz+.949*s,w/count-.61,.124,.083,0xfed48e)
    }
    let face=s<0?PI:0;
    glowSign(k,id,x,h*.87,dz+s*.191,Math.min(13.51,w*.79),h*.195,face);
    for(let n=0;n<6;n++){
       let t=z+(n-2.5)*(d/6);
       b.box(dx,h*.424,t,.141,h*.85,.18,dark);
       g.box(dx,h*.73,t+d/12,.126,1.46,d/6-.26,0xf9c675)
    }
 }
 for(let s of [-1,1]){
   let x0=x+s*w*.258;
   b.box(x0,h+.77,z,w*.22,.76,d*.81,0x616c84);
   b.box(x0,h+1.28,z,w*.237,.288,d*.823,0xc2c1bb);
   k.solid(x0,z,w*.232,d*.821,h+1.41,h+.4,{detail:true})
 }
}
function beacon(k,x,z){
 let b=k.b,g=k.gl;
 k.g.userData.key=true;
 for(let i=0;i<7;i++){
   let r=6.21-.447*i;
   cyl(b,x,i*5.11,z,5.12,r,i%2?brick:white,14,r-.446);
   k.solid(x,z,r*1.71,r*1.71,(i+1)*5.11,i*5.11);
   if(i%2===0)for(let s of [-1,1])b.box(x,i*5.11+2.71,z+s*(r-.21),1.32,2.65,.42,dark)
 }
 cyl(b,x,35.78,z,1.09,5.24,dark,16);
 cyl(g,x,36.91,z,4.37,3.32,0xffcb64,16);
 for(let i=0;i<8;i++){
   let a=i*PI/4;
   b.box(x+3.22*sin(a),39.02,z+3.22*cos(a),.29,4.46,.33,dark)
 }
 for(let y of [36.78,41.48])cyl(b,x,y,z,.37,3.76,0xbb2649,14);
 cyl(b,x,41.76,z,3.21,4.11,brick,14,.39);
 cyl(b,x,44.33,z,5.47,.17,dark,6);
 g.box(x,49.62,z,.491,.56,.49,0xff493a);
 k.solid(x,z,8.1,8.1,37.04,35.76);k.solid(x,z,6.32,6.33,43.29,36.72);k.solid(x,z,1.78,1.82,45,43)
}
function gas(k){
 let b=k.b,g=k.gl;
 k.box(0,0,-15,43.21,8.43,15.84,0x313351);
 k.box(0,8.43,-15,45.11,3.31,17.6,0x542d50,'glass');
 k.box(0,11.74,-15,46.12,1.32,18.55,0xa93250);
 for(let x of [-14,0,14]){
    b.box(x,3.61,-6.82,11.6,7.07,.61,0x1a1f3b);
    for(let d of [-1,1])g.box(x+d*5.94,3.72,-6.45,.274,7.32,.186,gold);
    b.box(x,7.44,-5.24,12.4,.4,4.27,0x913942);
    for(let i=0;i<5;i++)b.box(x,5.61+i*.342,-6.38,11.42,.246,.146,0xab9b97);
    g.box(x,7.39,-3.13,12.51,.173,.16,lavaColor)
 }
 glowSign(k,1,0,12.63,-5.26,18.55,6.31);
 k.ad.add(26,-16.73,11.42,-5.45,6.29,6.1);
 k.ad.add(24,16.73,11.42,-5.45,6.29,6.1);
 let floor=k.batch('stripe');
 for(let x of [-14,0,14]){
    k.box(x,0,11.33,1.13,6.12,1.15,0x5f426a);
    for(let sign of [-1,1]){
       b.box(x+sign,1.25,11.26,.87,2.33,1.37,brick);
       g.box(x+sign,1.57,11.96,.654,.53,.06,foamColor);
       panel(floor,x+sign*4.17,10.2,.16,24,white,.145)
    }
 }
 k.box(0,6.12,11.33,37.26,1.26,9.74,0x6e2c45);
 g.box(0,6.45,11.33,37.49,.22,9.93,0xff9c36);
 for(let i of [-1,1]){
   let x=i*7.11;
   g.box(x,6.063,11.32,7.71,.12,6.34,0xffcc68)
 }
 k.g.userData.key=true
}
const lavaColor=0xff5145,foamColor=0x51fff9;
function stands(k,back){
 let b=k.b,g=k.gl;
 for(let j=0;j<10;j++){
    let z=back*(j*2.38-12.88),h=1.28+j*1.37;
    k.box(0,0,z,47.91,h,2.55,dark);
    for(let i=0;i<28;i++){
       let x=(i-13.5)*1.68;
       b.box(x,h+.248,z,1.36,.52,1.64,hues[(Math.floor(i/7)*2+j%2)%hues.length])
    }
    g.box(0,h-.41,z-back*1.274,47.95,.116,.079,j%2?pink:foamColor)
 }
 for(let x of [-22,-9,9,22]){
    k.box(x,0,back*14.54,.85,21.73,.846,0x6781aa);
    b.rod(x,10,back*14.54,x,20.42,back*(-5.71),.217,.23,0x8ea8bd,5)
 }
 k.box(0,20.31,back*5,50.86,1.06,26.45,0xc04045);
 g.box(0,20.67,back*5,50.97,.15,26.69,gold);
 for(let x of [-15,0,15])glowSign(k,x===0?8:1,x,20.84,back*-8.69,12.11,3.19,back>0?PI:0)
}
function containers(k,x,z,n=4){
 for(let i=0;i<n;i++){
   let depth=(i-(n-1)*.5)*4.52,height=1+Math.floor(k.r()*3);
   for(let j=0;j<height;j++)crate(k,x,z+depth,j*3.2,hues[Math.floor(k.r()*hues.length)])
 }
}
export function ramp(k,x,z,a,width=10,length=15,rise=4,base=.11){
 let b=k.b,g=k.gl,ux=sin(a),uz=-cos(a);
 const p=(u,v,y=0)=>[x-uz*u+ux*v,y,z+ux*u+uz*v];
 let t=length*.5,w=width*.5;
 b.face(p(-w,-t,base+.002),p(w,-t,base+.002),p(w,t,rise),p(-w,t,rise),dark);
 b.face(p(-w,t,.09),p(w,t,.09),p(w,t,rise),p(-w,t,rise),brick);
 for(let f of [-1,1]){
   b.face(p(w*f,-t,base-.002),p(w*f,t,.108),p(w*f,t,rise),null,dark);
   g.rod(...p(w*f,-t,base+.022),...p(w*f,t,rise+.052),.135,.145,gold,4);
   let y=u=>base+.051+(u+t)/length*(rise-base-.002);
   for(let u of [-3.36,0,3.36])g.face(p(w*f*.75,u-1,y(u-1)),p(w*f*.75,u+.26,y(u+.26)),p(0,u+2.22,y(u+2.22)),p(0,u+.94,y(u+.94)),0x88fdea)
 }
 k.ramps.push({x:x+k.x,z:z+k.z,a,w:width,d:length,h:rise,ux,uz,base})
}
export function rampAt(ramps,x,z,r=0){
 for(let t of ramps){
    let dx=x-t.x,dz=z-t.z;
    if(abs(dx)+abs(dz)>26)continue;
    let u=-t.uz*dx+t.ux*dz,v=t.ux*dx+t.uz*dz;
    if(abs(u)<=t.w*.5+r&&abs(v)<=t.d*.5){
       let base=t.base??.11,slope=(t.h-base)/t.d;
       return {y:base+(v+t.d*.5)*slope,u,v,a:t.a,slope,ramp:t}
    }
 }
 return null
}
export function racingPark(k,i,j){
 let r=k.r,zone=roadNear(k.x,k.z,140),dist=zone?Math.abs(zone.lateral):143;
 if(i===6&&j===9){gas(k);return}
 if(i===6&&j===10||i===7&&j===10){stands(k,1);return}
 if(i===5&&j===8||i===7&&j===8){warehouse(k,0,-16,47,14,12,8);ramp(k,0,12,Math.PI,12,20,5.81);return}
 if(i===6&&j===8){
   ramp(k,0,0,PI/2,13,16,5.62);
   for(let t of [-1,1])containers(k,4,t*19,2);
   return
 }
 if(i===9&&j===7){crane(k,-9,-13,1);return}
 if(i===5&&j===9||i===8&&j===9){stands(k,-1);return}
 if(dist>38){
    warehouse(k,0,-12,43.78,17.54,10+r()*8,r()>.54?14:8);
    for(let x of [-16,0,16])containers(k,x,11.74,3);
 }else{
    for(let x of [-17.28,0,17.28])for(let z of [-17.32,0,17.32]){
       let p=roadNear(k.x+x,k.z+z,27);
       if(!p||abs(p.lateral)>22.75){if(r()<.68)containers(k,x,z,3);else crate(k,x,z,0,hues[Math.floor(r()*7)])}
    }
 }
}

function jet(k,x,z,color){
 const b=k.b,g=k.gl;
 ellipse(b,x,2.84,z,2.25,2.23,15.25,white,14,9);
 ellipse(b,x,3.61,z-10.36,1.926,1.38,4.13,0x344569,12,7);
 for(let f of [-1,1]){
   b.face([x,2.91,z-4.55],[x+f*16.88,3.46,z+4.68],[x+f*17.24,3.44,z+7.82],[x,2.89,z+3.66],color);
   b.face([x,3.15,z+9.88],[x+f*6.51,3.43,z+14.33],[x+f*5.76,3.41,z+15.88],[x,3.21,z+13.38],color);
   g.box(x+f*16.92,3.47,z+6.16,.43,.32,2.52,f>0?0x34ff9c:0xff433e);
   for(let j=0;j<10;j++){
      let dz=(j-4.5)*1.33,dx=2.26*Math.sqrt(1-dz*dz/234);
      b.box(x+dx*f,3.13,z+dz,.32,.72,.57,0x292d54)
   }
   b.rod(x+f*7.93,1.87,z-2.23,x+f*7.93,1.87,z+3.29,1.47,1.19,0xf39d49,10);
   ellipse(b,x+f*7.93,1.87,z-2.25,1.26,1.26,.21,dark,10,4)
 }
 b.face([x,3.27,z+6.99],[x,10.32,z+13.04],[x,10.34,z+15.87],[x,2.93,z+14.39],color);
 b.box(x,.92,z-6.44,.64,1.74,1.34,dark);
 k.solid(x,z,4.37,27.72,4.84);k.solid(x,z+2.77,28.2,4.92,3.28,2.79)
}
function controlTower(k){
 const b=k.b,g=k.gl;
 k.g.userData.key=true;
 k.box(0,0,0,30,7.81,26,0x455b7a,'glass');
 k.box(0,7.79,0,31.32,.74,27.41,white);
 cyl(b,0,8.53,0,27.85,6.11,0xafb4bc,12,4.52);
 k.solid(0,0,10.5,10.55,36.62,8.53);
 cyl(b,0,36.34,0,2.75,5.1,dark,12,9.82);
 cyl(k.glass,0,39.09,0,5.16,9.85,0x326298,12,11.44);
 cyl(b,0,44.2,0,1.12,11.73,0xe2d9cf,12);
 k.solid(0,0,18.67,18.67,45.32,38.54);
 cyl(g,0,44.62,0,.34,11.82,0x48f5ff,12);
 glowSign(k,7,0,6.11,13.77,14.86,5.36);
 for(let q=0;q<5;q++)cyl(b,0,45+q*2.21,0,2.27,.34,q%2?white:brick,6);
 g.box(0,56.31,0,.56,.65,.56,0xff3148);
 for(let s of [-1,1]){
    k.box(s*19,0,14.22,4.31,18.1,4.51,dark);
    g.box(s*19,17.63,14.22,4.92,.881,4.7,lights)
 }
}
function port(k,i,j,anim){
 if(i===0&&j===-4){
    beacon(k,-4.7,2.71);warehouse(k,16,4.48,15,30.77,8,5);return
 }
 if(i===0&&j===-1){
    warehouse(k,0,0,45,30,15.87,5,0x5488a2);
    for(let s of [-1,1]){
       k.box(0,15.91,s*7.31,27.81,4.57,7.99,0x395a78,'glass');
       k.gl.box(0,20.41,s*7.31,28.04,.21,8.28,0x71f7ff)
    }
    return
 }
 if(i===0){
    crane(k,0,-8,-1);
    for(let v of [-1,1])containers(k,16.3*v,15,3);
    ramp(k,0,15,PI,10.84,14.2,4.53)
 }else if(j===-3){
    ramp(k,0,3,0,12,20,6.11);
    for(let v of [-1,1])for(let side of [-1,1])containers(k,16.3*v,14*side,4)
 }else{
    warehouse(k,0,-12.23,46.78,21.72,11+4*k.r(),14);
    for(let v of [-1,0,1])containers(k,v*16.21,13,4)
 }
}
function runway(k,i,j,anim){
 if(i===-3&&j===-3){controlTower(k);return}
 if(i===-4){
    let b=k.b,g=k.gl,m=k.batch('stripe');
    panel(m,0,0,35,64,0x35394c,.112);
    for(let s of [-1,1]){
        panel(m,16*s,0,.26,64,0xffe4b5,.164);
        for(let t=-4;t<=4;t++){
           g.box(15.27*s,.17,t*7,.22,.126,.71,s<0?0x46fded:0xffaa4c);
           panel(m,0,t*7,.41,3.89,white,.157)
        }
        for(let n=0;n<4;n++)panel(m,s*(2.5+n*3.51),21.46,1.67,7.68,white,.172)
    }
    if(j===-1)ramp(k,0,5,0,12.41,22,5.9);
    if(j===-4)jet(k,0,-4,0x1c85a1);
    return
 }
 if(i===-5&&j%2===0){jet(k,2,0,j===-2?0xcc3d49:0x2c807a);return}
 if(i===-3&&j===-1){
    k.box(0,0,0,37.43,4.51,37.43,0x364159);
    k.box(0,4.47,0,38.61,.79,38.61,dark);
    halo(k.gl,0,5.38,0,12.46,.53,0xf9be51,36);
    for(let v of [-1,1])k.gl.box(v*3.26,5.44,0,1.55,.11,12.16,white);
    k.gl.box(0,5.46,0,6.72,.13,1.31,white);return
 }
 warehouse(k,0,0,45.66,37.88,k.r()*7.21+11.54,7,0xcabcb4);
 for(let s of [-1,1])crate(k,s*10,-22.41,0,teal)
}
export function terminals(k,i,j,anim,zone){
 if(zone==='port')port(k,i,j,anim);
 else if(zone==='air')runway(k,i,j,anim);
 else if(zone==='run')racingPark(k,i,j);
 else if(i===7&&j===4||i===2&&j===7||i===-5&&j===6){gas(k)}
 else return false;
 return true
}
export {warehouse,beacon,gas,crane}
