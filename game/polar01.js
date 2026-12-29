// E–01 极夜. Local coordinates are metres. The shared longitudinal station
// table keeps the sill, fender rolls, wheel wells and paint on one contour.
import * as T from 'three';
import {Batch} from './scenery';
import {enamel,privacy} from './lacquer';
import {grouped,cap,cut,blend,mix,motorMetal,motorLight,tailLight,loft,band,strip,bevel,pipe,point,spline,
   tau,sides,ink,coal,basalt,pewter,steel,chrome,day,amber,red,ice,blue} from './fairing';
import {marks} from './raceprint';
import {fan01,wing01} from './aero01';
const {PI,abs,min,max,sqrt,cos,sin,exp}=Math;
const hub=.364,axle=1.432,track=.94,arch=.419,flank=.128,tail=2.337,nose=-2.416;
const midnight=0x121930,night=0x172942,magenta=0xff2477;
const f=(a,b,u)=>a+(b-a)*u;
function smooth(a,b,z){
   const u=cap((z-a)/(b-a));
   return u*u*(3-2*u)
}
const sigil=marks(1024,384,({box,path,ink,c})=>{
   const cream='#fffdeb',aqua='#48f7fc',dark='#0c1433';
   box(5,4,596,179,dark,23);box(10,9,586,169,aqua,19);box(16,15,574,157,dark,13);
   ink('沪·E  0107',307,104,136,cream,488,.079);
   path('M632 154L699 37H805L781 74H718L708 93H773L750 127H688L673 154Z',aqua);
   ink('01',888,88,155,cream,189,.162);
   ink('P O L A R I S',510,267,110,cream,953,.107);
   box(32,343,330,5,aqua);box(665,343,326,5,aqua);
   ink('极　夜',515,348,54,aqua,250,.102)
});
const N=22;
function patch(b,m,n,at,tone){
   const start=b.p.length/3;
   const k=tone.isColor?tone:new T.Color(tone);
   for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
       b.p.push(...at(i/m,j/n,i,j));b.c.push(k.r,k.g,k.b);
       if(i*j){const a=start+j*(m+1)+i;b.idx.push(a-m-2,a-1,a,a-m-2,a,a-m-1)}
   }
}
function width(z){
   return .99+.114*exp(-(((abs(z)-axle)/.591)**2))+.061*smooth(.14,1.843,z)
       -.167*smooth(-2.016,nose,z)-.106*smooth(2.023,tail,z)
}
const aft=z=>smooth(-1.264,1.469,z);
const rise=z=>smooth(nose,-.395,z);
const belt=z=>.523+.253*rise(z)+.09*aft(z)-.061*smooth(1.896,tail,z);
const crown=z=>belt(z)+.07+.18*exp(-(((z+axle)/.691)**2))+.062*exp(-(((z-axle)/.54)**2));
const ledge=z=>crown(z)-.047;
const lip=z=>abs(abs(z)-axle)<=arch+.00001?hub+sqrt(max(0,arch**2-(abs(z)-axle)**2)):flank;
const swell=z=>.249*exp(-(((z+axle)/.562)**2))+.044*exp(-(((z-axle)/.57)**2));
const deck=(s,u,z,y=0)=>{
   const c=width(z),a=belt(z),x=.759*u;
   return [s*c*x,a-.06*u*u+.028*sin(PI*u)+swell(z)*smooth(.479,1,u)+y,z]
};
const side=(s,z,y,off=0)=>{
   const t=cap((ledge(z)-y)/(ledge(z)-flank));
   const arc=.055-.024*exp(-(((abs(z)-axle)/.536)**2));
   return [s*(width(z)-arc*t*t-.021*sin(t*PI)+off),y,z]
};
const head=(s,z,u,off=0)=>{
   const c=width(z),a=belt(z);
   const k=f(.759,.975,u),h=f(a-.06+swell(z),crown(z),smooth(0,1,u));
   return [s*c*k,h+.018*sin(u*PI)+off,z]
};
const line=(m,fn)=>Array.from({length:m+1},(_,i)=>fn(i/m));
function coachwork(k,color){
   const a=k.shell,b=k.parts,h=cut(color,.415),trim=blend(color,0xbbddff,.189);
   const stations=[nose,-2.36,-2.282,-2.16,-2.071,-1.937,1.963,2.086,2.194,2.274,tail];
   for(let s of sides){
      for(let i=0;i<=N;i++)stations.push(s*axle+arch*cos(i*PI/N));
      for(let t of sides)stations.push(s*axle+t*(arch+.018));
   }
   for(let i=-10;i<=10;i++)stations.push(i*.095);
   stations.sort((u,v)=>u-v);
   const n=stations.length-1;
   loft(b,[[nose+.011,.14,.461,.676],[-2,.107,.513,.773],[-1,.108,.68,.759],[1,.108,.686,.793],[2.304,.141,.671,.769]],ink,12,.283);
   for(let s of sides){
      patch(a,7,n,(u,v,i,j)=>deck(s,u,stations[j]),color);
      patch(a,7,n,(u,v,i,j)=>head(s,stations[j],u),color);
      patch(a,3,n,(u,v,i,j)=>{
         let z=stations[j],t=u*PI*.5;
         return [s*(.975+.025*sin(t))*width(z),crown(z)-.047*(1-cos(t)),z]
      },color);
      patch(a,6,n,(u,v,i,j)=>{
         const z=stations[j];
         return side(s,z,f(ledge(z),lip(z),u))
      },color);
      patch(b,1,n,(u,v,i,j)=>{
         const z=stations[j],p=side(s,z,lip(z));
         p[0]=f(p[0],.666*s,u);p[1]-=.007*u;return p
      },ink);
      for(let t of sides){
         const center=t*axle;
         const sp=(i,r,h)=>{
            const ang=cap(i,0,1)*PI;
            const y=i<0||i>1?flank:hub+r*sin(ang);
            return side(s,center+r*cos(ang),y,h)
         };
         for(let [x,w,o,d,tone] of [[-.008,.005,-.003,.012,coal],[.005,.022,.012,.018,h],[.022,.038,.018,.006,color],[.038,.041,.006,.009,trim]]){
            patch(a,N+2,1,(u,v,i)=>sp((i-1)/N,arch+f(x,w,v),f(o,d,v)),tone)
         }
         const p=t=>[s*.724,hub+arch*cos(t),center+arch*sin(t)];
         for(let i=0;i<N;i++)b.face(p(tau*i/N),p(tau*(i+1)/N),[s*.724,hub,center],null,ink)
      }
      // Deep air channel in front of the rear arch, cut back into the sill.
      const P=(z,y,o)=>side(s,z,y,o);
      const mouth=[P(-.817,.214,.054),P(.485,.552,.038),P(.957,.806,.046),P(.916,.319,.061),P(.702,.207,.075)];
      bevel(b,mouth,[-s*.042,-.046,.004],midnight,ink);
      const q=[P(-.813,.195,.056),P(.459,.414,.059),P(.86,.692,.07),P(.807,.349,.077),P(.609,.232,.079)];
      bevel(b,q,[-s*.027,-.015,.004],ink,coal);
      for(let i=0;i<6;i++){
         const z=.392+i*.084;
         point(b,P(z,.241,.083),P(z+.042,.298+.053*i,.079),.011,i===5?steel:basalt,5,.016)
      }
      pipe(a,[P(-.831,.209,.078),P(.509,.256,.112),P(.771,.332,.104),P(.893,.611,.087),P(.942,.775,.052)],[.019,.046,.052,.023,.007],color,7);
      pipe(k.beam,[P(-.808,.213,.093),P(.436,.304,.117),P(.595,.343,.119),P(.765,.505,.104)],[.007,.012,.018,.004],day,6);
      for(let [y,x,tone] of [[.115,.158,ink],[.136,.143,basalt],[.164,.112,h]]){
         let ring=line(24,u=>P(-.974+1.943*u,y+.028*u+x*(u>.77?u-.77:0),x*(.47+.59*u)));
         pipe(b,ring,.022,tone,4)
      }
      pipe(a,[P(.686,.687,.012),P(.627,.69,.013),P(.436,.703,.013),P(.126,.711,.011),P(-.784,.672,.01),P(-.862,.515,.01),P(-.811,.258,.017),P(-.715,.233,.022)],.006,ink,5);
      point(b,P(.16,.66,.014),P(.348,.663,.017),.017,ink,6);
      point(k.beam,P(.193,.664,.032),P(.326,.666,.033),.005,day,4);
      // The four slots in each fender are individually recessed into the roll.
      for(let j=0;j<4;j++){
         const z=-1.636+j*.097;
         patch(b,7,1,(u,v)=>head(s,z+.047*v-.078*u,.347+.521*u,.008),ink);
         pipe(b,line(6,u=>head(s,z+.009-.078*u,.347+.517*u,.013)),.006,basalt,4)
      }
      pipe(a,line(24,u=>deck(s,.531+.328*u,-2.356+.958*u,.007)),.007,h,4);
      patch(b,8,3,(u,v)=>deck(s,.312+.196*u+.214*v,-2.149+.531*v+.163*u,.009),midnight);
      for(let j=0;j<4;j++)pipe(b,line(6,u=>deck(s,.329+.157*u+.214*(j+.58)/4,-2.126+.531*(j+.58)/4+.163*u,.015)),.009,j===0?pewter:coal,5)
   }
}

