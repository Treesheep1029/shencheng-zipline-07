import {tau,mix} from './tailor';
const {cos,sin,PI,max,abs}=Math;
// The same waist, shoulder and wrist marks have to match both skeletons.
// Positive Z faces out of the back. Fabric space is in millimetres.
const main=-1,brass=-2,shade=-3,sun=-4,dim=-5,ink=-7,lapel=-8,seam=-9,
      rubber=-10,light=-11,pale=-12,metal=0x8b8a9c,paper=0xfff2db,snow=0xfff9e8,
      wine=0x9d2437,leather=0x653830,pearl=0xffdfad;
const thick=[0,1.038,.93,1.02,.918,1.022,.956,1.061,.974];
const check=id=>id===5?8:id===2||id===6?6:id===3?7:id===8?9:0;
export function blossom(b,o,r=32,tint=paper,k=brass,z=1){
   let [x,y,d]=o;
   for(let i=0;i<6;i++){
      const a=tau*(i+.155)/6,h=r*(.821+.234*cos(i*1.872));
      const p=(u,v,w)=>[x+h*(cos(a)*u+sin(a)*v),y+h*(sin(a)*u-cos(a)*v),d+z*h*w];
      b.quad(p(.086,0,0),p(.612,-.236,.17),p(1,-.017,.18),p(.66,.204,.124),tint);
      b.tri(p(.078,-.065,.073),p(.623,.012,.181),p(.217,.048,.079),k)
   }
   b.orb(x,y,d+z*r*.054,.16*r,.16*r,.13*r,k,6,4)
}
export function crossBadge(b,x,y,z,c=paper,size=18){
   let edge=(j,k=j%2?.464:1)=>[x+size*k*sin(j*tau/10),y+size*k*cos(j*tau/10),z];
   for(let i=0;i<10;i++)b.tri([x,y,z+Math.sign(z)*size*.24],edge(i),edge(i+1),i%2?c:brass)
}
export function button(b,x,y,z,r=8,c=brass){
   let f=Math.sign(z);
   b.bar([x,y,z],[x,y,z+f*5],r,r,c,10);b.orb(x,y,z+f*6,r*.447,r*.417,r*.386,paper,6,3)
}
export function ring(b,center,r,outer,inside,n=20,t=2){
   const [x,y,z]=center;
   for(let i=0;i<n;i++){
      let p=(j,d,a=0)=>[x+cos(j*tau/n)*d,y+sin(j*tau/n)*d,z+a*Math.sign(z)];
      b.quad(p(i,r),p(i+1,r),p(i+1,r-t,1),p(i,r-t,1),outer);
      if(inside)b.tri([x,y,z+Math.sign(z)*1.9],p(i,r-t,1),p(i+1,r-t,1),inside)
   }
}
function bodice(b,cut){
   const factor=thick[cut],puffy=cut===1||cut===7;
   const body=[
     [968,169,122,3],[989,181,133,5],[1011,185,132,4],[1046,puffy?207:189,139,6],
     [1087,puffy?218:186,136,5],[1124,194,132,4],[1196,190,134,0],[1277,195,139,-3],
     [1344,207,147,-3],[1393,218,143,-3],[1426,204,134],[1446,182,117,1],[1466,137,96],[1479,84,83]
   ].map(([y,w,d,z])=>[y,w*factor,d*factor,z]);
   const bias=(puffy?3.94:1.763);
   b.feel(check(cut));
   const s=b.form(0,cut===3||cut===8?ink:main,body,.794,36,([x,y,z],a)=>{
       const v=sin(7*a-.047*y)*max(.03,1-abs(1094-y)/138);
       return [x+bias*v,y+bias*.73*sin(3*a-y*.057),z+bias*v*sin(8*a)]
   });
   b.feel(0);return s
}
const bib=(b,surf)=>{
   const stripe=(s,list,k,w,back=false,d=10)=>b.line(list.map(([x,y,v=d])=>surf.xy(x*s,y,back,v)),w,k);
   const draw=(s,pts,k,z=5,back=false,n=9,m=5,rect=null)=>b.patch(surf,pts.map(([x,y,v])=>v==null?[x*s,y]:[x*s,y,v]),k,z,back,n,m,rect);
   const seamLine=(s,z=12,c=paper)=>stripe(s,[[138,1431,z],[163,1364,z],[171,1252,z],[147,1164,z],[162,1084,z],[129,1027,z]],c,2.5);
   return {stripe,draw,seamLine}
};
function buckle(b,y,trim,broad=false){
   const {form,band,box}=b;
   let z=broad?159:149;
   const belt=form(0,rubber,[[y-25,188,z,4],[y+25,191,z+1,4]],.72,26);
   band(belt,trim,y-23,y-18,3,26);
   band(belt,seam,y+16,y+21,3,26);
   for(let s of [-1,1]){
     for(let [u,f] of [[84,.93],[148,.727]]){
        let a=u*s;
        box(a,y,-z*f,10,31,8,leather);
        box(a,y,-z*f-6,6,18,5,brass)
     }
   }
   b.feel(4);
   box(0,y,-z-3,39,24,9,trim);box(0,y,-z-12,34,19,5,rubber);box(0,y,-z-15,19,8,4,metal);
   b.feel(0)
}
function harness(b,surf,k,back){
   const {stripe}=bib(b,surf);
   for(let s of [-1,1]){
      const path=[[121,1037],[139,1118],[151,1211],[158,1324],[143,1408],[111,1459]];
      stripe(s,path,k,18.8,back,10);
      stripe(s,path,brass,2.21,back,28);
      let [x,y,z]=surf.xy(s*144,1375,back,34);
      b.box(x,y,z,28,21,7,rubber);b.box(x,y,z+(back?9:-9),21,14,6,k);
      b.box(x,y,z+(back?14:-14),18,4,4,brass)
   }
}
function stand(b,c,hem,pad=0){
   const {form,band}=b;
   const neck=form(0,c,[[1436,119+pad,106+pad],[1484,99+pad,97+pad,-2],[1518,94+pad,91+pad,-3],[1523,94+pad,91+pad,-3]],.819,28);
   band(neck,hem,1508,1517,4,28);band(neck,hem,1519,1524,5,28)
}
function pilot(b,surf){
   const {patch,form,band,orb,box,line}=b;
   const {draw,stripe}=bib(b,surf);
   harness(b,surf,leather,true);
   let waistband=form(0,leather,[[956,182,129],[975,198,141],[1019,202,143]],.744,26);
   for(let j=0;j<5;j++)band(waistband,j%2?dim:shade,965+11*j,970+11*j,2,26);
   for(let s of [-1,1]){
      draw(s,[[4,1453],[160,1446],[204,1379],[7,1313]],sun);
      draw(s,[[4,1308],[206,1375],[191,1343],[5,1291]],ink,8);
      stripe(s,[[8,1297],[78,1317],[193,1353]],pale,2.5,false,13);
      draw(s,[[38,1241],[162,1273],[161,1032],[36,1046]],shade,7);
      draw(s,[[45,1224],[154,1257],[151,1043],[47,1054]],main,11);
      draw(s,[[36,1241],[164,1273],[158,1207],[109,1179]],leather,15);
      let [x,y,z]=surf.xy(123*s,1219,false,19);button(b,x,y,z,9);
      stripe(s,[[54,1082],[131,1117],[148,1206]],paper,1.52,false,16);
      stripe(s,[[7,1009],[7,1156],[7,1252],[7,1392],[7,1476]],leather,7.3,false,11);
      stripe(s,[[5,1004],[5,1107],[5,1201],[5,1322],[5,1441],[5,1477]],brass,2.32,false,19);
      for(let i=0;i<4;i++)box(s*93,1357+i*7,-153,38-i*3,2,5,i===2?brass:ink);
      // A flared shearling collar made of separate cuff rolls.
      const collar=[[54,1362,-161],[94,1408,-166],[133,1458,-112],[128,1473,-39],[129,1481,42],[88,1492,109],[0,1492,136]].map(([x,y,z])=>[x*s,y,z]);
      line(collar,[18,26,54,53,55,46,46],leather,[0,1,0],10);
      for(let i=0;i<collar.length-1;i++)for(let j=0;j<3;j++){
         let [x,y,z]=mix(collar[i],collar[i+1],j/3);
         let d=(i===0?16+j*4:i===1?31+j*8:49)+2*sin(i*75+j);
         orb(x,y+12,z,d,d*.881,d, i<2?paper:i%2?snow:paper,9,6)
      }
      line([[s*71,1439,-104],[s*118,1468,-53],[s*107,1496,15],[s*93,1498,73]],12,pearl)
   }
   patch(surf,[[-121,1379],[120,1379],[119,1126],[-121,1126]],leather,8,true,13,11);
   patch(surf,[[-115,1371],[113,1371],[111,1131],[-115,1131]],0xffffff,12,true,12,10,[519,4,498,495]);
   crossBadge(b,91,1362,-165,paper,18);
   form(0,ink,[[1454,82,82,1],[1511,86,83]],.808,20)
}

