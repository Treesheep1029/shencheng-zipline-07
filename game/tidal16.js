import * as T from 'three';
import {enamel,privacy} from './lacquer';
import {grouped,motorMetal,motorLight,tailLight,loft,band,bevel,pipe,point,rim,
   tau,sides,ink,coal,basalt,pewter,steel,chrome,day,amber,red,ice,brass,oxide} from './fairing';
import {sandTire,springPack,hub,track,axle} from './beadlock';
import {silk16} from './race16';
const {cos,sin,PI}=Math;
const blaze=0xff5727,ox=0xbf341a,carbon=0x16182a,shade=0x192035;
// Recessed auxiliary projectors. All guards are behind the lens plane at
// their outer edges, so the DRLs remain visible through the corners.
function light(b,x,y,z,r,levels,n=16){
   const p=(a,d,h)=>[x+r*cos(a)*d,y+r*sin(a)*d,z+h];
   for(let i=1;i<levels.length;i++){
      const [d,h]=levels[i-1],[D,H,tone]=levels[i];
      for(let j=0;j<n;j++){
         let a=j*tau/n,q=(j+1)*tau/n;
         b.face(p(a,d,h),p(q,d,h),p(q,D,H),D?p(a,D,H):null,tone)
      }
   }
}
function spot(b,g,x,y,z,r,c=amber,cage=true){
   light(b,x,y,z,r,[[.372,r*.873],[.821,r*.673,basalt],[.977,r*.296,pewter],[1,0,ink],[.901,-.013,steel],[.784,-.017,coal]]);
   light(g,x,y,z,r,[[.775,-.013],[.731,-.022,c],[.463,-.029,day],[0,-.034,c]]);
   if(cage){
      for(let a of [-.47,0,.47])point(b,[x+r*a,y-r*.723,z-.045],[x+r*a,y+r*.723,z-.045],.006,pewter,4);
      point(b,[x-r*.846,y,z-.043],[x+r*.846,y,z-.043],.008,ink,4)
   }
}
function platform(k,color){
   const a=k.shell,b=k.parts,g=k.lamps;
   loft(b,[[-2.24,.431,.926,.76],[-1.927,.291,.951,.817],[1.983,.29,.956,.797],[2.258,.375,.933,.729]],ink,16,.322);
   // A reinforced, closed underbody is visible in the middle of a barrel roll.
   loft(b,[[-2.21,.344,.414,.711],[-1.716,.213,.353,.763],[1.714,.228,.338,.751],[2.327,.389,.451,.731]],pewter,16,.269);
   // Segmented skid plates, inspection covers and the exposed torque tube.
   // Keep the lowest point above the body roll envelope.
   for(let t of sides){
      let z=t*1.338;
      b.box(0,.217,z,.622,.064,.412,ink);
      b.box(0,.191,z,.441,.072,.351,pewter);
      b.box(0,.161,z,.259,.035,.224,steel);
      for(let j=-2;j<=2;j++)b.box(j*.087,.147,z,.023,.061,.36,basalt);
      point(b,[-.747,.206,z],[.747,.206,z],.047,basalt,10);
      for(let s of sides){
         b.box(s*.424,.213,z,.294,.091,.393,basalt);
         point(b,[s*.62,.181,z+.272*t],[s*.218,.168,z-.327*t],.021,blaze,6);
         point(b,[s*.62,.181,z-.29*t],[s*.278,.166,z+.333*t],.02,steel,6);
         point(b,[s*.734,.258,z],[s*.981,.41,z],.063,coal,8)
      }
   }
   point(b,[0,.177,-1.169],[0,.177,1.169],.042,steel,10);
   for(let z of [-1.095,-.918,.34,.986,1.081])point(b,[0,.178,z-.035],[0,.178,z+.035],.067,ink,8);
   for(let s of sides){
      b.box(s*.374,.215,.014,.432,.064,2.119,basalt);
      b.box(s*.384,.191,-.015,.318,.047,1.792,pewter);
      b.box(s*.399,.175,-.024,.236,.031,1.598,steel);
      for(let i=0;i<22;i++){
         let z=-.691+.066*i;
         b.box(s*.401,.161,z,.23,.029,.032,i%6===0?pewter:basalt);
      }
      point(b,[s*.625,.181,-1.034],[s*.625,.181,1.029],.023,blaze,7);
      for(let i of [-1,1])b.box(s*.365,.141,i*.737,.492,.031,.063,coal);
      for(let i of [-.624,-.305,.052,.413,.719])b.box(s*.227,.145,i,.024,.029,.029,chrome)
   }
   for(let j=0;j<3;j++){
      const z=-.888+.887*j;
      b.box(0,.126,z,.419,.025,.061,brass);
      for(let s of sides)b.box(.161*s,.109,z,.037,.021,.037,chrome)
   }
   for(let s of sides){
      point(b,[s*.586,.32,-1.962],[s*.586,.247,1.973],.053,steel,7);
      for(let m of sides){
         let z=axle*m;
         point(b,[0,.426,z],[s*1.031,.452,z],.079,coal,7);
         point(b,[s*.221,.274,z-.276],[s*.934,.397,z],.039,pewter,6);
         point(b,[s*.221,.274,z+.299],[s*.934,.397,z],.049,brass,6);
         point(b,[s*.911,.479,z-.311],[s*.771,.91,z-.29],.069,blaze,7)
      }
      b.box(s*.815,.376,.014,.23,.19,1.953,basalt);
      b.box(s*.662,.373,.053,.123,.255,2.327,ink);
      pipe(b,[[s*.823,.476,-.813],[s*1.114,.33,-.656],[s*1.114,.33,.632],[s*.907,.455,.784]],.044,steel,8);
      for(let z of [-.56,-.271,.008,.286,.555]){
          point(b,[s*.875,.37,z],[s*1.112,.343,z],.028,pewter,5);
          b.box(s*1.113,.326,z,.059,.061,.047,chrome)
      }
      // Separate chromed keylines cross the rocker under the painted door.
      b.box(s*1.023,.429,-.037,.197,.116,1.672,coal);
      g.box(s*1.128,.416,-.033,.019,.027,1.451,blaze)
   }
   // Sections for a rounded belt. The central two faces carry the livery.
   const rows=[
      [-2.249,.652,.942,.768,.742],[-2.157,.621,1.031,.989,.867],[-1.939,.851,1.126,1.067,.91],
      [-1.681,1.036,1.18,1.089,.941],[-1.318,1.059,1.229,1.089,.964],[-1.054,1.041,1.247,1.083,.98],
      [-.811,.917,1.253,1.081,.973],[.796,.929,1.274,1.081,.969],[1.061,1.043,1.282,1.084,.97],
      [1.354,1.067,1.29,1.079,.944],[1.735,1.026,1.231,1.061,.932],[2.017,.817,1.207,1.023,.913],
      [2.244,.693,1.096,.893,.729]
   ];
   // The roof on this vehicle ends at a small exposed service bed.
   let hoops=rows.map(([z,lo,top,x,w])=>[
      [-x,lo,z],[-x,top-.083,z],[-w,top,z],[-.643*w,top+.026,z],[0,top+.037,z],
      [.643*w,top+.026,z],[w,top,z],[x,top-.083,z],[x,lo,z]]);
   for(let j=1;j<hoops.length;j++)band(a,hoops[j-1],hoops[j],color);
   for(let s of sides){
       let x=1.081*s;
       const p=(v,y,z)=>[s*v,y,z];
       a.box(s*.961,.75,-.012,.238,.607,1.668,color);
       for(let t of sides){
          b.box(s*.947,.757,t*.825,.259,.582,.074,carbon);
          point(b,p(1.086,.469,t*.811),p(1.086,1.172,t*.81),.011,shade,5)
       }
       b.box(x,1.086,-.032,.022,.027,1.562,day);
       point(b,p(1.091,1.129,-.806),p(1.091,1.143,.796),.015,amber,5);
       b.box(x,1.173,.481,.072,.06,.261,ink);
       b.box(x*1.034,1.183,.498,.037,.026,.182,steel);
       rim(b,x*1.05,1.143,.682,0,.023,chrome,9);
       // Blister fenders have three concentric rolled edges. Each skirt
       // bridges the variable height of the belt without covering the tyre.
       for(let end of sides){
          const z0=end*axle;
          let skirt=[],lip=[],flange=[],arch=[],liner=[],behind=[],pin=[];
          const at=(r,v,u)=>p(u,hub+r*sin(v),z0+r*cos(v));
          for(let j=0;j<=22;j++){
              let v=PI*j/22;
              const z=z0+.621*cos(v),f=Math.max(0,Math.abs(z)-1.682);
              let w=1.075-.124*f;
              const crest=end<0?1.166-.276*f:1.199-.172*f;
              skirt.push(p(w,crest,z));
              lip.push(at(.621,v,1.128));flange.push(at(.591,v,1.219));
              pin.push(at(.576,v,1.237));arch.push(at(.546,v,1.226));
              liner.push(at(.537,v,1.193));behind.push(at(.537,v,.756));
              if(j%4===1){
                 let [,y,u]=at(.563,v,0);
                 rim(b,1.246*s,y,u,0,.012,chrome,7)
              }
          }
          band(a,skirt,lip,color);
          band(b,lip,flange,carbon);band(b,flange,pin,end<0?amber:blaze);band(b,pin,arch,pewter);
          band(b,arch,liner,ink);band(b,liner,behind,carbon);
          for(let t of sides){
             let z=z0+t*.583;
             b.box(s*1.159,.398,z,.14,.124,.084,basalt);
             b.box(s*1.239,.401,z,.013,.036,.064,blaze)
          }
          for(let f of [-1,1])point(b,p(.84,.635,z0+.51*f),p(1.102,.474,z0+.538*f),.042,steel,6);
          b.box(s*1.025,.292,z0+.563,.34,.284,.023,ink);
          b.box(s*1.025,.169,z0+.578,.304,.046,.021,blaze);
          for(let j=-1;j<=1;j++)b.box(s*1.027+.091*j,.225,z0+.585,.053,.01,.008,day)
       }
   }
}
function prow(k,color){
   const b=k.parts,g=k.lamps,a=k.shell;
   // An aluminium skid plate rolls up under the winch.
   loft(b,[[-2.391,.599,.758,.773],[-2.337,.406,.846,.952],[-2.237,.279,.833,1.093],[-1.974,.335,.789,1.097]],basalt,16,.34);
   loft(b,[[-2.444,.398,.511,.666],[-2.372,.284,.492,.716],[-2.103,.227,.44,.718]],steel,16,.302);
   for(let j=-3;j<=3;j++)point(b,[j*.154,.445,-2.452],[j*.154,.258,-2.262],.022,basalt,5);
   loft(b,[[-2.326,.624,.976,.809],[-2.263,.622,.987,.978],[-2.043,.653,1.048,1.023]],ink,20,.24);
   loft(b,[[-2.353,.547,.947,.462],[-2.338,.482,.977,.491],[-2.242,.469,1.023,.514]],pewter,14,.324);
   b.box(0,.758,-2.357,.859,.304,.03,ink);
   for(let j=-8;j<=8;j++){
       let x=.049*j;
       point(b,[x-.022,.603,-2.368],[x+.049,.911,-2.368],.009,pewter,4)
   }
   for(let j=-2;j<=2;j++)b.box(0,.774+j*.062,-2.377,.829,.008,.007,basalt);
   for(let s of sides){
       const p=(x,y,z)=>[s*x,y,z];
       const q=(x,y,z)=>p(x,y,z+.261*(x-.55));
       // The two projector lamps sit under a single eyebrow.
       for(let [w,r] of [[.619,.114],[.833,.094]]){
          const z=-2.366+(w-.55)*.237;
          spot(b,g,w*s,.858,z,r,ice,false);
          light(g,w*s,.855,z,r,[[1.063,-.009],[.96,-.009,day]],15)
       }
       pipe(g,[q(.49,.977,-2.354),q(.879,.999,-2.354),q(.984,.908,-2.354)],.019,day);
       point(g,p(.973,.843,-2.247),p(1.062,.914,-2.064),.026,amber,6);
       pipe(b,[p(.77,.35,-2.288),p(.779,.53,-2.38),p(.581,.674,-2.395),p(.403,.828,-2.438),p(.083,.828,-2.438)],.036,steel,7);
       pipe(b,[p(.444,.38,-2.457),p(.444,.266,-2.474),p(.55,.267,-2.478),p(.55,.411,-2.435)],.028,blaze,7);
       b.box(.944*s,.524,-2.314,.124,.097,.093,ink);
       g.box(.944*s,.536,-2.365,.096,.035,.028,amber);
       let x=.717*s;
       // NACA cut lines and two ranks of hood louvres.
       for(let j=0;j<6;j++){
          let z=-1.983+.075*j,y=1.188+.014*j;
          b.box(x,y,z,.243,.031,.059,ink);
          b.box(x,y+.016,z+.013,.249,.017,.037,pewter)
       }
       pipe(b,[p(.433,1.039,-2.21),p(.471,1.127,-2.016),p(.504,1.225,-1.687),p(.546,1.26,-1.219)],.029,day);
       pipe(b,[p(.374,1.06,-2.21),p(.426,1.151,-2.017),p(.451,1.236,-1.687),p(.485,1.273,-1.239)],.017,blaze)
   }
   b.box(0,.718,-2.425,1.166,.084,.128,coal);
   for(let j=-1.5;j<2;j++)spot(b,g,j*.256,.729,-2.514,.116,j===-.5||j===.5?day:amber);
   loft(a,[[-1.946,1.123,1.271,.346],[-1.861,1.091,1.326,.402],[-1.476,1.171,1.352,.341],[-1.219,1.229,1.276,.242]],color,16,.408);
   b.box(0,1.217,-1.943,.598,.078,.031,coal);
   for(let i=-4;i<=4;i++)b.box(i*.059,1.221,-1.961,.013,.072,.017,pewter);
   b.box(0,1.264,-1.963,.643,.014,.023,blaze)
}

