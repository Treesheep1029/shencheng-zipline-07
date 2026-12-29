// P–02 | 申城巡行队. Small amber bridge badge, wave and chequers
// on the door skins. Paint, flashers and rig stay in independent draws.
import * as T from 'three';
import {Batch} from './scenery';
import {marks} from './raceprint';
import {ink as black,coal,basalt,chrome,steel,pipe,point,sides,tailLight} from './fairing';
const blue=0x203fa0, navy=0x142446, sky=0x4ae1ff, amber=0xffb243;
const paint=marks(1536,1024,({c,ink,box,path})=>{
   const base='#101e48',body='#fffdf0',stripe='#2552ad',cyan='#49eaff',gold='#ffc45c';
   function bridge(x,y,k){
      c.save();c.translate(x,y);c.scale(k,k);
      path('M0 -89 L88 -52 L76 34 L0 92 L-76 34 L-88 -52Z',gold);
      path('M0 -73 L74 -43 L63 27 L0 76 L-63 27 L-74 -43Z',base);
      path('M-55 -3 Q0 -45 55 -3 M-56 6 H56 M-44 -30 V23 M44 -30 V23',body,9);
      path('M-39 27 Q-23 18 0 31 T39 27 M-18 45 L0 53 L19 44',cyan,6);
      c.restore()
   }
   for(let side of [0,1]){
      c.save();c.translate(0,373*side);
      box(0,0,1536,358,base);box(0,5,1536,15,cyan);
      c.save();if(side){c.translate(1536,0);c.scale(-1,1)}
      path('M0 23H1536V350H888L637 238H0Z',body);
      path('M0 20H1536V112H1036L911 73H0Z',stripe);
      path('M0 224 L576 224 Q670 224 832 265 T1536 235V358H0Z',stripe);
      path('M0 247 L574 247 Q670 247 832 285 T1536 255',cyan,11);
      for(let i=0;i<38;i++)box(41*i,29+20*(i%2),42,20,'#91d9ff');
      c.restore();
      bridge(side?310:1226,169,.989);
      ink('申 城 巡 行',side?926:612,155,143,base,663,.115);
      ink('R I V E R   /   P A T R O L',side?898:640,306,48,body,595,.138);
      ink('02',side?1388:155,138,86,stripe,190,.142);
      box(0,348,1536,10,gold);
      c.restore()
   }
   box(0,754,670,249,base,23);box(9,761,652,235,body,20);
   bridge(155,872,1.19);
   ink('巡 行',422,843,128,base,354,.06);
   ink('P A T R O L',422,949,52,stripe,332,.107);
   box(692,754,540,143,base,11);box(700,762,524,127,stripe,9);
   ink('申巡  P·02',962,833,105,body,475,.073);
   ink('02',1372,880,231,base,242,.132);
   box(696,915,532,90,base,13);ink('申 城  /  P – 02',964,965,68,gold,496,.11)
});
export function unit02(b,l,flank,flat,roof){
   const deck=paint(),blink=[new Batch(),new Batch()];
   const L=.942,z=2.295,barH=1.677;
   for(let s of sides){
      let k=s>0?0:1,d=blink[k];
      deck.curve([0,373*k,1536,358],32,8,(u,v)=>flank(s,(.5-u)*2*L*s,.747-.424*v,.012));
      for(let y of [.271,.791]){
         pipe(b,Array.from({length:18},(_,j)=>flank(s,-.931+j*.11,y,.013)),.012,navy,6)
      }
      for(let end of [-1,1]){
         let p=u=>end*(1.892+.254*u),tone=end===1?navy:blue;
         for(let j=0;j<6;j++){
             let a=j/6,e=(j+1)/6;
             const R=(h,m)=>flank(s,p(h),.72-.322*m+.063*h,.012);
             b.face(R(a,0),R(e,0),R(e,1),R(a,1),tone);
             b.face(R(a,.13),R(e,.13),R(e,.205),R(a,.205),sky)
         }
      }
      for(let h of [1.552,1.609])b.box(s*.578,h,.167,.108,.069,.216,black);
      b.box(s*.59,barH-.076,.187,.246,.034,.204,steel);
      const red=k===0?0xe12449:0x227ce8;
      b.box(s*.399,barH,.171,.53,.094,.236,k===0?0x8b1834:0x1d408a);
      d.box(s*.431,barH,.171,.469,.08,.259,red);
      for(let j=0;j<5;j++){
          const x=s*(.218+j*.095);
          for(let dir of sides){
             d.box(x,barH,.171+dir*.135,.069,.052,.019,k===0?0xff9288:0x80dcff);
             b.box(x+s*.043,barH,.171+dir*.136,.009,.089,.011,coal)
          }
      }
      d.box(s*.677,barH,.171,.053,.085,.225,red);
      d.box(s*.256,.668,-2.382,.167,.056,.025,red);
      d.box(s*.462,.629,2.401,.119,.037,.025,red);
      b.box(s*.273,.513,-2.388,.066,.524,.071,black);
      b.box(s*.268,.479,-2.41,.061,.287,.044,basalt);
      pipe(b,[[s*.309,.708,-2.396],[s*.637,.692,-2.409],[s*.909,.646,-2.237]],.018,steel,6);
      b.box(s*.611,.378,-2.36,.503,.181,.093,navy);
      l.box(s*.666,.419,-2.412,.288,.023,.018,amber);
      for(let j=0;j<4;j++)b.box(s*(.445+.103*j),.359,-2.414,.044,.058,.012,chrome);
      b.box(s*.653,1.017,1.976,.101,.04,.132,black);
      point(b,[s*.651,1.027,1.976],[s*.652,1.33,2.034],.012,black,6,.003)
   }
   b.box(0,barH-.055,.171,1.421,.04,.266,black);
   b.box(0,barH+.055,.171,1.417,.033,.268,basalt);
   b.box(0,barH,.171,.396,.086,.278,black);
   for(let j=-4;j<=4;j++)for(let e of sides)l.box(j*.039,barH,.171+e*.141,.028,.032,.009,amber);
   for(let y of [.36,.524,.748])point(b,[-.343,y,-2.412],[.343,y,-2.412],.024,black,8);
   deck.curve([0,754,670,249],12,7,(u,v)=>flat(-1.7-(v-.5)*.439,.66-1.32*u,.009));
   deck.curve([1242,753,276,258],10,10,(u,v)=>roof(.5+.351*(u-.5),.794+.357*(v-.5)).map((k,i)=>k+(i===1?.013:0)));
   deck.at([692,754,540,143],0,.505,z+.129,.543,.157);
   deck.at([696,915,532,90],0,.855,z+.133,.564,.107);
   return {transfer:deck.mesh(),flash:blink.map(v=>v.mesh().geometry)}
}
export function beacon02(group,{transfer,flash}){
   group.add(transfer.clone());
   let lamps=flash.map(x=>{
      const mat=tailLight();
      group.add(new T.Mesh(x,mat));return mat
   });
   return t=>{
      const balance=group.userData.steady?0:.795*Math.sin(t*11.19);
      lamps[0].color.setScalar(1.14+balance);
      lamps[1].color.setScalar(1.14-balance)
   }
}
