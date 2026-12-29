import * as T from 'three';
import {enamel,privacy} from './lacquer';
import {grouped,motorMetal,motorLight,tailLight,loft,band,bevel,pipe,point,rim,cut,
   tau,sides,ink,coal,basalt,pewter,steel,chrome,day,tangerine,amber,red,ice} from './fairing';
import {prints} from './v08print';
import {mobileStudio} from './v08booth';
const {sin,cos,PI}=Math;
const cream=0xffebbb,sea=0x007c7b,fjord=0x114655,grape=0x252038,carrot=0xed5833;

// Roll a circular array around the depth axis, from the rim to the lens.
function port(b,x,y,z,stops,n=24){
    const ring=(a,r,h)=>[x+cos(a)*r,y+sin(a)*r,z+h];
    for(let i=1;i<stops.length;i++){
       const [r,h]=stops[i-1],[d,k,c]=stops[i];
       for(let j=0;j<n;j++){
          let a=tau*j/n,v=tau*(j+1)/n;
          b.face(ring(a,r,h),ring(v,r,h),ring(v,d,k),r?ring(a,d,k):null,c)
       }
    }
}

function chassis(k,color){
   const b=k.parts,g=k.lamps,body=k.shell;
   loft(b,[[-2.433,.343,.694,.748],[-2.18,.21,.756,.819],[2.283,.21,.756,.835],[2.458,.31,.69,.795]],coal,12,.31);
   for(let s of sides){
       let x=s*1.054;
       // Open wheel wells with a return under the paint lip.
       for(let t of sides){
          const z=t*1.44,paint=t>0?fjord:sea;
          const at=(a,r,h)=>[s*h,.378+r*sin(a),z+r*cos(a)];
          const y=t>0?.888:.921,edge=t>0?1.039:1.003;
          let top=[],rimline=[],wide=[],inner=[],inset=[],far=[];
          for(let j=0;j<=20;j++){
              let a=PI*j/20;
              let lip=at(a,.481,edge);
              rimline.push(lip);top.push([lip[0],y,lip[2]]);
              wide.push(at(a,.466,1.119));inner.push(at(a,.439,1.126));
              inset.push(at(a,.424,1.098));far.push(at(a,.424,.774))
          }
          band(body,top,rimline,t>0?paint:color);
          band(b,rimline,wide,paint);band(b,wide,inner,t>0?pewter:steel);
          band(b,inner,inset,basalt);band(b,inset,far,ink);
          for(let d of sides){
              let v=z+d*.463;
              b.box(s*1.06,.325,v,.106,.108,.062,pewter);
              b.box(s*.966,.301,v,.249,.163,.063,coal)
          }
          b.box(s*.949,.241,z+.467,.287,.251,.023,ink);
          b.box(s*.949,.176,z+.482,.24,.033,.019,fjord);
          for(let j=0;j<4;j++)rim(b,s*1.061,.572,z-.131+.083*j,0,.012,steel,7)
       }
       b.box(s*.934,.574,.009,.166,.612,1.91,fjord);
       b.box(s*.938,.566,2.142,.192,.478,.456,fjord);
       b.box(s*.961,.41,2.216,.207,.234,.42,coal);
       b.box(s*.918,.636,-2.094,.169,.524,.349,sea);
       b.box(s*.932,.526,-2.193,.134,.298,.473,sea);
       for(let z of [-.46,.429,2.1]){
          point(b,[x,.53,z],[x,.264,z],.032,pewter);
          b.box(x,.52,z,.052,.2,.107,steel)
       }
       for(let j=0;j<2;j++){
           b.box(x,.244+j*.157,.042,.079,.071,1.81,j?steel:chrome);
           for(let z of [-.665,.724])b.box(s*1.096,.245+j*.156,z,.009,.053,.293,amber)
       }
       for(let z of [.619,2.214,-.479]){
           b.box(s*1.059,.601,z,.028,.17,.221,ink);
           b.box(s*1.074,.601,z,.02,.076,.119,carrot);
           g.box(s*1.091,.61,z,.016,.053,.094,amber)
       }
   }
}
function face(k,color){
    const b=k.parts,g=k.lamps,a=k.shell;
    
    // Short nose, fluted two-tone grille and open amber sidelights.
    loft(a,[[-2.478,.417,.974,.727],[-2.397,.388,1.041,.933],[-2.241,.379,1.065,1.001],
          [-1.941,.389,1.082,1.003]],color,24,.315);
    loft(a,[[-2.253,.891,1.074,.969],[-2.082,.891,1.09,1.004],[-.39,.887,1.09,1.005],[-.31,.893,1.063,.914]],color,16,.163);
    loft(b,[[-2.492,.471,.926,.758],[-2.465,.456,.949,.85],[-2.382,.433,.971,.936],[-2.231,.41,.996,.993]],sea,24,.345);
    loft(b,[[-2.517,.51,.83,.474],[-2.482,.481,.855,.498],[-2.441,.472,.876,.49]],fjord,16,.33);
    loft(b,[[-2.532,.571,.792,.443],[-2.507,.544,.824,.469]],ink,16,.28);
    for(let i=-8;i<=8;i++){
       const u=i*.0482;
       b.box(u,.674,-2.541,.021,.197-.016*Math.max(0,Math.abs(i)-6),.029,basalt)
    }
    for(let h of [.592,.671,.748])b.box(0,h,-2.559,.866,.016,.018,steel);
    for(let s of sides){
       const x=.676*s;
       port(b,x,.702,-2.466,[[.228,.029],[.236,-.007,fjord],[.224,-.041,ink],[.199,-.045,steel],
          [.189,-.072,chrome],[.161,-.078,basalt],[.151,-.057,ink],[.132,-.068,chrome],[.112,-.073,coal],[0,-.091,pewter]]);
       port(g,x,.702,-2.467,[[.158,-.087],[.135,-.087,day],[.12,-.094,amber],[.105,-.092,cream],[.097,-.097,ice],[0,-.113,day]]);
       b.box(x,.707,-2.591,.266,.011,.009,pewter);
       loft(b,[[-2.42,.598,.811,.056,0,.913*s],[-2.365,.548,.851,.062,0,.934*s],[-2.189,.571,.846,.063,0,.95*s]],carrot,12,.422);
       g.box(s*.953,.72,-2.379,.067,.124,.068,amber);
       g.box(s*1.013,.706,-2.24,.018,.124,.114,tangerine);
       pipe(b,[[0,.909,-2.504],[.748*s,.909,-2.497],[.868*s,.909,-2.463],[.983*s,.938,-2.288]],.023,chrome,5);
       pipe(b,[[0,.848,-2.545],[.068*s,.879,-2.526],[.188*s,.959,-2.496]],.031,cream,5)
    }
    port(b,0,.867,-2.529,[[.073,.007],[.063,-.042,steel],[.047,-.046,day],[0,-.048,orangePost]],16);
    loft(b,[[-2.622,.251,.383,.807],[-2.565,.207,.442,.987],[-2.424,.215,.483,1.067],[-2.211,.283,.441,1.048]],basalt,20,.254);
    loft(b,[[-2.637,.317,.396,.851],[-2.617,.297,.414,.961],[-2.493,.291,.439,1.059],[-2.314,.315,.442,1.069]],steel,16,.326);
    for(let s of sides){
       b.box(.592*s,.339,-2.606,.123,.23,.139,ink);
       b.box(.599*s,.357,-2.682,.095,.094,.024,basalt);
       b.box(.775*s,.289,-2.618,.173,.092,.05,coal);
       g.box(.774*s,.282,-2.651,.122,.046,.019,cream);
       pipe(b,[[.291*s,.284,-2.576],[.311*s,.147,-2.576],[.433*s,.158,-2.552],[.457*s,.26,-2.519]],.026,orangePost,6)
    }
    b.box(0,.388,-2.623,.593,.178,.071,ink);
}
const orangePost=0xff7639;
function cab(k,color){
   const a=k.shell,b=k.parts,d=k.glass,g=k.lamps;
   // Raked bent glass. Each pillar follows the same cross-section as the
   // windscreen so highlights continue into both quarter windows.
   const across=[
      [0,-2.419,1.057,0,-1.963,2.079],
      [.505,-2.403,1.064,.465,-1.942,2.065],
      [.813,-2.353,1.082,.789,-1.896,2.043],
      [.923,-2.279,1.103,.869,-1.828,2.016],
      [.984,-2.129,1.11,.913,-1.701,1.99],
      [.997,-1.957,1.11,.922,-1.591,1.988],
      [1.002,-1.02,1.11,.928,-.969,1.988],
      [1.002,-.578,1.11,.928,-.563,1.988],
      [.994,-.464,1.111,.913,-.47,1.968]
   ];
   for(let s of sides){
      let panes=across.map(([x,z,y,X,Z,Y])=>[[x*s,y,z],[X*s,Y,Z]]);
      for(let i=0;i<panes.length-1;i++)band(i===panes.length-2?a:d,panes[i],panes[i+1],i===panes.length-2?color:i<3?0x1b3152:0x1c2946);
      const sill=panes.map(v=>v[0]),brow=panes.map(v=>v[1]);
      pipe(b,sill,.035,ink);pipe(b,brow,.046,coal);pipe(a,brow.map(p=>[p[0],p[1]+.044,p[2]]),.068,color);
      pipe(b,sill.map(([x,y,z])=>[x*1.012,y-.041,z-.008]),.021,chrome);
      let waist=sill.map(([x,,z])=>[x*1.003,.982,z-.019]);
      band(a,waist,sill,color);
      for(let i of [4,6,7,8]){
          point(b,...panes[i],i===4?.082:.034,coal);
          if(i===4||i===7)point(a,...panes[i].map(([x,y,z])=>[x+.044*s,y,z-.023]),.044,color,6)
      }
      // Two pivoting wipers, sun visor and roof markers.
      pipe(b,[[.673*s,1.069,-2.431],[.424*s,1.111,-2.431],[.246*s,1.206,-2.388]],.014,basalt);
      point(b,[.109*s,1.143,-2.421],[.615*s,1.248,-2.347],.021,ink,5);
      point(b,[.79*s,1.971,-1.948],[.809*s,2.038,-2.156],.026,steel,6);
      g.box(.722*s,2.101,-2.159,.14,.049,.047,amber);
      const p=(x,y,z)=>[s*x,y,z];
      // Twin-stay mirrors with contrasting caps.
      pipe(b,[p(.957,1.121,-2.072),p(1.096,1.164,-2.124),p(1.25,1.31,-2.107),p(1.26,1.718,-2.094),
              p(1.136,1.836,-1.903),p(.922,1.824,-1.796)],.019,steel);
      point(b,p(.981,1.212,-1.98),p(1.236,1.293,-2.118),.019,coal,5);
      loft(b,[[-2.191,1.404,1.622,.077,0,1.259*s],[-2.138,1.321,1.699,.114,0,1.259*s],[-2.03,1.321,1.699,.114,0,1.259*s]],basalt,16,.433);
      loft(k.glass,[[-2.033,1.346,1.674,.097,0,1.259*s],[-2.022,1.35,1.67,.096,0,1.259*s]],0x2b4356,12,.442);
      g.box(1.257*s,1.425,-2.192,.143,.022,.013,amber);
      b.box(1.013*s,.966,-.75,.047,.058,.221,ink);b.box(1.037*s,.982,-.75,.021,.029,.184,chrome);
      pipe(b,[p(1.022,.902,-2.176),p(1.022,.875,-1.981),p(1.022,.875,-.577),p(1.022,1.084,-.577)],.008,ink,4);
      bevel(a,[p(1.019,.411,-.939),p(1.019,.858,-.939),p(1.019,.858,-.477),p(1.019,.359,-.477),p(1.019,.359,-.83)],
         p(-.127,0,0),color,sea);
      b.box(s*1.036,.34,-.677,.164,.054,.46,pewter);
      b.box(s*1.086,.371,-.677,.113,.012,.378,steel)
   }
   loft(a,[[-2.013,2.054,2.119,.747],[-1.884,2.017,2.206,.934],[-1.498,1.974,2.249,.956],
      [-.584,1.967,2.258,.98],[-.363,1.921,2.18,.951]],color,24,.413);
   loft(b,[[-2.219,2.067,2.109,.762],[-2.144,2.071,2.131,.897],[-1.988,2.059,2.114,.947],[-1.873,2.046,2.111,.831]],carrot,16,.224);
   for(let j=-1;j<=1;j++)g.box(j*.44,2.09,-2.222,.124,.019,.017,cream);
   a.box(0,1.313,-.426,1.917,1.619,.138,color);
   b.box(0,1.291,-.312,1.794,1.392,.116,ink)
}

