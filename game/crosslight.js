// The two signal heads are part of the same street batches as their posts.
// Vertex colours on the displays select the axis and the signal program.
import {streetPiece} from './sightline';
import {plazaAt} from './walkclock';
const steel=0x3c4558,foot=0x637587,rim=0xa5bdc3,coal=0x111828;
function signalHead(k,x,z,sign,horizontal,scramble){
   const b=k.b,display=k.batch('signal'),accent=scramble?0xffba47:rim;
   const map=(u,y,v)=>horizontal?[x+v,y,z+sign*u]:[x+sign*u,y,z+v];
   function box(u,y,v,w,h,d,c){
      b.box(...map(u,y,v),horizontal?d:w,h,horizontal?w:d,c)
   }
   const tag=(horizontal?0xfe0011:0x180011)+(scramble?0x00ff00:0);
   function screen(u,y,v,w,h){
      const l=u-w*.5,r=u+w*.5,t=y+h*.5,d=y-h*.5;
      display.face(map(l,t,v),map(r,t,v),map(r,d,v),map(l,d,v),tag)
   }
   if(!horizontal){
      box(0,3.148,0,.188,6.248,.188,steel);
      box(0,.236,0,.39,.46,.39,foot);
      box(0,.963,0,.222,1.17,.222,steel);
      for(let i=0;i<3;i++)box(0,.641+i*.377,0,.232,.134,.232,accent);
      box(0,2.578,0,.584,.864,.584,coal);
      box(0,3.039,0,.663,.073,.663,foot);
      box(0,6.181,0,.309,.332,.309,foot)
   }
   // Two straight masts, a tie rod, sun visors and a double-sided clock.
   box(3.29,5.68,0,6.67,.139,.171,steel);
   b.rod(...map(.06,6.188,0),...map(3.34,5.718,0),.042,.042,foot,4);
   box(5.36,5.794,0,3.164,.862,.363,coal);
   box(5.36,6.224,0,3.246,.066,.615,steel);
   box(5.36,5.371,0,3.183,.049,.388,accent);
   for(let side of [-1,1]){
      screen(5.36,5.794,side*.189,3.088,.78);
      screen(0,2.578,side*.301,.528,.788)
   }
}
export function trafficLights(k,i,j,x,z,sign){
   if((i+j)%2!==0)return;
   const icon=!!plazaAt(i,j);
   streetPiece(k,x,z,sign*9,6.29,signalHead,sign,false,icon);
   streetPiece(k,x,z,sign*10,6.29,signalHead,sign,true,icon);
   k.solid(x,z,.28,.28,6.29,0,{pole:true})
}

// Nine petals at the junction of the two diagonal stripes. Flush amber
// studs travel out from the centre while the crossing is open.
export function flowerCrossing(k,i,j,x,z){
   if(!plazaAt(i,j))return;
   const stripe=k.batch('stripe'),led=k.batch('signal'),light=0x11ff18;
   const {PI,sin,cos}=Math,cream=0xfff1c9,ivory=0xecece4,amber=0xf5ab52;
   const point=(a,d,f,y=.039)=>[x+cos(a)*d-sin(a)*f,y,z+sin(a)*d+cos(a)*f];
   for(let m=0;m<4;m++){
      const a=PI/4+m*PI/2,pt=(d,f)=>point(a,d,f);
      for(let j=0;j<9;j++){
         let r=2.92+j*1.062;
         for(let side of [-1,1]){
            const lo=side*.139,hi=side*1.381;
            stripe.face(pt(r,lo),pt(r+.417,lo),pt(r+.417,hi),pt(r,hi),ivory);
            const q=side*1.587;
            stripe.face(pt(r-.214,q),pt(r+.671,q),pt(r+.671,q+side*.076),pt(r-.214,q+side*.076),cream);
            let d=r+.587;
            if(side>0)led.face(pt(d,-.079),pt(d+.211,-.079),pt(d+.211,.079),pt(d,.079),light);
            led.face(pt(d-.018,q),pt(d+.086,q),pt(d+.086,q+.079*side),pt(d-.018,q+.079*side),light)
         }
      }
   }
   const tick=PI/36;
   for(let m=0;m<72;m++){
      const a=tick*m,b=tick*(m+.93);
      const band=(mat,v,w,shade)=>mat.face(point(a,v,0),point(b,v,0),point(b,w,0),point(a,w,0),shade);
      band(stripe,2.322,2.397,cream);
      band(led,2.476,2.584,light);
      band(stripe,.277,.421,amber)
   }
   for(let m=0;m<9;m++){
      let a=m*PI*2/9+PI/18;
      const leaf=(n,side)=>{
         const t=n/9,w=.467*sin(PI*t)**.698*t**.267;
         return point(a,.472+t*1.713,.311*sin(PI*t*.761)*t+w*side)
      };
      for(let n=0;n<9;n++){
         stripe.face(leaf(n,-1),leaf(n+1,-1),leaf(n+1,-.08),leaf(n,-.08),cream);
         stripe.face(leaf(n,.043),leaf(n+1,.043),leaf(n+1,1),leaf(n,1),ivory);
         led.face(leaf(n,-.081),leaf(n+1,-.081),leaf(n+1,.043),leaf(n,.043),light)
      }
   }
}
