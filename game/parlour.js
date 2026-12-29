import {spotArt,printCut,hex} from './shopprint';
import {cabinet,pot} from './shopwares';
import {metal,oak,linen,light,glass,reed,paper,shade,oldGold as brass,ivory} from './setwork';
import {cornerpiece} from './cornerpiece';
import {paperShop} from './paperwork';
const {sin,cos,PI}=Math;
const hazel=0x603325,dark=0x271729,gold=0xffbf69,bone=0xfad8a1;
const quarter=[0,0,2,1,0,1,3,0,2,3,1,2,0,1,3,3];
// Eight or so distinct hues are used for stock on the shelves. Familiar
// products also appear as pieces in the little countertop games.
export const products=[0xe44f32,0x69c4b5,0xffc34d,0x8f3153,0xe7bf83,0x35649a,0xad773e,0xfce3ba,0x604677];
let source;
export function printer(k){
 const p=paperShop(k);
 if(!source){source=new Image();source.src=window.LANEART[5]}
 function print(x,y,z,w,i,a=0,pitch=0,r=0){
    const h=w*1.232;
    const {p:ctx,tex,cv}=p.sign(x,y,z,w,h,(c,W,H)=>{c.fillStyle=hex(spotArt[i].tone);c.fillRect(0,0,W,H)},a,pitch,r,.954,w>.711?392:256);
    const draw=()=>{
       if(!source.naturalWidth)return;
       ctx.drawImage(source,...printCut(i,source),0,0,cv.width,cv.height);tex.needsUpdate=true
    };
    if(source.naturalWidth)draw();
    else{source.addEventListener('load',draw,{once:true});k.clean(()=>source.removeEventListener('load',draw))}
 }
 k.poster=(x,y,z,w,h,id,n=0,f=0,a=0)=>{
    let o=spotArt[id];
    p.board(x,y,z,w,h,n===5?o.mark:o.title,o.ink,o.trim,a,0,0,.945,'',1,256)
 };
 return {...p,print}
}
export function identity(i){
 const o=spotArt[i],mode=quarter[i],studio=mode===3,clean=mode===2,cafe=mode===1;
 const top=[0x6b382d,0xffefd3,0x3d5374,0x2c243f][mode];
 const wood=[0x914128,0xb67d48,0x2b3956,0x742d33][mode];
 const wall=[0xe2b580,0xffedc6,0xf5efd6,0x49304c][mode];
 const fire=studio?i===9?0xff699d:0xffb041:clean?0x76eefa:0xffae5c;
 return {...o,i,mode,studio,clean,cafe,top,wood,wall,fire}
}
function frame(k,m){
 const {box,rod,glow,at}=k;
 const {tone,trim,ink,mode,wood,wall,top,studio,clean,fire}=m;
 // Wood wainscot and ornate ceiling. The front wall stays open for the
 // actual street beyond the glazing.
 box(0,2.21,-3.989,9.946,4.492,.187,wall,mode===0?7:0);
 box(0,4.626,0,9.93,.206,8.48,top,oak);
 for(let s of [-1,1]){
    box(s*4.902,2.267,0,.196,4.556,8.052,wall,0);
    at(s*4.801,0,0,-s*PI/2,()=>{
       box(0,.716,.031,7.877,1.439,.17,wood,oak);
       box(0,1.41,.123,7.901,.094,.178,trim,metal);
       for(let n=-5;n<=5;n++){
          box(n*.713,.731,.124,.628,1.091,.085,ink,oak);
          box(n*.713,.733,.171,.526,.991,.032,wood,oak)
       }
       for(let p of [-3.714,-1.466,1.477,3.705]){
          box(p,2.244,.154,.228,4.488,.28,ink,oak);
          box(p,2.238,.308,.077,4.278,.03,brass,metal)
       }
       box(0,3.907,.081,7.96,.23,.212,wood,oak);
       glow(0,3.804,.183,7.96,.032,.04,fire,1.442);
       for(let t=0;t<3;t++)box(0,4.023+t*.123,.142+t*.084,7.98,.143,.267,t===1?trim:ink,t===1?metal:oak)
    })
 }
 for(let t of [-2.56,.02,2.58]){
    box(0,4.27,t,9.463,.263,.235,ink,oak);
    box(0,4.137,t,9.134,.051,.247,brass,metal);
    for(let s of [-1,1]){
       rod([4.633*s,3.357,t],[3.621*s,4.311,t],.084,.08,wood,oak,5);
       box(4.127*s,4.069,t,.841,.196,.268,wood,oak)
    }
 }
 for(let j=-8;j<=8;j++){
    box(j*.519,4.509,0,.063,.105,7.996,wood,oak);
    if(studio&&j%2)glow(j*.519,4.443,0,.022,.047,7.83,j%3===0?fire:0x4cbee8,1.218)
 }
 const trimColor=clean?0x5293ae:wood;
 for(let t=0;t<=19;t++){
    const x=(t-9.5)*.471;
    if(mode===0||mode===3)box(x,2.443,-3.865,.317,3.884,.043,t%2?wood:shade(wood,.754),oak);
    if(t%3===1)box(x,2.031,-3.741,.065,3.863,.213,trimColor,oak)
 }
 box(0,3.957,-3.803,9.627,.336,.217,ink,oak);glow(0,3.796,-3.639,9.541,.041,.086,fire,1.594);
 // Marquetry and low brass inlays sit just above the floor.
 for(let d of [1,-1]){
    for(let t of [0,.123]){
       box((4.20-t)*d,.005,0,.026,.008,7.8,brass,metal);
       box(0,.005,(3.014-t)*d,8.446,.008,.028,brass,metal)
    }
    for(let n=-8;n<=8;n++)box(n*.498,.008,3.312*d,.13,.01,.13,tone,metal,.785)
 }
 if(mode===0||mode===1){
    box(.193,.011,1.001,2.38,.017,3.63,ink,linen);
    box(.192,.022,1.001,2.171,.008,3.45,tone,linen);
    for(let s of [-1,1]){
       for(let x of [.911,1.012])box(.192+s*x,.029,1.001,.028,.008,3.431,bone,linen);
       box(.192,.029,1.001+s*1.531,1.838,.012,.038,bone,linen)
    }
    for(let n=0;n<3;n++){
       let z=-.02+n*1.04;
       for(let t of [0,.051,.128])box(.191,.031+.001*t,z,.638-t,.006,.638-t,n>0&&t===.051?ink:t===0?tone:t===.051?ink:trim,linen,.785);
       box(.19,.036,z,.31,.006,.31,tone,linen,.7854)
    }
 }
}
export function streetWindow(k,m){
 const {box,cyl,rod,at}=k;
 const {ink,trim,wood,tone,studio}=m;
 at(0,0,3.941,PI,()=>{
    box(0,3.987,0,9.737,1.42,.236,wood,oak);
    box(0,3.271,.107,9.698,.139,.214,ink,oak);
    for(let s of [-1,1]){
       box(2.883*s,.519,0,3.877,1.036,.222,wood,oak);
       box(2.887*s,.956,.101,3.92,.137,.37,ink,oak);
       box(s*.974,1.673,0,.19,3.352,.231,ink,oak);
       box(s*.916,1.689,.131,.041,3.237,.047,brass,metal);
       box(s*.452,.363,0,.884,.711,.142,ink,oak);
       box(s*.452,.362,.092,.714,.489,.049,wood,oak);
       for(let x of [1.946,2.89,3.794,4.667])box(s*x,2.103,0,.094,2.41,.142,wood,oak);
       for(let x of [1.39,2.43,3.35,4.214])box(s*x,2.986,0,.047,.536,.088,wood,oak);
       box(s*2.854,2.718,0,3.672,.098,.101,wood,oak);
       box(s*.442,2.598,0,.837,.074,.133,wood,oak);
       box(s*.039,1.951,0,.065,2.55,.16,ink,oak);
       cyl(s*.153,1.265,.185,.559,.029,.029,brass,metal);
       for(let y of [1.027,1.51])rod([s*.153,y,.07],[s*.153,y,.197],.023,.024,brass,metal,8);
       for(let j=0;j<9;j++){
          const x=s*(1.153+j*.404);
          box(x,2.961,.161,.393,.681,.089,j%2?tone:studio?ink:ivory,linen);
          rod([x,2.663,.13],[x,2.663,.216],.191,.191,j%2?tone:studio?ink:ivory,linen,12)
       }
       box(s*2.967,2.92,.219,3.97,.031,.036,trim,metal)
    }
    paperShop(k).board(0,3.776,.174,3.234,.564,m.line,ink,ivory,0,0,0,.813,m.mark,2);
    box(0,.023,.586,1.89,.041,.877,ink,linen)
 })
}
function ceilingLamp(k,m,x,z,y,r){
 const {cyl,egg,ring,rod}=k,{fire,tone,trim,ink,mode}=m;
 rod([x,y+.24,z],[x,4.572,z],.019,.02,ink,metal,8);
 cyl(x,y+.379,z,.214,.087,.135,brass,metal);
 if(mode===0){
    egg(x,y,z,r,r*1.29,r,tone,light,0,0,0,1.917);
    for(let j=-5;j<=5;j++)cyl(x,y+sin(j*.241)*r*1.291,z,.027,r*cos(j*.241)+.008,r*cos(j*.241)+.008,0x983722,reed,16);
    for(let s of [-1,1])cyl(x,y+s*r*1.209,z,.101,r*.566,r*.46,ink,metal,16);
    cyl(x,y-r*1.525,z,.173,.024,.024,brass,metal,7);
    cyl(x,y-r*1.946,z,.174,.049,.024,0xe84b21,linen,7)
 }else{
    cyl(x,y+.181,z,.385,r*1.1,r*.314,mode===3?ink:tone,metal,20);
    cyl(x,y+.027,z,.047,r*1.104,r*1.101,trim,light,20,1.618);
    egg(x,y+.015,z,r*.887,r*.364,r*.887,fire,light,0,0,0,2.06);
    ring(x,y-.037,z,r*1.01,.019,brass,metal,0,PI/2)
 }
}
function lights(k,m){
 const {lamp}=k;
 const {studio,cafe,clean,fire,trim}=m;
 for(let s of [-1,1]){
   ceilingLamp(k,m,s*2.538,-1.502,s<0?3.03:2.967,.303);
   ceilingLamp(k,m,s*2.996,1.488,s<0?2.891:3.045,.376);
   lamp(s*2.584,2.373,-1.43,3.43,studio?s<0?0xff9d4e:0xff88cb:clean?0xbce8ff:0xffcf7e,1.538);
   lamp(s*2.83,2.41,1.509,3.465,studio?s<0?0x82b9ff:0xff64b6:fire,1.546);
   lamp(s*3.258,1.698,-3.162,1.942,trim,1.388)
 }
 lamp(0,2.476,-1.32,2.935,0xffceb3,1.695);
 lamp(0,2.79,-3.231,1.991,fire,1.443);
 lamp(-3.84,1.822,.588,1.967,studio?0x41ddee:0xffca89,1.056);
 lamp(3.421,1.76,.137,2.539,studio?0xff7449:0xffbe8d,1.195);
 for(let s of [-1,1])lamp(s*1.55,2.173,3.696,4.369,cafe?0xffeac4:0xd2ecff,.933)
}
export function parlour(k,m){
 frame(k,m);lights(k,m)
}
function grains(k,m,x,y,theme){
 const {box,cyl,r}=k;
 const color=products[Math.floor(r()*products.length)];
 const size=.21+.17*r();
 if(theme===0){
    box(x,y+size*.5,.028,.198,size,.241,color,paper);
    box(x,y+size*.71,.154,.151,size*.417,.012,ivory,paper);
    box(x,y+size*.68,.162,.047,.069,.009,shade(color,.691),paper,0,0,.784);
    box(x,y+.024,.152,.189,.02,.021,brass,metal)
 }else if(theme===1){
    cyl(x,y+.108,.017,.208,.097,.094,color,glass,9);
    cyl(x,y+.227,.017,.054,.094,.044,color,glass,9);
    cyl(x,y+.293,.017,.084,.046,.037,color,glass,9);
    cyl(x,y+.349,.017,.023,.048,.048,brass,metal,9);
    cyl(x,y+.108,.017,.085,.098,.098,ivory,0,9);
    box(x,y+.114,.114,.061,.063,.009,color,0,0,0,.778)
 }else if(theme===2){
    const height=.185+.174*r();
    cyl(x,y+height*.5,.028,height,.089,.096,color,metal,10);
    cyl(x,y+height+.007,.028,.036,.106,.106,m.trim,metal,10);
    box(x,y+height*.5,.125,.103,height*.59,.013,ivory,0);
    box(x,y+height*.46,.134,.049,height*.31,.008,m.tone,0)
 }else{
    for(let sign of [-1,1]){
       const h=size*(sign<0?1:1.118),c=sign>0?m.ink:color;
       box(x+.061*sign,y+h*.5,.031,.113,h,.273,c,paper);
       for(let t of [.14,.651,.872])box(x+.061*sign,y+t*h,.172,.109,.026,.018,brass,metal)
    }
 }
}
function stock(k,m,len,style=0){
 const {at,box,glow,dark:ao,r}=k;
 const {ink,wood,trim,studio,fire,i}=m;
 box(0,1.801,-.247,len,3.494,.083,ink,oak);
 box(0,.508,-.013,len,.863,.52,wood,oak);
 ao(0,.044,len*.724,.621,.509);
 for(let s of [-1,1]){
    box(s*(len/2-.048),1.811,0,.091,3.362,.578,wood,oak);
    box(s*(len/2-.046),1.862,.299,.03,3.276,.021,brass,metal);
    const u=s*(len/4-.027);
    box(u,.494,.257,len*.5-.147,.708,.032,ink,oak);
    box(u,.494,.287,len*.5-.216,.62,.034,wood,oak);
    box(s*.139,.538,.337,.131,.049,.064,trim,metal)
 }
 for(let l=0;l<=5;l++){
    const y=.944+l*.484;
    box(0,y,.014,len,.069,.587,wood,oak);
    box(0,y+.012,.319,len,.026,.036,brass,metal);
    if(l>0)glow(0,y-.051,.234,len-.113,.022,.038,fire,1.604);
    if(l>=5)continue;
    const n=Math.floor((len-.202)/.251);
    const theme=i===10||m.studio?3:i===12?0:i===2?1:(l+style)%3;
    for(let j=0;j<n;j++){
        let x=(j-(n-1)*.5)*(len-.202)/n;
        if((i===3||i===4&&l%2===1||l===2&&style===3)&&j%2===1){
           pot(k,x-.103,.008,i===4?.251:.312,j%3===0?ivory:m.tone,i===3,y+.046)
        }else if(!((i===3||i===4&&l%2===1||l===2&&style===3)&&j%2===0)&&r()<.938)grains(k,m,x,y+.038,theme)
    }
 }
 if(studio&&style%2===0){
    for(let j of [-1,1])at(j*.517,.983,.275,0,()=>{
       box(0,.767,0,.83,1.556,.517,0x322335,oak);
       for(let [h,size] of [[.491,.328],[1.202,.198]]){
          for(let [dep,v,c] of [[.278,1,brass],[.316,.916,dark],[.351,.685,0x53515d],[.382,.344,0x140f1c]]){
             k.rod([0,h,dep-.044],[0,h,dep],size*v,size*v,c,metal,18)
          }
       }
    })
 }
}
function counter(k,m,pr){
 const {at,box,cyl,dark:ao,wall,glow,rod}=k;
 const {i,wood,ink,tone,trim,studio,fire}=m;
 at(.308,0,-1.684,0,()=>{
   const w=6.541;
   wall(0,0,w,1.118,1.159);
   ao(0,.062,w*.777,.74,.78);ao(0,.006,w*.661,.99,.491);
   box(0,.537,0,w,1.045,.866,wood,oak);
   box(0,.136,0,w+.086,.197,.911,ink,oak);
   box(0,.91,0,w+.096,.127,.92,ink,oak);
   for(let j=-19;j<=19;j++)box(j*.161,.531,.453,.059,.633,.061,shade(wood,.586),oak);
   for(let y of [.231,.898,1.017])box(0,y,.459,w-.027,.037,.041,brass,metal);
   box(0,1.016,.047,w+.139,.103,1.003,ink,oak);
   box(0,1.102,.047,w+.17,.117,1.119,studio?0x462a37:0xb7795a,oak);
   glow(0,.969,.466,w,.029,.026,fire,1.996);
   box(-.184,.602,.496,2.386,.643,.101,ink,metal);
   pr.board(-.184,.61,.554,2.271,.524,m.title,tone,ivory,0,0,0,1.08,m.mark,2);
   // Mechanical till, keys, paper spool and brass bell.
   at(1.347,1.167,.171,-.248,()=>{
      box(0,.116,0,.58,.22,.476,ink,oak);
      box(0,.216,0,.544,.044,.471,brass,metal);
      box(0,.309,-.078,.513,.241,.209,wood,oak);
      box(0,.401,-.024,.391,.107,.117,ink,metal);
      glow(0,.404,.037,.325,.077,.023,0xffd37a,1.149);
      box(0,.524,-.091,.338,.173,.021,ivory,paper,-.011,-.17);
      for(let j=-3;j<=3;j++)for(let l=0;l<3;l++)cyl(j*.069,.249+.016*l,.197-.072*l,.043+.024*l,.026,.026,j===-3?0xe93728:ivory,0,7);
      box(0,.084,.241,.51,.118,.044,wood,oak);
      box(0,.099,.279,.166,.028,.063,brass,metal)
   });
   cyl(.73,1.186,.282,.027,.109,.117,dark,metal);
   k.egg(.73,1.223,.282,.1,.057,.103,brass,metal);
   cyl(.73,1.297,.282,.051,.016,.021,brass,metal);
   // Street special in a lit display cabinet.
   at(-1.912,1.164,-.005,-.103,()=>{
      box(0,.061,0,2.051,.121,.811,tone,oak);
      box(0,.133,0,2.123,.041,.878,trim,metal);
      at(0,.154,0,0,()=>cabinet(k,i));
      for(let s of [-1,1]){
         rod([.97*s,.145,-.36],[.97*s,1.152,-.36],.021,.02,brass,metal,7);
         rod([.97*s,1.155,-.362],[.97*s,1.155,.294],.021,.02,brass,metal,7)
      }
      glow(0,1.138,.307,1.904,.027,.037,bone,1.77);
      box(0,1.178,.307,2.034,.061,.111,ink,metal);
      pr.board(0,.071,.42,1.34,.116,m.line,ink,ivory,0,0,0,.951,'',1,512)
   });
   at(2.471,1.195,.101,.184,()=>{
      box(0,.34,0,.802,.715,.042,hazel,oak,0,-.16);
      pr.board(0,.344,.041,.762,.667,m.seal,ink,trim,0,-.16,0,.974,m.line,2);
      box(0,.057,0,.871,.07,.433,brass,metal)
   })
 });
 wall(0,-3.21,9.642,3.17,2.063);
 at(3.213,0,-3.453,0,()=>stock(k,m,2.632,1));
 box(.155,.021,-2.547,5.113,.121,1.214,ink,oak);
}
function niches(k,m,p){
 const {at,box,cyl,egg,rod,glow,ring}=k;
 const {i,title,mark,ink,tone,trim,studio,wood,cafe,clean,fire}=m;
 // Back bar.
 at(0,0,-3.576,0,()=>{
   box(0,1.079,0,3.79,2.198,.444,wood,oak);
   box(0,.949,.242,3.824,.171,.448,ink,oak);
   box(0,2.337,.121,3.735,2.78,.26,ink,oak);
   box(0,2.711,.266,3.603,1.602,.132,wood,oak);
   if(studio){
      for(let j=-17;j<=17;j++){
         const x=j*.101,h=.181+.568*sin(j*2.343)**2;
         glow(x,1.506+h*.5,.35,.059,h,.051,j%3===0?0xffb51c:0xf43b61,1.462)
      }
      for(let s of [-1,1])ring(1.379*s,2.827,.383,.423,.027,fire,light,0,0,6.283,0,2.136)
   }else if(cafe){
      for(let j=-6;j<=6;j++)box(j*.278,2.413,.338,.084,2.422,.071,tone,oak);
      for(let s of [-1,1])pot(k,1.492*s,.421,.866,ivory,true,1.03)
   }else if(clean){
      for(let j=-5;j<=5;j++)glow(j*.293,2.461,.36,.025,2.353,.028,fire,1.211)
   }else{
      ring(0,2.365,.291,1.061,.075,brass,metal);
      for(let j=-7;j<=7;j++){
         const u=.136*j;
         box(u,2.365,.306,.066,1.82*cos(j*.127),.068,tone,oak)
      }
   }
   for(let s of [-1,1]){
      box(s*1.842,2.346,.339,.128,2.797,.167,brass,metal);
      if(!cafe&&!studio)for(let n=0;n<4;n++){
         let x=s*(1.294+n*.107);
         cyl(x,1.292,.394,.533,.047,.046,0xa93b24,reed,9);
         cyl(x,1.562,.394,.038,.06,.059,trim,metal,9)
      }
   }
   box(0,2.946,.413,studio?2.882:3.444,.969,.152,tone,metal);
   p.board(0,2.95,.504,studio?2.723:3.31,.854,title,ink,ivory,0,0,0,1.199,mark+'   /   '+m.year,studio?1:2,768);
   for(let j=-8;j<=8;j++)glow(.161*j,2.428,.463,.034,.064,.039,fire,1.891);
   // An analog clock will show the actual in-game hour.
   at(1.246,.113,0,0,()=>{
   rod([0,1.951,.284],[0,1.951,.396],.358,.358,brass,metal,36);
   rod([0,1.951,.398],[0,1.951,.427],.317,.317,bone,0,36);
   for(let n=0;n<12;n++){
      let a=n*PI/6;
      box(.271*sin(a),1.951+.271*cos(a),.439,.03,n%3===0?.069:.042,.021,dark,0,0,0,-a)
   }
   const hour=m.hour??12;
   for(let [t,r] of [[hour*PI/6,.173],[hour*2*PI,.237]]){
      rod([0,1.951,.455],[r*sin(t),1.951+r*cos(t),.455],.016,.017,dark,0,6)
   }
   egg(0,1.951,.465,.024,.024,.025,tone)
   })
 });
}
function artWall(k,m,pr){
 const {at,box,glow,wall,dark:ao,r}=k,{wood,ink,i,trim,fire}=m;
 for(let s of [-1,1]){
    at(s*4.327,0,-2.03,-s*PI/2,()=>{
       wall(0,0,2.839,.722,3.351);
       stock(k,m,2.69,s<0?1:2)
    });
    at(s*4.341,0,2.53,-s*PI/2,()=>{
       wall(0,0,1.911,.797,3.351);
       stock(k,m,1.817,s<0?3:1)
    });
    at(s*4.472,0,.467,-s*PI/2,()=>{
       wall(0,0,2.246,.661,1.311);
       box(0,.496,0,2.146,.958,.682,wood,oak);
       box(0,1.015,.043,2.232,.116,.826,ink,oak);
       ao(0,.114,1.468,.698,.829);
       for(let n of [-1,1]){
          box(.553*n,2.341,0,1.047,1.497,.133,ink,oak);
          pr.print(.553*n,2.344,.084,.94,n===s?i:(i+5)%16);
          box(n*.553,3.114,.071,1.021,.057,.241,brass,metal);
          glow(.553*n,3.069,.151,.926,.033,.037,fire,1.511)
       }
       if(s<0)for(let l=-1;l<=1;l++)pot(k,l*.733,.158,.648+r()*.179,l===0?trim:ivory,true,1.081);
       else{
          for(let j=-2;j<=2;j++){
             let x=.377*j;
             box(x,1.191,.201,.32,.245,.253,j%2===0?ink:m.tone,oak);
             box(x,1.194,.337,.276,.173,.017,ivory,paper);
             pr.print(x,1.445,.161,.286,(i+16+j)%16,0,-.146,.081*j)
          }
          pr.board(0,.706,.349,1.454,.31,'橱窗来信',ink,ivory,0,0,0,.926,'STAMPS',2)
       }
    })
 }
}
export function furnishings(k,m){
 const p=printer(k);
 counter(k,m,p);niches(k,m,p);artWall(k,m,p);cornerpiece(k,m,p)
}
