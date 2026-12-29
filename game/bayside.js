// The unfolded part of the old radio staff quarters, facing downriver.
import * as T from 'three';
import {oak,linen,reed,paper,metal,glass,light,tile,groove,shade,tau,cream,ivory,ink,red,pine,rust,aqua,oldGold} from './setwork';
import {schemes} from './homedata';
const {abs,PI,sin,cos,min,max,sqrt}=Math,half=PI/2;
export const souvenirs=[0,1,3,4,7,8,11,12];
export function printSource(g,i){
   if(i<0)return window.SCENES[souvenirs[-i-1]];
   if(i>=50)return g.book.poster(i-14)||null;
   if(i>=38)return g.book.poster(i-24)||null;
   if(i>=14)return SOLAR[i-14];
   return g.book.poster(i)||null
}
export function quarters(k,f,print,g,h){
 const {r,at,box,glow,pad,egg,cyl,rod,ring,cable,smudge,lamp,own}=k;
 const {board,poster,note,snapshot}=print;
 const {plant,books,rack,cup,shadeLamp}=f;
 const [,wall,wood,beam,deep,neon,tint]=schemes[h.wall];
 const edge=shade(wood,.57),chalk=0xffebc2;
 const sides=[-1,1];
 const wallFrame=(w,a=0)=>{
    box(0,1.94,-.074,w,3.93,.14,wall,paper);
    box(0,.47,.022,w,.99,.055,deep,oak);
    for(let j=1;j<w*1.36;j++)box(-w*.5+j*.73,.479,.061,.043,.972,.056,shade(deep,1.34),oak);
    for(let y of [.088,.992,3.06,3.69]){
       box(0,y,.074,w,.112,.107,y===3.06?beam:wood,oak);
       box(0,y+.063,.082,w,.018,.082,oldGold,metal);
       if(y===3.06)glow(0,y+.091,.092,w,.025,.064,0xffd080,1.54)
    }
    for(let j=0;j<w*2.21;j++){
       let x=-w*.5+.26+.45*j;
       if(x>w*.5-.144)break;
       for(let y of [1.28,1.85,2.42,2.89,3.4]){
         let c=shade(wall,1-.043*(1+j%3));
         box(x,y,.0007,.0026,.35,.003,c,paper);
         box(x,y,.002,.062,.062,.004,c,paper,0,0,.785);
         for(let s of sides)rod([x,y,.002],[x+.106*s,y+.086,.002],.009,.004,c,paper,4)
       }
    }
 };
 // Floorboards are staggered and split, with an inlay edging the veranda.
 box(0,-.118,0,11.76,.188,8.72,ink);
 for(let j=0;j<29;j++){
    let z=-4.08+j*.293,a=-5.83,y=j<5?edge:beam,first=true;
    while(a<5.828){
       let w=min(5.83-a,first?.989+(j%4)*.62:1.96+1.56*r());
       box(a+w*.5,-.014,z,max(.01,w-.005),.026,.289,shade(y,.78+.38*r()),oak);
       for(let s of sides)if(r()<.29)box(a+.038,-.0012,z+.087*s,.009,.004,.009,edge);
       a+=w;first=false
    }
 }
 for(let s of sides)at(s*5.774,0,0,-s*half,()=>wallFrame(8.57));
 at(0,0,4.263,PI,()=>wallFrame(11.58));
 // Sashes and opening to a continuous narrow balcony.
 const bz=-2.81;
 for(let s of sides){
   let x=s*3.765;
   box(x,.325,bz,4.067,.664,.193,wall,reed);
   box(x,.134,bz+.127,3.991,.228,.156,deep,groove);
   box(x,.679,bz,4.188,.112,.382,wood,oak);
   box(x,.748,bz+.08,4.186,.034,.235,beam,oak);
   for(let j of [1.73,4.11,5.647]){
      let w=j===4.11?.051:.125;
      box(s*j,2.066,bz,w,4.15,.144,edge,metal);
      box(s*(j-.024),2.033,bz+.084,.027,3.97,.033,beam,oak)
   }
   for(let j=0;j<6;j++){
      let i=j-2.5;
      box(x+i*.654,3.546,bz,.043,.718,.066,wood,oak)
   }
   for(let i of [-.5,.5]){
      let r=.951,xx=x+i*1.913;
      ring(xx,2.452,bz-.04,r,.025,wood,oak,0,0,PI);
      for(let j of [-.67,-.335,0,.335,.67]){
         let y=2.452+sqrt(r*r-j*j);
         if(y>3.164)continue;
         box(xx+j,(y+3.208)*.5,bz-.04,.028,3.208-y,.056,wood,oak)
      }
   }
   for(let y of [3.205,3.899])box(x,y,bz,4.116,.109,.136,wood,oak)
 }
 for(let x of [0,-2.93,2.93])box(x,.017,bz,2.92,.038,.157,oldGold,metal);
 for(let s of sides)box(0,.022,bz+.046*s,11.52,.039,.021,ink,metal);
 // Thin openwork rail and planters.
 for(let j=-9;j<=9;j++){
    let x=j*.623;
    box(x,.562,-4.224,.039,1.14,.04,deep,metal);
    if(abs(j)>3)ring(x+.309,.578,-4.22,.289,.012,deep,metal);
    if(j<9)box(x+.313,.541,-4.22,.013,.842,.017,shade(deep,1.25),metal)
 }
 for(let y of [.124,1.084])box(0,y,-4.209,11.534,.053,.059,deep,metal);
 box(0,1.128,-4.199,11.59,.055,.111,beam,oak);
 for(let s of sides){
    plant(s*5.222,.002,-3.574,1.223,deep,true);
    for(let j=0;j<3;j++){
      let x=s*(4.49-j*.946);
      box(x,.66,-4.245,.831,.285,.294,shade(wood,1.32),oak);
      box(x,.783,-4.224,.876,.061,.321,beam,oak);
      for(let m=-5;m<=5;m++){
         let dx=x+m*.074,y=.95+.3*r(),z=-4.26+.176*r(),col=[0xff9399,ivory,0xffb641,0xe7487b][(j+m+9)%4];
         rod([dx,.753,-4.223],[dx,y,z],.012,.006,0x428957,0,4);
         for(let a=0;a<3;a++)egg(dx+.061*cos(2*a),.84+.048*r(),z+sin(2*a)*.062,.109,.04,.062,[0x366f50,0x8dba58,0x488859][a],0,2*a,0,a*.48);
         for(let a=0;a<4;a++)egg(dx+.044*cos(half*a),y+.039*sin(half*a),z,.045,.049,.039,col,2,0,0,0,1.24);
         egg(dx,y,z+.048,.032,.031,.031,0xffb538)
      }
    }
 }
 // Woven curtain panels are held in at the ties. Small brass dots catch the evening sun.
 function curtain(s,origin,w,sweep,color){
    let p=[],ii=[],uv=[];
    const at=(u,t)=>{
       let slide=Math.exp(-((t-.383)**2)*24),folds=sin(u*PI*12+1.42*t);
       let x=origin+s*(w*u*(.89+.11*t)-slide*(sweep+u*w*.453));
       let z=bz+.283+(.104-.081*slide)*folds+.062*(1-t);
       return [x,.096+t*3.641+(.062+.029*cos(7*u))*folds*(1-t),z]
    };
    let L=47,M=18;
    for(let i=0;i<=M;i++)for(let j=0;j<=L;j++){
       let idx=i*(L+1)+j,xyz=at(j/L,i/M);p.push(...xyz);uv.push(j/L,i/M);
       if(i<M&&j<L)ii.push(idx,idx+1,idx+L+1,idx+1,idx+L+2,idx+L+1)
    }
    let geom=own(new T.BufferGeometry());
    geom.setAttribute('position',new T.Float32BufferAttribute(p,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(ii);geom.computeVertexNormals();
    k.bake(geom,0,0,0,1,1,1,color,linen,1);
    for(let t of [.043,.066,.91])cable(Array.from({length:31},(_,j)=>at(j/30,t)),.012,cream,linen);
    let [x,y,z]=at(.5,.381);
    egg(x,y,z,w*.39,.071,.128,oldGold,metal);
    cable([[x,y,z+.113],[x+.13*s,y-.166,z+.182],[x+.062*s,y-.42,z+.127]],.014,cream,linen);
    cyl(x+.062*s,y-.455,z+.133,.162,.046,.016,cream,reed);
    for(let j=0;j<7;j++){
       let [x,y,z]=at(j/6,.985);ring(x,y+.092,z,.047,.009,oldGold,metal,half)
    }
 }
 for(let s of sides){
    curtain(-s,5.685*s,1.094,.02,deep);
    for(let j=0;j<2;j++)plant(s*(4.23-j*.665),.777,bz+.108,.359+.23*j,ivory);
    for(let j=0;j<4;j++)box(s*(2.14+.085*j),.899,bz+.097,.071,.274+.043*j,.154,[tint,deep,rust,cream][j],paper,0,0,j===3?.152*s:0)
 }
 rod([-5.718,3.795,-2.493],[5.718,3.795,-2.493],.034,.034,oldGold,metal);
 // Three scallops of lights. Keep the central skyline clear.
 for(let j=-1;j<=1;j++){
    let curve=[];
    for(let i=0;i<=16;i++){
       let a=i/16,x=(a-.5)*3.768+j*3.768,y=3.694-(.47+.119*abs(j))*sin(a*PI),z=-2.417+.181*sin(a*PI);
       curve.push([x,y,z]);
       if(i%2===1){
          box(x,y-.049,z,.031,.096,.031,wood,metal);
          egg(x,y-.116,z,.044,.059,.044,i%4===1?cream:neon,light,0,0,0,2.86)
       }
    }
    cable(curve,.012,wood,metal)
 }
 // Lobed trailing vines in two hanging baskets.
 for(let s of sides){
    let x=s*4.273,y=2.829+(s===1?.31:0),z=-2.039;
    for(let j=0;j<3;j++){
       let a=j*tau/3;
       rod([x,y+.782,z],[x+.197*cos(a),y-.183,z+.197*sin(a)],.008,.01,cream,linen,5)
    }
    cyl(x,y-.113,z,.242,.136,.253,beam,reed,14);
    for(let i=0;i<8;i++){
       let a=i*2.39;
       for(let j=0,n=5+8*r();j<n;j++){
          let u=x+(.283+.061*sin(i+j*.641))*cos(a),v=z+.24*sin(a)+.025*cos(j),q=y+.094-.074*j-.05*r();
          egg(u,q,v,.072,.093,.042,[0x527454,0x98c357,0x4c8944,0x356541][(j+i)%4],0,-a*.486,.67,.84*(j%2?1:-1));
       }
    }
 }
 // A pair of tall record cases on the inland wall.
 at(-5.426,0,.697,half,()=>{
    rack(-2.192,0,1.963,2.55,5,false,.529,wood);
    rack(2.225,0,2.018,2.46,5,true,.531,wood);
    box(0,.56,.028,2.373,1.11,.59,wood,oak);
    for(let x of [-.785,0,.785]){
       box(x,.604,.334,.731,.876,.027,beam,groove);
       box(x,.951,.372,.221,.032,.05,oldGold,metal);
    }
    box(0,1.136,.055,2.452,.097,.699,beam,oak);
    pad(0,1.397,.089,1.175,.431,.453,.072,deep,oak);
    for(let s of sides){
       rod([s*.405,1.387,.292],[s*.405,1.387,.33],.158,.158,ink,groove,22);
       ring(s*.405,1.385,.335,.162,.014,oldGold,metal);
       box(.856*s,1.226,.108,.306,.08,.281,ink,metal)
    }
    board(0,1.481,.326,.424,.112,'FM 107.7',0xffc578,ink,0,0,0,1.76);
    for(let j=-2;j<=2;j++)rod([j*.079,1.321,.303],[j*.079,1.321,.367],.027,.027,oldGold,metal);
    for(let j=0;j<4;j++){
       ring((j-1.5)*.551,2.24,-.024,.237,.031,shade(beam,.73),oak);
       let x=(j-1.5)*.551;rod([x,2.236,-.09],[x,2.236,.036],.218,.218,ink,glass,30);
       rod([x,2.236,.038],[x,2.236,.049],.079,.079,[tint,neon,pine,red][j],paper)
    }
    board(0,2.724,.043,1.65,.247,'今夜 · 开播',deep,cream,0,0,0,1.46);
    glow(0,2.92,.08,1.87,.036,.036,neon,2.31);
    plant(-2.697,2.605,.067,.721);plant(2.058,2.516,.019,.661,tint);
    shadeLamp(.886,1.271,.053,.201,cream,1.19)
 });

 // Galley kitchen with a tea station, enamel vessels and a rice cooker.
 at(5.384,0,1.196,-half,()=>{
   box(0,.511,0,4.35,.974,.602,wood,oak);
   box(0,1.024,0,4.38,.088,.676,chalk,0);
   box(0,1.437,-.246,4.311,.849,.056,shade(neon,.8),tile);
   for(let j=-3;j<=3;j++){
      let x=j*.606;
      box(x,.561,.304,.567,.805,.062,j%2?deep:shade(deep,.912),reed);
      box(x,.842,.363,.136,.034,.041,oldGold,metal);
      box(x,2.332,-.093,.581,.937,.478,wood,oak);
      box(x,2.345,.163,.543,.883,.041,beam,oak);
      box(x,2.345,.189,.473,.799,.012,j%2?wall:chalk,paper);
      egg(x+.148,2.038,.239,.039,.041,.036,oldGold,metal)
   }
   glow(0,1.856,.07,4.316,.037,.104,cream,1.712);
   for(let j=-1;j<=1;j++){
      let x=1.78+.229*j;
      cyl(x,1.173,.089,.221,.097,.097,[tint,pine,cream][j+1],0);
      cyl(x,1.287,.089,.046,.101,.097,wood,oak);
      board(x,1.176,.19,.096,.101,['糖','茶','盐'][j+1],chalk,edge)
   }
   box(0,1.076,.022,.84,.021,.522,ink,metal);
   for(let x of [-.317,.317])for(let z of [-.181,.18])egg(x,1.096,z,.031,.019,.031,edge,metal);
   egg(0,1.222,.034,.221,.182,.181,0xc64b36,metal);
   ring(0,1.324,.046,.168,.021,ink,metal);cyl(0,1.38,.025,.043,.12,.12,oldGold,metal);
   rod([-.16,1.21,.048],[-.318,1.332,.048],.067,.033,red,metal);
   for(let j=0;j<5;j++){
      let x=j*.153-.977;
      rod([x,1.658,-.109],[x,1.423,-.108],.011,.013,wood,oak);
      egg(x,1.378,-.103,.049,.071,.027,j%2?oldGold:ink,metal)
   }
   rod([-1.062,1.652,-.106],[-.25,1.652,-.106],.018,.018,oldGold,metal);
   for(let j=0;j<4;j++)cup(.532+j*.186,1.071,.158,j%2?cream:pine);
   pad(-1.473,1.257,.021,.554,.379,.496,.138,0xefe1c3,metal);
   pad(-1.473,1.423,.02,.556,.146,.496,.073,deep);
   pad(-1.473,1.256,.262,.224,.107,.066,.035,ink,metal);
   glow(-1.471,1.262,.294,.137,.047,.024,aqua);
   plant(-1.963,1.082,.078,.449,oldGold);
   for(let j of [-1,1])lamp(j*1.113,1.68,.282,2.013,cream,.86)
 });
 // The trophy shelf doubles as a contact sheet of the player's own collection.
 at(-.08,0,4.047,PI,()=>{
   box(0,.42,0,4.19,.79,.337,wood,oak);
   box(0,.844,0,4.212,.083,.427,beam,oak);
   for(let j=-2;j<=2;j++){
      box(j*.823,.447,.193,.781,.644,.049,deep,reed);
      box(j*.823,.654,.235,.151,.035,.035,oldGold,metal)
   }
   for(let j=0;j<3;j++){
      let x=(j-1)*1.477,y=2.035;
      box(x,y,-.071,1.4,.911,.091,wood,oak);
      box(x,y,-.017,1.352,.85,.026,oldGold,metal);
      let photo=printSource(g,h.prints[j]);
      if(photo)snapshot(x,y,.007,1.318,.818,photo,0,0,0,.9);
      else board(x,y,.007,1.318,.818,'等待冲印',0x393453,cream,0,0,0,.9,'回到地标重新拍摄');
      smudge(x,y,-.113,1.131,.741,.49);
      box(x,2.69,.044,.419,.073,.192,deep,metal);
      glow(x,2.649,.067,.342,.026,.14,cream,1.667);
      board(x,1.472,.027,.274,.096,'0'+(j+1)+' / 07',wood,cream)
   }
   for(let i=0;i<7;i++){
      let x=(i-3)*.314,z=.062,got=g.book.save.clear.includes(i);
      cyl(x,.923,z,.083,.109,.093,wood,oak);cyl(x,.969,z,.036,.093,.069,oldGold,metal);
      if(got){
         rod([x,.985,z],[x+.061,1.226,z],.039,.011,oldGold,metal);
         ring(x+.038,1.169,z,.114,.021,oldGold,metal);
         egg(x,1.126,z,.069,.051,.052,i%2?red:aqua,light)
      }else ring(x,.999,z,.065,.018,deep,metal,0,half)
   }
   for(let s of sides){plant(1.841*s,.901,.041,.506,deep);books(1.391*s,.892,.042,.387,.354,.201)}
   lamp(0,2.628,.639,2.864,cream,1.226)
 });
 at(4.054,0,4.065,PI,()=>{
    box(0,1.264,.013,1.431,2.549,.166,edge,oak);
    box(0,1.226,.123,1.236,2.433,.086,deep,groove);
    for(let y of [.566,1.787])box(0,y,.18,1.016,.904,.033,shade(deep,.76),oak);
    board(0,1.821,.216,.573,.262,'07  ·  07',beam,chalk);
    egg(.469,1.062,.243,.067,.061,.094,oldGold,metal);
    for(let s of sides)box(s*.632,1.239,.176,.082,2.496,.095,beam,oak);
    glow(0,2.667,.184,.508,.117,.138,neon);
    lamp(0,2.293,.496,2.624,neon,1.31)
 });
 at(-3.373,0,4.017,PI,()=>{
    poster(-.192,2.141,.038,1.026,1.414,1,'夜航','MIDNIGHT   07',0x365574,cream,.037);
    poster(.974,1.996,.054,.913,1.211,3,'梧桐','BUND   FM',0xd8534f,ivory,-.065);
    note(1.606,1.697,.104,ivory,.15,'晴天');
    glow(-.031,2.92,.098,2.107,.022,.057,neon,1.63)
 });
 // Warm, radial pools of light and a cooler bounce from the window.
 lamp(-3.123,2.98,2.87,3.682,0xffbe80,1.47);
 lamp(-2.939,2.626,-1.678,3.941,0xffdfa1,1.281);
 lamp(2.964,2.68,-1.632,3.599,0xffce94,1.069);
 lamp(.077,2.646,1.217,4.43,ivory,.932);
 lamp(-3.383,2.125,-3.221,3.468,neon,1.096);
 lamp(2.485,2.023,-3.25,3.401,neon,1.241);
 lamp(0,1.521,-4.183,3.81,0xffbb91,1.154)
}
// Can disappear for the plan view.
export function rafters(k,h){
 const [,wall,wood,beam,,neon]=schemes[h.wall];
 const {box,rod,cyl,egg,ring}=k;
 box(0,3.957,.016,11.699,.166,8.652,shade(wall,.692),reed);
 for(let j=-2;j<=2;j++){
    let x=j*2.45;
    box(x,3.799,.002,.139,.192,8.59,wood,oak);
    for(let t of [-1,1]){
       box(x+t*.071,3.823,.061,.018,.037,8.57,beam,oak)
    }
 }
 for(let z of [-3.156,.484,3.312])box(0,3.767,z,11.629,.184,.198,wood,oak);
 for(let [x,y,z,r] of [[-3.12,2.94,2.87,.324],[-2.939,2.83,-1.062,.289],[3.192,2.865,1.613,.294],[.017,3.041,1.28,.459]]){
    rod([x,y+.174,z],[x,3.91,z],.018,.019,ink,metal);
    cyl(x,y+.226,z,.21,.061,.061,oldGold,metal);
    egg(x,y,z,r,r*.686,r,ivory,light,0,0,0,1.767);
    for(let j=-4;j<=4;j++)ring(x,y+r*.145*j,z,r*sqrt(1-(j*.215)**2),.009,shade(neon,1.29),reed,0,half);
    for(let s of [-1,1])cyl(x,y+s*.673*r,z,.027,r*.336,r*.336,wood,oak)
 }
}
