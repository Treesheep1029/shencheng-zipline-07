import * as T from 'three';
import {style} from './look';
// Portrait art drawn in the UV space of the two senior cast members.
let ink=null;
function paint(g,f,shut,acting){
 const hair=f?'#351e46':'#291b27',wine=f?'#582742':'#581f20';
 const path=(d,c,w)=>{const a=new Path2D(d);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(a)}else{g.fillStyle=c;g.fill(a)}};
 const oval=(x,y,w,h,c,a=0)=>{g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fillStyle=c;g.fill()};
 const tint=(x,y,r,c)=>{const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c+'99');a.addColorStop(1,c+'00');oval(x,y,r,r,a)};
 const ramp=(y0,y1,pairs)=>{
    const a=g.createLinearGradient(0,y0,0,y1);
    for(let [u,c] of pairs)a.addColorStop(u,c);
    return a
 };
 let colors=f?['#975264','#efa486','#ffcfac','#ffc3a2','#ffc49c','#dc827e']:['#8c4841','#cc7656','#f7ad78','#ee9665','#f2a370','#b66253'];
 g.save();g.beginPath();g.rect(4,2,504,507);g.clip();
 g.fillStyle=ramp(0,504,colors.map((c,i)=>[[0,.35,.46,.61,.837,1][i],c]));
 g.fillRect(0,0,512,512);
 for(let side of [1,-1]){
    g.save();g.translate(256,266);g.scale(side,1);
    tint(112,46,62,f?'#ea7374':'#d7754e');
    if(f){
       path('M21 -47 Q74 -101 150 -66 Q109 -83 74 -63 Q42 -49 22 -39Z',hair);
       path('M40 -28 Q94 -62 144 -47 Q94 -60 46 -24Z','#b16060');
       path('M36 -24 Q96 -57 136 -46 Q98 -50 42 -18Z','#ffdab9');
       for(let j=0;j<3;j++)path('M'+(88+j*9)+' 36 l-7 8','#ba46565b',1.65);
    }else{
       path('M18 -45 Q34 -78 123 -75 L161 -48 Q92 -62 27 -28 L37 -42 L21 -33 L35 -53Z',hair);
       for(let i=0;i<15;i++)path('M'+(24+6*i)+' '+(-38-i*1.7)+' q5 -12 18 -21','#120f1b88',2.94);
       path('M10 -31 Q17 -71 55 -91 Q25 -65 24 -40Z','#b85a43');
       path('M27 -9 Q76 -55 152 -30 Q82 -45 38 -7Z','#964437');
       path('M53 24 Q99 25 121 13 Q105 32 55 28Z','#bb6247');
       path('M124 13 L156 2 L134 11 L154 18Z','#964a36');
       path('M39 -13 Q65 -41 122 -39 Q80 -42 37 -20Z','#ffc684')
    }
    const edge=f?'M25 6 Q67 -37 142 -21 Q116 21 68 16 Q37 17 25 6Z':'M25 3 Q72 -23 139 -13 Q104 19 48 9Z';
    if(shut){
       path('M24 7 Q89 17 135 1 L163 -11 L148 0 L164 -3 L144 7 Q89 28 24 12Z',hair);
       path('M43 18 Q87 24 126 13 Q98 30 43 18Z','#ae5c53')
    }else{
       path(edge,f?'#fff8f2':'#ffead2');
       g.save();g.clip(new Path2D(edge));
       const eyes=f?['#160f2c','#431e40','#8a3b67','#ec878e']:['#1c1424','#431d1c','#7f331e','#e98631'];
       oval(78,-4,24,23,hair);oval(78,-5,20.41,22,ramp(-17,19,eyes.map((c,i)=>[i/3,c])));
       oval(78,-8,9.15,15.71,'#200f1e');
       path('M44 6 Q62 23 106 4 Q98 23 69 24Z',f?'#ffafb5':'#efa647');
       path('M25 -2 Q75 -16 152 -4 V-51 H34Z','#26122b66');
       oval(68,-9,f?6:4.68,f?5.2:4.4,'#fff9dd');
       oval(74,-11,1.97,2.4,'#fffaf3');
       oval(89,6,3.81,2.46,'#ffd9ba',-.26);
       g.restore();
       path(f?'M21 10 C52 -16 75 -35 127 -30 Q142 -32 161 -44 L145 -32 L173 -37 L148 -25 L157 -23 L141 -14 C136 -23 64 -23 21 10Z':'M21 6 C46 -16 82 -30 152 -16 L137 -8 Q82 -22 21 6Z','#211525');
       path(f?'M111 -26 Q138 -32 141 -45 L136 -32 L151 -40 L147 -34 L171 -41 L145 -23 L135 -9 Q122 5 113 11 L130 -12Z':'M145 -13 L151 -6 L127 -11Z',hair);
       path('M61 14 Q101 16 129 -7 Q105 18 65 16Z','#682a32');
       if(f)path('M119 5 L137 3 L122 11 L134 16 L114 13Z',hair)
    }
    if(!f){
       g.translate(0,-266);
       for(let j=0;j<67;j++){
          const x=j*2.53+2,y=455-76*(x/168)**1.66+7*sin(j*2.48)-5*cos(j*.81);
          const z=y-14-(x/161)**5*53-13*sin(j*1.9);
          path('M'+x+' '+(y+15)+' L'+(x-3)+' '+y+' L'+(x+3)+' '+z+' L'+(x+5)+' '+(y+13)+'Z',j%7?'#221d2a':'#53323c')
       }
       path('M0 448 Q91 436 160 382 L196 304 L226 315 V530 H0Z',hair);
       path('M0 365 Q69 345 80 386 Q59 365 6 375Z',hair);
       for(let j=0;j<22;j++){
          const x=j*3.82,y=365+15*(x/84)**2;
          path('M'+x+' '+(y+12+j%4)+' l-2 -13 l7 4Z',j%4?hair:'#64352e');
          path('M'+x+' '+(440+sin(j*2)*6-x*.31)+' l4 -12','#b3613b59',1.6)
       }
    }
    g.restore()
 }
 if(f)oval(388,312,4.34,4.44,'#341932');
 else path('M387 281 L429 352 L399 312 L416 298 L396 305Z','#96342c');
 path('M253 283 Q249 312 242 322 L257 331 L235 325Z',f?'#cf7866':'#9f503d');
 if(f)oval(249,318,3.1,2.1,'#fff7d3');
 else{
   path('M260 287 L281 321 L269 318Z','#ffc985');
   path('M264 329 Q271 319 278 332 L269 328Z','#762f2c');
   path('M238 417 Q256 410 274 417 Q261 418 259 435 L248 422Z',hair)
 }
 if(!acting){
    path('M193 388 Q256 386 316 376 Q267 396 194 392Z',wine);
    if(f)path('M225 396 Q268 396 286 391 Q271 407 224 402Z','#bd455d')
 }
 g.restore()
}
const {sin,cos}=Math;
export function vocalPrint(role,acting=true){
   const canvas=document.createElement('canvas');canvas.width=512;canvas.height=1024;
   const g=canvas.getContext('2d');g.fillStyle='white';g.fillRect(0,0,512,1024);
   for(let blink=0;blink<2;blink++){g.save();g.translate(0,512*blink);paint(g,role===3,blink,acting);g.restore()}
   return canvas
}
export function hostInk(){
 if(!ink){
    let c=document.createElement('canvas');c.width=c.height=1024;
    let ctx=c.getContext('2d');
    for(let j=0;j<2;j++)ctx.drawImage(vocalPrint(2+j,false),512*j,0);
    ctx.fillStyle='white';ctx.fillRect(974,936,50,88);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    ink=style(new T.MeshLambertMaterial({map:tex,vertexColors:true,side:T.DoubleSide}),'actor')
 }
 return ink
}