function springCoat(b,surf){
   const {orb,line,form,band}=b;
   const {stripe,draw}=bib(b,surf);
   stand(b,ink,brass,-3);
   draw(1,[[-125,1446],[-29,1468],[102,1206],[87,1161]],ink,8);
   draw(1,[[41,1466],[155,1427],[120,1248],[48,1093]],sun,8);
   stripe(1,[[-100,1447],[-44,1385],[2,1327],[77,1253],[151,1164],[171,1139]],ink,10.35,false,15);
   stripe(1,[[-100,1447],[-44,1385],[2,1327],[77,1253],[151,1164],[171,1139]],brass,2.4,false,26);
   const knot=(dx,y,w)=>{
      let side=(u,v,d)=>surf.xy(dx+u*w,y+v*w,false,d);
      for(let s of [-1,1]){
         line([side(s*2,-2,29),side(s*16,5,28),side(s*29,14,29),side(s*34,19,29),side(s*39,12,28),side(s*29,5,28),side(s*2,3,29)],3.17,ink,[0,0,1]);
         orb(...side(s*3,1,33),6,6,7,brass,8,4);
         line([side(s*4,0,31),side(s*9,-6,29),side(s*22,-10,28),side(s*30,-4,20)],2.7,brass)
      }
   };
   knot(-63,1409,1);knot(4,1323,1.02);knot(84,1247,.87);knot(139,1179,.58);
   for(let s of [-1,1]){
      draw(s,[[140,1395],[195,1389],[172,1076],[116,1066]],shade,4,true);
      stripe(s,[[130,1405],[179,1364],[160,1255],[119,1104]],brass,3.73,true,9)
   }
   const corset=form(0,ink,[[974,183,133,2],[1022,196,142,2],[1088,188,136,3]],.69,28);
   for(let [y,h,k] of [[979,8,brass],[991,3,metal],[1032,29,shade],[1073,6,brass],[1085,4,sun]])band(corset,k,y,y+h,4,28,4);
   ring(b,[31,1037,-148],40,brass,ink,24,6);ring(b,[31,1037,-157],28,0x42b79d,paper,24,8);
   blossom(b,[32,1037,-161],20,0x3a9479,ink,-1);
   line([[51,1022,-163],[89,959,-158],[116,894,-141]],5,brass);
   orb(121,875,-144,15,19,15,0x83d6b0,10,6);
   for(let j=0;j<7;j++)line([[121,863,-143],[122,842,-141],[101+j*8,759+4*sin(j*17),-149]],4,j%3?wine:brass);
   // Magnolia branch across the shoulder blade, drawn on the fitted surface.
   stripe(1,[[-142,1109],[-113,1174],[-44,1204],[18,1294],[88,1341],[101,1387]],[9,8,7,6,4,2],dim,true,15);
   stripe(1,[[-63,1195],[-28,1276],[-72,1334],[-67,1371]],[6,5,4,2],ink,true,23);
   stripe(1,[[11,1294],[38,1309],[62,1312],[127,1296]],[7,6,4,2],ink,true,23);
   for(let [x,y,r] of [[-66,1368,33],[-43,1266,23],[81,1355,42],[1,1308,44],[94,1301,32],[-98,1187,24],[-14,1214,26],[-34,1136,15]]){
       let o=surf.xy(x,y,true,35);blossom(b,o,r,ink,brass);
   }
   line([[-146,1364,-92],[-138,1315,-112],[-108,1252,-138],[-91,1139,-139]],4.17,brass);
   blossom(b,[-106,1277,-147],42,ink,brass,-1);
   blossom(b,[-128,1329,-134],23,shade,brass,-1)
}
function nightShell(b,surf){
   const {lattice,box}=b,{draw,stripe}=bib(b,surf);
   for(let s of [-1,1]){
      b.feel(7);
      draw(s,[[0,1368],[211,1412],[180,1122],[16,1005]],main,5);
      draw(s,[[0,1442],[195,1413],[194,1098],[4,1032]],main,6,true);
      draw(s,[[88,1341],[198,1364],[159,1134],[52,1054]],shade,12,true);
      b.feel(0);
      draw(s,[[33,1365],[112,1378],[118,1316],[34,1256]],ink,12);
      draw(s,[[12,1138],[185,1294],[179,1243],[10,1053]],rubber,16);
      stripe(s,[[172,1281],[131,1247],[73,1197],[51,1179]],pale,3.56,false,24);
      for(let j=0;j<7;j++){
         const y=1193+9*j,x=67+12*j;
         const [xx,,z]=surf.xy(s*x,y,false,32);
         box(xx,y,z,3,9,4,j===3||j===6?light:seam)
      }
      for(let j=0;j<2;j++){
         stripe(s,[[24,1067+13*j],[63,1088+15*j],[139,1174+10*j],[189,1291+12*j]],j?ink:light,5.4,true,21)
      }
      b.feel(5);
      stripe(s,[[7,1364],[6,1306],[8,1244],[7,1162],[6,1120],[6,1031],[6,974]],light,3.71,false,28);
      stripe(s,[[11,1319],[11,1239],[11,1179],[11,1092],[11,1036]],light,2.99,true,21);
      b.feel(0)
   }
   // A collapsed hood gathered into a ring and an asymmetric storm flap.
   const ridge=(a,t,d=0)=>{
      let step=sin(PI*t),f=max(0,cos(a)),back=max(0,-cos(a));
      return [(103+23*t+52*step+d)*sin(a),1411+t*158+back*56*(.5+t)-f*62+13*sin(5*a+1)*step,
          -cos(a)*(144+26*step+32*t+d)+29*back*step+6]
   };
   b.feel(7);lattice(42,14,(u,v)=>ridge(tau*u,v),main,null,undefined,true);
   b.feel(0);lattice(42,12,(u,v)=>ridge(tau*u,v,-7),rubber,null,undefined,true);
   for(let [f,g,c,d] of [[.274,.329,brass,4],[.82,.962,ink,5],[.942,.977,light,7],[.991,1,paper,6]]){
      lattice(42,2,(u,v)=>ridge(tau*u,f+(g-f)*v,d),c,null,undefined,true)
   }
   lattice(42,1,(u,v)=>ridge(tau*u,1,5-v*13),shade,null,undefined,true);
   for(let s of [-1,1]){
      const cap=(u,v,d=0)=>{
         let a=.656+u*.736;
         return [s*(127+124*v+d)*sin(a),1464-v*(s===1?119:86)+34*sin(a*1.8),-(158+171*v+d)*cos(a)+17]
      };
      b.feel(7);lattice(12,5,(u,v)=>cap(u,v),main);
      b.feel(5);lattice(12,2,(u,v)=>cap(u,.917+v*.046,5),light);b.feel(0)
   }
   buckle(b,992,brass)
}
function sailor(b,surf){
   const {stripe,draw}=bib(b,surf);
   b.form(0,paper,[[1411,137,99],[1468,104,93],[1488,86,88]],.84,23);
   for(let s of [-1,1]){
      draw(s,[[0,1459],[163,1447],[96,1347],[0,1191]],ink,11);
      draw(s,[[0,1466],[84,1457],[41,1362],[0,1296]],paper,16);
      draw(s,[[0,1444],[143,1452],[168,1193],[0,1205]],ink,11,true);
      for(let j=0;j<3;j++){
         let q=11*j;
         stripe(s,[[150-q,1454],[119-q,1383],[77-q*.49,1327],[10,1229+q]],paper,2.897,false,21);
         stripe(s,[[0,1223+q],[81,1218+q],[145-q,1214+q],[136-q,1302],[137-q,1379],[124-q,1451]],paper,2.946,true,21)
      }
      let knot=[[s*117,1468,-63],[s*81,1412,-121],[s*41,1332,-168],[s*11,1241,-162]];
      b.line(knot,[23,21,18,16],brass,[0,0,1],7);
      const tie=(u,v)=>[s*(12+v*69+(u-.5)*(19+18*v)),1248-134*v+19*u,-165-32*sin(PI*v)+v*3];
      b.lattice(6,11,tie,brass);
      b.lattice(6,1,(u,v)=>tie(u,.856+.038*v).map((q,j)=>q-(j===2?2:0)),paper);
      draw(s,[[52,1123],[141,1146],[138,1132],[51,1109]],ink,12);
      stripe(s,[[138,1149],[66,1128]],brass,3.241,false,19)
   }
   b.orb(0,1246,-177,29,26,18,brass,12,7);
   let band=b.form(0,ink,[[951,186,137],[978,190,138],[1028,197,144],[1054,190,142]],.789,28);
   b.band(band,rubber,974,1028,5,28);
   b.band(band,paper,982,988,7,28);
   b.box(0,1008,-146,29,18,6,0xfeb24e);
   ring(b,[0,1298,171],27,brass,ink,24,5);
   b.bar([0,1361,177],[0,1248,177],6,7,paper);
   b.bar([-39,1331,177],[39,1331,177],6,6,paper);
   b.line([[-53,1284,173],[-42,1263,173],[-23,1248,173],[0,1239,173],[23,1248,173],[42,1263,173],[53,1284,173]],6.152,paper);
   b.orb(0,1364,178,11,11,8,brass,8,6)
}

