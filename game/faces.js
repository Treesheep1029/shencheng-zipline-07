import * as T from 'three';
import {style} from './look';
let material=null;
const schemes=[
 ['#231d37','#914933','#f8a334'],['#432034','#9c4625','#ffae45'],['#14233a','#235778','#6adde3'],
 ['#302449','#773a5b','#f0909f'],['#211723','#664949','#cf8b42'],['#342644','#64569b','#66d4e8'],
 ['#291927','#543633','#c18655'],['#14243b','#137a7c','#64ffbc'],['#352433','#59376f','#dba0ff'],
 ['#3d1d41','#7e4276','#eac5e9'],['#241c3e','#27507a','#79b9ff'],['#572335','#9e4636','#fbd564']
];
function facePrint(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=2048;
 const pen=canvas.getContext('2d');
 pen.fillStyle='#fff';pen.fillRect(0,0,2048,2048);
 const oval=(x,y,w,h,c)=>{pen.beginPath();pen.ellipse(x,y,w,h,0,0,Math.PI*2);pen.fillStyle=c;pen.fill()};
 const ink=(d,c,w)=>{let p=new Path2D(d);if(w){pen.strokeStyle=c;pen.lineWidth=w;pen.stroke(p)}else{pen.fillStyle=c;pen.fill(p)}};
 const tint=(x,y,r,c)=>{
    let g=pen.createRadialGradient(x,y,4,x,y,r);g.addColorStop(0,c+'82');g.addColorStop(1,c+'00');oval(x,y,r,r,g)
 };
 for(let i=0;i<12;i++)for(let blink of [0,1]){
    let row=i>>2,x=i%4,f=i%2,slim=i===9||i===8||i===6;
    let [dark,mid,shine]=schemes[i];
    pen.save();pen.translate(512*x,row*336+1024*blink);pen.scale(1,336/512);
    pen.beginPath();pen.rect(0,0,512,512);pen.clip();
    let skin=pen.createLinearGradient(0,23,0,511);
    skin.addColorStop(0,'#b1635d');skin.addColorStop(.33,'#ffac8e');skin.addColorStop(.453,f?'#ffdfbe':'#ffd3a7');skin.addColorStop(.631,'#ffbea4');skin.addColorStop(.78,'#ffcfad');skin.addColorStop(1,'#eba18b');
    pen.fillStyle=skin;pen.fillRect(0,0,512,512);
    for(let s of [-1,1]){
       pen.save();pen.translate(256,266);pen.scale(s,1);
       tint(119,42,69,'#fa625d');
       if(f)for(let j=0;j<3;j++)ink('M'+(103+j*10)+' 39 l-5 10','#d05a5a66',2.5);
       let eyebrow=f?'M25 -45 Q72 -88 142 -69 Q58 -84 27 -38Z':'M23 -34 Q77 -72 144 -63 Q103 -81 24 -56Z';
       pen.translate(0,(i%3-1)*4);
       ink(eyebrow,dark);ink('M35 -22 Q85 -53 142 -40 Q91 -49 36 -17Z','#a8473f');
       if(!blink){
          pen.scale(1,slim?.711:f?1.17:.968);
          const outline=f?'M26 8 Q66 -43 147 -23 Q129 7 98 19 Q48 23 26 8Z':'M27 2 Q69 -36 139 -18 Q130 8 97 12 Q41 17 27 2Z';
          ink(outline,'#fff4e3');pen.save();pen.clip(new Path2D(outline));
          let iris=pen.createLinearGradient(0,-24,0,21);
          iris.addColorStop(0,dark);iris.addColorStop(.31,dark);iris.addColorStop(.57,mid);iris.addColorStop(1,shine);
          oval(79,-3,f?27:24,29,dark);
          oval(79,-4,f?23:20,26,iris);
          oval(79,-9,10,16,'#261727');
          ink('M37 -2 Q97 -14 145 -6 L145 -40 H37Z','#21122c54');
          oval(70,-11,5.8,5.4,'white');oval(78,-13,2.4,2.1,'#fff');
          oval(91,7,4.6,3.1,'#fff4d1');oval(86,12,2.2,1.9,'white');
          pen.restore();
          ink(f?'M23 11 C48 -21 78 -35 119 -33 L154 -38 L143 -29 L166 -34 L141 -13 Q119 -23 105 -22 Q56 -21 23 11Z':'M23 6 C33 -14 84 -37 148 -28 L136 -12 Q76 -26 23 6Z','#25142b');
          ink(f?'M133 -13 L151 -19 L133 1 L119 5Z':'M132 -14 L142 -18 L132 4 L122 6Z','#382030');
          ink(f?'M47 16 Q68 23 112 14 Q79 26 47 16Z':'M51 12 Q73 16 111 11 Q79 20 51 12Z','#72424a');
       }else{
          ink('M29 9 Q70 26 135 4 L155 -3 L143 7 Q78 34 29 9Z',dark);
          ink('M108 9 L155 -6 L137 12Z',dark)
       }
       pen.restore()
    }
    ink('M252 290 Q251 312 243 326 L258 334 L237 329Z','#c26d5e');ink('M254 314 L258 321 L251 320Z','#ffebc4');
    oval(258,332,2.1,1.9,'#72373c');
    if(i===9)oval(389,312,4.3,4.5,'#481e39');
    if(i===6){
       ink('M115 368 Q166 408 192 401 L216 414 L259 397 L313 409 L385 381 L425 329 L438 499 H116Z','#432733');
       ink('M188 377 Q206 351 243 355 Q253 371 282 353 Q319 359 326 380 L265 366Z','#432733')
    }
    const smile=i%3===1;
    if(smile){
       ink('M199 381 Q254 391 316 371 Q274 427 223 402Z','#8d433e');
       ink('M228 397 Q256 385 282 395 Q255 410 228 397Z','#d86a60');
       ink('M204 381 Q265 386 313 374 Q285 387 218 389Z','#fff4dd')
    }
    ink(smile?'M197 380 Q256 389 317 371 Q284 387 208 385Z':'M206 388 Q267 388 302 379 Q274 393 216 392Z','#70303c');
    if(f){ink('M236 407 Q271 405 282 400 Q258 417 236 407Z','#dd745b');oval(255,411,7,2,'#fde4ca')}
    pen.restore()
 }
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
export function civilianInk(){
 if(!material)material=style(new T.MeshLambertMaterial({map:facePrint(),side:T.DoubleSide,vertexColors:true}),'actor');
 return material
}
export function complexion(o){
 const i=o.portrait;
 return ([x,y,z])=>[256*(i%4)+128-x,168*Math.floor(i/4)+(1780-y)*.65625]
}