function cargo(k,color,art,plate){
   const a=k.shell,b=k.parts,g=k.lamps,r=k.stops;
   // The rail along the raised sill carries the light clusters below the hinges.
   b.box(0,.738,.991,2.108,.204,2.854,fjord);
   b.box(0,.593,2.369,2.116,.433,.214,fjord);
   b.box(0,.524,2.478,2.068,.178,.041,sea);
   b.box(0,.653,2.509,1.276,.19,.079,ink);
   b.box(0,.301,2.441,2.147,.164,.241,basalt);
   b.box(0,.235,2.527,1.809,.069,.124,ink);
   b.box(0,.375,2.534,2.163,.084,.127,steel);
   b.box(0,.31,2.617,.944,.086,.193,pewter);
   for(let j=-5;j<=5;j++)b.box(j*.077,.357,2.632,.038,.012,.161,chrome);
   for(let s of sides){
      let x=s*1.095;
      const skin=[[x,.647,2.427],[x,.654,-.333],[x,2.274,-.333],[x,2.292,2.426]];
      bevel(a,skin,[-.089*s,0,0],color,cut(color,.734));
      // Enclose the forward end and the inside face separately.
      b.box(.529*s,1.494,-.276,1.06,1.602,.106,basalt);
      b.box(s*1.012,1.506,.995,.056,1.724,2.651,grape);
      b.box(x,1.451,-.317,.076,1.688,.084,steel);
      b.box(x,1.41,2.412,.079,1.737,.133,steel);
      b.box(s*1.127,1.41,2.395,.023,1.712,.032,chrome);
      b.box(s*1.024,1.485,2.442,.157,1.76,.067,basalt);
      for(let [y,tone] of [[.916,sea],[2.233,carrot]]){
          b.box(x,y,1.055,.048,.074,2.722,tone);
          b.box(x,y-.057,1.055,.049,.029,2.717,orangePost);
          for(let j=0;j<=9;j++)rim(b,s*1.126,y,-.293+j*.295,0,.011,chrome,5)
      }
      b.box(x,.803,.991,.034,.069,2.706,fjord);
      for(let j=0;j<4;j++){
         let z=.027+j*.678;
         b.box(s*1.116,.797,z,.012,.031,.371,j%2?red:day)
      }
      for(let z of [-.206,2.259]){
         b.box(x,2.347,z,.077,.108,.204,basalt);
         g.box(s*1.14,2.342,z,.021,.059,.133,amber)
      }
      art.at(0,s*1.104,1.553,1.044,2.526,1.059,s);
      b.box(.807*s,.603,2.512,.45,.268,.111,ink);
      b.box(.807*s,.603,2.543,.416,.228,.071,pewter);
      for(let i=0;i<3;i++){
         let u=(.807+i*.13-.13)*s;
         b.box(u,.612,2.578,.117,.198,.017,i===2?orangePost:0xb5262e);
         for(let j=0;j<3;j++)(i===2?g:r).box(u,.553+j*.056,2.593,.109,.041,.021,i===2?amber:j===0&&i===0?cream:red)
      }
      b.box(s*1.013,.349,2.571,.129,.207,.139,coal);
      b.box(.492*s,.63,2.568,.068,.145,.091,basalt);
      g.box(.492*s,.631,2.623,.039,.078,.012,cream);
      port(b,s*.711,.265,2.487,[[.094,-.145],[.092,.114,pewter],[.082,.129,chrome],[.064,.129,steel],[.064,.053,ink],[0,.014,coal]],16);
      // Corner castings, locking pins and reflectors.
      for(let y of [1.023,1.934]){
          b.box(s*1.027,y,2.505,.138,.141,.074,steel);
          point(b,[s*.958,y-.091,2.559],[s*.958,y+.091,2.559],.039,chrome,8);
          b.box(s*1.029,y,2.547,.071,.026,.022,pewter)
      }
      g.box(s*.946,2.386,2.511,.241,.047,.062,red)
   }
   plate.at(3,0,.62,2.576,.577,.151);
   loft(a,[[-.386,2.263,2.399,.939],[-.261,2.242,2.464,1.097],[2.339,2.242,2.462,1.097],[2.478,2.233,2.426,1.082]],color,24,.253);
   b.box(0,2.345,.979,2.232,.102,2.913,carrot);
   b.box(0,2.307,2.444,2.152,.162,.107,carrot);
   b.box(0,2.331,2.484,.729,.128,.067,basalt);
   r.box(0,2.331,2.528,.644,.062,.028,red);
   for(let j=-4;j<=4;j++)b.box(j*.202,2.449,1.026,.027,.049,2.313,cut(color,.819));
   for(let j=-2;j<=2;j++)g.box(j*.406,2.358,-.39,.157,.051,.026,amber);
   // A roof aerial and a fold-out counter give the parcel service a second job.
   b.box(.751,2.489,2.128,.138,.079,.137,basalt);
   point(b,[.751,2.51,2.124],[.713,2.872,2.299],.015,ink,7,.008);
   g.box(.714,2.86,2.292,.026,.04,.021,amber)
}
export function parcelVan(color,wrap,ground,alloy){
   const k=grouped(),shell=new T.Group(),art=prints(),plate=prints();
   chassis(k,color);face(k,color);cab(k,color);cargo(k,color,art,plate);
   const body=enamel(color,5,wrap),stop=tailLight(),logo=art.mesh();
   const parts=k.parts.mesh(motorMetal),glass=k.glass.mesh(privacy());
   const lead=prints();lead.at(3,0,.388,-2.668,.543,.148);
   const id=lead.mesh();id.geometry.rotateY(PI);id.position.z=-5.336;
   shell.add(k.shell.mesh(body),parts,glass,k.lamps.mesh(motorLight,false),k.stops.mesh(stop,false),logo,id,plate.mesh());
   const studio=mobileStudio(shell,color);
   shell.add(ground(.943,1.44,1.44,2.514));
   let wheels=[],spin=0;
   for(let s of sides)for(let a of sides){
       let m=new T.Mesh(alloy,motorMetal);
       m.position.set(.943*s,.345*1.1,1.44*a);m.rotation.order='YXZ';
       m.scale.set(1.04*s,1.1,1.1);m.castShadow=true;
       wheels.push(m);shell.add(m)
   }
   const rig=shell.userData;
   rig.dress=i=>{body.userData.dress(i);logo.visible=!i};
   rig.dress(wrap);rig.studio=studio;
   rig.update=(dist,steer,brake)=>{
      spin=(spin-dist/(.345*1.1))%tau;
      for(let m of wheels){
         m.rotation.x=spin;if(m.position.z<0)m.rotation.y=-steer*.395
      }
      stop.color.setScalar(brake?2.937:.846)
   };
   rig.update(0,0,false);
   return shell
}