function trench(b,surf){
   const {stripe,draw}=bib(b,surf);
   b.form(0,paper,[[1398,116,105,2],[1440,108,96,-6],[1511,89,85]],.867,23);
   draw(1,[[-111,1458],[96,1456],[10,1167],[-13,1167]],paper,11);
   draw(1,[[-13,1444],[17,1444],[32,1204],[0,1184]],ink,17);
   b.orb(3,1442,-131,23,25,21,ink,10,6);
   const collar=b.form(0,shade,[[1422,180,132],[1446,158,109],[1517,133,109,11],[1564,142,124,18]],.814,26,([x,y,z],a)=>[x,y-max(0,cos(a))*133,z]);
   b.band(collar,ink,1549,1563,3,22);
   for(let s of [-1,1]){
       b.feel(8);
       draw(s,[[3,1112],[21,1294],[139,1410],[173,1391]],shade,17);
       draw(s,[[38,1301],[36,1453],[98,1467],[153,1399]],sun,24);
       draw(s,[[118,1457],[210,1410],[204,1242],[138,1227]],shade,13);
       draw(s,[[0,1475],[186,1439],[192,1233],[0,1261]],shade,15,true);
       b.feel(0);
       stripe(s,[[102,1462],[146,1416],[49,1357]],pearl,2.53,false,29);
       stripe(s,[[174,1388],[126,1283],[65,1184],[11,1121]],dim,2.84,false,21);
       stripe(s,[[0,1261],[78,1249],[144,1237],[192,1233]],rubber,3.9,true,24);
       for(let j=0;j<3;j++){
          let o=surf.xy(72*s,1117+76*j,false,26);
          button(b,...o,11,dim)
       }
       button(b,...surf.xy(158*s,1266,true,19),9.6,brass);
       b.box(149*s,1453,3,48,10,48,ink);button(b,s*133,1460,-47,8);
       for(let j=0;j<2;j++)b.box(s*(143+17*j),1463,4,4,2,45,brass)
   }
   b.line([[-99,1443,-102],[-121,1328,-151],[-105,1178,-162],[-59,1105,-142],[-16,1157,-154]],2.529,brass);
   ring(b,[-85,1097,-164],27,brass,paper,20,5);
   b.bar([-85,1097,-170],[-78,1114,-170],2,2,ink);
   b.bar([-85,1097,-171],[-96,1103,-171],1.61,2,ink);
   buckle(b,1038,ink,true)
}
function opera(b,surf){
   const {draw,stripe}=bib(b,surf);
   stand(b,wine,brass,7);
   const tassel=(x,y,z,h)=>{
      b.orb(x,y,z,10,13,10,brass,8,5);
      for(let i=0;i<6;i++){
         let a=i*PI/3;
         b.bar([x+4*cos(a),y-8,z+3*sin(a)],[x+13*cos(a),y-h+3*cos(a*3),z+12*sin(a)],3.6,3.4,i%2?main:pale,5)
      }
   };
   for(let s of [-1,1]){
      draw(s,[[0,1444],[167,1423],[204,1323],[17,1189]],ink,16,true);
      draw(s,[[0,1464],[152,1438],[182,1322],[28,1167]],ink,12);
      for(let back of [false,true]){
         stripe(s,[[10,1387],[88,1403],[161,1425],[171,1352],[129,1297],[31,1233]],brass,6.6,back,29);
         stripe(s,[[0,1283],[83,1321],[117,1359],[91,1395]],pale,3.831,back,37)
      }
      // Two side flaps overlap like scales.
      for(let i=0;i<4;i++){
         let x=129-7*i,h=1260-i*47;
         b.feel(4);
         draw(s,[[x-29,h+9],[x+56,h+54],[x+56,h+11],[x,h-43]],i%2?brass:shade,21-i);
         stripe(s,[[x+5,h-39],[x+41,h-13],[x+58,h+8]],brass,4.3,false,29-i);
         button(b,...surf.xy(s*x,h,false,29),6,paper)
      }
      b.feel(0);
      tassel(147*s,1124,-108,136)
   }
   for(let s of [-1,1]){
      let d=s*173;
      b.feel(4);ring(b,[0,1243,d],93,brass,dim,28,9);
      ring(b,[0,1243,d+s*6],79,paper,ink,23,3);
      ring(b,[0,1243,d+s*14],68,brass,main,29,5);
      for(let j=0;j<16;j++)button(b,85*cos(j*tau/16),1243+85*sin(j*tau/16),d+s*8,4.84,paper);
      blossom(b,[0,1243,d+s*24],58,brass,paper,s);
      b.feel(5);b.orb(0,1243,d+s*34,12,14,9,light,11,5)
   }
   b.feel(0);
   b.form(0,dim,[[971,194,151],[1011,201,158],[1083,193,142]],.762,28);
   for(let i=0;i<17;i++){
      let a=tau*i/17,x=sin(a),z=-cos(a);
      b.bar([208*x,1053,164*z],[203*x,985,158*z],[29,24],10,brass,6,[x,0,z]);
      b.orb(211*x,1017,169*z,12,21,12,i%3?ink:light,8,5)
   }
}
function varsity(b,surf){
   let {draw,stripe}=bib(b,surf);
   let waist=b.form(0,ink,[[941,176,128,5],[973,197,146,5],[1016,205,152,4]],.812,30);
   for(let y of [957,969,981,1002])b.band(waist,y===969?brass:paper,y,y+7,4,29);
   const neck=b.form(0,ink,[[1446,146,99],[1461,119,96],[1491,106,95],[1516,101,95]],.85,26);
   for(let j of [0,1,2])b.band(neck,j===1?brass:paper,1466+13*j,1471+13*j,2.72,26);
   for(let s of [-1,1]){
      stripe(s,[[12,1010],[15,1144],[14,1209],[14,1334],[17,1443],[16,1473]],paper,2.98,false,13);
      stripe(s,[[132,1211],[108,1159],[82,1099]],ink,12.419);
      stripe(s,[[132,1211],[108,1159],[82,1099]],paper,5.549,false,24);
      stripe(s,[[158,1442],[179,1394],[197,1314],[183,1244],[164,1181]],paper,5.13,true,11);
      draw(s,[[137,1423],[173,1409],[177,1268],[132,1312]],shade,6,true)
   }
   for(let j=0;j<7;j++)button(b,...surf.xy(1,1033+64*j,false,16),9.58,paper);
   draw(1,[[-133,1409],[128,1409],[119,1127],[-124,1127]],0xffffff,13,true,18,14,[519,4,498,495]);
   draw(1,[[-129,1397],[-47,1401],[-37,1304],[-123,1304]],0xffffff,13,false,11,11,[748,523,-229,229]);
   crossBadge(b,87,1371,-156,paper,35.459);
   for(let j=0;j<3;j++)b.box(81,1308+j*8,-154,19+j*6,2.81,4,j===0?paper:brass)
}
function ceramic(b,surf){
   const {stripe,draw}=bib(b,surf);
   stand(b,ink,light,7);
   b.feel(9);
   for(let s of [-1,1]){
      for(let back of [false,true]){
         draw(s,[[18,1447],[176,1451],[201,1349],[51,1280]],main,19,back);
         draw(s,[[49,1332],[194,1384],[170,1261],[42,1185]],shade,14,back);
         draw(s,[[68,1451],[112,1464],[144,1386],[107,1366]],seam,26,back);
         draw(s,[[153,1235],[177,1266],[171,1114],[131,1052]],main,16,back);
         for(let j=0;j<3;j++){
            let h=1256-63*j;
            draw(s,[[6,h-59],[111,h-23],[143,h-74],[7,h-107]],j%2?shade:main,17-j,back)
         }
         stripe(s,[[19,1418],[56,1313],[179,1356]],ink,6.086,back,33);
         stripe(s,[[11,1274],[65,1238],[98,1259]],brass,7.235,back,25);
         stripe(s,[[150,1162],[132,1119],[111,1079],[157,1056]],ink,8.27,back,22);
         b.feel(5);
         stripe(s,[[75,1346],[164,1379],[182,1405]],light,4.981,back,36);
         b.feel(9)
      }
   }
   for(let side of [-1,1]){
      ring(b,[0,1311,side*177],42,seam,rubber,12,9);
      ring(b,[0,1311,side*185],31,brass,ink,12,7);
      b.feel(5);
      ring(b,[0,1311,side*193],19,light,light,6,3);
      b.feel(9)
   }
   buckle(b,992,shade);
   b.feel(0)
}
export function newCoat(b,hip,spine,cut,lead){
   b.bind(hip);b.feel(0);
   b.form(0,ink,[[817,119,81,5],[841,162,101,6],[896,177,113,5],[981,171,113,0],[1010,159,106]],.84,24);
   b.form(0,rubber,[[909,177,114,4],[955,187,127,6],[984,178,133]],.741,23);
   b.bind(spine);b.feel(1);
   b.form(0,lead?0xf8b489:0xf1a372,[[1433,64,72,0],[1510,58,65,-5],[1581,58,65,-14],[1593,68,64,-18]],.846,22);
   b.feel(0);
   const surf=bodice(b,cut);
   [null,pilot,springCoat,nightShell,sailor,trench,opera,varsity,ceramic][cut](b,surf);
   b.feel(0);b.orb(-104,1491,124,39,28,37,shade,10,6)
}

