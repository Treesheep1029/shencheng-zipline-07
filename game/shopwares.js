import * as T from 'three';
import {oak,metal,glass,reed,light} from './setwork';
import {spotArt} from './shopprint';
import {glassWorks} from './shopkit';
const gold=0xd99f4b,honey=0xffbb69,cream=0xffe5b9,white=0xfff8eb,red=0xef4234,leaf=0x368554,ink=0x272033,jade=0x116756,cocoa=0x642d24;
const {PI,sin,cos}=Math;
const ball=new T.SphereGeometry(1,7,4);
function bead(k,x,y,z,w,h,d,col,v=0,yaw=0,pitch=0,roll=0){
 k.bake(ball,x,y,z,w,h,d,col,v,1,yaw,pitch,roll)
}
export function pot(k,x,z,s,c,blossom=false,y=.112){
 const {at,cyl,rod,r}=k;
 at(x,y,z,0,()=>{
   const h=s*.494,a=s*.275;
   cyl(0,h*.5,0,h,a*.73,a,c,metal,10);
   cyl(0,h*.883,0,h*.093,a*1.114,a*1.11,gold,metal,10);
   cyl(0,h+.005,0,.026,a*.926,a*.926,0x3b2428,0,9);
   for(let j=0;j<12;j++){
      const angle=j*2.397,w=s*(.181+.06*r()+.174*(j/12)),rise=s*(.49+.276*r()-.29*j/12);
      const u=w*sin(angle),v=w*cos(angle),b=[.935*u,h+rise,v];
      const tint=[0x489a68,0x82ae52,0x21604e,0x258256,0x52873c][j%5];
      rod([0,h*.93,0],[u*.446,h+rise*.59,v*.446],s*.021,s*.031,0x246642,0,4);
      const d=.54*Math.atan2(w,rise)+.187;
      bead(k,u*.684,h+rise*.714,v*.684,s*.095,.351*s,.039*s,tint,0,angle,d);
      if(j%2&&blossom){
         const col=[0xec3b47,0xff859f,0xffc624,0xef5474,0xfdaaaa][j%5];
         rod(b,[u,h+rise+.073*s,v],.094*s,.077*s,col,0,6);
         for(let l=0;l<4;l++){
           const u1=u+.059*s*sin(l*1.571),v1=v+.059*s*cos(l*1.571);
           rod([u1,h+rise+.032*s,v1],[u1,h+rise+.097*s,v1],s*.045,s*.057,l%2===0?0xffbab6:col,0,5)
         }
         cyl(u,h+rise+.094*s,v,s*.04,s*.031,s*.029,0xffd257,light,6)
      }
   }
 })
}
function dimSum(k,n,lid){
 const {cyl,box}=k;
 for(let j=0;j<n;j++){
   const b=.146*j;
   cyl(0,b+.064,0,.137,.284,.296,0xc46a31,reed,16);
   for(let h of [.011,.126])cyl(0,b+h,0,.022,.301,.301,0xfcba5d,reed,16)
 }
 const y=n*.146;
 if(lid){
    cyl(0,y+.036,0,.065,.289,.233,0xec9d43,reed,16);
    for(let j=-5;j<=5;j++)
       box(j*.04,y+.071,0,.026,.011,.48*cos(j*.198),0xf8b759,reed);
    box(0,y+.094,0,.164,.047,.048,cocoa,oak);
    return
 }
 cyl(0,y-.011,0,.019,.278,.278,0x7a3029,oak,16);
 for(let t=0;t<7;t++){
   let x=t===6?0:.169*sin(t*PI/3),z=t===6?0:.169*cos(t*PI/3);
   bead(k,x,y+.054,z,.079,.069,.079,cream);
   cyl(x,y+.114,z,.033,.043,.028,white,0,6);
   for(let j=0;j<3;j++)box(x+.038*cos(j*2),y+.12,z+.035*sin(j*2),.036,.018,.018,leaf,0,1.23*j)
 }
}
function bowls(k){
 const {cyl,rod}=k;
 cyl(0,.04,0,.072,.094,.126,0x184674,0,12);
 cyl(0,.146,0,.173,.124,.273,white,0,16);
 cyl(0,.216,0,.022,.265,.27,0x214a80,0,16);
 cyl(0,.234,0,.02,.245,.244,0xab4d13,0,16);
 for(let j=0;j<5;j++)bead(k,.117*cos(j*1.24),.254,.121*sin(j*1.24),.059,.02,.071,j===0||j===4?leaf:cream);
 for(let s of [-1,1])rod([-.298,.257,.072+.029*s],[.311,.262,.081+.029*s],.007,.009,cocoa,oak,5)
}
function soda(k,x,y,z,n){
 const {cyl}=k,col=[0xff9324,0xf13832,0x65b9df,0x36ae83][n%4];
 cyl(x,y+.125,z,.244,.062,.062,col,glass,9);
 cyl(x,y+.143,z,.128,.064,.064,n%2?0xf04d32:white,0,9);
 cyl(x,y+.273,z,.053,.062,.029,col,glass,9);
 cyl(x,y+.329,z,.083,.026,.021,col,glass,8);
 cyl(x,y+.382,z,.024,.032,.031,cream,metal,8);
 bead(k,x,y+.146,z+.059,.032,.039,.012,n%2?cream:col)
}
function sweets(k,i){
 const {cyl,rod}=k;
 cyl(0,.019,0,.028,.279,.307,cream,0,12);
 cyl(0,.038,0,.021,.301,.29,gold,metal,12);
 if(i===5){
    for(let m=0;m<2;m++){
       let h=m*.162+.049,r=m?.161:.248;
       cyl(0,h+.067,0,.148,r,r,0xff9b9a,0,14);
       cyl(0,h+.074,0,.031,r+.001,r+.001,white,0,14);
       cyl(0,h+.146,0,.039,r+.006,r,white,0,14);
       for(let j=0;j<(m?6:10);j++){
          let a=j*2*PI/(m?6:10),x=(r-.037)*cos(a),z=(r-.037)*sin(a);
          cyl(x,h+.177,z,.057,.041,.021,red,0,6);
          cyl(x,h+.208,z,.013,.026,.016,jade,0,5)
       }
    }
 }else if(i===12){
    for(let m=-1;m<=1;m++)for(let j=0;j<2;j++){
       const x=m*.163,z=j*.173-.081;
       cyl(x,.098,z,.084,.066,.082,honey,reed,9);
       cyl(x,.143,z,.021,.083,.081,0xde7e2e,reed,9);
       cyl(x,.156,z,.009,.061,.064,0xf7bd64,0,6);
       cyl(x,.168,z,.015,.022,.019,red,0,5)
    }
 }else{
    cyl(0,.127,0,.171,.177,.231,0xd88d47,reed,11);
    for(let m=-1;m<2;m++)for(let j=0;j<2;j++){
       const x=m*.108,top=[x*1.625,.5+.094*j+.074*abs(m),.114*(j?1:-1)];
       rod([x,.111,.02],top,.043,.068,0xe9993f,0,9);
       bead(k,...top,.066,.054,.068,0xffbb65);
       for(let t=0;t<3;t++)rod([x*1.409-.036,top[1]-.097*t,top[2]+.049],[x*1.409+.04,top[1]-.097*t-.033,top[2]+.049],.011,.009,cream,0,5)
    }
 }
}
const abs=Math.abs;
export function cabinet(k,i){
 const {at,box,cyl,rod,glow,poster}=k;
 const col=[gold,0xef754d,0x357da3,cream,leaf,0xcb4e5e,0x604579];
 if(i===0||i===7){
    at(-.504,0,.018,.17,()=>dimSum(k,i===0?2:4,true));
    at(.123,0,.055,-.1,()=>dimSum(k,1,false));
    at(.637,0,-.015,.051,()=>{cyl(0,.099,0,.182,.128,.131,cream,0,9);for(let j=0;j<8;j++)rod([0,.05,0],[cos(j)*.105,.36+.094*cos(3*j),sin(j)*.095],.006,.011,cocoa,oak,5)})
 }else if(i===1){
    for(let j of [-1,1])at(.398*j,0,.061,-.173,()=>bowls(k));
    for(let t=0;t<4;t++)box(.136,.033+.066*t,-.21,.458,.062,.163,t%2?gold:cocoa,oak)
 }else if(i===2||i===11){
    for(let x of [-.411,.411])at(x,0,.024,.04*x,()=>{
       box(0,.075,0,.753,.141,.512,i===11?0x106097:0xed582b,metal);
       poster(0,.076,.261,.696,.078,i,5);
       for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
          if(i===2||u===0)soda(k,u*.188,.08,v*.156,u+v+3);
          else {
             box(u*.197,.247,v*.154,.144,.318,.134,cream);
             box(u*.197,.327,v*.154,.148,.141,.14,u===-1?0xe13942:0x20769c);
             box(u*.197,.419,v*.154,.152,.067,.104,white)
          }
       }
    })
 }else if(i===3){
    for(let j of [-1,0,1])pot(k,j*.579,0,j?.612:.772,j?cream:0x427965,true,.009)
 }else if(i===4){
    bead(k,0,.168,0,.234,.166,.19,jade,glass);
    cyl(0,.303,0,.03,.154,.123,0x71c69d,glass,12);
    cyl(0,.342,0,.063,.044,.058,gold,metal,8);
    rod([.127,.14,0],[.336,.229,0],.088,.033,jade,glass,9);
    rod([.336,.218,0],[.388,.31,0],.044,.026,jade,glass,9);
    k.ring(-.232,.19,0,.112,.019,0x83af72,glass);
    for(let j of [-1,1])for(let v of [-1,1]){
       const x=(.521+.062*v)*j;
       cyl(x,.027,v*.141,.031,.109,.136,cream,0,9);
       cyl(x,.088,v*.141,.117,.069,.098,jade,glass,11);
       cyl(x,.146,v*.141,.018,.099,.1,gold,metal,11);
       cyl(x,.157,v*.141,.008,.087,.093,0xad5729,glass,11)
    }
 }else if([5,12,13].includes(i)){
    for(let j of [-1,1])at(.394*j,0,.029,j*.146,()=>sweets(k,i))
 }else if(i===6){
    for(let j of [-1,1])at(.37*j,0,0,-.35*j,()=>{
       box(0,.071,0,.352,.121,.261,cocoa,oak);
       rod([0,.061,-.068],[0,.437,-.141],.028,.021,ink,metal,7);
       bead(k,0,.247,.007,.159,.177,.068,j<0?0xe47226:0xe1b041,oak);
       bead(k,0,.435,.007,.121,.139,.064,j<0?0xe47226:0xe1b041,oak);
       box(0,.589,.043,.068,.526,.051,ink,oak);
       box(0,.847,.043,.108,.161,.061,cocoa,oak);
       rod([0,.311,.045],[0,.311,.078],.061,.061,ink,0,12);
       for(let l of [-1,0,1])box(l*.018,.522,.081,.007,.615,.009,cream,metal)
    })
 }else if(i===8){
    for(let j of [-1,1])at(.412*j,0,0,j*.139,()=>{
       box(0,.051,0,.74,.103,.379,cocoa,oak);
       box(0,.194,0,.667,.146,.292,j>0?0xa0292d:jade,metal);
       box(0,.317,0,.662,.13,.288,cream);
       box(0,.391,0,.698,.068,.318,ink,metal);
       for(let l=-3;l<=3;l++)box(l*.088,.318,0,.071,.094,.296,0x254766,glass);
       for(let m of [-1,1])glow(m*.337,.19,0,.02,.041,.053,honey)
    })
 }else if(i===9){
    box(0,.137,0,1.51,.239,.553,ink,metal);
    for(let j of [-1,1]){
       cyl(j*.383,.272,0,.042,.267,.267,0x100f20,glass,19);
       cyl(j*.383,.296,0,.013,.115,.115,j<0?red:gold,light,13);
       rod([j*.68,.258,-.218],[j*.64,.348,-.181],.017,.016,cream,metal);
       rod([j*.64,.348,-.181],[j*.515,.326,.065],.014,.012,cream,metal);
       for(let l=0;l<7;l++)glow(j*(.113+l*.085),.157,.284,.047,.018+.123*cos(l*1.817)**2,.014,l%3===0?red:0x5ee5c1,1.5)
    }
 }else if(i===10){
    for(let j=-1;j<=1;j++){
       for(let n=0;n<5+j*2;n++){
          const c=col[(j+2*n+7)%7];
          at(.54*j,.037+n*.07,0,.085*cos(j*8.13+n),()=>{
             box(0,0,0,.49,.068,.436,c);
             box(0,0,0,.467,.049,.441,cream);
             box(0,0,.217,.494,.065,.027,c);
             box(-.173,0,.234,.024,.053,.018,gold,metal)
          })
       }
    }
 }else{
    box(0,.276,0,1.234,.541,.426,i===15?0x3e3444:cocoa,oak);
    const y=i===15?.679:.335;
    for(let s of [-1,1]){
       rod([s*.266,y,.22],[s*.266,y,.27],.246,.246,ink,metal,18);
       for(let j=0;j<6;j++){
          const a=j*PI/3;
          rod([s*.266+.153*cos(a),y+.153*sin(a),.267],[s*.266+.153*cos(a),y+.153*sin(a),.284],.064,.064,0xa39c96,metal,10)
       }
       rod([s*.266,y,.267],[s*.266,y,.293],.053,.054,gold,metal,8)
    }
    if(i===15){
       rod([.505,.218,-.031],[.825,.218,-.031],.096,.162,ink,metal,12);
       rod([.825,.218,-.031],[.846,.218,-.031],.112,.117,honey,light,12);
       poster(0,.24,.219,.916,.253,i,5)
    }
 }
}
export function sales(i,mat){
 const k=glassWorks(i+4112,mat);
 cabinet(k,i);
 return k.seal()
}
export function tabletop(mat){
 const k=glassWorks(441,mat);
 const {box}=k;
 for(let s of [-1,1]){
    for(let t of [-1,1])box(s*.857,.551,t*.302,.08,.893,.081,0x803d27,oak);
    box(.86*s,.361,0,.123,.084,.629,cocoa,oak)
 }
 box(0,.326,0,1.837,.087,.091,cocoa,oak);
 box(0,.898,0,1.874,.154,.658,0x813922,oak);
 box(0,.991,0,1.97,.077,.83,gold,oak);
 box(0,.89,.351,1.779,.045,.038,honey,metal);
 return k.seal()
}
export function planter(i,mat){
 const k=glassWorks(i+8341,mat);
 pot(k,0,0,1,[0xc86439,0xffe6ab,0x237071,0x813b38][i%4],i>1,0);
 return k.seal()
}
