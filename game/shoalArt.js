import * as T from 'three';
import {Batch} from './scenery';
import {halo,cyl,ellipse} from './atelier';
import {carpHull,carpFinish} from './koi';
import {deep,bronze,gilt,jade,edge,ice,ivory,plated} from './yunPier';
import {motorMetal,motorLight,point,pipe} from './fairing';
import {schools,swim} from './shoalPath';
const {sin,cos,PI,max,min}=Math,tau=2*PI;
const disk=(p,r,n)=>Array.from({length:n+1},(_,i)=>p(tau*i/n,r));
const coal=0x16314a;
const height=1.777,scale=1.525;
export function highMooring(k){
   const b=plated(k),g=k.gl,x=19.37,z=-.4,t=12.811;
   for(let i=0;i<8;i++){
      let a=i*PI/4,X=x+2.92*cos(a),Z=z+2.92*sin(a);
      cyl(b,X,7.551,Z,4.731,.144,deep,9,.208);
      for(let u of [9.61,11.31,11.81])cyl(b,X,u,Z,.117,.216,edge,8);
      point(b,[X,10.882,Z],[x+4.076*cos(a),12.267,z+4.076*sin(a)],.138,bronze,7)
   }
   for(let [u,d,r,col,R] of [[-1.33,.683,2.646,jade,4.041],[-.669,.136,3.918,edge,4.276],[-.543,.413,4.267,deep,4.247],[-.119,.127,4.391,bronze,4.328]]){
      cyl(b,x,t+u,z,d,r,col,40,R)
   }
   k.hit(x,9.1,z,5.94,3.286,5.94,{roundWall:true,roof:true});
   k.hit(x,t-.639,z,8.649,.649,8.649,{roundWall:true,roof:true});
   cyl(b,x,t+.009,z,.018,4.137,coal,44);
   for(let r of [.83,1.212,3.076,3.77,4.233])halo(g,x,t+.042,z,r,.036,r>3.4?gilt:ice,52);
   for(let i=0;i<24;i++){
      let a=tau*i/24;
      const p=(d,q=0,h=.044)=>[x+cos(a)*d+sin(a)*q,t+h,z+sin(a)*d-cos(a)*q];
      b.face(p(1.372),p(2.336,.264),p(2.958),p(2.336,-.264),i%2?jade:0x187897);
      g.face(p(1.643),p(2.384,.061),p(2.871),p(2.384,-.061),i%3?gilt:ice);
      if(i%3===0){
         g.face(p(3.191),p(3.467,.161),p(3.689),p(3.467,-.161),gilt);
         let [X,,Z]=p(4.188);
         cyl(b,X,t-.421,Z,.523,.153,edge,8);
         cyl(g,X,t+.09,Z,.205,.128,ice,6,.036)
      }else g.face(p(3.182,.038),p(3.613,.034),p(3.613,-.034),p(3.182,-.038),ice)
   }
   for(let j of [1,-1]){
      const p=(u,v)=>[x+u,t+.051,z+j*v];
      g.face(p(-.576,0),p(-.106,.329),p(.644,0),p(0,.088),gilt);
      g.face(p(-.26,0),p(-.663,.318),p(-.558,0),null,ice)
   }
}
function engineFan(){
   const b=new Batch(),h=new Batch();
   for(let i=0;i<5;i++){
      const a=i*tau/5;
      const p=(v,w,x=0)=>[x,cos(a)*v-sin(a)*w,sin(a)*v+cos(a)*w];
      b.face(p(.08,.069,.048),p(.535,.233,.072),p(.823,-.043,-.018),p(.317,-.128,-.064),i%2?ivory:edge);
      h.face(p(.541,.235,.078),p(.826,-.039,-.013),p(.79,.102,.014),null,gilt)
   }
   point(b,[-.23,0,0],[.163,0,0],.271,edge,14,.146);
   ellipse(h,.167,0,0,.101,.114,.114,ice,10,6);
   const g=new T.Group();
   g.add(b.mesh(motorMetal,false),h.mesh(motorLight,false));
   return g
}
function flywheel(side,b,h){
   const s=side;
   const ring=(a,r,x=.0)=>[s*(2.012+x),cos(a)*r+.16,sin(a)*r-.469];
   for(let [x,r,w,col] of [[-.162,.984,.112,coal],[0,.944,.082,bronze],[.127,.977,.039,edge]]){
      pipe(b,disk((a,r)=>ring(a,r,x),r,24),w,col,5)
   }
   for(let i=0;i<16;i++){
      const a=i*PI/8;
      point(b,ring(a,.912,.148),ring(a,1.096,-.137),.063,deep,5);
      h.face(ring(a,.989,.163),ring(a+.097,.989,.163),ring(a+.097,1.085,.163),ring(a,1.085,.163),i%4?ice:gilt)
   }
   halo(h,s*2.163,.16,-.469,.889,.028,ice,32,'x');
   const o=engineFan();
   o.position.set(s*2.086,.16,-.469);o.scale.x=s;
   return o
}
function silkFin(row,side){
    const b=new Batch(),h=new Batch(),group=new T.Group();
    group.position.set(side*1.71,.05,.071);group.scale.x=side;
    const p=(u,v,a=0)=>[
       u*(2.226+2.145*sin(2.416*v)-.968*v),
       (.292+.754*cos(2.173*v))*u+.276*sin(u*PI)+a,
       v*.916+u*(4.291*v-.533+.472*sin(v*tau))
    ];
    for(let j=0;j<14;j++){
       const a=j/14,d=(j+1)/14;
       const tip=1-.087*(j%2),tip2=1-.087*((j+1)%2);
       for(let [u,v,c] of [[.038,.557,row.shade],[.561,.826,row.main],[.828,.91,row.gold]]){
          b.face(p(u,a),p(v,a),p(v,d),p(u,d),c)
       }
       b.face(p(.91,a),p(tip,a),p(tip2,d),p(.91,d),j%4?row.shade:row.main);
       point(h,p(.5,a,.024),p(tip,a,.027),.012,j%2?gilt:ice,4);
       point(b,p(0,a,.026),p(.613,a,.022),.049,edge,5,.013);
       point(h,p(tip,a),p(tip2,d),.024,gilt,4);
       let t=(a+d)*.5;
       h.face(p(.619,t,.069),p(.71,a+.019,.042),p(.794,t,.053),p(.71,d-.019,.042),j%2?gilt:ice)
    }
    group.add(b.mesh(motorMetal,false),h.mesh(motorLight,false));
    return group
}
function bridle(row,finish){
   const craft=new T.Group(),b=new Batch(),h=new Batch(),fans=[],fins=[];
   const hull=new T.Mesh(carpHull(row),finish);
   for(let s of [-1,1]){
      let fly=flywheel(s,b,h),silk=silkFin(row,s);
      fans.push(fly);fins.push(silk);craft.add(fly,silk);
      const lip=(x,y,z)=>[x*s,y,z];
      pipe(b,[lip(.8,1.76,-1.422),lip(1.64,1.269,-1.227),lip(2.102,.645,-.723)],.077,bronze,7);
      pipe(h,[lip(.906,1.784,-1.441),lip(1.694,1.286,-1.23),lip(2.124,.648,-.726)],.029,ice,5);
      // The brass antlers grow in front of the saddle and out of the pilot's path.
      const band=[lip(.577,1.324,-2.613),lip(.883,1.817,-2.409),lip(1.176,2.101,-1.919),lip(1.308,2.683,-1.672)];
      pipe(b,band,[.161,.11,.087,.013],row.gold,7);
      point(b,band[1],lip(.946,2.403,-2.58),.085,edge,6,.019);
      point(b,band[2],lip(1.777,2.38,-2.342),.084,edge,6,.037);
      for(let [x,y,z] of [band[3],lip(.946,2.403,-2.58),lip(1.777,2.38,-2.342)])ellipse(h,x,y,z,.066,.119,.071,gilt,7,5);
      for(let i=0;i<6;i++){
         let end=lip(2.3+.164*i,-1.217-.19*i,.446+i*.351);
         point(b,lip(1.981,-.45,.226+i*.171),end,.015,edge,5);
         ellipse(h,...end,.067,.186,.073,i%2?ice:gilt,8,5)
      }
   }
   cyl(b,0,1.774,0,.033,1.09,deep,20);
   halo(h,0,1.815,0,1.089,.032,ice,32);
   for(let j=0;j<7;j++){
      const a=j*tau/7,m=(d,w)=>[cos(a)*d-sin(a)*w,1.821,sin(a)*d+cos(a)*w];
      h.face(m(.239,0),m(.68,.179),m(.965,0),m(.68,-.179),j<row.i?gilt:0x128d96)
   }
   ellipse(h,0,1.267,-2.861,.386,.426,.381,ice,11,6);
   hull.userData.noMirror=true;
   craft.add(hull,b.mesh(motorMetal,false),h.mesh(motorLight,false));
   craft.scale.setScalar(scale);craft.userData.noMirror=true;
   let board={kind:'skyfish',name:row.name+' · 灯鲤',ride:true,electric:true,w:2.644*scale,d:3.56*scale,glideHook:true};
   function shift(t){
      swim(row.i,t,board);
      craft.position.set(board.x,board.y-height*scale,board.z);
      craft.rotation.y=-board.a;flutter(t)
   }
   function flutter(t,reach=1){
      for(let j=0;j<2;j++){
         fans[j].rotation.x=(j?1:-1)*(t*3.11+row.i);
         fins[j].rotation.z=(j?1:-1)*(.054+.232*sin(t*2.921+.238*j+row.i));
         fins[j].rotation.y=.096*cos(t*1.976+row.i)+(1-reach)*.822*(j?1:-1)
      }
   }
   shift(0);
   return {craft,board,shift,flutter}
}
export function fleet(parent){
   let finish=carpFinish(),group=new T.Group();
   const fish=schools.slice(1,8).map(row=>bridle(row,finish));
   for(let q of fish)group.add(q.craft);
   parent.add(group);
   return {group,fish,shift(t){for(let q of fish)q.shift(t)}}
}

// The seventh ferry contracts into a pocket lantern and unfolds on command.
// Keep its shaders and geometry separate from the full-sized river crossing.
export function carpRider(){
   const metal=carpFinish(),kit=bridle(schools[7],metal),root=kit.craft;
   let last=-2,phase=0;
   root.rotation.set(0,0,0);
   function animate(t,lens){
      let ride=lens.y<-.044,size=lens.scale;
      let dt=min(.08,max(0,t-last));last=t;
      phase+=dt*(1.137+min(1,lens.charge)*2.186);
      root.scale.setScalar(size);
      root.position.set(0,lens.y,lens.display?-1.127*size:0);
      root.rotation.set(ride?0:.056*sin(t*3.124),ride?0:.081*sin(t*2.643),ride?0:.059*sin(t*2.133));
      kit.flutter(phase,lens.fold??1)
   }
   function dispose(){
      root.removeFromParent();
      root.traverse(o=>{if(o.isMesh)o.geometry.dispose()});
      metal.dispose()
   }
   return {root,animate,dispose}
}
