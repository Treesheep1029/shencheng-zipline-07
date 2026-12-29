// Enamel decks, foil traces, stamped brass and radio hardware for 双声道.
import * as T from 'three';
import {Batch,flat} from './scenery';
import {mat,cyl,halo,ellipse,TAU} from './atelier';
import {bodyAlloy} from './cruiser';
import {antenna,bridge,channel} from './switchyard';
const {PI,sin,cos}=Math;
const deep=0x182138,teal=0x135369,metal=0x3c4e6e,mute=0x627193,navy=0x232a45;
const ink=0x132039,bronze=0xa46539,gold=0xf2b957,shine=0xffdc87,bone=0xffedc4,light=0xfff5d8;
const cream=0xe9dda7,black=0x0b162c,lake=0x62e6ff,rose=0xfe618a,chart=0x97ee49,iris=0xbf95ff;
const sides=[-1,1],skin=bodyAlloy();
const c0=[0xfa5738,0xff9d56,0x942942],c1=[0x08c1b7,0x62ffef,0x08607b];
export const times=[c0,c1],unit=2.24;
export function kit(){
   const b=new Batch(),l=new Batch(),f=new Batch();
   return {b,l,f,group(){
      let r=new T.Group();
      for(let [geo,m] of [[b,skin],[f,flat],[l,mat.lamp]])if(geo.p.length)r.add(geo.mesh(m,false));
      return r
   }}
}
function circle(batch,x,y,z,r,c,n=32){
   const at=i=>[x+r*cos(i*TAU/n),y,z+r*sin(i*TAU/n)];
   for(let i=0;i<n;i++)batch.face(at(i+1),at(i),[x,y,z],null,c)
}
function polyline(g,p,r,c,n=5){
   for(let i=1;i<p.length;i++)g.rod(...p[i-1],...p[i],r,r,c,n)
}
function path4(b,x,y,z,h,d,c,bevel=.115){
   const row=(u,v)=>[x+u,y,z+v];
   const path=[row(-h+bevel,-d),row(h-bevel,-d),row(h,-d+bevel),row(h,d-bevel),row(h-bevel,d),row(-h+bevel,d),row(-h,d-bevel),row(-h,-d+bevel)];
   for(let i=1;i<7;i++)b.face(path[0],path[i+1],path[i],null,c)
}
function trim(g,a,b,w,col){g.rod(...a,...b,w,w,col,6)}
function line(g,x,y,z,len,w,a,c){
   let side=(u,v)=>[x+u*len*.5*cos(a)+v*w*.5*sin(a),y,z+u*len*.5*sin(a)-v*w*.5*cos(a)];
   g.face(side(-1,-1),side(1,-1),side(1,1),side(-1,1),c)
}
function dash(g,x,y,z,r,c,thick=.043,n=12,ratio=.38){
   for(let i=0;i<n;i++){
      let a=(i+.5)*TAU/n;
      line(g,x+cos(a)*r,y,z+sin(a)*r,r*TAU/n*ratio,thick,a+PI/2,c)
   }
}
function diamond(b,x,y,z,r,w,c){
   let at=(j,d)=>[x+cos(j*PI/2)*d,y,z+sin(j*PI/2)*d];
   for(let i=0;i<4;i++)b.face(at(i,r),at(i+1,r),at(i+1,r-w),at(i,r-w),c)
}
function drawDeck(f,b,l,x,z,col,accent=gold,hi=metal){
    b.box(x,-.295,z,2.104,.408,2.104,hi);
    b.box(x,-.47,z,2.035,.181,2.035,deep);
    b.box(x,-.166,z,2.139,.073,2.14,bronze);
    b.box(x,-.08,z,2.153,.121,2.153,deep);
    path4(f,x,-.018,z,1.078,1.078,hi,.104);
    path4(f,x,-.012,z,1.014,1.014,accent,.141);
    path4(f,x,-.007,z,.992,.992,col,.145);
    for(let u of sides)for(let v of sides){
       let xx=x+u*.845,zz=z+v*.846;
       circle(f,xx,.002,zz,.071,deep,7);
       circle(f,xx,.006,zz,.046,accent,7);
    }
    for(let s of sides){
       b.box(x,-.314,z+s*1.066,1.44,.133,.052,ink);
       l.box(x,-.31,z+s*1.091,.38,.034,.018,accent);
       b.box(x+s*1.069,-.317,z,.074,.15,1.41,ink);
       for(let d of sides){
          b.box(x+s*1.075,-.298,z+.736*d,.094,.189,.143,gold);
          b.box(x+.739*d,-.299,z+s*1.074,.153,.189,.092,gold)
       }
    }
}
// Match by silhouette as well as color. The sun and moon decks exchange
// power on a rotary switch, the ring and diamond are pressure-sensitive.
const sign=k=>k==='p'||k==='P'?chart:k==='q'||k==='Q'?rose:k==='X'?0xffce47:k==='Y'?0x9bafff:shine;
function stamp(l,k,x,y,z,on=true,scale=1){
   let c=on?sign(k):mute,r=.517*scale;
   if(k==='p'||k==='P'){
      halo(l,x,y,z,r,.081*scale,c,28);
      halo(l,x,y+.002,z,r*.5,.026*scale,c,16);
      circle(l,x,y,z,r*.243,c,12)
   }else if(k==='q'||k==='Q'){
      diamond(l,x,y,z,r*1.37,.176*scale,c);
      diamond(l,x,y+.003,z,r*.652,.133*scale,c)
   }else if(k==='X'){
      circle(l,x,y,z,r*.57,c,22);
      for(let i=0;i<8;i++){
         let a=i*PI/4;
         line(l,x+cos(a)*r*.971,y,z+sin(a)*r*.971,r*.446,.104*scale,a,c)
      }
   }else if(k==='Y'){
      for(let i=0;i<22;i++){
        let at=(j,side)=>{
          let a=(j/22-.5)*4.617+2.517,d=side?1:.23+.771*Math.pow(Math.abs(j/11-1),2.5);
          return [x+cos(a)*r*d,y,z+sin(a)*r*d]
        };
        l.face(at(i,1),at(i+1,1),at(i+1,0),at(i,0),c)
      }
      diamond(l,x+r*.72,y,z-r*.418,.16*scale,.159*scale,c)
   }
}
export function deck(i,k,x,z,light=false){
   const {f,b,l}=i,ch=channel(k),arrival=k==='a'||k==='b';
   const lineColor=ch<0?null:times[ch];
   const tint=ch>=0?lineColor[2]:k==='~'?0x347daa:k==='w'?0x4f3c81:bridge(k)?ink:k==='x'?0x61346b:arrival?times[+(k==='b')][2]:0x376279;
   drawDeck(f,b,l,x,z,tint,arrival?bone:ch>=0?lineColor[1]:bridge(k)?sign(k):k==='~'?lake:light?0xb9e7e2:0x81adbe,0x253b56);
   if(bridge(k)){
      stamp(l,k,x,.02,z);
      for(let u of sides)for(let v of sides)line(l,x+u*.682,.024,z+v*.681,.485,.096,-u*v*PI/4,sign(k));
      return
   }
   if(arrival)return receiver(i,x,z,+(k==='b'));
   if(k==='p'||k==='q'){
      cyl(b,x,0,z,.071,.886,bronze,28,.812);
      circle(f,x,.081,z,.804,navy);
      halo(l,x,.088,z,.764,.034,sign(k),36);
      stamp(l,k,x,.092,z);
      dash(f,x,.105,z,.855,cream,.076,18,.39);
      return
   }
   if(k==='x'){
      circle(f,x,0,z,.878,deep);
      halo(l,x,.01,z,.88,.036,0xf2c9ee,32);
      halo(f,x,.013,z,.753,.028,0x8d69bc,32);
      stamp(l,'X',x-.373,.021,z-.034,true,.58);stamp(l,'Y',x+.354,.023,z+.069,true,.55);
      line(l,x,.063,z,1.18,.045,-PI*.44,iris);
      for(let s of sides)line(f,x,.021,z+.937*s,.73,.071,0,rose);
      return
   }
   if(k==='~'){
      for(let s of sides){
         line(l,x+s*.841,.026,z,1.3,.061,PI/2,lake);
         line(l,x,.019,z+s*.841,1.3,.052,0,lake)
      }
      for(let d=-2;d<=2;d++)line(d%2?l:f,x+d*.269,.017,z+d*.269,1.82-.365*Math.abs(d),d%2?.074:.125,-PI/4,d%2?lake:0x5599c7);
      return
   }
   if(k==='w'){
      circle(f,x,.023,z,.925,0x21194a);
      for(let d=0;d<5;d++)halo(d%2?f:l,x,.03+d*.004,z,.159+d*.177,.024,d%2?0x755cc3:iris,32);
      dash(l,x,.077,z,.93,iris,.063,12,.62);
      return
   }
   if(lineColor){
      const c=lineColor[1];
      for(let sx of sides){
         for(let d=0;d<=ch;d++){
            line(l,x,.026,z+sx*(.829-d*.158),1.22,.062,0,c);
            line(l,x+sx*(.83-d*.158),.026,z,1.22,.061,PI/2,c)
         }
      }
      if(!antenna(k)){
         if(ch===0){
            for(let n of [-1,0,1])line(f,x+.237*n,.027,z+.147*n,.997,.132,-PI*.344,0xff7348)
         }else{
            line(f,x-.131,.027,z,.821,.147,PI/2,0x53ece1);line(f,x+.131,.027,z,.821,.147,PI/2,0x53ece1)
         }
      }
   }else{
      path4(f,x,-.003,z,.908,.908,0x476c88,.211);
      path4(f,x,0,z,.891,.891,light?0x6386a1:0x547996,.205);
      for(let u of sides)for(let v of sides)line(f,x+u*.715,.004,z+v*.715,.29,.036,-u*v*PI/4,0x9bb2c1);
      for(let v of [-1,1])for(let i=-1;i<=1;i++)line(f,x+i*.21,.005,z+v*.731,.088,.038,0,0x304b69)
   }
   if(antenna(k)){
      const c=lineColor?.[1]||shine;
      circle(f,x,.017,z,.71,black);dash(l,x,.02,z,.683,c,.057,14,.518);
      halo(l,x,.034,z,.465,.114,c,24);
      for(let u of sides)for(let v of sides)line(l,x+u*.439,.033,z+v*.44,.33,.097,u*v*PI/4,c)
   }
}

