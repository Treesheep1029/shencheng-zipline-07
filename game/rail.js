import * as T from 'three';
import {Kit,mat,TAU,ellipse,cyl,halo,glowSign,panel,sin,cos} from './atelier';
import {S,WHARF,QUAY,tileDist} from './topo';
const {PI,abs}=Math;
const ink=0x34364f,metal=0x778197,cream=0xe9ddcc,lime=0x6df5bf,hot=0xfa4855,amber=0xffbb4d;
const H=12.73,X=-410,Z=82,Y=574,W=574,R=20,A=W-X-2*R,B=Y-Z-2*R,Q=PI*R*.5;
const LEN=2*(A+B)+4*Q;
export const railLength=LEN;
const mod=(n,b)=>((n%b)+b)%b;
export function onRail(s,lateral=0){
   let k=mod(s,LEN),x=0,z=0,a=0;
   const turn=(u,v,t)=>{x=u+R*sin(t);z=v-R*cos(t);a=t};
   // Residual distances at the four corners and straightaways.
   const ne=k-A,east=ne-Q,se=east-B,south=se-Q,sw=south-A,west=sw-Q,nw=west-B;
   if(k<A){x=X+R+k;z=Z;a=0}
   else if(ne<Q)turn(W-R,Z+R,ne/R);
   else if(east<B){z=Z+R+east;x=W;a=PI/2}
   else if(se<Q)turn(W-R,Y-R,PI/2+se/R);
   else if(south<A){x=W-R-south;z=Y;a=PI}
   else if(sw<Q)turn(X+R,Y-R,PI+sw/R);
   else if(west<B){z=Y-R-west;x=X;a=PI*1.5}
   else turn(X+R,Z+R,PI*1.5+nw/R);
   return {x:x-sin(a)*lateral,z:z+cos(a)*lateral,fx:cos(a),fz:sin(a),a:a+PI/2,y:H}
}
const stops0=[
 ['金融城',-287-X-R],['弄堂口',123-X-R],['北广场',451-X-R],
 ['虹口街',A+Q+369-Z-R],
 ['临港',A+B+2*Q+W-R-451],['世博园',A+B+2*Q+W-R-41],['电影厂',A+B+2*Q+W-R+287],
 ['浦江路',A*2+B+3*Q+Y-R-287]
];
export const stations=stops0.map(([name,s],i)=>({name,i,s,...onRail(s)}));
const speed=24.1,ramp=2.81,hold=5.4;
let period=0;
for(let i=0;i<stations.length;i++){
 let a=stations[i],b=stations[(i+1)%stations.length],span=mod(b.s-a.s,LEN);
 let run=span/speed+ramp;
 a.leave=period+hold;a.run=run;a.span=span;a.wait=period;
 period+=hold+run
}
export const railPeriod=period;
export function trainAt(time,trainIndex){
 const reverse=trainIndex%2!==0,d=reverse?-1:1;
 let t=mod((time+(trainIndex*.25+.071)*period)*d,period);
 let p=stations.findLast?stations.findLast(v=>v.wait<=t):stations.filter(v=>v.wait<=t).at(-1);
 let tau=t-p.leave,run=p.run,dist=0,vel=speed;
 if(tau<=0){dist=0;vel=0}
 else if(tau<ramp){dist=tau*tau*speed/(2*ramp);vel=tau*speed/ramp}
 else if(tau>run-ramp){dist=p.span-speed*(run-tau)**2/(2*ramp);vel=speed*(run-tau)/ramp}
 else dist=(tau-ramp*.5)*speed;
 return {s:p.s+dist,v:vel*d,d,p,waiting:vel===0,next:vel===0?p:stations[reverse?p.i:(p.i+1)%stations.length]}
}
function trainCar(front,back,color){
 const k=new Kit(0,0,1,[]),b=k.b,g=k.gl;
 b.box(0,1.91,0,3.32,2.88,10.03,0xeae1cf);
 b.box(0,2.07,0,3.391,1.56,10.1,0x152542);
 b.box(0,3.31,0,3.27,.38,10.08,0xadc0c8);
 b.box(0,3.61,.31,2.42,.28,6.03,0x657385);
 b.box(0,.39,0,2.55,.78,9.8,0x252939);
 for(let s of [-1,1]){
    let x=1.691*s;
    b.box(x,1,0,.036,.79,10.16,color);
    g.box(x,1.29,0,.091,.164,10.19,color);
    for(let j=0;j<5;j++){
       let z=(j-2)*1.94;
       b.box(x,2.13,z,.124,1.34,1.72,0x365175);
       g.box(x+.061*s,2.41,z,.086,.63,1.534,0xffcf7b);
       b.box(x+.138*s,2.09,z,.09,1.26,.08,ink);
       if(j%3===1){
          b.box(x,1.11,z,.13,.96,1.72,metal);
          b.box(x+.087*s,1.47,z,.084,1.7,.084,ink)
       }
    }
    for(let j of [-3.79,-2.41,2.41,3.79])b.rod(s*1.03,.43,j,s*1.48,.43,j,.406,.417,ink,8)
 }
 for(let s of [-1,1]){
    let end=s<0?front:back;
    if(end){
       b.box(0,1.22,5.12*s,3.26,1.11,.47,color);
       g.box(0,2.96,5.19*s,2.01,.205,.16,0xffb842);
       b.box(0,2.28,5.12*s,2.67,1.09,.35,0x142a49);
       for(let v of [-1,1])g.box(v*1.04,1.22,s*5.416,.81,.306,.186,front?0xe1fafe:0xff234e)
    }else b.box(0,1.92,5.26*s,2.73,2.54,.52,0x46425f)
 }
 return k.finish()
}
function platform(k,stop){
 let b=k.b,g=k.gl,flip=abs(stop.fx)<.9;
 const box=(x,y,z,w,h,d,c,l=false)=>flip?(l?g:b).box(z,y,x,d,h,w,c):(l?g:b).box(x,y,z,w,h,d,c);
 const slab=(z,h,bottom,w,d)=>flip?k.solid(z,0,d,w,h,bottom,{platform:true}):k.solid(0,z,w,d,h,bottom,{platform:true});
 for(let side of [-1,1]){
    box(0,H+.16,side*6.42,51.53,1.51,4.46,0x8384a4);
    box(0,H+.94,side*4.69,51.46,.036,.156,amber,true);
    slab(side*6.42,H+.932,H-.59,51.48,4.46);
    box(0,H+6.26,side*6.59,54,.479,5.51,0x2e4563);
    box(0,H+6.26,side*9.34,54,.23,.122,lime,true);
    slab(side*6.59,H+6.502,H+6,54,5.51);
    for(let x of [-23.6,-12,0,12,23.6]){
       box(x,H+3.46,side*8.15,.41,5.4,.41,ink);
       box(x,H+5.96,side*6.27,6.26,.11,1.03,cream,true);
       if(abs(x)===12){
          box(x,H+2.1,side*7.78,6.77,2.34,.37,ink);
          if(flip)k.ad.add(15,side*7.54,H+2.37,x,6.41,1.62,-PI*.5*side);
          else k.ad.add(15,x,H+2.37,side*7.54,6.41,1.62,side>0?PI:0)
       }
    }
    if(flip)glowSign(k,15,9.51*side,H+5.78,0,12.69,3.14,side*PI/2);
    else glowSign(k,15,0,H+5.78,side*9.51,12.69,3.14,side===1?0:PI)
 }
}
export function railway(scene,solids,add,movers){
 const stops=stations;
 const n=Math.ceil(LEN/4.04),section=LEN/n;
 for(let chunk=0;chunk<n;chunk+=44){
    const k=new Kit(0,0,43,solids);
    let b=k.b,g=k.gl;
    for(let i=chunk;i<Math.min(n,chunk+44);i++){
       let left=onRail(i*section),right=onRail((i+1)*section);
       let a=(q,v,h)=>[q.x-v*q.fz,H+h,q.z+v*q.fx];
       const ribbon=(m,o,p,u,v,c)=>m.face(a(left,o,u),a(left,p,v),a(right,p,v),a(right,o,u),c);
       ribbon(b,-4.22,4.22,-.12,-.12,0x464556);
       // The underside is often a whole screen during a low swing.
       // Fold the box girders into the deck, with the bottom flange and
       // recess lights still inside the original clearance envelope.
       ribbon(b,-4.26,4.26,-.74,-.74,i%4===3?0xa5a7b0:0x9296a3);
       const cross=(v,h,f)=>[left.x-v*left.fz+left.fx*f,H+h,left.z+v*left.fx+left.fz*f];
       for(let s of [-1,1]){
          const a=s*.14;
          b.face(cross(-4.15,-.74,a),cross(4.15,-.74,a),cross(4.15,-1.135,a),cross(-4.15,-1.135,a),0x858495)
       }
       b.face(cross(-4.21,-1.13,-.177),cross(4.21,-1.13,-.177),cross(4.21,-1.13,.177),cross(-4.21,-1.13,.177),0xbab7be);
       ribbon(b,-.46,.46,-.808,-.808,0x535469);
       if(i%3!==0)ribbon(g,-.066,.066,-.82,-.82,0xffdfaf);
       for(let s of [-1,1]){
         ribbon(b,4.26*s,4.26*s,-1.2,.17,metal);
         ribbon(b,3.92*s,4.26*s,-1.2,-1.2,0xbab7be);
         ribbon(b,3.92*s,3.92*s,-1.2,-.74,0x555772);
         for(let u of [.91,3.18]){
            ribbon(b,u*s,u*s,-1.142,-.735,0x666985);
            ribbon(b,(u-.2)*s,(u+.2)*s,-1.159,-1.159,0xb0b5be)
         }
         ribbon(b,s*1.68,s*2.37,-.811,-.811,0x454667);
         ribbon(b,s*1.84,s*1.94,-.86,-.86,s===1?0xd58362:0x6dc2aa);
         if((i+1)%4===0)ribbon(g,s*2.12,s*2.24,-.873,-.873,s===1?0xffc985:0x8aecec);
         ribbon(g,4.28*s,4.28*s,-.95,-.79,s===1?0xffac6d:lime);
         for(let v of [1.24,3.19])ribbon(b,(v-.13)*s,(v+.13)*s,.03,.03,0xa9a7af)
       }
       b.rod(...a(left,-4,-.074),...a(left,4,-.074),.084,.084,ink,4);
    }
    let at=onRail(Math.min(n-1,chunk+22)*section);add(k.finish(scene),at.x,at.z,477)
 }
 // Walkable spans and portal supports. The structure spans the street without a median post.
 for(let s=0;s<LEN;s+=10.17){
   const m=onRail(s+5.08),q=abs(m.fx)>.96,h=abs(m.fz)>.96;
   solids.push({x:m.x,z:m.z,w:q?10.41:h?8.51:8.92,d:h?10.41:q?8.51:8.92,h:H+.076,bottom:H-1.1,rail:true,detail:true})
 }
 let pillar=new Kit(0,0,83,solids),b=pillar.b,g=pillar.gl;
 for(let row of [0,1])for(let flip of [false,true]){
   for(let l=(flip?Z:X)+S*.5;l<(flip?Y:W);l+=S){
      let x=flip?(row?X:W):l,z=flip?l:(row?Y:Z);
      if(x<-23&&x>-144)continue;
      const pt=(r,y)=>flip?[x+r,y,z]:[x,y,z+r];
      for(let s of [-1,1]){
         let [dx,h,dz]=pt(s*10.57,5.67);
         b.box(dx,h,dz,.962,11.42,1.03,0x818195);
         b.box(dx,.61,dz,1.32,1.22,1.29,ink);
         b.rod(...pt(s*10.58,7.41),...pt(s*5.84,11.24),.51,.63,0x83969b,6);
         g.box(dx,7.48,dz,.99,.37,1.04,lime);
         pillar.solid(dx,dz,.982,1.04,11.53,0,{pole:true})
      }
      b.box(x,11.33,z,flip?22.29:1.52,1.01,flip?1.58:22.29,0xa2a1a3)
   }
 }
 pillar.finish(scene);
 for(let station of stops){
   let k=new Kit(station.x,station.z,4187,solids);
   platform(k,station);add(k.finish(scene),station.x,station.z,359)
 }
 const sets=[];
 for(let t=0;t<4;t++){
   const cars=[];
   for(let j=0;j<4;j++){
     let body=trainCar(!j,j===3,t%2?hot:0x0fa78f),o={id:300+4*t+j,x:0,y:H+3.81,z:0,a:0,w:3.29,d:10.57,kind:'train',train:t,car:j,mesh:body};
     o.reelAhead=lead=>{
        const q=trainAt(o.railTime+lead,o.train);
        const a=onRail(q.s+(1.5-o.car)*10.81*q.d,2.18*q.d);
        a.y=o.y;return a
     };
     scene.add(body);movers.push(o);cars.push(o)
   }
   sets.push(cars)
 }
 let offset=0;
 function move(t,x,z){
   for(let i=0;i<4;i++){
     let q=trainAt(t+offset,i);
     for(let o of sets[i]){
       const a=onRail(q.s+(1.5-o.car)*10.81*q.d,2.18*q.d);
       o.railTime=t+offset;o.x=a.x;o.z=a.z;o.a=a.a+(q.d<0?PI:0);
       o.vx=a.fx*q.v;o.vz=a.fz*q.v;o.next=q.next.name;o.wait=q.waiting;
       let g=o.mesh;
       g.position.set(o.x,H+.071,o.z);g.rotation.y=-o.a;
       g.visible=(o.x-x)**2+(o.z-z)**2<381**2
     }
   }
 }
 return {move,sets,stops,filmTime(t){return mod(t-offset,railPeriod)},sync(t,x,z){
   const stop=stations.reduce((a,b)=>Math.hypot(x-b.x,z-b.z)<Math.hypot(x-a.x,z-a.z)?b:a);
   offset=stop.wait+1.47-railPeriod*.071-t;move(t,x,z)
 }}
}