function canopy(k,color){
   const a=k.shell,b=k.parts,g=k.glass;
   // The wraparound canopy is one compound curve. A narrow ceramic print
   // under its outer rim hides the panel join without blocking the side glass.
   function pane(z,x){
      const u=abs(x);
      const t=(z+1.59)/3.331;
      let h=.462*max(0,sin(t*PI))**1.063;
      const w=.804-.117*sin(t*PI)+.047*smooth(.285,1.486,z)-.182*smooth(-.54,-1.586,z);
      let px=w*x;
      const a=z-.056*(1-u*u)*cos(PI*t),r=h*(1-.337*u**3.29);
      const frame=deck(1,abs(px)/(.759*width(a)),a)[1];
      const y=f(frame-.017,belt(z)-.025-.027*u,smooth(-1.477,-.629,z))+r;
      return [px,y,a]
   }
   patch(g,22,24,(u,v)=>pane(-1.59+3.331*v,2*u-1),0x183355);
   for(let s of sides){
      const frame=(z,t)=>mix(pane(z,s),[s*width(z)*.932,crown(z)-.016,z],t);
      patch(g,7,31,(u,v)=>frame(-1.59+3.331*v,u),0x142d45);
      const z=t=>-1.514+3.143*t;
      for(let [u,r,tone] of [[0,.019,ink],[1,.014,ink]]){
         pipe(b,line(32,t=>frame(z(t),u)),r,tone,6)
      }
      pipe(a,line(30,t=>{
         const q=pane(z(t),s*.991);q[1]+=.009;return q
      }),.017,color,7);
      const pillar=(u,v)=>{
         const t=.533+.693*v+.253*u;
         const p=frame(t,v);p[0]+=.013*s;p[1]+=.015;return p
      };
      patch(a,4,9,pillar,color);
      pipe(b,line(10,v=>pillar(.05,v)),.009,ink,6);
      pipe(b,line(7,v=>frame(-.559-.581*v,v)),.014,coal,6);
      // Slim forward camera pods and repeaters.
      point(b,[s*.89,.809,-.889],[s*1.156,.921,-.728],.027,ink,7,.016);
      loft(a,[[-.815,.921,.947,.052,0,s*1.135],[-.766,.902,.986,.126,0,s*1.151],[-.647,.906,.987,.143,0,s*1.168],[-.582,.918,.974,.106,0,s*1.169]],color,12,.526);
      point(b,[s*1.082,.946,-.572],[s*1.252,.946,-.572],.026,coal,9);
      point(k.lamps,[s*1.133,.945,-.822],[s*1.28,.957,-.735],.009,amber,5);
      // Rear buttress, tunnel mouth and engine-bay louvers.
      const path=spline([[s*.588,1.152,.517],[s*.751,1.104,.91],[s*.809,1.049,1.453],[s*.889,1.032,1.844],[s*.951,.963,2.043]],5);
      const rails=path.map(([x,y,z])=>{
          return [[x-s*.097,y-.067,z],[x-s*.061,y-.003,z],[x+s*.026,y+.017,z],[x+s*.088,y-.013,z],[x+s*.103,y-.119,z]]
      });
      strip(a,rails,[ink,color,color,cut(color,.525)]);
      pipe(k.beam,rails.slice(6).map(q=>q[1]),.008,day,5)
   }
   for(let [z,h] of [[-1.541,.012],[-.379,.018],[.486,.019],[1.672,.018]])pipe(b,line(22,t=>pane(z,2*t-1)),h,ink,6);
   patch(a,12,8,(u,v)=>{
      const p=pane(-.351+.818*v,(2*u-1)*.949);p[1]+=.012;return p
   },color);
   for(let j=0;j<8;j++){
      const z=.627+j*.169;
      const P=x=>x*2-1;
      const l=line(15,t=>{
          let u=P(t),p=pane(min(1.728,z+.033*abs(u)),u*.923);
          p[1]=max(belt(z)+.075,p[1]+.024+.093*abs(u)**4);p[2]=z+.063*abs(u);
          return p
      });
      const r=l.map(([x,y,z])=>[x,y-.048,z+.099]);
      band(b,l,r,j===0?basalt:midnight);
      pipe(b,l,.012,coal,6);
      if(j>5)pipe(k.lamps,r,.007,j===6?blue:magenta,6)
   }
}
function nose01(k,color){
   const a=k.shell,b=k.parts,l=k.lamps,blade=k.beam;
   const F=(s,x,y,d=0)=>[s*x,y,nose+d];
   loft(b,[[nose-.039,.132,.403,.716],[nose,.147,.492,.846],[-2.287,.128,.47,.969],[-2.213,.156,.473,1.01]],ink,16,.364);
   for(let s of sides){
      const P=(x,y,d=0)=>F(s,x,y,d);
      const brow=[
         [P(0,.382,-.026),P(.321,.434,-.039),P(.583,.459,-.022),P(.801,.479,.009),P(.888,.514,.069)],
         [P(0,.501,-.037),P(.287,.523,-.026),P(.592,.529,-.015),P(.793,.568,.016),P(.934,.612,.081)],
         [deck(s,0,nose+.041),deck(s,.353,nose+.051),deck(s,.791,nose+.058),head(s,nose+.095,.61),head(s,nose+.179,.954)]
      ];
      strip(a,brow,color);
      pipe(blade,[P(.035,.404,-.055),P(.328,.446,-.058),P(.657,.471,-.052),P(.811,.488,-.022),P(.958,.524,.117),P(1.012,.579,.256)],[.006,.011,.019,.012,.012,.004],day,6);
      const lamp=(u,v,d=0)=>{
          let z=-.003+.226*u**2+.011*v;
          return P(.439+.486*u+.059*v,.453+.064*u+.026*u*u-.138*v,z-.072+d)
      };
      patch(b,11,3,(u,v)=>lamp(u,v,-.012),night);
      for(let j=0;j<5;j++){
         let a=j*.186;
         patch(l,3,1,(u,v)=>lamp(a+.139*u,.241+.449*v,-.038),j===4?amber:ice)
      }
      const grille=[P(.091,.344,-.054),P(.354,.411,-.065),P(.664,.276,-.04),P(.542,.145,-.076),P(.167,.152,-.067)];
      bevel(b,grille,[0,0,.053],coal,ink);
      for(let j=0;j<7;j++){
         let x=.158+.061*j,y=.356+.035*sin(j*PI/6)-.077*max(0,(j-3)/3);
         pipe(b,[P(x,.177,-.089),P(x-.028,y,-.083)],.008,basalt,4)
      }
      bevel(a,[P(.345,.427,-.077),P(.423,.432,-.076),P(.811,.164,-.053),P(.593,.151,-.089)],[-s*.014,0,.056],color,ink);
      bevel(a,[P(.779,.233,-.029),P(.981,.313,.169),P(1.023,.464,.218),P(1.038,.123,.264),P(.848,.131,.023)],[0,0,.094],color,ink);
      pipe(l,[P(.705,.233,-.052),P(.826,.254,-.029),P(.974,.321,.098),P(1.04,.409,.261)],[.005,.012,.017,.005],ice,6);
      const skirt=[P(0,.136,-.068),P(.409,.123,-.098),P(.779,.123,-.079),P(1.03,.118,.077),P(1.094,.131,.394),P(1.079,.142,.517)];
      band(b,skirt,skirt.map(([x,y,z])=>[x*.793,y+.009,z+.221]),ink);
      pipe(b,skirt,.021,midnight,5);pipe(blade,skirt.map(([x,y,z])=>[x,y+.014,z-.012]),.007,day,5);
      for(let j=0;j<2;j++)bevel(b,[P(.872,.224+j*.083,.078),P(1.046,.277+j*.068,.226),P(1.129,.286+j*.073,.399),P(1.107,.175+.066*j,.239)],[0,-.011,0],coal,basalt)
   }
   bevel(a,[[0,.129,nose-.067],[-.104,.321,nose-.076],[0,.444,nose-.059],[.104,.321,nose-.076]],[0,0,.081],color,coal);
   for(let s of sides)pipe(l,[[0,.302,nose-.086],[s*.057,.354,nose-.087],[0,.401,nose-.084]],.009,ice,5)
}

