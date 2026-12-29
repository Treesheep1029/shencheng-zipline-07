import {Kit,halo,panel,mat} from './atelier';
import {lit} from './scenery';
import {style} from './look';
import {skyShape} from './yunLayout';
const {cos,sin,PI,abs}=Math;
export const tile=0x264357,deep=0x173045,bronze=0x986346,edge=0xffc76b,gilt=0xffedac,ice=0x86fff2,jade=0x128c8c,ivory=0xffefd5,ink=0x312337;
export function plated(k){return k.batch('brasswork')}
export function localKit(b,seed,solids){
  for(let role of ['clinker','brasswork','rooflines','cloudpave'])if(!mat[role])mat[role]=style(lit.clone(),role);
  let k=new Kit(0,0,seed,solids);
  k.g.position.set(b.x,b.y,b.z);k.g.rotation.y=b.yaw;
  k.block=b;
  k.hit=(...args)=>skyShape(solids,b,...args);
  k.pin=(x,y,z)=>k.hit(x,y-.4,z,.2,.4,.2,{anchorOnly:true,rail:true});
  return k
}
export function swag(b,start,end,sag,r,c,count=9,eye=null){
   let p=start;
   for(let i=1;i<=count;i++){
      let t=i/count,q=start.map((v,j)=>v+(end[j]-v)*t-(j===1?4*t*(1-t)*sag:0));
      b.rod(...p,...q,r,r,c,4);if(i!==count)eye?.(q,i);p=q
   }
}
export function slice(b,x,y,z,r1,r2,a,c,color,n=8,dir='z',tall=1){
   function f(r,t){
      let u=r*cos(t),v=tall*r*sin(t);
      return dir==='z'?[x+u,y+v,z]:dir==='x'?[x,y+v,z+u]:[x+u,y,z+v]
   }
   for(let i=0;i<n;i++){
      let p=a+(c-a)*i/n,q=a+(c-a)*(i+1)/n;
      b.face(f(r1,p),f(r2,p),f(r2,q),r1?f(r1,q):null,color)
   }
}
// Floating piers have an arcade of bronze fans and stone struts below the
// normal pedestrian surface. Bridge the square outer rim to two rocky rings.
function keel(k,w,d,small){
   const {r,b,gl}=k,{i}=k.block,g=plated(k);
   const base=small?-1.1:-1.58,scale=small?.45:1;
   b.box(0,base*.5-.063,0,w+.007,-base-.078,d+.007,0x576887);
   b.box(0,base+.064,0,w+.27,.31,d+.27,deep);
   g.box(0,base+.31,0,w+.321,.074,d+.321,edge);
   b.box(0,-.396,0,w+.21,.461,d+.21,0x247581);
   gl.box(0,-.626,0,w+.236,.073,d+.236,i%2?gilt:ice);
   g.box(0,-.171,0,w+.33,.182,d+.33,edge);
   let rock=[0x50546d,0x3a4961,0x787796,0x4f6684,0x313a54,0x303951,0x3f506a];
   let sides=small?16:40,s1=[],s2=[],s3=[];
   for(let j=0;j<sides;j++){
      let a=2*PI*j/sides+PI*.25,x=cos(a)*.5,z=sin(a)*.5,amp=.987/Math.max(abs(cos(a)),abs(sin(a)));
      s1.push([w*x*amp,base,d*z*amp]);
      s2.push([w*x*(.65+r()*.38),base-scale*(4+r()*5),d*z*(.72+r()*.27)]);
      s3.push([w*x*(.25+r()*.169),base-scale*(7+r()*6),d*z*(.23+r()*.26)])
   }
   for(let j=0;j<sides;j++){
      let next=(j+1)%sides;
      for(let [from,to] of [[s1,s2],[s2,s3]]){
         let hue=()=>rock[Math.floor(r()*rock.length)],l=from[j],p=from[next],q=to[j],e=to[next];
         b.face(l,p,q,null,hue());b.face(p,e,q,null,hue());
         if(j%4===0){
            g.rod(...l,...q,.14,.086,bronze,5);
            gl.rod(l[0]+.15,l[1],l[2],q[0]+.15,q[1],q[2],.044,.029,j%8?gilt:ice,3)
         }
      }
      b.face(s3[j],s3[next],[0,base-scale*16,0],null,rock[j%rock.length]);
      if(j%3!==1){
         let [x,y,z]=s2[j],wide=scale*(.72+r()*3.7),drop=y-scale*(1.64+r()*6.6);
         b.rod(x,y+2*scale,z,x,drop,z,wide,.13,rock,5);
         if(j%3===0){
           let l=drop-1-r()*5;
           g.rod(x,drop,z,x,l,z,.052,.028,edge,4);
           gl.rod(x,l,z,x,l-.81*scale,z,.01,.37*scale,ice,5);
           gl.rod(x,l-.81*scale,z,x,l-1.7*scale,z,.37*scale,.001,gilt,5)
         }
      }
   }
   if(!small){
      k.hit(0,-6.6,0,w*.76,5.1,d*.72,{detail:true});
      k.hit(0,-11.4,0,w*.44,4.8,d*.45,{detail:true})
   }
}
// Wet pale sandstone. Mark the last safe paving stone and the three doors.
function promenade(k,w,d,small){
   const {gl,block}=k,slab=k.batch('cloudpave'),g=plated(k);
   panel(slab,0,0,w,d,0xcebca9,0);
   for(let s of [-1,1]){
      for(let [of,t,col] of [[.16,.25,deep],[.36,.096,edge],[.68,.43,jade],[.914,.036,edge],[1.16,.069,bronze]]){
          panel(g,0,s*(d/2-of),w-2*of,t,col,.009);
          panel(g,s*(w/2-of),0,t,d-2*of+t,col,.011)
      }
   }
   if(small)return;
   for(let [z,c,h] of [[18.31,0x56627b,1.95],[17.27,ivory,.096],[19.42,bronze,.18],[14.69,bronze,.042],[8.33,bronze,.068],[8.49,jade,.105]]){
      panel(slab,0,z,w-2.67,h,c,.008)
   }
   for(let s of [-1,1]){
      for(let [x,t,col] of [[3.3,.15,deep],[3.58,.1,edge],[4.38,.041,bronze],[4.53,.055,bronze]]){
         panel(g,s*x,-2.95,t,32.79,col,.018)
      }
      for(let i=0;i<16;i++){
         let x=(i+.5)*(w-2.825)/32;
         panel(g,s*x,19.088,.476,.17,edge,.022)
      }
      for(let i=1;i<7;i++)panel(gl,s*(1.26+i*.66),19.87,.27,.113,gilt,.018)
   }
   for(let x of [-4.22,0,4.22]){
      for(let i=-1;i<=1;i++){
         let z=18.267+.391*i;
         for(let s of [-1,1])gl.face([x,.024,z+.176],[x+s*.429,.024,z-.069],[x+s*.429,.024,z-.168],[x,.024,z+.077],x?gilt:ice)
      }
   }
   for(let [R,n,c] of [[2.657,.035,edge],[2.57,.04,deep],[2.272,.11,jade],[2.132,.04,edge],[1.019,.092,edge],[.93,.061,deep]]){
      halo(g,0,.021,11.32,R,n,c,48)
   }
   for(let i=0;i<32;i++){
      let a=i*PI/16;
      slice(g,0,.021,11.32,i%4===0?1.39:1.82,2.03,a-.017,a+.017,i%4===0?deep:bronze,2,'y')
   }
   for(let s of [-1,1]){
      let pts=[[0,.42],[s*.86,-.26],[s*.26,-.155],[0,-.491],[s*.042,-.06]].map(([u,v])=>[u,.023,11.32+v]);
      g.face(pts[0],pts[1],pts[2],pts[4],jade);g.face(pts[2],pts[3],pts[4],null,edge)
   }
   for(let i=0;i<9;i++){
      let z=-17.17+2.934*i;
      for(let s of [-1,1]){
         panel(g,2.996*s,z,.13,1.024,block.hue,.012);
         slice(g,2.996*s,.013,z+.632,.02,.132,0,PI*2,edge,5,'y')
      }
   }
}
function ivy(k,w,d,small){
   let {b,gl,r}=k,leaf=k.leaf;
   for(let i=0;i<(small?8:31);i++){
      let side=i%2?1:-1,h=i%4<2,x=h?(r()-.5)*w:side*(w*.5+.2),z=h?side*(d*.5+.241):(r()-.5)*d;
      if(h&&side>0&&abs(x)<7)continue;
      let n=3+Math.floor(r()*8);
      let colors=[0x557646,0x91a346,0xdad15a,0x176954,0x59a553,0x279574];
      let last=[x,.19,z];
      for(let j=0;j<n;j++){
         let tip=[x+.22*sin(j+3*i),-.46*j-.17,z+.23*cos(.67*j+i)];
         b.rod(...last,...tip,.047,.036,0x5b5841,3);
         const [u,y,v]=tip;
         let hue=colors[Math.floor(r()*6)];
         for(let s of [-1,1]){
            let a=.27*s,q=.23+.34*r();
            leaf.face([u,y+.19,v],[u+a,y+.01,v+.19],[u+2*a,y-q,v-.154],[u-.111,y-.172,v-.22],hue)
         }
         if(j%4===1)gl.rod(u,y,v,u,y-.21,v,.105,.055,gilt,4);
         last=tip
      }
   }
}
export function pier(k,small=false){
   let {w,d}=k.block;
   keel(k,w,d,small);promenade(k,w,d,small);ivy(k,w,d,small);
   k.hit(0,small?-1.1:-1.58,0,w,small?1.1:1.58,d,{roof:true,skyPier:true})
}
