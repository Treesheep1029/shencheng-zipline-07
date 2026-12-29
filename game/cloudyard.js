// Teak promenade, moving clock pavilion and observation belvedere.
import * as T from 'three';
import {Batch,random} from './scenery';
import {TAU,ellipse,cyl,halo,mat} from './atelier';
import {shape,breadth,deckHeight,colorsS as C,bowStage,sternPad,freeEdge} from './skydeck';
import {bodyAlloy,flower,trim} from './cruiser';
const {min,max,cos,sin,ceil,floor,PI,abs,atan2,hypot}=Math;
const {ink,night,marine,sea,foam,sun,cream,bone,wood,oak,peach,rose,dark,red,brass,glint,bronze,light,white,cyan}=C;
const sides=[-1,1];
function planks(b,g,h){
  const timbers=[0x814532,0xaa6847,0x93513c,0x90503d,0xb86e49,0xb56948,0x9a5738],rng=random(7014);
  let p=(z,s,t,dy=0)=>[s*(breadth(z)-t),deckHeight(0,z)+dy,z];
  // Build every step and incline from the collision profile.
  let arr=[...shape.map(q=>q[0]),-24.333,-18.523].sort((a,b)=>a-b);
  for(let j=1;j<arr.length;j++){
     let z=arr[j],l=arr[j-1],n=ceil((z-l)/.33);
     let L=(z-l)/n;
     let vec=(x,y)=>[x,deckHeight(0,y)-.011,y];
     b.face(vec(-breadth(l),l),vec(-breadth(z),z),vec(breadth(z),z),vec(breadth(l),l),oak);
     for(let k=0;k<n;k++){
        let q=l+k*L+.008,r=l+(k+1)*L-.008;
        let n=ceil(breadth(q)/3.8),parts=[];
        for(let o=0;o<n+1;o++)parts.push(o===0?0:o===n?1:(o+.24*(rng()-.5))/n);
        for(let s of sides){
           for(let i=1;i<=n;i++){
              let a=parts[i-1],w=parts[i],c=timbers[floor(rng()*timbers.length)];
              const pt=(m,y,t)=>[s*(breadth(y)*m+t),deckHeight(0,y),y];
              b.face(pt(a,q,.006),pt(w,q,-.006),pt(w,r,-.006),pt(a,r,.006),c);
              if(abs(r)<21.94&&i===1)for(let u of [.114,.226]){
                  let x=.411+taper(q)*.34;
                  let y=deckHeight(0,r)+.009;
                  h.face([s*(x+u),y-.002,r-.039],[s*(x+u+.026),y-.002,r-.039],[s*(x+u+.026),y,r-.016],[s*(x+u),y,r-.016],dark)
              }
           }
        }
     }
     for(let s of sides){
         let flat=(i,t,y=.013)=>[s*i,deckHeight(0,t)+y,t];
         let bar=(bx,bz,col,y=.019)=>{
           b.face(flat(bx,l,y),flat(bz,l,y),flat(bz,z,y),flat(bx,z,y),col)
         };
         if(l>-36.92&&z<36.89){
            bar(4.677,4.879,dark);
            bar(4.76,4.82,glint,.026)
         }
         if(l>-26&&z<26){
            bar(4.431,4.484,bone);
            bar(5.301,5.51,red);
            bar(5.516,5.561,light)
         }
         for(let [u,v,color] of [[0,.26,brass],[.26,.39,cream],[.39,.76,marine],[.75,.83,glint]]){
             if(min(breadth(z),breadth(l))<v)continue;
             b.face(p(l,s,u,.023),p(l,s,v,.023),p(z,s,v,.023),p(z,s,u,.023),color)
         }
         let m=ceil((z-l)/1.711);
         for(let k=0;k<m;k++){
            let a=l+(z-l)*(k/m),t=l+(z-l)*(k+1)/m;
            if(freeEdge((a+t)*.5)){
               if(breadth(t)>2&&breadth(a)>2){
                  let q=p(a,s,.88,.041),u=p(t,s,.88,.041);
                  trim(g,q,u,.042,cyan);
                  for(let f=0;f<3;f++){
                     let v=a+(f+.5)/3*(t-a);
                     h.face(p(v-.197,s,1.61,.049),p(v,s,1.06,.049),p(v+.197,s,1.61,.049),p(v,s,1.429,.049),bone)
                  }
               }
               continue
            }
            let step=abs(a-t);
            for(let [y,w,c] of [[1.076,.061,glint],[.389,.028,brass],[.704,.026,brass]])trim(b,p(a,s,.24,y),p(t,s,.24,y),w,c,5);
            let A=p(a,s,.241,.028),Z=p(t,s,.241,.025);
            trim(b,A,p(a,s,.241,1.111),.069,marine,6);
            trim(h,Z,p(t,s,.241,1.134),.049,bronze);
            if(step>.811&&k%2===0){
               let o=p(a,s,.241,.03);
               cyl(b,...o,.311,.12,night,8,.107);
               ellipse(g,o[0],o[1]+1.12,a,.111,.136,.111,sun,7,4)
            }
         }
     }
  }
  function taper(z){return min(1,max(0,(-z-18.6)*.179))}
  // Low brass treads give the bow incline a readable direction.
  for(let i=0;i<17;i++){
      let z=-18.6-i*.351;
      for(let s of sides)for(let j=0;j<2;j++)trim(h,[s*(2.81+j*1.66),deckHeight(0,z)+.023,z],[s*(3.226+j*1.66),deckHeight(0,z)+.023,z],.034,j?glint:cream)
  }
}
function clockwork(group,b,g,h,m){
   const x0=3.608;
   for(let s of sides){
      let x=s*x0;
      for(let [y,h0,r,a,c] of [[0,.32,.836,.836,marine],[.26,.64,.846,.673,brass],[.72,1.2,.578,.484,red],[1.916,.21,.551,.474,glint],[2.076,3.51,.438,.402,red],[5.477,.581,.48,.713,marine],[6.05,.791,.735,.791,glint]]){
         cyl(b,x,y,0,h0,r,c,12,a)
      }
      for(let j=0;j<10;j++){
        let a=j*PI*.2;
        trim(h,[x+.426*cos(a),2.161,.426*sin(a)],[x+.397*cos(a),5.714,.397*sin(a)],.046,brass)
      }
      for(let z of sides){
         for(let j=0;j<12;j++){
            let pt=(v,h0,f=0)=>[s*x0*cos(v*PI/24),3.56+h0+2.642*sin(v*PI/24),z*(.384+f)];
            b.face(pt(j,0),pt(j+1,0),pt(j+1,.61),pt(j,.61),red);
            trim(g,pt(j,.109,.03),pt(j+1,.109,.03),.048,glint);
            trim(h,pt(j,.431,.015),pt(j+1,.431,.015),.081,brass)
         }
         let pts=(i,w,d=0)=>[i*s,6.5+w,z*(.89+d)];
         b.face(pts(.61,0),pts(6.734,.46),pts(5.045,.95),pts(.51,1.2),marine);
         trim(g,pts(.67,.081,.132),pts(7.012,.524,.132),.082,light)
      }
      let y=7.01;
      for(let i=0;i<4;i++){
         let pt=(u,v,w)=>[s*u,y+v,w];
         let a=2.68+i*.089,r=8.28-1.003*i;
         let v=1.99+.47*i;
         b.face(pt(a,v-.49,-.162),pt(r,v+1.18,-.162),pt(r-.688,v+.283,-.162),pt(a,v-1.266,-.162),i%2?glint:cream);
         trim(g,pt(a,v-.976,-.237),pt(r-.443,v+.374,-.237),.06,white)
      }
      // Two gilded eaves point beyond the arc of the clock.
      for(let t of [-.791,.791]){
         trim(b,[.12*s,6.006,t],[5.488*s,6.914,t],.12,brass,6);
         trim(b,[5.488*s,6.914,t],[6.869*s,7.441,t],.117,brass,6)
      }
      let p=(r,a,y)=>[s*r,y,a];
      for(let j of [-1,1]){
         let origin=p(5.52,j*.75,6.776);
         trim(b,origin,p(5.52,j*.75,5.523),.045,brass);
         ellipse(g,origin[0],5.157,origin[2],.217,.466,.217,peach,9,5);
         for(let k of [4.698,5.516])cyl(b,origin[0],k,origin[2],.112,.143,bronze,8)
      }
   }
   const core=10.209;
   trim(b,[0,core,-.666],[0,core,.666],3.508,marine,48);
   for(let s of sides){
      let z=1.082*s;
      trim(b,[0,core,0],[0,core,z-.104*s],3.326,brass,48);
      for(let [r,c,h] of [[3.226,ink,.023],[2.615,glint,.046],[2.343,cream,.054]]){
        let a=z+h*s;
        let pt=j=>[r*cos(j*PI/24),core+r*sin(j*PI/24),a]; 
        for(let j=0;j<48;j++)b.face([0,core,a],pt(j),pt(j+1),null,c)
      }
      for(let [r,c,h0] of [[3.466,glint,.132],[3.213,brass,.063],[2.681,glint,.036],[2.325,red,.053],[1.114,brass,.026]])halo(b,0,core,z+.061*s,r,h0,c,64,'z');
      halo(g,0,core,z+.076*s,3.068,.053,light,64,'z');
      for(let i=0;i<60;i++){
         let m=i*PI/30,large=i%5===0;
         let timePt=(r,d)=>[sin(m)*r+cos(m)*d,core+cos(m)*r-sin(m)*d,z+.087*s];
         let w=large?.095:.033,t=large?1.84:2.064;
         b.face(timePt(t,-w),timePt(t,w),timePt(2.241,w),timePt(2.241,-w),large?dark:brass);
         if(large){
            let l=timePt(2.847,0);
            ellipse(g,...l,.108,.108,.031,i%15?white:cyan,6,4)
         }
      }
      flower(h,0,core,z+.09*s,.89,red,brass,'z');
   }
   let hands=[];
   for(let type=0;type<2;type++){
      for(let side of sides){
         let hand=new Batch();
         let r=type?2.12:1.54,w=type?.1:.17;
         hand.box(0,.387*r,0,w,r*1.273,.077,ink);
         hand.face([-w,r*.758,.069],[0,r,.069],[w,r*.758,.069],[0,r*.637,.069],red);
         hand.box(0,.39*r,.054,w*.23,.68*r,.018,glint);
         ellipse(hand,0,0,.072,.194,.194,.16,type?brass:dark,10,5);
         let arm=hand.mesh(m);
         arm.position.set(0,core,side*(1.298+type*.151));
         arm.rotation.order='YXZ';arm.rotation.y=side>0?0:PI;
         group.add(arm);hands.push({arm,type})
      }
   }
   cyl(b,0,13.4,0,.673,1.239,brass,16,.982);
   cyl(b,0,14,0,.835,.863,red,16,.62);
   cyl(b,0,14.78,0,4.021,.167,glint,8,.061);
   ellipse(g,0,15.867,0,.856,.856,.856,light,16,9);
   const dial=new Batch();
   for(let i=0;i<4;i++)halo(dial,0,0,0,1.427+i*.154,.057,i%2?glint:brass,36,i%2?'x':'z',1.021);
   let model=dial.mesh(m);group.add(model);model.position.y=15.867;
   return (t,hour)=>{
      for(let v of hands)v.arm.rotation.z=-TAU*hour/(v.type?1:12);
      model.rotation.set(.217*sin(t*.714),t*.57,.268)
   }
}
function sideshow(b,g,h){
   // Starlight compass and telescopes in the forward observation garden.
   const x=0,z=bowStage,y=1.209;
   for(let [k,[r,c]] of [[5.502,brass],[5.112,sea],[4.891,cream],[4.823,marine],[3.891,brass],[3.713,ink],[1.992,glint],[1.844,dark]].entries()){
      cyl(b,0,y+.009*k,z,.014,r,c,56)
   }
   const flat=(a,w,t,d)=>[w*sin(a)+t*cos(a),d,z-w*cos(a)+t*sin(a)];
   for(let j=0;j<48;j++){
      let a=TAU*j/48;
      let pt=(u,v,h=.0)=>flat(a,u,v,1.322+h);
      let n=j%3===0;
      b.face(pt(4.133,-.041),pt(4.133,.041),pt(4.631,.071),pt(4.631,-.071),n?cream:sea);
      if(n){
          let y=j%6?2.986:j%12?3.51:4.362;
          b.face(pt(.721,-.34),pt(y,0),pt(.813,0),null,j%6?sea:brass);
          b.face(pt(.813,0),pt(y,0),pt(.721,.34),null,j%6?foam:cream)
      }
   }
   flower(g,0,1.346,z,1.267,rose,red);
   halo(g,0,1.35,z,1.222,.031,sun,40);
   for(let side of sides){
      let x=side*5.22,z=-26.965;
      for(let i=0;i<3;i++){
         let a=PI*2*i/3;
         trim(b,[x+.641*cos(a),1.193,z+.641*sin(a)],[x,2.371,z],.066,brass,6)
      }
      cyl(h,x,2.111,z,.374,.168,marine,12,.192);
      let at=t=>[x+.32*side*t,2.518+.229*t,z-.922*t];
      for(let [u,v,r,c] of [[-.696,-.417,.136,ink],[-.469,.25,.219,bronze],[-.361,-.269,.227,cream],[.002,.12,.234,glint],[.14,.676,.263,marine],[.647,.812,.304,brass],[.799,.823,.284,ink]])trim(b,at(u),at(v),r,c,14);
      ellipse(g,...at(.765),.206,.198,.121,cyan,10,6)
   }
   for(let [ht,r,c] of [[1.211,1.29,brass],[1.43,1.123,marine],[1.666,1.006,brass],[1.91,.888,sea],[2.13,.813,dark],[2.382,.723,brass],[2.616,.494,ink],[2.859,.372,glint]]){
      cyl(b,0,ht,-35.183,.253,r,c,16,r*(ht>2?.898:1))
   }
   ellipse(g,0,3.036,-35.183,.327,.273,.324,white,12,6);
   let point=(i,r,t=0)=>[r*sin(i*TAU/8),2.831+r*cos(i*TAU/8),-34.388+t];
   for(let i=0;i<8;i++){
      trim(h,point(i,0),point(i,1.151),.057,bronze,7);
      ellipse(h,...point(i,1.119),.073,.073,.073,brass,7,4)
   }
   halo(b,0,2.831,-34.388,.796,.093,brass,32,'z');
   halo(h,0,2.831,-34.311,.792,.036,bone,32,'z');
   ellipse(h,0,2.831,-34.246,.192,.192,.081,brass,10,6);
   // Aft landing pad. Low freeboard allows a running jump through the rails.
   const height=.027,Z=sternPad;
   cyl(b,0,height-.111,Z,.141,8.309,marine,64);
   cyl(b,0,height,Z,.009,7.913,night,64);
   for(let j=0;j<64;j++){
      let a=TAU*j/64;
      let pt=(w,d,offset=0)=>[w*sin(a)+d*cos(a),height+.024+offset,Z-w*cos(a)+d*sin(a)];
      b.face(pt(6.53,-.063),pt(7.674,-.072),pt(7.674,.072),pt(6.53,.063),j%4===0?cream:sea);
      if(j%4===0){
         g.face(pt(7.272,-.217,.009),pt(7.653,-.218,.009),pt(7.653,.218,.009),pt(7.272,.217,.009),j%8?light:cyan);
         let dot=pt(8.024,0);
         cyl(h,...dot,.097,.157,brass,8,.11);ellipse(g,dot[0],.174,dot[2],.093,.09,.093,light,7,4)
      }
   }
   for(let [r,c,w] of [[8.27,glint,.044],[7.971,light,.036],[6.376,brass,.061],[5.981,bone,.091],[4.291,sun,.044]])halo(b,0,height+.043,Z,r,w,c,64);
   for(let side of sides){
      b.box(side*1.388,height+.068,Z,1,.016,5.761,cream);
      b.box(side*1.818,height+.086,Z,.061,.014,5.614,brass)
   }
   b.box(0,height+.071,Z,2.147,.012,.83,cream)
}
export function upperDeck(group){
    let m=bodyAlloy(),b=new Batch(),h=new Batch(),g=new Batch();
    let deck=new Batch();
    let clock=clockwork(group,b,g,h,m);planks(deck,g,h);sideshow(b,g,h);
    group.add(deck.mesh(mat.stone,true));
    let close=h.mesh(m,true);
    group.add(close,b.mesh(m,true),g.mesh(mat.lamp,false));
    return (t,near,hour)=>{clock(t,hour);close.visible=near}
}