function shelter(k,color){
   const b=k.parts,d=k.glass,a=k.shell,l=k.lamps;
   const glass=0x1b2b50;
   for(let s of sides){
      const p=(x,y,z)=>[x*s,y,z];
      const left=[p(0,1.261,-1.309),p(.676,1.25,-1.27),p(.941,1.225,-1.146),
         p(.988,1.256,-.903),p(.99,1.263,.257),p(.986,1.262,.778),p(.974,1.258,1.103)];
      const right=[p(0,1.873,-.546),p(.591,1.872,-.52),p(.818,1.837,-.433),
         p(.867,1.809,-.319),p(.868,1.803,.234),p(.87,1.812,.713),p(.846,1.796,.806)];
      band(d,left,right,glass);
      pipe(b,left,.044,ink,6);pipe(b,right,.047,carbon,6);
      for(let j of [2,4,5,6]){
         point(b,left[j],right[j],j===4?.029:.049,coal,6);
         if(j!==4)point(a,...[left[j],right[j]].map(([x,y,z])=>[x+.022*s,y,z-.021]),j===5?.044:.056,color,5)
      }
      pipe(b,[p(.994,1.249,-.932),p(1.0,1.257,.716),p(.977,1.229,1.142)],.017,amber);
      pipe(b,[p(.132,1.289,-1.299),p(.245,1.289,-1.29),p(.678,1.317,-1.209)],.018,steel);
      point(b,p(.103,1.327,-1.258),p(.737,1.345,-1.187),.01,ink,5);
      point(b,p(.953,1.334,-.952),p(1.217,1.464,-.825),.032,carbon,6);
      loft(b,[[-.978,1.446,1.547,.089,0,1.191*s],[-.887,1.419,1.582,.138,0,1.198*s],[-.792,1.42,1.568,.132,0,1.191*s]],blaze,12,.478);
      b.box(s*1.191,1.498,-.781,.244,.127,.032,ink);
      d.box(s*1.191,1.492,-.757,.214,.101,.022,0x67798b);
      l.box(s*1.193,1.521,-.979,.127,.02,.014,amber);
      // The tubes, ballast pack and double rear stays are visible on both sides.
      bevel(a,[p(.954,1.264,.77),p(.853,1.795,.702),p(.838,1.814,.982),
         p(.925,1.35,1.492),p(.954,1.263,1.466)],p(-.193,0,0),color,carbon);
      pipe(b,[p(.925,1.29,1.617),p(.818,1.851,.927),p(.786,1.939,.842),
              p(.786,1.944,.048),p(.768,1.887,-.328)],.042,basalt,7);
      for(let j=0;j<4;j++)point(b,p(.954,1.331+j*.057,1.278-j*.061),p(.934,1.345+j*.057,1.07-j*.018),.017,ink,5);
      pipe(b,[p(.988,1.118,2.086),p(.971,1.372,1.707),p(.855,1.562,1.366),
          p(.742,1.716,.917)],.031,blaze,7);
      point(b,p(.88,1.293,1.267),p(.649,1.68,1.874),.039,pewter,7);
      b.box(.691*s,1.857,.146,.092,.138,1.059,coal)
   }
   loft(a,[[-.626,1.85,1.918,.726],[-.439,1.795,1.959,.881],[.731,1.797,1.974,.887],
          [.893,1.781,1.942,.876],[1.047,1.781,1.882,.773]],color,20,.217);
   loft(b,[[-.253,1.918,2.034,.251],[-.084,1.946,2.07,.289],[.339,1.947,1.977,.344]],carbon,16,.313);
   b.box(0,1.99,-.251,.397,.066,.044,ink);
   b.box(0,2.026,-.269,.471,.019,.049,blaze);
   d.box(0,1.564,.926,1.648,.542,.11,glass);
   for(let s of sides)point(b,[s*.681,1.865,1.033],[-s*.64,1.243,1.104],.023,pewter,7);
   b.box(0,1.952,-.387,1.348,.114,.128,carbon);
   for(let j=-4;j<=4;j++){
       const x=j*.139;
       b.box(x,1.959,-.467,.132,.115,.046,pewter);
       l.box(x,1.959,-.497,.101,.092,.022,j%2?amber:day);
       b.box(x,1.96,-.509,.106,.013,.008,basalt)
   }
   point(b,[-1.044,1.792,1.881],[1.044,1.792,1.881],.059,carbon,6);
   for(let s of sides){
      pipe(b,[[s*.781,1.241,1.824],[s*.771,1.764,1.882],[s*.674,1.473,1.493]],.046,basalt,6)
   }
   // Long lateral deflector, well above the fifth wheel.
   loft(b,[[1.691,1.784,1.837,.948],[1.802,1.779,1.869,1.113],[2.133,1.843,1.894,1.121]],carbon,12,.191);
   for(let s of sides)b.box(1.107*s,1.86,1.917,.055,.178,.533,blaze);
   b.box(0,1.885,2.149,2.176,.039,.054,steel);
   l.box(0,1.856,2.142,1.94,.018,.036,red)
}
function stern(k){
   const b=k.parts,g=k.lamps,r=k.stops;
   loft(b,[[1.916,.459,1.091,1.017],[2.142,.499,1.097,1.038],[2.286,.563,1.082,.94]],basalt,16,.219);
   loft(b,[[1.975,.417,.617,1.08],[2.163,.274,.604,1.084],[2.364,.294,.59,.913],[2.418,.386,.48,.737]],carbon,16,.317);
   b.box(0,.43,2.434,.624,.197,.042,ink);
   b.box(0,.437,2.459,.578,.169,.025,steel);
   b.box(0,.707,2.223,1.273,.297,.254,shade);
   for(let j=-3;j<=3;j++)b.box(.107*j,.661,2.349,.029,.219,.056,j%2?pewter:basalt);
   b.box(0,.832,2.346,.893,.039,.097,blaze);
   for(let s of sides){
       const p=(x,y,z)=>[x*s,y,z];
       b.box(.794*s,.926,2.249,.516,.299,.188,coal);
       for(let j=-1;j<=1;j++){
          let x=s*(.771+.151*j);
          light(b,x,.937,2.339,.083,[[1.0,-.038],[.987,.039,pewter],[.93,.048,ink],[0,.038,oxide]],12);
          light(j===1?g:r,x,.937,2.339,.082,[[.836,.059],[.626,.067,j===1?amber:red],[.611,.046,ink],[.31,.058,ox],[0,.062,red]],12)
       }
       g.box(.715*s,.763,2.372,.312,.026,.026,day);
       pipe(b,[p(.359,.52,2.357),p(.749,.589,2.404),p(1.031,.717,2.327),
          p(1.097,.72,2.067)],.043,steel);
       // High-cut valance, reinforced tow eye, paired downpipes.
       pipe(b,[p(.304,.428,2.407),p(.322,.217,2.494),p(.469,.218,2.486),p(.493,.428,2.388)],.029,blaze,6);
       b.box(.719*s,.44,2.359,.306,.264,.051,pewter);
       light(b,.718*s,.436,2.37,.123,[[1,-.206],[1,.067,pewter],[.888,.112,chrome],[.789,.104,steel],
          [.786,.073,ink],[.723,.066,carbon],[.686,.039,ox],[0,.032,ink]],16);
       // Strapped reserve tanks and shovels.
       b.box(.733*s,1.399,1.977,.356,.472,.354,s<0?blaze:brass);
       b.box(.735*s,1.614,2.011,.291,.137,.272,pewter);
       b.box(.742*s,1.659,2.029,.198,.079,.218,ink);
       for(let u of [-1,1])b.box((.731+.115*u)*s,1.394,1.976,.035,.541,.394,ink);
       for(let u of [-1,1])point(b,p(.733+.127*u,1.224,2.161),p(.733-.127*u,1.548,2.161),.017,steel,5);
       pipe(b,[p(.299,1.033,2.248),p(.903,1.141,2.287),p(.972,1.383,2.181),p(.881,1.497,1.987)],.042,basalt,6);
       point(b,p(.481,.844,2.308),p(.504,1.681,2.233),.026,steel,5)
   }
   light(b,0,1.318,2.501,.284,[[1,-.069],[1,-.006,ink],[.96,.013,steel],[0,.013,ink]],28);
   r.box(0,1.851,2.174,.48,.029,.052,red);
   point(b,[-.793,1.415,1.821],[-.986,2.489,2.268],.012,ink,6,.008);
   g.box(-.984,2.494,2.267,.033,.049,.027,amber)
}

