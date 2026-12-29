// Cinemas, sound stages and the outdoor pair of screens share the same
// perpendicular facade frame. The centre lines of the original solids stay put.
const {sin,cos,PI,abs,floor}=Math;
const ink=0x25223a,night=0x131c36,brass=0xb87a3d,polish=0xe4a85f,stone=0xf1cf99,
      plum=0x702c45,tile=0x4b2636,ox=0x923b3c,ivory=0xffecbb,amber=0xffb84a,ice=0x74eeff;
const both=[-1,1];
function panel(k,x,z,dir){
   const co=Math.round(cos(dir)),si=Math.round(sin(dir)),cross=!!si;
   const pt=(u,y,v)=>[x+u*co+si*v,y,z+co*v-u*si];
   const band=(u,y,w,h,c,v=.032,bright=0)=>{
      const l=u-w*.5,r=u+w*.5,b=y-h*.5,t=y+h*.5;
      (bright?k.gl:k.b).face(pt(l,b,v),pt(r,b,v),pt(r,t,v),pt(l,t,v),c)
   };
   const box=(u,y,w,h,c,v=.08,d=.14,bright=0)=>{
      (bright?k.gl:k.b).box(...pt(u,y,v),cross?d:w,h,cross?w:d,c)
   };
   const sign=(id,u,y,w,h,v=.16)=>k.ad.add(id,...pt(u,y,v),w,h,dir);
   const shaft=(u,y,r,t,w,c,v=.16,lit=0)=>{
      const s=.5*w/Math.hypot(r-u,t-y),a=s*(t-y),b=s*(u-r);
      (lit?k.gl:k.b).face(pt(u+a,y+b,v),pt(r+a,t+b,v),pt(r-a,t-b,v),pt(u-a,y-b,v),c)
   };
   const diamond=(u,y,w,h,c,v=.16,lit=0)=>(lit?k.gl:k.b).face(pt(u,y-h*.5,v),pt(u+w*.5,y,v),pt(u,y+h*.5,v),pt(u-w*.5,y,v),c);
   const poster=(index,u,y,w,v=.2)=>{
      const a=k.g.userData.silver||(k.g.userData.silver=[]);
      a.push({index,pos:pt(u,y,v),w,dir});
   };
   return {band,box,sign,shaft,diamond,poster}
}
function ticket(f,u,w,light,lit=true,alternate=0){
   const {box,band,diamond,shaft}=f;
   box(u,1.986,w,3.86,ink,.046,.089);
   const step=(w-.46)/4;
   for(let a=0;a<4;a++){
      const x=u+(a-1.5)*step,warm=lit&&a>0&&a<3;
      band(x,1.672,step-.13,2.86,warm?0x754644:0x2b3c51,.101);
      band(x,1.825,step-.21,2.24,warm?0xffcd87:0x466172,.108,warm);
      if(!warm){
         shaft(x-step*.34,1.681,x+step*.34,2.535,.223,0x688699,.113);
         shaft(x-step*.34,1.45,x+step*.34,2.304,.071,0x84a8af,.115)
      }else{
         band(x-.14,1.462,step-.532,1.11,0x985746,.115);
         band(x,1.181,step-.147,.72,0x512c3c,.12);
         band(x,2.213,.048,1.429,brass,.138);
         band(x,2.631,step-.14,.047,brass,.139);
         box(x,1.263,step,.17,polish,.174,.186)
      }
      band(x,3.473,step-.113,.511,alternate?light:ivory,.112,1);
      diamond(x,3.481,.29,.398,ink,.117);
      band(x,1.122,.068,.49,polish,.146)
   }
   for(const s of both){
      box(u+s*(w-.215)*.5,1.968,.184,3.784,brass,.096,.201);
      band(u+s*(w-.215)*.5,2.11,.059,3.331,stone,.201)
   }
   box(u,.133,w,.26,tile,.128,.228);
   box(u,3.136,w,.126,polish,.095,.154)
}
function columns(f,u,top,light=amber,q=1,base=.04){
   const {box,band,diamond}=f;
   const h=top-base;
   box(u,base+h*.5,1.21*q,h,tile,.069,.134);
   for(let i=-1;i<=1;i++){
      let x=u+i*.326*q,dh=h-abs(i)*.86;
      const off=!i?.19:.121;
      box(x,base+dh*.5,.304*q,dh,i?brass:polish,off,.186);
      band(x,base+dh*.58,.077*q,dh*.785,i?light:ivory,off+.102,1)
   }
   box(u,base+.425,1.294*q,.84,ink,.128,.256);
   band(u,base+.764,1.314*q,.106,polish,.263);
   diamond(u,base+h*.74,.721*q,1.508,night,.295);
   diamond(u,base+h*.74,.43*q,1.063,light,.302,1)
}
function transom(f,u,y,w,h,n,cool=0,d=.035,seed=0){
   const {band,box}=f,cell=w/n;
   band(u,y,w,h,ink,d);
   for(let j=0;j<n;j++){
      const x=u+cell*(j-(n-1)*.5),lit=(j*37+seed)%9<4;
      band(x,y,cell-.246,h-.289,lit?cool?0x98cadd:0xf5bd78:cool?0x32566d:0x654051,d+.02,lit);
      band(x,y-.17*h,cell-.226,.104,ink,d+.027);
      band(x,y+.229*h,cell-.187,.113,ink,d+.027);
      band(x,y,.069,h-.188,ink,d+.029)
   }
   box(u,y-h*.5,w+.214,.178,cool?0x7b99ae:polish,d+.051,.19)
}
function filmRibbon(f,u,y,w,h,light,depth=.236){
   const {band}=f;
   band(u,y,w,h,ink,depth);
   const n=Math.round(w/.585);
   for(let i=0;i<n;i++)for(let s of both){
      band(u+((i+.5)/n-.5)*w,y+s*h*.323,.23,.164,light,depth+.015,1)
   }
}
function sideRays(f,s,x,y,light,classic){
   const {band,diamond,shaft}=f;
   band(x,y,6.954,8.716,classic?tile:night,.084);
   for(let j=0;j<10;j++){
      const a=j*PI*.053;
      const u=x+s*(2.69-cos(a)*5.21),b=y-3.47+7.42*sin(a);
      shaft(x+s*2.713,y-3.489,u,b,j%2?.105:.23,j%2?brass:polish,.113)
   }
   for(let j=0;j<3;j++)diamond(x,y,4.44-j*1.236,7.331-j*2.01,[tile,light,ink][j],.129+.011*j,j===1);
   diamond(x,y,.736,1.723,ivory,.176,1)
}
function lightBox(f,i,u,y,w,c,depth=.254){
   const {box,band,poster,diamond}=f,h=w*9/16;
   box(u,y,w+.981,h+1.06,ink,.085,.134);
   for(const s of both){
      box(u,y+(h*.5+.204)*s,w+.649,.241,polish,.179,.122);
      band(u,y+(h*.5+.207)*s,w+.715,.081,c,.246,1);
      box(u+s*(w*.5+.233),y,.178,h+.57,brass,.168,.136);
      for(let t of both)diamond(u+s*(w*.5+.208),y+t*(h*.5+.177),.61,.694,ivory,.257,1)
   }
   poster(i,u,y,w,depth)
}
function penthouse(f,w,y,h,c,classic){
   const {band,box}=f;
   box(0,y+.074,w+.115,.245,brass,.03,.213);
   box(0,y+h-.24,w+.156,.363,ink,.099,.228);
   band(0,y+h-.158,w+.126,.107,c,.222,1);
   transom(f,0,y+h*.482,w*.881,h*.481,Math.max(4,floor(w/1.57)),classic?0:1);
   for(let i=-2;i<=2;i++)columns(f,i*(w-.94)*.25,y+h-.186,c,.64,y+.14)
}
export function palace(k,classic){
   const blue=!classic,light=classic?amber:0xff669f,mid=classic?plum:0x392653;
   const rear=panel(k,0,-21.135,PI);
   const {band,box,sign,diamond}=rear;
   band(0,7.571,42.439,15.126,mid);
   for(let i=-2;i<=2;i++)ticket(rear,i*8.345,7.114,light,!(i%2),i%2);
   for(let i=-5;i<=5;i++){
      const w=2.022;
      for(const side of both)band(i*3.96+side*.984,9.542,w-.028,10.305,i%2?ox:mid,.041)
   }
   for(const s of both){
      columns(rear,9.416*s,15.134,light,1.194);
      columns(rear,20.36*s,14.804,light,1.265);
      sideRays(rear,s,14.96*s,9.414,light,classic);
      const offset=s*14.974;
      box(offset,9.283,5.497,5.654,ink,.21,.071);
      const photo=classic?s<0?24:25:s<0?26:27;
      sign(photo,offset,9.326,5.26,5.278,.26);
      for(const b of both)band(offset+b*2.794,9.294,.075,5.88,light,.265,1);
      for(let i=0;i<3;i++)diamond(offset+(i-1)*1.346,12.946-i%2*.043,.64,.798,i%2?ivory:light,.193,1)
   }
   lightBox(rear,classic?0:1,0,9.374,15.94,light);
   box(0,14.97,42.588,.434,brass,.151,.293);
   band(0,15.012,42.558,.121,ivory,.307,1);
   box(0,4.25,42.184,.434,ink,.177,.374);
   band(0,4.321,42.182,.113,light,.381,1);
   for(let s of both)filmRibbon(rear,14.8*s,4.821,9.271,.859,ivory);
   // The upper setback carries the long title and two bands of lit offices.
   for(const [z,w,y,h] of [[-19.5,32.79,15.18,6.17],[-16,19.74,21.35,4.53],[-14.38,10.55,25.88,4.48]]){
      const f=panel(k,0,z,PI);
      penthouse(f,w,y,h,light,classic);
      if(w>30){
         f.box(0,18.145,11.18,5.31,ink,.263,.111);f.sign(classic?3:21,0,18.145,10.86,4.972,.333)
      }
   }
   for(let side of both){
      const f=panel(k,side*21.23,-3,side*PI*.5);
      f.band(0,7.58,36.253,15.136,mid,.026);
      f.box(0,14.868,36.64,.393,brass,.108,.214);
      f.band(0,14.924,36.644,.111,light,.218,1);
      for(const d of both){
         const x=d*11.859;
         sideRays(f,d,x,9.169,light,classic);
         ticket(f,x,8.204,light,side===d);
         for(const w of [7.051,16.804])columns(f,d*w,14.647,light,1.18);
         f.sign((side>0?16:17),x,9.189,5.177,2.58,.192);
         f.box(x,4.121,9.379,.31,brass,.091,.273);
         f.band(x,4.172,9.342,.095,ivory,.242,1);
         const upper=panel(k,side*16.395,-3,side*PI*.5);
         if(d===1)penthouse(upper,33,15.18,6.17,light,classic);
         if(d===1)penthouse(panel(k,side*9.87,-3,side*PI*.5),26,21.35,4.53,light,classic);
         if(d===1)penthouse(panel(k,side*5.275,-3,side*PI*.5),22.76,25.88,4.48,light,classic)
      }
      for(let j=0;j<2;j++)f.band(0,1.11+13.57*j,12.91,.143,light,.349,1)
   }
   const foyer=panel(k,0,18.78,0);
   ticket(foyer,0,6.433,light,true,+blue);
   for(const s of both){
      const a=panel(k,s*14.55,16.37,0);
      a.box(0,13.824,9.11,.32,brass,.046,.154);
      a.band(0,13.874,9.156,.124,light,.141,1);
      for(let i=0;i<3;i++)a.diamond((i-1)*2.79,11.43,1.413,2.7,i%2?ivory:light,.216,1)
   }
}

