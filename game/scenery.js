import * as T from 'three';
import {bay,squareTower,observatory,pearlIron,summit} from './pearlworks';
import {stoneColor,stoneNormal} from './staticpack';
export {S,L} from './topo';
export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),lerp=(a,b,f)=>a+(b-a)*f;
export function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const {sin,cos}=Math;
const pi=Math.PI, tau=2*pi;
import {style} from './look';
export {atmosphere} from './sky';
// Baked vertex colors let an entire section of scenery share a single draw call.
const paletteCache=new Map();
function swatch(c){
 if(typeof c!=='number')return c;
 let col=paletteCache.get(c);if(!col){col=new T.Color(c);paletteCache.set(c,col)}return col;
}
export class Batch{
  constructor(){this.p=[];this.c=[];this.idx=[]}
  face(a,b,c,d,color){
    let i=this.p.length/3;this.p.push(...a,...b,...c);
    let cl=swatch(color);
    for(let j=0;j<(d?4:3);j++)this.c.push(cl.r,cl.g,cl.b);
    this.idx.push(i,i+1,i+2);if(d){this.p.push(...d);this.idx.push(i,i+2,i+3)}
  }
  box(x,y,z,w,h,d,c){
    w*=.5;h*=.5;d*=.5;
    let a=[x-w,y+h,z-d],b=[x+w,y+h,z-d],e=[x+w,y+h,z+d],f=[x-w,y+h,z+d];
    let g=[x-w,y-h,z-d],k=[x+w,y-h,z-d],l=[x+w,y-h,z+d],m=[x-w,y-h,z+d];
    this.face(a,f,e,b,c);this.face(f,m,l,e,c);this.face(b,k,g,a,c);
    this.face(e,l,k,b,c);this.face(a,g,m,f,c);this.face(g,k,l,m,c)
  }
  rod(x,y,z,u,v,w,r,r2,c,n=7){
    let dir=new T.Vector3(u-x,v-y,w-z).normalize(),s=new T.Vector3(0,0,1);
    if(Math.abs(dir.z)>.97)s.set(1,0,0);
    let a=dir.clone().cross(s).normalize(),b=dir.clone().cross(a);
    let p=[x,y,z],q=[u,v,w],arc=(i,center,k)=>center.map((v,j)=>v+k*(a.getComponent(j)*Math.cos(tau*i/n)+b.getComponent(j)*Math.sin(tau*i/n)));
    for(let i=0;i<n;i++){
      this.face(arc(i,p,r),arc(i+1,p,r),arc(i+1,q,r2),arc(i,q,r2),Array.isArray(c)?c[i%c.length]:c);
    }
  }
  mesh(material=lit,shadow=true){
    let g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',stoneColor(this.c));
    g.setIndex(this.idx);g.computeVertexNormals();stoneNormal(g);g.computeBoundingSphere();
    let m=new T.Mesh(g,material);m.castShadow=shadow;m.receiveShadow=true;return m;
  }
}
export const lit=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
export const flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
export function pudong(scene,solids){
 const sky=new Batch(),tower=new Batch(),structure=new Batch(),lights=new Batch();
 const steel=0x7c92b2,glass=0x456996,pale=0xb6d2d6,blush=0xe793ad;
 function foot(x,z,w,d,h,bottom=0){solids.push({x,z,w,d,h,bottom,roof:true,iconic:true,flatWall:x===-272||x===-201})}
 function bulb(x,y,z,r,color){
   const at=(k,j)=>[x+Math.cos(k*pi/18)*Math.sin(j*pi/20)*r,y+Math.cos(j*pi/20)*r,z+Math.sin(k*pi/18)*Math.sin(j*pi/20)*r];
   for(let k=0;k<36;k++)for(let j=0;j<20;j++){
      let c=j===9||j===11?0x834875:j===10?0xffeeae:j===6||j===15?0xf9bece:color;
      let a=at(k,j),b=at(k+1,j),d=at(k,j+1),e=at(k+1,j+1);
      tower.face(a,b,e,d,c);
      if(j>2&&j<18){
        tower.rod(...a,...d,.087,.087,0xfce2cf,3);
        tower.rod(...a,...b,.064,.064,0xf8d0df,3)
      }
   }
   observatory(tower,structure,lights,x,y,z,r);
 }
 // Pearl TV tower with three inclined piers and faceted pink observation spheres.
 {
   const x=-202,z=298;
   for(let i=0;i<3;i++){
     let u=Math.sin(i*pi*2/3),v=Math.cos(i*pi*2/3);
     tower.rod(x+18.6*u,0,z+17*v,x+3.4*u,38,z+3.4*v,2.72,2.12,0xdec5d4,10);
     tower.rod(x+3.4*u,0,z+3.4*v,x+3.4*u,109,z+3.4*v,2.13,1.82,0xc1c4d7,10);
     for(let j=0;j<6;j++)tower.rod(x+3.4*u,54+j*7,z+3.4*v,x+3.4*u,56+j*7,z+3.4*v,2.36,2.36,j%2?0x7f79a2:0xe5c4b7,10);
   }
   tower.rod(x,107,z,x,134,z,3.32,1.79,0xb58c9f,10);
   for(let i=0;i<8;i++)tower.rod(x,135+3.25*i,z,x,138.25+3.25*i,z,1.48-.15*i,1.31-.15*i,i%2?0xc84364:0xf5e2e6,10);
   pearlIron(tower,structure,lights);
   bulb(x,39,z,14.25,0xe45181);bulb(x,105,z,11.18,0xe35578);bulb(x,134,z,4.78,0xdc4265);
   foot(x,z,9.6,9.6,108);foot(x,z,6,6,137,105);foot(x,z,2,2,160,136);
   // A succession of ledges lets the player land on the observation decks.
   for(let [y,r] of [[39,14.25],[105,11.18],[134,4.78]]){
     for(let q=0;q<5;q++){
       let w=r*(1.72-q*.245);
       foot(x,z,w,w,y+r*(.44+q*.14),y-r*(.44+q*.14))
     }
   }
   for(let k=0;k<3;k++)for(let i=0;i<6;i++){
     let a=k*2*pi/3,d=18.7-i*2.7;
     foot(x+sin(a)*d,z+cos(a)*d,4.3,4.3,(i+1)*6,i*6)
   }
 }
 // Curved, twisting glazed Shanghai Tower.
 {
   let x=-209,z=204,N=18;
   function ring(i,j){
     let h=j/52,angle=i*2*pi/N+h*1.46,r=22*(1-.39*h)*(1+.12*Math.cos(3*i*2*pi/N));
     // Fan the last two courses outward around the level 193 m landing.
     // The glass parapet has a helix edge but no sloping lid over a player.
     if(j>50){
        let w=Math.min(13.691/Math.max(.001,Math.abs(cos(angle))),13.034/Math.max(.001,Math.abs(sin(angle))));
        r=Math.max(r,w+.231*(j-51))
     }
     return [x+r*cos(angle),193*h+4*h*h*cos(angle),z+r*sin(angle)];
   }
   for(let i=0;i<N;i++){
     for(let j=0;j<52;j++){
       let a=ring(i,j),d=ring(i,j+1),b=ring(i+1,j),e=ring(i+1,j+1);
       let c=j%6===0?steel:i%7==1?0x80acc6:i%7==2?0xb7ccdf:0x5689ab;
       bay(sky,a,b,e,d,c,i*3,j,3,1);
       structure.rod(...d,...e,.144,.144,0xc5d4e3,4);
       if(i%2===0)structure.rod(...a,...d,.122,.122,0xc3d8eb,3);
     }
     const low=p=>[x+(p[0]-x)*.915,192.844,z+(p[2]-z)*.915];
     let a=ring(i,52),d=ring(i+1,52);
     structure.face(a,d,low(d),low(a),0x7790b1);
     lights.rod(...low(a),...low(d),.083,.083,0xAFEAF3,4)
   }
   summit(structure,lights,x,z,ring,N);
   // The sloping crown sits around a level belvedere. Its projecting corners
   // meet the last rectangular tier used by the grappling and walking code.
   const deck=new Batch(),glints=new Batch(),floor=193;
   const w=26.36,d=25.08;
   deck.box(x,floor-.251,z,w,.5,d,0x496285);
   deck.box(x,floor-.676,z,w-.273,.37,d-.273,0x2c466b);
   glints.box(x,floor-.321,z,w+.024,.063,d+.024,0x82edfc);
   for(let k=-1;k<=1;k+=2){
      for(let i=-5;i<=5;i++){
         const u=i*2.26;
         deck.rod(x+u*.69,floor-4.8,z+k*7.32,x+u,192.407,z+k*(d*.5-.358),.097,.264,0x7790b0,6);
         deck.rod(x+k*7.91,floor-4.68,z+u*.69,x+k*(w*.5-.336),192.407,z+u,.097,.234,0x7992ab,6);
         glints.box(x+u,floor+.007,z+k*(d*.5-.471),.812,.01,.162,0xffd271);
         glints.box(x+k*(w*.5-.471),floor+.007,z+u,.162,.01,.812,0xffd271);
         if(k>0){
            deck.box(x+u-1.13,floor+.003,z,.034,.006,d,0x263b61);
            deck.box(x,floor+.004,z+u-1.13,w,.006,.034,0x263b61)
         }
      }
      for(let tint of [0,1]){
         const m=tint?.521:.216,clr=tint?0xa2c0d6:0x283860;
         deck.box(x+k*(w*.5-m),floor+.008,z,.046,.012,d-2*m,clr);
         deck.box(x,floor+.008,z+k*(d*.5-m),w-2*m,.012,.046,clr)
      }
   }
   for(let sign of [-1,1]){
      for(let edge of [true,false]){
         const u=edge?w:d,t=edge?d:w,span=u*.5;
         const point=(a,y,b)=>edge?[x+a,y,z+b*sign]:[x+sign*b,y,z+a];
         let p=(a,y,v)=>point(a*span,y,v*t*.5);
         for(let n=0;n<12;n++){
            let l=n/6-1,r=(n+1)/6-1,mid=(l+r)*.5;
            let A=p(l,192.304,.993),B=p(r,192.304,.993),C=p(.72*r,188.326,.734),D=p(.72*l,188.326,.734);
            structure.face(A,B,C,D,n%4?0x557497:0x384b68);
            const V=p(mid*.72,188.308,.73);
            structure.rod(...V,...p(l,192.325,1.006),.131,.173,0xb4d3df,5);
            structure.rod(...V,...p(r,192.325,1.006),.131,.173,0xb4d3df,5);
            if(n%2===0)lights.rod(...p(l,192.146,1.005),...p(r,192.146,1.005),.062,.062,0xffd16a,4)
         }
      }
   }
   for(let i=0;i<48;i++){
      const mark=(j,r,h=.013)=>[x+r*sin(j*tau/48),floor+h,z+r*cos(j*tau/48)];
      const r=10.231;
      deck.face(mark(i,r),mark(i+1,r),mark(i+1,r-.342),mark(i,r-.342),i%4?0xb9d1e1:0x1b3b68);
      const tick=i%12===0?1.48:i%3===0?.731:.323;
      glints.face(mark(i-.054,r-.4),mark(i+.054,r-.4),mark(i+.031,r-.4-tick),mark(i-.031,r-.4-tick),i%12?0x87eef2:0xffce6c)
   }
   scene.add(deck.mesh(lit,false),glints.mesh(flat,false));
   for(let k=0;k<9;k++)foot(x,z,39-1.58*k,39-1.74*k,193*(k+1)/9,193*k/9)
 }
 // Trapezoid opening of the financial center.
 {
   const x=-272,z=195;
   squareTower(sky,structure,x,0,z,28,130,21,glass,34);
   for(let i=0;i<34;i++){
      let y=130*(i+1)/34;
      structure.box(x,y,z,28.3,.283,21.33,0x7aadc7);
      if(i%7===0)lights.box(x,y-.167,z,28.399,.082,21.421,0x5db7ff)
   }
   for(let sign of [-1,1]){
     squareTower(sky,structure,x,130,z+sign*9.35,28,22,2.3,0x658db3,6,34);
     lights.rod(x+14.63,130,z+3.958*sign,x+14.63,150,z+9.426*sign,.233,.233,0x4adfff,6);
     lights.rod(x+14.61,.23,z+10.8*sign,x+14.61,130,z-10.8*sign,.162,.162,0x71ebff,6);
     lights.box(x,150.451,z+sign*10.672,27.889,.23,.145,0x7befff)
     structure.rod(x+14.5,0,z+10.7*sign,x+14.5,130,z-10.7*sign,.56,.56,0xd3e6ea,5);
     structure.rod(x+14.5,130,z+4.2*sign,x+14.5,150,z+9.5*sign,1,1,0xc1d6e1,5);
   }
   squareTower(sky,structure,x,150.22,z,28.42,5.56,21.23,0xb9cdd4,1,40);
   structure.box(x,155.395,z,28.711,.563,21.48,0xcddeec);
   lights.box(x,155.034,z,28.76,.176,21.569,0x5ee7ff);
   foot(x,z,28,21,130);foot(x,z,28,21,155.78,150.12);
   for(let sign of [-1,1])foot(x,z+sign*9.35,28,2.3,152,130)
 }
 // Tiered silver pagoda skyscraper.
 {
   const x=-201,z=123;let y=0;
   for(let k=0;k<11;k++){
     let size=29-k*2.05,h=19-k*1.25;
     squareTower(sky,structure,x,y,z,size,h,size,0x567094,Math.max(1,Math.round(h/3.225)),7*k);
     for(let i=-4;i<=4;i++){
       structure.box(x+size*i/9,y+h/2,z,.57,h,size+.48,0xbdccd2);
       structure.box(x,y+h/2,z+size*i/9,size+.48,h,.57,0xbdccd2)
     }
     foot(x,z,size+1,size+1,y+h+.61,y);y+=h;structure.box(x,y,z,size+2,1.22,size+2,0xead5c5);
     structure.box(x,y-.651,z,size+1.337,.266,size+1.337,0x394462);
     lights.box(x,y-.26,z,size+2.051,.139,size+2.051,0xffbf72);
     for(let p of [-1,1])for(let q of [-1,1]){
        let i=x+p*(size*.5+.032),j=z+q*(size*.5+.032);
        structure.box(i,y-h/2,j,.391,h,.391,0xaf8361);
        lights.box(i+.095*p,y-h/2,j+.095*q,.234,h-.42,.234,0xffd890)
     }
   }
   structure.rod(x,y,z,x,y+20,z,2.4,.14,0xedcccd);
   foot(x,z,3.5,3.5,y+19,y)
 }
 const cool=style(lit.clone(),'pearl');
 const a=sky.mesh(style(lit.clone(),'finGlass')),b=tower.mesh(cool);
 a.geometry.setAttribute('uv',new T.Float32BufferAttribute(sky.bays,2));
 const frame=structure.mesh(style(lit.clone(),'skylineMetal')),lamp=lights.mesh(style(flat.clone(),'lamp'),false);
 scene.add(a,b,frame,lamp);return [a,b,frame,lamp]
}
export function roadTexture(){
  const cv=document.createElement('canvas');cv.width=cv.height=1024;
  const ctx=cv.getContext('2d'),r=random(812),a=ctx.createImageData(1024,1024);
  for(let i=0;i<a.data.length;i+=4){
    let d=r()*18-9;a.data[i]=70+d;a.data[i+1]=72+d;a.data[i+2]=87+d;a.data[i+3]=255;
  }
  ctx.putImageData(a,0,0);
  for(let n=0;n<126;n++){
    let x=r()*1024,y=r()*1024;
    ctx.beginPath();ctx.moveTo(x,y);for(let i=0;i<6;i++)ctx.lineTo(x+=(r()-.5)*21,y+=r()*9);
    ctx.lineWidth=r()*1.5;ctx.strokeStyle='rgba(26,23,42,.18)';ctx.stroke();
  }
  const tex=new T.CanvasTexture(cv);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  tex.repeat.set(25,25);return tex;
}
