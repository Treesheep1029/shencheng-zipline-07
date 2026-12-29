import {Batch} from './scenery';
import {ellipse,halo,cyl} from './atelier';
export const rubber=0x101325,brown=0x4e2841,cream=0xffefd6,pale=0xfffcdf,
   silver=0xafbfcd,chrome=0xe4e2c6,slate=0x34415a,navy=0x102038,signal=0xffae2c,
   cedar=0xb76d3c,tail=0xff371f,mint=0x72ffcf,teal=0x006d71;
export const axle=1.406,radius=.347,hinge=.156,hingeX=.916;
const {min,max,sin,cos,PI,abs,pow,sqrt}=Math;
export const sat=v=>min(1,max(0,v));
export const ease=v=>{v=sat(v);return v*v*(3-2*v)};
export const mix=(p,q,v)=>p.map((a,i)=>a+(q[i]-a)*v);
export function curve(batch,points,r,c,n=6){
   for(let i=0;i<points.length-1;i++)batch.rod(...points[i],...points[i+1],r,r,c,n)
}
export function strip(batch,a,b,n,c){
   let f=a(0),g=b(0);
   for(let i=1;i<=n;i++){
      let p=a(i/n),q=b(i/n);
      batch.face(f,p,q,g,typeof c==='function'?c(i-1):c);f=p;g=q
   }
}
export function bands(){return {hull:new Batch(),ink:new Batch(),glass:new Batch(),lamps:new Batch(),red:new Batch(),decal:new Batch()}}
const rim=.394;
const width=z=>.947-.019*pow(sat(abs(z)/1.63),2)-.139*pow(sat((abs(z)-2.018)/.381),2.285);
const height=z=>.971-.171*pow(sat((-z-1.055)/1.339),1.466)-.061*pow(sat((z-1.116)/1.278),1.137);
function outer(s,z,j,extra=0){
   let w=width(z),h=height(z);
   let gap=abs(abs(z)-axle);
   let arch=gap>rim?.224:radius+sqrt(max(0,rim*rim-gap*gap));
   let y=max(.219,arch);
   if(j===0)return [s*(w-.044),y,z];
   if(j===1)return [s*(w-.019),y+.093*(h-y),z];
   if(j===2)return [s*(w+.003),.772,z];
   if(j===3)return [s*w,h-.052,z];
   if(j===4)return [s*(w-.032),h-.009,z];
   return [s*(w-.096),h+extra,z]
}
export function lower(frame,door,s,paint){
   const {ink,hull}=frame;
   const z0=-2.386,z1=2.386,end=1.116;
   const zs=[z0,z0+.022,z0+.06,z0+.13,-2.186,-1.999,-1.038,-.812,-.28,hinge-.007,hinge+.007,.771,end-.014,end+.012,1.491,1.844,2,2.188,2.292,2.351,z1];
   for(let d of [-1,1]){
      zs.push(d*(axle-rim-.005),d*(axle+rim+.005));
      for(let j=0;j<=24;j++)zs.push(d*(axle+cos(PI*j/24)*rim))
   }
   zs.sort((a,b)=>a-b);
   for(let k=0;k<zs.length-1;k++){
      let a=zs[k],b=zs[k+1],m=(a+b)*.5;
      const moving=m>hinge&&m<end,batch=moving?door.hull:hull;
      for(let j=0;j<5;j++){
         batch.face(outer(s,a,j),outer(s,b,j),outer(s,b,j+1),outer(s,a,j+1),j===0?rubber:j===4?cream:paint)
      }
      if(m< -1.044||m>1.405){
         strip(hull,u=>mix(outer(s,a,5),outer(s,b,5),u),u=>[0,height(a+(b-a)*u)+.023,a+(b-a)*u],2,paint)
      }
      let pos=(z,f)=>mix(outer(s,z,2),outer(s,z,3),f);
      const face=(z,f)=>{let q=pos(z,f);q[0]+=.006*s;return q};
      batch.face(face(a,.184),face(a,.423),face(b,.423),face(b,.184),cream);
      batch.face(face(a,.063),face(a,.129),face(b,.129),face(b,.063),signal);
      batch.rod(...outer(s,a,3),...outer(s,b,3),.012,.012,chrome,5)
   }
   for(let d of [-1,1]){
      let path=[];
      for(let j=0;j<=22;j++){
         let a=PI*j/22,z=d*axle+rim*cos(a),y=radius+rim*sin(a);
         let rimX=s*(width(z)-.028+.031*sin(a));
         let spot=[rimX,y,z];path.push(spot);
         if(j>0){
            let p=path[j-1];
            ink.face(spot,p,[s*.593,p[1]-.031,p[2]],[s*.593,y-.031,z],rubber)
         }
      }
      curve(hull,path,.022,chrome,6);
      curve(ink,path.map(([x,y,z])=>[x-s*.013,y-.013,z]),.028,navy,6)
   }
   hull.box(s*.965,.217,-.416,.071,.072,1.151,slate);
   door.hull.box(s*.955,.217,.581,.062,.072,.853,slate);
   hull.box(s*.942,.252,-.411,.041,.016,1.174,chrome);
   door.hull.box(s*.941,.252,.578,.043,.016,.855,chrome);
   if(s===1)ink.box(0,.218,0,1.682,.107,3.757,rubber);
   // Deep door recess and an orange threshold show as the rear doors open.
   ink.box(s*.893,.248,.595,.103,.062,.954,navy);
   ink.box(s*.903,.285,.579,.068,.016,.772,signal);
   for(let z of [hinge+.005,end-.004,-1.01]){
      const low=.272+(z>1?.362:0);
      curve(hull,[[s*.912,low,z],[s*.944,.734,z],[s*.947,.857,z],[s*.934,.947,z]],.0077,navy,4)
   }
   for(let [z,o] of [[-.097,frame],[.913,door]]){
      o.ink.box(s*.95,.744,z,.029,.063,.211,navy);o.hull.box(s*.979,.749,z,.053,.03,.189,chrome);
      o.hull.box(s*.973,.726,z+.086,.023,.038,.036,0x657793);
      for(let j=0;j<4;j++)for(let k=0;k<2;k++)if((j+k)%2===0){
         o.decal.box(s*.962,.614+k*.071,z-.086-j*.074,.018,.069,.072,cream)
      }
   }
   for(let j=0;j<2;j++){
      const k=j?door:frame;
      k.ink.box(s*.893,.615,j?.628:-.462,.06,.62,j?.854:1.119,navy);
      k.ink.box(s*.845,.62,j?.631:-.441,.086,.082,j?.654:.8,cedar);
      k.ink.box(s*.817,.781,j?.432:-.712,.05,.027,.166,silver)
   }
   // Small amber side repeater.
   frame.lamps.box(s*.948,.61,-1.907,.016,.051,.118,signal)
}
const rimAt=(s,z,top)=>top?[s*.688,1.57,z]:[s*.88,.966,z];
export function cabinShell(frame,door,s,paint){
   const {hull,ink,glass}=frame;
   const low=(z)=>rimAt(s,z,false),high=(z)=>rimAt(s,z,true);
   let zones=[[-1.122,.098,-.533,.123],[.197,1.025,.199,.866]];
   for(let [j,[a,b,c,d]] of zones.entries()){
      const k=j?door:frame;
      const A=low(a),B=high(c),C=high(d),D=low(b);
      k.glass.face(A,B,C,D,0x6798a9);
      const trace=[A,B,C,D,A];
      curve(k.hull,trace,.028,rubber);
      curve(k.hull,trace.map(([x,y,z])=>[x+s*.023,y+.016,z]),.0096,cream,5);
      if(j){
         curve(k.hull,[low(.836),high(.722)],.018,navy,5);
         k.hull.face(D,C,high(.912),low(1.116),cream);
         k.hull.rod(...low(.964),...high(.827),.019,.019,cream,8)
      }else{
         curve(k.hull,[low(-.921),high(-.476)],.017,navy);
         k.hull.face(A,B,high(-.459),low(-.969),navy)
      }
   }
   hull.face(low(.086),high(.094),high(.168),low(.171),slate);
   hull.face(low(1.087),high(.884),high(.978),low(1.421),cream);
   hull.face(low(-1.167),high(-.568),high(-.507),low(-1.116),cream);
   hull.face(low(1.11),low(1.47),[s*.841,.878,1.43],[s*.924,.860,1.089],paint);
   // Glazed windscreen and rear light. The roof is cambered across both axes.
   for(let [z,at] of [[-1.151,-.55],[1.422,.934]]){
      const point=(f,t)=>mix([s*.89*t,.959-.014*t*t,z+.048*t*t],[s*.682*t,1.605-.031*t*t,at],f);
      strip(glass,u=>point(0,u),u=>point(1,u),8,0x9bbdca);
      strip(glass,u=>point(.87,u),u=>point(.997,u),8,0x224265);
      curve(hull,[point(0,1),point(1,1)],.042,cream,7);
      hull.face(point(0,0),point(0,1),[s*.871,.927,z+.068],[0,.949,z],paint);
      for(let m of [0,1])curve(hull,Array.from({length:10},(_,i)=>point(m,i/9)),.012,chrome);
      if(z>0)for(let j=0;j<6;j++)curve(ink,[point(.133+.118*j,0),point(.133+.118*j,.921)],.002,0xc58a60,4)
   }
   const roof=(a,b)=>[s*b*(.701+.021*sin(a*PI)),1.626-.045*b*b+.036*sin(a*PI),-.56+1.516*a];
   for(let j=0;j<10;j++)strip(hull,u=>roof(j/10,u),u=>roof((j+1)/10,u),7,cream);
   for(let j of [0,1])strip(hull,u=>roof(j,u),u=>{let a=roof(j,u);a[1]-=.039;return a},7,cream);
   const edge=Array.from({length:12},(_,i)=>roof(i/11,1));
   curve(hull,edge,.023,cream);
   curve(ink,edge.map(([x,y,z])=>[x,y-.017,z]),.015,rubber);
   // Door mirror and wiper.
   hull.rod(s*.856,1.04,-.904,s*1.061,1.144,-.948,.025,.019,slate,6);
   ellipse(hull,s*1.067,1.16,-.928,.148,.071,.058,paint,10,6);
   ellipse(frame.lamps,s*1.067,1.161,-.887,.121,.054,.012,0x9bb8ca,10,5);
   curve(ink,[[s*.621,.982,-1.151],[s*.356,1.028,-1.109],[s*.054,1.021,-1.105]],.011,rubber);
   hull.box(s*.439,.965,-1.069,.701,.019,.137,slate);
   ink.box(s*.44,.926,-1.101,.869,.063,.109,navy)
}
export function trim(frame,paint){
   const {hull,lamps,ink,red}=frame;
   for(let sign of [-1,1]){
      const front=sign===-1,z=sign*2.386;
      hull.box(0,front?.561:.597,z,1.599,front?.482:.616,.042,paint);
      ink.box(0,.453,z+sign*.031,1.644,.114,.112,rubber);
      hull.box(0,.484,z+sign*.073,1.623,.021,.064,silver);
      for(let d of [-1,1]){
         curve(ink,[[d*.806,.442,z],[d*.915,.448,z-.223*sign],[d*.927,.441,z-.51*sign]],.063,rubber,7);
         curve(hull,[[d*.797,.479,z+.053*sign],[d*.908,.483,z-.212*sign],[d*.944,.478,z-.492*sign]],.013,chrome);
         if(front){
            // Twin rectangular lamps with chrome bezels.
            hull.box(d*.551,.671,z-.01,.465,.221,.135,chrome);
            ink.box(d*.551,.668,z-.079,.422,.196,.017,rubber);
            for(let i=0;i<2;i++){
               let x=d*(.46+i*.187);
               lamps.box(x,.675,z-.091,.151,.119,.019,i?pale:0xc7e6fc);
               hull.box(x,.586,z-.082,.159,.018,.023,silver);
               for(let j=0;j<4;j++)lamps.box(x-.053+.037*j,.675,z-.102,.006,.132,.004,0xd0cfc6)
            }
            lamps.box(d*.794,.601,z-.048,.039,.082,.068,0xff7b26);
            hull.box(d*.579,.332,z+.036,.329,.102,.091,navy);
            lamps.box(d*.568,.332,z-.016,.246,.064,.019,signal)
         }else{
            hull.box(d*.599,.714,z+.008,.441,.202,.078,chrome);
            ink.box(d*.596,.715,z+.053,.419,.182,.018,0x4e1937);
            for(let j=0;j<4;j++){
               let x=d*(.451+.097*j);
               red.box(x,.73,z+.057,.08,.116,.023,j===3?0xff791c:tail);
               lamps.box(x,.647,z+.061,.083,.023,.022,j===0?0xffead0:tail)
            }
            hull.box(d*.679,.267,z-.021,.138,.067,.132,slate);
            ink.box(d*.679,.267,z+.042,.12,.058,.019,rubber);
            hull.box(d*.595,.864,z+.013,.314,.017,.02,silver)
         }
      }
      hull.box(0,front?.361:.692,z+sign*.083,.512,.158,.018,rubber);
      lamps.box(0,front?.361:.692,z+sign*.099,.49,.137,.016,front?0x122f48:teal);
      for(let j of [-1,1])lamps.box(.173*j,front?.345:.652,z+.122*sign,.012,.012,.023,pale)
   }
   hull.box(0,.658,-2.415,.691,.279,.078,chrome);
   ink.box(0,.663,-2.456,.617,.226,.046,rubber);
   for(let j=-6;j<=6;j++)hull.box(.044*j,.663,-2.481,.012,.222,.021,silver);
   halo(hull,0,.672,-2.512,.066,.013,cream,16,'z');
   for(let j of [-1,1]){
      hull.rod(0,.664,-2.51,j*.179,.721,-2.495,.022,.004,signal,7);
      curve(hull,[[j*.366,.841,-2.369],[j*.466,.938,-1.77],[j*.51,.983,-1.293]],.0076,cream)
   }
   hull.box(0,.821,2.421,.326,.021,.036,silver);
   red.box(0,1.018,1.39,.342,.047,.032,tail);
   // Rear aerial, fluted base and three bands on the roof sign.
   cyl(hull,.582,1.552,.794,.081,.046,slate,7,.026);
   hull.rod(.582,1.632,.794,.582,2.211,1.119,.014,.006,rubber,6);
   ellipse(lamps,.582,2.211,1.119,.014,.021,.014,signal,6,4);
   ink.box(0,1.654,-.045,.807,.057,.367,rubber);
   hull.box(0,1.686,-.045,.796,.034,.318,chrome);
   for(let j of [-1,1]){
      hull.box(.369*j,1.773,-.045,.061,.166,.291,teal);
      lamps.box(.372*j,1.785,-.045,.062,.089,.228,signal);
   }
   hull.box(0,1.878,-.045,.748,.026,.262,cream);
   lamps.box(0,1.789,-.046,.668,.157,.301,0xffeb9c);
   hull.box(0,.272,0,1.583,.058,3.11,rubber)
}
export function chairs(k){
   const {ink:b,hull:d,lamps:l}=k;
   let leather=0x693144,light=0xd88958,cloth=0xb95b3f;
   // Inset backs, loose cream headrest covers and contrasting woven piping.
   for(let s of [-1,1])for(let rear of [false,true]){
      let x=s*.439,z=rear?.884:-.152;
      b.box(x,.34,z-.127,.728,.15,.571,navy);
      b.box(x,.456,z-.127,.664,.126,.52,leather);
      b.box(x,.506,z-.154,.51,.057,.454,cloth);
      for(let i of [-1,1]){
         ellipse(d,x+i*.282,.509,z-.149,.058,.06,.246,light,7,4);
         b.rod(x+i*.278,.51,z+.061,x+i*.258,1.035,z+.154,.066,.059,leather,8);
         b.rod(x+i*.119,.963,z+.129,x+i*.119,1.132,z+.16,.014,.015,chrome,6);
         curve(d,[[x+i*.216,.495,z+.018],[x+i*.222,1.023,z+.106]],.012,signal)
      }
      b.box(x,.777,z+.111,.56,.574,.098,leather);
      b.box(x,.805,z+.047,.427,.415,.09,cloth);
      ellipse(b,x,1.159,z+.131,.219,.149,.099,cream,11,7);
      ellipse(d,x,1.183,z+.131,.217,.151,.091,0xf1e0ad,11,6)
   }
   b.box(0,.48,.763,.242,.095,.563,cloth);b.box(0,.714,.992,.372,.587,.13,leather);
   b.box(0,.512,-.391,.18,.197,.772,rubber);
   d.box(0,.604,-.413,.159,.056,.731,cedar);
   cyl(d,0,.616,-.441,.177,.018,chrome);
   ellipse(b,0,.783,-.441,.034,.052,.042,rubber);
   // Teak dashboard with a small taxi meter.
   b.box(0,.801,-.947,1.727,.219,.321,slate);
   b.box(0,.938,-1.004,1.756,.061,.288,rubber);
   b.box(0,.846,-.787,1.618,.136,.033,cedar);
   for(let i=0;i<6;i++)b.box(0,.817+i*.012,-.765,1.589,.003,.008,0x6f3a2f);
   b.box(0,.856,-.73,.374,.181,.103,navy);
   l.box(.011,.881,-.672,.203,.054,.013,mint);
   b.box(.069,.981,-.916,.34,.173,.181,rubber);
   l.box(.069,1.004,-.819,.244,.081,.014,0x175154);
   for(let i=0;i<5;i++)l.box(-.017+i*.039,1.017,-.809,.027,.039,.011,signal);
   b.box(0,1.511,-.562,.286,.083,.074,navy);
   d.box(0,1.52,-.521,.262,.065,.013,0x7f9e99);
   b.box(0,1.561,-.54,.042,.111,.08,rubber);
   b.rod(.102,1.519,-.576,.135,1.299,-.523,.004,.004,tail,4);
   ellipse(l,.135,1.278,-.523,.041,.034,.041,signal,8,5);
   for(let s of [-1,1])b.rod(.135,1.264,-.523,.135+s*.022,1.19,-.523,.013,.006,tail,6);
   b.rod(-.409,.797,-.878,-.409,.914,-.621,.041,.044,slate,9)
}
