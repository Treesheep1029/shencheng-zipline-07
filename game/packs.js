import {tau} from './tailor';
import {blossom,crossBadge,ring,button} from './coatcraft';
const {sin,cos,PI,abs}=Math;
const main=-1,trim=-2,shade=-3,navy=-7,slate=-8,edge=-9,rubber=-10,signal=-11;
const paper=0xfff6e0,silver=0xc5b8b0,black=0x151128,leather=0x572a22,wood=0xa05d35,gold=0xfdb354,pink=0xf47e6b,
      red=0xe52a25,teal=0x0f6679,lapis=0x113897;
function straps(b,sling=false){
   const {line,box}=b;
   for(let s of [-1,1]){
      const path=[[s*91,1182,156],[s*127,1336,145],[s*149,1424,101],
         [s*147,1458,74],[s*143,1466,22],[s*138,1467,-42],[s*137,1446,-82],
         [s*133,1417,-123]];
      if(sling&&s<0)path[0]=[-137,1142,146];
      line(path,10,rubber,[s,0,0],8,19);
      line(path.map(([x,y,z])=>[x+s*13,y+4,z+10*Math.sign(z)]),2.893,trim,[s,0,0]);
      box(s*143,1440,88,21,12,9,trim);
      line([[s*112,1127,183],[s*158,1096,137],[s*169,1086,45]],[16,19,13],navy,[0,1,0])
   }
}
function postal(b){
   const {bar,box,feel,quad,line}=b;
   straps(b);
   const flap=(s,c,d,n)=>line([[-152*s,1333,281+d],[-96*s,1293,294+d],[0,1236,299+d]],n,c);
   box(0,1186,211,181,144,76,leather);
   box(0,1193,228,174,130,64,main);
   box(0,1191,273,152,113,23,shade);
   bar([-178,1309,214],[178,1309,214],43,76,leather,7);
   line([[-64,1333,213],[-48,1382,216],[0,1388,217],[48,1382,218],[66,1336,219]],13,wood,[0,0,1],8,22);
   box(0,1259,289,149,89,14,paper);
   for(let s of [-1,1]){
      flap(s,wood,8,5.734);flap(s,trim,13,2.36);
      box(s*144,1205,303,21,135,15,leather);
      box(s*143,1201,314,3,113,5,wood);
      box(s*142,1164,319,26,24,9,gold);
      box(s*142,1165,327,16,16,7,leather);
      box(s*142,1171,332,19,4,5,gold);
      box(s*176,1192,202,19,95,71,wood);
      bar([s*178,1189,202],[s*212,1189,202],31,31,leather,10);
      box(s*174,1298,201,17,17,81,leather);
      for(let j=0;j<5;j++){
         let x=s*24+j*23*s;
         quad([x-7,1321,309],[x+7,1321,309],[x+14,1333,309],[x,1333,309],j%2?lapis:red)
      }
   }
   feel(4);button(b,0,1232,307,29,red);
   crossBadge(b,0,1232,322,gold,22);
   quad([-95,1161,301],[95,1161,301],[95,1096,301],[-95,1096,301],0xffffff,[[519,781],[920,781],[920,917],[519,917]]);
   for(let i=-1;i<2;i++)box(i*36,1068,290,11,5,10,i?trim:paper)
}
export function camera(b,inHand=false){
   const {box,bar,feel,orb,line}=b;
   if(!inHand)straps(b,true);feel(4);
   box(0,1212,219,164,108,79,black);
   box(-12,1217,239,154,111,61,silver);
   box(0,1205,258,172,77,49,leather);
   box(0,1194,274,175,58,36,navy);
   box(-115,1208,298,49,46,32,black);
   for(let i=0;i<8;i++)box(-154+i*11,1208,328,2.71,39,4,slate);
   let p=(z,x=23)=>[x,1205,z];
   for(const [z,h,r,c] of [[302,14,94,silver],[316,39,89,navy],[355,13,91,edge],[367,9,89,silver],[376,14,84,black],[390,6,68,teal],[396,4,54,lapis],[401,3,39,navy],[404,4,28,black]]){
      bar(p(z),p(z+h),r,r,c,32)
   }
   for(let i=0;i<25;i++){
      let a=i*tau/25,x=23+88*cos(a),y=1205+88*sin(a);
      bar([x,y,317],[x,y,351],2.4,2.4,slate,5,[0,1,0])
   }
   for(let s of [-1,1]){
      let x=s*104;
      bar([x,1329,214],[x,1352,214],33,31,navy,20);
      bar([x,1350,214],[x,1355,214],31,30,silver,20);
      bar([x,1356,214],[x,1365,214],22,22,s<0?red:leather,14)
   }
   box(21,1326,250,48,29,46,slate);
   box(21,1332,296,37,14,5,paper);
   for(let j=0;j<5;j++)box(-5+13*j,1332,303,3,11,4,silver);
   box(121,1306,305,27,10,4,navy);
   feel(5);orb(-1,1236,408,11,9,4,paper,12,7);orb(14,1248,406,5,6,3,paper,11,6);
   line([[42,1157,406],[54,1161,405],[68,1181,404]],[3,5,2],signal)
}
function dryBag(b){
   const {box,bar,form,line,feel}=b;
   straps(b);feel(7);
   form(0,main,[[1007,97,53,219],[1023,131,84,216],[1108,138,91,219],
      [1254,148,88,222],[1379,142,81,215],[1418,111,73,201]],.487,24);
   bar([-142,1391,213],[142,1391,213],31,76,navy,8);
   box(0,1409,210,146,15,45,main);
   box(0,1195,302,106,143,22,navy);
   box(0,1192,327,93,125,13,shade);
   feel(0);
   for(let s of [-1,1]){
      let x=s*98;
      line([[x,1067,318],[x,1336,318],[x*.86,1384,299],[x*.86,1428,238],[x*.87,1416,171]],11,navy,[s,0,0],7,16);
      box(s*86,1343,315,20,24,12,trim);
      box(s*86,1341,327,12,13,3,rubber);
      box(s*137,1162,241,21,68,55,navy);
      bar([s*149,1176,241],[s*149,1324,241],23,23,edge);
      bar([s*149,1318,241],[s*149,1342,241],21,17,trim)
   }
   feel(5);
   for(let n=0;n<3;n++){
      let y=1102+n*57;
      line([[-76,y+41,347],[-1,y,347],[76,y+41,347]],10,n===1?trim:signal)
   }
   for(let s of [-1,1])box(s*119,1172,305,4,89,6,signal)
}
function ballBag(b){
   const {bar,box,orb,line}=b;
   straps(b);
   box(0,1161,217,149,144,73,navy);
   box(0,1083,262,158,59,45,main);
   box(0,1081,300,139,41,11,shade);
   for(let j=0;j<3;j++)box(0,1042+13*j,313,136,4.22,2,j===1?trim:paper);
   orb(0,1249,244,149,146,149,0xf5762f,36,23);
   for(let j=0;j<2;j++){
      let a=q=>[150*sin(q)*j,1249+148*sin(q)*(1-j),244+151*cos(q)];
      line(Array.from({length:35},(_,i)=>a(tau*i/34)),3.1,black,j?[0,1,0]:[1,0,0])
   }
   for(let s of [-1,1]){
      let a=q=>{
         let h=.482+.74*q*q,c=cos(q);
         return [s*151*c*sin(h),1249+147*sin(q),244+151*c*cos(h)]
      };
      line(Array.from({length:28},(_,i)=>a(i*2.87/27-1.39)),3.5,black,[1,0,0]);
      line([[s*133,1388,198],[s*158,1300,259],[s*147,1228,312],[s*104,1122,336],[s*69,1081,306]],[13,17,20,16,14],navy,[1,0,0],7,21);
      line([[s*143,1348,234],[s*161,1316,249],[s*158,1217,322],[s*111,1121,352],[s*75,1074,315]],4,trim,[0,1,0]);
      bar([s*126,1228,331],[s*51,1126,351],5,5,paper,6);
      box(s*123,1169,345,17,22,7,trim)
   }
   crossBadge(b,0,1113,339,paper,36)
}