// The different outfits share the same cable reel and hand rig, but have
// different line, weight and shape all the way from the shoulder to the cuff.
export function newSleeve(b,s,upper,elbow,id){
   const x=209*s,{form,orb,line,feel,bar,lattice,band}=b;
   const silk=id===2,flight=id===1,cape=id===3,court=id===6,sport=id===7,exo=id===8;
   const p=(a,y,z)=>[x+a*s,y,z];
   b.bind(upper);feel(silk||id===5||cape?check(id):0);
   const w=[0,1.095,.928,1.063,.973,1.081,.951,1.124,.903][id];
   const sleeve=form(x,sport?paper:exo||court?ink:main,
      [[1044,53,58,1],[1076,64,67,2],[1094,71,75,0],[1119,74,81,-1],
       [1133,76,81,4],[1158,71,77,-1],[1182,76,82,0],[1199,69,79,1],[1241,78,82,0],
       [1308,82,90,0],[1375,85,98,0],[1413,79,94,1,-5*s],[1449,59,74,0,-15*s],
       [1466,27,41,1,-21*s]].map(([y,r,d,a,q])=>[y,r*w,d*w,a,q]),.888,22,
      ([a,y,z],u)=>[a+2.16*sin(y*.047+u*4),y+5.52*cos(u*3+y*.041),z+2.11*sin(y*.042+u*4)]);
   feel(0);
   const seam=(a,tint,d=3,r=2.34)=>line([1098,1119,1144,1181,1219,1271,1342,1391,1413,1449].map((y,i)=>sleeve(y,s*(a+.039*sin(.611*i)),d)),r,tint,[1,0,0]);
   const badge=(y=1346,span=91,d=9)=>lattice(10,8,(u,v)=>sleeve(y-v*span,(1.014+u*1.16)*s,d),0xffffff,(_,u,v)=>[519+(s>0?1-u:u)*229,523+v*229]);
   if(flight){
      seam(2.13,leather,4,4.24);seam(.912,brass);
      for(let [y,h,col] of [[1198,110,leather],[1211,9,brass],[1298,5,paper]])band(sleeve,col,y,y+h,6,20,s*13);
      if(s<0)badge(1314,89,13);
      else{
         b.form(x+s*85,shade,[[1194,18,49],[1204,28,52],[1334,29,54],[1346,21,46]],.36,12);
         for(let j=0;j<3;j++){
            let z=28-29*j;
            bar(p(112,1223,z),p(111,1332,z),8.6,8.4,j===1?ink:brass,8);
            bar(p(112,1229,z),p(117,1291,z),9.71,11.54,dim,6)
         }
      }
   }else if(silk){
      seam(.934,ink);seam(1.143,brass);
      for(let [y,h,d,c] of [[1091,27,4,ink],[1122,6,5,brass],[1411,11,6,ink]])band(sleeve,c,y,y+h,d,24,-11*s);
      for(let j=0;j<2;j++)line([[1117,1.46],[1168,1.44],[1242,1.511],[1335,1.612],[1374,1.85],[1422,2.04]].map(([y,a])=>sleeve(y,(a+j*.113)*s,6)),[1,3,3,2.8,3.4,1],j?brass:ink,[1,0,0]);
      for(let i=0;i<3;i++)blossom(b,sleeve(1204+i*51,.64*s,6),22-i*3,ink,brass,-1)
   }else if(cape){
      for(let [y,h,d,c] of [[1151,48,5,ink],[1138,12,5,brass],[1376,31,6,ink],[1382,7,8,light]])band(sleeve,c,y,y+h,d,23,-s*24);
      feel(5);seam(.63,light,5,4);seam(2.513,light,4,3.1);
      lattice(10,5,(u,v)=>sleeve(1246+v*78-27*u,(1.21+.778*u)*s,7),brass);feel(0);
      badge(1308,66,9)
   }else if(id===4){
      seam(2.111,ink,3,1.78);
      for(let [i,c] of [ink,paper,ink].entries())band(sleeve,c,1111+i*19,1130+i*19,6,21,8*s);
      badge(1327,99)
   }else if(id===5){
      seam(1.689,ink,3,2.23);
      bar(p(-94,1454,-8),p(43,1446,-5),8,35,ink,4);
      bar(p(-94,1458,-8),p(43,1450,-5),7,30,main,4);
      bar(p(-36,1457,0),p(-37,1466,0),11,11,brass,12);
      band(sleeve,ink,1112,1144,5,22,s*-18);band(sleeve,brass,1118,1121,7,22,s*-18)
   }else if(court){
      // Flared opera shoulder guards, brass scales and alternating tassels.
      feel(4);
      for(let i=0;i<3;i++){
         let y=1258+i*57,a=94+i*9;
         let plate=form(x+s*(4+8*i),i===1?dim:main,[[y,a,101],[y+21,a-2,97],[y+51,a-11,94],[y+72,a-21,84]],.734,18,
              ([v,h,d],u)=>[v,h+(12+i*10)*s*sin(u)+7*cos(5*u),d]);
         band(plate,brass,y+1,y+16,4,20);
         band(plate,paper,y+22,y+27,4,20)
      }
      for(let j=0;j<4;j++){
         let z=-55+j*36;
         let a=86-abs(j-1.5)*7;
         orb(...p(a,1278,z),10,10,9,brass,9,5);
         bar(p(a,1269,z),p(a+9,1189+(j%2)*16,z),[6,14],[6,12],j%2?brass:main,7)
      }
      line([p(-43,1463,-4),p(21,1479,2),p(116,1527,7)],[46,48,2],brass,[0,0,1],8,[54,71,2]);
      feel(0);blossom(b,p(7,1377,-109),49,paper,brass,-1)
   }else if(sport){
      seam(.632,ink,3,2.02);seam(2.56,brass,3);
      for(let j=0;j<4;j++)band(sleeve,[brass,main,main,brass][j],1161+j*17,1171+j*17,6,22,6*s);
      badge(1385,121,10)
   }else if(exo){
      feel(9);
      const plate=form(x+s*18,main,[[1271,93,102],[1307,108,124],[1383,110,122],
         [1434,86,110,0,-9*s],[1468,37,71,5,-28*s]],.537,18,([a,y,z],u)=>[a,y+16*s*sin(u),z]);
      band(plate,ink,1288,1311,4,20);
      feel(5);band(plate,light,1295,1302,6,20);
      bar(p(94,1365,0),p(138,1364,0),42,42,ink,9);
      bar(p(139,1365,0),p(141,1365,0),28,28,light,9);
      bar(p(141,1365,0),p(144,1365,0),21,21,ink,8);
      feel(9);
      for(let z of [-1,1])line([p(17,1289,z*93),p(31,1193,z*88),p(9,1121,z*81)],[26,38,15],main,[1,0,0],6,[9,12,6]);
      feel(0)
   }
   b.bind(elbow);feel(check(id));
   let broad=silk?1.36:id===4?1.07:1;
   let arm=form(x,sport?paper:exo||court?ink:main,[[810,43,53,1],[843,47,56,0],[862,55,62,1],
       [889,52,58,0],[907,61*broad,66*broad,1],[931,66*broad,74*broad,2],[947,61*broad,68*broad,1],
       [969,67*broad,76*broad,3],[1029,72*broad,82*broad,3],[1062,76,81,0],[1098,67,73,1],[1135,45,52]],.831,21,
       ([a,y,z],u)=>[a+2.16*sin(y*.061+u*4),y+3.27*cos(u*3+y*.034),z]);
   feel(0);
   let cuff=flight?paper:id===5?main:exo?main:ink;
   if(silk){
      const drop=form(x,main,[[904,76,82,34],[927,105,128,49],[969,107,119,44],[1018,87,99,28],[1079,71,80,11]],.814,23,
      ([a,y,z],theta)=>[a,y+32*cos(theta),z]);
      band(drop,ink,921,949,4,24);
      band(drop,brass,950,956,5,24)
   }
   for(let [y,h,d,c] of [[822,31,6,ink],[854,55,5,cuff],[906,6,6,brass],[846,6,6,brass]])band(arm,c,y,y+h,d,21,s*9);
   if(court||exo||cape){
      feel(court?4:check(id));
      for(let i=0;i<3;i++){
         let y=926+i*39,d=8+i*4;
         let part=form(x,i===1&&court?shade:main,[[y,65+d,69+d],[y+43,68+d,76+d]],.615,16);
         band(part,ink,y,y+10,3,18);
         feel(exo||cape?5:4);band(part,court?brass:light,y+8,y+14,5,18)
      }
      feel(0)
   }else if(id===4||sport){
      for(let j=0;j<3;j++)band(arm,[paper,brass,paper][j],858+j*16,865+j*16,9,22,9*s)
   }else if(id===5){
      band(arm,ink,955,982,11,24,s*-5);
      button(b,...arm(968,-s*.78,12),11,brass)
   }
   feel(0)
}