export function tidal16(color,wrap,ground){
   const k=grouped(),car=new T.Group(),rollFrame=new T.Group(),body=new T.Group();
   platform(k,color);prow(k,color);shelter(k,color);stern(k);
   const paint=enamel(color,8,wrap),stop=tailLight();
   const [livery,serial]=silk16();
   body.add(k.shell.mesh(paint),k.parts.mesh(motorMetal),k.lamps.mesh(motorLight,false),
      k.glass.mesh(privacy()),k.stops.mesh(stop,false),livery,serial);
   const spare=new T.Mesh(sandTire(),motorMetal);spare.position.set(0,1.318,2.273);
   spare.rotation.y=-PI*.5;spare.castShadow=true;body.add(spare);
   rollFrame.add(body);car.add(rollFrame,ground(track,axle,axle,2.361));
   const wheels=[],u=car.userData;
   for(let s of sides)for(let t of sides){
      let m=new T.Mesh(sandTire(),motorMetal),coil=springPack(motorMetal);
      m.scale.x=s;m.position.set(s*track,hub,t*axle);m.rotation.order='YXZ';m.castShadow=true;
      coil.position.set(s*.856,hub,t*axle);coil.rotation.z=s*.172;
      rollFrame.add(m,coil);wheels.push({m,coil,s,t})
   }
   let angle=0;
   u.dress=i=>{paint.userData.dress(i);livery.visible=!i};
   u.dress(wrap);
   // The cabin rolls around its centre of mass, not the road surface.
   u.shell16=body;
   u.tumble16=rollFrame;
   u.travel=(bank=0,ride=0,droop=0,pitch=0,lean=0)=>{
       const h=.909;
       rollFrame.rotation.z=bank;
       rollFrame.position.set(sin(bank)*h,h-h*cos(bank),0);
       body.position.y=ride;
       for(let {m,coil,s,t} of wheels){
           m.position.y=hub+s*-track*lean+t*axle*pitch-droop;
           coil.position.y=m.position.y-.019;
           coil.scale.y=Math.max(.179,.903+ride-m.position.y);
           coil.position.z=m.position.z+.118*t
       }
   };
   u.update=(distance,steer,brake,time,active,speed,pitch,tilt)=>{
      angle=(angle-distance/hub)%tau;
      for(let {m,t} of wheels){
          m.rotation.x=angle;m.rotation.y=t<0?-steer*.393:0
      }
      stop.color.setScalar(brake?3.28:.838);
      u.travel(0,0,0,pitch,tilt)
   };
   u.update(0,0,false);return car
}