// Brass radio masts, each with a face-height signal lantern.
function receiver({f,b,l},x,z,id){
  const paint=times[id],color=paint[1];
  halo(l,x,.035,z,.876,.043,color,38);halo(f,x,.041,z,.831,.057,paint[0],32);
  circle(f,x,.035,z,.731,deep);
  for(let j=-2;j<=2;j++)line(l,x+j*.206,.053,z,.97-.294*Math.abs(j),.096,PI/2,color);
  for(let s of sides){
     let xx=x+s*.847,zz=z-.816;
     b.box(xx,.102,zz,.281,.198,.281,black);
     b.box(xx,.246,zz,.21,.17,.21,paint[0]);
     cyl(b,xx,.331,zz,.80,.072,gold,8,.056);
     for(let h of [.435,.868,1.08])cyl(b,xx,h,zz,.051,.115,deep,8);
     cyl(l,xx,1.135,zz,.258,.096,color,9);
     cyl(b,xx,1.412,zz,.077,.137,bronze,10,.055);
     ellipse(l,xx,1.533,zz,.065,.082,.065,light,10,5)
  }
  for(let i=0;i<7;i++)b.box(x+(i-3)*.221,.092,z-.942,.166,.121,.142,i%2?gold:paint[0]);
  for(let v of sides)for(let j=0;j<3;j++)line(l,x+v*(.544-.147*j),.021,z+.914,.133,.071,PI*.24,color)
}
export function bridgeSocket({b,f,l},x,z,k){
   let hue=sign(k);
   const c=[0x1d2547,0x222645,0x232a4d,0x373a68];
   b.box(x,-.588,z,1.988,.074,1.987,deep);
   path4(f,x,-.542,z,.988,.988,c[0]);
   for(let s of sides){
      for(let h of sides)b.box(x+s*.982,-.31,z+h*.975,.094,.459,.094,bronze);
      for(let j=-2;j<=2;j++){
         line(l,x+s*1.01,.006,z+j*.419,.232,.038,PI/2,hue);
         line(l,x+j*.419,.006,z+s*1.01,.232,.038,0,hue)
      }
   }
   stamp(l,k,x,-.49,z,true,.728)
}

