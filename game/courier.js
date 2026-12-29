import {newCoat,newSleeve,newTrousers,makePanels} from './coatcraft';
import {sewGlove} from './gloves';
import {tailor,add,mix,tau} from './tailor';
import {overcoat,radioFit} from './bailu';
import {bailuHead} from './bailuhead';
import {portrait} from './portrait';
import {threads} from './wardrobe';
const {sin,cos,abs,PI,max,min}=Math;
const ink=0x131329,seam=0x19182e,thread=0x504f66,bone=0xfff1da,silver=0xa9a6bc,skin=0xf1a372,
  verm=-1,gold=-2,ruby=-3,spark=-4,wine=-5,berry=-6,navy=-7,violet=-8,twill=-9,carbon=-10,cyan=-11,pale=-12;

export function courier(lead=0,cut=0){
  const b=tailor(threads),{bind,form,seam:curve,cloth,orb,band,patch,line,bar,lattice,box,quad,feel}=b;
  const hip=b.bone(-1,0,918),spine=b.bone(hip,0,975),head=b.bone(spine,0,1534,-16),breeze=b.bone(head,0,1726,16);
  const arms=[],legs=[],tails=[],hands=[];
  let headset=0;
  bind(head);if(lead)headset=bailuHead(b,head,breeze);else portrait(b,head,breeze);
  if(cut)newCoat(b,hip,spine,cut,lead);
  else if(lead===1)overcoat(b,hip,spine);
  else{
  bind(hip);
  const hips=form(0,navy,[[821,133,79,13],[844,164,105,19],[882,181,114,18],[931,179,116,7],[995,163,105]],.83,24);
  form(0,carbon,[[927,184,126,6],[936,187,128,7],[981,187,129,5],[997,170,117,1]],.82,24);

  bind(spine);
  // Under layer and a cropped double shell. Bias cut compresses on the waist.
  form(0,0x272136,[[974,160,113],[1103,162,100],[1371,198,130],[1444,167,96],[1481,77,69]],.79,20);
  form(0,skin,[[1436,76,75,3],[1520,60,67,-6],[1569,61,68,-14],[1598,66,65,-18]],.956,18);
  function creases([x,y,z],a){
     let rumple=sin(a*7+y*.032)*min(1,max(0,(1195-y)/122));
     return [x+3.8*rumple,y+4.9*sin(a*3)*sin(y*.05),z+cos(a)*3*rumple]
  }
  const shell=form(0,ruby,[[988,172,132,7],[1014,194,145,6],[1032,198,143,4],
    [1046,191,124,3],[1073,199,140,1],[1124,189,134],[1183,178,128],[1262,185,133],
    [1344,205,144],[1396,219,145,-3],[1428,204,137,-1],[1450,179,121],[1471,129,94],
    [1483,86,81]],.78,32,creases);
  const pad=(points,k,d=4,back=false,n=7,m=5)=>patch(shell,points,k,d,back,n,m);
  const stripe=(points,k,w,back=false)=>line(points.map(([x,y,d=9])=>shell.xy(x,y,back,d)),w,k);
  const cuff=form(0,ink,[[969,182,137,2],[981,193,142,4],[1015,191,146,5],[1021,190,142,3]],.77,24);
  band(cuff,ruby,974,984,4,24);band(cuff,twill,1009,1013,4,24);
  // Back yoke, V folds, gusset, storm flaps and custom printing.
  pad([[-189,1402],[189,1402],[151,1047],[-151,1047]],verm,5,true,16,10);
  pad([[-174,1391],[174,1391],[134,1084],[-134,1084]],wine,10,true,14,8);
  pad([[-170,1391],[170,1391],[127,1098],[-127,1098]],carbon,12,true,14,8);
  patch(shell,[[-125,1352],[130,1352],[103,1111],[-118,1111]],0xffffff,16,true,15,12,[519,4,498,495]);
  for(let s of [-1,1]){
     const strip=(pts,k,w,back=false)=>stripe(pts.map(([x,y,z])=>[s*x,y,z]),k,w,back);
     const pp=(a,k,d=4,back=false,n,m)=>pad(a.map(([x,y,z])=>z==null?[s*x,y]:[s*x,y,z]),k,d,back,n,m);
     pp([[0,1479],[168,1450],[202,1367],[0,1386]],verm,8,true);
     pp([[0,1396],[201,1373],[201,1353],[0,1374]],bone,16,true);
     strip([[81,1448,12],[151,1416,12],[188,1413,13]],pale,1.7,true);
     pp([[153,1323],[189,1349],[167,1133],[126,1147]],verm,9,true);
     pp([[139,1170],[169,1194],[165,1167],[130,1132]],bone,12,true);
     pp([[33,1443],[174,1432],[185,1327],[9,1278]],verm);
     pp([[43,1443],[173,1443],[158,1395],[68,1381]],spark,8);
     pp([[28,1341],[186,1391],[194,1361],[17,1292]],bone,10);
     pp([[0,1344],[60,1429],[17,1161],[0,1046]],navy,11);
     pp([[0,1438],[59,1440],[14,1196],[0,1021]],ink,15);
     strip([[71,1449,20],[69,1395,19],[47,1332,19],[17,1186,19],[6,1094,16],[7,1013,12]],seam,9.1);
     strip([[71,1449,26],[69,1395,29],[47,1332,28],[17,1186,27],[6,1094,24],[7,1013,20]],silver,3.2);
     pp([[42,1218],[142,1284],[138,1196],[54,1141]],wine,8);
     pp([[39,1187],[84,1232],[103,1214],[38,1141]],verm,12);
     strip([[45,1102,16],[82,1121,16],[128,1162,16]],ink,6);
     strip([[45,1103,20],[82,1122,20],[128,1163,20]],twill,2.1);
     strip([[23,1053,11],[109,1059,11],[141,1074,10]],[2,6,1],wine);
     strip([[8,1056,11],[102,1064,12],[137,1079,9]],[1,3,1],pale,true);
     // Webbing runs continuously over both shoulder seams.
     const strap=[[117,1011,-108],[123,1111,-125],[131,1221,-125],[142,1345,-132],
         [144,1421,-116],[141,1454,-79],[139,1469,-43],[140,1473,1],[145,1465,56],[147,1441,93],
         [158,1371,122],[148,1301,117],[134,1155,117],[114,1032,125]].map(([x,y,z])=>[x*s,y,z*1.067]);
     line(strap,22,ink,[s,0,0],8,26);
     for(let sg of [-1,1]){
        line(strap.map(([x,y,z])=>[x+sg*18,y,z+7*Math.sign(z)]),2.1,thread,[s,0,0],5)
     }
     feel(4);
     for(let [x,y,z] of [[141,1372,-154],[139,1147,140]]){
        let a=s*x;
        box(a,y,z,29,28,8,ink);box(a,y,z+Math.sign(z)*8,26,25,5,gold);
        box(a,y,z+Math.sign(z)*14,20,20,4,seam);
        box(a,y-7,z+Math.sign(z)*19,25,3,3,silver);
     }
     box(s*121,1067,143,26,36,13,seam);
     box(s*121,1058,158,18,10,4,twill);
     box(s*121,1078,162,14,3,4,cyan);
     feel(0)
  }
  box(0,995,-148,46,27,11,carbon);box(0,997,-161,42,24,4,silver);
  box(0,997,-165,34,16,3,ink);box(0,997,-170,19,9,3,gold);
  bar([-5,1221,-163],[7,1194,-171],7,4,gold,4);
  for(let i=0;i<12;i++){
     let y=1005+i*12;
     bar([-6,y,-164],[6,y,-164],1.8,2,twill,4)
  }
  const label=(x,y,w,h,z,rect,back=false)=>{
     let s=back?1:-1;
     quad([x-s*w,y+h,z],[x+s*w,y+h,z],[x+s*w,y-h,z],[x-s*w,y-h,z],0xffffff,
         [[rect[0],rect[1]],[rect[2],rect[1]],[rect[2],rect[3]],[rect[0],rect[3]]])
  };
  label(-88,1302,37,14,-158,[519,781,920,917]);
  for(let i=0;i<3;i++)box(90,1291+i*10,-153,19,2.8,3,[cyan,gold,bone][i]);
  // Stand collar with a charcoal lining, contrast band and open lapels.
  for(let s of [1,-1]){
     function collar(k,x0,x1,depth=0){
        lattice(14,3,(u,v)=>{
          let a=(.62+(PI-.62)*u)*s,t=x0+(x1-x0)*v;
          let h=1401+96*t+60*u+15*cos(u*tau)*t;
          return [(128+31*t+depth)*sin(a),h,-(145+20*t+depth)*cos(a)-16*t]
        },k)
     }
     collar(wine,0,1);collar(verm,.31,.949,2);collar(ink,.87,1,4);collar(pale,.958,1,6);
     let a=s*.62;
     bar([s*74,1401,-120],[s*95,1510,-153],6,8,ink,6);
     bar([s*80,1407,-126],[s*99,1505,-160],3,3,silver,5);
     orb(s*108,1492,-153,5,5,5,bone,7,5)
  }
  // The neck wrap dips in a V below the chin. Each fold overlaps the one below.
  for(let j=0;j<3;j++){
     let rr=[162,151,134][j];
     lattice(32,4,(u,v)=>{
        let a=tau*u,c=cos(a),s=sin(a),f=max(0,c),t=rr+8*sin(v*PI);
        let y=1444+j*31+v*54-f*f*(98-j*28)+23*s*f*(j===1?-1:1);
        return [s*t*.82,y,-c*t-20-f*24+j*7]
     },[wine,ruby,verm][j],null,spine,true);
     lattice(32,1,(u,v)=>{
        let a=tau*u,c=cos(a),s=sin(a),f=max(0,c),t=rr+3;
        return [s*t*.82,1492+j*31+v*5-f*f*(98-j*28)+23*s*f*(j===1?-1:1),-c*t-20-f*24+j*7]
     },j===2?spark:wine,null,spine,true)
  }
  orb(-98,1498,110,65,48,54,ruby,12,7);
  line([[-122,1539,121],[-109,1523,154],[-84,1489,166],[-69,1462,121]],13,verm);
  }
  for(let s of [-1,1]){
     legs.push(leg(b,s,hip,cut));arms.push(arm(b,s,spine,hands,cut))
  }
  const panels=makePanels(b,hip,cut,lead);
  const scarfAt=b.indices.length;
  for(let k=0;k<2;k++){
      let count=k?8:11,x=k?-118:-95,y=k?1481:1503,z=137,len=k?93:101,strand=[];
      for(let i=0;i<=count;i++)strand.push(b.bone(i===0?spine:strand[i-1],x,y,z+len*i));
      for(let [a,e,c] of [[-.5,-.43,k?berry:ruby],[-.43,-.335,k?ruby:gold],[-.335,-.21,k?verm:spark],
        [-.21,.15,k?ruby:verm],[.15,.44,k?wine:ruby],[.44,.5,k?berry:wine]]){
         lattice(1,count,(u,v,j,i)=>{
            let w=lead?(k?49:61):k?79:129,shift=j?e:a;
            let prof=(.58+.42*min(1,v*7))*(1-.26*Math.pow(v,4));
            return [x+w*shift*prof,y+w*(.28*shift+.08*sin(6*shift))+.24*i,z+len*i+(i===count?shift*86:0)]
         },lead?(c===ruby?cyan:c===verm?navy:c===berry?bone:c):c,null,([x1,y1,z1])=>strand[Math.min(count,Math.round((z1-z)/len))])
      }
      tails.push(strand)
  }
  const costume={...b.finish(),hip,spine,head,legs,arms,tails,breeze,hands,scarfAt,panels,headset};
  if(lead)radioFit(costume);
  return costume
}
function leg(b,s,hip,cut){
  const {bone:joint,form,orb,feel,patch,box,line,lattice,bar,band}=b;
  const x=s*96,p=(u,h,d)=>[x+s*u,h,d];
  const thigh=joint(hip,x,918),knee=joint(thigh,x,489),foot=joint(knee,x,94);
  if(cut){
     if(newTrousers(b,s,[thigh,knee,foot],cut))return [thigh,knee,foot]
  }else{
  b.bind(thigh);
  let pant=form(x,navy,[[440,56,65,-2],[463,66,73,-4],[489,73,76,-5],[507,69,72,-4],
     [523,80,86,-3],[540,72,81,-1],[556,81,83],[585,78,86],[620,84,92],[725,90,99],
     [789,94,109,9],[837,99,116,16],[911,92,111,16],[950,77,93,10]],.835,18,
     ([a,y,z],u)=>[a,y+9*sin(u*2+y*.013),z+1.9*cos(u*6+y*.037)]);
  for(let [u,k] of [[.67,twill],[1.98,thread],[2.09,carbon]]){
     let path=[];
     for(let i=0;i<8;i++)path.push(pant(520+50*i,u*s,3));
     line(path,2.1,k)
  }
  for(let [y,w,v,col] of [[578,39,15,carbon],[588,6,15,s>0?verm:gold],[783,25,-14,carbon],[790,4,-14,thread]]){
     band(pant,col,y,y+w,7+(w<10?2:0),18,v*s)
  }
  // Zip cargo pocket with strapped flap, pull loop and flat stitched panel.
  form(x+s*83,carbon,[[634,19,65,0],[649,27,74],[755,26,77],[766,20,67]],.4,10);
  form(x+s*102,violet,[[652,13,63],[668,15,71],[752,14,67]],.5,10);
  bar(p(111,758,-65),p(111,753,66),13,15,navy,4,[0,1,0]);
  bar(p(119,753,-61),p(119,749,62),2.2,7,twill,6);
  bar(p(119,730,35),p(122,643,33),9,9,ink,4);
  bar(p(127,694,34),p(127,671,34),9,3,s>0?gold:verm,4);
  for(let j=0;j<2;j++)bar(p(121,676+j*12,-46),p(121,680+j*12,2),2,3,thread,4,[0,1,0]);
  bar(p(64,696,84),p(43,651,94),4,6,carbon);
  patch(pant,[[x-36,741],[x+36,747],[x+49,625],[x-47,625]],violet,5,false);
  patch(pant,[[x-34,568],[x+38,553],[x+32,546],[x-43,562]],twill,10,false);
  b.bind(knee);
  let shin=form(x,navy,[[127,46,49,4],[155,52,53,3],[186,61,56,2],[206,52,56,5],
    [218,60,61,7],[248,54,58,9],[284,59,63,10],[340,68,76,12],[390,73,76,9],
    [441,64,65],[497,68,74,-1],[512,63,66,-2]],.86,16);
  form(x,carbon,[[396,43,28,-50],[413,56,31,-54],[485,61,36,-53],[522,41,26,-53]],.64,12);
  form(x,ink,[[428,44,13,-83],[468,50,16,-81],[495,31,10,-80]],.64,8);
  band(shin,carbon,242,269,5,16,s*-12);
  band(shin,twill,248,252,8,16,s*-12);
  band(shin,ink,379,413,6,18);
  band(shin,twill,396,402,8,18);
  for(let side of [1,-1]){
    let a=[p(side*30,393,79),p(side*31,345,86),p(side*18,284,71),p(side*14,251,71)];
    line(a,[5,4,3,1],side===1?twill:seam)
  }
  patch(shin,[[x-18,372],[x+18,372],[x+11,252],[x-11,252]],carbon,5,true,4,7);
  patch(shin,[[x-6,362],[x+6,362],[x+4,303],[x-4,303]],s>0?gold:cyan,9,true);
  form(x,carbon,[[128,56,60,1],[216,63,63,4]],.81,16);
  for(let j=0;j<5;j++)form(x,j===2?bone:j===3?ruby:navy,[[154+13*j,63,67,1],[163+13*j,64,68,1]],.84,12);
  }
  b.bind(foot);
  // High tops with a split outsole, heel cage, crossed laces and translucent shocks.
  function toe([a,y,z]){
     return [a,y+max(0,-z-119)*.171,z]
  }
  form(x,ink,[[2,62,124,-49],[13,69,143,-52]],.78,20,toe);
  const sole=form(x,bone,[[12,69,142,-52],[26,70,144,-52],[43,71,142,-52],[53,69,139,-51]],.73,22,toe);
  form(x,silver,[[42,71,137,-50],[54,69,138,-50],[66,64,125,-48]],.73,20,toe);
  const kick=form(x,bone,[[47,65,134,-49],[75,67,130,-48],[88,61,114,-39],[112,59,87,-12],
    [164,61,69,5],[177,62,66,4]],.81,20);
  band(kick,carbon,156,179,4,20);
  form(x,ruby,[[39,64,57,28],[81,69,55,32],[128,57,36,43]],.68,18);
  for(let sg of [-1,1]){
     let side=sg*s;
     line([[x+side*57,79,-139],[x+side*64,84,-89],[x+side*67,107,-35],[x+side*60,142,28]],
       [6,13,12,16],verm);
     line([[x+side*68,65,-73],[x+side*71,62,17],[x+side*64,72,59]],[4,7,4],ink);
     line([[x+side*69,71,-115],[x+side*73,91,-38],[x+side*69,98,-12]],[1,5,1],gold);
     bar([x+side*61,32,57],[x+side*69,30,5],6,6,carbon);
     for(let j=0;j<3;j++)bar([x+side*66,9,-48-j*19],[x+side*65,25,-57-j*19],3,4,carbon)
  }
  for(let j=0;j<5;j++){
     let z=[-135,-119,-103,-87,-74][j],y=[91,103,116,130,145][j],sg=j%2?1:-1;
     bar([x-sg*37,y-7,z],[x+sg*37,y+8,z+5],4,4,navy,5)
  }
  box(x,89,85,45,28,7,verm);box(x,95,94,31,7,3,ink);box(x,95,98,23,3,3,cyan);
  box(x,138,80,11,32,6,navy);box(x,142,87,5,26,3,gold);
  for(let j=0;j<6;j++){
     bar(p(-41,1,-97+j*28),p(41,1,-89+j*28),3.1,4.1,twill,4,[0,1,0])
  }
  return [thigh,knee,foot]
}
function arm(b,s,spine,hands,cut){
  const {bone:joint,form,orb,feel,patch,box,line,lattice,bar,band,quad}=b;
  const x=s*209,p=(u,h,d)=>[x+s*u,h,d];
  const upper=joint(spine,x,1390,-3);
  const elbow=joint(upper,x,1091,1);
  if(cut)newSleeve(b,s,upper,elbow,cut);
  else{
  b.bind(upper);
  let sleeve=form(x,verm,[[1057,47,54,1],[1097,68,78,3],[1113,80,87,2],[1149,67,79,3],
    [1163,78,82],[1181,68,78],[1237,81,87],[1313,85,95],[1367,88,99], [1409,81,94,0,-3*s],
    [1445,68,80,-4,-17*s],[1461,41,51,-5,-27*s],[1466,20,28,-4,-36*s]],.91,18,
    ([a,y,z],theta)=>[a+3*cos(y*.05+theta*4),y+5*sin(theta*3+y*.029),z+3*sin(theta*7+y*.016)]);

  b.bind(upper);
  for(let [y,w,d,k,a] of [[1196,85,5,navy,13],[1192,15,8,wine,13],[1241,20,8,bone,13],[1266,10,9,gold,13],
      [1345,27,5,bone,-11],[1135,29,8,ruby,-17]])band(sleeve,k,y,y+w,d,18,s*a);
  line([p(33,1451,-26),p(68,1430,-27),p(88,1388,-24),p(89,1351,-22),p(88,1311,-18)],
    [3,9,9,7,5],carbon);
  // Arm insignia follows the sleeve circumference.
  lattice(10,5,(u,v)=>sleeve(1361-v*96,(1.03+u*1.15)*s,11),0xffffff,(_,u,v)=>[519+(s>0?1-u:u)*229,523+v*229]);
  for(let i=0;i<2;i++){
     let Y=1184-i*48;
     line([p(31,Y+8,74),p(6,Y,87),p(-37,Y-13,70)],[1,5,1],i?wine:pale)
  }
  b.bind(elbow);
  let arm=form(x,navy,[[797,40,46],[827,46,51],[874,50,57,2],[896,62,62,2],[912,54,57,2],[959,69,75,3],
    [1019,74,85],[1045,67,78],[1059,72,79],[1107,65,71],[1126,48,58]],.84,18);
  for(let [y,h,c] of [[1033,31,ruby],[975,58,verm],[950,24,bone],[878,67,ruby],[854,24,carbon],[825,30,ink]]){
     band(arm,c,y,y+h,4,18,s*5)
  }
  band(arm,gold,846,854,7,18,s*5);
  line([p(12,1109,68),p(19,1059,78),p(17,1002,86),p(14,986,82)],8,navy);
  }
  b.bind(elbow);feel(4);
  if(s>0){
      // Forearm cable drum, layered sockets and two light rails.
      form(x+59,carbon,[[756,31,40,-5],[784,47,60,-2],[821,51,67,-2],[949,52,71],[997,44,61],[1012,31,46]],.57,14);
      for(let sign of [-1,1]){
        let guide=[p(45,783,sign*54),p(65,832,sign*72),p(68,938,sign*78),p(62,989,sign*59)];
        line(guide,[11,16,15,10],twill,[1,0,0],6);
        feel(5);
        line(guide.map(([a,y,z])=>[a,y,z+sign*14]),[2,6,7,2],gold,[1,0,0],6);
        feel(4);
        bar(p(63,885,sign*85),p(65,950,sign*87),2,4,cyan)
      }
      for(let [u,r,n,k] of [[92,67,22,navy],[114,61,9,verm],[123,51,6,gold],[129,47,4,carbon]])
          bar(p(u,912,-1),p(u+n,912,-1),r,r,k,20);
      feel(5);
      lattice(1,1,(u,v)=>p(134,943-v*61,31-u*61),0xffffff,(a,u,v)=>[773+237*u,526+225*v]);
      bar(p(73,771,-2),p(73,745,-2),31,35,verm,12);
      bar(p(73,746,-2),p(73,737,-2),24,28,seam,12);
      bar(p(73,738,-2),p(73,730,-2),15,18,cyan,12)
  }else{
      bar(p(55,910,0),p(68,910,0),41,39,ink,12);
      bar(p(68,910,0),p(73,910,0),32,32,twill,12);
      feel(5);
      bar(p(74,910,0),p(76,910,0),22,22,cyan,12);
      bar(p(76,910,0),p(78,910,0),17,17,carbon,10);
      bar(p(77,900,-16),p(77,910,6),3,3,bone)
  }
  feel(0);
  hands.push(sewGlove(b,elbow,s));
  return [upper,elbow]
}
