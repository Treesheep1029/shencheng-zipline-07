import * as T from 'three';
import {Kit,mat,TAU,ellipse,cyl,halo,glowSign,strand,pod,sin,cos} from './atelier';
const {PI,abs}=Math;
const coral=0xc33d32,madder=0x8a2030,wood=0x512239,post=0x763639,plaster=0xffedc8,
 jade=0x1f3945,tile=0x253347,ivory=0xffeece,bronze=0xdf9754,light=0xffb042,shade=0x292644;
const glazes=[0x1b4444,0x233950,0x293047,0x265158,0x324051];
// Four concave eaves per roof, with swept-up corners, painted brackets,
// ridge tiles, and hanging brass ornaments.
export function roof(k,x,y,z,w,d,rise=3.12,ornate=false,hue=0,flat=false){
 const b=k.silk,g=k.gl;
 const r=glazes[hue%glazes.length],h0=w*.5,u0=d*.5;
 const P=(side,f,t)=>{
   const isZ=side%2===0,sg=side<2?1:-1;
   let width=h0*(1-t)+t*(flat?.18:Math.max(.12,h0-u0*.88)), depth=u0*(1-t)+.14*t;
   let e=abs(f)**5,curve=e*(1-t)**2*(ornate?1.41:.93);
   const a=isZ?width*f:width*sg,v=isZ?depth*sg:depth*f;
   return [x+a,y+rise*(.23*t+.77*t*t)+curve,z+v];
 };
 const n=ornate?10:6,m=ornate?4:3;
 for(let s=0;s<4;s++){
   for(let i=0;i<n;i++){
     let f=i*2/n-1,h=(i+1)*2/n-1;
     for(let j=0;j<m;j++){
       let a=P(s,f,j/m),u=P(s,h,j/m),v=P(s,h,(j+1)/m),c=P(s,f,(j+1)/m);
       b.face(a,u,v,c,(i%2&&j===1)?jade:r);
       if(ornate&&(j<3||i===0))b.rod(...a,...c,i?.062:.176,i?.044:.159,i?0x57707a:bronze,4)
     }
     let a=P(s,f,0),u=P(s,h,0);
     let q=[a[0],a[1]-.31,a[2]],e=[u[0],u[1]-.31,u[2]];
     b.face(a,u,e,q,madder);b.face(q,e,[x,y-.51,z],null,wood);
     const line=ornate?g:b;line.rod(...a,...u,.126,.126,ornate?0xffac52:0x526978,4)
   }
 }
 b.rod(x-h0+u0*.81,y+rise,z,x+h0-u0*.81,y+rise,z,.245,.245,charcone(r),6);
 for(let a of [-1,1])for(let t of [-1,1]){
   let ox=x+a*h0,oz=z+t*u0,oy=y+(ornate?1.36:.85);
   b.rod(ox,oy,oz,ox+a*.43,oy+.74,oz+t*.51,.13,.007,bronze,6);
   if(ornate){
      b.rod(ox,oy,oz,ox,oy-1.15,oz,.04,.03,post,4);
      cyl(g,ox,oy-1.64,oz,.53,.236,light,6,.198);
      g.rod(ox,oy-1.66,oz,ox,oy-2,oz,.033,.027,coral,4)
   }
 }
}
const charcone=r=>r===jade?bronze:0x523a48;
function house(k,x,z,w,d,floors,sign=1,hue=1,id=9,rich=false){
 let b=k.silk,g=k.gl,ht=floors*3.84,n=Math.max(3,Math.floor(w/2.13)),m=Math.max(3,Math.floor(d/2.73));
 k.solid(x,z,w,d,ht+.42);
 k.solid(x,z,w*.73,d*.68,ht+1.96,ht+.42,{detail:true});
 b.box(x,ht*.5,z,w,ht,d,hue%2===1?plaster:post);
 b.box(x,.465,z,w+.42,.86,d+.45,0xa8a2a0);
 for(let f=0;f<floors;f++){
   let y=3.84*f;
   for(let a of [-1,1]){
      let dx=x+a*(w*.5+.031),dz=z+a*(d*.5+.09);
      for(let l=0;l<m;l++){
        const t=z+(l+.5-m/2)*d/m;
        b.box(dx,y+2,t,.17,2.25,d/m-.36,wood);
        g.box(dx+a*.126,y+2.21,t,.057,1.59,d/m-.72,f%2?0xffaf52:0xe88b41);
        b.box(dx+a*.14,y+2.21,t,.093,1.72,.136,madder)
      }
      for(let l=0;l<n;l++){
        let u=x+(l+.5-n/2)*w/n;
        b.box(u,y+1.91,dz,w/n-.18,2.47,.217,wood);
        if(f===0&&a===sign&&Math.abs(u-x)<1.44){
           b.box(u,1.67,dz+.19*a,w/n-.31,3.32,.212,0x3c2533);
           b.box(u,1.67,dz+.31*a,.11,3.32,.084,0xcf8855);continue
        }
        g.box(u,y+2.14,dz+.122*a,w/n-.53,1.86,.089,rich?0xffb14d:0xea994e);
        b.box(u,y+2.14,dz+.204*a,.093,1.94,.114,madder);
        if(a===sign||rich)b.box(u,y+2.44,dz+.201*a,w/n-.35,.13,.117,post)
      }
      b.box(x,y+3.46,dz,w+.38,.43,.58,coral);
      b.box(x,y+3.185,dz,w+.39,.112,.57,bronze);
      b.box(dx,y+3.44,z,.48,.38,d+.41,coral);
      if(f>0&&a===sign){
         let q=dz+a*1.06;
         b.box(x,y+.06,dz+a*.51,w+.17,.26,1.41,post);
         b.box(x,y+.95,q,w+.33,.145,.145,madder);
         for(let j=0;j<=n;j++)b.box(x+(j/n-.5)*w,y+.452,q,.149,.98,.158,coral)
      }
   }
   if(f>0){
     b.box(x,y,z,w+1.61,.41,d+2.09,tile);
     g.box(x,y-.265,z,w+1.2,.113,d+1.51,0xf89d3f)
   }
 }
 for(let a of [-1,1])for(let t of [-1,1]){
    b.box(x+a*(w*.5-.21),ht*.5,z+t*(d*.5+.39),.42,ht,.43,coral);
    b.box(x+a*(w*.5-.21),.47,z+t*(d*.5+.39),.58,.91,.55,0x9a8885)
 }
 const angle=sign<0?PI:0;
 glowSign(k,id,x,3.15,z+sign*(d*.5+.53),Math.min(5.29,w*.48),1.71,angle,0x532638);
 for(let a of [-1,1])pod(k,x+a*(w*.5-1.39),2.79,z+sign*(d*.5+.81),1.01);
 roof(k,x,ht,z,w+2.62,d+2.68,2.29+floors*.22,rich,hue)
}
function drumTower(k){
 const b=k.silk,g=k.gl;
 k.g.userData.key=true;
 for(let j=0;j<4;j++){
   let w=30-j*1.49;
   k.box(0,j*.46,0,w,.46,w,0xc2b7ae,'silk');
   b.box(0,j*.46+.34,0,w+.2,.121,w+.2,0xfbe1c4)
 }
 let h=1.84;
 for(let floor=0;floor<7;floor++){
    let s=17.92-.974*floor,height=floor?5.26:6.75;
    k.box(0,h,0,s,height,s,wood,'silk');
    for(let t of [-1,1]){
       let off=t*(s*.5+.06);
       for(let i=0;i<7;i++){
          let a=(i-3)*s/7;
          let c=floor%3===2?0xffdb85:0xff8531;
          g.box(a,h+height*.58,off,s/7-.45,height*.48,.25,c);
          g.box(off,h+height*.58,a,.25,height*.48,s/7-.45,c);
          b.box(a,h+height*.58,off+t*.123,.143,height*.56,.163,0xae3031);
          b.box(off+t*.123,h+height*.58,a,.163,height*.56,.143,0xae3031)
       }
       b.box(0,h+height*.61,off+t*.112,s+.34,.168,.24,post);
       b.box(off+t*.112,h+height*.61,0,.24,.168,s+.34,post);
       for(let i=-2;i<=2;i++){
          let a=i*(s-.15)/4,y=h+height*.5;
          b.box(a,y,off+t*.235,.39,height,.51,coral);
          b.box(off+t*.235,y,a,.51,height,.39,coral)
       }
       if(floor%2===0)for(let u of [-1,1]){
          pod(k,u*(s*.5-1.56),h+height-.76,t*(s*.5+.74),.82);
          pod(k,t*(s*.5+.74),h+height-.76,u*(s*.5-1.56),.82)
       }
    }
    b.box(0,h+height-.07,0,s+2,.64,s+2,coral);
    b.box(0,h+height+.22,0,s+3.2,.375,s+3.2,bronze);
    roof(k,0,h+height+.4,0,s+5.92,s+5.92,floor===6?5.18:2.38,true,floor,true);
    // The overhanging balconies are usable footholds.
    k.solid(0,0,s+5.7,s+5.7,h+height+.63,h+height-.3);
    h+=height+.83
 }
 cyl(b,0,h,0,10,.436,bronze,8,.147);
 for(let i=0;i<6;i++)cyl(g,0,h+4.27+i,0,.28,1.29-.15*i,0xffc950,12);
 ellipse(g,0,h+10.11,0,.41,.53,.41,0xfeba47);
 k.solid(0,0,6.7,6.7,h+4.72,h-.21);k.solid(0,0,1.65,1.65,h+10.52,h+4.21);
 glowSign(k,6,0,6.62,9.89,4.84,2.23);
 for(let t of [-1,1]){
    strand(k,t*23,8,-22,t*23,8,22,9,2.74,1.47);
    for(let a of [-1,1]){
       let x=t*23,z=a*22;
       cyl(b,x,0,z,8.2,.31,wood,7);
       cyl(g,x,8.13,z,.48,.36,light,7);
       fossil(k,x-3*t,z-3*a,2.56)
    }
 }
}
function stoneGate(k,x,z,len=16,ht=7){
 const b=k.silk,g=k.gl;
 for(let i of [-1,1]){
    let dx=x+i*(len*.5-.67);
    k.box(dx,.1,z,.91,ht,1,coral,'silk');
    b.box(dx,.88,z,1.41,1.74,1.41,0xbcac9f);
    b.box(dx,1.86,z,1.2,.22,1.18,bronze);
    b.box(dx,ht-.93,z,2.28,.43,1.47,madder);
    b.box(dx,ht-.61,z,3.03,.31,2.15,bronze);
    pod(k,dx-1.57*i,ht-1.82,z,1.42,0xf23923)
 }
 b.box(x,ht-.62,z,len+.81,.527,.76,madder);b.box(x,ht-.94,z,len+.5,.146,.67,bronze);
 b.box(x,ht+.359,z,len-.03,1.29,1.04,wood);
 g.box(x,ht+.63,z,len,.273,1.1,light);
 roof(k,x,ht+.97,z,len+2,4.55,1.96,true,4);
 k.solid(x,z,len,3.74,ht+1.51,ht-1.13);
 for(let s of [-1,1])glowSign(k,6,x,ht-.15,z+.82*s,5.97,2.33,s<0?PI:0)
}
function blossom(k,x,z,s=1){
 k.plant?.(x,z,s,0,.1,1.396);
 k.solid(x,z,.72*s,.72*s,5.44*s,0,{pole:true});
 // Keep parcel RNG stable for the surrounding architecture.
 for(let i=0;i<24;i++)k.r()
}
function fossil(k,x,z,h){
 for(let i=0;i<4;i++){
   let r=k.r,a=i*2.4,rx=x+cos(a)*h*.276,rz=z+sin(a)*h*.31,
     a1=h*(.17+r()*.17),a2=h*(.18+r()*.19);
   k.silk.rod(rx,.3,rz,rx+sin(a)*.7,h*(.49+r()*.62),rz+cos(a)*.5,a1,a2,[0x777d7b,0x94978a,0x775e66,0x5b5a69],5)
 }
}
function lilyPond(k){
 const b=k.silk,r=k.r;
 k.g.userData.key=true;
 b.box(0,.21,0,50,.48,45,0xd3c1a9);
 k.batch('pond').box(0,.49,0,49.14,.085,44.18,0x1e8286);
 k.solid(0,0,49.6,44.68,.516,0,{detail:true});
 for(let i=0;i<44;i++){
   let x=(r()-.5)*45,z=(r()-.5)*40;
   let radius=.58+r()*.86;
   if(i%5===1&&((x<-14&&z<12)||(x>9&&z>1))){fossil(k,x,z,1.26+r()*3.31);continue}
   cyl(k.leaf,x,.544,z,.02,radius,i%2?0x4da377:0x7ca449,8);
   if(i%2===0){
      for(let n=0;n<5;n++){
        let n0=n*TAU/5,u=x+cos(n0)*.586,v=z+sin(n0)*.586;
        b.face([x,.6,z],[u,.781,v],[x+cos(n0+.55)*.407,.962,z+sin(n0+.55)*.407],null,0xff9cad)
      }
      cyl(k.gl,x,.582,z,.289,.146,0xffb848,5)
   }
 }
 for(let a of [-1,1])for(let n=0;n<4;n++){
    const y=(n+1)*.291;
    k.box(a*(26.31-n*.89),0,a===1?-19:17,1.21,y,3.33,0xaa6d52,'silk')
 }
 let x=-23,z=17;
 for(let [ux,uz] of [[-10,17],[-10,7],[5,7],[5,-2],[-4,-2],[-4,-12],[11,-12],[11,-19],[23,-19]]){
   let dx=abs(ux-x),dz=abs(uz-z),u=(x+ux)*.5,v=(z+uz)*.5;
   b.box(u,1.18,v,dx+2.51,.37,dz+2.51,0xae6853);
   k.solid(u,v,dx+2.45,dz+2.45,1.37,.676,{detail:true});
   for(let e of [-1,1]){
     b.box(u+(dx?0:e*1.19),2.16,v+(dx?e*1.19:0),dx||.16,.126,dz||.16,madder);
     b.box(x+e*1.19,1.55,z+e*1.19,.24,1.84,.24,0x743040);
     k.gl.box(x+e*1.19,2.46,z+e*1.19,.29,.24,.29,0xffcf68)
   }
   x=ux;z=uz
 }
 for(let a of [-1,1]){
   blossom(k,19*a,15*a,1.52);
   let x=15*a,z=-6*a;
   b.box(x,1.37,z,8.16,.83,8.16,0xa3654f);
   for(let i of [-1,1])for(let j of [-1,1])b.box(x+i*3.26,4.33,z+j*3.26,.31,6.76,.31,coral);
   roof(k,x,7.31,z,10.17,10.17,3.62,true,3,true);
   k.solid(x,z,10.12,10.12,8.19,6.93);
   for(let j of [-1,1])pod(k,x+3.22*j,6.35,z+3.21,1.31)
 }
}
function kiosk(k,x,z,dir,type){
 let b=k.silk,color=[0xf04137,0x138982,0x38234b,0xe97929][type%4];
 const wide=7;
 k.box(x,0,z,wide,1.28,3.2,color,'silk');
 b.box(x,1.35,z,wide+.24,.17,3.48,plaster);
 for(let s of [-1,1])for(let t of [-1,1])b.box(x+s*3.2,2.19,z+t*1.31,.11,3.21,.112,post);
 b.box(x,3.69,z,wide+.52,.32,3.73,color);
 for(let j=0;j<6;j++){
   let u=x+(j-2.5)*1.2;
   b.box(u,3.38,z+dir*1.81,1.11,.61,.18,j%2?color:madder);
   b.box(u,3.17,z+dir*1.81,1.12,.08,.21,plaster);
   let size=.23+k.r()*.18;
   cyl(b,u,1.416,z,.21,.39,0xe5c194,6,.365);
   ellipse(k.gl,u,1.68,z,size,size*.83,size,[0xed594c,0xf6ba4f,0x8acb7b,0xffb263][(j+type)%4],5,3)
 }
 pod(k,x-2.64,2.88,z+dir*1.97,.91);
 pod(k,x+2.64,2.88,z+dir*1.97,.91);
 glowSign(k,[9,10,11,6,17,18][type%6],x,3.89,z+dir*1.987,3.43,1.37,dir<0?PI:0);
 k.solid(x,z,7.52,3.71,4.47,3.14)
}
function market(k,i,j){
 let r=k.r;
 for(let a of [-1,1]){
   house(k,0,a*18.7,39.5,11.74,2+Math.floor(r()*2),a,Math.floor(4*r()),a<0?9:10,true);
   let p=0;
   for(let x of [-20.5,-10,0,10,20.5]){if(x||a>0)kiosk(k,x,6.74*a,-a,(++p+Math.abs(i+j))%6)}
   for(let d of [-1,1]){
      let x=d*23.25;
      k.silk.rod(x,.24,a*11,x,7.1,a*11,.141,.132,post,5);
      k.gl.box(x,7.36,a*11,.28,.52,.28,light)
   }
   strand(k,-23.25,7.08,11*a,23.25,7.08,11*a,14,1.51,1.14,[0xff343d,0xff9936,0xf7442c]);
 }
 for(let u of [-16,0,16]){
   strand(k,u,8.27,-12.7,u,8.27,12.7,7,2.12,1.21,[0xff3841,0xed4c2e,0xff9035])
 }
}
function bamboo(k,x,z,w,d,n=17){
 let r=k.r,b=k.leaf;
 for(let i=0;i<n;i++){
   let a=x+w*(r()-.5),q=z+d*(r()-.5),h=4.65+6.4*r(),u=a+(r()-.5)*.9,v=q+(r()-.5)*.87;
   b.rod(a,.13,q,u,h,v,.102,.084,i%2?0x69945f:0x456e42,4);
   for(let l=0;l<6;l++){
     let t=l*1.98,y=h-l*.8,f=1.32+.65*r();
     b.face([u,y,v],[u+cos(t)*f,y+.32,v+sin(t)*f],[u+cos(t+.44)*f*.47,y+.47,v+sin(t+.44)*f*.56],null,
        [0x4c9d68,0x389764,0x709d51][l%3])
   }
 }
}
function courtyard(k,i,j){
 let q=(i*17+j*3+100)%4;
 if(q===0||q===3){
   house(k,0,-13.9,38.7,17.93,q===0?3:2,1,q,9,true);
   stoneGate(k,0,19.42,18.94,6.16);
   for(let a of [-1,1]){
     blossom(k,16.95*a,14,1.47);
     strand(k,8.62*a,6.13,19.45,13.54*a,6.03,-4,7,1.75,1.05);
     for(let v of [7,16.87]){
       k.silk.box(a*v,.41,3,4.88,.77,1.51,0xa6826a)
     }
   }
 }else{
   for(let a of [-1,1])for(let b of [-1,1]){
     let x=14*a,z=15*b;
     if(a===1&&b===-1){
       bamboo(k,x,z,12,13);fossil(k,x-2.77,z+3.32,4.73);continue
     }
     house(k,x,z,18.57,16.88,2+((i-a+b+j+14)%2),b,q+b+1,a>0?10:9,false)
   }
   for(let a of [-1,1])strand(k,-10,8,a*13,10,8,a*13,6,2.23,.92)
 }
}
export function garden(k,i,j,anim){
 if(i===3&&j===-2)drumTower(k);
 else if(i===4&&j===-2)lilyPond(k);
 else if((i===2||i===5)&&j===-2||i===4&&j===-3)market(k,i,j);
 else if(i===3&&j===-1){
   stoneGate(k,0,18.35,22.1,8.91);
   for(let a of [-1,1]){
     house(k,a*13.3,-8.52,18.97,22.92,2,1,3,a===-1?9:11,true);
     blossom(k,a*20,15.7,1.72);
     strand(k,a*10.5,8.71,18.27,a*12.17,7.74,2.49,6,2.61,1.4)
   }
 }else if(i===5&&j===-4){
    bamboo(k,0,-19,42,9,68);bamboo(k,20,3,9,29,37);
    blossom(k,-16,17,2.32);
    house(k,2,3,19.8,13.6,1,1,3,9,true);
    fossil(k,-10,-12,9);
 }else courtyard(k,i,j);
 if(j===-2){
   // A procession of high lanterns across the north road. Keep car clearance.
   for(let u of [-23,-9,11,24]){
     for(let v of [-1,1]){
       k.silk.rod(u,0,-41+v*11.32,u,10.8,-41+v*11.32,.144,.086,wood,5);
       k.gl.box(u,10.81,-41+v*11.32,.32,.41,.32,0xffcc66)
     }
     strand(k,u,10.72,-41-11.32,u,10.72,-41+11.32,7,2.7,1.21,[0xff3926,0xff5831,0xff982e])
   }
 }
 if(i===3&&j===-2){
   const rest=[];
   for(let n=0;n<14;n++){
     let c=new Kit(0,0,n*77,[]);
     // Floating sky lanterns, softly wavering above the old quarter.
     cyl(c.gl,0,-.77,0,1.62,.51,n%3?0xff9a3c:0xff5138,6,.769);
     cyl(c.silk,0,-.88,0,.113,.51,wood,6);c.gl.box(0,-.97,0,.28,.31,.28,light);
     let o=c.finish(k.g);rest.push([o,n*2.4,k.r()*46+22,12+k.r()*43])
   }
   anim(t=>{
      for(let [o,a,r,h] of rest){
         o.position.set(r*sin(a+t*.027),h+2.4*sin(t*.72+a),r*cos(a+t*.027));
         o.rotation.z=.11*sin(t*.75+a)
      }
   })
 }
}
