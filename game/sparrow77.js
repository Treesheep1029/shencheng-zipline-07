// M-77 · 流火. Local X is across the frame, -Z goes forward. The painted
// monocoque, pivoting fork and rider share the seat and peg coordinates.
import * as T from 'three';
import {Batch} from './scenery';
import {person} from './people';
import {enamel,privacy} from './lacquer';
import {axle,tyre,axis,stem,grip,peg,bikeGear} from './bikegear';
import {courierHelmet} from './birdhelm';
import {alloy77,rollingRadius} from './spoke77';
import {sides,tau,ink,coal,basalt,pewter,steel,chrome,day,brass,amber,tangerine,ice,blue,red,cut,mix,blend,
   pipe,point,rim,bevel,band,roll,loft,spline,grouped,metal,motorLight,tailLight} from './fairing';
const {sin,cos,PI}=Math;
const cold=0x314464,leather=0x252435;
function arch(b,z0,w,start,end,hue,lining){
   const ring=(a,k)=>{
      let y=tyre+cos(a)*(.396-.021*k*k),z=z0+sin(a)*(.396-.021*k*k);
      return [w*k,y,z]
   };
   let prev=null;
   for(let i=0;i<=17;i++){
      let t=i/17,a=start+(end-start)*t;
      const row=[-1,-.75,-.26,.26,.75,1].map(k=>ring(a,k));
      if(prev)band(b,prev,row,[lining,hue,hue,hue,lining]);
      prev=row
   }
}
function steering(k,color){
   const b=k.parts,g=k.lamps;
   const dark=cut(color,.233);
   // Upper triple clamp, switches, adjusters and the integrated radio dash.
   b.box(0,.94,-.49,.329,.047,.099,coal);
   b.box(0,1.021,-.492,.24,.096,.032,ink);
   b.box(0,1.019,-.473,.218,.081,.012,0x154061);
   for(let j=0;j<13;j++)g.box((j-6)*.015,1.038,-.465,.01,j===11?.02:.009,.006,j<9?blue:amber);
   g.box(0,1.008,-.465,.107,.011,.005,ice);
   for(let s of sides){
      const p=(x,y,z)=>[s*x,y,z];
      const q=u=>p(.135,tyre+u*(stem.y-tyre),-axle+u*(stem.z+axle));
      point(b,q(.591),q(1.004),.032,brass,12);
      point(b,q(.628),q(.968),.033,[brass,brass,amber,brass,brass,pewter],12);
      for(let f of [.62,.93,.98,1.018])point(b,q(f),q(f+.017),.038,f===1.018?steel:ink,12);
      const from=grip(s).toArray(),end=p(.394,.974,-.31);
      const low=p(.209,.99,-.355);
      point(b,p(.109,.949,-.483),low,.016,pewter);
      point(b,low,end,.017,ink,8);
      const at=x=>mix(low,end,x);
      point(b,at(.287),end,.021,coal,10);
      for(let j=0;j<11;j++)point(b,at(.32+j*.061),at(.342+j*.061),.0218,pewter,8);
      point(b,at(.119),at(.313),.034,basalt,10);
      b.box(.249*s,1.019,-.35,.026,.014,.021,s<0?red:amber);
      point(b,end,p(.412,.973,-.306),.024,color,10,.019);
      pipe(b,[at(.246),p(.256,.968,-.412),p(.33,.969,-.414),p(.402,.967,-.379)],[.009,.009,.007,.005],steel);
      point(b,p(.402,.967,-.379),p(.412,.963,-.374),.01,chrome,6);
      pipe(b,spline([low,p(.173,.915,-.416),p(.169,.826,-.549),q(.64)],3),.007,ink,5);
      point(b,p(.13,.984,-.473),p(.13,.992,-.473),.021,chrome,8);
      rim(b,.407*s,from[1],from[2]+.019,.001,.015,dark,8)
   }
}
function sliders(k,color){
   const b=k.parts;
   arch(k.shell,-axle,.094,-.919,1.115,color,cut(color,.27));
   for(let s of sides){
      const p=(x,y,z)=>[s*x,y,z];
      const q=u=>p(.135,tyre+u*(stem.y-tyre),-axle+u*(stem.z+axle));
      point(b,q(.0),q(.71),.022,[steel,chrome,steel,pewter,chrome],12);
      point(b,q(-.037),q(.34),.036,basalt,10,.033);
      point(b,q(.298),q(.34),.036,amber,10);
      point(b,q(.043),q(.271),.037,ink,10);
      point(b,q(.081),q(.224),.038,pewter,10);
      point(b,p(.063,tyre,-axle),p(.169,tyre,-axle),.036,coal,12);
      rim(b,.17*s,tyre,-axle,0,.026,chrome,12);
      rim(b,.171*s,tyre,-axle,0,.014,ink,6);
      // Lower fork guard and four-piston calliper.
      bevel(k.shell,[p(.159,.461,-.759),p(.157,.553,-.749),p(.101,.717,-.817),p(.092,.723,-.709),p(.157,.508,-.67)],p(-.029,0,0),color,coal);
      bevel(b,[p(.109,.359,-.616),p(.111,.44,-.649),p(.114,.549,-.69),p(.105,.485,-.563),p(.109,.385,-.546)],p(-.031,0,0),amber,brass);
      point(b,p(.126,.417,-.712),p(.116,.45,-.601),.017,pewter);
      for(let j=0;j<2;j++)rim(b,.116*s,.397+.046*j,-.592-.019*j,0,.016,coal,7);
      pipe(b,spline([p(.105,.479,-.622),p(.114,.519,-.611),p(.123,.605,-.625),q(.48)]),.006,ink,5);
      point(k.lamps,p(.17,.478,-.721),p(.149,.597,-.713),.006,amber)
   }
}

