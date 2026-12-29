// The pair of articulated cable gauntlets share one display shader. Local
// -Z points from the wrist to the fingers, +Y is the back of the hand.
import * as T from 'three';
import {Batch} from './scenery';
import {U} from './look';
import {palette} from './fashion';
import {themes} from './flightwear';

const {sin,cos,PI,min,hypot}=Math,tau=PI*2;
const red=-1,gold=-2,light=-3,cloth=-4,lit=-5,ink=0x13172c,navy=0x262743,grip=0x434460;
const carbon=0x393a58,shell=0xffeed3,rim=0xd9dbef,steel=0x7a88ae,coal=0x1d182c;
const v=x=>({value:x});
export function instrumentPaint(cabin=false){
   let dye=Array.from({length:4},()=>new T.Color());
   const night=U.fNight,clock=U.fTime,sun=U.fDisk;
   const uniforms={paint:v(dye),lamp:v(new T.Color()),pulse:v(0),night,clock,sun,sunset:U.fSunset,wet:U.fDamp};
   const m=new T.ShaderMaterial({
      uniforms,side:T.DoubleSide,defines:cabin?{VEHICLE_GLOVES:1}:{}, 
      vertexShader:`
      attribute vec3 color;
      attribute float fabric;
      varying vec3 coat,eye,face,grain;
      varying float tag;
      void main(){
          vec4 local=modelViewMatrix*vec4(position,1.);
          eye=-local.xyz;
          face=normalMatrix*normal;
          grain=position;
          coat=color;
          tag=fabric;
          gl_Position=projectionMatrix*local;
          // Reserve the close depth range without wiping the depth
          // texture of the river or the clouds on the far side.
          #ifndef VEHICLE_GLOVES
             gl_Position.z=gl_Position.z*.426-.219*gl_Position.w;
          #endif
      }`,
      fragmentShader:`
      varying vec3 coat,eye,face,grain;
      varying float tag;
      uniform vec3 paint[4],sun,lamp;
      uniform float pulse,night,clock,sunset,wet;
      void main(){
         vec3 n=normalize(face)*(gl_FrontFacing?1.:-1.);
         vec3 e=normalize(eye);
         vec3 s=normalize((viewMatrix*vec4(sun,.0)).xyz);
         vec3 l=normalize(mix(s,vec3(-.276,.818,.53),.566+.387*night));
         float lit=dot(n,l);
         float sharp=smoothstep(-.135,.064,lit);
         float second=smoothstep(.677,.785,lit);
         float trim=pow(1.-clamp(dot(n,e),.0,1.),3.4);
         float sheen=pow(max(.0,dot(reflect(-l,n),e)),28.);
         vec3 p=tag<.5?coat:tag<1.5?paint[0]:tag<2.5?paint[1]:tag<3.5?lamp:tag<4.5?paint[3]:paint[2];
         vec3 sky=vec3(.142,.299,.646)*(.26+.52*night)+vec3(.418,.069,.068)*sunset;
         vec3 color=p*mix(vec3(.376,.333,.551),vec3(.81,.82,.93),sharp);
         color+=p*second*.236+p*sky*(.286+.281*n.y);
         color*=mix(vec3(1.),vec3(.798,.848,.974),night);
         color+=trim*(sky+vec3(.081,.066,.155))*1.625;
         if(tag>3.5&&tag<4.5){
            float grid=abs(cos(1371.*grain.x+781.*grain.y)*sin(grain.z*786.));
            color+=vec3(.015,.016,.026)*grid;
         }else{
            color+=vec3(.281,.29,.443)*sheen*(.774+.612*wet);
            color+=vec3(.084,.076,.054)*second*step(.31,p.g);
         }
         if((tag>2.5&&tag<3.5)||tag>4.5)color=p*(1.117+.343*pulse)+vec3(.031,.026,.023);
         color+=vec3(.023,.021,.038)*max(0.,.52-dot(color,vec3(.37)));
         gl_FragColor=vec4(color,1.);
      }`
   });
   let look,base,hero;
   function tick(p,theme,lit,level){
      const {role,look:code}=p.mesh.userData;
      if(look!==code||base!==theme||role!==hero){
         look=code;base=theme;hero=role;
         const colors=palette(look,role,themes[theme]);
         dye.forEach((c,i)=>c.setHex(colors[1+i]));
      }
      uniforms.pulse.value=level;
      uniforms.lamp.value.copy(dye[2]);
      if(lit)uniforms.lamp.value.setHex(0xffcb45)
   }
   return {m,tick}
}
class Piece extends Batch{
  constructor(){super();this.ids=[]}
  face(a,b,c,d,tone){
     super.face(a,b,c,d,tone<0?0xffffff:tone);
     for(let i=0;i<(d?4:3);i++)this.ids.push(tone<0?-tone:0)
  }
  part(parent,paint,x=0,y=0,z=0){
     const obj=super.mesh(paint,false);
     obj.geometry.setAttribute('fabric',new T.Uint8BufferAttribute(this.ids,1));
     obj.receiveShadow=false;
     obj.position.set(x,y,z);obj.frustumCulled=false;parent.add(obj);return obj
  }
  loop(x,y,z,rx,ry,style=.68){
      let a=rx*style,b=ry*style;
      return [[-a,ry],[a,ry],[rx,b],[rx,-b],[a,-ry],[-a,-ry],[-rx,-b],[-rx,b]].map(([u,v])=>[x+u,y+v,z])
  }
  // Flat-faced planes and narrow bevels preserve an inked edge.
  limb(profiles,closed=true){
     let before;
     for(let [z,rx,ry,tone,x=0,y=0,soft=.624] of profiles){
        const a=this.loop(x,y,z,rx,ry,soft);
        if(before)for(let i=0;i<8;i++){
            let j=(i+1)%8;
            this.face(before[i],before[j],a[j],a[i],Array.isArray(tone)?tone[i]:tone)
        }
        if(!before&&closed)this.cap(a,tone);
        before=a
     }
     if(closed)this.cap(before,profiles.at(-1)[3])
  }
  cap(a,t){
     const c=[(a[0][0]+a[4][0])*.5,(a[0][1]+a[4][1])*.5,a[0][2]];
     for(let i=0;i<8;i++)this.face(a[i],a[(i+1)%8],c,null,Array.isArray(t)?t[i]:t)
  }
  sheet(points,y,h,tone,side=ink){
     const lower=points.map(([x,z])=>[x,y,z]),upper=points.map(([x,z])=>[x,y+h,z]);
     for(let i=0;i<points.length;i++){
         let j=(i+1)%points.length;
         this.face(lower[i],lower[j],upper[j],upper[i],side);
         if(i>0&&j>0)this.face(upper[0],upper[i],upper[j],null,tone)
     }
  }
  ring(x,y,z,r,R,tone,start=0,end=tau,n=24){
      const pt=(l,i)=>[x+l*sin(start+(end-start)*i/n),y,z-l*cos(start+(end-start)*i/n)];
      for(let i=0;i<n;i++)this.face(pt(r,i),pt(R,i),pt(R,i+1),pt(r,i+1),Array.isArray(tone)?tone[i%tone.length]:tone)
  }
  pin(x,y,z,r,h,tone){
     this.rod(x,y,z,x,y+h,z,r,r*.93,tone,8);this.ring(x,y+h,z,0,r*.93,tone,0,tau,8)
  }
  beam(x,z,u,w,h,d,tone){
     const l=d*.5/hypot(x-u,z-w),a=(z-w)*l,b=(u-x)*l;
     this.face([x+a,h,z+b],[x-a,h,z-b],[u-a,h,w-b],[u+a,h,w+b],tone)
  }
}

