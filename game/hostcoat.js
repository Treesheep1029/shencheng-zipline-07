// The archive host wears a high collar and a camellia. The workshop coat
// has a stitched name strip, hanging spanner, canvas towel and clipped leads.
import {tailor,tau} from './tailor';
import {hostHead} from './artistlocks';
const {sin,cos,PI}=Math;
const black=0x141529,blue=0x222747,night=0x161a36,ink=0x30233d,lapis=0x444674,
 light=0xa8a4b1,white=0xffead6,linen=0xe4c6a1,brass=0xb47930,bright=0xffd27e,lime=0xd7de32,
 rose=0xa658a0,pink=0xef9ae3,plum=0x65377f,deep=0x3c204f,silk=0xf3d8d2,ivory=0xfff1da;
function bareHand(b,o,fore,x,s){
   const {bone,bind,feel,form,orb,bar,line}=b;
   let f=o.f,k=o.skin,t=f?0xd08772:0xb36551,nail=f?0xf3a8a2:0xf6ba8b;
   const wrist=bone(fore,x,798,0),info={wrist,fingers:[],thumb:[]};
   const p=(a,y,z)=>[x+a*s,y,z],q=f?.91:1;
   feel(1);
   form(x,k,[[728,12*q,28,-3],[737,19*q,38,-2],[756,24*q,44,-2],[782,23*q,41,-2],[804,22*q,36,0],[827,24*q,37,0]],.82,17);
   for(let j=0;j<4;j++){
      const row=[],start=[742,737,738,745][j],length=[76,84,79,65][j]*q;
      const at=(v,r,d=0)=>p(4+r,start-v*length,(-31+j*20)*q+d);
      const w=(j===3?8.91:10.13)*q;
      const sizes=[0,.473,.76,1];
      for(let i=0;i<3;i++){
         const a=at(sizes[i],0),c=at(sizes[i+1],0);
         let part=bone(i?row[i-1]:wrist,...a);row.push(part);
         let thick=w*(1-i*.069);
         orb(...a,thick,thick*1.086,thick*.97,k,9,6);
         bar(a,c,[thick,thick*.94],[thick*.97,thick*.915],k,10);
         if(!i)line([at(.12,w*.782,-3),at(.27,w,1),at(.422,w*.871,-1)],.73,t,[1,0,0],4);
         if(i===2){
            orb(...c,thick*.92,thick*.911,thick*.928,k,10,7);
            orb(...at(.962,thick*.91),1.281,7.636,4.945,nail,10,4)
         }
      }
      info.fingers.push(row)
   }
   const ends=[p(-11,781,-25),p(-21,761,-40),p(-24,738,-51),p(-31,714,-54)];
   for(let j=0;j<3;j++){
      let d=q*(17.13-j*3.32);
      let joint=bone(j?info.thumb[j-1]:wrist,...ends[j]);info.thumb.push(joint);
      orb(...ends[j],d,d,d,k,10,6);
      bar(ends[j],ends[j+1],[d,d-1.24],[d,d-1.24],k,9)
   }
   orb(...ends[3],9.41,9.8,9.3,k,10,6);orb(...p(-32,718,-62),5.31,7.317,1.78,nail);
   bind(fore);feel(0);
   return info
}
function suit(b,o,hip,spine){
   const {bind,feel,form,orb,bar,patch,line,band,box,lattice}=b,f=!!o.f;
   bind(hip);form(0,f?deep:night,[[818,142,97],[874,171,117],[921,178,128,3],[1012,146,109]],.832,26);
   if(f){
      feel(6);
      const skirt=form(0,deep,[[718,221,184,-17],[731,230,196,-15],[818,218,171,-11],[928,187,134],[1028,144,109]],.811,25);
      band(skirt,rose,719,737,2);band(skirt,brass,744,751,4)
   }
   bind(spine);feel(1);
   form(0,o.skin,[[1341,78,62,-6],[1437,71,68,-2],[1479,f?53:64,56,0],[1531,f?46:61,57,-1],[1607,f?51:62,59,-12]],.94,21);
   feel(f?6:0);
   let chest=form(0,f?plum:blue,[
      [946,172,135],[977,171,132,-1],[1034,152,117,3],[1115,f?138:157,106,10],
      [1171,f?133:162,116,1],[1257,f?151:173,131,-1],[1301,f?163:183,141,-9],
      [1344,f?165:192,135,-7],[1402,f?178:201,104,-2],[1431,f?171:184,94,-1],[1457,131,79,-2],[1487,69,64,-1]
   ],.805,32,([x,y,z],a)=>{
      let wave=sin(a*8+y*.039)*2.7+1.597*sin(a*11-y*.013);
      return [x+sin(a)*wave,y,z-cos(a)*wave]
   });
   const patchAt=(list,c,r,back=false)=>patch(chest,list,c,r,back,12,12);
   const stitch=(pts,k,w,d,back=false)=>line(pts.map(([x,y])=>chest.xy(x,y,back,d)),w,k,[0,0,1],6);
   const bead=(x,y,d,r,k)=>orb(...chest.xy(x,y,false,d),r,r,r*.956,k,10,6);
   if(f){
      patchAt([[-98,1448],[94,1448],[75,988],[-67,988]],silk,9);
      const collar=form(0,silk,[[1444,94,82,-9],[1488,84,80,-8],[1509,81,72,-3],[1519,79,71,-5]],.818,26);
      band(collar,deep,1506,1519,3,26);band(collar,pink,1501,1507,5,26);
      line([[-3,1518,-88],[-3,1478,-95],[-3,1449,-104],[-2,1411,-122]],4.597,deep);
      line([[3,1518,-88],[3,1478,-95],[3,1449,-104],[4,1411,-122]],3.2,plum);
      stitch([[0,1467],[4,1412],[7,1339],[2,1266],[0,1165]],rose,3,16);
      for(let s of [-1,1]){
         let edge=(l,c,r,d)=>stitch(l.map(([x,y])=>[s*x,y]),c,r,d);
         let cut=(p,k,d)=>patchAt(p.map(([x,y])=>[s*x,y]),k,d);
         cut([[89,1469],[128,1452],[148,1371],[81,1395]],deep,18);
         cut([[85,1467],[115,1433],[83,1368],[52,1295]],rose,22);
         cut([[124,1406],[144,1378],[39,1153],[42,1260]],deep,19);
         cut([[127,1397],[157,1375],[39,1157],[55,1247]],rose,23);
         edge([[93,1461],[113,1424],[88,1378],[133,1393],[141,1374],[88,1263],[38,1152]],pink,3.21,28);
         edge([[87,1459],[88,1412],[72,1348],[57,1290],[38,1152]],deep,3.94,25);
         edge([[133,1362],[99,1291],[65,1222]],brass,1.91,29);
         edge([[114,1129],[122,1119],[102,1038],[99,1016]],ink,4.137,9)
      }
      for(let j=0;j<3;j++){
         const y=[1467,1415,1357][j];
         for(let s of [-1,1]){
            let xx=5+j*3;
            let knot=[[xx,y],[xx+s*18,y+1],[xx+s*28,y+7],[xx+s*34,y+6],[xx+s*37,y+2],[xx+s*33,y-6],[xx+s*26,y-7],[xx+s*16,y-2],[xx,y]];
            stitch(knot,deep,5,25);stitch(knot,rose,2.8,29);
            bead(xx+s*29,y,28,4.125,brass)
         }
         bead(4+j*3,y,29,9,plum);bead(7+j*3,y+2,37,3.27,ivory)
      }
      for(let j=0;j<7;j++){
         let cx=37*sin(j*4.12),cy=1289-j*35;
         for(let i=0;i<5;i++){
            const a=tau*i/5;
            stitch(Array.from({length:11},(_,k)=>{let r=13.4*sin(PI*k/10),z=a+.48*cos(PI*k/10);return [cx+r*cos(z),cy+r*sin(z)]}),0xce91ab,1.62,14)
         }
         bead(cx,cy,17,3.72,brass)
      }
      band(chest,deep,962,1005,5,26);band(chest,rose,985,992,8,26)
   }else{
      patchAt([[-61,1455],[66,1455],[33,1058],[-38,1058]],black,9);
      patchAt([[-51,1489],[56,1489],[23,1414],[-29,1414]],o.skin,11);
      stitch([[0,1347],[0,1278],[0,1186],[0,1064],[0,962]],black,8,14);
      for(let j=0;j<23;j++){
         let y=965+j*15;
         stitch([[-5,y],[5,y+4]],j%2?light:steel,2.41,21)
      }
      for(let s of [-1,1]){
         let edge=(l,c,r,d)=>stitch(l.map(([x,y])=>[s*x,y]),c,r,d);
         let cut=(p,k,d)=>patchAt(p.map(([x,y])=>[s*x,y]),k,d);
         cut([[66,1479],[139,1459],[113,1363],[38,1360]],night,16);
         cut([[58,1497],[128,1485],[112,1406],[14,1293]],lapis,25);
         edge([[6,1303],[43,1385],[57,1433],[47,1477]],black,7.7,26);
         edge([[11,1302],[48,1385],[65,1440],[71,1473]],lime,3.19,26);
         edge([[124,1383],[86,1297],[79,1256]],night,5.04,26);
         cut([[89,1457],[127,1454],[171,981],[121,994]],black,16);
         for(let k=0;k<27;k++){
            const y=984+k*16,q=122-(y-980)*.074;
            edge([[q+1,y],[q+39,y]],k%6?0x2b253a:0x453343,2.07,21)
         }
         cut([[54,1320],[148,1334],[143,1205],[51,1192]],night,24);
         cut([[49,1316],[144,1327],[138,1217],[52,1207]],blue,26);
         cut([[48,1317],[148,1330],[148,1304],[47,1291]],s<0?lime:lapis,32);
         edge([[47,1291],[98,1294],[145,1300]],black,3.4,34);
         edge([[53,1208],[89,1210],[131,1218]],lapis,3.23,31);
         bead(s*62,1302,36,4.7,brass);
         const buckle=[[94,1375],[136,1375],[134,1412],[92,1412],[94,1375]];
         edge(buckle,brass,6.53,29);edge(buckle,bright,2.65,33);
         edge([[113,1396],[115,1374]],brass,4,31);
         for(let j=0;j<3;j++)edge([[71+j*17,1239],[84+j*17,1264]],s<0?lime:light,4,35)
      }
      // Turned-up collar with chartreuse piping on both edges.
      for(let s of [1,-1]){
         let sample=(u,v,h=0)=>{let a=.469+u*2.84,r=93+v*28+h;return [s*r*sin(a),1446+v*91+u*12,-cos(a)*(r+3)]};
         lattice(18,7,(u,v)=>sample(u,v),(_p,u,v)=>v>.925?lime:u<.09?night:blue);
         line(Array.from({length:18},(_,j)=>sample(j/17,1)),3.84,lime);
         line([sample(0,1),sample(.015,.4),sample(.024,0)],3.57,lime);
         orb(...sample(.13,.385,4),6,6,5,brass)
      }
      band(chest,black,958,1008,4,24);band(chest,lime,997,1008,7,24);
      box(0,984,-149,39,23,12,brass);box(0,984,-163,28,14,4,black);
      box(12,1308,-188,9,23,4,brass);box(12,1308,-194,4,12,3,black);
      // Dropped folds over the right shoulder.
      let arc=(u,v,s=0)=>[154+u*62+8*sin(v*6.5),1481-367*v+6*sin(u*5),-38-148*min1(v*3)+sin(u*12+v)*9+s];
      lattice(17,15,(u,v)=>arc(u,v),(_p,u,v)=>u<.14?white:u>.918?linen:sin(u*12+v)>.22?0xf3e1ca:0xc6ab99);
      for(let j=1;j<4;j++)line(Array.from({length:20},(_,i)=>arc(i/19,.89+j*.027,-2.5)),1.88,j===1?0xa06d4d:white);
      for(let j=0;j<16;j++){
         let u=.47+.408*cos(j*1.88),v=.116+j*.04;
         orb(...arc(u,v,-4),1+j%4,2+(j%3)*2,1,.44<sin(j)?0x946044:0xc28b6e,5,4)
      }
      feel(4);
      let end=[113,1345,-184];
      bar([74,1151,-162],end,[8,13],[6,7],light,7);
      bar([75,1161,-168],[110,1326,-192],3.83,3,steel,6);
      line([[97,1371,-185],[85,1353,-185],[94,1333,-185],[115,1331,-185],[130,1346,-185],[130,1365,-185]],9,light);
      orb(82,1196,-172,7,7,3,black,8,6);
      feel(0)
   }
   feel(0)
}
const steel=0x414064,min1=v=>v<1?v:1;
export function senior(o){
   let b=tailor([]);
   const {bone,bind,feel,form,band,line,bar,box,orb}=b,f=!!o.f;
   const hip=bone(-1,0,918),spine=bone(hip,0,975),head=bone(spine,0,1534,-16);
   const arms=[],legs=[],hands=[];
   suit(b,o,hip,spine);bind(head);hostHead(b,o,head,spine);
   for(let s of [-1,1]){
      const x=s*(f?187:215),upper=bone(spine,x,1391),k=f?plum:blue,aw=f?.908:1.084;
      const at=(l,y,z)=>[x+s*l,y,z];
      const rumple=([x,y,z],a)=>[x+3*sin(y*.067+a*4),y+6*sin(a*2+y*.033),z+3*sin(a*6+y*.041)];
      feel(f?6:0);
      const sleeve=form(x,k,[[1061,56*aw,64*aw],[1102,68*aw,67*aw],[1126,64*aw,71*aw],[1137,68*aw,69*aw],[1162,63*aw,67*aw],
        [1211,71*aw,79*aw],[1269,69*aw,86*aw,1],[1364,81*aw,94*aw],[1421,74*aw,80*aw],[1445,53*aw,61*aw,0,-8*s],[1454,21,27,0,-18*s]],.862,17,rumple);
      band(sleeve,f?deep:night,1241,1326,4,18);
      band(sleeve,f?rose:lime,1242,1255,7,18);
      band(sleeve,f?pink:lapis,1276,1281,7,18);
      if(!f){
         box(...at(73,1349,0),18,42,47,black);
         for(let j=0;j<3;j++)bar(at(92,1338,-36+18*j),at(92,1362,-16+18*j),3.441,3.5,lime,4,[1,0,0])
      }
      const fore=bone(upper,x,1092);
      const cuff=form(x,k,[[811,37,47],[866,51,51],[878,57,54],[892,47,52],[921,61,63,-1],[949,59,58],[988,58,61],[1060,59,66],[1085,64,65],[1124,55,54]],.853,16,rumple);
      band(cuff,f?deep:night,814,882,3,18);band(cuff,f?rose:lime,834,844,6,18);band(cuff,f?pink:lapis,852,857,5,18);
      feel(4);
      for(let j=0;j<2;j++)orb(...at(48,824+j*39,0),5,6,6,brass,8,6);
      feel(1);
      form(x,o.skin,[[781,24,32],[862,36,41]],.881,14);
      hands.push(bareHand(b,o,fore,x,s));arms.push([upper,fore]);
      const u=s*(f?82:95),ad=f?deep:night;
      const thigh=bone(hip,u,918);
      form(u,ad,[[455,71,68,-2],[519,74,75],[755,80,102],[908,87,112,5]],.842,15);
      if(!f){
         box(u+s*73,683,6,18,92,81,blue);
         box(u+s*89,736,8,6,34,74,lapis);
         box(u+s*95,727,-4,3,6,29,lime)
      }
      const shin=bone(thigh,u,489);
      let tube=form(u,ad,[[131,55,59,-1],[186,65,66,-5],[371,71,78,12],[518,70,73]],.858,15);
      band(tube,black,131,187,4,17);band(tube,f?plum:blue,151,168,7,16);
      const foot=bone(shin,u,94);
      form(u,black,[[3,64,132,-50],[39,68,139,-52]],.745,18);
      const shoes=form(u,f?plum:lapis,[[31,68,137,-53],[64,66,135,-52],[96,65,99,-17],[157,58,63,11]],.72,16);
      band(shoes,black,45,54,4,16);
      for(let j=0;j<4;j++)line([[u-33,78+13*j,-141+16*j],[u,86+j*12,-157+17*j],[u+33,99+j*11,-135+19*j]],3.7,f?pink:linen);
      legs.push([thigh,shin,foot])
   }
   return {...b.finish(),hip,spine,head,legs,arms,hands,senior:true,tails:[]}
}