function stern(k,color){
   const b=k.parts,a=k.shell,r=k.stops;
   const deck01=sigil(),low=sigil();
   deck01.at([0,0,607,187],0,.43,tail+.116,.505,.153);
   deck01.at([0,194,1024,184],0,.831,tail+.069,.596,.113);
   loft(b,[[1.824,.119,.747,.834],[2.075,.119,.773,1.019],[2.237,.236,.821,1.047],[tail+.017,.314,.823,.962]],midnight,16,.284);
   b.box(0,.431,tail+.061,.562,.207,.086,basalt);
   b.box(0,.422,tail+.103,.533,.162,.021,ink);
   b.box(0,.549,tail+.107,.408,.013,.021,steel);
   b.box(0,.819,tail+.024,.667,.143,.067,ink);
   r.box(0,.588,tail+.044,.779,.014,.026,magenta);
   for(let s of sides){
      const P=(x,y,d=0)=>[x*s,y,tail+d];
      const emit=(x,y,w,q,d)=>P(x+q*cos(w),y+q*sin(w),d);
      for(let [j,z] of [[0,.106],[1,.316],[2,.474],[3,.884]]){
         const blade=[P(z,.106,-.286),P(z,.101,.101),P(z,.229,.129),P(z,.277,-.208)];
         bevel(b,blade,[s*.027,0,0],ink,basalt);
         pipe(b,blade.slice(0,3),.009,j===3?steel:pewter,5)
      }
      const flow=[
          [P(.014,.263,.087),P(.322,.255,.082),P(.514,.178,.069),P(.918,.221,.082),P(1.029,.344,-.167),P(1.063,.376,-.36)],
          [P(.022,.16,.117),P(.295,.156,.109),P(.514,.117,.116),P(.966,.141,.119),P(1.103,.207,-.103),P(1.101,.193,-.381)]
      ];
      strip(b,flow,coal);pipe(b,flow[1],.023,basalt,5);
      pipe(k.beam,flow[1].slice(2).map(([x,y,z])=>[x+s*.008,y+.011,z+.023]),[.005,.009,.016,.006],day,6);
      const lip=[P(0,.626,.052),P(.338,.636,.054),P(.646,.662,.061),P(.913,.733,.047),P(1.034,.788,-.017),P(1.104,.816,-.193),P(1.139,.836,-.364)];
      const hood=[P(0,.754,.046),P(.348,.761,.057),P(.719,.789,.053),P(.952,.864,.027),P(1.023,.866,-.036),P(1.093,.912,-.212),P(1.117,.955,-.347)];
      band(b,lip,hood,ink);
      const roll=hood.map(([x,y,z],i)=>[x*.977,y+(i>2?.037:.076),z-.099]);
      band(a,hood,roll,color);
      pipe(a,roll,.018,color,6);
      const upper=[P(.772,.736,.036),P(.946,.769,.031),P(.997,.653,-.004),P(1.017,.432,-.028),P(1,.26,-.018),P(.903,.218,.047)];
      const foot=[P(.816,.752,-.112),P(1.001,.799,-.127),P(1.053,.711,-.171),P(1.078,.437,-.214),P(1.047,.246,-.216),P(.949,.201,-.061)];
      band(a,upper,foot,color);
      band(a,upper,upper.map(([x,y,z],i)=>[x*.94,y-.029,z+.013]),color);
      pipe(r,lip.map(([x,y,z])=>[x,y+.021,z+.014]),[.011,.012,.016,.022,.015,.009,.004],0xff204f,7);
      pipe(r,hood.map(([x,y,z])=>[x,y-.026,z+.016]),[.009,.012,.019,.021,.017,.011,.003],0xff4836,7);
      for(let j=0;j<9;j++){
         const x=.385+j*.066,t=j/9;
         point(r,P(x,.666+.073*t*t,.08),P(x+.053,.71+.083*t*t,.078),.01,j>6?0xff7e28:red,5,.017)
      }
      const hole=[P(.352,.529,.049),P(.858,.566,.061),P(.944,.401,.071),P(.902,.288,.069),P(.485,.255,.047)];
      bevel(b,hole,[0,0,-.076],ink,coal);
      for(let j=0;j<13;j++){
         const x=.371+.041*j;
         point(b,P(x,.35,.081),P(x+.019,.504+.022*j/12,.091),.009,j===12?chrome:basalt,4)
      }
      const duct=[[-.051,.129],[.083,.135,pewter],[.156,.126,coal],[.161,.118,steel],[.183,.117,coal],[.188,.104,chrome],[.186,.092,basalt],[.169,.087,ink],[.155,.088,ice],[.151,.08,ice],[.121,.081,coal],[.116,.0,ink]];
      for(let j=1;j<duct.length;j++){
         const [d,R]=duct[j-1],[D,S,c]=duct[j];
         const p=(a,r,h)=>emit(.715,.331,a*tau/N,r,h);
         let target=c===ice?k.beam:b;
         for(let i=0;i<N;i++)target.face(p(i,R,d),p(i+1,R,d),p(i+1,S,D),S?p(i,S,D):null,c===ice?day:c)
      }
      // Flush cover behind the louvers and a stamped spine on either side.
      patch(a,7,5,(u,v)=>{
         const p=deck(s,u,1.931+.408*v,.074+.012*u);
         p[1]=max(p[1],.891-.062*v);return p
      },color);
      bevel(a,[P(.537,.873,-.009),P(.87,.936,-.026),P(1.018,.968,-.282),P(.814,1.064,-.527),P(.589,.91,-.525)],[0,-.085,0],color,cut(color,.59));
      low.curve([606,0,408,184],10,3,(u,v)=>side(s,-.689+s*.389*(.5-u),.585-.153*v,.024))
   }
   return [deck01.mesh(),low.mesh()]
}
export function polar01(color,wrap,ground){
   const body=new T.Group(),root=new T.Group(),k=grouped();
   k.beam=new Batch();
   coachwork(k,color);canopy(k,color);nose01(k,color);
   const [licence,sign]=stern(k,color);
   const paint=enamel(color,7,wrap),brakes=tailLight(),beam=tailLight(),u=root.userData;
   body.add(k.shell.mesh(paint),k.parts.mesh(motorMetal),k.lamps.mesh(motorLight,false),
      k.glass.mesh(privacy()),k.stops.mesh(brakes,false),k.beam.mesh(beam,false),licence,sign);
   const aero=wing01(color,body,beam);
   u.aero=aero;
   root.add(body,ground(track,axle,axle,2.332));
   const wheels=[];
   for(let t of sides)for(let s of sides){
      const wheel=fan01(beam);
      wheel.position.set(track*s,hub,axle*t);
      wheel.rotation.order='YXZ';wheel.scale.x=s*(t<0?.961:1.067);
      root.add(wheel);wheels.push({t,s,wheel})
   }
   u.dress=i=>{paint.userData.dress(i);sign.visible=!i};u.dress(wrap);
   let phase=0;
   u.update=(meters,steer,brake,t,active,speed=0,pitch=0,bank=0)=>{
      phase=(phase-meters/hub)%tau;
      for(let {t:ax,s,wheel} of wheels){
         wheel.rotation.x=phase;
         wheel.rotation.y=ax<0?-.361*steer:0;
         wheel.position.y=hub+ax*axle*pitch-s*track*bank
      }
      brakes.color.setScalar(brake?3.014:.849);
      aero.animate(t,abs(speed),brake)
   };
   u.update(0,0,false,0);return root
}
