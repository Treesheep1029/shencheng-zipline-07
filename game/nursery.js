import * as T from 'three';
import {random} from './scenery';
const {sin,cos,PI,min,max,abs,hypot,sqrt,floor}=Math,tau=PI*2;
const v=(x,y,z)=>new T.Vector3(x,y,z);
const stem=(a,b,f)=>v(...a).lerp(v(...b),f).toArray();
export function nursery(species,level){
   let xyz=[],uv=[],info=[],normals=[],indices=[];
   const r=random(93042+species*317);
   function push(q,n,s,t,cell,lit,sw=1){
       xyz.push(...q);normals.push(...n);
       if(cell>=0)uv.push((cell%2+.029+s*.942)/2,1-(floor(cell/2)+.029+(1-t)*.942)/2);
       else uv.push(.018,.982);
       info.push(+(cell===-1),lit,sw,species)
   }
   function branch(a,b,r0,r1,n=4){
      let axis=v(...b).sub(v(...a)).normalize(),e=v(1,0,0);
      if(abs(axis.x)>.87)e.set(0,0,1);
      let x=v().crossVectors(axis,e).normalize(),y=v().crossVectors(axis,x),j=xyz.length/3;
      for(let i=0;i<=n;i++){
         let angle=tau*i/n;
         let u=x.clone().multiplyScalar(cos(angle)).addScaledVector(y,sin(angle));
         for(let k=0;k<=1;k++){
            let p=v(...(k?b:a)).addScaledVector(u,k?r1:r0);
            push(p.toArray(),u.toArray(),0,0,-1,.875+.086*k,0)
         }
         let l=j+i*2;
         if(i)indices.push(l-2,l,l-1,l-1,l,l+1)
      }
   }
   // Non-parallel sprays in tangent frames, with radial normals and locally
   // weighted wind. A willow spray points down instead of out.
   function spray(q,a,s,w,h,cell=species,brightness=.63,drape=0){
       let U=v(cos(a),0,sin(a));
       let K=v(-sin(a)*cos(s),sin(s),cos(a)*cos(s));
       let N=v(-sin(a)*sin(s),cos(s),cos(a)*sin(s));
       const base=xyz.length/3;
       for(let [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          let bend=y<0&&drape;
          let m=v(...q).addScaledVector(U,x*w).addScaledVector(K,y*h).addScaledVector(N,+bend);
          let u=N.clone().multiplyScalar(.82).addScaledVector(U,x*.641).addScaledVector(K,y*.754);
          u.y+=.36;u.normalize();
          push(m.toArray(),u.toArray(),(x+1)*.5,(y+1)*.5,cell,brightness+.177*y-.04*x,drape?(y>0?.142:3.31):1.14+.266*y)
       }
       indices.push(base,base+1,base+2,base,base+2,base+3)
   }
   function bamboo(){
      let count=level===2?6:level===1?4:2;
      for(let i=0;i<count;i++){
          let a=tau*i/6+.212,h=9.076+r()*6.37,span=.44+r()*1.411;
          let x=sin(a),z=cos(a);
          let foot=[x*span*.461,-2.755,z*span*.461],tip=[x*span*1.231,h,z*span*1.231];
          if(level===0){
             branch(foot,tip,.147,.082,3);
             for(let j=0;j<3;j++){
                 let q=stem(foot,tip,.842+.08*j);
                 spray(q,a+j*1.93,j===1?.378:1.339,3.544,3.49,0,.471+j*.139)
             }
          }else{
             let width=.081+r()*.074;
             branch(foot,tip,width,width*.476,level===1?4:7);
             let n=level===2?7:4;
             for(let j=0;j<n;j++){
                 let f=j/n,q=stem(foot,tip,.583+f*.423);
                 let d=a+j*2.341,s=sin(d),c=cos(d),g=.91+.561*r();
                 let pt=[q[0]+s*g,q[1]+.435,q[2]+c*g];
                 if(level===2)branch(q,pt,.042,.016,3);
                 spray(pt,d+j*.339,.327+r()*1.119,1.8*g,(level===1?2.687:1.967)*g,0,.466+.293*f)
             }
          }
      }
   }
   function conifer(){
      let tall=16.47;
      branch([0,-1.39,0],[.214,tall*.96,.093],.454,.146,level===2?9:4);
      let levels=level===2?8:level===1?5:4;
      for(let i=0;i<levels;i++){
         let f=i/(levels-1),y=tall*(.287+.664*f),span=4.169-2.916*f;
         let num=level===2?6:level===1?3:2;
         for(let j=0;j<num;j++){
            let a=i*3.276+j*tau/num+.318*r(),s=sin(a),c=cos(a);
            let d=span*(level===2?.61+.179*r():level===1?.512:.131);
            let q=[s*d,y,cos(a)*d];
            if(level===2){
               branch([.07,y-.637,0],q,.147,.041,4);
               spray(q,a,.409,span*.878,1.913,1,.437+.331*f);
               spray(q,a-.618,1.011,span*.881,2.147,1,.447+.36*f)
            }else{
               spray(q,a+.471*j,level===1?.871:1.421,span*(level===1?1.396:1.619),level===1?3.151:4.594,1,.469+.345*f)
            }
         }
      }
   }
   function willow(){
      const base=[-.12,-.446,.036],knee=[.643,2.831,.053],core=[.167,4.741,-.63];
      branch(base,knee,.396,.282,7);branch(knee,core,.293,.219,6);
      // One bent spray shares a twig with its branch. The short secondary
      // shoots open around the top. Long, narrow ones reach the water.
      function catkin(theta,w,h,length,width,light,bow) {
         let n=level===2?5:level===1?3:2,angle=theta+.84*(r()-.5),a=sin(theta),b=cos(theta);
         const drift=(r()-.5)*.92;
         for(let i=0;i<=n;i++) {
            let t=i/n,q=1-t,u=q*q,arc=bow*(1-q*q*q)+.268*sin(t*3.74),y=h-length*t*(.52+.48*t);
            let radius=w+arc,spread=width*(.513+.712*sin(PI*t)-.223*t);
            let A=angle+drift*t,dx=cos(A),dz=-sin(A),j=xyz.length/3;
            for(let k of [-1,1]){
               let x=a*radius+dx*(k*spread+t*drift),z=b*radius+dz*(k*spread+t*drift);
               let normal=v(a+.36*dx*k,.819*u+.146,b+.36*dz*k).normalize();
               push([x,y+k*drift*spread*.126,z],normal.toArray(),.5+k*.5,1-t,2,light+.266*u-.18*t+.038*k,.12+t*t*3.78)
            }
            if(i)indices.push(j-2,j-1,j,j,j-1,j+1)
         }
      }
      const n=[7,10,13][level],phase=.273;
      for(let j=0;j<n;j++){
         let theta=j*2.399+phase+.271*r(),a=sin(theta),b=cos(theta);
         let w=1.526+1.843*r(),h=7.972+.693*(3.161-w)+1.143*r()-1.346*(j%3===0);
         const mid=[.117+a*1.043,5.142+.677*r(),-.31+b*1.058],top=[a*w,h,b*w];
         if(level!==0){
            branch(core,mid,.163,.118,5);branch(mid,top,.133,.037,4)
         }
         spray([a*w*.933,h-.046,b*w*.933],-theta,.629+r()*.635,1.73+.272*r(),1.34+1.119*r(),3,.633+r()*.181);
         if(level!==0||j%2===0)spray([a*w*.557,h+.281,b*w*.557],-theta,.417+r()*.396,1.837,1.884,3,.67);
         let cnt=level===2?4:level===1?3:2;
         for(let k=0;k<cnt;k++){
           let side=theta+(k/cnt-.5)*.93;
           let short=k%2===1;
           let len=min(h-.94,short?1.873+2.447*r():3.081+3.827*r());
           let thick=(.821+.741*r())*(level===2?1:level===1?1.195:1.668);
           catkin(side,w*.843,h-.274*r(),len,thick,short?.689:.536,1.128+.831*r())
         }
      }
   }
   function broadleaf(){
       let a=[.162,3.444,.109];
       branch([0,-1.707,0],a,.416,.29,level===2?8:4);
       let n=level===2?11:level===1?6:4;
       for(let j=0;j<n;j++){
          let f=j/n,w=3.016-1.642*f,h=5.446+4.018*f;
          let theta=2.398*j;
          const pt=[w*sin(theta),h,w*cos(theta)];
          if(level===2)branch(a,pt,.181,.063,5);
          spray(pt,theta,1.03+.328*cos(3*j),3.743,3.1,3,.426+.356*f);
          if(level!==0){
             spray(pt,theta, .214+.28*f,3.311,3.264,3,.517+.337*f);
             if(level===2){
                spray(pt,theta+1.77,1.296,3.328,3.295,3,.451+.337*f);
                spray(pt,theta+.891,.874,3.138,3.107,3,.471+.337*f);
             }
          }
       }
   }
   [bamboo,conifer,willow,broadleaf][species]();
   const geometry=new T.BufferGeometry();
   for(let [name,p,k] of [['position',xyz,3],['normal',normals,3],['uv',uv,2],['info',info,4]]){
      geometry.setAttribute(name,new T.Float32BufferAttribute(p,k))
   }
   geometry.setIndex(indices);geometry.computeBoundingSphere();
   geometry.boundingSphere.radius+=1;
   return geometry
}
