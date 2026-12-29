import {glassWorks} from './shopkit';
import {spotArt} from './shopprint';
import {metal,oak,linen,ivory,shade} from './setwork';
const {PI,sin}=Math;
const sideArt=[7,2,13,5,12,3,15,0,14,6,8,2,4,5,9,10];
const brass=0xe9ad49,tea=0x81372e,enamel=0xead7aa,charcoal=0x282237,blue=0x203843;
function door(k,i,y,detail,big=false,back=i){
 const {box,poster,cyl,rod,glow}=k,{trim,ink}=spotArt[i];
 const width=big?3.06:2.48,P=y+.004;
 if(!detail){
    box(0,1.423,y,width+.31,2.67,.149,ink,oak);
    poster(0,1.457,y+.089,width,2.506,back,-1);
    for(let s of [-1,1]){
       box(s*width*.25,.393,P+.122,width*.5-.043,.59,.06,ink,oak);
       box(s*width*.5,1.482,P+.132,.101,2.69,.144,ink,oak);
       box(s*.038,1.438,P+.122,.061,2.56,.077,brass,metal);
       box(s*width*.251,2.22,P+.134,width*.5-.019,.067,.057,ink,oak)
    }
    box(0,2.704,P+.124,width,.14,.168,ink,oak);
    for(let n=-1;n<=1;n++)box(n*.64,2.465,P+.117,.06,.42,.059,ink,oak);
    box(0,.139,.591,width+.347,.073,1.16,0x776262);
    box(0,.181,.733,width*.736,.022,.783,i===3?0x3d8b66:0x9f4641,linen)
 }else{
    for(let s of [-1,1]){
       const u=s*.187;
       cyl(u,1.216,P+.244,.52,.031,.031,trim,metal,8);
       for(let h of [.998,1.434])rod([u,h,P+.133],[u,h,P+.245],.026,.021,brass,metal,8);
       box(s*width*.25,.418,P+.161,width*.5-.211,.364,.028,shade(ink,1.44),oak);
       box(s*width*.5,1.488,P+.213,.034,2.34,.013,brass,metal);
       box(s*width*.25,.211,P+.159,width*.5-.202,.029,.028,trim,metal);
       box(s*width*.243,.197,.731,.026,.012,.667,trim)
    }
    if(back<16)poster(width*.297,1.764,P+.145,.585,.332,i,3,11,.001,0,.043);
    if(back<16)for(let s of [-1,1])rod([width*.297+s*.202,1.928,P+.156],[width*.306,2.218,P+.153],.009,.009,brass,metal,5);
    glow(0,2.631,P+.181,width-.183,.031,.037,0xffcd73,1.682)
 }
}
function cases(k,i,detail,depth=.13,outer=true){
 const {tone,trim,ink}=spotArt[i],{box,poster,glow}=k;
 for(let s of [-1,1]){
   const x=s*3.059;
   if(!detail){
      box(x,1.436,depth,3.303,2.761,.216,ink,oak);
      poster(x,1.474,depth+.126,3.031,2.263,i,-1);
      box(x,.361,depth+.165,3.289,.487,.141,tone,oak);
      box(x,.626,depth+.264,3.408,.094,.346,trim,oak);
      for(let m of [-1,1])box(x+m*.567,1.569,depth+.192,.055,1.936,.086,ink,oak);
      box(x,2.22,depth+.184,3.144,.076,.128,ink,oak);
      if(outer){
         const u=5.99*s;
         box(u,1.455,depth,2.542,2.67,.276,ink,oak);
         poster(u,1.398,depth+.157,2.324,2.324,(i+16)%16,-1);
         box(u,1.449,depth+.256,1.404,1.947,.113,0xe8c489,metal);
         poster(u,1.448,depth+.326,1.334,1.862,s===1?i:sideArt[i],0,10);
         for(let m of [-1,1])box(u+.769*m,1.419,depth+.149,.076,2.65,.164,trim,metal);
         box(u,.273,depth+.26,2.45,.349,.178,ink,oak)
      }
   }else{
      glow(x,2.497,depth+.234,2.974,.034,.101,0xffb353,1.573);
      for(let t=-4;t<=4;t++)box(x+t*.33,2.38,depth+.184,.031,.265,.124,trim,metal);
      for(let m of [-1,1]){
         box(x+m*1.527,1.47,depth+.209,.067,2.41,.136,trim,metal);
         box(x+m*.75,.352,depth+.24,1.376,.309,.031,shade(tone,.67),oak);
         box(x+m*.75,.355,depth+.264,1.23,.198,.019,tone,oak)
      }
      box(x,1.067,depth+.172,3.212,.034,.079,ink,oak);
      for(let m of [-1,1])box(x+m*.547,1.994,depth+.243,.021,1.168,.012,brass,metal);
      if(outer)for(let m of [-1,1]){
         glow(s*5.99+m*.688,1.424,depth+.31,.018,1.912,.017,0xffc45d,1.416);
         box(s*5.99+m*1.211,1.422,depth+.227,.128,2.599,.127,tone,oak)
      }
   }
 }
}
function canopy(k,i,x,w,h,detail,deep=false){
 const {tone,ink,trim}=spotArt[i];
 const {box,rod,poster,glow}=k;
 const edge=deep?1.843:1.579,len=edge-.169,fall=.436;
 const angle=Math.atan(fall/len),d=Math.hypot(len,fall);
 const solid=[1,4,6,8,9,10,14,15].includes(i);
 const stripe=solid?ink:ivory;
 const count=solid?5:Math.round(w/.991)*2+1;
 if(!detail){
   for(let j=0;j<count;j++){
      let u=x+((j+.5)/count-.5)*w,v=w/count;
      const c=solid?(j===0||j===count-1?ink:tone):j%2===1?stripe:tone;
      box(u,h+fall*.5,edge-len*.5,v+.004,.051,d,c,linen,0,angle);
      box(u,h-.089,edge,v+.005,.211,.056,c,linen)
   }
   box(x,h-.19,edge+.028,w,.027,.018,trim,linen);
   if(solid)poster(x,h-.073,edge+.036,Math.min(2.284,w-.153),.165,i,5,10)
 }else{
   for(let j=0;j<=count;j++){
      let u=x+(j/count-.5)*w;
      if(!solid||j>0&&j<count)box(u,h+.195,edge-len*.5,.023,.019,d,ink,linen,0,angle);
      if(j===0||j===count||j===count>>1){
         rod([u,h-.084,.464],[u,h-.061,edge],.024,.024,brass,metal,6);
         rod([u,h-.086,.45],[u,h+.242,edge*.451],.023,.023,brass,metal,6)
      }
      if(j<count&&!solid)rod([u+w/count*.5,h-.14,edge-.011],[u+w/count*.5,h-.14,edge+.013],w/count*.485,w/count*.485,j%2===1?stripe:tone,linen,10)
   }
   glow(x,h+.104,edge*.545,w-.31,.058,.06,0xffba71,2.1)
 }
}
function summer(k,i,detail,neon){
 const {tone,ink,trim}=spotArt[i];
 const {box,glow,poster}=k;
 cases(k,i,detail,.187);door(k,i,.225,detail);
 const digital=neon||[9,14,15].includes(i);
 if(!detail){
    box(0,3.743,1.065,6.31,1.355,.241,ink,metal);
    poster(0,3.74,1.198,6.086,1.238,i,4,digital?11:10);
    for(let s of [-1,1]){
       box(s*5.18,3.61,.322,4.32,1.331,.514,ink,oak);
       poster(s*5.18,3.8,.602,3.61,.346,i,5,10);
       box(s*7.34,1.612,.239,.138,3.04,.332,tone,oak)
    }
    if(!digital){
       box(0,3.609,.52,6.43,1.174,1.076,ink,metal)
    }else{
       for(let s of [-1,1]){
          glow(s*5.18,4.097,.584,4.268,.058,.078,s>0?0xff3a90:0x20d9ea,2.8);
          box(0,3.109+.176*s,1.033,15.08,.168,1.852,ink,metal);
          glow(0,3.109+.176*s,1.977,15.118,.091,.071,s===1?0xff548a:0x6ae3ff,2.)
       }
       box(0,3.087,1.041,14.966,.24,1.701,ink,metal);
       for(let s of [-1,1])glow(7.358*s,1.558,.425,.068,2.727,.084,trim,2.253)
    }
 }else{
    if(digital){
       for(let j=-17;j<=17;j++)glow(j*.413,3.116,1.901,.097,.092,.086,ivory,1.894)
    }
    for(let s of [-1,1]){
       glow(s*3.127,3.786,1.187,.043,1.201,.05,trim,1.672);
       box(s*4.722,1.374,.446,.064,2.42,.093,brass,metal)
    }
 }
 if(!digital){
    if(i%3===0)canopy(k,i,0,14.92,2.681,detail,true);
    else{
       for(let s of [-1,1])canopy(k,i,s*4.945,4.891,2.694,detail);
       canopy(k,i,0,4.901,2.739,detail,true)
    }
 }
}
function lane(k,i,detail){
 const {box,poster,rod,glow}=k,{ink,trim,tone}=spotArt[i];
 if(!detail){
   box(0,1.512,.284,4.491,2.876,.51,ink,oak);
   poster(0,1.728,.582,3.913,2.089,i,-1);
   box(0,.577,.567,4.27,.943,.442,tone,oak);
   box(0,1.055,.801,4.796,.114,.914,ink,oak);
   for(let s of [-1,1]){
      box(2.12*s,1.455,.66,.157,2.717,.249,tea,oak);
      box(7.654*s,1.71,.105,1.517,2.179,.273,ink,oak);
      poster(7.654*s,1.714,.251,1.391,2.032,s===1?i:sideArt[i],0);
      box(2.124*s,2.308,.816,.051,.88,.058,trim,metal)
   }
   box(0,3.58,.553,4.64,1.087,.261,ink,oak);
   poster(0,3.575,.712,4.519,.959,i,4);
   rod([-2.511,2.708,1.128],[2.511,2.708,1.128],.052,.052,ink,metal,8)
 }else{
   for(let t=-9;t<=9;t++)box(t*.21,.593,.808,.034,.773,.043,ink,oak);
   for(let t=-3;t<=3;t++)box(t*.52,1.901,.641,.062,1.612,.067,ink,oak);
   box(0,1.902,.66,4.28,.061,.071,ink,oak);
   box(0,2.511,.66,4.28,.061,.071,ink,oak);
   for(let s of [-1,1]){
      if(i!==6&&i!==8)poster(2.474*s,1.988,1.145,.502,1.431,i,1,13,.157*s);
      glow(1.31*s,2.427,.744,1.41,.061,.094,0xffbd59,1.92)
   }
 }
 canopy(k,i,0,4.955,2.645,detail,true)
}
function classic(k,i,detail){
 const {box,poster,rod,glow,cyl}=k;
 const {ink,tone}=spotArt[i];
 door(k,i,.434,detail,true);
 if(!detail){
   box(0,3.174,.477,3.22,.91,.164,blue,metal);
   for(let s of [-1,1]){
      box(1.804*s,1.774,.398,.422,3.364,.594,ink,oak);
      box(1.79*s,1.891,.721,.154,3.172,.098,brass,metal);
      box(s*4.057,1.905,.381,1.929,2.631,.349,0x43293b,metal);
      poster(s*4.057,1.918,.569,1.764,2.493,s===1?i:sideArt[i],0,10);
      box(s*6.134,2.753,.564,.419,1.597,.31,blue,metal);
      glow(s*6.134,2.744,.769,.317,1.361,.314,0xffd479,1.947)
   }
   for(let t=0;t<3;t++)box(0,3.521+t*.177,.507,4.64+t*.251,.179,.712,t===1?brass:blue,metal);
   for(let t=-3;t<=3;t++)box(t*.395,3.01,.622,.044,.621,.087,brass,metal)
 }else{
   for(let s of [-1,1]){
      box(s*4.05,.653,.597,1.86,.055,.092,brass,metal);
      for(let f of [-1,1]){
         box(s*4.055+.912*f,1.931,.61,.062,2.536,.08,brass,metal);
         for(let u of [-1,1])box(s*6.134+.157*f,2.694,.781+.142*u,.033,1.438,.037,brass,metal);
         cyl(6.134*s,2.717+f*.745,.774,.14,.307,.291,brass,metal,6)
      }
      glow(1.81*s,2.054,.791,.045,1.943,.06,0xffc362,1.552);
      rod([s*1.79,1.91,.618],[s*1.78,1.91,1.12],.012,.033,tone,metal,5)
   }
   for(let t=-7;t<=7;t++)glow(t*.297,3.676,.895,.061,.065,.057,ivory,1.653);
   box(0,3.056,.676,.37,.37,.066,brass,metal,0,0,.7854)
 }
}
function lobby(k,i,detail,office){
 const {box,glow,poster}=k,{tone,trim,ink}=spotArt[i];
 const dz=office?.296:.518;
 door(k,i,dz,detail,true,i+16);
 if(!detail){
    box(0,2.911,dz+.117,4.368,.377,.359,ink,metal);
    for(let s of [-1,1]){
       box(s*1.797,1.588,dz-.024,.395,2.934,.39,blue,metal);
       glow(s*1.754,1.58,dz+.182,.041,2.671,.036,trim,1.437);
       box(s*2.654,1.592,dz-.081,1.41,2.934,.312,blue,metal);
       box(s*2.654,1.566,dz+.091,1.314,1.921,.077,0x1b3448,metal);
       for(let j=-2;j<=2;j++){
          const x=s*2.654+.188*j;
          const h=1.717-.332*Math.abs(j);
          box(x,1.526,dz+.144,.028,h,.035,brass,metal);
          if(j===0)box(x,1.526,dz+.155,.306,.306,.048,brass,metal,0,0,.7854)
       }
       glow(s*2.654,1.526,dz+.185,.259,.259,.017,trim,1.244,0,0,.7854);
       if(office)for(let h of [1.525,1.992,2.47,2.938]){
          box(s*5.57,h,.168,3.461,.057,.241,shade(ink,1.42),metal)
       }
       if(!office){
          box(s*5.421,1.774,.213,3.974,3.359,.369,blue,metal);
          if(i!==1&&i!==2&&i!==9&&i!==11&&i!==15)poster(s*5.421,1.829,.452,3.713,2.955,i+16,-1,10);
          else{
             box(s*5.421,1.829,.452,3.705,2.948,.103,0x283a56,metal);
             for(let w=-5;w<=5;w++){
                const h=2.05+.729*sin(w*.74+.754*s);
                box(s*5.421+w*.338,.448+.5*h,.519,.195,h,.027,i===1?0x354554:0x22466e,metal);
                glow(s*5.421+w*.338,.443+h,.532,.184,.034,.026,i===1?0xfdbb38:0x9aeeff,1.229)
             }
             if(i===1||i===11){
                box(s*5.421,1.762,.581,1.737,2.397,.116,brass,metal);
                poster(s*5.421,1.764,.662,1.551,2.206,i===1?(s===1?8:14):(s===1?5:3),0,10)
             }else{
                box(s*5.421,1.781,.602,2.026,2.195,.084,0x263d46,metal);
                poster(s*5.421,1.781,.671,1.812,1.974,s===1?i+16:i===2?22:i===9?19:30,-1)
             }
          }
          for(let m of [-1,1])box(s*5.421+m*.688,1.824,.552,.047,2.968,.044,ink,metal);
          box(s*5.421,2.73,.532,3.813,.074,.068,ink,metal);
          glow(s*5.421,3.362,.523,3.924,.081,.071,trim,1.455);
          box(s*5.421,.302,.537,4.193,.382,.426,0x533745,metal)
       }
    }
    if(!office){
       box(0,3.241,.901,7.144,.362,1.737,ink,metal);
       glow(0,3.292,1.784,7.177,.086,.072,tone,1.622)
    }
 }else{
    for(let s of [-1,1]){
       box(s*2.65,.463,dz+.104,1.374,.39,.029,ink,metal);
       glow(s*2.65,2.657,dz+.111,1.232,.032,.056,trim,1.344);
       box(s*2.65,.664,dz+.116,1.234,.039,.047,brass,metal)
    }
    for(let j=-7;j<=7;j++)glow(j*.219,2.92,dz+.302,j===0?.37:.086,.046+.093*sin(.8*j)**2,.082,trim,1.483)
 }
}
function sandwich(k,i,x,d,side,a){
 const {box,poster,at}=k;
 at(x,0,d,a,()=>{
   for(let s of [-1,1]){
      const angle=s*.179;
      for(let f of [-1,1])box(.459*f,.731,s*.109,.074,1.288,.079,tea,oak,0,angle);
      box(0,.829,s*.093,.901,1.057,.082,0xba6c39,oak,0,angle);
      for(let y of [.277,.83])box(0,y,s*(1.345-y)*.181,.918,.058,.082,tea,oak,0,angle)
   }
   poster(0,.831,.147,.771,.996,i,2,12,0,.179);
   poster(0,.831,-.147,.764,1.003,i,0,10,PI,-.179);
   box(0,1.369,0,1.007,.062,.177,enamel,metal)
 })
}
function standard(k,i,x,d,y,a){
 const {box,poster,at,rod}=k,{ink,trim}=spotArt[i];
 at(x,0,d,a,()=>{
   box(0,y+.469,.366,.064,.077,1.38,ink,metal);
   rod([0,y+.437,.869],[0,y-.083,.18],.024,.025,trim,metal,6);
   for(let side of [-1,1]){
      box(0,y+.354,.713+.25*side,.093,.296,.036,trim,metal);
      poster(.079*side,y-.50,.714,.658,1.623,i,1,10,side*PI/2)
   }
   box(0,y-.50,.714,.137,1.704,.718,ink,metal)
 })
}
export function shopShell(kind,i,more,material){
 const k=glassWorks(754+i,material);
 if(kind==='lane')lane(k,i,more);
 else if(kind==='classic')classic(k,i,more);
 else if(kind==='office'||kind==='foyer')lobby(k,i,more,kind==='office');
 else summer(k,i,more,kind==='neon');
 if(!more){
    if(kind==='classic')standard(k,i,-2.061,.51,3.733,.012);
    else if(kind!=='foyer'&&kind!=='office')standard(k,i,kind==='lane'?-5.824:-7.192,.617,4.312,.012)
 }else if(kind==='lane')sandwich(k,i,3.031,1.474,1,-.392);
 else if(kind!=='foyer'&&kind!=='office'&&kind!=='classic')sandwich(k,i,1.859,1.406,1,-.497);
 return k.seal()
}
