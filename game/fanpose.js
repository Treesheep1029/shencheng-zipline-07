// The courier unfolds a physical 18-rib wooden fan. The lacquer and
// ink are articulated around one pin at the wrist, including the pleats.
import * as T from 'three';
import {Rig,castRig} from './paperfolk';
import {ellipse} from './atelier';
import {crests} from './nightplay';
const {sin,cos,max,min,PI}=Math;
const clamp=x=>min(1,max(0,x));
const smooth=(u,a,b)=>{let t=clamp((u-a)/(b-a));return t*t*(3-2*t)};
const tau=PI*2;
let forms={};
export function folding(crest=0){
 const tone=crests[crest].tone,N=18;
 if(!forms[crest]){
   const b=new Rig(),black=0x241939,gold=0xffca68,bone=0xffead2;
   b.at('pin',null,0,0,0);
   b.rod(0,0,-.027,0,0,.027,.045,.044,gold,10);
   ellipse(b,0,0,0,.037,.037,.042,0xf34e35);
   b.rod(0,-.006,0,-.034,-.138,0,.008,.006,0x8b2d4a,6);
   ellipse(b,-.034,-.138,0,.017,.017,.017,gold);
   b.rod(-.034,-.138,0,-.058,-.269,0,.014,.036,0xff4f49,6);
   for(let i=0;i<=N;i++){
      b.at('rib'+i,'pin',0,0,0);
      let t=i/N,a=(t-.5)*2.713,u=i%2?.043:-.043;
      const pt=(r,d=0,g=a)=>[r*sin(g),r*cos(g),d+u*r];
      let end=i===0||i===N;
      b.rod(...pt(-.068),...pt(.801),end?.018:.009,end?.015:.005,end?black:gold,5);
      if(end){
         b.rod(...pt(.676),...pt(.837),.017,.014,gold,5);
         ellipse(b,...pt(.817),.021,.022,.023,tone,6,4)
      }
      if(i===N)continue;
      // Each pair of inner and outer vertices belongs to adjacent ribs.
      let a1=a+2.713/N;
      const other=(r,d=0)=>[r*sin(a1),r*cos(a1),d-u*r];
      let quad=(l,h,col,d=0,l2=l,h2=h)=>{
         b.face(pt(l,d),pt(h,d),other(h2,d),other(l2,d),col);
         b.link[b.link.length-8]=b.active+1;b.link[b.link.length-4]=b.active+1
      };
      quad(.291,.791,i%2?0xeb403d:0x932845);
      quad(.297,.333,gold,.003);quad(.297,.333,gold,-.003);
      const crest=.536+.113*cos(.44*i),crest2=.536+.113*cos(.44*(i+1));
      for(let side of [-1,1]){
         quad(.34,crest,i%2?black:0x373056,side*.004,.34,crest2);
         quad(crest,crest+.021,gold,side*.006,crest2,crest2+.021);
         quad(.68,.728,i%2?tone:bone,side*.003,.667,.681);
         quad(.744,.759,black,side*.005);quad(.748,.794,gold,side*.004)
      }
      if(i%2===1)ellipse(b,...pt(.524),.014,.018,.022,bone,6,4)
   }
   forms[crest]=b.finish(1)
 }
 const {mesh,keys}=castRig(forms[crest]);
 let pivot=new T.Group();pivot.add(mesh);mesh.rotation.z=PI;mesh.castShadow=false;
 return {mesh:pivot,paint(s){
   let p=s.p,u=p.act?.u||0,n=p.act?.kind,v=sin(u*PI);
   let flip=n==='bloom',open=n==='pull'||n==='zip'||n==='slip'||p.hook?.post?.h?1-v*.86:n==='plunge'?.266:1;
   mesh.material.emissive.setHex(tone).multiplyScalar(flip?v*.514:s.power>=100||s.echo>0?.062:.007);
   for(let i=0;i<=N;i++)keys['rib'+i].rotation.z=(i/N-.5)*2.713*(1-open);
   pivot.rotation.set(.047+(flip?.62:0),.151+.21*sin(s.now*3.67)+.56*v,.399+.413*v,'YXZ');
   pivot.scale.setScalar(.89+.136*v+(flip?.842*v:0))
 }}
}
// All poses use the same pelvis and limb lengths as the normal traversal rig.
// Stay on the heel, then roll over the toe for the high kick and the throw.
export function choreography(root,bones,{hip,spine,head,arms,legs},wind,aim){
 const H=bones[hip],C=bones[spine],N=bones[head];
 const right=(x,y,z,b,c=0)=>arm(1,x,y,z,b,c);
 const left=(x,y,z,b,c=0)=>arm(0,x,y,z,b,c);
 function arm(i,x,y,z,b,c=0){
    let [a,u]=arms[i];bones[a].rotation.set(x,y,z,'XYZ');bones[u].rotation.set(b,0,c,'XYZ')
 }
 function leg(i,x,y,z,b,f=0){
    let [a,u,v]=legs[i];
    bones[a].rotation.set(x,y,z,'YXZ');bones[u].rotation.set(b,0,0,'XYZ');
    bones[v].rotation.set(-x-b+f,0,-z,'XYZ')
 }
 let lastWalk=0;
 return s=>{
   const {p}=s,t=s.now,act=p.act||{},n=act.kind,u=act.u||0;
   const v=sin(u*PI),turn=smooth(u,.04,.86),front=smooth(u,.076,.484)*(1-smooth(u,.515,.98));
   const speed=clamp(p.run/9),h=p.h,high=h>.12;
   let sprint=!high&&speed>.062&&!n&&p.stun<=0;
   root.userData.walk(sprint?min(.427,p.walk-lastWalk):0,sprint?p.run:0,t);lastWalk=p.walk;
   root.userData.shade.visible=false;
   const sway=sin(t*3.43),gaze=cos(t*2.33);
   let bend=.421+.035*sway,st=.249,level=.094+.824*cos(bend)*cos(st)-.013;
   if(!sprint){
      H.position.set(0,level,.056);
      H.rotation.set(0,-.353,.012,'YXZ');
      leg(0,bend+.244,-.117,-st,-2*bend);
      leg(1,bend-.244,-.112,st,-2*bend)
   }
   C.rotation.set(-.182-.167*speed,.133+.061*sway,-.037,'YXZ');
   N.rotation.set(.104+.143*speed,.205-.029*gaze,.038,'YXZ');
   left(.428,-.12,-.431,1.21-.182*speed,.073);
   right(-.373-.22*speed,-.418,.717+.027*sway,.872+.129*sway,.14);
   if(high){
      H.position.y=.904;
      leg(0,1.211,.116,-.251,-1.448,.159);
      leg(1,-.155,-.221,.298,-.578,-.87);
      C.rotation.x=-.431;N.rotation.x=.38;
      left(.647,.236,-.815,.264);
      right(-.74,-.111,1.165,.353)
   }
   if(p.hook){
      H.rotation.y=-.376;
      C.rotation.set(-.323,.52,.154*p.hook.side);
      N.rotation.set(.465,-.21,0);
      left(2.429,.12,-.414,.21);
      right(-.719,-.035,1.227,.352)
   }else if(n==='slip'){
      H.rotation.y=-.35-tau*turn;
      H.position.y=level-.286*v;
      C.rotation.set(-.361-.71*v,.351,.173*v);
      N.rotation.set(.21+.51*v,.03,.034);
      leg(0,.981+.476*v,0,-.256,-1.091-.868*v,.127);
      leg(1,.042-.485*v,0,.273,-.641,-.713*v);
      left(-1.174*v,.134,-1.07*v-.321,.461);right(-.833*v,-.09,.629+.5*v,.478)
   }else if(n==='left'||n==='right'||n==='palm'||n==='rise'||n==='dash'){
      let sign=n==='left'?-1:1,rise=n==='rise'||n==='palm';
      let arc=(-.7+smooth(u,.08,.501)*1.57)*(1-smooth(u,.51,.991));
      H.position.z=.056-.234*front;
      H.position.y=level+front*(rise?.069:-.12);
      H.rotation.y=-.261+sign*.528*arc;
      C.rotation.set((rise?-.338+.47*front:-.173-.401*front),sign*.873*arc,sign*-.138*front);
      N.rotation.set(-C.rotation.x*.71,-C.rotation.y*.78,-C.rotation.z*.82);
      if(n==='left'){
         aim(0,[-.183,1.315+.081*front,-.293-.336*front],[-.51,-.354,.283],1,.287);
         right(-.46-.79*front,.211,.922,.476)
      }else{
         aim(1,[.343-.498*arc,(rise?1.032+.838*front:1.399+.083*front),-.395-.242*front],[.7,-.466,.081],1,.384);
         left(.309-.981*front,.21,-.725,.387)
      }
      if(!high){
         leg(0,bend+.333+.383*front,.1,-st,-2*bend-.633*front);
         leg(1,bend-.184-.337*front,-.13,st,-2*bend+.343*front,-.572*front)
      }
   }else if(['round','twirl','flash','sweep','throw'].includes(n)){
      let ground=n==='sweep',swing=n==='throw';
      H.rotation.y=-.317+tau*turn;
      H.position.y=high?.895:level-(ground?.39:.137)*v;
      C.rotation.set(-.26-(ground?.514:.163)*v,-.111+.852*front,-.091-.472*front);
      N.rotation.set(.33+.226*front,-.585*v,.247*front);
      right(.106+.822*front,-.124,.819+.935*v,.298);
      left(swing?1.32+.27*v:-.23-.271*v,.113,-.515-.63*v,.376);
      leg(0,.566+.82*(ground?v:0),0,-.251,-.924-.984*(ground?v:0),.113);
      leg(1,.152+1.311*front,-.383,.291+.81*v,-.522+.586*v,-.32)
   }else if(n==='pull'||n==='zip'){
      let reach=smooth(u,.028,.204)*(1-.94*smooth(u,.51,.793));
      H.rotation.y=-.39+.281*v;
      C.rotation.set(-.121-.293*reach+.33*front,.423-.578*reach,.05);
      N.rotation.set(-.81*C.rotation.x,-.344*C.rotation.y,.041);
      aim(0,[-.26,1.329+.087*reach,-.101-.577*reach],[-.814,.058,.721],1,-.22);
      right(-.642,.07,1.22-.21*v,.486);
      if(n==='zip'){
         let kick=smooth(u,.248,.659);
         H.rotation.z=.283*kick;
         C.rotation.x+=.16*kick;
         leg(1,1.786,.024,.383,-1.71+kick*1.676,.219);
         leg(0,1.382,-.123,-.334,-1.613,-.381)
      }
   }else if(n==='bloom'){
      H.rotation.y=-.293-tau*smooth(u,.14,.643);
      H.position.y=level+.16*front;
      C.rotation.set(-.229+front*.279,.225-.445*front,.117*front);
      N.rotation.set(.078,.37*front,.06);
      right(1.03+1.246*front,.38,.747+.477*v,.483-.44*front);
      left(1.102-.659*v,-.12,-.478-.801*front,.79-.55*front);
      leg(0,bend+.872*v,0,-st,-2*bend-.692*v);
      leg(1,bend-.517*v,.14,st,-2*bend+.592*v,-.373*v)
   }else if(n==='plunge'){
      let drop=act.done?1-smooth(u,.65,1):0;
      H.position.y=.893-.412*drop;
      C.rotation.x=-.739-.376*drop;N.rotation.x=.638;
      right(2.21-2.233*drop,0,.59,.13);
      left(-1.02,.054,-1.15,.54);
      leg(0,1.126+.376*drop,0,-st,-1.61-.61*drop);
      leg(1,.18+.09*drop,0,.352,-.353-.731*drop,-.52)
   }
   if(p.stun>0||s.finish&&!s.won){
      let tired=!!s.finish;
      C.rotation.set(tired?-.89:.521,.162,.22);
      N.rotation.set(tired?-.478:.261,-.235,.072);
      H.position.y=tired?.498:.789;
      left(.284,0,-.531,.234);right(-.594,.109,.537,.384);
      if(tired){
         leg(0,1.641,0,-.136,-1.618);leg(1,.247,0,.194,-1.881,-.868)
      }
   }
   wind(t,max(.167,speed*.92,v,.436*high),clamp(-p.vy/17));
 }
}