export function stereoSpeaker(){
   const {b,l,f,group}=kit();
   const oak=0xb55729;
   b.box(0,.672,0,1.24,1.27,1.228,oak);
   b.box(0,.659,0,1.201,1.159,1.263,black);
   b.box(0,.693,0,1.244,1.046,1.189,bronze);
   for(let u of sides)for(let v of sides){
      b.box(.591*u,.675,.588*v,.079,1.277,.076,gold);
      for(let y of [.174,1.181])b.box(.565*u,y,.563*v,.179,.198,.181,navy)
   }
   for(let s of sides){
      let z=s*.641;
      b.rod(0,.671,z,0,.671,z+.036*s,.496,.489,0x485473,18);
      halo(f,0,.671,z+.047*s,.445,.036,gold,28,'z');
      b.rod(0,.671,z+.048*s,0,.671,z+.029*s,.41,.207,navy,22);
      halo(l,0,.671,z+.058*s,.216,.029,shine,24,'z');
      ellipse(b,0,.671,z+.075*s,.18,.183,.076,gold,13,7);
      for(let i=0;i<9;i++){
         let h=1.026-i*.095;
         b.box(s*.639,h,0,.038,.024,.747,deep)
      }
   }
   path4(f,0,1.311,0,.563,.567,0x303744);
   for(let u of sides)for(let v of sides)line(l,.39*u,1.316,.39*v,.26,.061,-PI*.25*u*v,shine);
   b.box(0,1.431,0,.63,.077,.122,black);
   for(let s of sides)b.box(.318*s,1.38,0,.056,.145,.087,gold);
   return group()
}
export function disk(){
   const {b,l,f,group}=kit();
   b.rod(0,0,-.074,0,0,.074,.361,.36,bronze,22);
   for(let s of sides){
      let p=(i,v)=>[sin(i*PI/5)*(i%2?.199:.334),cos(i*PI/5)*(i%2?.199:.334),v*s];
      halo(l,0,0,s*.072,.437,.026,shine,34,'z');
      halo(f,0,0,s*.079,.325,.072,navy,22,'z');
      halo(f,0,0,s*.085,.154,.161,navy,22,'z');
      for(let j=0;j<10;j++)l.face([0,0,.207*s],p(j,.115),p(j+1,.115),null,j%2?0xffc540:0xfff2af)
   }
   return group()
}
export function padMovers({b,l,f},x,z,k){
   let c=sign(k);
   if(k==='p'||k==='q'){
      for(let n=0;n<4;n++){
         let a=n*PI*.5;
         line(l,x+.911*cos(a),.041,z+.911*sin(a),.571,.065,a+PI/2,c)
      }
   }
   if(k==='w'){
      for(let s of sides){
         let u=x+s*.912;
         b.box(u,.117,z-.57,.284,.233,.531,deep);
         b.box(u,.62,z-.63,.172,.81,.24,metal);
         l.box(u,.71,z-.491,.101,.753,.05,iris);
         b.box(u,1.146,z-.63,.212,.198,.293,bronze);
         for(let v of sides)b.box(u+s*.145,.683,z-.614+v*.087,.08,.48,.093,gold);
         ellipse(l,u,1.294,z-.599,.083,.083,.083,iris,6,4)
      }
   }
   if(antenna(k)){
      const C=channel(k)<0?shine:times[channel(k)][1];
      let u=x+.779,w=z-.764;
      cyl(b,u,0,w,.247,.154,deep,10,.128);
      cyl(b,u,.221,w,.58,.066,gold,10);
      halo(b,u,1.06,w,.273,.081,bronze,19,'z');
      halo(l,u,1.059,w+.014,.254,.056,C,21,'z');
      halo(l,u,1.059,w-.014,.254,.056,C,21,'z');
      l.rod(u,.991,w,u,1.119,w,.05,.05,light,8)
   }
   if(k==='x'){
      for(let s of sides){
         let u=x+s*.828;
         cyl(b,u,.022,z-.748,.14,.187,bronze,12,.145);
         trim(b,[u,.147,z-.748],[u-s*.086,.489,z-.674],.059,bone);
         ellipse(l,u-s*.086,.51,z-.674,.126,.126,.126,s<0?0xffd730:0xadb3ff)
      }
   }
}
export function spectrumEffect(k){
    const {b,l,f,group}=kit();
    let color=k==='w'?iris:k==='x'?0xffd998:sign(k);
    if(k==='w'){
       for(let j=0;j<3;j++){
          let at=(i,o)=>{let a=i*.12+j*TAU/3;return [(o+.741)*cos(a),.105+.027*i,(o+.741)*sin(a)]};
          for(let i=0;i<12;i++)l.face(at(i,0),at(i+1,0),at(i+1,.047),at(i,.047),i>9?light:color)
       }
    }else if(k==='x'){
       for(let a of [0,PI])for(let i=0;i<5;i++)line(l,.835*cos(a+i*.146),.052,.835*sin(a+i*.146),.104,.065,a+i*.146+PI/2,color)
    }else if(k==='a'||k==='b'){
       let h=times[+(k==='b')][1];halo(l,0,0,0,.966,.046,h,36);
       for(let j=0;j<8;j++){
          let a=j*TAU/8;
          f.box(.964*cos(a),.06,.964*sin(a),.039,.16,.039,h)
       }
    }else if(k==='p'||k==='q'){
       for(let i=0;i<8;i++){
          let a=i*TAU/8;
          l.box(.731*cos(a),.06,.731*sin(a),.047,.21,.047,color)
       }
       halo(l,0,.236,0,.854,.026,color,32)
    }else{
       for(let s of sides){
          b.box(.36*s,0,0,.51,.035,.036,gold);
          f.box(.23*s,0,0,.072,.056,.04,light)
       }
    }
    return group()
}
export function cursor(player,hint=false){
   const {b,l,group}=kit(),col=hint?0xffe464:times[player][1];
   const r=hint?.805:.711;
   for(let i=0;i<4;i++){
      let a=i*PI/2,d=[cos(a),sin(a)],u=r*d[0],v=r*d[1];
      for(let s of sides)line(l,u+s*.281*d[1],.098,v+s*.281*d[0],.372,.062,a+PI/2,col);
   }
   if(!hint){
      halo(l,0,.11,0,.615,.029,col,28);
      const p=(x,y,z)=>[x,2.287+y,z];
      for(let s of sides){
         let f0=y=>p(-.264,y,.064*s),f1=y=>p(.264,y,.064*s);
         l.face(f0(0),f1(0),p(0,-.273,.064*s),null,col)
      }
      b.box(0,2.322,0,.541,.068,.128,deep)
   }else{
      for(let s of sides)for(let d of sides)line(l,.837*s,.13,.837*d,.377,.111,-d*s*PI/4,col)
   }
   return group()
}