function swingarm(k){
   const b=k.parts;
   arch(b,axle,.109,-1.223,-.13,coal,ink);
   for(let s of sides){
      const p=(x,y,z)=>[s*x,y,z];
      const plate=[p(.164,.51,.08),p(.17,.537,.291),p(.171,.407,.754),p(.176,.352,.793),p(.172,.306,.751),p(.168,.383,.122)];
      bevel(b,plate,p(-.041,0,0),basalt,coal);
      b.face(p(.172,.464,.263),p(.175,.488,.319),p(.177,.374,.682),p(.177,.357,.677),pewter);
      point(b,p(.102,tyre,axle),p(.178,tyre,axle),.04,pewter,12);
      rim(b,.18*s,tyre,axle,0,.034,steel,10);
      rim(b,.181*s,tyre,axle,0,.021,ink,6);
      rim(b,.184*s,tyre,axle,0,.012,brass,8);
      point(b,p(.144,.46,.391),p(.1,.654,.559),.014,pewter);
      if(s>0){
         // Right side rear brake. The left side carries the drive chain.
         point(b,p(.153,.324,.717),p(.131,.263,.656),.021,steel,6);
         point(b,p(.11,.243,.677),p(.117,.317,.611),.031,brass,8);
         for(let i=0;i<2;i++)rim(b,.157,.264+.03*i,.658-.026*i,0,.012,chrome,8);
         continue
      }
      pipe(b,[p(.129,.378,.149),p(.131,.237,.698),p(.127,.237,.764)],.011,pewter,5);
      point(b,p(.129,.472,.122),p(.127,.467,.743),.014,coal,5);
      for(let j=0;j<25;j++){
         let t=j/25;
         point(b,p(.131,.378-.141*t,.149+.55*t),p(.133,.375-.141*t,.163+.55*t),.011,j%2?steel:brass,4)
      }
   }
}
function plant(k,color){
   const b=k.parts;
   const bronze=0xa47557;
   loft(b,[[-.286,.211,.521,.123],[-.181,.181,.596,.212],[.057,.188,.54,.208],[.173,.271,.536,.166]],coal,12,.46);
   for(let s of sides){
      const p=(x,y,z)=>[x*s,y,z];
      const d=s>0?.026:-.035;
      // Engine covers, fasteners and the swept trellis under the tank.
      roll(b,[[.146*s,.129],[.214*s,.127,ink],[.224*s,.114,steel],[.233*s,.106,basalt],[.235*s,.087,coal],
              [.239*s,.078,pewter],[.24*s,.074,bronze],[.249*s,.057,basalt],[.249*s,.0,coal]],24,.384,d);
      for(let j=0;j<8;j++){
         let a=j*tau/8;
         rim(b,.239*s,.384+.102*sin(a),d+.102*cos(a),0,.007,chrome,6)
      }
      rim(b,.251*s,.384,d,.041,.046,brass,16);
      for(let j=-1;j<=1;j++)point(b,p(.253,.35,d+.018*j+.013),p(.253,.413,d+.018*j-.011),.0038,amber,4);
      for(let j=0;j<6;j++)b.box(.174*s,.434+j*.022,-.207+.006*j,.091,.009,.141,j%2?pewter:steel);
      point(b,p(.169,.539,-.116),p(.178,.646,-.157),.039,steel,9);
      const frame=blend(amber,red,.573);
      for(let [a,v] of [
         [p(.193,.741,-.316),p(.211,.448,.087)],[p(.176,.53,-.169),p(.211,.448,.087)],
         [p(.192,.762,-.328),p(.213,.701,.193)],[p(.214,.644,-.204),p(.191,.716,.079)],
         [p(.191,.716,.079),p(.218,.481,.116)],[p(.218,.481,.116),p(.135,.775,.415)],
         [p(.135,.775,.415),p(.121,.859,.744)],[p(.212,.677,.171),p(.11,.85,.672)]
      ])point(b,a,v,.017,frame,7);
      point(b,p(.19,.44,.114),p(.223,.44,.114),.037,ink,10);
      rim(b,.224*s,.44,.114,0,.027,chrome,10);
      rim(b,.226*s,.44,.114,0,.012,basalt,6);
      point(b,p(.224,.448,.113),p(.231,.354,.185),.016,pewter,6);
      const foot=peg(s);
      point(b,p(.18,foot.y-.012,foot.z),p(.343,foot.y-.012,foot.z),.012,steel,8);
      for(let j=0;j<6;j++)point(b,p(.221+.017*j,.35,.185),p(.231+.017*j,.35,.185),.014,ink,6);
      point(b,p(.216,.332,.179),p(.238,.313,.048),.006,steel,5);
      point(b,p(.236,.313,.048),p(.291,.313,.048),.011,coal,6);
      // Passenger peg and heel guard.
      bevel(b,[p(.177,.658,.274),p(.192,.634,.373),p(.205,.51,.418),p(.196,.532,.363)],p(-.019,0,0),pewter,ink);
      point(b,p(.181,.51,.401),p(.239,.51,.401),.01,chrome);
      // Four low headers meet in a titanium collector.
      for(let j=0;j<2;j++){
         const x=.052+j*.059;
         const path=spline([p(x,.51,-.247),p(x,.456,-.32-j*.02),p(x,.309,-.288),p(x,.228,-.151),p(x,.207,.151)],3);
         pipe(b,path,.021,j?steel:bronze)
      }
   }
   const jet=[[.106,.202,.01],[.156,.197,.244],[.212,.267,.353],[.212,.351,.48]];
   pipe(b,spline(jet),.039,bronze,9);
   const p=[.213,.326,.443],q=[.224,.565,.835],at=t=>mix(p,q,t);
   for(let [i,j,r,h,c] of [[0,.106,.064,.082,pewter],[.106,.911,.082,.082,basalt],[.14,.19,.084,.084,steel],[.798,.839,.084,.084,chrome],
      [.91,1,.082,.065,pewter],[1,1.03,.067,.064,steel],[1.029,1.038,.062,.058,cold],[1.038,1.039,.058,.002,ink]]){
      point(b,at(i),at(j),r,c,12,h)
   }
   point(b,[.297,.401,.569],[.305,.509,.738],.008,color,5);
   // Stroke spring. Centered behind the engine and visible from below.
   point(b,[0,.499,.237],[0,.779,.338],.019,chrome,9);
   let coil=[];
   for(let j=0;j<=64;j++){
      const a=j*PI*.25;
      coil.push([.047*sin(a),.532+.205*j/64,.247+.082*j/64+.047*cos(a)])
   }
   pipe(b,coil,.009,amber,5)
}

