import {hostPrint} from './radioink';
import * as T from 'three';
// Original line art is placed directly on the curved face and sewn patches.
const inks=[];
export function makePrint(lead=0,actor=false){
 if(!actor&&inks[lead])return inks[lead];
 const tex=document.createElement('canvas');
 tex.width=tex.height=1024;
 const c=tex.getContext('2d');
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function shape(d,k,s=0){
    let path=new Path2D(d);
    if(s>0){c.lineWidth=s;c.strokeStyle=k;c.stroke(path)}
    else{c.fillStyle=k;c.fill(path)}
 }
 function oval(x,y,w,h,k){
    c.fillStyle=k;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
 }
 function label(t,x,y,size,color='#fff6ea',w=900){
    c.fillStyle=color;c.font=w+' '+size+'px "Arial Black","Helvetica Neue","PingFang SC",sans-serif';c.fillText(t,x,y)
 }
 rect(0,0,1024,1024,'white');
 c.save();c.rect(0,0,512,512);c.clip();
 let skin=c.createLinearGradient(0,90,0,498);
 skin.addColorStop(0,'#c57968');skin.addColorStop(.25,'#f3a177');skin.addColorStop(.43,'#ffc798');
 skin.addColorStop(.55,'#ffb685');skin.addColorStop(.88,'#ffc398');skin.addColorStop(1,'#e58974');
 rect(0,0,512,512,skin);
 for(let s of [-1,1]){
    c.save();c.translate(256,266);c.scale(s,1);
    let g=c.createRadialGradient(118,41,4,117,39,65);g.addColorStop(0,'#ff5e5445');g.addColorStop(1,'#f85e4800');
    oval(117,39,66,62,g);
    for(let i=0;i<3;i++)shape('M'+(112+i*10)+' 37 l-9 10','#b84b5259',2);
    shape('M23 -19 Q73 -63 146 -55 Q169 -47 174 -18 L132 -8 Q83 -21 23 -8Z','#e88969');
    shape('M22 -14 Q55 -49 147 -54 Q139 -63 99 -62 Q62 -60 22 -27Z','#1d1726');
    shape('M36 -32 Q70 -61 153 -61 Q87 -73 48 -48Z','#312439');
    shape('M39 -14 Q79 -36 143 -31 Q87 -42 52 -25Z','#9f4d43');
    c.restore()
 }
 shape('M248 281 Q251 301 243 322 L256 337 L233 328Z','#be6356');
 shape('M259 294 L267 320 L258 318Z','#fdd0a6');
 shape('M259 330 Q262 324 266 331Z','#713431');
 oval(253,317,2.5,2,'#ffe3bd');
 if(!actor){
 shape('M190 391 Q225 380 266 380 Q300 380 319 373 Q299 393 267 396 Q217 396 190 391Z','#a35347');
 shape('M194 391 Q230 384 264 384 Q302 384 314 378 Q295 391 266 392 Q216 393 194 391Z','#ffedd6');
 shape('M188 390 Q229 380 265 381 Q306 380 317 373 Q305 385 264 385 Q213 387 188 394Z','#4a2031');
 oval(190,391,3,3,'#371424');oval(317,374,3.6,3.6,'#441924');
 shape('M225 411 Q253 407 274 408 Q265 420 244 419Z','#df866a');
 }
 c.restore();
 c.drawImage(tex,0,0,512,512,0,512,512,512);
 for(let s of [-1,1]){
    c.save();c.translate(256,266);c.scale(s,1);c.lineCap='round';
    const border='M31 6 C55 -19 96 -24 143 -15 Q137 4 116 11 Q63 20 31 6Z';
    shape('M28 6 Q48 -31 137 -22 L155 -22 Q151 -12 146 -5 L55 12Z','#a4584c');
    shape(border,'#fff6e6');
    c.save();c.clip(new Path2D(border));
    let eye=c.createLinearGradient(0,-17,0,17);
    for(let [p,k] of [[0,'#1b1019'],[.4,'#602226'],[.66,'#a4421e'],[1,'#fda623']])eye.addColorStop(p,k);
    oval(81,-3,23.7,23.7,'#2d1622');oval(81,-2,20,22,eye);
    oval(81,-7,9,13,'#2c0e1c');
    shape('M28 4 Q55 -8 155 -5 L155 -32H28Z','#2e153d33');
    oval(70,-8,5.8,5.6,'#fffdf0');oval(78,-10,1.7,1.7,'white');
    oval(93,7,3.2,2.9,'#ffdc7b');oval(88,10,1.6,1.2,'#ffe7ac');
    c.restore();
    shape('M27 8 C41 -14 76 -26 121 -23 Q145 -22 159 -26 L148 -15 L143 -3 Q137 -9 131 -11 Q71 -27 27 8Z','#201421');
    shape('M126 -19 L155 -32 L142 -16Z','#221623');
    shape('M135 -8 Q134 6 113 10 L134 8 L147 -10Z','#351725');
    shape('M111 12 Q66 20 42 11 Q65 22 111 12Z','#61262e');
    shape('M110 17 L147 9 L129 15Z','#b4675f');
    c.translate(0,512);
    shape('M30 8 C69 8 89 12 136 3 L157 -3 L143 6 Q95 21 45 12Z','#251729');
    shape('M47 18 Q75 28 118 17 Q83 25 47 15Z','#9c4c3f');
    c.restore()
 }
 // Silk-screen for the curved back, cap badge and glove instrument panel.
 rect(512,0,512,512,'#211c38');
 for(let i=0;i<38;i++)shape('M 512 '+i*15+' l504 -152','#342644',3);
 c.save();c.beginPath();c.rect(512,0,512,512);c.clip();
 c.translate(537,21);c.transform(1,0,-.14,1,31,0);
 for(let i=0;i<3;i++)shape('M '+(i*32)+' 29 l-9 23 h17 l9 -23Z',i===0?'#ff5636':'#ffe7ae');
 label('H   U     /     R A D I O',111,52,27);
 shape('M 18 112 L54 75 H193 L222 106 V335 L186 369 H45 L18 340 Z','#fff8df');
 shape('M88 142 L98 130 H151 V301 L141 313 H88Z','#292240');
 shape('M246 75 H429 V131 L345 365 H266 L361 133 H246Z','#fff8df');
 shape('M 17 390 H342 L331 405 H17Z','#fc4930');
 shape('M 356 390 H425 L416 405 H346Z','#ffc644');
 label('S  H  A  N  G  H  A  I',21,447,25,'#ffa046',800);
 label('107.7',322,447,34);
 c.restore();
 rect(516,522,236,236,'#14192f');
 c.save();c.beginPath();c.rect(520,528,224,220);c.clip();
 for(let j=0;j<3;j++){
   let y=538+50*j;
   shape('M 520 '+y+' L621 '+(y+40)+' L739 '+(y-17)+' L711 '+(y+22)+' L623 '+(y+75)+' L538 '+(y+45)+'Z',['#fee6aa','#ffac2b','#ff4f34'][j])
 }
 label('FM 107.7',560,727,35);c.restore();
 rect(770,524,244,232,'#17192f');
 c.save();c.translate(890,636);c.lineCap='butt';
 for(let i=0;i<44;i++){
    let n=i%4===0;
    shape('M0 84 v'+(n?20:12),i<29?'#60fff1':'#fc6224',n?8:4);
    c.rotate(Math.PI*2/44)
 }
 c.rotate(-.11);label('07',-58,33,105,'#c3ffff');c.restore();
 rect(516,776,408,147,'#161a32');
 label('申 城 飞 索',529,847,62);label('D E L I V E R Y     S Q U A D',529,905,26,'#ffb862');
 rect(978,937,46,87,'#ffffff');
 if(lead===1)hostPrint(c,actor);
 if(actor)return tex;
 const paper=inks[lead]=new T.CanvasTexture(tex);paper.colorSpace=T.SRGBColorSpace;
 paper.anisotropy=4;return paper
}
