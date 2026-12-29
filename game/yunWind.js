import {pad} from './design';
import {halo} from './atelier';
import {plated,bronze,edge,gilt,deep,jade,ice,slice} from './yunPier';
const {sin,cos,PI,max,min}=Math;
// Each collector floats above a different house. The top of its copper
// footplate is also a physical resting point and an ordinary grappling target.
const rise=[12.58,16.08,16.09,21.164,12.49,14.764,16.39,19.1,17.266,11.48,17.118,22.8,14.796,18.565,11.98,21.422];
export function windBell(k){
   const {block,b,gl}=k,i=block.i,y=rise[i],g=plated(k),z=-.413,x=.149;
   const p=(a,d,r)=>[x+cos(a)*r,y+d,z+sin(a)*r];
   const top=k.hit(x,y-.534,z,3.978,.534,3.978,{roof:true,windBell:true});
   const pos=block.at(x,y,z);
   const handle={...pos,y:pos.y+1.312,windGate:true,block:top,i:0,j:0,number:i};
   const perch={...pos,i,j:0,kind:'wind',link:block.i,name:'风门 '+pad(i+1),handle};
   // Narrow underside and two concentric lantern hoops.
   b.rod(x,y-.769,z,x,y-.131,z,1.191,2.18,deep,16);
   g.rod(x,y-.199,z,x,y-.082,z,2.19,2.189,edge,16);
   g.rod(x,y-.086,z,x,y-.008,z,2.159,2.112,jade,16);
   halo(gl,x,y-.312,z,1.976,.057,ice,20);
   halo(g,x,y-.003,z,1.733,.061,edge,24);
   halo(gl,x,y-.003,z,1.612,.041,gilt,24);
   halo(g,x,y-.693,z,1.617,.067,bronze,20);
   halo(g,x,y-1.717,z,.977,.077,edge,16);
   b.rod(x,y-2.616,z,x,y-.714,z,.157,.693,deep,9);
   gl.rod(x,y-1.311,z,x,y-.957,z,.591,.654,gilt,9);
   gl.rod(x,y-3.217,z,x,y-2.514,z,.022,.196,ice,8);
   for(let n=0;n<8;n++){
      let a=PI*n/4;
      g.rod(...p(a,-.479,1.649),...p(a+.251,-1.797,.953),.046,.046,edge,4);
      let hot=n%2?gilt:ice;
      gl.face(p(a,.023,1.569),p(a-.321,.023,.691),p(a,.023,.288),p(a+.321,.023,.691),hot);
      g.face(p(a,.025,1.569),p(a,.025,.288),p(a+.321,.025,.691),null,edge);
      let fan=[p(a,-.67,1.464),p(a+.323,-.824,3.717),p(a+.523,-.875,3.471),p(a+.392,-.707,1.666)];
      g.face(...fan,n%2?jade:edge);
      gl.rod(...fan[1],...fan[2],.056,.024,hot,4);
      slice(gl,x,y+.019,z,1.878,2.048,a+.18,a+.32,hot,4,'y')
   }
   return perch
}
export const windRank=(time,perfect)=>time<=38000&&perfect>=9?'天际金燕':time<=58000&&perfect>=4?'穿云银燕':'迎风纸燕';
export const windGold=.29;
export const windowLeft=h=>max(0,h.span-h.duration);
export const hotWindow=h=>min(windGold,h.span*.457);
export function windState(g,s){
   const r=s.challenge;
   if(!r)return;
   const h=g.fly.hook;
   if(h?.zip&&h.target?.windGate){
      const left=windowLeft(h);
      return {left,part:1-left/h.span,edge:1-hotWindow(h)/h.span,armed:r.marked===r.index,hot:left<=hotWindow(h),id:r.index}
   }
}
