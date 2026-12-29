import * as T from 'three';
import {Batch} from './scenery';
import {TAU,mat,halo,cyl} from './atelier';
import {tone} from './salon';
import {person} from './people';
import {style} from './look';
import {Signboard} from './livery';
const {PI,sin,cos,min}=Math;
const coal=0x141935,rubber=0x191b2d,pearl=0xffefd1,wicker=0xa65430,brass=0xfabd59,alum=0xb4bdd1,snow=0xecfbff;
let tread;
const paintwork=style(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'transit');
const windows=style(new T.MeshLambertMaterial({color:0x508ca4,vertexColors:false,transparent:true,side:T.DoubleSide,depthWrite:false,opacity:.392}),'glassCar');
const cabin=style(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'cab');
function tyre(){
 if(!tread){
   const b=new Batch();
   const axle=(a,c,r,h,n=16)=>b.rod(a,0,0,c,0,0,r,r,h,n);
   axle(-.177,.04,.45,rubber,18);
   for(let sign of [1]){
      halo(b,.042,0,0,.348,.105,sign===1?rubber:coal,18,'x');
      halo(b,.046,0,0,.327,.016,0x384059,18,'x');
      halo(b,.048,0,0,.258,.029,alum,18,'x');
      halo(b,.05,0,0,.126,.119,0x40496b,16,'x');
      for(let k=0;k<5;k++){
         let j=PI*k*.4+.117*(sign<0),x=.063;
         b.rod(x,0,0,x,cos(j)*.24,sin(j)*.24,.033,.019,alum,5)
      }
      halo(b,.077,0,0,.052,.052,brass,10,'x')
   }
   tread=b.mesh(paintwork)
 }
 return tread.clone()
}
function passengers(root,line){
   const top=!line.body;
   let riders=[];
   function actor(x,y,z,id,kind='guest'){
      let me=person(id);
      me.position.set(x,y,z);
      root.add(me);riders.push({me,kind,id});return me
   }
   const seat=top?2.697:.583;
   actor(-.57,.58,-3.743,3+(line.index*3)%14,'driver');
   actor(top?-.738:.754,seat,-.271,(line.index*3+7)%18+1);
   actor(.757,seat,2.411,(line.index*5+1)%18+1);
   actor(-.717,seat,3.369,(line.index*2+12)%18+1);
   actor(-.73,.583,1.531,(line.index*5+9)%18+1,'seat');
   if(top)actor(.719,.583,-2.07,1+(line.index+4)%18);
   let hero=null,theme=-1;
   return function people(v,t,active,inSeat,first,look,hidden,lead,code){
     let move=active&&v.manual;
     if(active&&!hero)hero=actor(.76,seat,-2.08,0,'player');
     if(hero){
        if(active){hero.userData.become(lead,code);hero.userData.stow()}
        if(theme!==look&&look!=null){theme=look;hero.userData.paint(look)}
        hero.position.set(move?-.57:.755,move?.58:seat,move?-3.743:-2.08)
     }
     for(let r of riders){
        let o=r.me,driving=r.kind==='driver'||r.kind==='player'&&move;
        o.visible=r.kind==='player'?active&&!hidden&&first!==1&&!(move&&first===2):r.kind==='driver'?!move&&first!==2:r.kind==='seat'?v.load>3:!!v.load;
        if(!o.visible)continue;
        if(o.userData.level)o.userData.level(!!(active||inSeat));
        seatPose(o,t+r.id*4.142,driving,v.lean||0)
     }
   }
}
export function seatPose(o,t,driver,turn){
   let {bones,arms,legs,hip,head,spine}=o.userData.joints;
   let pace=sin(2.168*t),swivel=driver?turn*.154:sin(t*.59+.33)*.453;
   if(o.userData.shade)o.userData.shade.visible=false;
   bones[hip].position.set(0,.571,.024);
   bones[spine].rotation.set(driver?-.047:.089+.015*cos(t*3),.064*swivel,-.017*turn);
   bones[head].rotation.set(driver?.022:.044+.032*pace,-swivel,.068*swivel);
   for(let k=0;k<2;k++){
      const [leg,shin,foot]=legs[k],[arm,elbow]=arms[k],s=k?1:-1;
      bones[leg].rotation.set(1.461+.053*k,0,s*.093);bones[shin].rotation.x=-1.295-.186*k;
      bones[foot].rotation.set(-.139,0,-.083*s);
      bones[arm].rotation.set(driver?.739+turn*s*.12:.272,0,(driver?.113:.12)*s);
      bones[elbow].rotation.set(driver?1.217:1.023+.048*pace,driver?0:s*.44,0)
   }
   o.userData.scarf?.(t)
}
function arch(b,z,x,c){
   for(let j=0;j<9;j++){
      let pt=(n,r)=>[x,.45+r*sin(n*PI/9),z+r*cos(n*PI/9)];
      b.face(pt(j,.469),pt(j+1,.469),pt(j+1,.552),pt(j,.552),c)
   }
}
function glassSide(b,x,y1,y2,start,end){
   b.face([x,y1,start],[x,y1,end],[x,y2,end],[x,y2,start],snow)
}
function glassEnd(b,z,y1,y2,start,end){
   b.face([start,y1,z],[end,y1,z],[end,y2,z],[start,y2,z],snow)
}
// Horizontal bands close the rounded front and rear of the carriage.
// Outside panels stay clear of both door openings, including the threshold.
function endCap(b,sg,y0,y1,w,f,c,sides=false){
   const end=(x,y,z)=>[x,y,z*sg];
   let h=y1-y0,turn=.257;
   if(!sides)b.box(0,(y0+y1)*.5,sg*(f-.029),2*(w-turn),h,.058,c);
   for(let s of [-1,1])for(let k=0;k<4;k++){
      const pt=(i,y)=>end(s*(w-turn+turn*sin(i*PI/8)),y,f-turn+turn*cos(i*PI/8));
      b.face(pt(k,y0),pt(k+1,y0),pt(k+1,y1),pt(k,y1),c)
   }
}
function deck(b,g,w,s,i,line,upper){
 const wood=line.body===2,x=.749*s,z=-2.08+i*.91,h=upper?2.69:.574;
 const c=wood?0x8b4031:tone(line.paint,coal,upper?.151:.38);
 if(s>0&&!upper&&i>=2&&i<=4)return;
 if(s<0&&i>=6&&line.body===0)return;
 for(let u of [-.176,.176])b.box(x+u,h+.203,z,.062,.381,.32,coal);
 b.box(x,h+.436,z,.59,.119,.482,c);
 b.box(x,h+.796,z+.187,.598,.736,.122,c);
 b.box(x,h+.908,z+.123,.472,.409,.033,wood?wicker:line.paint);
 b.box(x,h+1.121,z+.182,.518,.109,.131,wood?brass:pearl);
 for(let d of [-.29,.29]){
   b.box(x+d,h+.619,z,.055,.056,.439,coal);
   b.box(x+d,h+.534,z-.136,.043,.191,.045,alum)
 }
 if(wood)for(let j=0;j<4;j++)b.box(x,h+.648+j*.106,z+.253,.535,.019,.023,brass);
 if(!upper&&i%2){
    let ax=s*.368; b.box(ax,1.626,z+.22,.04,1.993,.04,brass);
    let y=2.36;
    b.box(ax,y-.087,z,.039,.198,.041,coal);
    halo(b,ax,y-.248,z,.068,.018,pearl,9,'x')
 }
}
function wheel(root,line){
 const b=new Batch();
 for(let j=0;j<20;j++){
    let pt=i=>[sin(i*TAU/20)*.265,cos(i*TAU/20)*.265,0];
    b.rod(...pt(j),...pt(j+1),.024,.024,line.body===2?wicker:coal,6);
    if(j%5===0)b.rod(...pt(j),0,0,0,.012,.034,alum,6)
 }
 b.box(0,0,0,.193,.126,.056,coal);b.box(0,0,.032,.07,.057,.016,brass);
 let q=new T.Group();q.position.set(-.57,1.384,-4.265);q.rotation.x=-.757;
 let m=b.mesh(paintwork);q.add(m);root.add(q);return m
}
export function buildCoach(line){
  const {paint:c,body,trim,index:i}=line,open=body===0,retro=body===2;
  const root=new T.Group(),b=new Batch(),g=new Batch(),w=new Batch(),d=new Batch(),ad=new Signboard();
  const bronze=tone(c,coal,.438),edge=retro?brass:pearl,casework=retro?wicker:coal;
  const wheels=[],doors=[],brakes=new Batch(),pulse=new Batch();
  const tube=(x,y,z,v,h,t,r,c)=>b.rod(x,y,z,v,h,t,r,r,c,6);
  const deckY=open?2.641:2.987;
  b.box(0,.365,0,2.045,.324,9.41,rubber);
  d.box(0,.513,0,2.297,.119,9.534,retro?wicker:0x495268);
  d.box(0,.58,.64,.58,.019,8.037,retro?0xc8844b:0x767c91);
  for(let u of [-1,1]){
      b.box(0,.418,u*4.831,1.85,.386,.149,bronze);
      endCap(b,u,.277,.488,1.197,4.976,bronze);
      endCap(b,u,.48,.945,1.164,4.917,c);
      endCap(b,u,.94,1.064,1.165,4.929,edge);
      endCap(b,u,1.042,open?2.396:2.571,1.156,4.919,casework,true);
      // Split the trim above and below the windscreen. Glazing occupies
      // the opening, including the shaded quarter windows.
      let top=open?2.301:2.529;
      for(let s of [-1,1]){
         let x=s*.934;
         b.box(x,(1.035+top)*.5,u*4.877,.105,top-1,.128,casework);
         b.box(s*1.108,1.79,u*4.711,.078,1.429,.099,edge);
      }
      glassEnd(w,u*4.921,1.037,top,-.915,.915);
      if(retro||u>0)b.box(0,(1.074+top)*.5,u*4.925,.046,top-1.056,.038,casework);
      endCap(b,u,top,deckY+.071,1.169,4.927,c);
      for(let s of [-1,1]){
          const signal=u<0?0xfff2c1:0xff1b18;
          b.box(.798*s,.654,4.924*u,.468,.231,.074,coal);
          if(retro){
             for(let a of [.693,.903]){
                halo(b,a*s,.659,u*4.97,.087,.017,alum,12,'z');
                halo(g,a*s,.659,u*4.973,.045,.044,a>.8?0xff9449:signal,12,'z')
             }
          }else{
             g.box(.785*s,.706,4.968*u,.374,.054,.037,signal);
             g.box(.878*s,.603,4.971*u,.153,.059,.041,0xffa924);
             g.box(.682*s,.605,4.972*u,.188,.062,.042,signal)
          }
          pulse.box(s*.993,.685,u*4.984,.064,.15,.056,0xffaf10);
          if(u>0)brakes.box(.886*s,1.079,4.931,.148,.098,.046,0xff2314)
      }
      b.box(0,.465,u*4.989,.473,.158,.043,0x84e4a6);
      for(let n=-2;n<=2;n++)b.box(n*.069,.475,u*5.014,.037,.087,.014,0x143457)
  }
  const plateY=open?2.47:2.731;
  ad.plate(42+i,0,plateY,-4.939,1.798,open?.363:.408,PI);
  ad.plate(42+i,0,plateY,4.939,1.73,open?.344:.414);
  for(let j=0;j<(retro?8:3);j++)b.box(0,.542+j*(retro?.047:.132),-4.939,1.10-.084*absdiff(j,retro?3:1),.024,.037,retro?brass:coal);
  function absdiff(a,b){return Math.abs(a-b)}
  b.box(0,.733,-4.975,.187,.179,.026,bronze);
  halo(g,0,.736,-4.997,.071,.015,brass,12,'z');
  for(let s of [-1,1]){
    tube(.134*s,1.11,-4.941,.738*s,1.44,-4.954,.018,coal);
    tube(.41*s,1.263,-4.973,.88*s,1.679,-4.973,.014,coal);
    // Door mirrors are short cantilever arms, below any traffic light.
    tube(s*.91,2.274,-4.872,s*1.352,2.279,-4.35,.026,casework);
    b.box(1.347*s,2.041,-4.33,.171,.516,.118,casework);
    b.box(1.347*s,2.04,-4.258,.136,.39,.021,0x7393ad);
    b.box(1.348*s,1.959,-4.238,.149,.031,.018,coal);
    const segments=s<0?[[-4.666,4.666]]:[[-4.666,-4.556],[-3.35,-.036],[1.224,4.666]];
    for(let [start,end] of segments){
       const m=(start+end)*.5,l=end-start;
       b.box(s*1.11,1.031,m,.10,.227,l,c);
       for(let [a,b0] of [[-4.7,-3.12],[-2.173,2.486],[3.426,4.7]]){
          let l0=Math.max(start,a),h0=Math.min(end,b0);
          if(h0>l0)b.box(s*1.11,.649,(l0+h0)/2,.1,.548,h0-l0,c)
       }
       b.box(s*1.149,1.104,m,.057,.078,l,edge);
       b.box(s*1.141,1.219,m,.055,.165,l,c);
       b.box(s*1.141,1.288,m,.062,.079,l,casework);
       b.box(s*1.151,2.441,m,.064,.124,l,casework);
       for(let y of [1.315,2.031,2.397])b.box(s*1.154,y,m,.044,y===2.031?.029:.049,l,retro?brass:coal);
       glassSide(w,s*1.145,1.288,2.421,start,end);
       const n=Math.round(l/(retro?.854:1.326));
       for(let k=0;k<=n&&n;k++){
          const z=start+l*k/n;
          b.box(s*1.144,1.845,z,.088,1.197,.07,casework);
          b.box(s*1.19,1.817,z,.023,1.013,.03,retro?brass:0x35445b);
          if(retro)b.box(s*1.194,2.246,z,.042,.217,.121,edge)
       }
       b.box(1.155*s,.48,m,.081,.065,l,trim)
    }
    for(let [start,end] of s>0?[[-4.658,-4.561],[-3.357,-3.23],[-2.067,-.033],[1.218,2.38],[3.548,4.67]]:[[-4.657,-3.232],[-2.07,2.381],[3.55,4.65]]){
       b.box(1.122*s,.342,(start+end)/2,.107,.316,end-start,bronze);
       b.box(1.149*s,.232,(start+end)/2,.09,.07,end-start,casework)
    }
    for(let z of [-2.643,2.959]){
       arch(b,z,s*1.197,casework);
       for(let j=0;j<8;j++){
          let v0=PI*j/8,v1=PI*(j+1)/8;
          const pt=(a,y)=>[1.172*s,y,z+.523*cos(a)];
          b.face(pt(v0,.45+.499*sin(v0)),pt(v1,.45+.499*sin(v1)),pt(v1,1.046),pt(v0,1.046),c)
       }
       let t=tyre(),p=new T.Group();p.position.set(s*1.149,.45,z);p.add(t);root.add(p);wheels.push([t,p,s,z<0])
    }
    for(let j=0;j<8;j++)deck(d,g,w,s,j,line,false);
    b.box(1.133*s,(deckY+2.409)*.5,0,.085,deckY-2.393,9.36,c);
    b.box(1.157*s,deckY-.019,0,.073,.073,9.37,trim);
    const a=s*PI*.5;
    ad.plate(49+i,s*1.175,.821,s<0?-1.281:-1.259,1.467,.388,a);
    ad.plate(56+i,s*1.173,.748,s<0?.813:1.851,s<0?2.578:1.064,s<0?.576:.425,a);
    if(!open)ad.plate(42+i,1.18*s,2.69,-2.462,1.858,.401,a);
    for(let j of [-4.61,-3.261,-2.037,-.189,1.529,2.222,3.976,4.443])
       g.box(s*1.197,.357,j,.029,.069,.108,0xff9529);
    for(let z of [4.283,4.147,4.011,3.875]){
      b.box(s*1.178,.777,z,.034,.436,.069,casework)
    }
  }
  // The front and rear leaves travel as two pairs alongside the body.
  for(let [z,l] of [[-3.951,1.20],[.593,1.253]]){
     b.box(1.146,.392,z,.148,.355,l,casework);
     g.box(1.194,.574,z,.068,.024,l,0xffc534);
     for(let s of [-1,1]){
        const a=new Batch(),glass=new Batch();
        for(let pos of [-1,1])a.box(.0,1.455,pos*(l*.25-.022),.053,1.916,.042,coal);
        a.box(0,.796,0,.057,.474,l*.5-.022,c);
        a.box(0,1.08,0,.058,.103,l*.5,edge);
        a.box(0,2.381,0,.058,.13,l*.5,coal);
        for(let h of [1.18,1.374])a.box(.031,h,0,.023,.045,l*.5,casework);
        a.box(-.051,1.384,0,.049,.021,l*.43,brass);
        glassSide(glass,.011,1.132,2.36,-l*.247,l*.247);
        let m=a.mesh(paintwork);m.add(glass.mesh(windows,false));root.add(m);doors.push({m,s,z:z+s*l*.25,l})
     }
  }
  // Driver's console. The passenger deck has its own sight lines out of the
  // front window. Its raised floor stops before the stairwell.
  d.box(-.534,.801,-4.579,1.097,.859,.512,coal);
  d.box(-.582,1.222,-4.542,1.143,.116,.613,casework);
  d.box(-.579,1.349,-4.641,.591,.184,.062,coal);
  g.box(-.579,1.353,-4.597,.518,.139,.029,0x28507b);
  for(let k=0;k<16;k++)g.box(-.798+k*.029,1.341,-4.576,.019,.018+(k%4)*.007,.012,k<12?0x8effcd:0xfcbc50);
  d.box(-.57,.792,-3.747,.634,.431,.532,coal);
  d.box(-.57,1.003,-3.743,.643,.146,.517,0x384575);
  d.box(-.57,1.394,-3.504,.566,.822,.143,0x384575);
  tube(-.57,1.011,-4.76,-.57,1.34,-4.316,.061,coal);
  tube(-.052,.58,-3.356,-.052,2.491,-3.356,.029,brass);
  tube(.058,.643,-3.576,.058,1.488,-3.576,.045,alum);
  b.box(.066,1.487,-3.615,.224,.269,.125,casework);
  g.box(.066,1.499,-3.544,.191,.128,.035,0x69ffc9);
  const steer=wheel(root,line);
  b.box(0,deckY,0,2.31,.114,9.681,pearl);
  for(let s of [-1,1]){
     g.box(.686*s,deckY-.072,.301,.094,.039,7.354,0xffe6b3);
     tube(s*.381,2.361,-3.222,s*.381,2.361,4.372,.023,brass)
  }
  if(open){
     for(let s of [-1,1]){
        b.box(s*1.136,2.916,0,.085,.674,9.366,c);
        b.box(s*1.167,3.199,0,.06,.089,9.35,trim);
        for(let j=0;j<=9;j++){
            let z=-4.571+j*1.021;
            b.box(1.134*s,3.437,z,.054,.452,.049,alum);
            if(j%2===0)g.box(1.138*s,3.277,z,.076,.09,.082,0xffe698)
        }
        for(let y of [3.39,3.658])tube(s*1.132,y,-4.61,s*1.132,y,4.614,.036,y<3.5?alum:brass);
        tube(1.125*s,3.66,-4.602,.931*s,4.038,-4.842,.044,brass);
        tube(1.125*s,3.66,4.602,.967*s,3.66,4.873,.044,brass);
        endCap(b,s,2.63,3.252,1.167,4.918,c);
        endCap(b,s,3.17,3.258,1.183,4.928,trim);
        for(let j=0;j<8;j++)deck(d,g,w,s,j,line,true);
        glassSide(w,s*1.133,3.252,3.602,-4.563,4.617);
        ad.plate(42+i,1.185*s,2.914,-3.519,1.839,.403,PI*.5*s);
        ad.plate(56+i,1.185*s,2.914,.324,5.796,.475,PI*.5*s)
     }
     glassEnd(w,-4.855,3.218,4.038,-.929,.929);
     for(let s of [-1,1]){
       tube(.935*s,3.225,-4.855,.935*s,4.04,-4.855,.031,alum);
       tube(1.123*s,3.66,-4.581,1.123*s,3.859,-3.197,.025,brass)
     }
     tube(-.947,4.038,-4.855,.947,4.038,-4.855,.034,brass);
     for(let h of [3.381,3.661])tube(-.972,h,4.853,.972,h,4.853,.033,brass);
     ad.plate(49+i,0,2.953,4.939,1.62,.388,0);
     ad.plate(49+i,0,2.953,-4.939,1.62,.388,PI);
     // Brass railing and narrow stair at the back of the sightseeing deck.
     b.box(-.735,2.712,3.645,.679,.043,2.132,coal);
     for(let j=0;j<9;j++)b.box(-.736,2.745,2.714+j*.227,.651,.034,.032,0x9d7953);
     tube(-.353,2.707,2.654,-.353,3.586,2.654,.037,brass);
     tube(-.353,3.586,2.654,-.353,3.586,4.762,.037,brass);
     tube(-.353,3.586,2.654,-1.11,3.586,2.654,.037,brass)
  }else if(retro){
     b.box(0,3.075,0,2.183,.168,9.647,pearl);
     b.box(0,3.181,.055,1.69,.161,9.244,pearl);
     b.box(0,3.278,.051,1.043,.148,8.889,casework);
     for(let j=0;j<8;j++){
        let z=j*1.019-3.52;
        b.box(0,3.303,z,1.273,.201,.609,0x966c4c);
        b.box(0,3.415,z,1.358,.067,.667,pearl);
        for(let s of [-1,1])g.box(s*.641,3.312,z,.018,.134,.447,0xffdd93);
     }
     for(let side of [-1,1])for(let y of [3.028,3.097])b.box(1.116*side,y,0,.109,.037,9.594,brass);
     for(let j=0;j<13;j++)b.box(0,.373+j*.051,4.969,.698,.032,.019,casework)
  }else{
     b.box(0,3.084,.048,2.268,.18,9.536,snow);
     b.box(0,3.207,1.178,1.85,.221,5.312,0xa0b8cc);
     for(let s of [-1,1]){
         for(let j=0;j<22;j++)b.box(.408*s,3.322,j*.143-.091,.687,.029,.054,coal);
         cyl(d,.396*s,3.31,-.814,.016,.361,coal,14);
         halo(d,.396*s,3.33,-.814,.334,.029,alum,14);
         for(let a=0;a<6;a++)tube(.396*s,3.346,-.814,.396*s+.318*sin(a*PI/3),3.347,-.814+.318*cos(a*PI/3),.021,alum)
     }
  }
  const stopLamp=brakes.mesh(mat.lamp,false),turn=pulse.mesh(mat.lamp,false);
  const structure=b.mesh(paintwork),interior=d.mesh(cabin,false);
  const glass=w.mesh(windows,false);glass.renderOrder=3;
  root.add(structure,interior,g.mesh(mat.lamp,false),glass,ad.finish(),stopLamp,turn);
  const people=passengers(root,line);
  root.rotation.order='YXZ';
  const shadow=new T.Mesh(new T.PlaneGeometry(2.59,9.829),new T.MeshBasicMaterial({color:0x141633,transparent:true,opacity:.43,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
  shadow.rotation.x=-PI*.5;shadow.position.y=.046;root.add(shadow);
  function draw(v,t,active,near,first,theme,hidden,lead,code){
      root.rotation.set(v.pitch,-v.a,-.013*(v.lean||0));root.position.set(v.x,v.y,v.z);
      shadow.visible=v.y<.08;turn.visible=!!v.signalling&&sin(9*t)>.03;stopLamp.visible=v.brake||v.door>0;
      for(let [m,p,s,f] of wheels){
          p.rotation.y=(s<0?PI:0)-(f?.419*(v.lean||0):0);
          m.rotation.x=-s*v.s/.451
      }
      steer.rotation.z=-(v.lean||0)*1.162;
      for(let o of doors){
          o.m.position.set(1.141+min(.117,v.door*.522),0,o.z+o.s*v.door*o.l*.487)
      }
      people(v,t,active,near,first,theme,hidden,lead,code)
  }
  return {root,draw}
}