function ringlet(group,paint,n,joint,len,w){
   const piece=new Piece();
   let y=joint===0?.001:.0;
   piece.limb([
      [-len-.001,w*.541,w*.477,grip,0,y],
      [-len+.003,w*.866,w*.754,joint===2?grip:navy],
      [-len*.416,w,w*.933,navy],
      [-.002,w*1.011,w,ink],
      [.004,w*.722,w*.741,ink]
   ]);
   let c=n===0&&joint===0?red:joint===0?carbon:joint===1?grip:ink;
   const a=w*.741;
   piece.sheet([[-a,-len*.283],[-a,-len*.858],[a*.622,-len*.891],[a,-len*.771],[a,-len*.263],[.0,-len*.181]],w*.739,.0031,c,coal);
   if(joint!==1){
       piece.box(0,w+.00121,-len*.664,a*1.578,.001,.00217,n===0?gold:steel)
   }
   return piece.part(group,paint)
}
function glove(root,paint){
   let palm=new Piece(),joints=[];
   palm.limb([
      [-.099,.034,.017,ink],[-.082,.055,.023,navy],
      [-.047,.057,.026,[carbon,carbon,ink,ink,grip,navy,ink,navy]],
      [-.019,.051,.024,navy],[.017,.043,.023,ink],
      [.042,.039,.023,cloth]
   ]);
   palm.sheet([[-.047,-.063],[-.034,-.091],[.013,-.091],[.044,-.068],[.04,-.034],[.006,-.011],[-.047,-.009]],.022,.008,coal);
   palm.sheet([[-.044,-.059],[-.031,-.083],[.012,-.087],[.039,-.069],[.034,-.049],[-.003,-.024],[-.043,-.019]],.029,.004,red,grip);
   for(let n=0;n<4;n++){
       let x=-.037+.0241*n,z=[-.083,-.091,-.086,-.076][n],w=.01264-.00071*n+(n===1?.00042:0);
       let knuckle=[ink,steel,rim,red][n];
       palm.box(x,.026,z+.007,w*1.69,.009,.019,ink);
       palm.box(x,.032,z+.006,w*1.32,.004,.012,knuckle);
       palm.beam(x-.0041,z+.013,x+.0093,z+.025,.03396,.00176,navy);
       let base=root,chain=[];
       const scale=[1.01,1.08,1,.849][n];
       const size=[.039,.027,.023].map(l=>l*scale);
       for(let j=0;j<3;j++){
          const p=ringlet(base,paint,n,j,size[j],w*(1-.083*j));
          if(!j)p.position.set(x,-.004,z);
          else p.position.z=-size[j-1]+.0026;
          chain.push(p);base=p
       }
       joints.push(chain)
   }
   palm.rod(-.029,-.009,-.012,-.047,-.006,-.049,.018,.024,navy,8);
   palm.part(root,paint);
   const base=ringlet(root,paint,4,0,.041,.0176);
   base.position.set(-.042,-.002,-.027);
   const thumb=ringlet(base,paint,4,2,.0375,.0159);
   thumb.position.set(.0007,0,-.036);
   return (fist,pinch,index,spread)=>{
      for(let n=0;n<4;n++){
          const [a,b,c]=joints[n],curl=(n===0?fist*(1-index):fist)+.047*n;
          a.rotation.set(-.035-.985*curl-.177*pinch,(1.6-n)*(.021+.107*spread),(.047*n-.043)*curl,'YXZ');
          b.rotation.x=-.094-1.497*curl;
          c.rotation.x=-.08-.937*curl
      }
      base.rotation.set(-.219-.524*fist,.824-.561*fist+.136*spread,.46+.796*fist,'YXZ');
      thumb.rotation.set(-.175-.683*fist,-.392-.727*fist,0)
   }
}
function sleeve(root,paint){
   const upper=new Piece(),stripe=[red,red,red,cloth,cloth,cloth,red,red];
   upper.limb([
      [.055,.047,.046,cloth],[.087,.056,.049,cloth],
      [.116,.054,.046,ink],[.135,.061,.053,cloth],
      [.157,.066,.052,navy],[.171,.067,.062,red],
      [.208,.07,.061,stripe],[.221,.079,.067,gold],
      [.232,.083,.07,cloth],[.244,.082,.069,shell],
      [.262,.077,.066,red],[.274,.081,.07,stripe],
      [.354,.093,.076,stripe],[.392,.091,.087,red],
      [.407,.087,.084,cloth],[.468,.077,.075,cloth],[.557,.087,.079,navy]
   ]);
   for(let i=0;i<5;i++){
      upper.rod(-.015,.062,.201,-.069+.003*i,.021,.171+i*.013,.0019,.00167,i===0?shell:ink,4)
   }
   // Raised cuff, a strip of open seams and two over-centre buckles.
   upper.limb([
      [.003,.052,.041,ink],[.016,.059,.046,ink],
      [.028,.062,.048,steel],[.037,.062,.049,cloth],
      [.048,.065,.049,gold],[.101,.066,.053,navy],
      [.114,.065,.053,ink],[.141,.068,.054,cloth],
      [.152,.069,.054,rim],[.163,.066,.052,cloth],
      [.169,.063,.051,ink]
   ],false);
   for(let j of [-1,1]){
      upper.box(.065*j,.001,.082,.016,.066,.109,ink);
      upper.box(.073*j,.0,.086,.009,.047,.087,red);
      for(let i=0;i<4;i++){
         let t=.048+i*.018;
         upper.box(.077*j,.005,t,.003,.028,.007,i===1?gold:carbon)
      }
      upper.box(.061*j,.024,.132,.019,.032,.018,steel)
   }
   upper.part(root,paint)
}
function coupler(root,paint){
   const p=new Piece();
   const rail=[[-.048,.016],[-.032,-.014],[.037,-.014],[.063,.021],[.063,.117],[.038,.161],[-.044,.161],[-.06,.106]];
   p.sheet(rail,.036,.026,ink,carbon);
   p.sheet(rail.map(([x,z])=>[x*.971,z*.97+.0014]),.061,.0085,red,coal);
   p.sheet([[-.044,.019],[-.027,-.009],[.029,-.009],[.047,.024],[.055,.095],[.031,.142],[-.041,.142],[-.05,.112]],.0688,.0046,carbon);
   // Twin enamel vanes, amber pins and a stepped launch barrel.
   for(let sign of [-1,1]){
      let x=.047*sign;
      p.sheet([[x,.037],[x+.016*sign,.044],[x+.013*sign,.144],[x,.158],[x-.009*sign,.119]],.0698,.0069,gold,coal);
      p.sheet([[x,.051],[x+.011*sign,.059],[x+.009*sign,.121],[x,.131]],.0767,.001,ink);
      p.beam(x+.004*sign,.062,x+.004*sign,.096,.078,.0029,lit);
      for(let z of [.027,.151])p.pin(x,.068,z,.004,.0058,rim)
   }
   p.limb([
      [-.068,.022,.021,ink,.0,.059],[-.057,.027,.022,navy,0,.059],
      [-.048,.027,.022,gold,0,.059],[-.036,.0275,.023,ink,0,.059],
      [-.023,.031,.024,red,0,.06],[-.019,.031,.024,light,0,.06],
      [.009,.031,.026,navy,0,.06],[.028,.029,.024,coal,0,.06]
   ]);
   p.box(0,.086,.005,.036,.004,.024,ink);
   for(let j=-1;j<=1;j++)p.box(.0092*j,.0886,.004,.006,.0019,.017,j===0?light:steel);
   p.beam(-.022,-.041,-.022,.013,.082,.0021,shell);
   for(let n=0;n<3;n++){
      let z=-.048+n*.0091;
      p.box(0,.0827,z,.021,.0022,.0034,n===0?steel:gold)
   }
   p.part(root,paint);
   const tip=new Piece();
   tip.limb([
      [-.042,.013,.012,coal],[-.036,.019,.017,light],[-.029,.019,.017,ink],
      [-.026,.021,.019,gold],[-.022,.021,.019,steel],[-.019,.018,.016,navy],
      [-.014,.019,.017,light],[.004,.018,.016,steel],[.076,.017,.015,navy]
   ]);
   let barrel=tip.part(root,paint,0,.059,-.029);
   return barrel
}

