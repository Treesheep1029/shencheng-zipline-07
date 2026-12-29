import * as T from 'three';
import {Kit,mat,TAU,ellipse,cyl,halo,glowSign,strand,pod,sin,cos} from './atelier';
import {blockStyle,skinTowers,towerTop} from './skylinecaps';
import {amusement,moonLab} from './rides';
import {artDistricts} from './airwaves';
import {terminals} from './dock';
import {garden} from './heritage';
import {region} from './topo';
const wall=[0xc2c1c5,0xc4a091,0x99aeb9,0x9b90ad,0xac9b9e,0xc5bda9],glass=[0x43668c,0x53597c,0x66859c,0x693e76,0x728ca6,0x4289a3,0x8b94b7],
 neon=[0x2df5f4,0xff577f,0xffb85a,0x75bbff,0xfd58e2,0xfcdb7f,0x5b8fff],sidewalk=0xd9caad,charcoal=0x272840,pink=0xfe5570;
const pick=(a,r)=>a[Math.floor(r()*a.length)];
function floors(k,base,h,w,d){
   const batch=k.batch('prism'),walls=batch.panes??=[];
   const step=base<.5?h:h/Math.max(1,Math.round(h/3.561));
   for(let i=walls.length/4;i<batch.p.length/3;i++)walls.push(base,step,w,d);
   return step
}
function atrium(k,x,z,w,d,sign,c,roof=5.98,label=0){
 const b=k.b,g=k.gl;
 k.box(x,0,z,w,roof,d,0x29354e,'prism');floors(k,0,roof,w,d);
 b.box(x,roof-.22,z,w+.5,.65,d+.51,c);
 const dz=z+sign*(d*.5+.115),P=sign<0?Math.PI:0;
 for(let t=0;t<6;t++){
   let dx=x+(t-2.5)*(w-.65)/5;
   b.box(dx,2.96,z,.27,5.95,d+.308,0x9c98a6);
   g.box(dx,.53,dz,.3,.92,.11,0x85edff)
 }
 g.box(x,roof-.676,z,w+.41,.18,d+.42,c);
 b.box(x,3.81,dz,w*.59,.36,2.11,0x353245);
 g.box(x,3.94,dz+sign,w*.59,.097,.152,c);
 glowSign(k,label,x,4.738,dz+sign*.132,6.53,1.43,P);
 b.box(x,1.54,dz,w*.36,3.05,.43,0x373545);
 g.box(x,1.48,dz+sign*.24,.103,2.95,.071,0xd8ecff)
}
export function highrise(k,x,z,w,d,h,sign=1,dense=false,zone='',shape=-1){
 let r=k.r,t=shape<0?Math.floor(r()*5):shape,b=k.b,g=k.gl;
 const shell=pick(glass,r),frame=pick(wall,r),accent=pick(neon,r);
 const neonRow=zone==='neon',ad=neonRow?pick([24,25,26,27,17,18,22],r):pick([0,1,11,12,13,17,19,21],r);
 const label=neonRow?[12,16,17,21,22,18]:[1,19,12,11,10,14,17];
 const tenant=pick(label,r);
 k.tenant=tenant;
 atrium(k,x,z,w+.41,d+.42,sign,accent,6,tenant);
 let tall=h>43,finish=h;
 const design=blockStyle(k,x,z);
 if(t===1||t===3){
   let steps=t===1?3:2;
   for(let n=0;n<steps;n++){
     let width=w-n*2.98,depth=d-n*2.44,bottom=6+(h-6)*n/steps,high=(h-6)/steps;
     k.box(x,bottom,z,width,high,depth,shell,'prism');floors(k,bottom,high,width,depth);
     skinTowers(k,x,z,width,depth,bottom,high,frame,accent,design,t);
     b.box(x,bottom+high,z,width+.32,.63,depth+.32,frame);
     g.box(x,bottom+high-.64,z,width+.27,.32,depth+.27,accent);
   }
 }else if(t===2&&tall){
   let rad=Math.min(w,d)*.493;
   cyl(k.batch('prism'),x,6,z,h-6,rad,shell,12,rad*.898);
   floors(k,6,h-6,rad*.49,rad*.49);
   k.solid(x,z,rad*1.68,rad*1.68,h,6,{roundWall:true});
   for(let k0=0;k0<12;k0++){
     const a=k0*TAU/12,dx=cos(a),dz=sin(a);
     let layer=k0%3===0?g:b;
     layer.rod(x+rad*dx,6,z+rad*dz,x+rad*.9*dx,h,z+rad*.9*dz,.158,.123,layer===g?accent:frame,4)
   }
   cyl(b,x,h-.469,z,.489,rad*.94,frame,12);
   cyl(g,x,h-.88,z,.22,rad*.922,accent,12,rad*.922,false)
 }else{
   k.box(x,6,z,w,h-6,d,shell,'prism');
   const floor=floors(k,6,h-6,w,d);
   skinTowers(k,x,z,w,d,6,h-6,frame,accent,design,t);
   b.box(x,h-.1,z,w+.52,.64,d+.52,frame);
   g.box(x,h-.62,z,w+.19,.36,d+.22,accent);
   for(let q of [-1,1])for(let l of [-1,1]){
      let edge=x+q*(w*.5-.26),u=z+l*(d*.5-.26);
      b.box(edge,h/2+3,u,.87,h-6,.87,frame);
      if(neonRow||q===l)g.box(edge+q*.449,h/2+3,u,.085,h-6,.52,accent)
   }
   if(t===4)for(let v=6+floor;v<h-floor*.75;v+=2*floor)b.box(x,v,z,w+.29,.34,d+.33,frame);
 }
 const antenna=tall&&r()<.5;
 towerTop(k,x,z,w,d,h,t,design,frame,accent,antenna);finish=h+3.13;
 if(antenna){
   b.rod(x,h+2,z,x,h+13,z,.394,.25,charcoal,6);
   g.rod(x,h+12.66,z,x,h+13.48,z,.264,.24,0xff3b56,6)
 }
 if((dense||neonRow)&&t!==2&&h>19){
   let dir=sign<0?Math.PI:0,v=neonRow||r()<.76?25:ad;
   if(neonRow)v=ad;
   let hw=Math.min(w*.71,(h-9)*.784),hh=v>=24?hw:hw*.52;
   let zz=z+sign*(d*.5+.72);
   let y=Math.min(h-1-hh*.5,10+hh*.5+r()*2);
   glowSign(k,v,x,y,zz,hw,hh,dir);
   if(hh>4){
     for(let st of [1,-1])g.box(x+st*(hw*.5+.065),y,zz,.14,hh+.1,.25,accent)
   }
   if(neonRow){
     let dx=x+Math.sign(x)*(w*.5+.27);
     for(let l=0;l<3;l++){
       let sy=11.08+l*4.31;
       if(sy+1.86<h)glowSign(k,pick([10,12,17,18,22],r),dx,sy,z,7.48,3.75,Math.sign(x)*Math.PI*.5)
     }
     for(let s of [-1,1])g.box(x+s*(w*.5-.15),5.19,zz,.31,9.19,.27,pick(neon,r))
   }
 }
 return finish
}
export function parklet(k,x,z,w=15,d=19,pink=false){
 const r=k.r,b=k.b;
 b.box(x,.15,z,w,.16,d,0xeee0c6);k.leaf.box(x,.25,z,w-.49,.15,d-.49,0x79a960);
 for(let v of [-1,1])for(let f of [-1,1]){
   let dx=x+v*(w*.5-2.92),dz=z+f*(d*.5-2.98),h=2.31+r()*3.16;
   k.plant?.(dx,dz,(h+2.49)*.126,pink?0:r()<.42?3:1,.34,.847);
   k.solid(dx,dz,.45,.45,h+.3,0,{pole:true})
 }
}
export function pool(k,x,z,w,d,color=0x38b6c2){
 k.b.box(x,.225,z,w,.34,d,sidewalk);
 k.gl.box(x,.426,z,w-.56,.082,d-.56,color);
 for(let i=1;i<14;i++){
   let dx=x+(w-3)*(k.r()-.5),dz=z+(d-3)*(k.r()-.5);
   k.gl.box(dx,.48,dz,.46+k.r()*1.94,.02,.053,0xc3f6ff)
 }
}
export function skylineBlock(k,i,j,zone){
 let r=k.r;
 if(zone==='lu'&&((i===-3&&(j===1||j===2||j===3))||(i===-4&&j===2))){
    for(let a of [-1,1])for(let b of [-1,1]){
       if(i===-3&&j===3&&a===1&&b===1)continue;
       if(i===-4&&a>0&&b<0)continue;
       parklet(k,23.32*a,23.32*b,8.3,8.3,false)
    }
    let h=j===3?21.95:24.25,x=i===-3?3:11,z=j===3?10:0;
    halo(k.gl,x,.172,z,h,.186,j===3?0xff6591:0x63f4ff,36);
    if(j===3){
      const b=k.b,g=k.gl;
      for(let q of [-1,1]){
        b.box(-20,3.7,q*12,.94,7.4,.73,0xc5dbdd);b.box(-20,7.43,0,1.23,.74,25.74,0x572c5d);
        g.box(-20,7.85,0,.514,.123,26.04,0xff5492)
      }
      k.ad.add(19,-20.73,7.78,0,9.41,2.25,-Math.PI/2)
    }
    return
 }
 const neon=zone==='neon',tech=zone==='tech',lu=zone==='lu';
 let density=(i+j)%3===0;
 for(let a of [-1,1])for(let b of [-1,1]){
   if(density&&a===-1&&b===1&&!neon){parklet(k,-14.8,15,19.22,21.4,tech);continue}
   let x=a*14.32,z=b*14.46,w=17.84+r()*5.8,d=18.55+r()*4.94;
   let h=18+r()*(neon?58:tech?39:lu?69:19);
   if(lu&&i===-3)h*=.65;
   if(lu&&i===-4&&j===3)h=Math.min(41,h);
   if(tech&&i===9&&j===-3)h+=18;
   highrise(k,x,z,w,d,h,b,a===1&&b===1,zone);
   if(k.frontage){
      const bank=Math.round(7*w+11*d+254);
      k.frontage(x+a*(w*.5+.205),z,a*Math.PI/2,d+.42,16+bank%16,neon?'neon':'mall',a);
      k.frontage(x,z+b*(d*.5+.21),b<0?Math.PI:0,w+.41,k.tenant,'foyer',b)
   }
 }
}
export function makeSpecial(k,i,j,anim){
 let zone=region(k);
 if(artDistricts(k,i,j,anim,zone))return;
 if(terminals(k,i,j,anim,zone))return;
 if(zone==='bay'&&amusement(k,i,j,anim))return;
 if(i===8&&j===-2)return moonLab(k,anim);
 if(zone==='yu')return garden(k,i,j,anim);
 skylineBlock(k,i,j,zone)
}