function hull(k,color){
   const {shell:b,parts:trim,lamps:g,stops:l}=k;
   const low=cut(color,.38),rimLight=blend(color,day,.223);
   // Saddle, passenger pad and a high two-pronged tail.
   loft(b,[[.028,.587,.773,.164],[.165,.597,.811,.17],[.331,.706,.812,.181],[.49,.784,.847,.182],[.712,.845,.934,.147],[.919,.927,.975,.071]],
       (i,j)=>j>=5&&j<11?(i<3?coal:low):color,16,.613);
   loft(trim,[[.019,.766,.845,.115],[.132,.767,.837,.169],[.258,.771,.826,.175],[.387,.786,.838,.169],[.483,.827,.897,.167],[.54,.861,.923,.151]],
      (i,j)=>j>2&&j<13?ink:leather,16,.59);
   loft(trim,[[.489,.892,.923,.147],[.612,.866,.944,.144],[.764,.913,.962,.129],[.834,.932,.964,.109]],leather,14,.61);
   loft(trim,[[.738,.854,.923,.14],[.904,.903,.954,.147],[.947,.912,.94,.084]],ink,12,.71);
   for(let s of sides){
      const p=(x,y,z)=>[s*x,y,z];
      bevel(b,[p(.153,.839,.448),p(.119,.94,.65),p(.132,.953,.901),p(.186,.959,.961),p(.185,.914,.818),p(.19,.813,.513)],p(-.052,-.03,.004),color,low);
      pipe(trim,[p(.175,.832,.514),p(.173,.907,.797),p(.163,.93,.877)],.007,coal);
      pipe(g,[p(.176,.924,.665),p(.178,.94,.815),p(.179,.936,.896)],.0045,ice);
      pipe(l,[p(.008,.917,.949),p(.116,.931,.939),p(.177,.947,.954)],.012,red);
      pipe(l,[p(.028,.896,.941),p(.127,.909,.931)],.006,red);
      point(trim,p(.126,.839,.668),p(.221,.819,.806),.012,ink,6);
      point(g,p(.195,.822,.784),p(.232,.828,.839),.013,tangerine,8,.006);
      point(trim,p(.103,.873,.803),p(.044,.721,1.045),.013,coal);
      point(trim,p(.082,.732,1.037),p(.089,.847,.875),.007,basalt,4)
   }
   // Recessed metal plate and punched fleet mark.
   trim.box(0,.705,1.051,.227,.114,.021,ink);
   trim.box(0,.704,1.066,.208,.092,.005,0xf0dcb9);
   for(let s of sides){
      let at=(x,y)=>[s*.051+x,y,1.07];
      point(trim,at(-.027,.731),at(.022,.731),.0065,ink,4);
      point(trim,at(.022,.731),at(-.012,.68),.0065,ink,4);
      g.box(.082*s,.768,1.051,.021,.01,.016,day)
   }
   // Fuel tank narrows at the saddle. A brushed alloy filler ring sits flush
   // in the spine between two tapered pieces of enamel.
   loft(b,[[-.492,.726,.937,.084],[-.441,.703,.981,.144],[-.328,.677,1.028,.204],
       [-.223,.654,1.044,.226],[-.098,.655,1.009,.223],[.034,.708,.924,.175],[.109,.741,.83,.111]],
       (i,j)=>j===9||j===10?coal:j===1&&i===2?rimLight:color,20,.766);
   loft(trim,[[-.366,1.007,1.023,.041],[-.224,1.037,1.054,.067],[-.131,1.009,1.029,.062],[-.042,.952,.983,.052],[.035,.913,.931,.023]],coal,10,.639);
   point(trim,[0,1.044,-.231],[0,1.055,-.231],.051,pewter,16);
   point(trim,[0,1.057,-.231],[0,1.058,-.231],.047,chrome,16,.039);
   point(trim,[0,1.057,-.231],[0,1.0575,-.231],.037,steel,16,0);
   trim.box(0,1.061,-.23,.024,.007,.046,coal);
   for(let j=-2;j<=2;j++)trim.box(j*.068,.632,-.352,.051,.16,.052,basalt);
   loft(b,[[-.413,.335,.51,.164],[-.271,.202,.418,.231],[-.099,.158,.253,.204],[.19,.169,.193,.162]],(i,j)=>j>3&&j<10?ink:low,12,.693);
   for(let s of sides){
      const p=(x,y,z)=>[s*x,y,z];
      // Wind-cut side panels. The negative shapes remain open and show the
      // honeycomb radiator and amber members underneath.
      const a=p(.186,.939,-.498),d=p(.237,.836,-.327),e=p(.238,.791,-.052);
      const f=p(.287,.681,-.27),h=p(.257,.683,-.481),j=p(.213,.821,-.67);
      const lwr=p(.238,.487,-.357),nose=p(.212,.545,-.471);
      b.face(a,d,f,h,color);b.face(a,h,j,null,color);
      b.face(d,e,f,null,rimLight);b.face(h,f,lwr,nose,low);
      b.face(j,h,nose,null,coal);b.face(f,p(.267,.491,-.177),lwr,null,color);
      pipe(trim,[j,a,d,e,f],.0047,ink,5);
      bevel(trim,[p(.263,.647,-.435),p(.296,.667,-.26),p(.271,.539,-.208),p(.25,.517,-.33)],p(-.072,0,0),ink,basalt);
      for(let i=0;i<4;i++){
         let y=.545+i*.027;
         point(trim,p(.262+i*.004,y,-.319-i*.025),p(.278+i*.004,y+.021,-.226-i*.009),.006,i===3?chrome:pewter,4)
      }
      const wing=[p(.238,.483,-.36),p(.252,.393,-.303),p(.231,.319,-.128),p(.233,.272,.012),p(.205,.178,.162),p(.213,.186,-.171)];
      bevel(b,wing,p(-.044,0,0),color,low);
      pipe(trim,[p(.213,.182,-.168),p(.223,.183,-.025),p(.205,.166,.171)],.007,ink,5);
      pipe(g,[p(.243,.471,-.354),p(.259,.389,-.301),p(.213,.212,-.04)],[.004,.006,.003],amber,4);
      // Twin sevens and a cut silver feather.
      for(let i=0;i<2;i++){
         let u=i*.078;
         const xx=(y,z)=>.236+(.866-y)*.215+u*.02;
         const v=(y,z)=>p(xx(y,z)+.014,y,z+u);
         trim.face(v(.811,-.407),v(.821,-.339),v(.806,-.333),v(.795,-.401),day);
         trim.face(v(.817,-.358),v(.82,-.334),v(.731,-.392),v(.724,-.414),day)
      }
      point(g,p(.222,.859,-.544),p(.287,.707,-.323),.0053,ice,5,.0038);
      pipe(trim,[p(.226,.866,-.545),p(.267,.782,-.412),p(.287,.731,-.318)],.0035,coal,4)
   }
}

