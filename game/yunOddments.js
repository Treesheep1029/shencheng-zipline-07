import * as T from 'three';
import {ellipse,cyl,halo,Kit} from './atelier';
import {point,pipe} from './fairing';
import {deep,bronze,edge,gilt,jade,ice,ivory,ink,plated,swag} from './yunPier';
import {kites,terminus} from './yunNest';
import {cinema,bridge} from './yunMatinee';
import {warmth} from './yunGarden';
const {PI,cos,sin}=Math,tau=2*PI;
function shirt(cloth,x,y,z,r,c){
   let shape=[[0,.128],[.27,-.013],[.76,.124],[1.041,.66],[.698,.857],[.536,.641],[.612,1.649],[.0,1.77]];
   for(let s of [-1,1]){
      let p=([w,h])=>[x+w*s*r,y-h*r,z+.148*sin(2*w*s+z)+.276*h*r];
      let o=p([.324,.381]);
      for(let i=1;i<shape.length;i++)cloth.face(o,p(shape[i-1]),p(shape[i]),null,c);
      cloth.face(o,p(shape.at(-1)),p(shape[0]),null,c);
      cloth.face(p([0,.156]),p([.273,-.013]),p([.316,.036]),p([0,.259]),0xffac72)
   }
}
function laundry(k,hi){
   for(let [lane,H,z,x0,x1,n] of [[0,8.814,5.939,-13.581,16.11,13],[1,11.363,-6.269,-15.912,15.14,14],[2,13.088,-12.036,-12.442,10.213,12]]){
      for(let x of [x0,x1]){
          let y=lane?10.9:7.12;
          k.b.rod(x,y,z,x,H+.469,z,.073,.047,bronze,6);
          k.gl.rod(x,H+.33,z,x,H+.658,z,.11,.07,gilt,5);
          k.pin(x,H+.53,z)
      }
      swag(k.b,[x0,H,z],[x1,H,z],1.78,.032,ink,n,([x,y,v],j)=>{
          const tone=[ivory,0x8bd9ed,0xffb8b7,0xfaf6df,0xffc65c,0x73b8c1,0xf4edd9][(j+lane*3)%7];
          if(j%4===3){
             shirt(k.silk,x,y,v,1.13,tone);return
          }
          if(lane===0&&j===6){
             for(let s of [-1,1]){
                let u=x+s*.287;
                k.silk.box(u,y-.29,v,.309,.563,.091,s<0?0xe94539:0xf6f5da);
                ellipse(k.silk,u,y-.61,v+.027,.166,.243,.083,s<0?0xea4438:ivory,8,4);
                ellipse(k.silk,u+s*.202,y-.511,v+.064,.109,.134,.076,s<0?0xea4438:ivory,7,4);
                k.silk.box(u,y-.098,v,.354,.149,.117,gilt)
             }
             return
          }
          let w=.536+.368*k.r(),h=1.323+1.43*k.r(),q=lane+j;
          let p=(l,t)=>[x+l*w+w*.26*t,y-h*t-.056*cos(l*2.711),v+.35*t+.174*sin(l*5.66+q)*(.1+t)];
          for(let u=-5;u<5;u++)for(let [a,b,c] of [[0,.843,tone],[.843,.924,j%2?ivory:jade],[.924,1,tone]]){
             k.silk.face(p(u/5,a),p((u+1)/5,a),p((u+1)/5,b),p(u/5,b),c)
          }
          for(let s of [-1,1])hi.b.box(x+s*w*.84,y,v,.073,.274,.067,bronze)
      })
   }
   for(let [x,z,r] of [[-6.4,1.7,.614],[-4.42,.81,.871],[5.441,-1.17,.937],[6.512,.51,.74]]){
      k.b.rod(x,.086,z,x,.956,z,r*.761,r,0xc98650,16);
      for(let j=0;j<8;j++)halo(hi.b,x,.09+j*.122,z,r*(.77+.035*j),.043,0x8a593f,16);
      cyl(k.silk,x,.687,z,.198,r*.911,ivory,16);
      for(let j=0;j<6;j++)ellipse(hi.silk,x+.331*sin(j),.881,z+.328*cos(j),.354,.28+.16*k.r(),.297,j%2?0x8fdede:ivory,7,4);
      k.hit(x,0,z,r*1.8,.918,r*1.8,{detail:true})
   }
}
function gramophone(k,hi,spins){
   let b=k.b,g=plated(k),l=k.gl,y=2.08,z=-1.714;
   b.box(0,1.082,z,6.257,1.832,5.39,0x774536);
   b.box(0,1.083,z,6.026,1.69,5.501,ink);
   for(let j=0;j<17;j++){
      let x=.339*(j-8),a=.593+.837*Math.abs(sin(j*.379));
      g.box(x,1.069,z+2.801,.204,1.521,.094,bronze);l.box(x,1.032,z+2.866,.069,a,.037,j%3?gilt:ice)
   }
   for(let h of [.194,2.014])g.box(0,h,z,6.519,.201,5.824,edge);
   k.hit(0,0,z,6.513,y+.126,5.821,{roof:true});
   let axle=new Kit(0,0,751,[]);
   cyl(axle.b,.15,.038,0,.172,2.176,ink,56);
   cyl(axle.b,.15,.211,0,.013,.611,0xd62934,48);
   cyl(plated(axle),.15,.232,0,.143,.098,edge,12);
   for(let j=0;j<15;j++)halo(axle.b,.15,.216,0,.71+.091*j,.009,j%3?0x594651:0xa4916e,60);
   for(let i=0;i<4;i++){
      let a=i*PI*.5;axle.gl.box(.15+.426*cos(a),.241,.426*sin(a),.087,.026,.089,gilt)
   }
   let disk=axle.finish(k.g);disk.position.set(.529,y, z+.138);
   spins.push(t=>disk.rotation.y=-t*1.783);
   pipe(g,[[2.428,2.17,z-1.68],[2.428,2.657,z-1.68],[1.55,2.581,z+.359]],.069,edge);
   g.box(1.58,2.487,z+.34,.24,.177,.368,bronze);
   let u=-2.301,w=z-1.627;
   pipe(g,[[u,2.069,w],[u,3.115,w],[u,3.687,w-.523],[u,4.57,w-.684],[u,4.968,w-.3]],.312,edge,13);
   let P=new T.Vector3(u,4.953,w-.442),A=new T.Vector3(.324,.642,.638).normalize(),X=new T.Vector3().crossVectors(A,new T.Vector3(0,1,0)).normalize(),Y=new T.Vector3().crossVectors(A,X);
   let at=(t,a,dr=0)=>{
      let r=(.284+.537*t+3.121*t*t*t)*(1+.062*t*t*cos(12*a))+dr;
      let s=P.clone().addScaledVector(A,5.162*t).addScaledVector(X,r*cos(a)).addScaledVector(Y,r*sin(a));
      return s.toArray()
   };
   for(let j=0;j<60;j++){
      let a=tau*j/60,c=tau*(j+1)/60;
      for(let i=0;i<10;i++){
         let t=i*.1,t1=t+.1;
         g.face(at(t,a),at(t,c),at(t1,c),at(t1,a),[0xffbb51,0xe78438,0xc25e24,0xdf7d34,edge][j%5]);
         if(j%5===0)point(l,at(t,a,.04),at(t1,a,.04),.03,gilt,4)
      }
      point(g,at(1,a),at(1,c),.11,edge);
      point(l,at(.985,a,-.041),at(.985,c,-.041),.047,gilt,4);
      b.face(P.toArray(),at(0,c),at(0,a),null,deep)
   }
   k.hit(u,y,w,1.033,4.672,1.234,{detail:true});
   k.pin(...at(1,PI*.5));k.pin(...at(1,PI*1.5));
   warmth(k,0,z+2.6,5.948)
}
function observatory(k,hi,spins){
   let b=k.b,g=plated(k),l=k.gl,x=0,z=-8.617;
   cyl(b,x,0,z,6.317,7.786,0xf0dcc2,40,7.328);
   for(let [h,w,r,c] of [[.12,.611,7.936,deep],[.901,.139,7.811,bronze],[1.382,.149,7.762,edge],[5.372,.284,7.677,bronze],[5.663,.451,7.792,edge],[6.079,.362,7.832,deep]]){
      cyl(g,x,h,z,w,r,c,40,r,false)
   }
   for(let j=0;j<24;j++){
      let t=j*PI/12,c=cos(t),s=sin(t);
      cyl(b,c*7.614,1.126,z+s*7.614,4.147,.231,0xffefce,6);
      let a=t+.044,q=t+PI/12-.044,pt=(t,y,r=7.76)=>[cos(t)*r,y,z+sin(t)*r];
      b.face(pt(a,1.68),pt(q,1.68),pt(q,5.17),pt(a,5.17),ink);
      for(let i=0;i<3;i++){
         let u=t+.053,v=t+PI/12-.053,y=2.051+i*.932;
         l.face(pt(u,y,7.79),pt(v,y,7.79),pt(v,y+.841,7.79),pt(u,y+.841,7.79),j%3?ice:gilt)
      }
   }
   ellipse(g,0,6.248,z,7.379,6.956,7.379,(i,j)=>j===1?edge:i%3?0x238a88:0x146078,36,12,0,PI/2);
   for(let j=0;j<12;j++){
      let a=j*PI/6,at=u=>[cos(a)*sin(u)*7.441,6.248+cos(u)*7.022,z+sin(a)*sin(u)*7.441];
      let list=Array.from({length:13},(_,i)=>at(i*PI/24));
      pipe(g,list,.092,edge,6)
   }
   for(let [u,v] of [[15.33,1.694],[14.02,3.012],[12.51,5.097],[10.66,6.479],[7.483,7.569]]){
      k.hit(x,0,z,v*1.93,u-2.038,v*1.93,{roundWall:true,roof:true})
   }
   cyl(g,x,13.136,z,.751,1.881,bronze,24,1.279);
   cyl(l,x,13.862,z,.219,1.289,ice,24);
   k.hit(0,13.29,z,3.74,.812,3.74,{roof:true});
   // The sighting deck is wide enough for two people standing clear of
   // the rotating eyepiece. Keep the collision surface flush with the rim.
   for(let [y,h,r,col] of [[13.71,.215,3.216,deep],[13.915,.134,3.283,bronze],[14.042,.06,3.211,ink]]){
      cyl(g,x,y,z,h,r,col,36)
   }
   halo(l,x,14.113,z,2.994,.031,gilt,48);
   for(let i=0;i<32;i++){
      let t=PI*i/16;
      point(g,[sin(t)*2.689,14.11,z+cos(t)*2.689],[sin(t)*(i%4?2.817:2.941),14.11,z+cos(t)*(i%4?2.817:2.941)],.027,edge,5)
   }
   k.hit(0,13.651,z,6.38,.452,6.38,{roundWall:true,roof:true});
   let body=new Kit(0,0,66,[]),a=plated(body);
   const A=new T.Vector3(.787,.527,.311).normalize();
   let pos=(v)=>A.clone().multiplyScalar(v).toArray();
   for(let [t,u,r,R,col] of [[-3.72,-3.41,.642,.782,edge],[-3.4,-1.89,.601,.612,ink],[-1.891,-1.41,1.025,1.164,bronze],[-1.41,1.956,1.001,1.182,ivory],[1.931,2.317,1.248,1.302,edge],[2.286,4.887,1.252,1.368,0x168586],[4.831,5.369,1.473,1.566,edge],[5.341,5.623,1.536,1.482,bronze],[5.626,5.631,1.435,.001,0x226a94]]){
      point(a,pos(t),pos(u),r,col,18,R)
   }
   for(let d of [-1.105,1.466,2.611,4.534])point(a,pos(d),pos(d+.137),d>2?1.378:1.143,edge,17);
   point(body.gl,pos(5.656),pos(5.661),1.279,ice,18,.613);
   ellipse(body.gl,...pos(5.654),.717,.722,.72,0x56bbd1,10,5);
   let scope=body.finish(k.g);scope.position.set(0,14.669,z);
   spins.push(t=>scope.rotation.y=.386*sin(.173*t)+.14);
   k.pin(0,16.298,z);
   for(let [w,h] of [[5.771,2.892],[4.922,2.39],[4.247,1.838]]){
      halo(g,0,.031,4.736,w,.042,bronze,48,'y',h/w);
      ellipse(l,w,.113,4.736,.186,.186,.189,gilt,8,4)
   }
}
export function skyLandmarks(k,hi,pr,spins){
   let i=k.block.i;
   if(i===1)laundry(k,hi);
   if(i===2)gramophone(k,hi,spins);
   if(i===3)observatory(k,hi,spins);
   if(i===4)cinema(k,hi,pr,spins);
   if(i===5)bridge(k,hi,pr,spins);
   if(i===6)kites(k,hi,pr,spins);
   if(i===7)terminus(k,hi,pr,spins)
}
