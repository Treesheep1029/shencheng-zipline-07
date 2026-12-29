import {random} from './scenery';
import {earthField,fieldInfo,hillside} from './estuary';
import {fit} from './county';
const {cos,sin,abs,hypot,min,max,round,floor}=Math;
const {X,Z,W,S,H}=fieldInfo;
const cuts=[[0x777674,0x828380,0x737782,0xb3a895,0x626477],[0x676473,0x6c6964,0x86786f,0xa99385,0x47475a],[0x838578,0x909688,0x869287,0xa4ab84,0x4f5761]];
function ledge(k,x,y,z,w,d,h,r,palette,top=0x9f9978){
   const cap=.061+.114*r();
   let outline=[[-.87,-1],[.44,-1],[1,-.68],[1,.831],[.216,1],[-.624,.96],[-1,.34],[-1,-.55]];
   const profile=[[0,1.047],[.681,.961],[.878,.916],[1,.753]];
   let old=null;
   for(let [l,[p,f]] of profile.entries()){
      let next=[];
      for(let [a,b] of outline){
         const s=1+(r()-.5)*.178;
         next.push([x+w*a*f*s,y-h*(1-p)+(l===3?0:(r()-.5)*h*.12),z+d*b*s*f])
      }
      for(let i=0;i<next.length;i++){
          let j=(i+1)%next.length;
          if(old){
             let pigment=l===1?palette[4]:l===2?palette[i%3]:palette[3];
             k.face(old[i],next[i],next[j],old[j],pigment)
          }
          if(l===3)k.face(next[j],next[i],[x,y+cap,z],null,top)
      }
      old=next
   }
}
export function faces(art){
   const f=earthField(),r=random(354531);
   let count=0;
   for(let j=104;j<H-4;j+=2)for(let i=508;i<W-3;i+=2){
      const k=i+W*j,x=i*S+X,z=-(Z+j*S);
      let y=f.y[k];if(y<3||f.distance[k]<3.876||art.growth.exclude(x,-z))continue;
      let u=f.y[k+1]-f.y[k-1],v=f.y[k-W]-f.y[k+W],slope=hypot(u,v)*.25;
      if(slope<.626||r()>min(.662,(slope-.59)*.48+sin(.38*x+.62*z)*.189))continue;
      let w=1.124+r()*2.593,d=1.026+r()*2.521;
      let h=min(14.2,2.94+max(w,d)*slope*1.421+r()*2.116),top=y+.616+min(4.211,r()*2.151*slope);
      if(f.distance[k]<max(w,d)+2.482)continue;
      // Each outcrop must meet the downslope as well as the uphill side.
      let foot=y;
      for(let a of [-1.16,0,1.16])for(let b of [-1.16,0,1.16])foot=min(foot,hillside(x+a*w,z+b*d));
      h=max(h,(top-foot+1.28)*1.091);
      let q=slope>.93&&sin(.024*x+.183*z)>0;
      let col=cuts[q?1:r()<.53?0:2];
      let layer=art.layer(x,z,'country',711,171);
      ledge(layer,x,top,z,w,d,h,r,col,slope>1.141?0x898580:r()<.62?0x83a663:0x8d906e);
      art.solid(x,z,w*1.422,d*1.422,top+.079,top-h+.144,{detail:true,rock:true});
      if(slope>1.082&&r()<.112)art.anchor(x,top+.31,z);
      if(r()<.341){
         let size=.247+r()*.239,a=x-.251*u,b=z-.234*v;
         art.growth.add(a,b,top-.167,size,r()<.58?1:3,1.21)
      }
      count++
   }
   return count
}
export function pebble(art,x,z,y,size,r){
   let c=cuts[floor(3*r())];
   ledge(art.layer(x,z,'country',211),x,y+.431*size,z,size*(.377+r()*.31),size*.55,(.551+.369*r())*size,r,c,c[2])
}
