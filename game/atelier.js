import * as T from 'three';
import {Batch,lit,flat,random} from './scenery';
import {districtTable} from './topo';
import {style} from './look';
export const TAU=2*Math.PI, {sin,cos}=Math;
export const mat={
 prism:style(lit.clone(),'prism'),
 pavers:style(lit.clone(),'pavers'),stone:style(lit.clone(),'plaster'),pond:style(lit.clone(),'pond'),glass:style(lit.clone(),'glass'),
 gold:style(lit.clone(),'bund'),lamp:style(flat.clone(),'lamp'),silk:style(lit.clone(),'silk'),
 leaf:style(lit.clone(),'foliage'),stripe:style(flat.clone(),'stripe')
};
export const label=[
 ['午夜电台','SHEN RADIO   ·   107.7','#272246','#f4feef','#fe5439'],
 ['七号车库','GARAGE    /    07','#ffd947','#111b31','#e63343'],
 ['城市之眼','WHEEL  OF  WONDERS','#af3072','#fff9c1','#e7ac4f'],
 ['沪上影业','PUJIANG    FILMS','#073246','#f8d596','#ffc064'],
 ['星穹科技馆','ORBITAL   MUSEUM','#2a2060','#8efff8','#f95dc8'],
 ['北外滩客运站','NORTH BUND   ·   FERRY','#005e75','#dffffc','#69f9e0'],
 ['新春灯会','LANTERN   FAIR','#ad283c','#ffefa6','#eb9536'],
 ['云帆空港','SKYPORT    /    01','#184c86','#ffffff','#ef5e49'],
 ['东岸速环','RACEWAY   /   LAP  1','#f64b35','#111c36','#ffeea6'],
 ['豫园茶楼','YU GARDEN  •  TEA','#4e2539','#ffda89','#ff744e'],
 ['小满食堂','上海面馆  ·  生煎','#f0d5ad','#9e322d','#d05437'],
 ['空中书屋','BOOKS IN THE SKY','#117974','#feffcb','#ff715e'],
 ['南风百货','NANFENG  /  MALL','#5d3868','#fff0cf','#cf7cda'],
 ['海上摩登','THE GOLDEN  ERA','#332448','#eab26b','#de6756'],
 ['飞燕速递','SWIFT   EXPRESS','#ffb929','#261e30','#ff332c'],
 ['轨道交通','S  ·   METRO   /   07','#173849','#feffeb','#04ecbd'],
 ['梧桐照相馆','FILM    +    CAMERA','#7b2b43','#fce4bf','#ffa377'],
 ['申城唱片','TAPES   &   RECORDS','#1b192b','#60edfe','#ff4d76'],
 ['月兔商会','MOON  BUNNY  CLUB','#32184c','#ff97b5','#f4dcee'],
 ['天际线','SKYLINE  •  TOWER','#181849','#ecf2ff','#af67ff'],
 ['限速  60','注意行人  /  CAUTION','#294259','#ffefd4','#ff544f'],
 ['星海剧场','星光璀璨  ·  今夜首演','#201435','#ffd586','#d93869'],
 ['灵光游戏厅','ARCADE   •   1989','#120c28','#84dcfe','#f83cab'],
 ['城市快线','EXPRESSWAY  /  07','#125652','#f0ffff','#ffb42a']
];
const font='"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
function signCanvas(){
 const cv=document.createElement('canvas');cv.width=cv.height=2048;
 const g=cv.getContext('2d');g.fillStyle='#16182b';g.fillRect(0,0,2048,2048);
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 for(let k=0;k<label.length;k++){
   const [title,sub,bg,fg,dec]=label[k];
   g.save();g.translate(k%4*512,Math.floor(k/4)*256);
   g.fillStyle=bg;g.fillRect(0,0,512,256);
   let v=g.createLinearGradient(0,0,440,256);v.addColorStop(0,dec+'38');v.addColorStop(.64,fg+'00');v.addColorStop(1,dec+'55');
   g.fillStyle=v;g.fillRect(0,0,512,256);
   g.strokeStyle=dec;g.lineWidth=6;g.strokeRect(15,15,482,226);
   g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
   if([3,6,9,10,13,16,21].includes(k)){
     g.lineWidth=1.85;g.strokeStyle=fg;g.strokeRect(24,24,464,208);
     g.font='900 98px "Songti SC",serif';g.fillText(title,256,104,408);
     g.fillStyle=dec;g.fillRect(140,164,232,4);
   }else{
     g.fillStyle=dec;for(let i=0;i<4;i++){g.beginPath();g.moveTo(32+i*16,72);g.lineTo(46+i*16,32);g.lineTo(54+i*16,32);g.lineTo(40+i*16,72);g.fill()}
     g.fillStyle=fg;g.font='bold 20px Arial';g.fillText('SH    /    '+String(k+1).padStart(2,'0'),425,47);
     g.font='italic 900 99px '+font;g.fillText(title,245,119,443);
   }
   g.font='bold 29px '+font;g.fillStyle=fg;g.fillText(sub,256,196,436);
   g.restore();
 }
 const img=new Image();img.onload=()=>{
   for(let i=0;i<4;i++){
     const h=img.naturalHeight*.5,w=img.naturalWidth*.5;let tx=i*512;
     g.save();g.translate(tx,1536);
     g.drawImage(img,i%2*w,Math.floor(i/2)*h,w,h,0,0,512,512);
     let v=g.createLinearGradient(0,260,0,512);v.addColorStop(0,'#080c2200');v.addColorStop(1,'#0b0e26f7');
     g.fillStyle=v;g.fillRect(0,260,512,252);
     g.fillStyle=['#ff6933','#55edeb','#feca4e','#e594fe'][i];
     g.fillRect(18,365,8,114);
     g.font='italic 900 27px Arial';g.fillText(['SKY COURIER  /  07','FM 107.7   ON AIR','CUSTOM  GARAGE','MIDNIGHT  VINYL'][i],41,396);
     g.fillStyle='#fffdee';g.font='italic 900 63px '+font;
     g.fillText(['飞燕计划','午夜电台','修叔车库','重听旧时光'][i],38,468);
     g.restore()
   }
   tex.needsUpdate=true;
 }; img.src=PORTRAITS;
 return style(new T.MeshBasicMaterial({map:tex}),'screen');
}
let signs;
class Posters extends Batch{
 constructor(){super();this.uv=[]}
 add(id,x,y,z,w,h,dir=0){
   const co=cos(dir)*w*.5,si=sin(dir)*w*.5;
   this.face([x-co,y-h*.5,z+si],[x+co,y-h*.5,z-si],[x+co,y+h*.5,z-si],[x-co,y+h*.5,z+si],0xffffff);
   const l=(id%4*512+5)/2048,r=l+502/2048,t=1-(Math.floor(id/4)*256+5)/2048,
      b=t-(id<24?246:502)/2048;
   this.uv.push(l,b,r,b,r,t,l,t)
 }
 finish(){
   if(!signs)signs=signCanvas();
   let m=this.mesh(signs,false);m.geometry.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));return m
 }
}
// A local kit of materials. Static meshes are batched by cell to keep even
// building clusters with thousands of railings, signs and details cheap.
export class Kit{
 constructor(x,z,seed,solids){
   this.x=x;this.z=z;this.r=random(seed);
   this.solids=solids;this.g=new T.Group();this.g.position.set(x,0,z);
   this.groups={};this.local=[];
 }
 batch(name){
   return this.groups[name]||(this.groups[name]=name==='screen'?new Posters():new Batch())
 }
 get b(){return this.batch('stone')}
 get gl(){return this.batch('lamp')}
 get silk(){return this.batch('silk')}
 get glass(){return this.batch('glass')}
 get gold(){return this.batch('gold')}
 get leaf(){return this.batch('leaf')}
 get ad(){return this.batch('screen')}
 solid(x,z,w,d,h,bottom=0,flags={}){
   const o={x:x+this.x,z:z+this.z,w,d,h,bottom,...flags};
   this.solids.push(o);this.local.push(o);return o
 }
 box(x,y,z,w,h,d,c,m='stone',collision=true){
   this.batch(m).box(x,y+h*.5,z,w,h,d,c);
   if(collision)this.solid(x,z,w,d,h+y,y,w>7&&d>7&&h>3&&['stone','glass','prism'].includes(m)?{opaqueHeight:h+y}:undefined)
 }
 finish(parent){
   for(let [name,b] of Object.entries(this.groups)){
     if(!b.p.length)continue;
     const m=name==='screen'?b.finish():b.mesh(mat[name],name!=='lamp'&&name!=='stripe'&&name!=='pavers');
     if(b.panes){
        m.geometry.setAttribute('floorSpec',new T.Float32BufferAttribute(b.panes,4))
     }
     if(b.pieces){
        let array=new Float32Array(m.geometry.attributes.position.count*4);
        for(let {data,index,end} of b.pieces)for(let i=index;i<end;i++)array.set(data,4*i);
        m.geometry.setAttribute('sight',new T.BufferAttribute(array,4))
     }
     if(name==='stripe'||name==='pavers')m.userData.noMirror=true;
     this.g.add(m)
   }
   if(parent)parent.add(this.g);
   this.groups={};return this.g
 }
}
export function panel(batch,u,v,w,l,color,y=.018){
 const h=w*.5,r=l*.5;
 batch.face([u-h,y,v-r],[u-h,y,v+r],[u+h,y,v+r],[u+h,y,v-r],color)
}
export function halo(b,x,y,z,r,a,color,n=20,axis='y',s=1){
 let sample=(t,k=0)=>{
   let u=(r+k)*cos(t),v=(r+k)*sin(t)*s;
   return axis==='x'?[x,y+u,z+v]:axis==='z'?[x+u,y+v,z]:[x+u,y,z+v]
 };
 for(let i=0;i<n;i++){
   let t=i*TAU/n,j=(i+1)*TAU/n;
   b.face(sample(t,-a),sample(j,-a),sample(j,a),sample(t,a),color)
 }
}
export function ellipse(b,x,y,z,rx,ry,rz,c,n=10,l=6,start=0,end=Math.PI){
 const point=(a,j)=>[x+rx*cos(a)*sin(j),y+ry*cos(j),z+rz*sin(a)*sin(j)];
 for(let k=0;k<n;k++){
   let a=TAU*k/n,f=TAU*(k+1)/n;
   for(let q=0;q<l;q++){
     let j=start+(end-start)*q/l,t=start+(end-start)*(q+1)/l;
     b.face(point(a,j),point(f,j),point(f,t),point(a,t),typeof c==='function'?c(k,q):c)
   }
 }
}
export function cyl(b,x,y,z,h,r,c,n=10,rt=r,cap=true){
 b.rod(x,y,z,x,y+h,z,r,rt,c,n);
 if(cap){
   let pt=i=>[x+cos(TAU*i/n)*rt,y+h,z+sin(TAU*i/n)*rt];
   for(let i=0;i<n;i++)b.face(pt(i),[x,y+h,z],pt(i+1),null,Array.isArray(c)?c[i%c.length]:c)
 }
}
export function glowSign(k,id,x,y,z,w,h,dir=0,c=0x263148){
 let fx=sin(dir),fz=cos(dir);
 k.b.box(x-.12*fx,y,z-.12*fz,Math.abs(w*fz)+.19,h+.22,Math.abs(w*fx)+.19,c);
 k.ad.add(id,x,y,z,w,h,dir)
}
export function pod(k,x,y,z,s=1,color=0xef3932){
 let r=.36*s,t=.54*s;
 ellipse(k.gl,x,y,z,r,t,r,(i,q)=>q>0&&q<3?color:0xde4824,8,5);
 for(let i of [-1,1]){
   let u=y+t*i*.736;
   k.silk.rod(x,u-.044*s,z,x,u+.044*s,z,r*.746,r*.746,0x70202a,8);
   k.gl.rod(x,y+t*i*.91-.047*s,z,x,y+t*i*.91+.047*s,z,.173*s,.173*s,0xe29f37,8)
 }
 k.silk.rod(x,y+t+.04,z,x,y-t-.06,z,.115*s,.12*s,0x551f33,5);
 k.gl.rod(x,y-t*.92,z,x,y-t*1.59,z,.045*s,.034*s,0xffb34d,4)
}
export function strand(k,x,y,z,u,v,w,n=7,droop=1.5,s=1,col=0xff3d31){
 let p=[x,y,z];
 for(let j=1;j<=n;j++){
   let f=j/n,q=[x+(u-x)*f,y+(v-y)*f-4*droop*f*(1-f),z+(w-z)*f];
   k.silk.rod(...p,...q,.037,.037,0x512933,3);
   if(j<n)pod(k,q[0],q[1]-.52*s,q[2],s,Array.isArray(col)?col[j%col.length]:col);
   p=q
 }
}
