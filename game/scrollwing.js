import * as T from 'three';
import {Batch} from './scenery';
const {PI,sin,cos,max,min}=Math;
const red=0xec321a,jade=0x04938a,aqua=0x79ffdd,black=0x10122b,blue=0x203354,
   paper=0xffeac6,shine=0xffab2f,light=0xffdf80,wood=0x862d24;
const clamp=t=>min(1,max(0,t));
let scrollSilk;
const length=2.217,wide=1.55;
// Each side samples one half of a single scroll. The exposed area is
// calculated from the actual travel of the outside roller, so it unrolls
// continuously on takeoff and rolls back up when passing close to glass.
export function prepareScroll(refresh){
   if(scrollSilk)return;
   scrollSilk=new T.MeshBasicMaterial({vertexColors:true,color:0xffebbe,side:T.DoubleSide,toneMapped:false});
   new T.TextureLoader().load(window.PRINTS[3],image=>{
      image.colorSpace=T.SRGBColorSpace;image.anisotropy=5;
      scrollSilk.map=image;scrollSilk.color.setHex(0xffffff);scrollSilk.needsUpdate=true;
      refresh?.()
   })
}
function sheet(side){
   prepareScroll();
   const nx=32,ny=9,n=(nx+1)*(ny+1);
   const cloth=new T.BufferGeometry(),indices=[];
   function stream(name,cols){
      const b=new T.BufferAttribute(new Float32Array(n*cols),cols);
      b.setUsage(T.DynamicDrawUsage);cloth.setAttribute(name,b);
      return b
   }
   const pos=stream('position',3),uv=stream('uv',2),color=stream('color',3);
   for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
      const p=i*(ny+1)+j,a=p+ny+1;
      indices.push(p,p+1,a,a,p+1,a+1)
   }
   cloth.setIndex(indices);
   const silkscreen=new T.Mesh(cloth,scrollSilk);
   silkscreen.frustumCulled=false;
   silkscreen.userData.noMirror=true;
   function write(t,u){
      for(let i=0;i<=nx;i++){
         const p=i/nx,s=p*u;
         const shift=.062*sin(8.689*s-t*6.23)*sin(p*PI);
         for(let j=0;j<=ny;j++){
            let q=j/ny,z=wide*(q-.5),index=i*(ny+1)+j;
            const billow=.073*sin(q*PI)*sin(p*PI);
            const h=shift+billow+.04*q*sin(s*9.33-t*4.13)*sin(p*PI);
            const sheen=(.5+.5*sin(s*5.41-q*2.17-t*2.341))**11;
            pos.setXYZ(index,s*length,h,z);
            uv.setXY(index,.5+side*.497*s,.993-.986*q);
            let v=1-.16*sin(q*PI)*(.5-.5*cos(s*7.724-t*3.281));
            color.setXYZ(index,v+.26*sheen,v+.107*sheen,v+.02*sheen)
         }
      }
      pos.needsUpdate=uv.needsUpdate=color.needsUpdate=true
   }
   return {silkscreen,write}
}
const mount=(o,b,g,armor,glow)=>o.add(b.mesh(armor),g.mesh(glow,false));
// The outer spool is also a writing brush. Successive tapered ferrules
// and split hairs keep its silhouette recognisable from below.
function brush(roll,armor,glow){
   let b=new Batch(),g=new Batch();
   const stem=(a,z,k,c,r=k,lighted=false)=>(lighted?g:b).rod(0,0,a,0,0,z,k,r,c,12);
   stem(-1.15,.934,.097,black,.115);
   stem(-.821,.822,.116,jade);
   for(let s of [-1,1]){
      stem(s*.709,s*.795,.149,shine,.144);
      stem(s*.776,s*.804,.151,light,.15,true);
      stem(s*.796,s*.96,.135,wood,.121);
      stem(s*.852,s*.886,.14,red,.145,true);
      stem(s*.932,s*1.002,.142,light,.11)
   }
   for(let i=0;i<4;i++){
      let a=i*PI*.5;
      b.rod(cos(a)*.112,sin(a)*.112,.693,cos(a)*.112,sin(a)*.112,-.694,.023,.023,shine,4)
   }
   stem(-1.117,-1.207,.108,red,.028,true);
   stem(.975,1.247,.106,paper,.169);
   stem(1.227,1.414,.171,black,.123);
   b.rod(0,0,1.41,.068,.053,1.786,.12,.006,black,11);
   for(let j=0;j<9;j++){
      let r=j*2*PI/9,x=.126*cos(r),y=.126*sin(r);
      b.rod(x*.77,y*.77,.981,x*1.4,y*1.4,1.279,.013,.021,j%2?light:wood,4);
      b.rod(x*1.4,y*1.4,1.279,.068,.081,1.735,.019,.005,j%2?blue:black,4)
   }
   mount(roll,b,g,armor,glow)
}
function tassel(armor,glow){
   const b=new Batch(),g=new Batch(),pendant=new T.Group();
   b.rod(0,0,0,0,-.341,.198,.024,.023,red,6);
   b.rod(0,-.27,.166,0,-.453,.237,.038,.12,shine,7);
   g.rod(0,-.423,.201,0,-.542,.269,.117,.044,light,7);
   for(let i=0;i<7;i++){
      let x=.081*sin(i*PI*2/7);
      b.rod(x*.52,-.519,.252,x*1.79,-1.062+.139*sin(i+.771),.491+.108*cos(i*.711),.043,.008,i%2?wood:red,4)
   }
   mount(pendant,b,g,armor,glow);
   return pendant
}
export function scrollWing(outer,armor,glow,side){
   const book=new T.Group(),pole=new T.Group(),rails=new T.Group(),roller=new T.Group();
   outer.add(book);book.add(pole,rails,roller);
   book.position.set(.033,.307,-.046);
   const {silkscreen,write}=sheet(side);
   book.add(silkscreen);
   let a=new Batch(),g=new Batch();
   a.rod(0,0,-.817,0,0,.852,.12,.112,black,12);
   for(let s of [-1,1]){
      a.rod(0,0,s*.704,0,0,s*.835,.143,.125,shine,10);
      g.rod(0,0,s*.814,0,0,s*.926,.124,.036,aqua,9);
      a.rod(-.311,-.316,s*.033,0,0,s*.623,.061,.051,jade,7)
   }
   mount(pole,a,g,armor,glow);a=new Batch();g=new Batch();
   for(let s of [-1,1]){
      a.rod(0,0,s*.76,length,0,s*.76,.054,.056,wood,6);
      a.rod(0,.027,s*.744,length,.027,s*.744,.04,.042,shine,6);
      g.rod(0,.042,s*.737,length,.042,s*.737,.018,.016,light,5);
      for(let i=0;i<12;i++){
         let x=.139+i*.176;
         a.box(x,.058,s*.762,.071,.043,.119,jade);
         g.box(x,.08,s*.762,.034,.014,.082,light)
      }
   }
   mount(rails,a,g,armor,glow);
   brush(roller,armor,glow);
   const tail=tassel(armor,glow);
   book.add(tail);
   return (t,opening,reach)=>{
      let c=clamp(.09+.91*opening*(.78+.22*reach));
      book.rotation.set(.838+.094*sin(t*2.273)+.47*(1-opening),-.057,.236+.094*sin(t*2.514),'ZXY');
      roller.position.x=c*length;roller.rotation.z=-9.07*c+.071*sin(t*2.88);
      tail.position.set(c*length,0,-1.134);
      tail.rotation.set(-1.121+.296*sin(t*5.12),0,-.362+.313*cos(t*4.36+.673*side));
      rails.scale.x=c;
      write(t,c)
   }
}
