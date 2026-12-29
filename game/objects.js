import * as T from 'three';
import {Batch,flat,lit,clamp,lerp} from './scenery';
import {mat,ellipse,halo,cyl,TAU} from './atelier';
import {style} from './look';
const {sin,cos,abs,PI}=Math;
const ink=0x201535,mint=0x36ffe0,milk=0xfff6e8,pink=0xfd3778,apricot=0xffb944;
const soft=style(lit.clone(),'hero'),shine=mat.lamp;
const body=new Batch(),tapeGlow=new Batch();
body.box(0,0,0,1.32,.82,.156,ink);
body.box(0,0,0,1.24,.768,.17,0xcf296e);
body.box(0,0,0,1.2,.71,.177,0x392343);
for(let k of [-1,1]){
   const z=k*.092;
   body.box(0,.04,z,1.093,.479,.024,milk);
   tapeGlow.box(0,.17,z+k*.021,1.06,.194,.046,0xff367f);
   tapeGlow.box(0,.148,z+k*.05,.59,.052,.018,0xffe99e);
   body.box(0,-.066,z+k*.049,.98,.157,.039,ink);
   body.box(0,-.263,z+k*.058,.781,.115,.032,0x9b446e);
   body.box(0,-.267,z+k*.079,.562,.057,.017,ink);
   for(let r of [-1,1]){
      ellipse(body,r*.29,-.052,z+k*.093,.122,.123,.031,ink,13,7);
      halo(tapeGlow,r*.29,-.052,z+k*.126,.074,.016,milk,19,'z');
      for(let j of [-1,1])ellipse(tapeGlow,r*.551,j*.304,z+k*.03,.022,.022,.009,milk,6,4);
      tapeGlow.box(r*.638,0,.002,.036,.764,.177,0xff4c81);
      tapeGlow.box(0,r*.385,.002,1.272,.043,.177,0xff5082)
   }
}
const cassette=new T.Group();cassette.add(body.mesh(soft),tapeGlow.mesh(shine,false));
const orbital=new Batch();
for(let i=0;i<8;i++){
   let a=TAU*i/8;
   let x=cos(a),y=sin(a),v=sin(a+.83);
   let p=(r,z=0)=>[x*r-z*y,y*r+z*x,0];
   orbital.face(p(.924),p(.99,.03),p(1.08),p(.99,-.03),i%2?milk:0xff7fac)
}
cassette.add(orbital.mesh(shine,false));
export function tapeObject(){return cassette.clone()}
function mix(color,c,t=.5){return new T.Color(color).lerp(new T.Color(c),t)}
export function cityCat(o){
 const base=new T.Group(),head=new T.Group(),tail=new T.Group();
 let body=new Batch(),b=new Batch(),f=new Batch(),t=new Batch(),g=new Batch();
 const c=new T.Color(o.color),stripe=mix(c,0x312140,.47),dark=mix(c,0x201634,.73),light=mix(c,0xffddc4,.43);
 const iris=[0x3ebeca,0x5dbd7f,0xea9232,0x945bf3][o.index%4],fur=[milk,0xffddb7,light][o.index%3];
 const size=.99+.064*(o.index%4);
 base.add(head,tail);
 head.position.set(0,.617,-.124);
 ellipse(body,0,.275,0,.204,.268,.234,c,11,8);
 ellipse(body,0,.359,-.081,.182,.219,.19,fur);
 ellipse(body,0,.187,.026,.235,.165,.24,c,11,7);
 ellipse(body,0,.485,-.031,.203,.063,.206,0xd83a3e,14,4);
 ellipse(g,0,.434,-.238,.045,.041,.041,apricot);
 for(let s of [-1,1]){
    ellipse(body,.164*s,.15,.036,.113,.131,.193,c);
    ellipse(body,.194*s,.061,-.112,.085,.063,.132,fur);
    body.rod(.093*s,.33,-.123,.081*s,.048,-.182,.068,.047,c,7);
    ellipse(body,.081*s,.057,-.207,.072,.064,.104,fur);
 }
 ellipse(b,0,.025,0,.284,.226,.235,c,19,12);
 ellipse(b,0,-.046,-.043,.253,.159,.223,fur,18,10);
 for(let sign of [-1,1]){
    let a=[sign*.24,.098,-.077],z=[sign*.086,.202,-.08],p=[sign*.238,.333,-.065],v=[sign*.174,.14,.099];
    b.face(a,z,p,null,c);b.face(a,p,v,null,stripe);b.face(v,p,z,null,dark);
    b.face([sign*.221,.127,-.079],[sign*.127,.193,-.083],[sign*.22,.281,-.069],null,0xfc9492);
    for(let k=0;k<2;k++){
       const y=.072-.07*k;
       b.face([sign*.261,y-.012,-.076],[sign*.24,y+.052,-.148],[sign*.196,y+.016,-.187],null,stripe)
    }
    let x=sign*.117;
    ellipse(f,x,.008,-.231,.057,.073,.031,0x2d1b37,13,7);
    ellipse(f,x,.004,-.241,.046,.062,.029,iris,13,7);
    ellipse(f,x,.016,-.253,.033,.052,.024,ink,12,7);
    ellipse(f,x-.015,.041,-.277,.016,.021,.008,milk,9,5);
    ellipse(f,x+.013,-.018,-.274,.01,.009,.004,0xffedba,6,4);
    ellipse(f,sign*.143,-.056,-.221,.042,.012,.012,0xf8948f,8,4);
    ellipse(b,sign*.044,-.073,-.223,.075,.048,.045,fur,11,6);
    b.rod(0,-.081,-.268,sign*.027,-.092,-.265,.0047,.0054,ink,5);
    b.rod(sign*.027,-.092,-.265,sign*.048,-.083,-.262,.0054,.0039,ink,5);
    for(let k=0;k<2;k++)b.rod(sign*.111,-.081+k*.022,-.244,sign*.301,-.101+k*.051,-.25,.0026,.001,0xffe4c6,3);
    let m=.064*sign;
    b.face([m-.019,.206,-.127],[m+.022,.196,-.133],[m*.7,.133,-.211],null,stripe)
 }
 b.face([-.028,-.041,-.27],[.028,-.041,-.27],[0,-.069,-.272],null,0xbd686e);
 const line=[[0,.14,.16],[.159,.12,.262],[.311,.18,.257],[.347,.327,.195],[.318,.427,.043],[.283,.442,-.04]];
 for(let i=1;i<line.length;i++)t.rod(...line[i-1],...line[i],.051,.056,i===line.length-1?fur:i%2?c:stripe);
 ellipse(t,...line.at(-1),.055,.051,.055,fur);
 base.add(body.mesh(soft),g.mesh(shine,false));
 const face=f.mesh(flat,false);
 head.add(b.mesh(soft),face);tail.add(t.mesh(soft));
 base.position.set(o.x,o.y,o.z);base.scale.setScalar(size);
 let az=2.96+sin(o.index*12.6);
 const tick=(time,p,near)=>{
    let t=time+o.index;
    let yaw=near?Math.atan2(p.x-o.x,o.z-p.z):sin(o.index)*3;
    az+=Math.atan2(sin(yaw-az),cos(yaw-az))*.128;
    base.rotation.y=-az;
    head.rotation.x=(near?.21:0)+sin(t*1.76)*.049;
    head.rotation.z=cos(t*1.564)*.078+sin(t*.7)*.09;
    head.rotation.y=sin(t*1.7)*.071;
    face.scale.y=sin(t*2.19)>.99?.07:1;
    tail.rotation.y=.42*sin(t*2.19);
    tail.rotation.x=.29*sin(t*2.34);
    head.position.y=.613+.008*sin(t*2.98)
 };
 return {mesh:base,tick}
}
export function courierDrone(){
 let b=new Batch(),g=new Batch(),fan=new Batch(),body=new T.Group();
 ellipse(b,0,0,0,.893,.616,.941,0xff9437,12,8);
 ellipse(b,0,-.04,-.31,.819,.413,.731,ink,17,8);
 for(let x of [-1,1]){
   ellipse(g,x*.234,.064,-1.009,.086,.183,.052,mint,9,6);
   for(let z of [-1,1]){
      b.rod(x*.48,0,z*.56,x*1.381,.148,z*.99,.137,.098,0x373558,7);
      cyl(b,x*1.381,.026,z*.99,.34,.186,0xff735f,9);
      halo(b,x*1.381,.357,z*.99,.668,.051,ink,22);
      halo(g,x*1.381,.351,z*.99,.719,.027,mint,27)
   }
 }
 b.box(0,-.687,0,.887,.526,.91,0xffd385);
 b.box(0,-.709,0,.128,.541,.941,0xd55743);
 g.box(0,.084,.904,.675,.088,.081,pink);
 body.add(b.mesh(soft),g.mesh(shine,false));
 fan.box(0,0,0,1.19,.021,.147,0x8177b8);
 fan.box(0,0,0,.143,.021,1.19,milk);
 let prop=fan.mesh(flat,false),rot=[];
 for(let u of [-1,1])for(let v of [-1,1]){
    let blade=prop.clone();body.add(blade);blade.position.set(u*1.381,.339,v*.99);rot.push(blade)
 }
 return {mesh:body,show(o,t){
   body.position.set(o.x,o.y,o.z);body.rotation.set(.061+sin(3.28*t)*.071,-o.a,sin(4*t)*.078,'YXZ');
   rot.forEach((v,i)=>v.rotation.y=t*(i%2?-48:48))
 }}
}
