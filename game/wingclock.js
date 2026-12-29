import {Batch} from './scenery';
const {sin,cos,PI}=Math;
const tau=2*PI;
export function astrolabe(i,wing,hot,outer,glow,prism,theme){
   let moon=i===13;
   let [,coat,trim,light,low]=theme;
   const pearl=0xffefcc,gold=0xffc25f,shadow=moon?0x61417c:0x173466;
   function point(a,r,x,y,z){
      return [x+r*cos(a),y+r*cos(a)*.148,z+r*sin(a)]
   }
   function jewel(b,x,y,z,r,n,edge,core,tilt=0){
      const apex=[x,y+r*.324,z],base=[x,y-r*.123,z];
      for(let k=0;k<n;k++){
         let a=k*tau/n+tilt;
         let p=point(a,r*(k%2?.374:1),x,y,z),q=point(a+tau/n,r*(k%2?1:.374),x,y,z);
         b.face(apex,p,q,null,k%2?edge:core);
         b.face(base,p,q,null,k%2?core:edge)
      }
   }
   function torus(b,x,y,z,r,thick,tone,s=0,e=tau,n=32){
      let prev=point(s,r,x,y,z);
      for(let k=1;k<=n;k++){
         let a=s+(e-s)*k/n,v=point(a,r,x,y,z);
         b.rod(...prev,...v,thick,thick,tone,5);prev=v
      }
   }
   function tail(root,tip,broad,ink,edge,sweep=0){
      let [x,y,z]=root,[tx,ty,tz]=tip;
      let a=[x+(tx-x)*.596-broad,y+(ty-y)*.62,z+(tz-z)*.55-sweep];
      let b=[a[0]+broad*1.81,a[1]+.151,a[2]-sweep];
      let l=[(a[0]+b[0])*.5,a[1]+.21,a[2]-sweep*.5];
      prism(wing,[root,a,tip,b],ink,.054,low);
      prism(wing,[root,l,tip,b],edge,.037,shadow);
      hot.rod(...root,...l,.016,.035,light,4);
      hot.rod(...l,...tip,.035,.012,light,4)
   }
   const x=moon?1.91:1.793,y=moon?.527:.568,z=moon?.584:.669;
   if(moon){
      for(let q=0;q<4;q++){
         let start=[.192+.484*q,.19+.082*q,.01];
         tail(start,[.39+q*.769,.04+.163*q,1.752+.59*sin(q*.96)-.18*q],.189,q%2?coat:shadow,q%2?trim:0xeabde4,.167)
      }
      // Crescent pair forged into the tips. The inner edges taper to
      // exactly the same point, revealing the city in the negative space.
      const at=(t,r)=>{
          let a=-2.11+t*4.21;
          return point(a,1.112-.393*sin(t*PI)*r,x,y+.069*sin(t*PI)*r,z)
      };
      for(let k=0;k<24;k++){
          let f=k/24,v=(k+1)/24;
          prism(wing,[at(f,0),at(v,0),at(v,.72),at(f,.72)],k%4===0?0xfef0b4:trim,.073,low);
          prism(wing,[at(f,.72),at(v,.72),at(v,1),at(f,1)],k%4===2?0xff7cbb:coat,.066,shadow);
          hot.rod(...at(f,0),...at(v,0),.019,.017,pearl,5)
      }
      torus(hot,x,y+.026,z,1.226,.017,light,-1.71,1.722,24);
      for(let k=0;k<7;k++){
         let u=-1.301+k*.434;
         jewel(hot,...point(u,1.34,x,y,z),k%3===0?.111:.071,8,gold,pearl)
      }
   }else{
      for(let k=0;k<6;k++){
         let p=k/5;
         tail([.091+.373*k,.132+p*.327,.018],[.326+.672*k,.027+.644*p,1.978-.247*p+.472*cos(p*3.74)-.291*(k%2)],.249,coat,k%2?trim:shadow,-.066)
      }
      for(let k=0;k<4;k++){
         let a=(k+.5)*PI*.5;
         torus(wing,x,y,z,.887,.079,k%2?coat:trim,a+.04,a+PI*.5-.04,13);
         torus(hot,x,y+.045,z,.979,.031,light,a+.173,a+PI*.5-.17,13);
         let u=point(a,1.109,x,y+.066,z),v=point(a,1.679,x,y+.277,z);
         hot.rod(...u,...v,.097,.006,k%2?pearl:light,5);
         jewel(hot,...u,.194,8,pearl,trim)
      }
      torus(hot,x,y+.033,z,.732,.02,pearl)
   }
   const cogs=new Batch();
   jewel(cogs,0,0,0,moon?.384:.648,moon?8:16,moon?0xffbf9d:light,pearl,.048);
   torus(cogs,0,.047,0,moon?.51:.567,.021,moon?light:gold);
   for(let k=0;k<(moon?3:16);k++){
      let a=k*tau/(moon?3:16);
      if(moon)jewel(cogs,...point(a,.534,0,.024,0),.088,8,light,pearl);
      else cogs.rod(...point(a,.611,0,.04,0),...point(a,k%2?.662:.714,0,.072,0),.031,.012,k%2?gold:light,4)
   }
   let wheel=cogs.mesh(glow,false);
   wheel.position.set(x,y+.138,z);outer.add(wheel);
   return wheel
}