function prow(k,color){
   const {shell:b,parts:t,glass:v,lamps:g}=k;
   const low=cut(color,.35);
   // Recessed angular headlight pair, with a smoked screen behind it.
   loft(b,[[-.967,.809,.855,.053],[-.919,.78,.907,.131],[-.83,.771,.967,.212],
           [-.708,.756,1.024,.256],[-.6,.736,1.035,.224],[-.523,.835,.985,.147]],
      (i,j)=>j===0||j===15?low:j>4&&j<11?coal:color,16,.663);
   const pane=(u,h)=>{
      const w=.158+.061*h;
      return [w*u,.926+.258*h-.03*u*u,-.919+.273*h+.118*u*u-.029*sin(PI*h)]
   };
   for(let i=0;i<16;i++){
      const u=(i-8)*.125,v1=u+.125;
      for(let j=0;j<5;j++)v.face(pane(u,j*.2),pane(v1,j*.2),pane(v1,(j+1)*.2),pane(u,(j+1)*.2),i===3||i===12?0x3b7090:0x21405d);
      point(t,pane(u,1),pane(v1,1),.006,basalt,4);
      point(t,pane(u,0),pane(v1,0),.005,ink,4)
   }
   for(let s of sides){
      const p=(x,y,z)=>[x*s,y,z];
      const edge=Array.from({length:7},(_,j)=>pane(s,j/6));
      pipe(t,edge,.008,coal,5);
      pipe(t,[p(.008,.864,-.967),p(.066,.954,-.903),p(.166,1.04,-.774),p(.214,1.119,-.623)],.015,low,6);
      const eyelid=[p(.039,.83,-.956),p(.106,.848,-.954),p(.181,.885,-.901),p(.247,.937,-.806),p(.263,.96,-.729)];
      const lip=[p(.049,.793,-.951),p(.116,.778,-.926),p(.186,.782,-.87),p(.248,.834,-.797),p(.266,.88,-.71)];
      const shelf=lip.map(([x,y,z])=>[x*.923,y-.042,z+.025]);
      band(t,eyelid,lip,ink);band(b,lip,shelf,low);
      for(let i=1;i<5;i++){
         const a=mix(eyelid[i-1],lip[i-1],.18),d=mix(eyelid[i],lip[i],.18);
         const c=mix(eyelid[i-1],lip[i-1],.344),e=mix(eyelid[i],lip[i],.351);
         g.face([a[0],a[1],a[2]-.006],[d[0],d[1],d[2]-.006],[e[0],e[1],e[2]-.006],[c[0],c[1],c[2]-.006],i===4?blue:ice)
      }
      pipe(b,eyelid,[.007,.012,.012,.017,.013],color,6);
      pipe(t,lip,.006,basalt,5);
      pipe(g,[p(.119,.808,-.949),p(.154,.822,-.922),p(.181,.832,-.896)],[.016,.021,.009],day,8);
      const shoulder=[p(.178,1.009,-.796),p(.232,1.034,-.704),p(.283,.989,-.597),p(.288,.902,-.449),p(.228,.827,-.607),p(.239,.895,-.747)];
      bevel(b,shoulder,p(-.052,0,.047),color,low);
      bevel(t,[p(.261,.849,-.746),p(.329,.83,-.727),p(.324,.823,-.663),p(.259,.823,-.599)],p(0,-.017,0),basalt,ink);
      point(g,p(.32,.837,-.723),p(.326,.837,-.674),.006,amber,4);
      pipe(t,[p(.198,.978,-.743),p(.235,1.078,-.666),p(.346,1.138,-.576)],[.022,.013,.008],coal,6);
      loft(b,[[-.604,1.125,1.166,.051,0,.365*s],[-.557,1.088,1.178,.087,0,.369*s,.014*s],[-.524,1.085,1.171,.078,0,.366*s,.014*s]],color,12,.624);
      loft(v,[[-.525,1.088,1.161,.071,0,.367*s,.014*s],[-.521,1.088,1.161,.071,0,.367*s,.014*s]],0x4b999f,12,.58);
      point(g,p(.316,1.127,-.601),p(.411,1.14,-.609),.0055,amber,6)
   }
   t.face([-.056,.891,-.944],[0,.925,-.929],[.056,.891,-.944],[0,.864,-.972],ink);
   for(let s of sides)point(g,[0,.873,-.976],[.031*s,.902,-.946],.004,amber,4)
}

