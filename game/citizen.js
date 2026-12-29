import {senior} from './hostcoat';
import {looks} from './neighbours';
import {tailor} from './tailor';
import {salon,tone,ivory,gold,graphite} from './salon';

const cache=new Map();
export function citizen(n,hi){
 const key=n+(hi?64:0);
 if(cache.has(key))return cache.get(key);
 if(n===19||n===20){const suit=senior(looks[n]);cache.set(key,suit);return suit}
 const b=tailor([]),{bone,bind,form,orb,line,bar,box,feel,band,patch}=b;
 const o=looks[n],{f,skin,coat:c,base:p,tone:t,extra,wear:w}=o;
 const shadow=tone(c,graphite,.48),crest=tone(c,ivory,.24),dark=tone(p,graphite,.38),buckle=0xeab265;
 const cook=w==='cook',silk=w==='silk',mechanic=w==='cover',sail=w==='sail',work=w==='office',big=w==='trench',sport=w==='varsity',dj=w==='live';
 const nb=hi?16:8,nl=hi?10:6,waist=f?134:157,chest=f?166:182,ax=f?191:209,leg=f?85:95;
 const hip=bone(-1,0,918),spine=bone(hip,0,975),head=bone(spine,0,1534,-16);
 // The pelvis remains compact so the upper leg follows through without a split in the coat.
 bind(hip);
 form(0,p,[[819,138,82,5],[910,f?151:169,110,7],[1026,waist-8,102]],.74,nb);
 bind(spine);feel(1);
 form(0,skin,[[1435,65,66,-1],[1500,49,52,2],[1599,54,58,-9]],1,nl,null,false);
 feel(0);
 let bottom=silk?870:big?861:dj?1020:951;
 const slim=silk||work;
 let body=form(0,c,[[bottom,waist+(slim?37:40),144,5],[1080,waist+(slim?0:14),slim?107:119,2],[1180,waist+(slim?1:14),slim?104:115,-5],
   [1309,chest+4,136,-14],[1394,ax-9,116,-7],[1449,ax-27,88,-4],[1484,64,69,-4]],.778,nb);
 const panel=(points,col,d=9)=>patch(body,points,col,d,false,hi?8:4,hi?14:7);
 const edge=(points,width,c,depth=6,back=false)=>{
    let list=points.map(([x,y])=>body.xy(x,y,back,depth));line(list,width,c,[0,0,1],4)
 };
 const hem=big||silk;
 const collar=sail?ivory:silk?t:dj||sport||w==='track'?p:c;
 form(0,collar,[[1432,96,91,-4],[dj?1540:1504,77,86,-1]],.873,nb);
 if(hi)form(0,silk?c:t,[[dj?1525:1491,85,94,-1],[dj?1538:1501,82,92,-1]],.9,nb);
 if(big||silk){
   // A fitted overskirt with a separate waistband over the moving trousers.
   bind(hip);
   const mantle=form(0,silk?c:shadow,[[big?720:765,227,232,9],[839,202,189,6],[961,waist+34,135,3],[1048,waist+9,104,3]],.84,nb);
   if(hi)band(mantle,t,big?727:777,big?739:791,3,nb);
   bind(spine)
 }
 if(cook){
   const bib=n<22?0x237868:p,edgeCol=n<22?0x174449:tone(t,ivory,.36);
   // A thick cotton apron tied in a bow, with an embroidered bun badge.
   for(let s of [-1,1])edge([[s*72,1471],[s*104,1433],[s*96,1388],[s*86,1330]],13,bib,10);
   panel([[-103,1367],[103,1367],[150,975],[-150,975]],bib,14);
   edge([[-102,1366],[0,1366],[102,1366]],4,ivory,20);
   edge([[-95,1138],[95,1138],[75,1019],[-73,1019],[-95,1138]],3,edgeCol,22);
   for(let s of [-1,1]){
      orb(...body.xy(s*85,1346,false,23),7,7,7,gold,7,6);
      edge([[12*s,1237],[28*s,1255],[24*s,1261],[31*s,1275]],3,ivory,26);
   }
   if(n===27||n===34){
      // Strawberry and osmanthus rosettes on the two pastry aprons.
      for(let j=0;j<5;j++){
         const a=j*1.25663;
         orb(...body.xy(22*Math.sin(a),1211+22*Math.cos(a),false,28),17,17,7,j%2?t:ivory,9,6)
      }
      orb(...body.xy(0,1210,false,41),17,17,9,gold,10,7)
   }else if(n===35){
      orb(...body.xy(0,1212,false,26),55,26,9,gold,12,6);
      for(let x of [-22,-2,18])edge([[x-7,1228],[x+6,1198]],4,ivory,42)
   }else{
   orb(...body.xy(0,1216,false,26),48,30,9,ivory,16,8);
   edge([[-47,1206],[-36,1182],[0,1173],[36,1182],[47,1206]],6,t,41);
   edge([[-53,1202],[0,1198],[53,1202]],5,gold,40);
   }
   band(body,bib,978,1013,20,nb);
   bind(hip);
   const overskirt=form(0,bib,[[598,219,199,11],[831,198,166,6],[975,188,157,3],[1018,169,134,3]],.94,nb);
   band(overskirt,ivory,618,634,4,nb);band(overskirt,t,652,660,5,nb);
   bind(spine)
 }else if(work||sail||big){
   panel([[-89,1472],[89,1472],[8,sail?1290:1168],[-9,sail?1290:1168]],work?tone(c,ivory,.77):sail?p:ivory);
   for(let s of [-1,1]){
      panel([[s*108,1468],[s*126,1409],[s*21,1230],[s*42,1377]],sail?ivory:crest,12);
      if(hi)edge([[114*s,1444],[81*s,1362],[24*s,1254]],3,sail?p:shadow,12)
   }
   if(work||sail)panel([[-12,1421],[12,1421],[sail?60:26,sail?1264:1120],[-14,1157]],sail?ivory:t,20);
   else band(body,p,1079,1126,6,nb);
 }else if(silk){
   const coords=[[11,1464],[25,1418],[81,1386],[119,1363],[156,1333],[162,1309],[145,1191],[130,1093],[147,935]];
   edge(coords,7,t,8);
   if(hi){
      edge(coords.map(([x,y])=>[x-8,y-10]),3,gold,12);
      for(let j=0;j<3;j++){
         let x=29+j*41,y=1411-29*j;
         edge([[x-9,y-16],[x+11,y+17]],5,t,16);
         orb(...body.xy(x,y,false,18),7,7,7,gold,6,4)
      }
      for(let j=0;j<6;j++){
         let x=-75+Math.sin(j*1.0472)*21,y=1109+Math.cos(j*1.0472)*24;
         orb(...body.xy(x,y,false,14),11,15,5,t,6,4)
      }
   }
 }else{
   if(dj||sport||mechanic){
     panel([[-69,1461],[69,1461],[32,bottom],[-37,bottom]],dj?p:sport?ivory:shadow);
     if(hi)for(let s of [-1,1])edge([[72*s,1450],[56*s,1372],[52*s,1311],[44*s,1180],[37*s,1080],[36*s,bottom]],5,sport?shadow:t,10);
   }else panel([[-5,1461],[5,1461],[5,bottom],[-5,bottom]],p);
   band(body,sport||dj?p:shadow,bottom,bottom+50,3,nb);
   if(hi){
      band(body,t,bottom+16,bottom+26,6,nb);
      if(mechanic||dj)band(body,t,1361,1380,4,nb);
      if(dj)band(body,p,1334,1354,4,nb);
      if(!dj)panel([[-146,1332],[-67,1332],[-68,1242],[-142,1249]],shadow,9);
      panel([[-146,1321],[-67,1321],[-68,1303],[-142,1303]],t,17);
      const logo=(side,d)=>body.xy(106+side,1307+d,false,14);
      for(let j=-1;j<2;j++)bar(logo(-22+j*14,-21),logo(-4+j*14,j*9+17),4,3,t,4)
   }
 }
 if(hi){
   if(!silk&&!cook)for(let s of [-1,1])edge([[132*s,1189],[92*s,1114],[74*s,1074]],6,shadow,9);
   if(work||sail||big){
     for(let j=0;j<4;j++)orb(...body.xy(-17,1001+j*66,false,12),8,9,7,buckle,6,4);
   }
   if(dj||mechanic){
     let y=dj?1287:1322;
     patch(body,[[-76,y+63],[76,y+63],[85,y-61],[-85,y-61]],shadow,9,true,7,6);
     for(let s of [-1,1]){
       let back=(x,r)=>body.xy(s*x,y+r,true,15);
       bar(back(31,11),back(58,21),6,6,t,4);
       bar(back(12,-9),back(55,1),5,5,t,4);
       bar(back(13,-27),back(48,-19),5,5,t,4)
     }
     orb(...body.xy(0,y+16,true,13),21,23,8,ivory,7,4)
   }
 }
 if(extra==='motorwoman'||extra==='inspector'){
    // Starched collar and numbered enamel conductor's badge.
    for(let s of [-1,1]){
       panel([[s*85,1465],[s*77,1402],[0,1420],[0,1460]],ivory,22);
       edge([[s*96,1460],[s*64,1383],[s*45,1330]],3,gold,23);
       for(let j of [-1,1])orb(...body.xy(29*s,1075+j*49,false,16),7,8,6,gold,7,5)
    }
    panel([[63,1342],[149,1342],[149,1295],[63,1295]],gold,25);
    panel([[69,1337],[143,1337],[143,1302],[69,1302]],p,27);
    for(let j=0;j<5;j++)edge([[80+j*12,1310],[80+j*12,1328]],j%2?4:2,ivory,30);
    orb(...body.xy(0,1429,false,34),27,22,18,0xb63226,10,8);
    if(extra==='inspector'){
       const buff=0x82432d;
       const belt=[[159,1458],[130,1385],[69,1315],[0,1252],[-69,1200],[-113,1167],[-136,1129]];
       edge(belt,16,buff,37);edge(belt,12,buff,15,true);
       for(let s of [-1,1])edge(belt.map(([x,y])=>[x+s*9,y+s*3]),2,0xe6ac68,51);
       // His spare watch is tucked in the ticket bag.
       box(-44,1116,-191,128,76,47,buff);
       box(-44,1121,-234,128,49,10,0x532b2a);
       box(-45,1102,-251,34,16,6,buckle);
       for(let j=0;j<5;j++){
          box(-123+j*41,1181,-205,17,39,8,[0xf39972,0x97ede2,0xffd674,0xfefaec,0xfb7291][j]);
          box(-123+j*41,1205,-215,17,4,2,0x623a29)
       }
       box(-148,1090,-244,21,54,9,0x392538);
       for(let j=0;j<3;j++)box(-148,1060+j*13,-256,19,2,1,buckle)
    }
 }else if(extra==='tape'){
   for(let s of [-1,1]){
      const xx=y=>s*(72+28*Math.sin((y-1147)*.009));
      edge(Array.from({length:28},(_,j)=>[xx(1460-j*13),1460-j*13]),14,gold,24);
      for(let j=0;j<34;j++){
         const y=1458-10*j,x=xx(y);
         edge([[x-s*6,y],[x+s*(j%5?1:7),y]],1.31,p,39)
      }
   }
 }
 if(extra==='bag'){
   const belt=[[156,936],[118,1051],[72,1119],[0,1220],[-67,1309],[-124,1378],[-141,1452]];
   edge(belt,17,p,21);
   if(hi)edge(belt,14,p,19,true);
   box(132,921,-128,98,109,59,p);
   box(132,942,-179,99,65,17,shadow);
   if(hi){
     box(141,933,-199,31,15,9,buckle);
     line([[78,990,-199],[165,990,-199],[183,964,-199]],5,t,[0,0,1],4);
   }
 }
 let arms=[],legs=[];
 for(let s of [-1,1]){
   const x=s*leg,ox=ax*s;
   const upper=bone(spine,ox,1396);
   const sleeve=sport?ivory:c;
   const swell=dj||mechanic||sport?9:1;
   const arm=form(ox,sleeve,[[1067,58+swell,59+swell,0,9*s],[1177,61+swell,74+swell,4,12*s],[1337,75+swell,91,4],[1407,74,84,0,-9*s],[1442,44,57,0,-16*s],[1450,12,15,0,-18*s]],.851,nl);
   if(hi||sport||mechanic||dj){
     band(arm,sport?c:silk||dj?t:p,1266,1310,3,nl);
     if(hi){
       band(arm,t,1251,1261,4,nl);
       if(dj||mechanic){
          box(ox+76*s,1350,-12,12,50,47,p);
          bar([ox+90*s,1350,-12],[ox+92*s,1350,-12],23,25,t,6);
       }
     }
   }
   const fore=bone(upper,ox,1091);
   const cuff=form(ox,sleeve,[[831,43,46,-4,15*s],[892,55+swell,54+swell,3,14*s],[1045,58+swell,64+swell,4,8*s],[1117,57,56,2,8*s]],.85,nl);
   band(cuff,collar,832,897,3,nl);
   if(hi)band(cuff,t,866,877,5,nl);
   if(o.extra==='inspector'&&s===-1){
      band(cuff,0x532b2a,852,884,7,nl);
      let v=ox-14;
      box(v,869,-63,34,41,9,0x3a2830);
      orb(v,869,-78,34,34,9,buckle,16,6);
      orb(v,869,-82,28,28,9,ivory,16,6);
      line([[v-18,869,-92],[v,869,-92],[v+16,847,-92]],2,p,[0,0,1]);
   }
   feel(1);
   let palm=ox+16*s;
   form(palm,skin,[[695,14,27,6],[728,23,46,-1],[791,26,50,-4],[861,27,39,-3]],.79,hi?9:5);
   if(hi){
     bar([palm,795,-31],[palm-14*s,737,-54],[15,11],[15,9],skin,6);
     for(let i=0;i<4;i++)bar([palm,724,-29+i*19],[palm-11*s,687+2*i,-26+i*19],9,9,skin,5)
   }
   feel(0);arms.push([upper,fore]);
   const thigh=bone(hip,x,918),tp=mechanic||w==='track';
   const extra=!slim&&tp?8:1;
   const legShape=form(x,p,[[462,66+extra,70,-2],[532,67+extra,79],[hem?698:754,hem?leg-15:leg+extra,hem?82:104],[hem?813:911,hem?leg-16:leg+6,hem?75:117,5]],.841,nl);
   if(hi){
      if(tp||sport){
         box(x+s*80,687,8,17,88,75,dark);
         box(x+s*96,734,8,8,34,79,p);
         box(x+s*105,730,2,3,10,21,t)
      }
   }
   const shin=bone(thigh,x,489),shoe=silk||work||big;
   const tube=form(x,p,[[129,55,59,-1],[196,61+extra,68,-5],[381,68+extra,78,13],[514,66+extra,72]],.873,nl);
   if(hi){
     band(tube,dark,131,194,4,nl);
     if(!shoe)band(tube,t,151,168,7,nl)
   }
   const foot=bone(shin,x,94);
   form(x,shoe?dark:ivory,[[4,64,132,-50],[38,68,139,-52]],.715,hi?12:6);
   const shoes=form(x,shoe?graphite:sport?c:p,[[31,68,137,-53],[64,66,135,-52],[96,65,99,-17],[157,58,63,11]],.72,nl);
   if(hi){
     band(shoes,dark,45,54,4,12);
     bar([x+s*66,56,-96],[x+s*62,105,-8],9,10,shoe?buckle:t,4);
     if(!shoe){
       for(let j=0;j<3;j++)bar([x-34,81+14*j,-152+23*j],[x+34,81+14*j,-152+23*j],4,4,ivory,4)
     }
   }
   legs.push([thigh,shin,foot])
 }
 bind(head);salon(b,o,hi);
 let data={...b.finish(),hip,spine,head,legs,arms,tails:[]};
 cache.set(key,data);
 return data
}
