import {metal,light,linen,oak,glass,reed,ivory,oldGold as gold,ink,shade} from './setwork';
import {pot} from './shopwares';
import {steam} from './savory';
const {sin,cos,PI}=Math;
const red=0xe5412c,bread=0xe6973e,wood=0x6c393a,leaf=0x248765,pearl=0xffdda0;
function bamboo(k,x,n){
 const {at,cyl,box,egg}=k;
 at(x,1.045,.131,0,()=>{
   for(let i=0;i<n;i++){
      const y=i*.205;
      cyl(0,y+.096,0,.197,.377,.37,0xd57e32,reed,17);
      for(let l of [.014,.167])cyl(0,y+l,0,.028,.386,.386,pearl,reed,17);
      box(.004,y+.094,.38,.059,.098,.017,0x8f3b1d,oak)
   }
   let h=n*.205;
   cyl(0,h+.056,0,.114,.387,.234,bread,reed,19);
   box(0,h+.13,0,.194,.069,.042,wood,oak);
   steam(k,0,h,.14,.416,1.243,.925,x)
 })
}
function kitchen(k,m){
 const {at,cyl,box,egg,rod,ring,glow}=k,i=m.i;
 if(i===7){
    for(let j=-1;j<=1;j++)bamboo(k,j*.803,j===0?7:j<0?4:5)
 }else if(i===1||i===0){
    box(0,3.264,.032,2.278,.139,.177,ink,metal);
    for(let j=0;j<7;j++){
       let x=(j-3)*.291,h=2.36+.171*sin(j*7.8);
       if(i===1&&j%2===1){
          for(let l=-4;l<=4;l++){
             const d=.014*abs(l);
             cyl(x+.024*l,2.775-d,.023,.931+.033*l,.011,.012,0xf1c671,reed,5)
          }
          box(x,2.633,.023,.221,.126,.138,red,linen)
       }else{
          ring(x,3.218,.186,.077,.012,gold,metal);
          rod([x,3.154,.166],[x,h,.218],.016,.022,i===0?wood:0x8292ad,metal,7);
          if(j%2===0)egg(x,h,.211,.134,.214,.051,j%3?0x8995a4:bread,metal,-.31,0,.03);
          else{
             box(x,h,.214,.19,.337,.051,gold,metal);
             for(let s of [-1,0,1])box(x+.047*s,h,.246,.012,.226,.017,ink)
          }
       }
    }
    for(let s of [-1,1]){
       const x=s*.572;
       cyl(x,1.119,.188,.179,.431,.431,ink,metal);
       cyl(x,1.223,.188,.044,.336,.328,0xff6212,light,17,2.6);
       if(i===1||s===1){
          cyl(x,1.523,.188,.53,.331,.361,0xa9aebb,metal,18);
          cyl(x,1.781,.188,.049,.382,.382,ivory,metal);
          cyl(x,1.806,.188,.016,.353,.353,0xb14c24,glass);
          for(let t of [-1,1])box(x+t*.381,1.708,.188,.146,.044,.186,ink,metal);
          steam(k,x,1.783,.19,.746,1.244,1.364,s);
       }else{
          cyl(x,1.322,.187,.146,.392,.481,ink,metal,18);
          for(let n=0;n<12;n++){
             const h=n*2.396,c=.322*Math.sqrt(n/12);
             egg(x+c*sin(h),1.422,.186+c*cos(h),.079,.073,.079,pearl)
          }
          steam(k,x,1.443,.24,.693,.91,.914)
       }
    }
 }else if(i===4){
    for(let q=0;q<12;q++){
       const x=(q-5.5)*.199;
       const h=2.443+.411*sin(q*1.647);
       const z=q%2===0?.241:.068;
       cyl(x,1+h*.5,z,h,.029,.041,q%3===0?leaf:0x819a3a,reed,7);
       for(let u=0;u<6;u++){
          let y=1.176+.336*u;
          cyl(x,y,z,.037,.051,.044,0x305434,reed,8);
          if(u>1&&(u+q)%2===1)egg(x+.102*cos(u*4),y+.193,z+.113,.081,.236,.029,[leaf,0x5fa741,0x20735a][q%3],0,.274,.35,cos(u+q)*1.146)
       }
    }
    for(let t of [-1,1])pot(k,.716*t,.422,.994,t>0?gold:ivory,false,1.073)
 }
}
const abs=Math.abs;
function creams(k,m,pr){
 const {i,tone,ink:color}=m;
 const {at,box,rod,cyl,egg,glow,ring}=k;
 if(i===3){
    for(let n=0;n<37;n++){
       const a=n*2.394;
       let x=sin(a)*(.733+.382*sin(n*17.13)),y=2.217+cos(a)*(.931+.38*sin(n*3.75));
       egg(x,y,.176,.093,.249,.094,n%2?leaf:0x369153,0,0,.188,a);
       for(let q=0;q<5;q++){
          const b=q*1.257;
          egg(x+.107*sin(b),y+.108*cos(b),.308,.094,.14,.081,[0xff848a,0xffac81,0xc9353b,0xe74772][n%4],0,0,0,-b)
       }
       egg(x,y,.393,.082,.076,.071,pearl)
    }
    pr.board(0,2.215,.548,1.49,.448,'花好月圆',color,ivory,0,0,-.113,1.17,'',2);
    return
 }
 if(i===5){
    for(let n=0;n<3;n++){
       let r=.816-n*.187,y=1.315+n*.419;
       cyl(0,y,.101,.417,r,r,0xf08e92,0,27);
       cyl(0,y+.196,.101,.134,r*1.03,r*1.03,ivory,0,27);
       for(let j=0;j<12;j++){
          let x=r*sin(j*PI/6),z=.101+r*cos(j*PI/6);
          egg(x,y+.136,z,.118,.161,.099,ivory);
          egg(x*.897,y+.279,z*.897,.088,.112,.088,red)
       }
    }
    egg(0,2.923,.061,.561,.444,.373,ivory);
    for(let a of [-1,1]){
       cyl(a*.367,3.27,.071,.339,.186,.021,ivory,0,8);
       egg(a*.207,2.945,.41,.042,.076,.039,ink);
       egg(a*.098,2.817,.422,.114,.061,.023,0xf3bc9c)
    }
    egg(0,2.889,.439,.049,.038,.029,tone);
    return
 }
 box(0,2.171,0,2.597,2.764,.52,0xb35b43,oak);
 box(0,1.749,.271,1.727,1.141,.083,ink);
 const fire=i===12?0xff5521:0xff7514;
 for(let n=0;n<16;n++){
    let a=(n+.5)*PI/16;
    box(1.036*cos(a),2.112+.911*sin(a),.398,.162,.427,.174,n%2?bread:0xaf5325,oak,0,0,a-PI*.5);
    rod([0,2.118,.325],[.893*cos(a),2.117+.865*sin(a),.326],.071,.156,ink,0,6);
    egg(.682*cos(a),1.523,.353,.078,.184+.253*sin(a*9)**2,.06,fire,light,0,0,.164,2.71)
 }
 box(0,1.114,.527,2.163,.169,.661,ink,metal);
 for(let n=-2;n<=2;n++){
    egg(n*.371,1.283,.615,.169,.134,.283,bread,reed,0,0,.241);
    for(let q=-1;q<=1;q++)box(n*.371,1.393,.661+.128*q,.193,.017,.028,pearl,reed,.721)
 }
 pr.board(0,3.267,.326,1.493,.314,m.line,color,ivory,0,0,0,1.139,'',2);
 steam(k,0,1.286,.567,.793,.743,.878)
}
function shelves(k,m,pr){
 const {at,box,glow,cyl,rod,ring,r,egg}=k,{i,tone,ink:shade,trim}=m;
 if(i===8){
    box(0,2.241,.046,2.227,2.397,.144,leaf,oak);
    for(let j=-1;j<2;j++){
       box(j*.626,2.513,.183,.549,1.263,.162,ivory,oak);
       box(j*.626,2.47,.274,.486,1.064,.026,0x173452,glass);
       box(j*.626,2.641,.304,.513,.046,.027,brass,metal);
       if(j!==0)glow(j*.66,1.47,.209,.169,.147,.116,gold,1.672)
    }
    pr.board(0,3.302,.171,1.76,.317,'外滩  ⇄  时光',shade,ivory,0,0,0,1.466);
    return
 }
 if(i===10){
    for(let j=0;j<5;j++){
       let y=1.142+j*.497;
       box(0,y,0,2.325,.078,.713,wood,oak);
       glow(0,y-.051,.332,2.303,.034,.04,trim,1.512);
       for(let l=-7;l<=7;l++){
          let h=.29+r()*.21,x=l*.144;
          box(x,y+h*.5,.077,.128,h,.377,[tone,shade,leaf,brass,bread,ivory][Math.floor(r()*6)],linen);
          for(let a of [.173,.748])box(x,y+a*h,.269,.117,.021,.016,gold,metal)
       }
    }
    for(let j=-1;j<2;j++)pr.print(.668*j,2.021,.449,.613,i+j,0,-.05,.137*j);
    return
 }
 for(let s of [-1,1]){
    at(.581*s,0,0,0,()=>{
       box(0,1.984,0,1.131,3.008,.917,i===2?tone:s===1?0x348ec6:0xbc2555,metal);
       pr.board(0,3.198,.481,.974,.36,s===1?m.seal:'冰镇',shade,ivory,0,0,0,1.224,'',2,256);
       box(0,2.186,.471,1.021,1.495,.071,ink,metal);
       for(let row=0;row<4;row++){
          const y=1.497+.356*row;
          for(let t=-2;t<=2;t++){
             const c=[red,0x41ae9c,bread,0x3568b1,0xc5776e][(t+row+2)%5];
             cyl(.184*t,y+.146,.564,.243,.077,.076,c,metal,9);
             cyl(.184*t,y+.256,.564,.016,.077,.078,ivory,metal,9);
             box(.184*t,y+.15,.643,.091,.076,.013,ivory)
          }
          glow(0,y,.612,.956,.027,.088,trim,1.91)
       }
       box(0,1.221,.481,.64,.183,.071,ink);
       glow(.413,1.336,.503,.121,.032,.04,0x75ffe0,2.313)
    })
 }
}
const brass=gold;
function record(k,m,pr){
 const {box,egg,ring,rod,glow,at}=k,{i,tone,ink:col,fire,trim}=m;
 if(i===15){
    for(let s of [-1,1])for(let j=0;j<4;j++)egg(s*(.824+j*.108),2.318,.198+j*.07,.194,1.391,.178,0x812449,linen);
    box(0,2.348,.194,2.223,2.36,.187,brass,metal);
    pr.print(0,2.371,.334,1.801,15);
    for(let j=-6;j<=6;j++)for(let side of [-1,1])glow(j*.162,2.361+1.229*side,.373,.062,.07,.078,pearl,2.276);
 }else if(i===6){
    for(let n of [-1,1]){
       egg(n*.568,1.567,0,.354,.422,.137,bread,oak);
       egg(n*.568,2.043,0,.306,.321,.139,0xd67521,oak);
       box(n*.568,2.439,.142,.119,1.496,.083,ink,oak);
       box(n*.568,3.137,.142,.223,.327,.122,wood,oak);
       for(let j=-1;j<=1;j++)box(n*.566+j*.042,2.363,.201,.013,1.463,.017,ivory,metal)
    }
 }else if(i===14){
    for(let j=0;j<3;j++){
       const y=1.496+j*.673;
       box(0,y,.193,2.143,.589,.502,0x293149,metal);
       for(let n=-5;n<=5;n++){
          const x=.169*n;
          for(let t=0;t<5;t++)glow(x,y+.077+t*.033,.459,.083,.029,.041,t===4?red:trim,1.72);
          rod([x,y-.109,.413],[x,y-.109,.517],.055,.056,gold,metal,9)
       }
    }
 }else{
    for(let t=0;t<4;t++)rod([0,2.196,.081+t*.052],[0,2.196,.15+t*.052],1.106-.054*t,1.106-.054*t,t%2?0x100e25:0x342a46,metal,42);
    for(let j=0;j<4;j++)ring(0,2.196,.351,.468+j*.124,.01,0x8569ac,metal);
    ring(0,2.196,.251,1.115,.039,fire,light,0,0,2*PI,0,2.89);
    rod([0,2.196,.341],[0,2.196,.375],.379,.379,tone,0,27);
    pr.board(0,2.196,.392,.694,.312,'晚风',col,ivory,0,0,0,1.311,'',2,256);
    rod([.93,3.343,.411],[.392,2.79,.479],.036,.027,gold,metal,7);
    box(.356,2.772,.459,.191,.103,.109,ivory,metal,0,0,.782)
 }
}
export function cornerpiece(k,m,pr){
 const {at,box,wall,glow}=k;
 const {i,mode,ink:col,wood:wooden,trim}=m;
 at(-3.243,0,-3.333,0,()=>{
    box(0,.569,0,2.588,1.082,1.116,wooden,oak);
    box(0,1.029,0,2.743,.098,1.244,brass,metal);
    box(0,2.3,-.267,2.811,2.786,.233,col,oak);
    for(let a of [-1,1]){
       box(1.337*a,2.254,.121,.116,2.693,.767,wooden,oak);
       box(1.329*a,2.254,.535,.044,2.657,.036,trim,metal)
    }
    box(0,3.653,.071,2.763,.198,.846,col,oak);
    glow(0,3.564,.458,2.738,.074,.051,m.fire,2.318);
    if(i===12||i===13||i===3||i===5)creams(k,m,pr);
    else if(mode===3)record(k,m,pr);
    else if(mode===0)kitchen(k,m);
    else shelves(k,m,pr)
 });
 if([0,1,4,7].includes(i))steam(k,-1.546,1.451,-1.53,.371,.701,.886)
}
