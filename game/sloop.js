import * as T from 'three';
import {sloops,followWind} from './regattaline';
import {person} from './people';
import {Batch} from './scenery';
import {mat} from './atelier';
import {wake} from './sampan';
import {U} from './look';
import {beam,tau} from './tillage';
const {PI,sin,cos,pow}=Math;
const bone=0xfff5d7,metal=0x1a3551,oat=0xda9853,teak=0x81462a,sheet=0xfffdf1;
const pennants=[0xff5842,0x1aacc4,0xfbb036,0x198fa6,0xf57395,0x3982cd,0xf7b536,0x57ceda,0xda4224];
function sail(i,pigment){
  const q=new Batch(),side=i%2?-1:1;
  const luff=(u,v)=>[
     side*u*(1-v)*3.49+side*(1.022+.666*v)*sin(u*PI)*pow(1-v,.553),
     3.824+17.602*v+u*(1-v)*1.062,
     -.591+8.651*u*(1-v)+1.878*u*v+.292*v
  ];
  const jib=(u,v)=>[
     -side*(.916+.19*v)*sin(u*PI)*pow(1-v,.533)-side*.19,
     3.57+15.22*v+u*(1-v)*1.045,
     -.961-(1-v)*(7.349-6.92*u)-.291*v
  ];
  for(let fn of [luff,jib]){
     for(let j=0;j<16;j++){
        let v=j/16,w=(j+1)/16;
        for(let a=0;a<9;a++){
           let u=a/9,m=(a+1)/9;
           const main=fn===luff;
           let stripe=main?j===0||j===10||j===11||j>=14:j<2||j===9||j>=13;
           let c=stripe?pigment:a===0&&main||j===1&&main||j===2&&!main?bone:sheet;
           q.face(fn(u,v),fn(m,v),fn(m,w),fn(u,w),c);
           if(main&&a%3===1)q.rod(...fn(u,v),...fn(u,w),.014,.015,0xa49b8c,3);
           if(a===0||a===8)q.rod(...fn(a===0?0:1,v),...fn(a===0?0:1,w),.028,.033,metal,4)
        }
     }
  }
  // A compass rose follows the billow of both sides of the mainsail.
  for(let f of [-1,1]){
      const offset=(v,d)=>[v[0]+f*d,v[1],v[2]];
      for(let n=0;n<32;n++){
         let at=(v,r)=>offset(luff(.48+cos(v*tau/32)*r*.272,.374+sin(v*tau/32)*.093*r),.053);
         q.face(at(n,1),at(n,.862),at(n+1,.862),at(n+1,1),pigment);
         if(n%4===0){
           const h=n%8?1.12:.681;
           q.face(at(n-4,.215),at(n,h),at(n+4,.215),at(n,0),metal)
         }
      }
  }
  for(let a=0;a<8;a++){
     let at=(u,t)=>[.112*sin(u*6.118),21.958+(.51*(1-u))*t,u*2.693-.053];
     q.face(at(a/8,-1),at((a+1)/8,-1),at((a+1)/8,1),at(a/8,1),a<2?bone:pigment)
  }
  q.rod(...luff(0,0),...luff(1,0),.129,.072,metal,7);
  let cloth=mat.stone.clone();
  let prior=mat.stone.onBeforeCompile;
  cloth.customProgramCacheKey=()=> 'mainsail';
  cloth.onBeforeCompile=(shader,v)=>{
     prior.call(cloth,shader,v);
     if(!shader.vertexShader.includes('uniform float fTime'))shader.vertexShader='uniform float fTime;\n'+shader.vertexShader;
     shader.uniforms.fTime=U.fTime;
     shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float tick=fTime*2.649;
       float windForce=min(1.,abs(transformed.z)*.427);
       float waveV=sin(tick-transformed.z*.81-transformed.y*.612)+.274*sin(tick*2.084+transformed.y);
       transformed.x+=windForce*waveV*(transformed.y>21.55?.426:.128);
     `)
  };
  return q.mesh(cloth)
}
function boat(i){
   const body=new Batch(),rail=new Batch(),l=new Batch(),pigment=pennants[i],c=i%3?bone:metal;
   let spine=[[-8.09,.12,.32],[-6.45,1.11,.13],[-5.062,1.663,.095],[-2.912,2.059,.052],[.108,2.136,.022],[2.825,2.074,.013],[5.211,1.878,.017],[6.717,1.727,.011]];
   const at=(j,k,y,m=1)=>[k*(spine[j][1]*m),spine[j][2]+y,spine[j][0]];
   for(let j=1;j<spine.length;j++){
      for(let k=0;k<9;k++){
         let a=k*2/9-1,b=a+2/9;
         body.face(at(j-1,a,.951),at(j-1,b,.951),at(j,b,.951),at(j,a,.951),k%2?0xca9258:0xb7814b)
      }
      for(let s of [-1,1]){
         const levels=[[1.029,1,bone],[.771,.995,c],[.517,.987,pigment],[.296,.949,c],[.041,.894,metal],[-.517,.699,pigment],[-1.23,.488,metal]];
         for(let k=1;k<levels.length;k++){
            let [h,f]=levels[k-1],[m,q,r]=levels[k];
            body.face(at(j-1,s,h,f),at(j,s,h,f),at(j,s,m,q),at(j-1,s,m,q),r)
         }
         beam(body,...at(j-1,s,.949),...at(j,s,.949),.133,.116,metal);
         for(let h of [1.47,1.832])rail.rod(...at(j-1,s,h),...at(j,s,h),.029,.038,h>1.6?bone:metal,5);
         rail.rod(...at(j,s,1.07),...at(j,s,1.852),.05,.042,metal,5);
         if(j>1&&j<7){
            rail.rod(...at(j,s,.318,1.041),...at(j,s,.908,1.049),.163,.117,bone,6);
            l.rod(...at(j,s,.403,1.051),...at(j,s,.518,1.051),.174,.147,0xff9e52,7)
         }
      }
   }
   body.face(at(7,-1,.955),at(7,1,.955),at(7,1,-.819,.645),at(7,-1,-.819,.645),c);
   body.box(0,1.286,1.317,2.812,.648,6.989,bone);
   body.box(0,1.842,2.048,2.514,.556,5.231,metal);
   body.box(0,2.234,2.061,2.857,.257,5.593,bone);
   for(let s of [-1,1]){
       for(let j=-1;j<3;j++)l.box(1.267*s,1.928,j*1.176+1.442,.099,.387,.904,0xffc67b);
       body.box(1.133*s,2.428,1.982,.087,.153,5.285,pigment);
       body.rod(1.978*s,1.102,-2.262,0,12.734,-.278,.036,.019,metal,4);
       body.rod(1.636*s,1.132,6.511,0,16.582,-.304,.031,.018,metal,4);
       body.rod(1.32*s,2.334,4.48,0,4.052,4.441,.052,.03,metal,4);
       l.box(1.273*s,2.691,4.456,.18,.313,.181,s>0?0x3affce:0xff4444)
   }
   l.box(0,1.883,4.643,1.891,.431,.135,0xffb872);
   body.rod(0,.946,-.38,0,22.721,-.13,.153,.071,metal,8);
   body.rod(0,1.284,-7.898,0,2.547,-8.612,.069,.048,metal,6);
   body.rod(0,2.521,-8.614,0,19.452,-.57,.04,.031,metal,5);
   for(let j=0;j<5;j++)body.rod(0,1.628+j*4.95,-.364,0,2.026+j*4.95,-.348,.163,.166,oat,7);
   l.rod(0,22.709,-.138,0,23.036,-.138,.117,.117,0xff6831,6);
   let root=new T.Group(),rig=new T.Group(),top=sail(i,pigment),detail=rail.mesh(mat.stone),hull=body.mesh(mat.stone);
   let glow=l.mesh(mat.lamp,false);
   const skipper=person([10,11,12,4,6,2,7,1,3][i]);
   skipper.position.set(.53,.988,5.809);skipper.rotation.y=PI+.36;
   let stand=new Batch();
   stand.box(.62,1.374,5.204,.731,.782,.476,metal);
   stand.box(.62,1.815,5.204,.769,.168,.599,bone);
   for(let j=0;j<12;j++){
       let f=a=>[.62+cos(a*tau/12)*.221,1.863+sin(a*tau/12)*.221,5.465];
       stand.rod(...f(j),...f(j+1),.021,.023,teak,4)
   }
   let controls=stand.mesh(mat.stone);
   detail.add(controls,skipper);
   rig.add(top,hull,glow,detail);root.add(rig);
   return {root,rig,detail,hull,top,skipper}
}
export function fleet(art){
   let wave=wake();
   const roster=sloops.map((v,i)=>{
      let a=boat(i),o=followWind(v,0,{id:'sloop'+i,kind:'sloop',name:v.e.name+'号',index:i,line:v.lane,w:2.74,d:3.014,hub:v.hub,ride:true});
      o.boat={kind:'sloop',x:0,z:0,a:0,w:4.36,d:14.85};
      let trail=wave.clone();trail.scale.set(1.904,1,2.042);
      trail.position.y=-.683;
      a.root.add(trail);art.scene.add(a.root);art.movers.push(o);
      return {v,o,...a,trail}
   });
   function step(t){
      for(let {v,o} of roster){
         followWind(v,t,o);let hull=o.boat;
         hull.x=o.bx;hull.z=o.bz;hull.a=o.a
      }
   }
   step(0);
   art.runtime.push({x:-193,z:-950,fn:step});
   art.dynamic((x,z,t,quality,chart)=>{
      if((x+193)**2+(z+950)**2>485*485)step(t);
      for(let {o,root,rig,hull,detail,top,trail,skipper} of roster){
         let d=(x-o.x)**2+(z-o.z)**2;
         root.visible=d<(chart>549?1644:quality?813:556)**2;
         if(!root.visible)continue;
         root.position.set(o.bx,0,o.bz);root.rotation.y=-o.a;
         rig.position.y=o.y-1.033;rig.rotation.z=o.roll;
         detail.visible=d<(quality?182:97)**2;
         if(detail.visible)skipper.userData.walk(0,0,t);
         hull.castShadow=top.castShadow=!!quality&&d<156**2;
         trail.visible=d<(quality?413:167)**2
      }
   })
}