function jetpack(b){
   const {form,bar,band,box,feel,line}=b;
   straps(b);
   feel(9);box(0,1237,215,158,142,48,rubber);
   box(0,1254,274,44,138,32,slate);box(0,1261,298,31,108,11,navy);
   for(let sign of [-1,1]){
      let x=sign*104;
      let pod=form(x,main,[[1018,47,52,243],[1078,73,71,242],
         [1129,66,68,242],[1181,69,80,242],[1266,73,81,244],[1337,71,78,244],[1414,51,55,245],[1441,18,22,243]],.521,14);
      for(let [h,k,z] of [[1058,rubber,43],[1104,gold,10],[1325,rubber,41]])band(pod,k,h,h+z,5,16);
      for(let [r,z,k] of [[46,18,rubber],[39,7,shade],[31,13,navy],[24,21,signal]]){
         let y=953+z*2+r;
         bar([x,y+41,242],[x,y,243],r,r,k,16)
      }
      bar([x,1011,243],[x,997,246],61,64,navy,12);
      bar([x,998,246],[x,983,246],51,53,trim,10);
      bar([x,982,245],[x,978,245],37,39,rubber,10);
      bar([x,1294,314],[x,1189,326],29,13,navy,4);
      for(let s of [-1,1])line([[x+47*s,1131,314],[x+48*s,1284,323],[x+34*s,1368,311]],[1,4,4],trim);
      for(let j=0;j<4;j++)box(x,1208+j*22,338,21,4,3,edge);
      feel(5);band(pod,signal,1334,1348,6,16);
      bar([x,979,245],[x,976,245],27,29,signal,12);
      for(let j=0;j<3;j++)box(x,1197+j*22,339,22,4,3,signal);
      line([[x*1.65,1226,241],[x*1.88,1355,241],[x*2.33,1492,244]],[17,12,1],signal);
      feel(9)
   }
   feel(5);
   for(let i=0;i<4;i++)box(0,1184+i*41,316,17,10,9,i===3?trim:signal)
}
function cat(b){
   const {orb,tri,line,bar}=b;
   const ginger=0xffa02e,tabby=0xc85013;
   straps(b);
   orb(0,1173,233,146,165,109,ginger,24,16);
   orb(0,1153,306,113,131,48,paper,22,14);
   orb(0,1324,246,164,128,119,ginger,28,17);
   orb(0,1291,326,112,83,50,paper,22,11);
   for(let s of [-1,1]){
       const p=(a,y,z)=>[s*a,y,z];
       for(let sg of [-1,1]){
          const a=p(46,1412,234),h=p(148,1361,232),q=p(144,1506,231);
          tri(a,p(111,1396,231+sg*61),q,ginger);
          tri(q,h,p(111,1396,231+sg*61),ginger);
          tri(q,a,h,ginger);
       }
       tri(p(68,1407,289),p(137,1381,288),p(139,1475,263),pink);
       orb(...p(69,1332,353),13,22,11,black,11,7);
       orb(...p(66,1341,364),5,7,5,paper,9,5);
       orb(...p(98,1302,335),22,11,13,pink,9,6);
       for(let j=0;j<3;j++)line([p(77,1303-j*16,361),p(127,1298-j*15,355),p(169,1307-j*22,344)],[2.83,3.17,1.19],leather);
       line([p(0,1295,378),p(8,1281,381),p(21,1274,378),p(34,1280,377),p(42,1289,376)],3.41,leather);
       line([p(141,1321,303),p(119,1344,321),p(103,1347,326)],[11,8,1],tabby);
       orb(...p(121,1157,297),43,77,43,ginger,16,10);
       orb(...p(117,1111,319),39,42,35,paper,12,7);
       orb(...p(86,1041,303),57,44,62,ginger,16,10);
       orb(...p(86,1040,347),46,37,27,paper,12,8);
       for(let i=0;i<3;i++)orb(...p(65+i*19,1053,373),8,9,5,pink,8,5);
       orb(...p(84,1033,372),15,12,6,pink,9,6)
   }
   for(let k=-1;k<=1;k++)line([[k*37,1447-3*abs(k),241],[k*36,1436,297],[k*31,1410,331],[k*23,1367,361]],[15,19,12,1],tabby);
   orb(0,1307,378,12,8,8,pink,9,6);
   bar([-111,1227,314],[111,1227,314],17,26,main,9);
   b.feel(4);orb(0,1201,355,33,35,32,gold,16,10);
   orb(-9,1211,383,6,6,6,paper,7,4);bar([-25,1186,378],[24,1186,378],3,3,wood,7);
   const tail=[[89,1085,216],[158,1109,218],[198,1174,214],[209,1251,198],[244,1274,188]];
   line(tail,[26,34,33,28,24],ginger);
   for(let i=0;i<3;i++)bar(tail[i],[(tail[i][0]+tail[i+1][0])/2,(tail[i][1]+tail[i+1][1])/2,(tail[i][2]+tail[i+1][2])/2],33,34,tabby);
   orb(243,1276,187,35,32,32,paper,11,6)
}
function fan(b){
   straps(b,true);
   const {bar,line,lattice,orb}=b;
   const p=(a,h,d)=>[a*.916+h*.402-37,1161-a*.402+h*.916,222+d+h*.111];
   bar(p(0,-239,0),p(0,295,0),12,11,wood,12);
   bar(p(0,-164,0),p(0,-106,0),16,16,trim,12);
   const screen=(a,v,d=0)=>{
      let x=178*sin(a)*(.76+.24*cos(a)),y=161+183*cos(a)+22*abs(sin(2*a));
      return p(x*v,y*v,44*v-15*v*v+d+5.36*cos(14*a)*v)
   };
   b.feel(6);
   lattice(56,14,(u,v)=>screen(tau*u,v),paper,null,undefined,true);
   b.feel(0);
   line(Array.from({length:65},(_,i)=>screen(tau*i/64,1)),6.33,main,[0,0,1]);
   for(let j=-10;j<=10;j++){
      let a=PI*j/13;
      line([screen(a,.027,5),screen(a,.533,5),screen(a,.996,5)],[3.732,1.921,1.164],wood)
   }
   for(const [x,y,r] of [[-91,158,28],[-49,134,19],[-14,189,37],[67,228,27],[31,138,19],[3,268,21]])
      blossom(b,p(x,y,54),r,main,gold);
   for(let n=0;n<3;n++){
      let x=-11+n*12;
      let a=p(0,-227,0);
      let top=[a[0]+x,a[1]-65+n*8,a[2]+x];
      line([a,top],3,gold);
      orb(...top,6,10,7,signal,8,4);
      bar(top,[top[0]-3,top[1]-48-n*6,top[2]+3],[4,13],[5,11],main,7)
   }
}
function victrola(b){
   const {bar,box,orb,line,lattice}=b;
   straps(b);
   box(0,1157,236,163,107,99,leather);
   box(0,1155,267,147,89,81,wood);
   box(0,1153,333,132,66,21,navy);
   for(let x=-4;x<=4;x++)box(27*x,1153,359,6,57,6,gold);
   for(let s of [-1,1]){
      box(s*137,1152,331,13,93,12,leather);
      for(let i=0;i<2;i++)button(b,s*135,1091+i*126,351,12,gold)
   }
   for(let y of [1054,1242])box(0,y,245,172,11,112,trim);
   box(0,1261,253,165,13,109,wood);
   bar([45,1271,267],[45,1289,267],94,92,black,36);
   bar([45,1289,267],[45,1291,267],38,37,main,26);
   bar([45,1293,267],[45,1302,267],9,9,gold,10);
   line([[115,1279,194],[119,1312,208],[120,1312,246],[103,1307,273],[81,1299,285]],6,silver,[0,0,1]);
   line([[-117,1246,233],[-136,1342,189],[-85,1401,193],[-23,1409,254]],[19,26,32,36],gold,[0,1,0],11);
   const cone=(u,v,d=0)=>{
       let a=tau*u;
       let w=(29+v*v*111)*(1+.021*cos(a*11))+d;
       return [-59+91*v+sin(a)*w,1385+87*v+cos(a)*w*.887,201+156*v-.45*cos(a)*w]
   };
   b.feel(4);
   lattice(44,10,(u,v)=>cone(u,v),(p,u,v,j,i)=>j%4?gold:paper,null,undefined,true);
   lattice(44,11,(u,v)=>cone(u,v,-5),(p,u,v,j,i)=>v>.85?trim:v>.628?wood:leather,null,undefined,true);
   line(Array.from({length:45},(_,i)=>cone(i/44,1)),8,gold,[0,0,1]);
   orb(-58,1389,219,42,42,41,black,16,9);
   ring(b,[0,1155,368],49,gold,leather,24,4);
   crossBadge(b,0,1155,373,trim,39)
}
export const rucksacks=[null,postal,camera,dryBag,ballBag,jetpack,cat,fan,victrola];
