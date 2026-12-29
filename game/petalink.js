import {plumeLayer} from './plumfx';
import {flowerPaint} from './petalflag';
import {heading,ease} from './petalpath';
const {sin,cos,max,min,PI,sqrt}=Math,TAU=PI*2;
const moon=0xfff7df,amber=0xffbc42,gold=0xffdf68,pink=0xff547e,teal=0x55fbea,ink=0x341a3c;
export function petalInk(g,s,root){
   const {mesh,petal,done,dispose}=plumeLayer(root,15288,5);
   const colors=flowerPaint(s.v.index);
   let now=0;
   function beacon(p,w,a,tone,soft){
      const mark=(t,r,h)=>[p.x+r*cos(t),p.y+h,p.z+r*sin(t)];
      const spin=soft?0:now*.704;
      const raised=w>.55;
      const r=raised?1.528:1.243;
      for(let i=0;i<32;i++){
         const k=TAU*i/32+spin,m=k+TAU/32;
         const cap=mark(k,r,.035),edge=mark(m,r,.035);
         petal(cap,edge,mark(m,r-.222,.038),mark(k,r-.222,.038),tone,w);
         petal(cap,edge,mark(m,r+.344,1.37),mark(k,r+.344,1.37),tone,w*.265,0)
      }
      if(!raised)return;
      for(let k=0;k<12;k++){
         const m=k*TAU/12+spin;
         petal(mark(m-.146,r,.07),mark(m+.146,r,.07),mark(m,2.472,.141),null,k%2?amber:tone,w,.42*w);
         const u=(now*.838+k*.251)%1;
         let q=soft?.73:u;
         petal(mark(m-.018,r,.081),mark(m+.018,r,.081),mark(m+.036,r+.173,1.31+4.773*q),null,moon,.832*w,0)
      }
      for(let j=0;j<2;j++){
         const base=2.818+.663*j+.112*sin(4*now),r=1.134;
         const pt=(x,h)=>[p.x+cos(a)*x,p.y+base+h,p.z+sin(a)*x];
         for(let m of [-1,1]){
            const x=m*r;
            petal(pt(x,.81),pt(x,.33),pt(0,-.204),pt(0,.236),ink,w);
            petal(pt(x,.73),pt(x,.421),pt(0,-.153),pt(0,.169),j?moon:tone,w)
         }
      }
   }
   function ribbon(p,q,line,tint,width,opacity,offset=0){
      const a=heading(p,q),dx=q.x-p.x,dz=q.z-p.z,high=q.y-p.y;
      const d=sqrt(dx*dx+dz*dz);
      const far=line?min(.173,8/d):.047;
      const point=(t,x,h=0)=>{
         const wave=sin(t*PI);
         return [p.x+dx*t+x*cos(a),p.y+1.02+high*t+wave*(line?7.59:2.488)+h,p.z+dz*t+x*sin(a)]
      };
      for(let side of [-1,1]){
         const gate=line?.046:.056,span=line?.021:.027;
         for(let i=0;i<20;i++){
            const u=far+gate*i,v=u+span;
            if(v>.975)break;
            let k=width*side;
            const edge=line?(.048+.44*sin(u*PI))*side:0;
            const pulse=.63+.312*cos(i*.68-now*7.17+offset);
            const al=opacity*(.5+.488*sin(PI*u))*pulse;
            petal(point(u,k+edge),point(u,k+edge+.107*side),point(v,k+edge+.105*side),point(v,k+edge),i%3?tint:moon,al);
            if(line&&i%4===2)petal(point(u,k+edge+.31*side,.14),point(u,k+edge-.31*side,.14),point(v+.012,k+edge,.465),null,gold,al)
         }
      }
   }
   function confetti(p,t,num,wide,burst){
      const rise=burst?3.3:1.39;
      for(let i=0;i<num;i++){
         const step=(t*(.51+.181*sin(i*.237))+i*.31)%1;
         const age=burst?t:step;
         const n=i*4.781;
         const width=wide*(.65+.35*sin(i*8.23));
         const x=sin(n)*width*(burst?.161+.957*age:1)+.7*sin(i*1.7+t*3.1);
         const z=cos(n)*width*(burst?.125+age:1);
         const y=burst?rise+age*(7.3+6.834*cos(i*2.911))-7.246*age*age:rise+11.232*(1-step);
         const shape=n+age*4.38;
         const speed=i*1.371+age*(3+4*cos(n));
         const a=.071+.064*(1+sin(n*1.87));
         const k=burst?1.376*a*(1-.618*age):a;
         const at=(u,v,h)=>[p.x+x+cos(shape)*u-sin(shape)*v,p.y+y+h,p.z+z+sin(shape)*u+cos(shape)*v];
         const w=k*1.163*cos(speed),h=k*sin(speed);
         const head=at(0,w,h),l=at(-.716*k,0,0),r=at(.716*k,0,0),tail=at(0,-w*.941,-h);
         const m=at(0,.053,.033);
         const alpha=burst?min(1,max(0,1.45-1.15*age)):.954*sin(step*PI);
         petal(head,r,tail,m,i%4?colors[i%3]:gold,alpha);
         petal(head,m,tail,l,i%2?moon:colors[1],alpha*.88)
      }
   }
   function draw(t){
      const quiet=g.book.save.settings.soften,full=g.book.save.settings.quality>0;
      now=quiet?0:t;
      const p=s.here,k=s.k,n=s.next,first=s.phase==='ready',air=s.phase==='fly'||s.phase==='next';
      if(s.phase==='end'){
        if(!quiet)confetti(p,s.wait,full?204:61,13.48,true);
        done();return
      }
      if(!air){
         const target=first?n:p;
         let a=heading(first?p:s.path[k-1],target);
         const q=(s.player||g.p).pounce;
         let strength=q?1-ease((.44-q.remaining)*3.36):1;
         if(strength>.056)beacon(target,strength,a,s.endpoint?pink:gold,quiet);
         if(first)ribbon(p,n,true,gold,1.277,.856);
      }
      if(n&&!first){
         beacon(n,air?.948:.54,s.nextYaw,n.other?pink:teal,quiet);
         if(g.book.save.settings.guidance)ribbon(p,n,true,n.other?pink:teal,1.095,.92);
         if(!air&&s.alternate){
            const other=n.other?s.path[k+1]:s.path[k+1].extra;
            beacon(other,.469,heading(p,other),other.other?pink:teal,quiet);
            ribbon(p,other,false,other.other?pink:teal,1.287,.753,.47)
         }
      }
      if(!quiet){
         if(first||!air&&s.phase==='zip')confetti(s.player||g.p,t,full?71:16,11.027,false);
         if(s.checked&&s.collected&&s.hitTime>0)confetti(s.player||g.p,s.t-s.hitTime,full?73:24,11.746,true)
      }
      done()
   }
   return {draw,mesh,dispose}
}
