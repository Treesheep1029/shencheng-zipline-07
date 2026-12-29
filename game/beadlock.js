import * as T from 'three';
import {Batch} from './scenery';
import {tau,sides,rim,roll,point,bevel,basalt,steel,ink,coal,pewter,chrome,day,amber,red,tangerine} from './fairing';
const {sin,cos}=Math;
let tread;
export const hub=.456,track=1.035,axle=1.397;
const honey=0xd69941,bronze=0x885042;
// The half-depth central strip and two staggered rows of blocks give these
// tyres their angular shoulder silhouette when seen head-on.
export function sandTire(){
   if(tread)return tread;
   const b=new Batch();
   roll(b,[[-.152,.014],[-.152,.264,basalt],[-.164,.313,ink],[-.179,.351,coal],[-.166,.407,ink],
      [-.134,.433,basalt],[.134,.433,coal],[.169,.408,ink],[.18,.377,basalt],
      [.174,.324,coal],[.169,.306,ink],[.177,.303,honey],[.192,.287,bronze],[.197,.281,steel],
      [.199,.251,honey],[.187,.246,chrome],[.133,.246,bronze],[.108,.233,basalt],[.11,.213,ink],
      [.153,.187,steel],[.145,.141,pewter],[.142,.062,basalt],[.19,.065,bronze],[.201,.059,honey],[.206,.043,basalt],[.206,0,ink]],32);
   const p=(x,r,a)=>[x,r*cos(a),r*sin(a)];
   for(let i=0;i<28;i++){
      const t=i*tau/28;
      for(let s of sides){
         const a=t+.071*s;
         const strip=(r0,r1)=>[
           p(.165*s,r0,a-.043),p(.166*s,r0,a+.051),
           p(.109*s,r1,a+.078),p(.038*s,r1,a+.061),
           p(.014*s,r1,a-.043),p(.132*s,r1,a-.063)];
         const top=strip(.433,hub),bottom=strip(.392,.413);
         for(let j=0;j<6;j++){
            let k=(j+1)%6;
            b.face(top[j],top[k],bottom[k],bottom[j],j===0?pewter:ink)
         }
         b.face(top[0],top[1],top[2],top[5],basalt);b.face(top[2],top[3],top[4],top[5],i%3?coal:0x262639);
         b.face(p(.164*s,.432,a+.047),p(.176*s,.423,a-.037),p(.178*s,.399,a-.023),p(.173*s,.403,a+.071),coal)
      }
      b.face(p(-.039,.447,t-.064),p(-.033,.448,t+.043),p(.037,.445,t+.093),p(.039,.446,t-.02),pewter);
      rim(b,.2,.266*cos(t),.266*sin(t),0,.011,i%4?0x514140:chrome,5);
      rim(b,.179,0,0,.359,.375,i%14<7?i%7===3?amber:day:ink,1,t,.143)
   }
   // Eight split spokes with the brake rotor visible between the forks.
   for(let i=0;i<8;i++){
      const t=i*tau/8;
      for(let s of sides){
         bevel(b,[p(.203,.071,t),p(.185,.163,t+s*.083),p(.184,.263,t+s*.235),p(.191,.261,t+s*.343),
           p(.199,.137,t+s*.197),p(.209,.072,t+s*.366)],[-.035,0,0],i%4?honey:0xeeb963,bronze)
      }
      rim(b,.206,.089*cos(t),.089*sin(t),0,.015,pewter,6);
      rim(b,.21,.089*cos(t),.089*sin(t),0,.009,chrome,6)
   }
   roll(b,[[.192,.119],[.208,.112,bronze],[.213,.102,honey],[.213,.066,steel],
      [.22,.06,ink],[.223,.046,pewter],[.225,.037,tangerine],[.225,.001,red]],16);
   for(let i=0;i<8;i++){
      let a=tau*i/8;
      rim(b,.218,.087*cos(a),.087*sin(a),0,.012,ink,6)
   }
   const g=b.mesh().geometry;
   g.computeBoundingSphere();tread=g;return g
}

// Lower links, damper and spring are authored along the local y axis.
// A scaled carrier shortens the visible spring as the tyre rises.
let linkGeo;
export function springPack(mat){
    if(!linkGeo){
       const b=new Batch();
       point(b,[0,0,0],[0,1,0],.039,chrome,12);
       for(let y of [.041,.886])point(b,[0,y-.037,0],[0,y+.041,0],.109,y>.1?honey:basalt,10);
       point(b,[0,.314,0],[0,.839,0],.074,pewter,10);
       for(let s of sides)point(b,[0,.091,0],[s*.171,.234,-.056],.022,steel,6);
       const coil=t=>[.084*cos(t*tau*6),.14+t*.703,.084*sin(t*tau*6)];
       for(let j=0;j<42;j++)point(b,coil(j/42),coil((j+1)/42),.016,tangerine,4);
       linkGeo=b.mesh().geometry
    }
    const o=new T.Mesh(linkGeo,mat);return o
}
