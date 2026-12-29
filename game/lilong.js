// Stone gateways and the lane-facing side of a Shikumen house.
const {cos,sin,PI,hypot,ceil}=Math,TAU=PI*2;
const dark=0x242735,soot=0x352f38,ivory=0xffe5b7,iron=0x2c4141,sand=0xc99871,ochre=0xc48a44;
const light=0xffca61,red=0xe94229,milk=0xf4d4ac,cream=0xffdfae;
const glazed=[0x385964,0x43475a,0x2e585a,0x733f37,0x475476,0x344752];
const frames=[0x244c45,0x3e4358,0x4d3327,0x3b4561,0x71342c,0x145552];
const rust=[0x70352a,0x772a24,0x672e29,0x274038,0x562632,0x523438];
function local(s,b,l){
   const {pt}=s;
   function ribbon(x,y,z,v,w,t,width,col,lit=false){
      const dx=v-x,dy=w-y,r=width*.5/(hypot(dx,dy)||1),u=-dy*r,a=dx*r;
      (lit?l:b).face(pt(x-u,y-a,z),pt(v-u,w-a,t),pt(v+u,w+a,t),pt(x+u,y+a,z),col)
   }
   function glow(x,y,z,w,h,c){l.face(pt(x-w*.5,y,z),pt(x+w*.5,y,z),pt(x+w*.5,y+h,z),pt(x-w*.5,y+h,z),c)}
   function ring(x,y,z,r,t,c,count=12,lit=false){
      let at=(a,w)=>pt(x+cos(a)*w,y+sin(a)*w,z);
      for(let j=0;j<count;j++){
         let a=j*TAU/count,d=(j+1)*TAU/count;
         (lit?l:b).face(at(a,r),at(a,t),at(d,t),at(d,r),c)
      }
   }
   return {ribbon,ring,glow,flat:s.face,box:s.box,pt,b,l,s}
}
export function tileRoof(b,x,z,h,w,d,k){
   const tone=glazed[k%6];
   b.house(h,1);
   const r=w*.5+.529;
   const at=(u,y,v)=>[x+u,y+h,z+v];
   for(let side of [-1,1]){
      const rib=(t,y,i,j,c=tone)=>{
         const A=at(-r*side,y,side*t),B=at(r*side,y,side*t),C=at(r*side,j,side*i),D=at(-r*side,j,side*i);
         b.face(A,B,C,D,c);
         const E=[B[0],h+.366,B[2]],F=[C[0],h+.366,C[2]];
         const G=[A[0],h+.366,A[2]],H=[D[0],h+.366,D[2]];
         b.face(B,E,F,C,0x36364e);b.face(A,D,H,G,0x343648)
      };
      rib(d*.5+.647,.393,d*.427,.558);
      rib(d*.427,.558,d*.285,.883);
      rib(d*.285,.883,d*.145,1.214);
      rib(d*.145,1.214,0,1.402);
      const v=d*.5+.646;
      b.face(at(-r*side,.263,v*side),at(r*side,.263,v*side),at(r*side,.394,v*side),at(-r*side,.394,v*side),0x342837);
      for(let i=ceil((x-r+.13)*3.2);i<(x+r-.106)*3.2;i++){
          const t=i/3.2+.15625-x;
          // Rolled ceramic drip ends along the two gutters.
          b.face(at(t-.113*side,.349,v*side),at(t+.113*side,.349,v*side),at(t+.103*side,.406,(v+.063)*side),at(t-.103*side,.406,(v+.063)*side),tone);
          b.face(at(t-.103*side,.406,(v+.063)*side),at(t+.103*side,.406,(v+.063)*side),at(t+.022*side,.49,(v+.063)*side),at(t-.022*side,.49,(v+.063)*side),tone)
      }
   }
   b.house(h,0);
   const cap=(l,r,c)=>{
      let at=(u,a)=>[x+u,h+1.328+.212*sin(a),z-.238*cos(a)];
      for(let i=0;i<6;i++){
         let a=i*PI/6,t=a+PI/6;
         b.face(at(l,t),at(r,t),at(r,a),at(l,a),i%3===1?c:tone)
      }
   };
   cap(-r-.132,r+.132,0x535575)
}
function silkLamp(t,x){
   const {box,b,l,pt}=t,y=3.002,z=.74;
   box(x,y+.376,.398,.074,.081,.838,soot);
   box(x,y+.226,z,.089,.16,.079,ochre);
   box(x,y+.199,z,.244,.057,.22,dark,true);
   box(x,y-.268,z,.189,.067,.196,dark,true);
   box(x,y-.446,z,.064,.188,.068,red,true);
   const q=(a,r,h)=>pt(x+r*cos(a),y+h,z+r*sin(a));
   for(let i=0;i<8;i++){
      let a=i*PI/4,d=a+PI/4;
      const m=i%2?0xff6633:0xd83122;
      l.face(q(d,.128,-.20),q(a,.128,-.20),q(a,.239,-.124),q(d,.239,-.124),m);
      l.face(q(d,.239,-.124),q(a,.239,-.124),q(a,.239,.127),q(d,.239,.127),i%2?red:0xff6231);
      l.face(q(d,.239,.127),q(a,.239,.127),q(a,.128,.219),q(d,.128,.219),m);
      if(i%2===0)b.face(q(d+.021,.248,-.173),q(d-.021,.248,-.173),q(d-.021,.248,.167),q(d+.021,.248,.167),ochre)
   }
}
function entrance(t,x,n,idx,way,signs){
   const {flat,box,ring,glow,ribbon}=t;
   const paint=rust[(n+2*idx+way)%6],brown=0x3b2728;
   box(x,3.181,.448,2.586,.18,.216,brown,true);
   for(let v of [-1,1]){
      const u=x+v*.599;
      flat(u,.181,.523,1.131,3.007,paint);
      flat(u,.273,.544,.917,.79,brown);
      flat(u,.364,.561,.778,.624,paint);
      flat(u,1.144,.541,.903,1.528,brown);
      flat(u,1.222,.555,.786,1.365,paint);
      flat(u,2.764,.548,.946,.322,dark);
      for(let i=-2;i<=2;i++){
          flat(u+i*.183,2.741,.577,.044,.347,0x996041)
      }
      flat(u,2.892,.582,.926,.039,ochre);
      for(let q of [-1,1]){
         flat(u+q*.518,.201,.56,.034,2.97,0xb36b43);
         flat(u+q*.387,.331,.566,.021,.699,ochre)
      }
      for(let y of [.321,2.54]){
          flat(u+v*.443,y,.589,.283,.113,iron);
          flat(u+v*.394,y+.028,.622,.063,.063,ochre)
      }
      const d=x+.174*v;
      ring(d,1.716,.627,0,.131,0x956031,10);
      ring(d,1.716,.638,.068,.103,0xc48d3c,12);
      ring(d,1.624,.672,.083,.113,0xf0ae53,12);
      box(d,1.668,.646,.081,.069,.096,0xeaa348,true);
      box(x+1.489*v,.218,.441,.103,3.12,.132,sand);
      box(x+1.278*v,.107,.476,.512,.291,.231,0x9d8678,true);
      for(let y of [.24,3.194]){
         flat(x+v*1.366,y,.611,.391,.066,ivory)
      }
      silkLamp(t,x+1.622*v)
   }
   box(x,3.356,.651,1.89,.519,.616,soot,true);
   flat(x,3.318,.936,1.945,.051,ochre);
   for(let i=-6;i<=6;i++){
      flat(x+i*.271,3.621,.977,.201,.247,iron)
   }
   flat(x,3.896,.939,3.068,.075,milk);
   glow(x,3.923,.96,2.078,.026,light);
   for(let v of [-1,1]){
      ribbon(x+v*1.594,3.936,.683,x,4.532,.656,.159,dark);
      ribbon(x+v*1.476,3.968,.702,x,4.497,.672,.075,cream);
      flat(x+v*.427,4.102,.638,.183,.173,sand)
   }
   ring(x,4.171,.723,.116,.217,ochre,10);ring(x,4.171,.737,0,.116,ivory,10);
   signs.door(t.s,x,n,idx,way)
}
function shutters(q,u,y,key,k,glaze){
   const {flat,box,b,pt}=q,p=frames[(key+2*k)%6];
   for(let side of [-1,1]){
      flat(u+1.014*side,y+.42,.16,.16,2.297,p);
      let x=u+1.018*side,l=x+.57*side;
      if(!glaze){
         const z=(key+k)%2?.312:.511;
         const face=(a,h,c,extra=0)=>{
            const point=(r,t)=>pt(x+(l-x)*r,t,.147+(z-.147)*r+extra);
            let A=point(.04,a),B=point(.94,a),C=point(.94,a+h),D=point(.04,a+h);
            if(side>0)b.face(A,B,C,D,c);
            else b.face(B,A,D,C,c)
         };
         face(y+.48,2.166,p);
         for(let j=0;j<6;j++)face(y+.602+j*.334,.057,0x977b62,.027)
      }else flat(u+.691*side,y+.519,.117,.037,2.193,p)
   }
   flat(u,y+2.73,.122,2.414,.033,soot);
   if(glaze){
      flat(u,y+2.138,.131,1.889,.067,p);
      flat(u,y+.5,.121,.054,2.181,p)
   }
   if((key+k)%5===1){
      box(u,y+.284,.24,2.082,.164,.59,dark,true);
      box(u,y+.776,.485,2.094,.049,.064,iron);
      for(let j=-4;j<=4;j++)flat(u+j*.248,y+.423,.521,.053,.409,iron)
   }
}
function condenser(q,x,y,signs){
   let {box,flat,ribbon}=q;
   box(x,y,.269,1.186,.845,.516,0xa2a8a1,true);
   flat(x,y-.097,.539,1.377,.098,dark);
   for(let s of [-1,1])ribbon(x+s*.464,y-.577,.074,x+s*.464,y-.062,.539,.056,soot);
   flat(x+.622,y+.323,.254,.241,.056,milk);
   flat(x+.727,y-.362,.259,.064,.698,milk);
   signs.coil(q.s,x,y+.416,.538,1.171,.829)
}
function sill(q,x,y,hue){
    const {box,flat,ribbon}=q;
    box(x,y+.268,.271,1.884,.252,.51,0x8f4634,true);
    flat(x,y+.487,.537,1.993,.091,sand);
    for(let j=-2;j<=2;j++){
       let u=x+j*.334;
       let h=y+.757+.223*sin(u*81.647);
       ribbon(u,y+.558,.418,u+.12,h,.427,.108,0x557735);
       ribbon(u,y+.558,.419,u-.133,h+.091,.493,.147,0x386342);
       flat(u-.08,h,.496,.131,.151,hue)
    }
}
export function tenement(s,b,l,h,width,n,street,main,floors,signs,wind){
    const t=local(s,b,l),{flat,box,ribbon}=t,cell=(width-1)/5;
    const k=n+3*s.f;
    flat(0,.19,.075,width,.242,0x744039);
    flat(0,.418,.081,width,.082,0xc99373);
    flat(0,h-.33,.116,width,.176,0x483537);
    flat(0,h-.157,.132,width,.092,cream);
    for(let a of [-1,1]){
       const x=(width*.5-.172)*a;
       flat(x,.41,.107,.322,h-.592,0x925644);
       for(let i=0;i<2*floors+2;i++)flat(x-.079*a,.967+i*1.679,.179,.528,.218,0xd19a78)
    }
    if(street)for(let way=0;way<2;way++)entrance(t,(way*2-1)*cell,n,main?0:1,way,signs);
    else {
       box(0,3.981,.069,width,.221,.29,0xab7057,true);
       for(let x of [-2*cell,0,2*cell]){
          flat(x,3.451,.093,2.451,.175,milk);
          for(let z=-2;z<=2;z++)flat(x+z*.488,.64,.119,.036,2.681,iron);
          flat(x,1.275,.122,2.112,.063,iron)
       }
    }
    // Metal rain pipes come down the blind edges of the brick returns.
    const x=(width*.5-(street?.469:.622))*(k%2===0?1:-1);
    box(x,.33,.217,.147,h-.5,.127,frames[n%6],true);
    for(let j=0;j<1+floors;j++)flat(x,1.371+j*3.313,.31,.221,.158,0xb79564);
    ribbon(x,.467,.235,x,.212,.497,.145,iron);
    for(let v=0;v<floors;v++){
       let y=4.44+v*3.3;
       const tint=[0xff7752,0xe98fa6,0xffc44c,0xffe3c6][(k+v)%4];
       for(let i=0;i<5;i++){
          let u=(i-2)*cell,id=k*71+i*13+v*5;
          const shutter=(id%4===1||street&&n%6===0)&&cell>3.577;
          shutters(t,u,y,id,n,!shutter);
          if(id%7===2||street&&i===4&&v===0)sill(t,u,y,tint)
       }
       if(v===0||v===2){
          const u=(k%2?1:-1)*1.5*cell;
          if(!street&&k%3!==0)condenser(t,u,y+.482,signs);
          else if(main&&(k+v)%4===1)condenser(t,u,y+.411,signs)
       }
    }
    if((!street&&k%3!==1)||(main&&n%4!==2)||street&&!main&&k%5===3){
       const v=(k+1)%floors,u=cell*((k%3)-1)*.878;
       wind.line(t,k,u,6.899+v*3.3,street?4.79:6.215)
    }
}
