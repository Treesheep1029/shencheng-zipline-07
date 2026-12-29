import {tau,shade,ink,plum,rust,oldGold,ivory,cream,red,pine,oak,linen,metal,reed,paper,glass,light,groove} from './setwork';
const {PI,abs,min,max,cos,sin}=Math;
const palette=[0xab3945,0xa0b29f,0xd78351,0xa26252,0x45334a,0xc24e36,0xe1a650,0xd6be9b,0x326781,0x67836e,0x391f41,0xbea690];
export function furnish(k,print){
 const {at,point,box,glow,pad,egg,cyl,rod,ring,cable,dark,smudge,lamp,wall,spot,r}=k;
 function shell(tint=0x624252,wallCol=0x594354,wood=0xae633b,side=0x292637,window=[.35,6.98,.85,3.67]){
   box(0,-.11,0,11.88,.183,8.77,ink);
   for(let j=0;j<25;j++){
      let z=(j-12)*.348;
      for(let u=-1;u<=1;u++){
         let shift=1.483*(r()-.5),w=3.87;
         let start=u===-1?-5.801:-1.934+3.867*(u+1-1)+(j%3-1)*.55;
         let end=u===1?5.801:-1.934+3.867*(u+1)+(j%3-1)*.55;
         box((start+end)/2,-.018,z,end-start-.009,.034,.344,shade(wood,.733+r()*.41),oak)
      }
   }
   let [x,w,y,y1]=window;
   const rect=(l,r,h,b,col)=>{if(r-l>.001&&b-h>.001)box((r+l)/2,(b+h)/2,-4.41,r-l,b-h,.294,col,linen)};
   rect(-5.99,x-w/2,0,5.64,wallCol);
   rect(x+w/2,5.99,0,5.64,wallCol);
   rect(x-w/2,x+w/2,0,y,side);rect(x-w/2,x+w/2,y1,5.64,side);
   for(let s of [-1,1]){
      box(5.96*s,2.82,.043,.376,5.64,8.79,wallCol,linen);
      box(5.753*s,.391,0,.085,.78,8.548,shade(wood,.371),oak);
      box(5.712*s,.81,0,.136,.087,8.538,shade(wood,.819),oak);
      box(5.708*s,.77,0,.147,.016,8.538,oldGold,metal);
      box(5.685*s,.071,0,.135,.14,8.541,ink,oak);
      box(5.681*s,4.105,.071,.217,.215,8.572,ink,oak);
      glow(5.544*s,4.001,0,.08,.053,8.542,0xffb074,1.74);
      for(let j=0;j<11;j++){
        box(5.69*s,.38,-3.93+j*.786,.087,.621,.049,tint,oak)
      }
      box(5.662*s,2.039,-4.16,.21,4.1,.197,tint,oak)
   }
   box(0,.343,-4.233,11.47,.696,.095,shade(wood,.445),oak);
   box(0,.719,-4.208,11.52,.082,.174,tint,oak);
   box(0,.074,-4.178,11.53,.147,.117,ink);
   box(0,4.105,-4.18,11.56,.235,.238,ink,oak);
   glow(0,3.969,-4.107,11.44,.05,.079,0xff905e,2.7);
   for(let j=0;j<11;j++)box((j-5)*.98,4.69,-4.217,.919,1.159,.12,tint,groove);
   for(let i=0;i<4;i++){
      let x=(i-1.5)*2.81;
      box(x,3.73,-4.09,.16,.33,.21,ink,metal);
      glow(x,3.59,-4.055,.135,.041,.19,cream,2)
   }
 }
 function plant(x,y,z,s,tint=0xd69054,formal=false){
   dark(x,z,s*.53,s*.38,.594,y+.014);
   cyl(x,y+s*.164,z,s*.34,s*.171,s*.231,tint,0,12);
   cyl(x,y+s*.31,z,s*.061,s*.243,s*.242,shade(tint,.61),0,12);
   cyl(x,y+s*.348,z,s*.031,s*.203,s*.21,0x332138);
   cyl(x,y+.097*s,z,.022*s,.197*s,.198*s,oldGold,metal);
   for(let j=0;j<(formal?21:15);j++){
     let u=tau*j*.388,dx=cos(u),dz=sin(u),r2=s*(.093+.346*r());
     let m=s*(.577+r()*.507)*(formal?1.383:1),p=[x+dx*r2,y+m,z+dz*r2];
     if(j%4===0)p[1]+=s*.279;
     let q=[x+s*dx*.093,y+s*.315,z+s*dz*.093];
     let leaf=[0x459677,0x23454a,0x657e49,0x41816a,0x95b15a,0x247662][j%6];
     rod(q,p,.011*s,.009*s,0x42744d,0,4);
     egg(p[0],p[1],p[2],s*(formal?.072:.105),s*(formal?.253:.154),s*.037,leaf,0,-u,.14+r()*.32,(j%4===0?-.292:-.703)-r()*.33);
     if(j%3===0)egg(x+dx*r2*.73,p[1]*.73+y*.27,z+dz*r2*.73,s*.091,s*.153,s*.026,0x37765c,0,-u,.761,-1.17)
   }
 }
 function books(x,y,z,w,h,d,records=false){
   let end=x+w*.5,u=x-w*.5;
   while(u<end-.028){
     let sw=min(end-u,(.04+r()*.071)*(records?.47:1)),color=palette[Math.floor(r()*palette.length)],sh=(.76+r()*.23)*h;
     if(records)sh=.94*h+r()*.018;
     box(u+.5*sw,y+sh*.5,z,sw-.003,sh,d,color,paper);
     if(r()<.883)box(u+.5*sw,y+sh*.81,z+d*.5+.004,sw*.825,.014,.01,ink);
     if(r()<.81)box(u+.5*sw,y+sh*.234,z+d*.5+.005,sw*.811,.027,.01,ivory);
     u+=sw+.002
   }
 }
 function rack(x,z,w,h,tiers=4,record=false,d=.481,color=rust){
   at(x,0,z,0,()=>{
     let step=(h-.137)/tiers;
     box(0,h*.5,-d*.46,w,h,.062,shade(color,.32),oak);
     box(0,.066,0,w,.125,d+.03,ink,oak);
     for(let j=0;j<=tiers;j++){
       let y=.133+step*j;
       box(0,y,0,w,.062,d+.074,color,oak);
       box(0,y,d*.5+.034,w-.103,.014,.01,oldGold,metal);
       if(j===tiers)break;
       if(j===tiers-1||j===1)glow(0,y+step-.044,.064,w-.13,.021,.05,0xffad79,1.72);
       let divide=w*.46;
       box(0,y+step*.5,0,.048,step,d,color,oak);
       for(let s of [-1,1]){
          let a=s*w*.245;
          if(record&&j>0&&r()<.632){
             box(a,y+step*.466,.131,step*.824,step*.824,.059,ink,paper);
             let face=palette[Math.floor(r()*palette.length)];
             rod([a,y+step*.466,.153],[a,y+step*.466,.178],step*.368,step*.368,0x21192e,0,30);
             rod([a,y+step*.466,.18],[a,y+step*.466,.187],step*.131,step*.131,face,0,20);
             box(a,y+.085,.176,step*.561,.036,.029,oldGold)
          }else if(j===0||r()<.22){
             box(a,y+step*.436,.021,divide-.051,step*.795,d-.061,shade(color,.54),reed);
             box(a,y+step*.441,d/2+.029,divide-.085,step*.749,.038,shade(color,.79),oak);
             box(a,y+step*.441,d/2+.068,.144,.054,.041,oldGold,metal)
          }else books(a,y+.035,0,divide-.042,step-.082,d-.092,record)
       }
     }
     for(let s of [-1,1])box((w-.061)*.5*s,h*.5,0,.068,h,d+.053,shade(color,.784),oak);
     wall(0,0,w,d+.098);dark(0,0,w*.772,d*1.41)
   })
 }
 function cup(x,y,z,col=ivory,steep=false){
    dark(x,z,.119,.103,.412,y+.004);
    cyl(x,y+.068,z,.133,.056,.069,col,0,18);
    cyl(x,y+.131,z,.009,.061,.061,steep?0xb36941:0x411d27,0,18);
    ring(x+.063,y+.071,z,.043,.013,col);
    if(steep)rod([x+.018,y+.089,z],[x-.064,y+.219,z-.038],.006,.007,ivory,metal,6)
 }
 function seat(x,z,a=0,c=0xa94f35,swivel=false,back=.952){
    at(x,0,z,a,()=>{
       dark(0,0,.621,.558,.612);
       if(swivel){
         cyl(0,.218,0,.429,.053,.053,ink,metal);
         cyl(0,.305,0,.163,.059,.059,oldGold,metal);
         for(let j=0;j<5;j++){
            let q=cos(tau*j/5)*.331,u=sin(tau*j/5)*.331;
            rod([0,.144,0],[q,.067,u],.027,.021,ink,metal);
            egg(q,.047,u,.038,.042,.043,ink)
         }
       }else{
         for(let s of [-1,1])for(let j of [-1,1])rod([.255*s,.014,.211*j],[.198*s,.418,.168*j],.028,.047,rust,oak)
       }
       pad(0,.408,0,.629,.137,.579,.067,c,linen);
       box(0,.336,0,.592,.043,.452,ink,oak);
       for(let s of [-1,1]){
          box(s*.236,.602,-.235,.039,.561,.046,ink,metal,0,-.115);
          if(swivel){
             box(s*.338,.507,0,.036,.313,.046,ink,metal);
             pad(s*.338,.663,0,.103,.055,.393,.026,c)
          }
       }
       pad(0,.5*(back+.593),-.314,.632,back-.592,.118,.072,c,linen,0,-.13);
       wall(0,0,.652,.654)
    })
 }
 function sofa(x,z,w,yaw=0,color=0x20545a){
    at(x,0,z,yaw,()=>{
       dark(0,0,w*.798,.953,.714);
       box(0,.167,0,w-.204,.19,.781,0x523542,oak);
       pad(0,.265,-.09,w,.27,.913,.102,color);
       pad(0,.673,-.338,w,.813,.342,.14,color,linen,0,-.164);
       let count=w>2.42?3:2,d=(w-.343)/count;
       for(let j=0;j<count;j++){
          const u=(j-(count-1)*.5)*d;
          pad(u,.401,.086,d-.012,.213,.811,.07,shade(color,1.24));
          pad(u,.759,-.213,d-.008,.587,.27,.094,shade(color,1.083),linen,0,-.188);
          for(let s of [-1,1])egg(u+s*d*.235,.774,-.083,.025,.024,.016,shade(color,.619))
       }
       for(let s of [-1,1]){
         pad((w-.197)*s*.5,.49,0,.221,.542,.996,.093,color);
         pad((w-.883)*s*.5,.699,.119,.431,.433,.198,.066,s>0?0xf59849:0xcb4556,linen,.23*s,-.314,.29*s)
       }
       wall(0,0,w,.988)
    })
 }
 function shadeLamp(x,y,z,rad=.26,c=cream,power=.98){
   const d=.284;
   cyl(x,y+.142,z,d,.064,.131,0x493444,oak);
   cyl(x,y+.391,z,.268,.021,.021,oldGold,metal);
   cyl(x,y+.603,z,.32,rad,rad*.712,c,light,18,1.88);
   for(let s of [-1,1])ring(x,y+.603+s*.161,z,rad*(s===1?.711:1),.012,oldGold,metal,0,PI*.5);
   lamp(x,y+.521,z,1.85,c,power)
 }
 function rug(x,z,w,d,c,b=0xf09a61){
   let y=.006;
   box(x,y,z,w,.01,d,c,linen);
   for(let s of [-1,1]){
     for(let u of [.072,.146])box(x+s*(w*.5-u),.013,z,.017,.006,d-.14,b,linen);
     for(let u of [.081,.144])box(x,.013,z+s*(d*.5-u),w-.128,.006,.022,b,linen);
     for(let j=0;j<w*13;j++)box(x-w*.5+.034+.076*j,.008,z+s*.5*d,.041,.009,.151,shade(c,1.33),linen);
   }
 }
 function table(x,z,y,w,d,col=0xbb6e45,thickness=.086){
   dark(x,z,w*.674,d*.791,.545);
   box(x,y-thickness*.5,z,w,thickness,d,col,oak);
   box(x,y-thickness-.06,z,w-.136,.176,d-.137,shade(col,.655),oak);
   for(let s of [-1,1])for(let q of [-1,1]){
      let a=x+s*(w-.291)*.5,u=z+q*(d-.292)*.5;
      box(a,(y-.156)*.5,u,.082,y-.156,.082,shade(col,.561),oak);
      box(a,.072,u,.086,.122,.086,oldGold,metal);dark(a,u,.211,.178,.488)
   }
   wall(x,z,w,d)
 }
 return {shell,plant,rug,books,rack,cup,seat,sofa,shadeLamp,table}
}
