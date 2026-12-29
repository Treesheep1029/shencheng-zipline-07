// A pleated fan. The two wings open independently, curling when a wall
// comes into reach. The angular coordinate of every fold is preserved.
import * as T from 'three';
import {Batch,clamp} from './scenery';
const {cos,sin,atan2,hypot,PI}=Math;
const ink=0x201334,burgundy=0xa21236,cinnabar=0xf93224,paper=0xffeaaa,gold=0xffbd44,jade=0x62fff0;
export function fanWings(outer,armor,glow){
 const b=new Batch(),g=new Batch(),panels=13,N=panels*2,angle=i=>-.562+1.693*i/N;
 const point=(i,d,y=0)=>{
    const a=angle(i),R=d*(1-.082*Math.pow(i/N,4)),fold=(i%2?.031:-.027)*R;
    return [cos(a)*R,.126+.203*R+fold-.119*sin(a)*R+y,sin(a)*R]
 };
 for(let j=0;j<N;j++){
    const dark=j%2,ray=point(j,2.33),next=point(j+1,2.33);
    const a0=point(j,.18),a1=point(j+1,.18);
    b.face(a0,point(j,.879),point(j+1,.879),a1,ink);
    b.face(point(j,.846),ray,next,point(j+1,.846),dark?0xb51335:0xfc4931);
    b.face(point(j,.863,.008),point(j,.976,.008),point(j+1,.976,.008),point(j+1,.863,.008),dark?0xe88c37:paper);
    const strip=(m,a,r,color,h)=>m.face(point(j,a,h),point(j,r,h),point(j+1,r,h),point(j+1,a,h),color);
    strip(b,1.832,2.291,dark?ink:0x44203b,.014);
    strip(b,1.792,1.832,gold,.019);
    strip(g,1.723,1.736,paper,.017);
    strip(b,2.248,2.298,gold,.021);
    strip(b,2.295,2.36,dark?burgundy:cinnabar,.025);
    const a=point(j,1.114,.027),p=point(j,1.675,.027);
    // Gold rays on the body and a lacquered scalloped wave along the tip.
    b.face(a,point(j+1,1.551,.025),p,null,dark?0xdb3934:0xff7639);
    const mid=(j%2?j:j+1),edge=(j%2?j+1:j);
    const plate=(m,c,w,u,v,h)=>m.face(point(edge,w,h),point(mid,u,h),point(mid,u+v,h),point(edge,w+v,h),c);
    plate(g,gold,2.187,2.067,.037,.035);
    plate(b,cinnabar,2.148,2.028,.051,.043);
    plate(b,gold,1.879,1.969,.024,.039);
    g.face(point(mid,1.912,.041),point(mid,1.819,.048),point(edge,1.851,.031),null,(j>>1)%3===1?jade:gold);
    if(!dark){
       const rod=(start,end,r0,r1,c,up)=>b.rod(...point(j,start,up),...point(j,end,up),r0,r1,c,5);
       rod(.077,2.38,.016,.008,ink,.033);rod(.049,.911,.021,.014,gold,.062);
       let u=point(j,2.34,.047);
       b.rod(...u,...point(j,2.414,.055),.027,.012,gold,5)
    }
 }
 for(let i of [0,N]){
    b.rod(...point(i,.03,.039),...point(i,2.425,.017),.057,.035,ink,8);
    g.rod(...point(i,.181,.103),...point(i,2.355,.063),.013,.011,paper,5);
    for(let j=0;j<5;j++)b.rod(...point(i,1.97+.076*j,.037),...point(i,2.013+.076*j,.032),.05,.048,gold,6)
 }
 // A little sun and two sweeping tails occupy the middle of the fan.
 for(let i=0;i<13;i++){
    let a=i*PI*2/13,c=(i+1)*PI*2/13;
    const v=(a,r)=>[1.217+cos(a)*r,.464+.234*r*cos(a)-.114*r*sin(a),.43+sin(a)*r];
    b.face(v(0,0),v(a,.316),v(c,.316),null,ink);
    g.face([1.217,.488,.43],v(a,.271),v(c,.271),null,paper)
 }
 let birds=[[.858,.516],[1.189,.292],[1.141,.329],[1.607,.315],[1.299,.428],[1.574,.715],[1.198,.516],[.947,.679],[1.074,.439]];
 const bird=(i,h=0)=>[birds[i][0],.52+(birds[i][0]-1.19)*.246-(birds[i][1]-.43)*.098+h,birds[i][1]];
 for(let v of [[0,1,8],[1,3,4,8],[4,5,6,8],[8,6,7]]){
    b.face(bird(v[0]),bird(v[1]),bird(v[2]),v.length>3?bird(v[3]):null,ink)
 }
 b.rod(...bird(0,.017),...bird(4,.036),.044,.027,cinnabar,4);
 const spread=[b.mesh(armor),g.mesh(glow,false)].map(obj=>{
    outer.add(obj);
    let pos=obj.geometry.attributes.position;
    pos.setUsage(T.DynamicDrawUsage);
    let base=new Float32Array(pos.array);
    for(let i=0;i<base.length;i+=3){
       let x=base[i],z=base[i+2];base[i]=hypot(x,z);base[i+2]=atan2(z,x)
    }
    obj.geometry.boundingSphere.radius+=1.4;
    return {pos,base}
 });
 // Filaments move together at the jade knot, then drift separately.
 let charm=new T.Group();outer.add(charm);
 const knots=new Batch(),rays=new Batch();
 knots.rod(0,0,0,0,-.219,.133,.018,.014,ink,5);
 for(let s of [-1,1]){
    knots.rod(0,-.313,.233,s*.114,-.394,.308,.02,.021,gold,6);
    knots.rod(0,-.461,.412,s*.114,-.394,.308,.022,.021,gold,6);
    rays.rod(0,-.245,.16,0,-.3,.221,.071,.035,jade,7);
    rays.rod(0,-.245,.16,0,-.191,.099,.071,.035,jade,7);
    knots.rod(0,-.465,.389,s*.148,-.844,.751,.045,.005,cinnabar,6);
    knots.rod(0,-.474,.41,s*.078,-.775,.783,.033,.004,gold,5)
 }
 rays.rod(0,-.378,.305,0,-.388,.318,.051,.039,paper,7);
 charm.add(knots.mesh(armor),rays.mesh(glow,false));
 const base=point(N,2.379);
 let last=-1;
 return (t,blend,reach,s)=>{
    let f=clamp((blend-.051)*1.19,0,1)*(.12+.88*reach);
    let progress=.063+.937*f;
    if(Math.abs(progress-last)>.002){
       last=progress;
       for(let {pos,base} of spread){
          for(let i=0;i<base.length;i+=3){
             let r=base[i],a=base[i+2],v=a*progress+.258*(1-progress);
             pos.array[i]=cos(v)*r;pos.array[i+2]=sin(v)*r;
             pos.array[i+1]=base[i+1]-(.101*r-.119*r*sin(a))*(1-progress)
          }
          pos.needsUpdate=true
       }
       let a=angle(N)*progress+.258*(1-progress);
       charm.position.set(hypot(base[0],base[2])*cos(a),base[1],hypot(base[0],base[2])*sin(a))
    }
    charm.rotation.x=.19*sin(t*6.17+s*.52)-.27;
    charm.rotation.z=.205*sin(t*4.72+s*.31)
 }
}