// Side stripes and seams continue across the articulated knee. A second
// profiled shell keeps the folds of the fabric clear of the toe during IK.
export function newTrousers(b,s,[thigh,knee,foot],id){
   const {form,band,orb,bar,line,feel}=b,x=s*96;
   const p=(u,h,d)=>[x+u*s,h,d];
   const silk=id===2,flight=id===1,wet=id===3,bell=id===4,cinema=id===5,court=id===6,sport=id===7,exo=id===8;
   const scale=[0,1.063,.966,1.073,1.035,1.043,1.148,.966,.979][id];
   const w=[0,1.064,1.098,1.123,1.219,1.103,1.139,.965,.911][id];
   b.bind(thigh);
   const fold=([a,y,z],theta)=>[a+2.17*sin(5*theta+.057*y),y+6.13*cos(theta*3+.031*y),z+2.31*cos(theta*7+.032*y)];
   let leg=form(x,ink,[[437,47*w,53*w,-3],[454,62*w,66*w,-3],[482,69*w,73*w,-4],
     [499,66*w,73*w,-3],[518,71*w,77*w],[534,67*w,72*w],[558,73*w,78*w,3],
     [590,76*w,82*w],[634,79*scale,91*scale],[741,88*scale,99*scale,3],
     [806,92*scale,110*scale,7],[865,91*scale,114*scale,9],[929,87*scale,106,7],[948,71,94]],.826,22,fold);
   if(court){
      let cuff=form(x,ink,[[426,71,87],[449,97,111],[508,111,126],[567,100,121],[631,90,108]],.789,20,fold);
      band(cuff,brass,448,463,6,22);band(cuff,main,464,486,6,22)
   }
   let stripe=(q,list,a,c,d,r)=>line(list.map(y=>q(y,s*a,d)),r,c,[0,0,1]);
   let ys=[460,483,510,535,558,594,665,737,810,872];
   for(let [a,c,r] of sport?[[1.472,main,10.2],[1.27,paper,2.78],[1.644,brass,2.68]]:
      bell?[[1.4,paper,2.8],[1.551,paper,2.8]]:
      silk?[[1.1,brass,2.45],[1.214,paper,1.92]]:
      cinema?[[1.22,seam,2.47],[0,lapel,3.6]]:[[1.221,lapel,3.312]])
      stripe(leg,ys,a,c,3.76,r);
   if(flight||wet){
      band(leg,rubber,581,623,8,21,s*21);
      band(leg,wet?light:brass,583,590,10,21,s*21);
      band(leg,lapel,791,817,4,21,-15*s);
      const pocket=form(x+87*s,wet?main:shade,[[624,14,54],[633,28,79],[782,23,81],[794,13,67]],.295,13);
      band(pocket,wet?ink:leather,739,784,9,14);
      band(pocket,wet?brass:paper,746,754,13,14);
      bar(p(125,738,-13),p(121,651,-13),11,13,ink,4);
      bar(p(130,752,-13),p(126,718,-13),10.83,11,brass,4);
      for(let j=0;j<2;j++)bar(p(122,658+j*17,6),p(121,658+j*17,51),1.861,3.724,j===1?main:paper,4,[0,1,0])
   }
   if(sport){
      band(leg,main,713,729,6,20,s*17);
      for(let j=0;j<3;j++)band(leg,[brass,paper,main][j],743+18*j,751+18*j,4,22,s*17)
   }
   if(exo){
      feel(9);
      const cover=form(x,main,[[564,64,78,-4],[598,86,94,-6],[689,96,109],[784,94,103,4],[822,84,93,2]],.649,16,([a,h,d],q)=>[a,h+24*s*sin(q),d]);
      band(cover,rubber,640,667,5,18);
      stripe(cover,[624,697,740,791],1.5,rubber,6,13);
      for(let h of [693,728,763])bar(p(88,h,1),p(103,h,1),11,13,ink,7);
      feel(5);band(cover,light,648,657,7,18);
      stripe(cover,[598,635,649,686,735,798],.617,light,6,4.71);
      feel(0)
   }
   b.bind(knee);
   if(bell||cinema){
      const lo=bell?92:84,width=bell?112:94;
      const hem=form(x,ink,[[lo,width,108,-8],[lo+24,width+3,106,-7],
          [lo+43,width-3,102,-4],[204,width-7,94,-1],[294,84,88,4],[371,82,88,3],[452,79,82,-1],
          [496,82,84,-3],[526,68,76,-1]],.862,24,([x,y,z],q)=>[x+3.5*sin(q*7+.007*y),
          y+1.6*cos(q*4)+Math.max(0,-z-32)*Math.max(0,180-y)*.004,z+2.75*cos(q*6+.008*y)]);
      if(bell){
         for(let y of [lo+23,lo+37])band(hem,paper,y,y+6.1,5,24);
         for(let a of [1.4,1.551])stripe(hem,[lo+10,lo+43,204,294,371,452,496],a,paper,3.427,2.8)
      }else{
         band(hem,lapel,lo+6,lo+45,5,22);
         stripe(hem,[lo+19,lo+43,204,294,371,452,496],0,lapel,4.72,3.82)
      }
   }else{
      const shin=form(x,ink,[[112,49,53,1],[160,55,58],[212,59,64,2],[243,55,62,7],[311,63,73,11],[357,71,77,9],
         [422,67,71,4],[478,68,72,-3],[493,72,72,-1],[524,54,66]],.86,20);
      if(sport){
         for(let [a,c,r] of [[1.472,main,8.76],[1.27,paper,2.78],[1.644,brass,2.68]])
            stripe(shin,[229,243,311,357,422,478],a,c,4,r);
         const sock=form(x,paper,[[139,57,61],[216,63,68],[236,64,68,3],[251,61,66,4]],.831,16);
         for(let i=0;i<3;i++)band(sock,i===1?brass:main,186+i*19,198+i*19,3,19)
      }else if(wet){
         feel(7);
         for(let [a,c] of [[141,ink],[198,brass],[246,main],[305,rubber],[408,main]])band(shin,c,a,a+36,6,20,s*11);
         feel(5);
         stripe(shin,[169,218,251,314,357,421,478],1.476,light,10,5);
         band(shin,light,421,429,9,20,s*11);feel(0)
      }else if(exo){
         feel(9);
         const sh=form(x,main,[[127,55,65],[198,62,71],[269,67,78,7],[374,83,93,10],
            [445,84,94],[482,76,83]],.702,16);
         band(sh,rubber,340,378,5,16,18*s);
         for(let s1 of [1,-1]){
            line([p(s1*31,408,-80),p(s1*43,362,-76),p(s1*27,231,-71),p(s1*15,169,-69)],[16,13,11,6],ink,[0,0,1],6,7)
         }
         form(x,shade,[[415,43,34,-63],[453,68,48,-66],[511,76,49,-65],[538,52,36,-62]],.579,9);
         feel(5);
         for(let j=0;j<3;j++)bar(p(-32,460+18*j,-116),p(32,462+18*j,-116),4,4,light,4);
         stripe(sh,[153,198,271,345,371,406],1.49,light,5,6.382);
         band(sh,light,352,361,8,16,18*s);feel(0)
      }else{
         const end=flight?326:court?447:377;
         const boot=form(x,flight?leather:court?main:rubber,[[103,56,63,-4],[143,61,66,1],[170,63,72],[197,58,66,3],
            [227,64,71,7],[end-58,74,83,8],[end-36,82,92,7],[end,79,90,6]],.834,20);
         band(boot,flight?paper:brass,end-54,end-7,5,23);
         if(flight){
            for(let j=0;j<5;j++){
               let h=144+j*26;
               bar(p(-31,h,-67),p(31,h+24,-69),3.4,4,paper,6);
               bar(p(31,h,-67),p(-31,h+24,-69),3.4,4,brass,6)
            }
            band(boot,ink,155,184,6,22,s*4);
            bar(p(62,164,2),p(71,164,2),18,23,brass,8)
         }else{
            band(boot,court?ink:main,end-45,end-23,8,23);
            for(let s1 of [-1,1]){
               line([p(s1*19,124,-67),p(s1*44,184,-52),p(s1*41,251,-63),p(s1*28,end-75,-79)],[2,5.56,3.56,1.24],brass)
            }
            blossom(b,p(0,end-102,-78),court?44:34,court?brass:main,court?paper:brass,-1);
            band(boot,brass,137,146,7,21);
            if(court)ring(b,p(0,188,-74),17,brass,ink,10,3)
         }
      }
   }
   b.bind(foot);
   if(wet||sport||exo)return false;
   const sole=(a)=>[a[0],a[1]+max(0,-a[2]-128)*(court?.323:.179),a[2]];
   const t=court?39:bell||silk?23:21;
   form(x,rubber,[[3,61,126,-47],[12,67,142,-51]],.726,22,sole);
   form(x,court||bell||silk?paper:leather,[[12,67,141,-51],[t+8,68,141,-52]],.712,22,sole);
   const upper=form(x,flight?leather:court?main:rubber,[[t+5,67,139,-51],[t+20,64,138,-52],
      [t+45,61,126,-45],[94,57,98,-24],[116,56,74,-7],[171,53,64,1]].sort((a,b)=>a[0]-b[0]),.85,22,sole);
   band(upper,court?brass:ink,t+8,t+17,4,24);
   if(court){
      line([p(0,73,-149),p(0,82,-183),p(0,101,-199),p(0,127,-203)],[52,41,22,3],main,[0,1,0],10,[23,22,17,2]);
      orb(...p(0,126,-202),15,12,14,brass,9,7)
   }else if(flight||cinema){
      for(let j=0;j<3;j++){
         let y=86+j*13,z=-117+j*17;
         bar(p(-27,y,z),p(28,y+12,z+13),3.2,3.2,cinema?leather:paper,5);
         bar(p(27,y,z),p(-27,y+12,z+13),3.4,3.4,cinema?leather:paper,5)
      }
      form(x,ink,[[37,57,56,-139],[59,56,56,-140],[77,36,44,-134]],.71,18,sole);
      bar(p(55,72,-118),p(62,69,3),2.464,3.1,brass,6,[0,1,0])
   }else{
      line([p(-57,68,-117),p(0,86,-119),p(57,68,-117)],5.5,main);
      band(upper,brass,118,128,4,20)
   }
   return true
}

