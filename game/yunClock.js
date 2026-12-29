import * as T from 'three';
import {halo} from './atelier';
import {plated,edge,deep,gilt,jade,ice,ivory,bronze,ink,slice} from './yunPier';
const {sin,cos,PI}=Math,TAU=PI*2;
function face(b,x,y,z,a,c,r,R,depth,color,n=23){
   let sample=(i,t,d)=>[x+t*cos(i),y+t*sin(i),z+d];
   for(let i=0;i<n;i++){
      let u=a+(c-a)*i/n,v=a+(c-a)*(i+1)/n;
      b.face(sample(u,r,0),sample(u,R,0),sample(v,R,0),sample(v,r,0),color);
      if(depth)for(let t of [r,R])b.face(sample(u,t,0),sample(v,t,0),sample(v,t,-depth),sample(u,t,-depth),color)
   }
}
function arch(k,x,y,z,r){
   let b=k.b,g=plated(k),lamp=k.gl;
   face(b,x,y,z+.422,0,PI,r,r+1.03,.844,deep,32);
   face(g,x,y,z+.46,0,PI,r+.18,r+.941,0,0x18717a,32);
   face(g,x,y,z+.581,0,PI,r-.047,r+.161,.173,edge,32);
   face(lamp,x,y,z+.592,0,PI,r+.18,r+.231,0,gilt,32);
   face(g,x,y,z+.547,0,PI,r+.942,r+1.067,.21,edge,32);
   face(g,x,y,z-.429,0,PI,r,r+.135,0,edge,32);
   face(lamp,x,y,z-.449,0,PI,r+.851,r+.96,0,ice,32);
   for(let i=0;i<16;i++){
      let a=i*PI/16+.042;
      for(let q of [-1,1]){
         let p=[x+cos(a)*(r+.523),y+sin(a)*(r+.523),z+q*.482];
         g.rod(...p,x+cos(a)*(r+.965),y+sin(a)*(r+.965),z+q*.482,.033,.038,edge,4);
         lamp.box(p[0],p[1],p[2],.108,.127,.093,i%4?gilt:ice)
      }
   }
}
function piers(k,x,z,h,w){
   let b=k.b,g=plated(k);
   b.box(x,h*.5,z,w,h,1.784,deep);g.box(x,h*.5,z,w*.68,h,1.903,0x0f6967);
   k.hit(x,0,z,w,h,1.84,{tower:true,roof:true});
   for(let [y,a,t,c] of [[.336,.212,.67,bronze],[.754,.248,.143,edge],[1.382,.098,1.048,0x725047],[1.973,.137,.127,edge],[2.299,.089,.52,0x207574],[2.552,.106,.079,edge],[h-.851,.116,.142,edge],[h-.56,.218,.171,bronze],[h-.376,.252,.17,edge],[h-.19,.289,.138,ivory],[h,.323,.198,edge]]){
      g.box(x,y,z,w+2*a,t,1.86+1.47*a,c)
   }
   for(let s of [-1,1])for(let u of [-1,1]){
      let p=x+w*.39*s;
      g.box(p,(h+1.7)*.5,z+u*.917,.108,h-3.42,.154,edge);
      k.gl.box(x+w*.281*s,(h+1.7)*.5,z+u*.965,.054,h-3.52,.043,gilt)
   }
}
function needle(parent,y,z,theta,len,minute){
   const h=new T.Group(),parts=[];
   for(let s of [-1,1]){
      let pts=[[0,len],[.098*len,len*.73],[.039*len,len*.63],[.035*len,-len*.189],[.0,-len*.282]];
      let geo=new T.Shape(pts.map(([x,y])=>new T.Vector2(x*s,y)));
      let body=new T.Mesh(new T.ShapeGeometry(geo),new T.MeshBasicMaterial({color:ink,side:T.DoubleSide}));h.add(body);parts.push(body);
      let a=new T.Shape([[0,len*.89],[len*.049*s,len*.73],[0,len*.62]].map(p=>new T.Vector2(...p)));
      let gem=new T.Mesh(new T.ShapeGeometry(a),new T.MeshBasicMaterial({color:minute?edge:gilt,side:T.DoubleSide}));
      gem.position.z=.021;h.add(gem)
   }
   h.position.set(0,y,z);h.rotation.z=theta;parent.add(h);
   return h
}
export function clockGate(k,z=-6.681){
   const b=k.b,l=k.gl,g=plated(k),y=14.11;
   for(let s of [-1,1]){
      piers(k,11.8*s,z,8.1,1.73);
      arch(k,6.15*s,8,z,4.825);
      k.hit(6.15*s,12.48,z,7.61,1.23,.94,{roof:true});
      for(let j=0;j<3;j++){
         const t=(1+(j-1)*.481),x=(11.8+t-1)*s,h=[1.06,1.91,.862][j];
         g.box(x,8.21+h*.5,z,.46,h,1.221,j===1?edge:bronze);
         l.box(x,8.214+h*.5,z+.631,.121,h,.107,gilt)
      }
      k.pin(11.8*s,10.17,z);
      g.box(11.8*s,8.171,z,2.011,.111,1.64,bronze);
      for(let j=0;j<6;j++){
         const x=s*(1.28+.917*j),h=4.32-.685*j;
         g.box(x,13.611+h*.5,z,.932,h,1.131,j%2?0x13545d:0x1b7074);
         g.box(x,13.623+h*.5,z,.19,h+.42,1.469,edge);
         g.box(x,13.625+h,z,.944,.202,1.281,edge);
         l.box(x,13.611+h*.5,z+.74,.079,h+.095,.043,gilt)
      }
   }
   piers(k,0,z,12.18,2.6);
   for(let [j,h] of [[0,20.616],[1,19.81],[-1,19.81],[2,18.619],[-2,18.619]]){
      g.box(j*.483,(h+16)*.5,z,.493,h-16,1.508,edge);
      g.box(j*.483,(h+16)*.5,z,.222,h-16,1.536,bronze);
      l.box(j*.483,(h+16)*.5,z,.067,h-15.61,1.557,gilt)
   }
   k.hit(0,12.14,z,8.331,5.85,1.8,{roof:true});
   k.hit(0,17.99,z,1.363,2.631,1.54,{roof:true});
   b.rod(0,y,z-1.018,0,y,z+1.018,4.34,4.34,deep,64);
   for(let s of [-1,1]){
      let zz=q=>z+s*q;
      for(let [r,R,batch,col,t] of [[4.216,4.373,g,edge,1.025],[4.049,4.215,b,deep,1.044],[3.926,4.049,g,edge,1.063],[3.391,3.926,g,jade,1.073],[3.263,3.433,g,edge,1.133],[3.163,3.242,b,ink,1.15],[0,3.18,l,ice,1.151]]){
         slice(batch,0,y,zz(t),r,R,0,TAU,col,64)
      }
      for(let i=0;i<60;i++){
         let t=i*PI/30,w=i%5?.011:.04;
         slice(g,0,y,zz(1.177),i%5?2.947:2.47,3.18,t-w,t+w,ink,2);
         slice(i%5?g:l,0,y,zz(1.154),3.556,3.818,t-.026,t+.026,i%5?bronze:gilt,3);
         if(i%5===0){
            let x=2.224*cos(t),a=2.224*sin(t);
            halo(g,x,y+a,zz(1.183),.097,.068,ink,8,'z');
            slice(g,0,y,zz(1.177),.546,2.124,t-.009,t+.009,0x3e9482,1)
         }
      }
      halo(g,0,y,zz(1.189),2.479,.034,ink,64,'z');
      halo(g,0,y,zz(1.192),1.991,.046,jade,64,'z');
      halo(g,0,y,zz(1.192),.35,.037,ink,16,'z');
      slice(g,0,y,zz(1.372),0,.227,0,TAU,bronze,16);
      slice(l,0,y,zz(1.411),0,.113,0,TAU,gilt,12);
   }
   const minute=needle(k.g,y,z+1.289,-TAU*7/60,2.824,true),hour=needle(k.g,y,z+1.218,-TAU*7/720,1.737);
   for(let s of [minute,hour]){
      let sign=s.clone();sign.rotation.y=PI;sign.rotation.z=-s.rotation.z;sign.position.z=2*z-s.position.z;
      k.g.add(sign);s.userData.reverse=sign
   }
   return (seconds=0)=>{
      minute.rotation.z=-TAU*(7+seconds/60)/60;hour.rotation.z=minute.rotation.z/12;
      for(let s of [minute,hour])s.userData.reverse.rotation.z=-s.rotation.z
   }
}
