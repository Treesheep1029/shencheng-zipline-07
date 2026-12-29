import * as T from 'three';
import {Batch} from './scenery';
import {shell,lacquer,lamps} from './dingkit';
const {milk,bone,rim,gilt,iron,tyre,chrome,case:jade,oak}=shell;
const {sin,cos,PI}=Math;

// The same rounded carriage in still water or a hundred metres away.
// Glass and the silhouettes beyond it are one opaque layer in this pass.
// Overhead poles, wheels' contact patch and stop alignment stay continuous.
export function distant17(){
   const frame=new T.Group(),b=new Batch(),glow=new Batch();
   const edge=(w,d,y,r=.426)=>{
      let v=[];
      for(let i=0;i<4;i++){
          let x=(w-r)*([0,3].includes(i)?1:-1),z=(d-r)*(i<2?1:-1);
          for(let k=0;k<4;k++){
             let a=(i+k/3)*PI*.5;v.push([x+r*cos(a),y,z+r*sin(a)])
          }
      }
      return v
   };
   let p=edge(1.194,4.966,.265);
   const ribbon=(w,d,y,c)=>{
       let q=edge(w,d,y);
       for(let i=0,j=q.length-1;i<q.length;j=i++)b.face(p[j],p[i],q[i],q[j],c);
       p=q
   };
   for(let i=1;i<p.length-1;i++)b.face(p[0],p[i],p[i+1],null,tyre);
   ribbon(1.234,5.069,.404,bone);
   ribbon(1.22,5.034,1.327,jade);
   ribbon(1.249,5.061,1.39,gilt);
   ribbon(1.209,5.046,1.497,milk);
   ribbon(1.2,4.994,2.615,0x335363);
   ribbon(1.229,5.041,2.696,rim);
   ribbon(1.207,5.018,2.753,gilt);
   ribbon(1.125,4.971,3.052,milk);
   ribbon(.926,4.761,3.225,bone);
   for(let i=1;i<p.length-1;i++)b.face(p[0],p[i+1],p[i],null,bone);
   for(const s of [1,-1]){
       for(let j=0;j<=9;j++){
          let z=-4.55+j*1.011;
          b.box(s*1.207,2.054,z,.073,1.141,.088,milk);
          if(j===9)continue;
          const side=(a,y,x=1.214)=>[s*x,y,a];
          b.face(side(z+.047,2.602),side(z+.941,2.602),side(z+.941,1.976),side(z+.047,1.914),j%3?0xc88954:0xf1ad67);
          glow.face(side(z+.058,2.584,1.22),side(z+.955,2.584,1.22),side(z+.955,2.438,1.22),side(z+.058,2.438,1.22),0xffcc7a);
          b.box(s*1.213,2.274,z+.5,.031,.039,.974,iron);
          if(j%3!==2)b.box(s*1.228,1.865,z+.479,.038,.37,.274,0x403637);
       }
       for(let k of [1,-1]){
          let z=k*2.693;
          b.rod(1.032*s,.452,z,1.263*s,.452,z,.51,.47,tyre,12);
          b.rod(1.265*s,.452,z,1.279*s,.452,z,.278,.225,chrome,8);
          b.rod(1.28*s,.452,z,1.297*s,.452,z,.118,.082,rim,8)
       }
       for(let x of [-.837,0,.837])b.box(x,2.052,s*5.013,.067,1.22,.049,bone);
       b.box(0,.486,5.146*s,2.32,.134,.211,bone);
       b.box(0,2.949,5.017*s,.866,.497,.183,iron);
       for(let k of [-1,1]){
         const r=s<0?.191:.105;
         glow.rod(k*.772,.834,s*5.047,k*.772,.834,s*5.214,r,r,s<0?0xffedb7:0xff3621,9)
       }
       glow.box(-.16,2.946,5.119*s,.064,.297,.036,0xffdf95);
       glow.box(.115,3.047,5.119*s,.212,.056,.036,0xffdf95);
       glow.box(.122,2.929,5.119*s,.065,.263,.036,0xffdf95)
   }
   for(let z of [-3.856,1.437]){
     b.box(1.252,1.407,z,.05,2.369,1.14,oak);
     for(let k of [1,-1])b.box(1.291,1.875,z+.287*k,.038,1.157,.443,rim)
   }
   frame.add(b.mesh(lacquer),glow.mesh(lamps,false));return frame
}