export const point=(board,i)=>[(i%board.w-(board.w-1)*.5)*unit,((i/board.w|0)-(board.h-1)*.5)*unit];
export function suspension(batch,x,z,k,ix,iz,depth){
   const {b,l}=batch;
   let h=depth;
   cyl(b,x,-h,z,h-.723,.253,teal,7,.31,false);
   for(let j=0;j<4;j++){
      let angle=j*PI*.5+PI/4;
      let x0=x+.36*cos(angle),z0=z+.36*sin(angle);
      b.rod(x0,-h,z0,x0,-.78,z0,.042,.048,bronze,5)
   }
   for(let j=0;j<3;j++){
      let y=-.684-.513*j;
      cyl(b,x,y-.287,z,.282,.543-.077*j,deep,9,.733-.126*j);
      cyl(b,x,y-.178,z,.097,.694-.119*j,gold,9);
      if(!j)halo(l,x,y+.004,z,.658,.052,lake,24)
   }
   for(let s of sides)for(let t of sides){
      b.rod(x,-1.564,z,x+.742*s,-.536,z+.742*t,.081,.126,metal,7)
   }
}
// Suspended electrical leads mark real gaps between the segments.
export function span(i,x,z,xx,zz,c=gold){
   const {b,l}=i,dx=xx-x,dz=zz-z;
   for(let s of sides){
      const curve=f=>[x+f*dx+(dz?.624:0)*s,-.361-(s>0?1.63:1.06)*sin(PI*f),z+f*dz+(dx?.631:0)*s];
      let path=[];
      for(let q=0;q<=16;q++)path.push(curve(q/16));
      polyline(b,path,.037,s<0?navy:bronze);
      for(let k=1;k<4;k++){
         let [u,v,w]=curve(k*.25);
         cyl(b,u,v-.077,w,.136,.082,black,6);
         cyl(l,u,v-.186,w,.127,.065,k%2?c:lake,7)
      }
   }
}
export function loom(i,x,z,d){
   const {b,l}=i,s=sin(d*PI/2),c=-cos(d*PI/2);
   b.box(x+s*1.12,-.221,z+c*1.12,s?.208:1.24,.173,c?.208:1.24,deep);
   for(let m of sides){
       let X=x+s*1.12+m*c*.513,Z=z+c*1.12+m*s*.513;
       b.box(X,-.143,Z,.217,.17,.217,bronze);
       l.box(X,-.059,Z,.143,.052,.145,shine)
   }
}

