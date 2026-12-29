// A continuous northern extension. Local diagrams in this file use northing n = -z.
// Every exported point, physics query and street sample uses normal world x,y,z.
const {min,max,sin,cos,sqrt,abs,hypot,PI}=Math;
export const RIM=-1669, GATE=-341, LOW=.209;
export const boundsX=[-505,915];
export const zonesNorth=[
 ['gate','虹汀里',371,-478,'#e6a57c','15','THE OLD MILL'],
 ['lake','淀山湖',-139,-852,'#6bdded','16','DIANSHAN LAKE'],
 ['town','朱家角',264,-857,'#f6927f','17','ZHUJIAJIAO'],
 ['hill','佘山竹海',720,-839,'#8fd2ac','18','SHE SHAN'],
 ['grain','青西稻田',284,-1388,'#fed37f','19','RICE TERRACES'],
 ['isle','花屿风场',-324,-1445,'#e8abe7','20','BLOSSOM ISLES'],
 ['summit','星河天文台',688,-1403,'#bfbcff','21','STAR RIDGE']
];
export function northZone(x,z){
 const n=-z;
 return 14+(n<547?0:x>510?(n>=1190?6:3):x<40?(n>1339||x<-392?5:1):n>=1138?4:n>593?2:0)
}
export const calm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export const fit=(t,a,b)=>t<a?a:t>b?b:t;
export const mix=(a,b,t)=>a+(b-a)*t;
export const townX=[[100,163],[181,247],[268,330],[352,434]];
export const townN=[[650,709],[731,804],[842,905],[923,991],[1011,1078]];
export const canalsX=[[85,15],[172,9],[257.5,10.5],[341,11],[445,11]];
export const canalsN=[[640,10],[720,11],[823,19],[914,9],[1001,10],[1088,10]];
// Rounded headlands, low islands and a canal lattice. Positive means metres inside water.
function oval(x,n,c,d,u,v){
  let dx=(x-c)/u,dn=(n-d)/v;
  return (1-sqrt(dx*dx+dn*dn))*min(u,v)
}
export const lakeDocks=[[403,-22,-142.5,'纺织仓','长风'],[677,30,-381,'绣溪','芦花'],[863,36,-391,'评弹','苇岸'],[1253,29,-366,'丰收','花屿']];
export const islets=[[-262,782,58,43],[-154,1021,77,112],[-102,1142,47,48],[-272,1196,43,34],[-37,760,38,27],[-261,739,23,35],[-186,935,48,32]];
export function basin(x,n){
   if(n<500)return min(x+142.5,-22-x);
   if(x>469)return -45;
   let west=-390+16*sin(n*.022)+9*sin(n*.071),east=36+6*sin(n*.033);
   // Ease the river out into the lake. Preserve two margins for the embankment road.
   let q=calm((n-501)/176),k=calm((n-1234)/158);
   west=mix(mix(-142.5,west,q),-159,k);
   east=mix(mix(-22,east,q),-155,k);
   for(let u of lakeDocks)if(abs(n-u[0])<24){
      let t=calm((24-abs(n-u[0]))/14);west=mix(west,u[2],t);east=mix(east,u[1],t)
   }
   let a=min(x-west,east-x,1371-n);
   if(a> -32&&n>668&&n<1272){
      let hole=-80;
      for(let j=0;j<islets.length;j++){
         let [h,v,w,d]=islets[j];
         if(abs(h-x)<w+52&&abs(n-v)<d+52)hole=max(hole,oval(x,n,h,v,w,d))
      }
      if(hole>-12)a=min(a,-hole+1.49*sin(.081*x+.111*n))
   }
   if(n>=609&&n<=1116&&x> -44){
      let channel=-50;
      for(let i=0;i<canalsX.length;i++){
         let [cx,half]=canalsX[i];
         channel=max(channel,min(half-abs(x-cx),n-630,1098-n))
      }
      for(let i=0;i<canalsN.length;i++){
         let [cn,half]=canalsN[i];
         let pass=i===2||i===4||i===0;
         channel=max(channel,min(half-abs(n-cn),x-(pass?-21:70),456-x))
      }
      a=max(a,channel)
   }
   return a
}
export function reedDepth(x,z){return basin(x,-z)}
const hump=(a,b)=>{const t=a*a+b*b;if(t>1)return 0;return (1-t)*(1-t)};
// Broad rolling rice country, a higher double summit and eroded silhouettes.
// The table and pagoda clearings have flat circular pads.
export function natural(x,n){
   if(n<=381)return .099+.11*calm((n-341)/40);
   let y=LOW;
   if(x>503&&n>495){
     let hill=100*hump((x-728)/209,(n-901)/354)+55*hump((x-594)/126,(n-979)/178)
       +125*hump((x-732)/244,(n-1387)/302)+42*hump((x-881)/144,(n-1148)/297)
       +28*hump((x-848)/114,(n-673)/189);
     let folds=(3.12*sin(.042*x+.023*n)+2.6*sin(.073*x-.037*n)+1.4*cos(.12*x+.021*n)+1.28*sin(.094*n-.12*x))*min(1,hill*.052);
     let shelf=calm((x-501)/60)*calm((n-494)/94);
     y+=max(.019,hill+folds)*shelf;
     y=mix(y,99.47,calm((73-hypot(x-721,n-898))/31));
     y=mix(y,122.62,calm((99-hypot(x-727,n-1394))/41));
     y=mix(y,72.765,calm((50-hypot(x-606,n-966))/28))
   }
   if(n>1163&&x<513&&x>34){
      const e=calm((n-1163)/123)*calm((x-32)/115)*calm((514-x)/77);
      y+=e*(4.21+3.17*cos(x*.026)*sin(n*.034)+1.59*sin((n+x)*.053)+18*hump((x-390)/191,(n-1627)/151))
   }
   if(x<=38&&n>508){
      let h=30*hump((x+153)/86,(n-1023)/137)+13*hump((x+266)/77,(n-786)/58);
      if(x< -361||n>1260)h+=16*hump((x+423)/152,(n-1471)/238)
        +8.891*hump((x+495)/123,(n-1019)/303)+14*hump((x+224)/147,(n-1582)/143);
      y+=h;
      y=mix(y,28.61,calm((39-hypot(x+151,n-1021))/21))
   }
   if(x>153&&x<199&&n>1257&&n<1303)y=mix(y,6.13,calm((21-hypot(x-176,n-1280))/9));
   if(x< -284&&x> -330&&n>1426&&n<1473)y=mix(y,2.89,calm((21-hypot(x+307,n-1449))/9));
   return y
}
export const junctions={
   west:[-410,328],mill:[0,328],lantern:[328,328],campus:[656,328],station:[820,328],
   lock:[-410,467],harbor:[0,467],silk:[328,467],grove:[656,467],orchard:[820,467],
   bund:[63,603],market:[328,603],stream:[486,603],quay:[63,766],east:[486,766],
   pier:[63,1126],bank:[486,1126],barley:[316,1126],
   westgate:[-455,835],turbine:[-441,1238],flower:[-216,1440],
   farm:[71,1440],kiln:[316,1440],kite:[493,1440],cape:[871,1565],
   potter:[585,672],tea:[832,778],summit:[720,960],hill:[537,1063],
   cedar:[824,1218],roof:[695,1343],observation:[766,1450],
   lotus:[-392,1551],willow:[-7,1580],parlor:[469,1594]
};
const J=junctions;
const routes=[];
const add=(a,b,controls=[],width=11,name='水乡公路',style=0)=>{
   let points=[J[a],...controls,J[b]];
   routes.push({a,b,points,width,name,style,id:routes.length})
};
const south=['west','mill','lantern','campus','station'],meridian=['lock','harbor','silk','grove','orchard'];
for(let i=0;i<south.length;i++)add(south[i],meridian[i],[],14,['机库路','灯塔路','棉纺路','望山路','云影路'][i]);
add('lock','harbor',[[-230,467],[-192,467],[-141,467],[-79,467],[-22,467]],14,'长风桥',2);
for(let i=1;i<4;i++)add(meridian[i],meridian[i+1],[],14,'虹汀大道');
add('harbor','bund',[[18,516],[45,559]],13,'临湖路');
add('silk','market',[],12,'棉纺路');
add('grove','stream',[[617,535],[550,570]],12,'鹿鸣路');
add('bund','market',[],13,'绣溪路');
add('market','stream',[],13,'绣溪路');
add('bund','quay',[],9.6,'老码头',2);
add('quay','pier',[],9.6,'老码头',2);
add('quay','east',[],9.8,'长街',2);
add('stream','east',[],12,'金泽路');
add('east','bank',[],12,'金泽路');
add('pier','barley',[],12,'荷花路');
add('barley','bank',[],12,'荷花路');
add('lock','westgate',[[-436,525],[-455,628],[-436,742]],13,'湖西岸');
add('westgate','turbine',[[-437,905],[-429,981],[-455,1055],[-466,1121]],12,'湖西岸');
add('turbine','flower',[[-409,1309],[-317,1372]],12,'风车路');
add('flower','farm',[[-119,1440],[-38,1416]],12,'风车路');
add('farm','kiln',[[154,1438],[255,1464]],11,'丰收大道');
add('kiln','kite',[[388,1418]],11,'丰收大道');
add('pier','farm',[[77,1217],[58,1334]],10.4,'湖东岸');
add('barley','kiln',[[294,1206],[332,1294],[344,1355]],10.2,'稻香路');
add('bank','kite',[[460,1211],[482,1284],[468,1372]],11,'星山路');
add('turbine','lotus',[[-469,1328],[-463,1465]],10,'花岛路');
add('lotus','flower',[[-315,1544],[-277,1491]],10,'花岛路');
add('lotus','willow',[[-323,1608],[-202,1616],[-84,1577]],10,'海棠路');
add('willow','farm',[[26,1551],[28,1487]],10,'海棠路');
add('willow','parlor',[[114,1609],[208,1583],[378,1597]],10,'田园路');
add('parlor','kite',[[511,1528]],10,'茶园路');
add('stream','potter',[[534,618]],12,'接山路');
add('potter','orchard',[[603,615],[670,582],[773,552]],11,'鹿泉路');
add('potter','hill',[[594,726],[553,794],[520,849],[516,937]],10.8,'山脚道');
add('hill','bank',[],11,'山脚道');
add('orchard','tea',[[868,548],[873,628],[846,683],[857,731]],11,'崖边大道');
add('potter','tea',[[641,647],[681,666],[718,692],[768,669],[794,697],[794,739]],10.5,'云梯道',1);
add('tea','summit',[[786,796],[695,746],[652,760],[659,794],[771,842],[814,876],[813,916],[777,943]],10.4,'九曲上山',1);
add('summit','hill',[[669,979],[663,1009],[713,1040],[719,1072],[688,1090],[631,1071]],10.6,'九曲下山',1);
add('tea','cedar',[[861,803],[873,898],[861,972],[789,1054],[786,1103],[855,1141]],11.7,'山脊线',1);
add('hill','cedar',[[574,1137],[673,1161],[737,1157],[764,1185]],11,'竹海公路',1);
add('cedar','cape',[[867,1274],[881,1367],[891,1494],[896,1539]],10.8,'西峰环线',1);
add('cedar','roof',[[770,1247],[704,1261],[666,1283],[669,1311]],10,'摘星道',1);
add('roof','observation',[[680,1385],[683,1421],[722,1457]],10,'天文台路',1);
add('observation','cape',[[803,1435],[827,1452],[817,1473],[782,1482],[753,1509],[772,1528],[815,1533],[846,1555]],10.2,'下山路',1);
add('kite','roof',[[555,1406],[549,1327],[569,1271],[556,1228],[580,1206],[616,1216],[634,1238],[603,1296],[623,1326],[648,1334]],10.3,'银杏路',1);
add('parlor','cape',[[556,1614],[601,1573],[593,1545],[558,1507],[583,1473],[643,1498],[717,1567],[796,1601]],11,'余晖路',1);
export const avenues=routes;
export const gatesNorth=south;
export const crossingNames=['长风桥','环秀桥','西塘桥','涵月桥','水巷桥','稻香桥','安澜桥','明光桥','放生桥'];
export function viaduct(x,n){
   if(n>430&&n<485&&x<=0)return LOW+6.78*calm((104-abs(x+82))/57)*calm(-x/38);
   if(n<1110&&n>592&&x<=486&&x>29){
     if(n<691&&x<84)return LOW+4.241*calm((36-abs(640-n))/25);
     if(n>=766&&n<887&&x<74){
        if(n<=823){let t=calm((n-766)/57);return LOW+mix(3.74,4.46,t)-1.413*sin(PI*t)**2}
        return LOW+4.46*calm((46-abs(823-n))/29)
     }
     if(n>938&&x<84)return LOW+4.21*calm((46-abs(1001-n))/31);
     if(x<=80&&abs(n-766)<39)return LOW+3.74*calm((38-abs(n-766))/27);
     if(x>80&&abs(n-766)<18){
        let b=LOW;
        for(let [cx,d] of canalsX)b=max(b,LOW+3.74*calm((39-abs(x-cx))/(38-d)));
        return mix(LOW,b,calm((486-x)/29))
     }
   }
   return max(.131,natural(x,n))
}
export function overpass(x,n,t=0){
   if(n<521)return abs(467-n)<=7+t&&x>=-197&&x<=0;
   return abs(x-63)<=4.8+t&&(abs(n-640)<42||abs(n-823)<46||abs(n-1001)<49)||abs(n-766)<=4.9+t&&x>63&&x<467
}