function built(k,group,paint,brake){
   for(const [batch,mat,cast] of [[k.shell,paint,true],[k.parts,undefined,true],
      [k.lamps,motorLight,false],[k.glass,privacy(),false],[k.stops,brake,false]]){
      if(batch.idx.length)group.add(metal(batch,mat,cast))
   }
}
export function fireBike(color,wrap,ground){
   const root=new T.Group(),base=grouped(),fork=grouped(),lower=grouped(),back=grouped();
   const paint=enamel(color,6,wrap),brake=tailLight(),rig=bikeGear();
   const body=new T.Group(),column=new T.Group(),stemParts=new T.Group(),slide=new T.Group();
   const rear=new T.Group(),arm=new T.Group();
   const frontWheel=alloy77(true),rearWheel=alloy77(false);
   frontWheel.position.set(0,tyre,-axle);rearWheel.position.set(0,tyre,axle);
   const pivot=new T.Group(),chassis=new T.Group();
   const shadow=ground(0,axle,axle,1.031);
   shadow.material=shadow.material.clone();
   const shade=Array.from({length:7},(_,i)=>ground(0,axle,axle,1.031,i/6).material.map);
   root.add(pivot,shadow);
   pivot.position.set(0,tyre,axle);chassis.position.set(0,-tyre,-axle);
   pivot.add(chassis);chassis.add(body,column,rear);
   column.add(stemParts,slide);rear.add(arm);
   column.position.copy(stem);stemParts.position.copy(stem).negate();
   rear.position.set(0,.411,.132);arm.position.copy(rear.position).negate();
   hull(base,color);plant(base,color);prow(base,color);
   steering(fork,color);sliders(lower,color);swingarm(back);
   built(base,body,paint,brake);built(fork,stemParts,paint,brake);
   built(lower,slide,paint,brake);built(back,arm,paint,brake);
   slide.add(frontWheel);arm.add(rearWheel);
   const rest=new Batch();
   point(rest,[-.184,.332,.115],[-.368,.032,.224],.018,coal,6,.011);
   rest.box(-.368,.022,.224,.082,.014,.063,basalt);
   const stand=metal(rest);body.add(stand);
   const rider=person(0);rider.position.set(0,0,.246);rider.visible=false;
   rider.userData.wearHelmet(courierHelmet(color));chassis.add(rider);
   root.userData.rider=rider;
   root.userData.dress=paint.userData.dress;
   const lateral=new T.Vector3(),n=new T.Vector3();
   let spin=0;
   root.userData.update=(distance,steer,braking,t,mounted,speed=0,pitch=0,lean=0,lift=0)=>{
      const socket=rig.step(steer,speed,braking);
      if(!mounted)lift=0;
      socket.wheelie=lift;
      pivot.rotation.x=lift;
      shadow.material.map=shade[Math.min(6,Math.round(lift*15))];
      column.quaternion.copy(socket.bar);
      spin=(spin-distance/tyre)%tau;
      frontWheel.rotation.x=rearWheel.rotation.x=spin;
      // Work in chassis coordinates. Steer rotates the front tyre's axle
      // about the inclined fork, so its camber differs from the rear.
      n.set(sin(lean)*cos(pitch),cos(lean)*cos(pitch),-sin(pitch));
      lateral.set(1,0,0).applyQuaternion(socket.bar);
      const compression=(rollingRadius(n.dot(lateral),true)-n.y*tyre+n.z*axle)/n.dot(axis);
      slide.position.copy(stem).negate().addScaledVector(axis,compression);
      const height=rollingRadius(n.x,false);
      const u=tyre-rear.position.y,v=axle-rear.position.z;
      const center=n.y*tyre+n.z*axle;
      if(lift){
         const y=n.y;
         n.y=y*cos(lift)+n.z*sin(lift);
         n.z=n.z*cos(lift)-y*sin(lift)
      }
      const along=n.y*u+n.z*v,slope=n.z*u-n.y*v;
      const rest=center-along;
      let angle=(height-rest-along)/slope;
      angle-=(rest+along*cos(angle)+slope*sin(angle)-height)/(slope*cos(angle)-along*sin(angle));
      rear.rotation.x=angle;
      brake.color.setScalar(braking?2.49:.751);
      stand.visible=!mounted;
      rider.visible=!!mounted;
      if(rider.visible)rider.userData.sit(t,steer,socket)
   };
   if(DEBUG)root.userData.bikeTest={rig,frontWheel,rearWheel,stemParts,stand,pivot,chassis};
   root.userData.update(0,0,false,0,false);
   return root
}