// A small winch drone holds a real attachment point for the aerial moves.
export function winchDrone(){
   const hanger=kit(),{b,l}=hanger;
   halo(b,0,0,0,.204,.046,bronze,20,'z');
   halo(l,0,0,.012,.19,.018,shine,20,'z');
   cyl(b,0,.16,0,.21,.091,navy,9,.135);
   cyl(b,0,.29,0,.196,.248,gold,10,.312);
   cyl(l,0,.512,0,.072,.318,light,10);
   cyl(b,0,.582,0,.097,.329,navy,10);
   ellipse(b,0,.66,0,.284,.112,.284,bone,12,4);
   ellipse(l,0,.777,0,.13,.066,.13,gold,10,4);
   for(let s of sides){
       trim(b,[s*.13,.54,0],[s*.668,.616,0],.089,mute);
       cyl(b,s*.656,.57,0,.131,.128,ink,7,.091);
       halo(b,s*.656,.723,0,.373,.044,ink,16);
       halo(l,s*.656,.726,0,.335,.021,lake,16);
       cyl(l,s*.656,.71,0,.102,.059,light,7);
       cyl(l,s*.656,.471,0,.088,.05,gold,7,.115)
   }
   const o=hanger.group();
   let blades=sides.map(s=>{
       const prop=kit();
       prop.b.box(0,0,0,.598,.038,.076,cream);
       let p=prop.group();
       p.position.set(s*.656,.746,0);
       o.add(p);
       return p
   });
   o.userData.spin=t=>{blades[0].rotation.y=t*20;blades[1].rotation.y=-t*19};
   o.visible=false;return o
}

