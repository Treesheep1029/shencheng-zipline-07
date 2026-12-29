import * as T from 'three';
import {fields} from './vertiport';
import {Batch} from './scenery';
import {halo,TAU,cyl,mat} from './atelier';
import {U,style} from './look';
const {PI,cos,sin,hypot,floor}=Math;
const navy=0x212c47,slate=0x4e6273,red=0xdf4037,bone=0xfff3d4,amber=0xffaa26,lit=0xffe7a8,ink=0x151936;
function deckSkin(){
 const c=document.createElement('canvas');c.width=2048;c.height=2048;
 const g=c.getContext('2d');
 for(let pad of fields){
   let {name,code,color,i}=pad;
   if(!i||i===13)continue;
   g.save();g.translate(i%4*512+256,floor(i/4)*512+256);
   const disk=(r,s,w=0,start=0,end=TAU)=>{
     g.beginPath();g.arc(0,0,r,start,end);
     if(w){g.strokeStyle=s;g.lineWidth=w;g.stroke()}else{g.fillStyle=s;g.fill()}
   };
   let trim='#'+color.toString(16),ivory='#fff4d5',night='#152337',orange='#f18e4b';
   disk(253,night);disk(248,'#444d63');disk(234,'#333e51');disk(213,'#273145');
   let cool=g.createLinearGradient(-196,-228,207,166);
   cool.addColorStop(0,'#708097');cool.addColorStop(.39,'#43526c');cool.addColorStop(1,'#35415c');disk(205,cool);
   g.save();g.beginPath();g.arc(0,0,234,0,TAU);g.clip();
   for(let j=-5;j<=5;j++){
      let t=j*46.5;
      g.fillStyle='#ffedd216';g.fillRect(t+1,-246,1,492);g.fillRect(-246,t+1,492,1);
      g.fillStyle='#12283b92';g.fillRect(t,-246,1,492);g.fillRect(-246,t,492,1)
   }
   g.restore();
   for(let j=0;j<96;j++){
      g.rotate(TAU/96);
      g.fillStyle=j%4===0?trim:j%2?night:'#8091a3';
      g.fillRect(-3,-247,6,j%4===0?24:13);
      if(j%4===0){g.fillStyle=ivory;g.fillRect(-5,-184,10,3)}
      if(j%12===0){g.fillStyle=orange;g.fillRect(-4,-216,8,13)}
   }
   disk(185,trim,3);disk(179,night,2);disk(139,'#27344c7d');
   disk(117,ivory,6);disk(125,trim,3);
   for(let j=0;j<4;j++){
      g.rotate(PI/2);
      disk(142,trim,9,-.39,.39);
      g.fillStyle=ivory;
      for(let x of [-133,133])g.fillRect(x-13,-123,26,4);
      g.fillRect(-12,-170,24,2)
   }
   for(let sign of [-1,1]){
      g.fillStyle='#101827';g.fillRect(sign*41-17,-74,33,140);
      g.fillStyle=ivory;g.fillRect(sign*41-17,-72,31,135)
   }
   g.fillStyle=ivory;g.fillRect(-47,-20,94,29);
   g.fillStyle=trim;g.fillRect(-23,23,46,5);
   g.font='bold 21px "PingFang SC",sans-serif';g.fillStyle=ivory;g.textAlign='center';
   g.fillText(name,0,99,126);
   g.save();g.translate(0,165);g.fillStyle=night;g.fillRect(-60,-14,120,27);
   g.fillStyle=trim;g.font='italic 900 25px monospace';g.fillText('YF / '+code,0,9);g.restore();
   for(let j=0;j<2;j++){
      g.rotate(PI);
      g.fillStyle=trim;g.font='bold 13px monospace';g.fillText('Y U N F A N     //     '+code,0,207,145);
      g.beginPath();g.moveTo(-183,0);g.lineTo(-206,-13);g.lineTo(-200,0);g.lineTo(-206,13);g.closePath();g.fill()
   }
   g.restore()
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return new T.MeshLambertMaterial({map:tex,emissive:0x8a91a0,emissiveIntensity:.64,emissiveMap:tex,side:T.DoubleSide})
}
function deckPaint(m,o){
 const geo=new T.CircleGeometry(7.939,64);geo.rotateX(-PI*.5);geo.translate(0,.004,0);
 let a=geo.attributes.uv;for(let j=0;j<a.count;j++)a.setXY(j,(o.i%4+a.getX(j))*.25,(3-floor(o.i/4)+a.getY(j))*.25);
 const roof=new T.Mesh(geo,m);roof.receiveShadow=true;return roof
}
function sock(mat){
 const b=new Batch(),at=(i,j)=>{
   let r=.311-i*.0234,a=TAU*j/12;
   return [i*.377,cos(a)*r-.00476*i*i,sin(a)*r]
 };
 for(let i=0;i<9;i++)for(let j=0;j<12;j++){
    b.face(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),i%2?bone:0xed3829)
 }
 for(let k=0;k<3;k++)b.rod(-.33,0,0,...at(0,k*4),.017,.015,ink,4);
 return b.mesh(mat,false)
}
function cloth(){
 const m=style(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'airframe');
 const old=m.onBeforeCompile;m.onBeforeCompile=shader=>{
    old(shader);
    shader.vertexShader='uniform float fTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float aft=max(0.,position.x);
     transformed.z+=sin(aft*3.73-fTime*6.03)*.046*aft;
     transformed.y+=.05*aft*sin(fTime*4.62-aft*2.47);
    `)
 };m.customProgramCacheKey=()=>'ibisflag';return m
}
export function airports(scene,solids,add,runtime){
 const deck=deckSkin(),silk=cloth();
 for(let f of fields){
    let {x,y,z,i,color,r}=f;
    let base=new Batch(),lights=new Batch(),root=new T.Group();
    root.position.set(x,y,z);scene.add(root);add(root,x,z,i===1||i===12?652:327);
    if(i===13){
       // Blue approach arrows are inset beside the original runway markings.
       for(let s of [-1,1]){
          for(let j=0;j<6;j++){
             let a=9.72*s,d=(j-2.5)*3.731;
             lights.face([a,.008,d-.494],[a+2*s,.008,d+.463],[a+2*s,.008,d+.806],[a,.008,d-.167],j%3?color:lit);
             lights.face([a+2*s,.008,d+.463],[a+4*s,.008,d-.494],[a+4*s,.008,d-.167],[a+2*s,.008,d+.806],j%3?color:lit)
          }
          for(let j of [-1,1])base.box(s*14.024,-.014,10.869*j,.248,.082,3.061,bone)
       }
    }else if(i){
       let thick=i>6?.431:.196;
       cyl(base,0,-thick,0,thick-.029,8.086,slate,48,7.948);
       cyl(base,0,-.102,0,.088,8.093,ink,48,8.044);
       halo(lights,0,-.011,0,7.961,.036,color,64);
       root.add(deckPaint(deck,f));
       // The thin raised platform is a walkable part of the rooftop. Keep
       // shallow sides out of the aerial anchor list.
       solids.push({x,z,h:y-.014,w:12.17,d:12.17,bottom:y-thick,airfield:true,detail:true,roof:true})
    }
    if(i!==13)for(let j=0;j<32;j++){
       let a=j*TAU/32,point=(t,ox,h)=>[sin(a)*t+cos(a)*ox,h,cos(a)*t-sin(a)*ox];
       let u=i?r:12.78;
       if(j%4===0){
          let [cx,,cz]=point(u-.218,0,0);
          cyl(base,cx,-.129,cz,.194,.244,navy,8,.204);
          cyl(lights,cx,.065,cz,.152,.137,j%8===0?lit:color,8,.102)
       }else{
          lights.face(point(u-.176,-.453,.014),point(u-.176,.453,.014),point(u+.008,.424,.014),point(u+.008,-.424,.014),j%2?color:amber)
       }
    }
    if(!i||i>=7&&i!==9){
       let x=i===13?13.77:i===0?14.073:6.079,z=i===13?15.526:i===0?14.137:5.703;
       cyl(base,x,-.181,z,.537,.239,navy,9,.176);
       for(let j=0;j<6;j++)cyl(base,x,.237+j*.731,z,.747,.083,j%2?red:bone,8,.078);
       cyl(lights,x,4.62,z,.187,.137,red,8,.122);
       let rig=new T.Group(),cone=sock(silk);
       cone.position.x=.315;rig.add(cone);rig.position.set(x,4.316,z);root.add(rig);
       runtime.push({x:f.x,z:f.z,fn:t=>{rig.rotation.y=-1.653+.27*sin(t*.53+i)+.082*cos(t*1.943);
          rig.rotation.z=-.104-.098*cos(t*.869)-.17*U.fRain.value}})
    }
    const m=base.mesh(mat.stone,false);
    root.add(m,lights.mesh(mat.lamp,false))
 }
}