function dial(root,paint,side){
   const p=new Piece();
   const fixed=(r,k,y,h,tone,n=32)=>{
      p.rod(0,y,0,0,y+h,0,r,k,tone,n)
   };
   fixed(.056,.058,.0,.011,ink);
   fixed(.058,.056,.011,.004,rim);
   fixed(.056,.056,.015,.009,[navy,steel,navy,navy],32);
   fixed(.056,.054,.024,.004,ink);
   p.ring(0,.028,0,.0471,.054,gold,0,tau,36);
   p.ring(0,.0281,0,.0491,.051,ink,0,tau,36);
   fixed(.0473,.0471,.024,.002,navy);
   p.ring(0,.026,0,.0,.0472,ink,0,tau,36);
   p.ring(0,.0266,0,.0351,.041,navy,0,tau,40);
   for(let j=0;j<12;j++){
      let a=tau*j/12;
      p.ring(0,.0275,0,.042,.0468,j%3?steel:lit,a-.056,a+.056,2);
      if(j%3===0)p.pin(.052*sin(a),.028,-.052*cos(a),.002,.0016,shell);
   }
   p.ring(0,.027,0,.03,.032,[grip,grip,ink],0,tau,42);
   p.ring(0,.027,0,0,.0296,coal,0,tau,28);
   let face=p.part(root,paint,0,.072,.079);
   if(side<0)face.scale.x=-1;
   const disc=new Piece();
   for(let i=0;i<8;i++){
       let t=i*PI/4;
       disc.ring(0,.0277,0,.0351,.0411,i===0?shell:i===1?gold:light,t+.064,t+.689,5);
       disc.ring(0,.0278,0,.034,.036,i%2?ink:gold,t+.09,t+.128,1)
   }
   const reel=disc.part(face,paint);
   const numeral=(n,s,x,z,c)=>{
     const d=new Piece();
     const segs=[[-.5,-1,.5,-1],[.5,-1,.5,0],[.5,0,.5,1],[.5,1,-.5,1],[-.5,1,-.5,0],[-.5,0,-.5,-1],[-.5,0,.5,0]];
     for(let k of n){
         let [u,v,a,b]=segs[+k];
         d.beam(x+(u-.184*v)*s,z+v*s,x+(a-.184*b)*s,z+b*s,.0286,.226*s,c)
     }
     d.part(face,paint)
   };
   if(side>0){
      numeral('012345',.01147,-.0093,-.001,light);numeral('012',.01147,.0084,-.001,gold);
      const s=new Piece();
      for(let k=-2;k<=2;k++)s.beam(-.0017+.005*k,.015,.0017+.005*k,.015,.0281,.0022,k===0?red:steel);
      s.part(face,paint)
   }else{
      const dial=new Piece();
      dial.ring(0,.028,0,.007,.009,light,0,tau,16);
      for(let j=0;j<16;j++){
         let a=(j-7.5)*.292;
         dial.ring(0,.028,0,.019+(j%3?.002:0),.026,j>12?gold:j%3?steel:shell,a-.046,a+.046,2)
      }
      dial.pin(0,.028,0,.005,.002,gold);
      dial.part(face,paint)
   }
   const pointer=new Piece();
   if(side<0){
      pointer.sheet([[-.0018,.003],[-.0026,-.008],[0,-.023],[.0021,-.011],[.0022,.004]],.029,.0013,light,ink)
   }else{
      pointer.ring(0,.029,0,.0301,.032,gold,-.072,.127,4)
   }
   return {face,reel,needle:pointer.part(face,paint)}
}
export function gauntlet(paint,side){
    const arm=new T.Group(),root=new T.Group();
    arm.name=side<0?'left cable glove':'right cable glove';
    root.scale.x=side;
    arm.add(root);
    const curl=glove(root,paint);
    sleeve(root,paint);
    const barrel=coupler(root,paint);
    const {face,reel,needle}=dial(root,paint,side);
    const mouth=new T.Object3D();mouth.position.set(0,0,-.0424);barrel.add(mouth);
    const palm=new T.Object3D();palm.position.set(0,-.005,-.132);root.add(palm);
    let age=0,wound=0;
    function frame(dt,grip,pinch,index,spread,extend,tension,speed,casting){
       curl(grip,pinch,index,spread);
       barrel.position.z=-.029-.054*extend;
       wound+=dt*(.53+casting*(8.93+speed*.087)+pinch*.991);
       reel.rotation.y=side*wound;
       age+=dt;
       needle.rotation.y=side<0?2.191-4.383*min(1,speed/71):-tension*4.983+.637*sin(age*1.427)
    }
    return {arm,mouth,palm,frame,face}
}