// Split skirts are bound to two fans of articulated ribs, one per leg.
// Extra values returned by panel() carry their sheet coordinates into the
// skinning function. The same map is used for the brocade and all the piping.
export function makePanels(b,hip,id,lead){
   const panels=[];
   for(const s of [-1,1]){
      const pair=[];
      for(let k=0;k<2;k++){
         const rib=[];
         for(let i=0;i<5;i++)rib.push(b.bone(i?rib[i-1]:hip,(k?181:79)*s,963-117*i,k?-31:112));
         pair.push(rib)
      }
      panels.push(pair);
      if(![2,3,5,6].includes(id))continue;
      const silk=id===2,coat=id===5,opera=id===6;
      const len=silk?(s===1?581:496):coat?453:opera?338:354;
      const side=(silk?2.39:coat?2.551:opera?2.236:2.02);
      let width=lead?.922:1;
      const sheet=(u,v,z=0)=>{
         const a=.027+u*side-.014*v+v*(.045-.071*sin(PI*u));
         const fold=sin(u*8*PI+v*.52*s)*(.21+.79*v);
         const edge=17*abs(u-.41)+3.41*cos(u*PI*6);
         let h=986-(len-edge)*v+v*v*(opera?67*abs(sin((u+.06)*PI*2.9)):silk?68*u:coat?21:79*u);
         let w=width*(185+28*Math.min(1,4.86*v)+v*(silk?98:64))+z+13*fold;
         let d=width*(137+27*Math.min(1,5.67*v)+57*v)+z+16*fold;
         let x=s*(w*Math.pow(sin(a),.871)+v*v*(6+7*sin(u*8.41)));
         let back=(d*Math.sign(cos(a))*Math.pow(abs(cos(a)),.804))+8+v*22;
         return [x,h,back,u,v]
      };
      // Put all surfaces on the same cross rows so trim follows the folds.
      const rig=([x,h,z,u,v])=>{
         let q=max(0,Math.min(1,(u-.212)/.547));
         q=q*q*(3-2*q);
         const i=Math.min(4,max(0,Math.round((963-h)/117)));
         return [pair[0][i],pair[1][i],1-q]
      };
      const trim=(x1,x2,y1,y2,z,c,n=2,m=18)=>{
         b.lattice(n,m,(u,v)=>sheet(x1+(x2-x1)*u,y1+(y2-y1)*v,z),c,null,rig)
      };
      b.feel(check(id));trim(0,1,0,1,0,main,25,20);
      b.feel(0);
      let k=opera?brass:ink;
      trim(0,.026,0,1,4,k,2,20);trim(.936,1,0,1,5,k,2,20);
      trim(0,1,.884,1,4.6,k,25,4);
      trim(0,1,.912,.935,8,opera?main:brass,25,2);
      trim(.908,.921,0,.894,7,brass,1,20);
      if(silk||opera){
         trim(.051,.062,0,.901,5,brass,1,20);
         for(let j=0;j<3;j++){
            const x=.19+.258*j,y=.695+.063*cos(PI*j);
            const p=(a,r)=>sheet(x+.108*r*cos(a),y+.096*r*sin(a),9);
            for(let i=0;i<6;i++){
               const a=PI/3*i+.628*j;
               b.lattice(2,3,(u,v)=>p(a+(u-.5)*(.072+.55*sin(PI*v)),.081+v*.92),opera?brass:ink,null,rig)
            }
            trim(x-.018,x+.018,y-.019,y+.019,14,opera?paper:brass,2,2)
         }
         if(opera){
            trim(.36,.573,.033,.569,8,ink,8,12);
            trim(.417,.463,.033,.489,13,brass,3,11);
            trim(.517,.535,.033,.433,13,light,1,10)
         }
      }else if(id===3){
         b.feel(5);
         trim(.312,.371,.029,.913,7,light,3,17);trim(.389,.464,.029,.749,6,brass,3,16);
         trim(.969,.986,0,.91,11,light,1,20);
         trim(0,1,.965,.992,9,light,25,2)
      }else{
         trim(.127,.138,.04,.914,7,ink,1,20);trim(.839,.864,0,.914,7,shade,1,20);
         trim(.597,.748,.121,.425,8,shade,7,8);trim(.571,.776,.156,.227,12,ink,9,3)
      }
   }
   b.feel(0);return panels
}
