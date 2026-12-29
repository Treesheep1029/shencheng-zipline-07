import * as T from 'three';
import {tau,shade,ink,plum,rust,oldGold,ivory,cream,red,pine,aqua,oak,linen,metal,reed,paper,glass,light,dial,groove} from './setwork';
import {pane,outThere} from './windowlight';
import {booth} from './broadcastDesk';

const {PI,sin,cos}=Math;
export function radioStudio(k,f,print,g){
  const {at,box,glow,pad,egg,cyl,rod,ring,cable,dark,smudge,lamp,wall,spot,r,animate,own,addMesh}=k;
  const {desk,turntable,mic,mixer,monitor,vu,speaker,keyboard}=booth(k,f,print,g);
  const {shell,plant,rug,books,rack,cup,seat,sofa,shadeLamp,table}=f;
  const {sign,board,poster,snapshot,note}=print;
  outThere(k);
  shell(0x452946,0x6a354a,0xbb7351,0x352341,[-.144,6.018,.843,3.643]);
  pane(k,-.144,2.243,-4.28,6.018,2.8,6);
  lamp(.27,2.24,-3.694,4.11,0x5cafff,1.47);
  rug(-.36,-1.603,5.04,3.375,0x624151,0xa47a69);
  for(let s of [-1,1]){
    const x=s<0?-3.711:3.471;
    box(x,2.242,-4.179,1.131,3.776,.182,0x21233d,groove);
    box(x,2.821,-4.029,.94,.633,.19,0x38223b,oak);
    speaker(x,2.479,-3.941,1.015,1.238,-.176*s);
    box(x,2.44,-3.891,1.081,.067,.75,rust,oak);
    glow(x,2.411,-3.561,.94,.024,.034,0xff9e5b,2.31);
    ring(x,2.16,-4.051,.158,.011,oldGold);
    egg(x,2.16,-4.038,.106,.106,.019,aqua,dial);
  }
  // Lightbox and suspension brackets.
  box(-.213,3.486,-4.033,2.617,.574,.201,0x221735,metal);
  board(-.213,3.486,-3.921,2.514,.476,'●  ON AIR    107.7',0x98182f,0xffccb2,0,0,0,2.57,'',0,720);
  lamp(-.268,3.239,-3.075,1.938,0xff4c3e,.728);
  for(let s of [-1,1])rod([s*.974,3.749,-4.036],[s*.974,4.182,-4.028],.021,.021,oldGold,metal);
  for(let j=0;j<14;j++){
    const x=-2.78+j*.405;
    let u=3.665-.28*sin(j*.68)*sin(j*.68);
    if(Math.abs(x)<1.51)continue;
    egg(x,u,-4.047,.042,.056,.042,j%3?cream:0xff6b43,light,0,0,0,2.972);
    rod([x,u+.045,-4.047],[x,3.881,-4.077],.008,.008,ink)
  }
  // Usable soundstage.
  desk();lamp(-1.26,2.45,-1.14,3.66,0xffbb69,.94);
  lamp(1.33,2.221,-1.29,2.984,0xf4b19d,.788);
  spot('talk',-.41,1.804,-2.353,1.091,.492,'白露','坐下聊一会儿','letter');
  spot('mix',-1.468,1.406,-1.253,-1.421,-.346,'接听热线','值班小游戏','radio');
  spot('window',-1.904,1.686,-3.836,-1.924,-3.381,'窗外','听一会儿夜班车','eye');
  // The loudspeakers flank a real-time response meter.
  box(-1.432,1.079,-.967,1.052,.288,.142,ink,metal);
  vu(-1.432,1.079,-.887,.979,.229);
  // A rack of on-location tapes.
  rack(-4.864,-3.827,1.503,3.417,6,false,.544,0x683443);
  plant(-4.885,3.45,-3.817,.681);
  table(-4.388,-2.145,.791,1.846,1.341,0x96453c);
  speaker(-5.011,.794,-2.429,.431,.826,.141);
  monitor(-4.221,.797,-2.25,.248,.632);
  keyboard(-4.221,.797,-1.831,.076);
  cup(-4.83,.789,-1.727,0x6dd7ce);
  shadeLamp(-3.744,.789,-2.523,.196,0xffaf71,.891);
  wall(-4.749,-1.22,.786,.572);
  box(-4.903,.317,-1.144,1.074,.613,.633,0x3b2941,oak);
  for(let j=0;j<5;j++)box(-4.902,.635+.061*j,-1.106,.756,.058,.457,j%2?0x89694d:0x943c32,paper,j*.074);
  plant(-3.211,0,-3.511,1.223,0xa76040,true);
  wall(-3.211,-3.511,.511,.526);
  spot('memory',-4.033,1.546,-2.109,-3.914,-.997,'录音档案','重听节目留言','tape');
  // Record corner.
  rack(4.624,-3.827,2.004,2.077,4,true,.572,0x76333b);
  box(4.628,2.806,-4.148,1.847,1.143,.218,ink,oak);
  poster(4.23,2.817,-3.974,.76,1.062,1,'海上电波','W A V E   /   2 3',0x6d3253,0x7ed8d4,-.027);
  poster(5.04,2.809,-3.946,.714,1.057,3,'花信风','SIDE B  /  FLOWERS',0x2c425e,0xff994d,.036);
  box(4.213,.404,-2.523,2.419,.781,1.222,0x642f35,oak);
  box(4.243,.804,-2.523,2.524,.082,1.317,0xc77644,oak);
  for(let j=0;j<3;j++){
    box(3.421+j*.803,.414,-1.904,.752,.676,.077,0x321e36,groove);
    box(3.421+j*.803,.643,-1.859,.221,.044,.047,oldGold,metal)
  }
  wall(4.233,-2.52,2.53,1.311);dark(4.233,-2.52,1.687,.973);
  turntable(3.779,.856,-2.241,-.186);
  turntable(4.591,.856,-2.241,.186);
  board(4.16,1.109,-2.689,1.525,.354,'申 城 唱 片',0x174146,0x97ffce,0,0,0,1.862,'V I N Y L   /   3 3  R P M');
  speaker(3.287,.847,-2.774,.363,.593,.216);
  speaker(5.109,.847,-2.774,.363,.593,-.216);
  lamp(4.337,1.997,-2.264,2.622,0x5ffce0,.72);
  spot('radio',4.136,1.511,-2.347,4.116,-1.373,'黑胶唱机','听歌和换台','play');
  // Letters, contact sheets, and the red two-seater in the waiting nook.
  at(-5.685,0,.31,PI*.5,()=>{
     for(let j=0;j<6;j++)box((j-2.5)*1.237,2.458,0,1.142,3.078,.126,0x382442,groove);
     poster(-2.78,2.35,.097,1.234,1.944,0,'窗上的小夜灯','NEW SINGLE   /   FM 101.9',0x844740,0xe68438);
     poster(-1.316,2.375,.118,1.154,1.855,2,'黄浦落日','PIER NO. 04',0x462947,0xffae56);
     box(.753,2.228,.093,2.488,1.813,.113,0xa96748,reed);
     for(let j=0;j<10;j++){
        note(-.213+r()*1.866,1.634+r()*1.2,.181+j*.003,j%2?0xfdba62:0xf9e4a9,r()-.5,j%2?'07':'FM')
     }
     for(let j=0;j<5;j++)snapshot(.697*(j%3),1.938+Math.floor(j/3)*.639,.217+j*.011,.637,.449,j+5,0,0,.25*r()-.127)
  });
  sofa(-5.019,1.342,3.271,PI/2,0x9c373e);
  rug(-3.762,1.456,2.876,3.803,0x333455,0xad6654);
  table(-3.22,1.583,.434,.927,1.813,0xa85d3b);
  cup(-3.35,.437,1.018,cream,true);cup(-3.247,.437,2.084,0x5bc4b9,true);
  box(-3.314,.459,1.551,.414,.036,.576,0xbc5140,paper,.19);
  snapshot(-3.32,.481,1.537,.354,.274,2,.19,-PI/2);
  shadeLamp(-5.018,.733,3.552,.326,0xffb565,1.275);
  table(-5.018,3.552,.734,.738,.741);
  lamp(-3.85,2.493,1.422,2.976,0xff965a,.777);
  spot('rest',-4.609,1.5,1.3,-3.992,.588,'红沙发','坐坐，歇一歇','moon');
  at(5.612,0,-2.593,-PI*.5,()=>{
     box(0,2.396,0,2.23,2.491,.094,0x31203d,groove);
     poster(-.495,2.459,.092,.943,1.539,2,'海岸线','LATE SUMMER   /   23',0x275570,0xc69745,.026);
     poster(.504,2.429,.126,.806,1.436,1,'城市睡不着','PLATFORM NO.7',0x6d2743,0xb77474,-.031)
  });
  // A hand-painted film wall with real in-game memories.
  at(5.651,0,.927,-PI/2,()=>{
    box(0,2.301,0,3.913,2.719,.098,0x321d33,oak);
    box(0,2.314,.061,3.746,2.518,.052,0x75483c,reed);
    for(let j=0;j<6;j++){
       let x=(j%3-1)*1.174,y=2.593-Math.floor(j/3)*.837,z=.135+j*.014;
       const playerShot=g.book.save.photos.slice(-6)[j];snapshot(x,y,z,1.057,.684,g.book.poster(playerShot)||(j+1)%8,0,0,(r()-.5)*.227);
       rod([x,y+.295,z-.04],[x,y+.295,z+.024],.028,.027,red)
    }
    board(0,3.219,.107,2.724,.329,'夜 航  ·  来 信 墙',0x803941,cream);
    box(0,3.707,.258,3.285,.066,.417,ink,metal);
    glow(0,3.66,.319,2.97,.045,.061,0xff8f63,3);
  });
  box(5.153,.466,1.051,1.039,.887,3.936,0x753b38,oak);
  box(5.117,.913,1.052,1.102,.054,4.02,0x95523b,oak);
  wall(5.125,1.052,1.146,4.02);
  plant(4.91,.927,2.318,.791);
  plant(4.94,.928,-.307,.59,0x498c82);
  shadeLamp(4.834,.952,1.227,.283,0xff905b,1.448);
  spot('album',4.813,1.936,1.217,3.927,1.217,'来信墙','翻看城市相片','camera');
  plant(4.739,0,3.604,1.227,0x923e39,true);wall(4.739,3.604,.695,.698);
  k.finish();
  // Reverse angle behind the guest. Remove the fourth wall for the cutaway tracking camera.
  at(0,0,4.377,PI,()=>{
     box(0,2.621,0,12,5.421,.191,0x332943,groove);
     for(let j=-4;j<=4;j++){
        let x=j*1.21;
        box(x,1.74,.168,1.151,3.274,.176,j%2?0x55374a:0x442d47,linen);
        box(x,.42,.249,1.173,.8,.098,rust,oak);
     }
     box(0,3.029,.291,11.55,.178,.211,ink,metal);
     glow(0,2.91,.352,11.12,.052,.064,0xff9768,2.442);
     box(-.41,1.261,.29,1.61,2.652,.206,ink);
     box(-.41,1.208,.397,1.432,2.387,.136,0x713541,oak);
     box(-.41,1.703,.469,1.168,.689,.063,oldGold,metal);
     box(-.41,1.702,.517,1.093,.631,.04,0x222440,glass);
     board(-.413,2.581,.422,1.211,.317,'安 全 出 口',0x1a6d59,ivory,0,0,0,1.65,'EXIT');
     box(-.893,.986,.527,.244,.043,.088,oldGold,metal);
     board(-2.781,1.871,.328,2.653,.875,'MIDNIGHT',0x432340,0xff977c,0,0,0,1.762,'R A D I O     1 0 7 . 7　 ·　 申 城');
     poster(1.783,1.862,.374,1.094,1.759,0,'午夜首映',' /   S T U D I O   0 7',0x642548,0xe98165);
     poster(3.323,1.862,.374,1.094,1.759,2,'回家的路','P O S T   /   1 0 7 . 7',0x333b54,0xebbb75)
  });
  spot('exit',.42,.523,3.797,.406,3.19,'回到街头','离开电台','arrow');
  return {reverse:true,host:[19,-.411,-2.353,PI],visitor:[1.078,-.319,0],spawn:[-.506,1.721,.062],
     lounge:[-4.94,1.314,-PI*.5],focus:[-.43,1.185,-2.245]}
}
