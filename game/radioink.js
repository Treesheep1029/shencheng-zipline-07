// White Dew's face is drawn in the UV space of her head. The lower half of
// the atlas carries the same expression with closed eyelids for the blink.
export function hostPrint(c,actor=false){
 const cream='#fff4dd',night='#14152d',shade='#341b2b';
 function paint(d,k,w=0){
    let o=new Path2D(d);
    if(w){c.strokeStyle=k;c.lineWidth=w;c.stroke(o)}
    else{c.fillStyle=k;c.fill(o)}
 }
 function oval(x,y,w,h,k,r=0){
    c.beginPath();c.ellipse(x,y,w,h,r,0,2*Math.PI);c.fillStyle=k;c.fill()
 }
 function ramp(y,h,...s){
    let g=c.createLinearGradient(0,y,0,y+h);
    s.forEach((k,i)=>g.addColorStop(i/(s.length-1),k));return g
 }
 function text(value,x,y,px,k){
    c.fillStyle=k;c.font='950 '+px+'px "Arial Black","Avenir Next","PingFang SC",sans-serif';c.fillText(value,x,y)
 }
 function eyes(shut){
    c.save();c.translate(256,268+512*shut);
    c.lineJoin='round';c.lineCap='round';
    for(let side of [-1,1]){
       c.save();c.scale(side,1);
       let g=c.createRadialGradient(115,38,3,114,39,61);g.addColorStop(0,'#ff746580');g.addColorStop(1,'#ff756600');
       oval(114,39,62,57,g);
       for(let j=0;j<4;j++)paint('M'+(98+j*11)+' '+(39-1.45*j)+'l-6.7 8','#ba57598c',1.7);
       // The thin teal cast under the bangs is part of the coloured ink.
       paint('M20 -44 Q57 -80 117 -64 L146 -44 Q81 -61 21 -37Z','#de816c6c');
       paint('M22 -44 Q73 -83 143 -58 Q85 -72 26 -38Z','#3e2834');
       paint('M35 -48 Q91 -76 136 -61 Q74 -69 35 -43Z','#255052');
       paint('M34 -24 Q72 -48 128 -37 Q70 -42 40 -20Z','#ac5d52');
       if(!shut){
          let edge='M27 7 Q65 -35 139 -18 Q143 17 102 23 Q55 26 27 7Z';
          paint('M21 10 Q44 -39 138 -31 L166 -25 Q154 -19 147 -4 L135 8 Q104 -7 48 11Z','#cc705b');
          paint(edge,ramp(-21,37,'#ada8bd','#ffefe7','#fffcef'));
          c.save();c.clip(new Path2D(edge));
          let iris=ramp(-31,55,'#270f26','#57212d','#853126','#d76630','#ffb74a');
          oval(78,-2,30,31,'#37152c');oval(78,-1,26.7,28,iris);
          paint('M57 2Q80 18 101 -2 Q97 27 76 26 Q59 20 57 2Z','#f797393b');
          oval(78,-6,12.2,17.8,'#2b0f21');
          paint('M35 -5 Q97 -12 135 -3 L137 -36 L31 -33Z','#120b283c');
          paint('M60 10 Q73 21 89 12 Q75 27 60 10','#ffc867');
          for(let j=0;j<6;j++){
             let a=.17+j*.491;
             oval(78+22*Math.cos(a),21*Math.sin(a),1.1,2.9,'#ffca8e80',a-1.6)
          }
          oval(67,-10,7,6.2,'#fffbea');oval(61,-4,2,2,'#fee6d1');
          oval(85,6,2.14,2.34,'#fff8d8');oval(93,10,4.14,2.65,'#ffda8d',-.37);
          oval(94,-14,3.32,1.9,'#288799');
          c.restore();
          let liner='M22 11 Q55 -34 106 -28 Q139 -27 163 -41 L149 -24 L166 -29 Q146 -15 139 -1 Q139 -16 124 -16 Q60 -26 22 11Z';
          paint(liner,'#251622');
          paint('M100 -23 Q136 -32 139 -45 L134 -27 Q148 -33 154 -44 L145 -22Z','#271322');
          paint('M134 -22 Q151 -16 171 -21 L148 -10 L157 -6 L138 -5Z','#311325');
          paint('M139 -10 Q137 18 99 24 Q123 21 132 11 L146 9 L137 5 L148 1 L138 1Z','#391925');
          paint('M43 17 Q65 31 99 24 Q72 27 43 17Z','#843645');
          paint('M125 18 L137 21 L128 15 M132 14 L146 14 L135 10Z',shade);
          paint('M76 -25 Q98 -30 119 -26 Q95 -27 81 -23Z','#69404a');
       }else{
          paint('M27 12 Q71 2 120 7 L149 12 Q86 9 27 17Z','#99484c');
          paint('M24 11 Q89 16 144 0 L159 -13 L151 -1 L170 -8 L151 8 L157 11 L135 13 Q72 29 24 11Z','#331329');
          paint('M51 21 Q89 29 122 14 Q91 32 51 21Z','#a25c56')
       }
       c.restore()
    }
    c.restore()
 }
 for(let shut=0;shut<2;shut++){
   c.save();c.translate(0,512*shut);c.beginPath();c.rect(0,0,512,512);c.clip();
   c.fillStyle=ramp(90,395,'#c17868','#eea283','#ffc99e','#ffc09a','#ffcea3','#ffa889');c.fillRect(0,0,512,512);
   paint('M247 295 Q249 323 244 325 L255 333 L240 328Z','#d77e6c');
   paint('M258 332 Q264 335 267 327Z','#9f5647');
   oval(253,318,4,2.3,'#ffede1');
   if(!actor){
   paint('M196 385 Q235 379 261 380 Q285 380 312 372 Q274 407 224 391Z','#eb7a68');
   paint('M198 384 Q249 387 311 373 Q306 380 275 388 Q230 396 198 384Z','#983a44');
   paint('M203 384 Q269 388 307 374 Q292 388 256 389 Q217 391 203 384Z','#fffaf0');
   paint('M190 381 Q248 387 315 372 Q270 391 196 385Z','#591f37');
   oval(311,374,3.2,3.6,'#661f38');oval(195,383,2.8,2.8,'#742538');
   paint('M234 400 Q254 397 278 398 Q264 409 238 405Z','#da7066');
   oval(255,400,8.7,1.5,'#fff3db');
   }
   c.restore();eyes(shut)
 }
 // A little broadcast receiver is sewn into the jacket.
 c.save();c.translate(512,0);
 c.fillStyle=night;c.fillRect(0,0,512,512);
 c.fillStyle='#273052';c.fillRect(12,15,489,477);
 c.fillStyle='#101835';c.fillRect(23,26,467,453);
 c.translate(33,43);
 c.fillStyle='#ff8139';c.fillRect(0,0,169,58);text('ON AIR',14,44,41,'#22132a');
 text('B  A  I    L  U',222,49,33,cream);
 for(let j=0;j<34;j++){
     let x=13.21*j,l=18+11*Math.sin(.42*j)+42*Math.pow(.5+.5*Math.cos(.243*j),3)*Math.abs(Math.sin(1.245*j+.8));
     c.fillStyle=(j>23&&j<28)?'#ff7423':j%3===0?cream:'#35efd6';c.fillRect(x,148-l,9,l*2)
 }
 text('107.7',0,341,138,cream);
 text('M I D N I G H T     F M',4,405,34,'#55f7e5');
 c.restore();
 c.fillStyle=night;c.fillRect(516,776,408,147);
 text('午 夜 电 台',534,847,62,cream);text('O N   A I R    /    F M   1 0 7 . 7',536,896,26,'#64f9e3');
}