// Six pairs of recording floor windows on the street sides of the stages.
// Clerestory lights use varied mullions and a repeated sawtooth cornice.
export function soundStage(k,h,lot){
   const tones=[0x713a45,0x473b59,0x4a3341,0x5c3848,0x4a3a5b],id=[16,17,3,21,13][lot%5];
   const light=lot%2?ice:amber;
   for(let s of both){
      const f=panel(k,s*23.875,0,s*PI*.5);
      const {band,box,sign,shaft}=f;
      const run=42.72/6;
      band(0,h*.345,42.69,h*.68,tones[lot%5],.085);
      box(0,h-.286,42.91,.544,ink,.096,.218);
      band(0,h-.124,42.94,.089,light,.218,1);
      for(let i=0;i<6;i++){
         const u=(i-2.5)*run;
         transom(f,u,h*.854,run-.597,h*.113,5,1,.14,lot*5+i*2);
         box(u,h*.733,run-.302,1.83,ink,.132,.134);
         for(let j=-1;j<=1;j++)band(u+2.108*j,h*.74,1.847,1.105,j?light:ivory,.232,1);
         if(i===1||i===4){
            ticket(f,u,6.216,light,false,i===4);
            box(u,4.173,6.399,.537,ink,.216,.394);
            sign(i===1?id:3,u,6.648,5.182,2.52,.21);
            for(const a of both)band(u+a*2.977,6.721,.08,2.936,ivory,.231,1);
            if(h>16.87)transom(f,u,h*.31+4.196,5.82,2.09,5,0,.103,i)
         }else{
            const low=1.043,high=h*.65;
            band(u,(high+low)*.5,6.181,high-low,night,.115);
            const rows=high>12.11?3:2,dy=(high-low)/rows;
            for(let j=0;j<rows;j++)transom(f,u,low+dy*(j+.5),5.859,dy-.412,4,1,.119,i*7+j*19+lot);
            for(let j=-1;j<=1;j++)band(u+j*2.734,(high+low)*.5,.127,high-low+.12,ink,.254);
            box(u,.492,6.43,.856,ink,.131,.197);
            if(i===2||i===3){
               shaft(u-3,low,u+3,high,.108,brass,.243);
               shaft(u+3,low,u-3,high,.108,brass,.243)
            }
         }
      }
      for(let i=-3;i<=3;i++){
         const u=i*6.953;
         box(u,h*.49,.494,h*.988,ink,.108,.223);
         band(u,h*.483,.158,h*.914,polish,.23);
         for(let j=0;j<6;j++)band(u,.976+h*.152*j,.41,.126,stone,.239);
         box(u,.941,.844,1.811,ink,.144,.288);
         box(u,h*.759,.699,.397,polish,.166,.264)
      }
      const a=panel(k,0,21.36*s,s<0?PI:0);
      for(let j=-2;j<=2;j++){
         const u=j*9.937;
         if(j)transom(a,u+(j<0?1:-1),h*.872,6.686,h*.147,6,1,.278,lot+j*3)
      }
      for(let i of [0,2,5,7]){
         const u=(i-3.5)*47.75/8;
         a.box(u,3.61,4.841,5.152,ink,.302,.139);
         a.sign(24+(lot+i+(s===1?0:1))%4,u,3.613,4.375,4.78,.389);
         for(let d of both)a.band(u+2.328*d,3.61,.079,4.992,light,.384,1)
      }
   }
}
export function openScreens(k,side){
   for(const s of both){
      const f=panel(k,14*s,15.705,0);
      f.band(0,8.355,17.33,13.128,0x3c2641,.011);
      lightBox(f,side?(s<0?3:2):(s<0?2:3),0,8.312,15.212,side?ice:amber);
      for(const y of [2.761,13.953])filmRibbon(f,0,y,16.753,1.443,ivory,.136);
      const back=panel(k,14*s,14.295,PI);
      for(const t of both)columns(back,t*8.527,14.871,side?ice:amber,.313,1.838);
      const plinth=panel(k,0,22.155,0);
      plinth.box(0,1.397,46.935,.281,brass,.086,.141);
      for(let i=0;i<13;i++)plinth.band(s*(.924+i*1.8),.921,1.045,.121,i%2?ivory:amber,.169,1)
   }
}
export function reelHall(k,small){
   for(let z of [-10,15])for(const s of both){
      let f=panel(k,0,z+8.5*s,s<0?PI:0);
      for(let i=-2;i<=2;i++){
         const u=i*8.89;
         ticket(f,u,7.732,amber,i===0,i%2);
         transom(f,u,5.372,7.576,1.923,6,0,.09,i+7);
         for(let side of both)f.box(u+side*4.125,3.362,.262,6.684,brass,.072,.186)
      }
      f.band(0,6.667,45.584,.139,amber,.183,1);
      const a=panel(k,s*22.75,z,s*PI*.5);
      transom(a,0,5.467,15.442,1.886,11,0,.079,7);
      for(let i of both)a.sign(small?21:13,3.914*i,2.399,6.222,3.357,.171)
   }
   for(let s of both){
      let f=panel(k,-7.7,15+s*6.48,s<0?PI:0);
      f.box(0,10.387,12.83,7.376,plum,.038,.094);
      f.sign(small?21:3,0,10.55,10.743,5.212,.144);
      for(let v of both)columns(f,5.896*v,14.112,amber,.437,6.8)
   }
}
