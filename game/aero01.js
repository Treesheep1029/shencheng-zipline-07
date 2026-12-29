import * as T from 'three';
import {Batch} from './scenery';
import {tau,sides,cap,bevel,strip,point,pipe,roll,rim,motorMetal,ink,basalt,steel,chrome,coal,pewter,day} from './fairing';
const {sin,cos,abs,min,exp}=Math;
const nickel=0xc5c5e4,polar=0x1e315c,cream=0xffefd6;
let blade,band;
function fan(){
   const b=new Batch(),l=new Batch();
   roll(b,[[-.143,0],[-.143,.317,ink],[-.133,.352,coal],[-.112,.364,basalt],[.118,.364,ink],[.135,.353,coal],[.149,.329,basalt],[.147,.298,ink],[.146,.278,coal],
      [.152,.272,nickel],[.151,.256,steel],[.141,.249,ink],[.109,.244,basalt],[.11,.198,pewter],[.114,.038,coal],[.117,0,ink]],36);
   rim(b,.15,0,0,.294,.301,basalt,36);
   rim(l,.152,0,0,.283,.288,cream,36);
   const P=(x,r,t)=>[x,r*cos(t),r*sin(t)];
   for(let j=0;j<36;j++){
      const a=j*tau/36;
      point(b,P(-.11,.364,a-.071),P(.008,.364,a+.029),.0028,basalt,4);
      point(b,P(.107,.364,a-.071),P(.008,.364,a+.029),.0029,coal,4);
      if(j%3!==0)rim(b,.15,0,0,.309,.317,pewter,1,a,.054)
   }
   for(let j=0;j<7;j++){
       const a=j*tau/7;
       const p=(x,r,t)=>P(x,r,a+t);
       bevel(b,[p(.169,.043,-.267),p(.161,.165,-.211),p(.155,.254,.086),p(.139,.249,.761),p(.145,.177,.481),p(.157,.044,.383)],[-.014,0,0],0x20273c,ink);
       b.face(p(.174,.047,.04),p(.166,.168,-.217),p(.156,.255,.084),p(.161,.161,-.061),steel);
       b.face(p(.174,.048,.042),p(.164,.161,-.066),p(.158,.254,.085),p(.146,.249,.286),nickel);
       b.face(p(.174,.048,.042),p(.146,.249,.286),p(.151,.228,.305),null,0x526492);
       point(l,p(.154,.247,.293),p(.163,.148,.204),.006,day,5,.002);
       rim(b,.154,0,0,.248,.258,ink,4,a+.154,.423);
       rim(l,.155,0,0,.255,.265,day,3,a+.559,.225);
       point(b,p(.17,.04,.114),p(.181,.04,.114),.006,chrome,5)
   }
   roll(b,[[.145,.05],[.176,.059,coal],[.18,.05,steel],[.184,.027,ink],[.185,0,polar]],21);
   rim(l,.186,0,0,.014,.023,day,18);
   blade=b.mesh().geometry;band=l.mesh().geometry
}
export function fan01(light){
   if(!blade)fan();
   const wheel=new T.Mesh(blade,motorMetal);
   wheel.castShadow=true;wheel.add(new T.Mesh(band,light));return wheel
}
// A two-link parallelogram lifts the rear stabilizer. The blade pitches
// independently under braking and doubles as a light bar in relay mode.
export function wing01(color,body,light){
   const plate=new T.Group(),p=new Batch(),g=new Batch();
   const ram=new Batch(),legs=[];
   const row=u=>{
      let a=abs(u),y=.028*a*a+.025*a**6,z=.091*a-.038;
      const q=(h,v)=>[1.071*u,y+h,z+v];
      return [q(.003,-.181),q(.028,-.119),q(.011,.046),q(.037,.163),q(.012,.172),q(-.023,-.052),q(-.018,-.129),q(.003,-.181)]
   };
   const rib=Array.from({length:33},(_,i)=>row(i/16-1));
   strip(p,rib,[coal,color,color,ink,basalt,coal,coal]);
   pipe(g,rib.map(r=>r[4]),.008,day,6);
   for(let s of sides){
      const y=[s*1.073,.02,.041],at=(h,a)=>[y[0],y[1]+h,y[2]+a];
      bevel(p,[at(-.021,-.161),at(.055,-.084),at(.145,.179),at(.047,.163),at(-.012,.021)],[-.024*s,0,0],color,ink);
      point(g,at(.057,-.079),at(.142,.173),.008,day,6,.013);
      for(let x of [.516,.581]){
         let k=ram;
         k.box(x*s,.012,0,.039,.067,.317,ink);
         k.box(x*s,.015,.152,.054,.062,.057,steel);
         point(k,[s*(x-.029),.018,.146],[s*(x+.028),.018,.146],.018,coal,7)
      }
      point(p,[s*.456,-.012,-.012],[s*.625,-.012,-.012],.021,pewter,7)
   }
   for(let j=0;j<2;j++){
      const leg=ram.mesh(motorMetal);legs.push(leg);body.add(leg)
   }
   plate.add(p.mesh(motorMetal),g.mesh(light,false));body.add(plate);
   return {
      lift:0,tilt:0,t:-2,pink:false,pulse:0,solo:false,
      animate(t,speed,brake){
         const dt=t-this.t;
         const u=dt<0||dt>.4?1:1-exp(-min(.108,dt)*10.55);this.t=t;
         const target=cap((speed-11)/18+.765*this.pulse+(brake?.618:0)+(this.solo?.281:0));
         this.lift+=(target-this.lift)*u;
         this.tilt+=((brake?cap(speed/15):0)-this.tilt)*u;
         let a=-.098-1.039*this.lift;
         for(let i=0;i<2;i++){
            let m=legs[i];
            m.rotation.x=a;m.position.set(0,.911-.142*sin(a),1.843+i*.082+.145*cos(a))
         }
         plate.position.set(0,.973-.293*sin(a),1.892+.293*cos(a));
         plate.rotation.x=-.061-.063*this.lift-.657*this.tilt;
         light.color.setHex(this.pink?0xff317f:0x35ffff).multiplyScalar(1.39+.194*this.lift+.449*this.pulse)
      }
   }
}
