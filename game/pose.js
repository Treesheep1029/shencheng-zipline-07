import {choreography} from './fanpose';
import * as T from 'three';
const {PI,cos,sin,min,max,sqrt}=Math;
const {smoothstep,clamp}=T.MathUtils;
const remap=(t,a,b,c,d)=>smoothstep(t,a,b)*(1-smoothstep(t,c,d));
// Shoulder and elbow solve in the chest's coordinate frame. Targets in metres.
// Using an explicit elbow pole keeps the forearm clear of the face and jacket.
export function acting(root,mesh,bones,{hip,spine,head,legs,arms},wind){
 const a=new T.Vector3(),d=new T.Vector3(),k=new T.Vector3(),pole=new T.Vector3(),el=new T.Vector3();
 const down=new T.Vector3(0,-1,0),q1=new T.Quaternion(),q2=new T.Quaternion(),inv=new T.Quaternion(),twist=new T.Quaternion();
 const aim=(i,to,hint,blend,roll=0)=>{
    if(blend<=0)return;
    let [x,y]=arms[i],A=bones[x],B=bones[y];
    a.copy(A.position);a.y+=.975;
    d.fromArray(to).sub(a);
    let l=clamp(d.length(),.074,.618);
    d.normalize();
    pole.fromArray(hint).normalize();pole.addScaledVector(d,-d.dot(pole)).normalize();
    const al=.299,bl=.334,t=(al*al-bl*bl+l*l)/(2*l);
    el.copy(d).multiplyScalar(t).addScaledVector(pole,sqrt(max(0,al*al-t*t)));
    k.copy(d).multiplyScalar(l).sub(el).normalize();
    q1.setFromUnitVectors(down,el.normalize());
    q2.setFromUnitVectors(down,k).multiply(twist.setFromAxisAngle(down,roll));
    inv.copy(q1).invert();
    A.quaternion.slerp(q1,blend);
    B.quaternion.slerp(inv.multiply(q2),blend)
 };
 const peek=(pitch,yaw,roll)=>bones[head].rotation.set(pitch,yaw,roll,'YXZ');
 const tilt=(pitch,yaw,roll)=>bones[spine].rotation.set(pitch,yaw,roll,'YXZ');
 const arm=(side,x,y,z,b,c=0)=>{
   let [i,j]=arms[side];bones[i].rotation.set(x,y,z);bones[j].rotation.set(b,0,c)
 };
 function stage(id,t,total=0){
    let wave=sin(t*2.33),slow=sin(t*1.62),idle=sin(t*.88);
    root.userData.walk(0,0,t);
    const T=t%18.2;
    let back=remap(T,2.6,4.5,7.6,9.1),talk=remap(T,11.2,11.97,14.85,15.71);
    if(id==='home'){
       let shift=back*.51+talk*.396;
       bones[hip].position.x=-.045+.055*shift;
       tilt(-.069+.016*wave,-.127-.505*back+.17*talk,.085-.09*shift);
       peek(.105+.026*slow-.135*back-.163*talk,-.235-.15*idle-1.124*back+.325*talk,.052+.063*talk);
       arm(0,-.35-.014*wave,.04,-.241,.36+.047*slow);
       arm(1,-.31-.159*back+.018*wave,-.037,.268+.023*slow,.639+.107*back);
       aim(1,[.135,1.59,-.04],[.612,-.24,-.79],talk,.29);
       let knee=legs[1];
       bones[knee[0]].rotation.z+=.043; bones[knee[2]].rotation.z-=.043;
       bones[knee[2]].rotation.y=-.146;
       wind(t,0,0,true)
    }else if(id==='express'){
       const check=remap(t%6.41,2.297,3.26,4.747,5.31);
       const reach=.76+.21*slow-.25*check;
       tilt(-.079+.027*wave,-.293-.04*idle+.096*check,-.037+.024*slow);
       peek(.123+.033*slow-.382*check,-.471+.517*check-.071*wave,.037-.147*check);
       aim(1,[.382+.091*reach-.358*check,1.166+.159*reach+.073*wave,-.38-.11*reach+.179*check],
         [.558,-1,.19],1,-.511-.447*check);
       aim(0,[-.286,.899,.042],[-.645,-.41,.788],.8,-.181);
       bones[legs[1][0]].rotation.z+=.08;bones[legs[0][0]].rotation.z-=.093;
       bones[legs[1][2]].rotation.y=-.286;
       wind(t,.54,0,true)
    }else if(id==='rail'){
       let {crouch,jump,spin,boost,lean,land}=total;
       let a=clamp(.89*crouch+.21*boost+.46*jump+.27*spin+.34*land,.01,1);
       let knee=.442+.768*a+.057*wave;
       let h=.094+.824*cos(knee)*cos(.27);
       let hipYaw=1.168-.114*lean;
       bones[hip].rotation.y=hipYaw;
       bones[hip].position.set(.046*lean-.039,h,.108+.091*a);
       for(let i=0;i<2;i++){
          let [u,l,f]=legs[i],sign=i?1:-1;
          let arch=.27*sign;
          bones[u].rotation.set(knee,.016,arch,'YZX');
          bones[l].rotation.set(-2*knee,0,0);
          bones[f].rotation.set(knee,-.25-.14*sign,-arch,'ZXY')
       }
       tilt(-.348-.624*a,-.665-.163*a,-.181-.12*lean-.251*a);
       peek(.26+.502*a,-.499+.166*lean,.211+.17*a);
       let open=clamp(.846+.61*jump+.18*wave-.64*crouch-.63*spin,.14,1.61);
       arm(0,-.687-.23*boost,-.223,-open-.176-.191*lean,.545+.136*a);
       arm(1,.681-.719*a,.14,open*.847+.235+.12*lean,.53+.743*a);
       wind(t,.981,0)
    }else if(id==='rider'){
       let {boost,lean,lift,roll,v}=total;
       let tuck=clamp(.31*v+.37*boost+.73*roll,.02,1);
       let bend=.417+.451*tuck+.092*wave;
       let arch=.207;
       let h=.106+.833*cos(bend)*cos(arch);
       bones[hip].position.set(-.042*lean,h,.086+.092*tuck);
       bones[hip].rotation.y=.448;
       for(let i=0;i<2;i++){
          let [u,l,f]=legs[i],s=i?1:-1;
          let stance=.207*s;
          bones[u].rotation.set(bend+.14*s,.045,stance,'YZX');
          bones[l].rotation.set(-2*bend,0,0);
          bones[f].rotation.set(bend-.127*s,-.211-.17*s,-stance,'ZXY')
       }
       tilt(-.198-.613*tuck,-.217,-.06+.228*lean);
       peek(.178+.55*tuck-lift*.37,-.259-.418*lean,.059-.067*lean);
       let stretch=clamp(.639+.44*v-.63*roll+.12*wave,.21,1.32);
       arm(0,-.32-.28*tuck,-.21,-stretch-.13*lean,.38+.455*tuck);
       arm(1,.38-.6*tuck,.181,stretch-.08-.19*lean,.372+.47*tuck);
       wind(t,.531+.429*tuck,lift)
    }else if(id==='lastBell'){
       // She lowers the earpiece before reaching up to greet the shore.
       const k=smoothstep(t,11.724,12.614),up=smoothstep(t,12.093,12.865);
       const l=smoothstep(t,11.735,12.506);
       tilt(-.042+.021*k,-.31+.07*k,.04-.096*k);
       peek(-.14+.037*k-.157*sin(k*PI)+.021*idle,.17-.022*k,-.11+.252*k);
       aim(1,[.129+.049*l,1.608-.608*l,.004+.036*l-.178*sin(PI*l)],[.85,-.25,-.69+l*1.59],1,.16+.13*l);
       aim(0,[-.19+.06*up-.258*sin(PI*up),1.01+.692*up,.084-.239*up-.197*sin(PI*up)],[-1,-.43,1-1.242*up],1,-.63+1.233*up);
       wind(t,.35+.11*k,0,true)
    }else if(id==='push'){
       let w=sin(total.phase*PI);
       root.userData.walk(0,min(5.62,total.speed),t);
       tilt(-.245-.187*w,0,0);peek(.191,0,.024);
       for(let j=0;j<2;j++)aim(j,[(j?1:-1)*.233,1.183,-.562],[(j?1:-1)*.56,-1,.04],1,.08);
       wind(t,.38,0,true)
    }else if(id==='bump'){
       const {target,side}=total;
       tilt(-.016,-.214*side,.031*side);peek(-.008,.154*side,-.112*side);
       let local=bones[spine].worldToLocal(target.clone());local.y+=.975;
       aim(side>0?1:0,local.toArray(),[-side*.355,-1,-.13],1,.768*side);
       aim(side>0?0:1,[-side*.223,1.008,.048],[-side,-.37,.48],1,-.45*side);
       wind(t,.351,0,true)
    }else if(id==='backstage'){
       const side=total;
       tilt(-.057,.332*side,-.113*side);
       peek(-.062,-.654*side,.071*side);
       aim(0,[.106,1.274,-.232],[-1,-1,-.67],1,1.23);
       aim(1,[-.134,1.315,-.241],[1,-.89,-.21],1,-1.178);
       wind(t,.36,0,true)
    }else if(id==='signal'){
       const side=total;
       tilt(-.071,-.147*side,.091*side);peek(.024,.081*side,-.128*side);
       aim(side>0?0:1,[-.537*side,1.883,-.192],[-side,-.36,.86],1,-.733*side);
       aim(side>0?1:0,[.21*side,.965,.03],[side,-.81,.431],1,.326*side);
       wind(t,.57,0,true)
    }else if(id==='call'){
       tilt(-.042,-.31,.04);peek(-.14,.17,-.11);
       aim(1,[.129,1.608,.004],[.85,-.25,-.69],1,.16);
       aim(0,[-.19,1.01,.084],[-.51,-.33,1],1,-.63);wind(t,.35,0,true)
    }else if(id==='photographer'){
       // One forefinger over the shutter, the other palm below the lens.
       tilt(-.035+.011*wave,.038+.012*idle,.067);
       peek(.066+.046*wave,.396+.038*slow,-.088);
       aim(0,[-.142,1.256,-.291],[-.78,-1,.22],1,-.544);
       aim(1,[.162,1.367,-.294],[.736,-1,-.431],1,.516);
       wind(t,.058,0)
    }else if(id==='overShoulder'){
       tilt(-.061,.181+.018*wave,.045);
       peek(.061+.035*wave,1.321+.018*idle,-.105);
       aim(0,[-.143,1.353,-.147],[-.973,-.883,-.478],1,.097);
       arm(1,-.33,.031,.282,.581);
       bones[legs[1][0]].rotation.x+=.084;
       bones[legs[1][1]].rotation.x-=.116;
       wind(t,.243,0)
    }else if(id==='turn'){
       tilt(-.08,-.568,.032);peek(.041,-1.183,.077);
       arm(0,-.29,.112,-.22,.421);arm(1,-.39,-.14,.27,.531);
       wind(t,.53,0,true)
    }else if(id==='salute'){
       tilt(-.021,-.24,-.056);peek(-.103,.148,.142);
       aim(0,[-.13,1.702,-.155],[-1,-.43,-.242],1,.603);
       aim(1,[.178,1,.04],[.71,-.51,.89],1,.29);
       wind(t,.46,0,true)
    }else if(id==='wing'){
       tilt(-.137,-.26,-.05);peek(.161,.23,.112);
       arm(0,-.12,.09,-1.25,.12);arm(1,.43,.28,1.74,.127);
       wind(t,.53,0,true)
    }else if(id==='fold'){
       tilt(-.022,-.38,-.063);peek(-.036,.295,.051);
       aim(0,[.137,1.226,-.183],[-1,-1,-.66],1,1.2);
       aim(1,[-.156,1.286,-.221],[1,-.77,-.32],1,-1.14);
       wind(t,0,0,true)
    }
 }
 root.userData.reach=aim;
 root.userData.playFight=choreography(root,bones,{hip,spine,head,arms,legs},wind,aim);
 return stage
}
