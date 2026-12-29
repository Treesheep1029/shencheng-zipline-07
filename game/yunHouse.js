import {halo} from './atelier';
import {plated,deep,bronze,gilt,ivory,ink,slice,tile} from './yunPier';
import {windowMark,shopMark,doorMark} from './yunPrint';
const {PI,min}=Math;
const sand=0xf3ddc4,stone=0xc6b6ac,ash=0x826d69;
const wall=[0xb86448,0xa64c3c,0xcd7358,0xbd4941,0x986356,0x914638,0xd19374,0xdbb589];
// Slightly flared hanging tiles and sculpted, stepped firewalls.
function roof(k,hi,x,y,z,w,d,pitch,profile){
  let r=k.batch('rooflines'),b=k.b,h=hi.b,a=w*.5,t=d*.5;
  let crest=y+pitch,chimney=profile%2?1:-1;
  for(let side of [-1,1]){
     let v=z+side*(t+.619),u=x+side*(a-.094);
     let ridge=[x-a+.128,crest,z],end=[x+a-.128,crest,z];
     let p=[x-a+.128,y+.26,v],q=[x+a-.128,y+.26,v];
     r.face(p,q,end,ridge,tile);
     b.box(x,y+.161,v,w,.27,.286,deep);
     b.box(x,y-.012,v,w-.227,.102,.145,stone);
     let count=Math.ceil(w*2.141);
     for(let j=1;j<count;j++){
        let xx=x-a+j*w/count;
        h.rod(xx,y+.274,v+.057*side,xx,crest+.013,z,.046,.067,0x5f7887,4);
        if(j%2)h.box(xx,y-.037,v-.197*side,.121,.22,.434,0x684740)
     }
     b.face([u,y,z-t],[u,y,z+t],[u,crest,z],null,0x935245);
     let rise=profile?1.07:.61;
     b.box(u,y+.37,z,.37,1.274,d+1,sand);
     b.box(u,y+.947,z,.46,.19,d+1.11,ash);
     let last=[u,y+.87,z-t-.589];
     for(let [zz,hh] of [[-t+.4,1.061],[-t+.617,1.542],[-t+1.394,1.574],[-t+1.684,pitch+.117],[-1.136,pitch+.226],[-.91,pitch+rise],[.94,pitch+rise],[1.14,pitch+.226],[t-1.684,pitch+.117],[t-1.394,1.574],[t-.617,1.542],[t-.4,1.061],[t+.589,.87]]){
        let p=[u,y+hh,z+zz];
        for(let s of [-1,1]){
           let i=u+.17*s;
           b.face([i,y+.711,last[2]],[i,last[1],last[2]],[i,p[1],p[2]],[i,y+.711,p[2]],s===side?0xbc7760:stone)
        }
        b.rod(...last,...p,.189,.191,sand,5);h.rod(u,last[1]+.18,last[2],u,p[1]+.18,p[2],.067,.077,ash,4);last=p
     }
     k.pin(u,crest+rise+.221,z);
     for(let q of [-1,1]){
        const j=z+q*(t-.723);
        h.box(u,y+.764,j,.558,1.673,.64,stone);
        h.box(u,y+1.514,j,.704,.16,.843,sand)
     }
     if(side===chimney&&d>6.2){
        let x1=u-side*1.611,z1=z-1.89;
        k.batch('clinker').box(x1,crest-.19,z1,.968,3.22,.878,wall[profile%8]);
        b.box(x1,crest+1.418,z1,1.166,.177,1.103,sand);
        b.box(x1,crest+1.557,z1,.985,.121,.909,ink)
     }
  }
  b.box(x,crest,z,w+.084,.269,.34,deep);
  h.box(x,crest+.14,z,w+.164,.099,.192,sand);
  k.hit(x,y,z,w,pitch+.14,.92,{roof:true,detail:true});
  // The stepped landing planes preserve a sloping silhouette without
  // snagging the tether on individual tiles.
  for(let j=0;j<4;j++){
     let dep=(d+1.158)*(1-j*.25);
     k.hit(x,y-.025,z,w,.318+(pitch-.25)*(.099+j*.25),dep,{roof:true,detail:true})
  }
}
function stoneDoor(k,hi,print,x,z,tint){
   const b=k.b,h=hi.b,brass=plated(hi);
   b.box(x,1.59,z+.115,3.081,3.18,.294,0x453443);
   b.box(x,1.471,z+.266,2.483,2.94,.19,ink);
   print.at(doorMark(tint%3),x,1.331,z+.371,2.28,2.662);
   h.box(x,2.739,z+.338,2.38,.139,.123,bronze);
   for(let s of [-1,1]){
      let u=x+s*1.436;
      b.box(u,1.682,z+.308,.423,3.371,.593,sand);
      b.box(u,.299,z+.323,.554,.598,.677,ash);
      h.box(u,.61,z+.327,.533,.109,.721,stone);
      h.box(u,1.827,z+.623,.198,2.117,.082,stone);
      h.box(u,3.156,z+.37,.601,.223,.769,ash);
      h.box(u,3.321,z+.378,.693,.134,.806,sand);
   }
   b.box(x,3.498,z+.313,3.72,.28,.69,sand);
   b.box(x,3.69,z+.36,3.938,.119,.831,ash);
   slice(b,x,3.698,z+.414,0,1.695,0,PI,sand,22,'z',.613);
   for(let [r,R,d,color] of [[1.327,1.426,.491,ash],[1.553,1.756,.547,sand],[1.754,1.833,.589,stone]]){
      slice(h,x,3.681,z+d,r,R,0,PI,color,24,'z',.613)
   }
   b.box(x,4.02,z+.526,1.187,.566,.203,stone);
   halo(brass,x,4.056,z+.682,.161,.067,bronze,12,'z');
   for(let side of [-1,1]){
      for(let j=0;j<4;j++){
         let u=x+side*(.286+j*.241);
         h.rod(u,3.757,z+.581,u+side*.11,4.266-.092*j,z+.591,.071,.09,ash,4)
      }
   }
   k.gl.box(x,2.938,z+.31,2.17,.264,.089,gilt);
   for(let j=-4;j<=4;j++)h.box(x+.226*j,2.943,z+.386,.037,.286,.027,ink);
   b.box(x,.064,z+.51,3.317,.128,1.071,ash);
   b.box(x,.137,z+.468,2.708,.211,.993,stone)
}
export function canopy(k,x,y,z,w,hue,d=1.543){
   const b=k.silk;let count=Math.ceil(w/.58)*2+1;
   for(let i=0;i<count;i++){
      let u=x-w*.5+w*i/count,v=u+w/count,tint=i%2?ivory:hue;
      b.face([u,y,z],[v,y,z],[v,y-.526,z+d],[u,y-.526,z+d],tint);
      b.face([u,y-.526,z+d],[v,y-.526,z+d],[v,y-.723,z+d],[u,y-.723,z+d],tint);
      slice(b,(u+v)*.5,y-.716,z+d,0,(v-u)*.5,PI,PI*2,tint,5,'z',.67)
   }
   for(let s of [-1,1]){
      let u=x+s*w*.5;
      k.b.rod(u,y-1.21,z,u,y-.56,z+d,.037,.043,ink,4)
   }
}
function opening(k,hi,pr,x,y,z,v,w,h,seed,detail=true){
   let [u,d]=v,front=(l,a,b)=>[x+l*d+u*b,y+a,z-l*u+d*b];
   let cub=(m,l,a,b,p,H,t,c)=>m.box(...front(l,a,b),u?t:p,H,u?p:t,c);
   cub(k.b,0,0,.042,w+.205,h+.27,.126,ink);
   pr.patch(windowMark(seed%8),front(0,0,.127),[w*d,0,-w*u],[0,h,0]);
   if(!detail)return;
   cub(hi.b,0,-h*.5-.076,.147,w+.493,.164,.518,stone);
   cub(hi.b,0,h*.5+.091,.116,w+.356,.168,.338,sand);
   for(let s of [-1,1])cub(hi.b,w*.53*s,0,.139,.081,h+.166,.139,ash);
   cub(hi.b,0,h*.5+.178,.148,w+.507,.072,.438,stone);
   if(seed%5===1){
       for(let s of [-1,1]){
         cub(hi.b,s*w*.761,0,.069,w*.368,h,.117,0x366663);
         for(let i=-4;i<=4;i++)cub(hi.b,s*w*.763,h*.096*i,.141,w*.297,.067,.054,0x457e73)
       }
   }
}
export function house(k,hi,pr,x,z,w,d,floors,style,shop=-1,simple=false){
   const {b}=k,h=hi.b,fz=z+d*.5,back=z-d*.5;
   let height=4.37+3.361*(floors-1),pitch=min(2.8,d*.243);
   k.batch('clinker').box(x,height*.5,z,w,height,d,wall[style%8]);
   k.hit(x,0,z,w+.164,height,d+.133,{roof:true});
   b.box(x,.329,z,w+.312,.658,d+.32,ash);
   b.box(x,.699,z,w+.249,.115,d+.259,stone);
   b.box(x,height-.261,z,w+.469,.156,d+.459,sand);
   for(let i=1;i<floors;i++)b.box(x,3.929+3.369*(i-1),z,w+.161,.129,d+.151,stone);
   for(let s of [-1,1]){
      for(let t of [-1,1]){
         let u=x+s*(w*.5-.111),v=z+t*(d*.5-.131);
         b.box(u,height*.5,v,.485,height,.485,stone);
         if(!simple)for(let j=1;j<height*.76;j++)h.box(u,1.257*j,v,.537,.233,.538,sand)
      }
   }
   for(let floor=0;floor<floors;floor++){
      let y=floor?5.868+(floor-1)*3.371:1.994;
      let nx=w>11?4:3,nz=d>9?3:2;
      for(let s of [-1,1]){
         if(s<0&&simple)continue;
         for(let i=0;i<nx;i++){
            let l=w*((i+.5)/nx-.5),u=x+l;
            if(s>0&&Math.abs(l)<2.41&&!floor)continue;
            if(s>0&&floor&&nx===3&&i===1&&floor===1&&shop>=0)continue;
            opening(k,hi,pr,u,y,z+s*d*.5,[0,s],min(1.42,w/nx*.52),floor?1.992:2.326,style+i+floor*2+Number(s<0),!simple&&s>0)
         }
         for(let i=0;i<nz;i++){
            let v=z+d*((i+.5)/nz-.5);
            opening(k,hi,pr,x+s*w*.5,y,v,[s,0],min(1.35,d/nz*.49),floor?1.91:2.212,i+style+floor+(s<0?4:0),!simple&&d>7.41)
         }
      }
   }
   if(!simple){
      stoneDoor(k,hi,pr,x,fz,style);
      for(let s of [-1,1]){
         const u=x+s*(w*.5-.546);
         h.rod(u,.346,fz+.161,u,height+.123,fz+.161,.062,.057,deep,5);
         if(w>9.1)canopy(k,u-s*1.584,3.323,fz+.216,min(w*.279,3.826),style%2?0xcd352f:k.block.hue)
      }
   }else{
      b.box(x,1.579,fz+.122,2.621,3.161,.301,sand);
      pr.at(doorMark(style%3),x,1.448,fz+.291,2.331,2.87)
   }
   if(shop>=0){
      let h=floors>1&&!simple?5.673:3.743;
      let width=min(5.861,w*.74);
      b.box(x,h,fz+.323,width+.254,1.638,.629,deep);
      pr.at(shopMark(shop),x,h,fz+.661,width,1.461);
      k.gl.box(x,h+.865,fz+.488,width+.216,.069,.233,gilt);
      for(let corner of [-1,1])for(let u of [-1,1])hi.gl.box(x+(width*.5+.071)*corner,h+.719*u,fz+.646,.076,.064,.063,gilt)
   }
   if(!simple&&d>7.2){
      let rz=back-.157;
      for(let i=-1;i<=1;i++)h.box(x+i*(w*.32),height-.981,rz,.147,1.285,.318,deep)
   }
   roof(k,hi,x,height,z,w,d,pitch,style)
}
export function rows(k,hi,pr){
   let {i,w}=k.block;
   if(w<26){
      if(i%5===2)return;
      house(k,hi,pr,0,-1.46,min(9.12,w-2.819),6.27,i%3===2?2:1,(i+1)%7,(i*7)%16,true);
      return
   }
   let build=(u,v,w,d,n,style,sign=-1)=>house(k,hi,pr,u,v,w,d,n,style,sign);
   if(i===0){
      build(-19.89,.379,11.088,10.418,2,1,0);build(19.37,-.4,10.401,11.133,2,3,1);
      build(-20.63,-12.47,12.339,8.97,3,0);build(19.98,-13.242,10.071,9.335,3,6)
   }else if(i===1){
      build(-15.912,-12.8,11.21,9.58,3,2);build(13.771,-12.291,12.653,10.438,3,3);
      build(-17.21,1.101,10.316,10.189,2,6,2);build(17.83,.21,10.061,10.23,3,1,3)
   }else if(i===2){
      build(1.62,-13.337,14.13,9.01,3,6,4);
      build(-16.35,-6.347,11.678,10.71,2,1,5);build(17.6,-1.131,9.918,9.733,2,5)
   }else if(i===3){
      build(-15.37,.37,10.45,9.68,2,7,6);build(17.28,-6.78,8.514,8.312,2,6,7)
   }else if(i===4){
      build(-18.408,-7.43,8.25,9.69,3,1);build(17.87,1.308,9.617,8.961,2,3,9)
   }else if(i===5){
      build(-15.53,-11.87,10.722,10.839,2,6,10);build(14.921,-12.251,10.643,9.571,2,1,11)
   }else if(i===6){
      build(-15.773,-6.436,10.679,9.812,2,2,12);build(12.916,-9.132,11.171,10.286,2,6,13)
   }else{
      build(-17.391,-6.368,10.28,9.559,2,7,14);build(16.391,-8.02,10.602,10.417,2,3,15)
   }
}
