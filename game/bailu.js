import {tau} from './tailor';
const {sin,cos,PI,max,abs}=Math;
const ink=0x101324,matte=0x222541,slate=0x44475c,teeth=0xb1b6cd,paper=0xfff3db,
      main=-1,trim=-2,accent=-3,flare=-4,dim=-5,night=-7,iris=-8,bias=-9,rubber=-10,signal=-11,pale=-12;
export function overcoat(b,hip,spine){
   const {bind,feel,form,patch,bar,line,orb,box,lattice,quad,band}=b;
   bind(hip);
   form(0,night,[[816,122,78,7],[847,172,105,12],[898,183,116,8],[938,175,107,4],[986,165,106]],.839,24);
   form(0,rubber,[[918,180,119,7],[928,185,122,7],[978,175,118],[986,169,112]],.794,24);
   bind(spine);
   feel(1);
   form(0,0xf8b489,[[1432,73,69],[1476,62,68,-3],[1534,54,65,-9],[1571,59,58,-13],[1586,53,56,-22]],.849,22);
   feel(0);
   form(0,rubber,[[937,168,115,4],[989,161,111],[1081,151,98],[1117,154,104],[1196,161,118,-4],[1277,180,126,-8],[1375,196,114],[1413,182,109],[1444,136,88],[1463,99,83]],.791,26);
   const zip=form(0,matte,[[1419,122,102],[1449,96,95],[1482,87,83,-4],[1517,81,82,-6],[1526,79,77,-8]],.86,22);
   for(let i=0;i<40;i++){
      let a=i*tau/40;
      line([zip(1437,a,1.3),zip(1474,a,1.35),zip(1519,a,1.35)],1.6,ink)
   }
   const body=form(0,main,[[941,169,113,2],[976,179,121,8],[1028,189,130,5],[1044,178,127,4],
      [1065,186,126,4],[1083,177,121,5],[1111,179,125,7],[1192,181,139],[1275,195,149,-2],[1357,213,143,1],
      [1401,207,135,3],[1441,156,92,5],[1460,119,79]],.784,32,([x,y,z],a)=>{
         let d=sin(8*a+y*.048)*max(0,1-abs(1070-y)/115);
         return [x+5*d,y+4*sin(a*5+.027*y),z+d*3]
      });
   // Dark inner bib, broad colour blocking, shoulder yoke and taped storm seams.
   const draw=(pts,k,d=6,back=false,uv)=>patch(body,pts,k,d,back,14,8,uv);
   draw([[-133,1457],[133,1457],[11,1201],[-11,1201]],matte,7);
   draw([[-58,1457],[58,1457],[13,1189],[-13,1189]],ink,9);
   const center=([y,d])=>body.xy(0,y,false,d);
   for(let s of [-1,1]){
      const xy=(x,y,r=6,back=false)=>body.xy(x*s,y,back,r);
      const edge=(a,w,k,d,back=false)=>line(a.map(([x,y,z])=>xy(x,y,z??d,back)),w,k);
      const side=(a,k,d,back=false)=>draw(a.map(([x,y])=>[s*x,y]),k,d,back);
      side([[122,1443],[192,1406],[203,1327],[105,1351]],flare,6);
      side([[7,1197],[119,1453],[145,1452],[21,1192]],night,12);
      side([[124,1392],[195,1368],[204,1349],[129,1367]],paper,9);
      side([[42,1139],[165,1185],[185,1138],[48,1106]],accent,6);
      side([[23,1077],[167,1146],[166,1097],[30,1048]],dim,7);
      side([[47,1116],[160,1161],[161,1149],[49,1103]],trim,10);
      side([[16,1027],[91,1043],[143,1001],[16,990]],accent,4);
      edge([[125,1431],[114,1390],[83,1318],[59,1267],[24,1204],[11,1183]],5,paper,14);
      edge([[16,1171],[72,1195],[98,1229],[173,1243]],4.4,accent,9);
      edge([[88,1166],[143,1196],[152,1238],[148,1334],[143,1385]],3.2,pale,6);
      edge([[14,1133],[14,1207],[32,1257],[69,1331],[122,1421]],4.4,ink,15);
      edge([[149,960],[163,1033],[153,1072],[162,1099],[168,1228],[188,1301]],5.2,night,8,true);
      side([[0,1373],[190,1401],[197,1341],[0,1302]],night,9,true);
      side([[35,1375],[194,1397],[193,1386],[35,1362]],paper,13,true);
      side([[0,1195],[182,1246],[180,1222],[0,1136]],paper,6,true);
      side([[0,1172],[181,1201],[180,1162],[0,1088]],accent,6,true);
      side([[0,1124],[181,1160],[180,1136],[0,1073]],trim,7,true);
      side([[134,1439],[166,1425],[162,1143],[144,1120]],night,13,true);
      side([[148,1438],[155,1434],[153,1147],[148,1140]],bias,15,true);
      edge([[130,1435],[172,1394],[201,1344]],3.8,ink,6,true);
      for(let j=0;j<8;j++){
         const x=35+j*10,y=1244+20.7*j;
         bar(xy(x,y,18),xy(x+7,y,17),2,2,teeth,5)
      }
   }
   const zipper=[[962,11],[1014,12],[1064,14],[1121,11],[1194,13],[1267,15],[1354,16],[1454,17]].map(center);
   line(zipper,9.4,ink);line(zipper.map(x=>[x[0],x[1],x[2]-6]),3.1,teeth);
   line([[0,1458,-112],[0,1483,-91],[0,1518,-88]],6,slate);
   const frontCorner=zip(1501,0,9);
   box(0,1494,frontCorner[2],8,13,5,teeth);box(0,1471,frontCorner[2]-5,4,17,3,signal);
   feel(4);
   // Shoulder straps and their functional quick-release buckles.
   for(let s of [-1,1]){
      const p=(x,y,z)=>[s*x,y,z];
      const strap=[p(134,1114,102),p(138,1179,137),p(143,1303,142),p(139,1402,114),p(148,1457,29),
          p(142,1443,-65),p(121,1398,-139),p(115,1333,-151),p(94,1241,-158),p(73,1142,-154),p(46,1004,-145)];
      line(strap,19.1,ink,[1,0,0],6,6.2);
      for(let v of [-1,1])line(strap.map(([x,y,z])=>[x+v*11,y,z+(z<0?-5:5)]),2.1,bias);
      for(let [x,y,z] of [[119,1371,-149],[139,1268,149],[55,1042,-146]]){
         box(s*x,y,z,23,19,7,night);box(s*x,y,z+(z>0?7:-7),20,15,5,trim);
         box(s*x,y,z+(z>0?11:-11),14,9,3,rubber)
      }
      // Raised lapels. Each side stops short of the microphone.
      function lapel(fold,dist=0){
         return (u,v)=>{
            let a=(.473+u*(PI-.473))*s,h=fold+v*dist;
            return [sin(a)*(96+74*h),1416+(118-42*u)*h+u*17+sin(PI*u)*h*19,-cos(a)*(124+62*h)-14*cos(PI*u)]
         }
      }
      lattice(23,6,lapel(0,1),night);
      const pipe=(v,w,c)=>line(Array.from({length:21},(_,i)=>lapel(0,1)(i/20,v)),w,c);
      pipe(.21,5,iris);pipe(.907,3,bias);pipe(.992,4.47,trim);
      let path=lapel(0,1);
      line(Array.from({length:10},(_,i)=>path(0,i/9)),7,ink);
      for(let i=0;i<13;i++)bar(path(0,.104+.066*i),path(.029,.104+.066*i),2.7,2.7,teeth,5)
   }
   // Back-mounted recorder and a leather carrying handle.
   form(0,night,[[1051,97,28,144],[1074,123,41,144],[1191,130,33,154],[1346,126,29,150],[1368,103,28,148]],.25,14);
   box(0,1205,176,114,119,14,ink);
   box(0,1207,187,109,115,8,slate);
   const label=(x,y,w,h,z,u,v,side=1,W=508,H=508)=>{
      quad([x-side*w,y+h,z],[x+side*w,y+h,z],[x+side*w,y-h,z],[x-side*w,y-h,z],0xffffff,[[u,v],[u+W,v],[u+W,v+H],[u,v+H]])
   };
   label(0,1207,102,107,197,513,1);
   label(-84,1277,31,12,-181,518,779,-1,401,140);
   line([[-44,1353,153],[-39,1384,156],[39,1384,156],[44,1353,153]],7,rubber);
   for(let s of [-1,1]){
      box(105*s,1073,172,9,33,12,dim);
      box(105*s,1074,183,7,8,6,teeth);
      orb(s*121,1308,162,11,11,9,ink);
      box(s*131,1232,153,7,48,20,night);
      box(s*133,1232,155,6,31,16,trim)
   }
   line([[103,1291,167],[142,1328,156],[163,1350,105],[158,1408,113]],3,signal);
   feel(5);
   for(let i=0;i<6;i++)box(-71+28*i,1081,190,9,3.2,4,i===5?trim:signal);
   feel(0);
   // Harness at the waist and the knot of the station's streaming ribbons.
   band(body,rubber,959,995,13,28);
   band(body,slate,995,1002,15,28);
   box(0,974,-138,43,25,9,ink);box(0,974,-148,35,19,4,trim);
   box(0,974,-154,27,13,4,rubber);box(0,974,-157,13,6,2,signal);
   orb(-111,1492,119,37,27,42,trim,10,8);
   line([[-118,1508,110],[-115,1508,133],[-109,1501,144]],9,main)
}

// Fit the two sets of harnesses to the same anchor coordinates. The inside
// of each glove stays right on the handle used by the IK and cable rig.
export function radioFit({geo,arms,legs,spine,hip}){
   const a=geo.attributes.position,id=geo.attributes.skinIndex;
   for(let j=0;j<a.count;j++){
      let x=a.getX(j),y=a.getY(j),z=a.getZ(j),b=id.getX(j),s=x<0?-1:1;
      let k=+ (x>=0);
      if(arms[k].includes(b)){
         let w=max(0,Math.min(1,(y-.843)/.268));
         let value=.958-w*.156;
         x=s*(.209-w*.017)+(x-s*.209)*value;
         z*=value;
         if(y>1.324)y=1.324+.9*(y-1.324)
      }else if(legs[k].includes(b)){
         let f=max(0,Math.min(1,(y-.078)/.17));
         x=.096*s+(x-.096*s)*(.944-.101*f);
         z*=1-f*.117
      }else if(b===spine||b===hip){
         let f=max(0,Math.min(1,(1.495-y)/.182));
         x*=1-.092*f;z*=1-.112*f
      }
      a.setXYZ(j,x,y,z)
   }
   geo.computeVertexNormals()
}
