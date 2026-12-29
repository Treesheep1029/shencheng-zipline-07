import {plated,slice,swag,gilt,edge,bronze,jade,deep,ice,ink} from './yunPier';
import {warmth} from './yunGarden';
import {stationMark,decoMark} from './yunPrint';
const {cos,sin,PI}=Math;
export function lantern(k,hi,x,y,z,r,tone=gilt){
   let b=plated(k),g=plated(hi),l=k.gl;
   let top=y+1.14*r,end=y-1.09*r;
   l.rod(x,end,z,x,top,z,r*.704,r,tone,8);
   b.rod(x,top,z,x,top+.491*r,z,1.133*r,r*.278,edge,8);
   b.rod(x,end,z,x,end-.461*r,z,.873*r,.356*r,bronze,8);
   for(let i=0;i<6;i++){
      let a=i*PI/3;
      g.rod(x+cos(a)*r*.72,end,z+sin(a)*r*.72,x+cos(a)*r,top,z+sin(a)*r,.054*r,.058*r,bronze,4)
   }
   for(let [u,R,r1] of [[top,1.02,r*.076],[end,.727,r*.077],[y+.27*r,.914,r*.037]]){
      g.rod(x,u-r1,z,x,u+r1,z,r*R,r*R,bronze,9)
   }
}
export function lamp(k,hi,x,z,h=4.34){
   let metal=plated(k);
   k.b.rod(x,0,z,x,h,z,.141,.081,deep,7);
   for(let [y,t,r,R] of [[0,.281,.347,.286],[.28,.631,.212,.177],[.904,.083,.239,.231],[h-.417,.172,.184,.24]]){
      metal.rod(x,y,z,x,y+t,z,r,R,y===.28?jade:edge,8)
   }
   lantern(k,hi,x,h+.201,z,.334);
   metal.rod(x,h+.684,z,x,h+1.031,z,.121,.021,bronze,6);
   k.pin(x,h+.957,z);
   warmth(k,x,z,3.461);
   k.hit(x,0,z,.35,h,.35,{detail:true})
}
function fans(k,hi,x,z,length,side=0){
   let n=Math.max(1,Math.round(length/2.346)),w=length/n;
   let b=k.b,g=plated(k),p=plated(hi);
   let frame=(u,v,t,h,d,color,batch=g)=>{
      batch.box(x+(side?0:u),v,z+(side?u:0),side?d:t,h,side?t:d,color)
   };
   frame(0,.536,length,.871,.117,0x0d6168,b);
   frame(0,.211,length,.137,.246,bronze);
   frame(0,.967,length+.091,.091,.239,edge);
   frame(0,1.04,length+.123,.088,.178,deep);
   frame(0,.396,length,.042,.158,edge,p);
   for(let i=0;i<=n;i++){
      let u=-length*.5+i*w;
      frame(u,.588,.161,1.16,.223,deep,b);
      frame(u,1.199,.201,.123,.30,edge);
      if(i%3===0)frame(u,1.323,.116,.168,.126,gilt,k.gl);
      if(i===n)break;
      const j=x+(side?0:u+w*.5),v=z+(side?u+w*.5:0);
      for(let s of [-1,1]){
         let x1=j+(side?s*.066:0),z1=v+(side?0:s*.066),dir=side?'x':'z';
         slice(p,x1,.257,z1,.114,.247,0,PI,edge,9,dir);
         for(let t=0;t<7;t++){
             let a=.189+.431*t;
             slice(p,x1,.257,z1,.269,.64,a-.052,a+.052,edge,1,dir)
         }
      }
   }
}
function stop(k,hi,pr){
   let x=11.616,z=15.09,w=7.65;
   const b=k.b,g=plated(k),p=plated(hi),l=k.gl;
   for(let side of [-1,1]){
      let u=x+side*3.438;
      for(let [y,r,R,H,c] of [[0,.296,.224,.303,bronze],[.3,.185,.117,2.67,deep],[2.88,.19,.242,.221,edge]]){
         g.rod(u,y,z,u,y+H,z,r,R,c,8)
      }
      k.hit(u,0,z,.34,3.42,.34,{detail:true});
      g.rod(u,1.911,z,u,3.1,z+1.16,.065,.065,edge,5);
      k.pin(u,4.277,z+.217);
      lantern(k,hi,u,2.673,z+1.323,.244);
      warmth(k,u,z+1.311,2.99)
   }
   b.box(x,.634,z+.121,5.787,1.236,.292,deep);
   b.box(x,.458,z+.377,5.884,.178,1.031,bronze);
   for(let i=0;i<3;i++)g.box(x,.861+i*.138,z+.303,5.648,.109,.153,bronze);
   b.box(x,2.231,z,6.511,1.712,.241,jade);
   for(let s of [-1,1]){
      g.box(x,2.231+s*.85,z,6.778,.086,.32,edge);
      pr.patch(stationMark(k.block.i),[x,2.231,z+.141*s],[s*6.407,0,0],[0,1.602,0])
   }
   for(let j=0;j<10;j++){
      let sample=(u,t)=>[u,3.311+.697*sin(t),z+.577+1.792*cos(t)];
      let a=j*PI/10,c=(j+1)*PI/10;
      b.face(sample(x-w*.5,a),sample(x+w*.5,a),sample(x+w*.5,c),sample(x-w*.5,c),j%2?0x147f82:0x136d71);
      for(let i=0;i<=6;i++){
         let u=x-w*.5+i*w/6;
         p.rod(...sample(u,a),...sample(u,c),.051,.051,i===0||i===6?edge:bronze,5)
      }
   }
   for(let v of [z+2.369,z-1.215]){
      g.box(x,3.191,v,w+.16,.274,.14,edge);l.box(x,3.28,v,w+.249,.074,.21,gilt)
   }
   k.hit(x,3.122,z+.53,w,.868,3.56,{roof:true})
}
// Finely striped tiles and solid edges always leave a wide approach to
// both the trolley and each of the swing routes.
export function station(k,hi,pr){
   let {w,d,i}=k.block,half=w*.5;
   if(w<26){
      lamp(k,hi,half-1.222,d*.5-1.33,5.313);
      if(i%3===0)fans(k,hi,0,-d*.5+.429,w-3.82);
      return
   }
   stop(k,hi,pr);
   for(let s of [-1,1]){
      let a=[s*7.273,5.112,16.219],b=[s*(half-1.367),5.014,16.316];
      lamp(k,hi,a[0],a[2],5.153);lamp(k,hi,b[0],b[2],5.021);
      swag(k.b,a,b,.794,.032,ink,16,([x,y,z],j)=>{
         k.gl.rod(x,y-.057,z,x,y-(j%3?.252:.342),z,.126,.086,j%3?gilt:0xff8846,6)
      });
      if(s<0&&[0,1,5,6].includes(i))swag(k.b,a,[s*6.451,5.618,-11.921],1.586,.037,ink,16,([x,y,z],j)=>{
         k.gl.rod(x,y-.071,z,x,y-.289,z,.146,.083,j%4?gilt:ice,5)
      });
      if([0,1,5,6].includes(i))lamp(k,hi,s*6.451,-11.921,5.622);
      fans(k,hi,(half-8)*s,20.327,12.08);
      for(let side of [-1,1]){
         fans(k,hi,s*(half-.549),side*13.512,10.648,1);
         fans(k,hi,(half-7.881)*s,-20.314,11.902)
      }
      if(i!==0)continue;
      let x=s*2.872;
      for(let h of [13.82,14.19])hi.b.rod(x,h,-6.818,x,h,-6.439,.04,.04,ink)
   }
   if(i===0){
      const z=-6.681;
      k.b.box(0,6.666,z+1.012,3.986,1.578,.334,deep);
      pr.at(decoMark(0),0,6.666,z+1.199,3.886,1.479);
      for(let s of [-1,1]){
         let u=s*6.141;swag(k.b,[u,12.624,z],[u,11.351,z],0,.041,bronze,1);
         lantern(k,hi,u,10.768,z,.426);warmth(k,u,z,5.1)
      }
   }
}
