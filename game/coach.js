import * as T from 'three';
import {Batch,lerp,clamp,flat} from './scenery';
import {enamel,privacy} from './lacquer';
import {style} from './look';
import {unit02,beacon02} from './patrol02';
const {sin,cos,PI,pow,abs,min,max,sqrt}=Math;
const tau=PI*2;
const carbon=0x111223,ink=0x1a192b,slate=0x303040,metal=0x484958,steel=0x858498,bright=0xcccbd1,snow=0xfcf4e2,amber=0xff9b26,red=0xff211a,ice=0xbffaff;
const cap=x=>clamp(x,0,1);
const smooth=x=>{x=cap(x);return x*x*(3-2*x)};
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const join=(b,p,q,r,k,n=5,d=r)=>b.rod(...p,...q,r,d,k,n);
const curve=(b,pts,r,k,n=5)=>{
   for(let i=1;i<pts.length;i++)join(b,pts[i-1],pts[i],r,k,n)
};
function grid(b,m,n,point,color){
 const shade=typeof color==='number'?new T.Color(color):color;
 let t=b.p.length/3;
 for(let y=0;y<=n;y++)for(let x=0;x<=m;x++){
   b.p.push(...point(x/m,y/n,x,y));
   b.c.push(shade.r,shade.g,shade.b);
   let i=t+y*(m+1)+x;
   if(x*y)b.idx.push(i,i-m-1,i-m-2,i-m-2,i-1,i)
 }
}
// Front and rear axle radii stay within the same physics envelope. The character
// line, glass and wheel arches use common section functions to keep seams aligned.
const dims={
 9:[1.431,1.076,1.07,1.017,.837,1.037,1.389,-2.319,2.309,-1.103,1.617,-.267,.584,.192],
 // axle, width, scale, belt, hood, trunk, top, front, rear, dash, rear deck, roof start, roof end, road clearance
 0:[1.325,1.027,1,.856,.591,.942,1.242,-2.236,2.213,-1.136,1.508,-.305,.556,.159],
 1:[1.267,.971,.98,.899,.702,.901,1.344,-2.065,2.059,-1.064,1.411,-.437,.706,.173],
 2:[1.365,1.019,1.12,1.099,.956,1.058,1.789,-2.217,2.242,-1.167,2.136,-.672,1.843,.259],
 3:[1.398,1.009,1.028,.978,.833,.998,1.486,-2.282,2.295,-1.183,1.754,-.494,.871,.202],
 4:[1.303,.953,1,.912,.744,.936,1.418,-2.153,2.202,-1.128,1.572,-.522,.869,.183]
};
const cache=new Map();
function skeleton(id,color){
 const tag=id+'_'+color;
 if(cache.has(tag))return cache.get(tag);
 const b=new Batch(),l=new Batch(),g=new Batch(),r=new Batch();
 const gt=id===0,s=id===1,x=id===2,lx=id===4;
 const [axle,wide,scale,belt,nose,tail,top,front,rear,dash,deck,fRoof,rRoof,base]=dims[id];
 const paint=new T.Color(color),hem=paint.clone().multiplyScalar(.49),tint=paint.clone().lerp(new T.Color(0xffe6ab),.18);
 const A=.345*scale,R=(x?.416:.398)*scale;
 const W=t=>wide-(gt?.083:s?.073:x?.019:.043)*(1-smooth((abs(t)-.27)/.94))-
   (gt?.181:s?.161:x?.072:.127)*pow(cap((front+.51-t)/.51),2)- (x?.084:.152)*pow(cap((t-rear+.49)/.49),2);
 const H=t=>belt+(nose-belt)*pow(cap((dash-t)/(dash-front)),gt?.99:s?1.53:1.8)+
   (tail-belt)*smooth((t-.311)/(rear-.311));
 const shoulder=t=>H(t)+.015+(gt?.163:s?.116:x?.045:.077)*Math.exp(-Math.pow((abs(t)-axle)/.51,2));
 const coords=(side,k,u,z,offset=0)=>{
   let w=W(z),a=H(z),h=shoulder(z),hood=gt?.69:s?.82:.88;
   if(k===0){
      let px=hood*u;
      return [side*w*px,a-.025*u*u+.014*sin(PI*u)+offset,z]
   }
   if(k===1){
      let px=hood+(1-hood-.037)*u;
      return [side*w*px,lerp(a-.025,h,smooth(u))+.016*sin(PI*u)+offset,z]
   }
   let px=k===2?.963+.037*sin(u*PI/2):1-.017*(1-cos(PI*u));
   let y=k===2?h-.069*(1-cos(PI*u/2)):lerp(h-.069,base,u);
   return [side*(w*px+offset),y,z]
 };
 const lip=t=>sqrt(max(0,R*R-pow(abs(t)-axle,2)))+A;
 const Z=[front,front+.047,front+.133,front+.251];
 for(let side of [-1,1]){
   let ze=side*axle;
   Z.push(ze-R-.107,ze-R-.019);
   for(let i=0;i<=18;i++)Z.push(ze-R*cos(i*PI/18));
   Z.push(ze+R+.019,ze+R+.107)
 }
 Z.push(rear-.218,rear-.12,rear-.045,rear);
 for(let i=-5;i<=5;i++)Z.push(i*.14);
 Z.sort((a,b)=>a-b);
 const arch=t=>abs(abs(t)-axle)<=R+.0001?lip(t):base;
 const flank=(side,t,y,d=0)=>[side*(W(t)*(1-.017*(1-cos(clamp((shoulder(t)-.069-y)/(shoulder(t)-.069-base),0,1)*PI)))+d),y,t];
 const flat=(t,u,off=0)=>coords(Math.sign(u),0,abs(u),t,off);
 for(let side of [-1,1]){
    let p=(z,y,d)=>flank(side,z,y,d);
    for(let k of [0,1,2])grid(b,[6,5,4][k],Z.length-1,(u,v,i,j)=>coords(side,k,u,Z[j]),paint);
    grid(b,6,Z.length-1,(u,v,i,j)=>{
       let t=Z[j],y=lerp(shoulder(t)-.069,arch(t),u);
       return p(t,y)
    },paint);
    grid(b,1,Z.length-1,(u,v,i,j)=>{
       let t=Z[j],q=p(t,arch(t));
       return [q[0]-side*.329*u,q[1]-.003*u,t]
    },carbon);
    for(let dir of [-1,1]){
       const center=axle*dir;
       const flare=(theta,u=0,d=0)=>{
         let by=theta<0||theta>PI,
             a=clamp(theta,0,PI),r=R+u;
         let y=by?base:A+r*sin(a);
         return p(center-r*cos(a),y,d)
       };
       for(let [q,o,d,e,k] of [[-.012,.002,.004,.022,carbon],[.002,.042,.022,.029,x?slate:paint],[.042,.053,.029,.004,x?ink:tint]]){
         grid(b,22,1,(u,v,i,j)=>flare(PI*(i-1)/20,j?o:q,j?e:d),k)
       }
       // Dark cavity behind the rotating tyres.
       for(let i=0;i<20;i++){
          let at=a=>[side*(wide-.32),A+R*sin(a),center+R*cos(a)];
          b.face(at(i*tau/20),at((i+1)*tau/20),[side*(wide-.32),A,center],null,ink)
       }
    }
    // Side skirt, door creases, sculpted intakes.
    for(let [a,h,d,k] of [[base-.031,.048,.046,carbon],[base+.012,.063,.026,x?ink:hem],[base+.067,.036,.018,x?steel:paint]]){
        grid(b,20,1,(u,v)=>p(lerp(-axle+R+.035,axle-R-.035,u),a+v*h,d),k)
    }
    let line=[];
    for(let i=0;i<17;i++){
       let z=-.797+i*.0999;line.push(p(z,belt-.104+z*.034,.004))
    }
    curve(b,line,.006,hem,4);
    curve(b,[p(-.793,belt-.112,.008),p(-.774,belt-.254,.01),p(-.731,base+.221,.01),p(-.643,base+.112,.01),p(.443,base+.111,.011),
         p(.533,base+.183,.012),p(.567,belt-.151,.01),p(.529,belt-.067,.012)],.0055,carbon,5);
    let latch=gt?.209:s?.254:.134;
    join(b,p(latch-.093,belt-.18,.009),p(latch+.083,belt-.179,.014),.021,ink,6);
    join(b,p(latch-.07,belt-.173,.03),p(latch+.068,belt-.173,.036),.009,s?bright:steel);
    if(x||lx||id===3){
      curve(b,[p(.044,belt-.071,.012),p(.043,belt-.424,.01),p(.031,base+.116,.01)],.007,carbon);
      join(b,p(.797,belt-.19,.014),p(.652,belt-.19,.014),.019,steel)
    }
    if(gt||s){
      const gate=[p(.578,base+.157,.018),p(.551,belt-.226,.022),p(.852,belt-.117,.019),p(.837,base+.359,.03)];
      b.face(...gate,carbon);
      for(let i=1;i<=3;i++){
        let v=i/4;
        join(b,p(.591+.205*v,base+.183+.179*v,.044),p(.604+.232*v,belt-.243+.097*v,.041),.013,metal,4)
      }
      curve(b,[p(.276,base+.093,.026),p(.511,base+.15,.027),p(.839,base+.343,.043),p(.873,belt-.125,.026)],.024,paint)
    }
 }
 b.box(0,base+.113,0,1.389,.215,3.97,carbon);
 // Curved glass, continuous window rubber and a smooth canopy.
 const frame=(side,i)=>[
   [side*(wide-.213),H(dash)+.012,dash],
   [side*(wide-(gt?.345:s?.362:x?.207:.265)),top-.052,fRoof],
   [side*(wide-(gt?.335:s?.333:x?.225:.259)),top-.054,rRoof],
   [side*(wide-.185),H(deck)+.018,deck]
 ][i];
 const cls=gt?.045:.026;
 for(let base of [0,2]){
    let pane=(u,v)=>{
      let q=mix(mix(frame(-1,base),frame(-1,base+1),v),mix(frame(1,base),frame(1,base+1),v),u);
      q[1]+=(base===0?v:1-v)*.047*sin(PI*u)+.033*sin(PI*v);
      q[2]+=(base===0?-1:1)*.063*sin(PI*u);
      return q
    };
    grid(g,14,6,pane,base===0?0x183049:0x171f39);
    for(let t of [0,1])curve(b,Array.from({length:15},(_,j)=>pane(j/14,t)),.022,carbon,5);
    if(base===0){
       for(let ex of [.12,.56]){
          let tip=pane(ex+.235,.084);
          join(b,pane(ex+.34,.009),tip,.011,ink,5);
          join(b,pane(ex+.043,.051),pane(ex+.406,.081),.008,carbon)
       }
    }
 }
 const roof=(u,v)=>{let p=mix(mix(frame(-1,1),frame(1,1),u),mix(frame(-1,2),frame(1,2),u),v);
   p[1]+=.025+.054*sin(PI*u)+.023*sin(PI*v);p[2]+=(2*v-1)*.061*sin(PI*u);return p};
 grid(b,16,11,roof,paint);
 for(let side of [-1,1]){
    let [a,b0,c,d]=[0,1,2,3].map(i=>frame(side,i));
    let at=(u,v)=>{
       let q=mix(mix(a,d,u),mix(b0,c,u),v);
       q[0]+=side*(.027*sin(PI*u)+.025*sin(PI*v));
       q[1]+=.032*sin(PI*u)*v;
       return q
    };
    grid(g,15,8,at,0x172339);
    let row=(v)=>Array.from({length:16},(_,j)=>at(j/15,v));
    let col=(u)=>Array.from({length:9},(_,j)=>at(u,j/8));
    for(let v of [0,1]){
       curve(b,row(v),v?.054:.035,carbon,6);
       let cream=row(v).map(([x,y,z])=>[x+side*(v?.046:.032),y+(v?.014:0),z]);
       curve(b,cream,v?.026:.011,v?paint:x?steel:metal,5)
    }
    for(let [u,n] of [[0,.046],[1,gt?.089:x?.084:.066],[gt?.632:s?.588:x?.392:.431,.029]]){
       curve(b,col(u),n,u===0||u===1?paint:ink,8)
    }
    if(x)curve(b,col(.72),.043,ink,8);
    // Extend A and C pillars out to the rising shoulder. Cover the gap between
    // side glass and the belt, including the triangular sail behind the door.
    grid(b,24,3,(u,v)=>{
        let q=at(u,0),outer=coords(side,1,1,q[2]);
        outer[0]*=.943;outer[1]-=.023;
        let pt=mix(q,outer,v);
        pt[1]+=.013*sin(PI*v);return pt
    },paint);
    if(gt||s)grid(b,6,6,(u,v)=>{
       let q=at(1-.216*v,u);
       q[0]+=side*(.029+.049*(1-v));q[1]+=.017*pow(u,4);return q
    },paint);
    let dot=(v,t,h)=>[side*v,t,h];
    const my=belt+.142;
    join(b,at(.084,.149),dot(wide+.086,my,dash+.374),.029,carbon,7,.047);
    const pts=[[dash+.273,.035,.051],[dash+.32,.123,.063],[dash+.402,.132,.067],[dash+.454,.117,.063]];
    grid(b,14,3,(u,v,i,j)=>[side*(wide+.097+pts[j][1]*cos(u*tau)),my+pts[j][2]*sin(u*tau),pts[j][0]],paint);
    for(let h of [0,3]){
       let [z,w,r]=pts[h];grid(b,14,1,(u,v)=>dot(wide+.097+w*cos(u*tau)*v,my+r*sin(u*tau)*v,z),h?steel:paint)
    }
    join(l,dot(wide+.084,my,dash+.27),dot(wide+.208,my,dash+.341),.01,snow,5);
    if(x)join(b,roof(side<0?.081:.919,.03),roof(side<0?.081:.919,.967),.045,slate,7)
 }
 // Hood scoops and engine cover.
 for(let sign of [-1,1]){
    if(gt){
       for(let i=0;i<4;i++){
         let t=front+.525+i*.07;
         grid(b,4,1,(u,v)=>flat(t+.041*v,sign*(.372+.318*u+v*.037),.01),ink)
       }
       if(sign===1)for(let j=0;j<6;j++){
          let t=.184+j*.127;
          let f=side=>mix(frame(side,2),frame(side,3),t);
          curve(b,Array.from({length:9},(_,i)=>{let q=mix(f(-1),f(1),i/8);q[1]+=.072+.027*sin(i*PI/8);return q}),.026,carbon,5)
       }
    }
    if(id!==2){
       curve(b,Array.from({length:9},(_,i)=>flat(lerp(front+.121,dash-.037,i/8),sign*(.763+.134*i/8),.006)),.0057,hem)
    }
 }
 finish(b,g,l,r,paint,hem,id,dims[id]);
 const patrol=id===3?unit02(b,l,flank,flat,roof):null;
 let data={axle,wide,scale,patrol,geo:[b,g,l,r].map(q=>q.mesh().geometry)};
 if(cache.size<20)cache.set(tag,data);return data
}
function finish(b,g,l,r,p,shade,id,[axle,w,scale,belt,nose,tail,top,front,rear,dash,deck,fRoof,rRoof,base]){
 const gt=id===0,s=id===1,x=id===2,lx=id===4;
 const width=(w*.923);
 for(let fg of [-1,1]){
   let fore=fg<0,t=fore?front:rear,h=fore?nose:tail;
   let span=w-(fore?(gt?.181:s?.161:x?.072:.127):x?.084:.152);
   const cap=(u,v)=>[span*(2*u-1),lerp(base,h+.025,v),t];
   grid(b,12,3,(u,v)=>{
      let q=cap(u,v);q[1]-=v*Math.pow(abs(2*u-1),8)*.042;
      q[2]+=fg*(.014+.033*sin(v*PI))*sin(u*PI);return q
   },p);
   b.box(0,base+.04,t-.122*fg,span*2+.147,.101,.314,carbon);
   b.box(0,base+.102,t-.142*fg,span*2+.064,.067,.402,shade);
   if(fore){
      b.box(0,nose-.175,t-.033,2*span-.05,.187,.066,ink);
      b.box(0,nose-.154,t-.063,2*span-.083,.13,.034,carbon);
      let stripY=base+.146;
      const lip=(x,y,z=.085)=>[x,y,t-z];
      b.face(lip(-.596,stripY+.041),lip(-.452,stripY-.067),lip(.452,stripY-.067),lip(.596,stripY+.041),ink);
      for(let n=0;n<4;n++)b.box(0,stripY-.06+n*.027,t-.091,.86+n*.042,.011,.012,metal);
      for(let k=-4;k<=4;k++)b.box(.097*k,nose-.151,t-.081,.019,.105,.014,metal);
      b.box(0,nose-.16,t-.093,.738,.022,.022,steel);
      b.box(0,nose-.16,t-.117,.086,.082,.033,ink);
      for(let z of [-1,1])join(l,lip(0,nose-.173,.146),lip(z*.055,nose-.131,.144),.011,x?amber:ice,5);
      if(x){
         b.box(0,.438,t-.067,1.436,.172,.125,slate);b.box(0,.421,t-.148,1.006,.049,.043,steel);
         for(let i of [-1,1])b.box(.712*i,.412,t-.17,.142,.252,.088,ink)
      }
   }else{
      b.box(0,h-.165,t+.027,2*span-.027,.231,.103,carbon);
      b.box(0,h-.26,t+.082,2*span-.034,.022,.011,steel);
      if(id!==3)for(let i=-1;i<=1;i++)join(b,[i*.063-.03,h-.176,t+.084],[i*.063+.009,h-.13,t+.084],.012,bright,5);
      b.box(0,base+.236,t+.029,1.678,.306,.057,shade);
      b.box(0,base+.212,t+.047,1.524,.271,.06,carbon);
      b.box(0,base+.111,t+.059,1.61,.028,.068,slate);
      for(let q=-2;q<=2;q++)b.box(q*.164,base+.063,t+.061,.027,.142,.133,ink);
      join(r,[-.34,base+.07,t+.13],[.34,base+.07,t+.13],.013,red);
      plate(b,l,t+.093,base+.304)
   }
   for(let z of [-1,1]){
      let pt=(x,y,d=.086)=>[z*x,y,t+d*fg];
      if(fore){
         let y=nose-.141;
         if(s){
            for(let [i,c] of [[.558,ice],[.729,snow]]){
               join(b,pt(i,y,.047),pt(i,y,.095),.088,steel,16);
               join(l,pt(i,y,.095),pt(i,y,.101),.073,c,16);
               join(b,pt(i,y,.103),pt(i,y,.11),.049,slate,16);
               join(l,pt(i,y,.114),pt(i,y,.118),.032,snow,12)
            }
         }else{
            for(let m=0;m<3;m++){
              let x1=.463+m*.115;
              b.box(z*x1,y-.025,t-.085,.105,.086,.051,metal);
              l.box(z*x1,y-.024,t-.112,.084,.044,.013,ice);
              l.box(z*x1,y-.003,t-.114,.081,.019,.021,snow)
            }
            curve(l,[pt(.396,y-.029,.107),pt(.432,y+.039,.112),pt(span-.035,y+.071,.107),pt(span+.027,y+.053,.022)],.017,snow,6)
         }
         join(l,pt(span-.054,y-.079,.108),pt(span-.049,y+.034,.113),.017,amber,5);
         b.box(z*(span-.134),base+.121,t-.074,.192,.067,.039,ink);
         join(l,pt(span-.205,base+.13,.092),pt(span-.046,base+.13,.089),.009,snow);
         curve(b,[pt(.47,base+.122),pt(.635,base+.063),pt(span,base+.072),pt(span+.088,base+.069,-.18)],.024,slate,5)
      }else{
         let y=h-.17;
         if(s){
            for(let [i,c] of [[.474,red],[.707,red]]){
               join(b,pt(i,y,.082),pt(i,y,.096),.105,metal,20);
               join(r,pt(i,y,.096),pt(i,y,.111),.094,c,20);
               join(b,pt(i,y,.112),pt(i,y,.117),.057,ink,16);
               join(l,pt(i,y,.118),pt(i,y,.122),.041,amber,12)
            }
         }else{
            let sign=lx?-1:1;
            for(let j=0;j<4;j++){
              let v=.346+j*.125;
              const lamp=(u,k,d)=>pt(v+.113*u+sign*.045*k,y-.051+.11*k+.017*j,d);
              b.face(lamp(0,0,.086),lamp(1,0,.086),lamp(1,1,.086),lamp(0,1,.086),0x561334);
              for(let k of [0,.37,.74])r.face(lamp(.12,k,.092),lamp(.87,k,.092),lamp(.87,k+.18,.092),lamp(.12,k+.18,.092),j===3&&x?amber:0xff3826)
            }
            curve(r,[pt(.076,y+.052,.093),pt(.416,y+.071,.097),pt(span-.076,y+.092,.093),pt(span+.04,y+.083,.005),pt(span+.086,y+.069,-.079)],.015,0xff5531,7)
         }
         join(l,pt(span-.047,y-.066,.099),pt(span-.038,y+.026,.099),.013,amber);
         // Stainless exhaust tips with recessed baffles.
         let yy=base+.068;
         for(let [k,a,d,c] of [[.091,-.111,.127,steel],[.081,.127,.138,bright],[.067,.139,.14,carbon],[.054,.14,.141,ink]]){
            join(b,pt(.662,yy,a),pt(.662,yy,d),k,c,17)
         }
         // The bright rolled edge and dark tunnel are separate concentric
         // surfaces. Close the cavity so the road cannot show through the pipe.
         const hub=pt(.662,yy,.092);
         const edge=(j,r,d)=>pt(.662+r*cos(tau*j/17),yy+r*sin(tau*j/17),d);
         for(let j=0;j<17;j++){
            for(let [a,u,v,h,k] of [[.081,.138,.066,.139,bright],[.066,.139,.058,.092,carbon]]){
               b.face(edge(j,a,u),edge(j+1,a,u),edge(j+1,v,h),edge(j,v,h),k)
            }
            b.face(edge(j,.058,.092),edge(j+1,.058,.092),hub,null,carbon)
         }
         b.box(.572*z,base+.307,t+.094,.285,.201,.031,ink);
         for(let j=-1;j<=1;j++)join(b,pt(.446,base+.319+j*.039,.117),pt(.697,base+.332+j*.039,.118),.008,metal);
         l.box(.786*z,base+.171,t+.084,.082,.026,.022,0xeb2c34)
      }
   }
 }
 if(gt||s){
    let h=gt?1.189:1.057;
    for(let side of [-1,1]){
       let q=side*.572;
       let pts=[[q,tail-.026,rear-.43],[q,tail-.018,rear-.271],[q,h-.022,rear-.096],[q,h-.031,rear-.198]];
       for(let x of [-1,1])b.face(...pts.map(([u,y,z])=>[u+.027*x,y,z]),carbon);
       for(let i=0;i<4;i++)join(b,pts[i],pts[(i+1)%4],.027,slate,5);
       let x=side*.981,t=rear-.186;
       b.face([x,h-.067,t-.156],[x,h+.063,t-.078],[x,h+.094,t+.171],[x,h-.063,t+.15],p);
       join(b,[x,h+.063,t-.078],[x,h+.094,t+.171],.009,bright);
       l.box(x,h-.012,t+.154,.018,.095,.017,red)
    }
    grid(b,16,8,(u,v)=>{
       let a=(2*u-1);
       return [.987*a,h+.047*a*a+.021*cos(v*PI*1.4),rear-.235+.064*a*a+.266*(v-.5)]
    },gt?p:slate);
    curve(b,Array.from({length:17},(_,j)=>{let a=2*j/16-1;return [.982*a,h+.047*a*a-.021,rear-.11+.064*a*a]}),.019,carbon);
    r.box(0,h-.019,rear-.089,.591,.022,.022,red)
 }else if(x){
   for(let v of [-1,1]){
      b.box(.837*v,top+.036,.556,.038,.081,2.15,ink);
      b.box(0,top+.098,.4+v*.866,1.738,.044,.088,steel);
      b.box(0,base+.117,2.211,1.883,.162,.086,slate)
   }
 }else{
    b.box(0,tail+.013,rear-.04,1.727,.063,.151,p);
    b.box(0,tail-.023,rear+.029,1.787,.024,.036,hemColor(p))
 }
}
function hemColor(col){return col.clone().multiplyScalar(.33)}
function plate(b,l,t,y){
  b.box(0,y,t,.542,.168,.029,slate);
  b.box(0,y,t+.019,.524,.15,.014,0x0f2969);
  const letters=[[9,14,5,12,5,14,10],[6,9,9,15,9,9,9],[0,0,0,0,0,0,0],[15,8,8,8,14,8,8],[17,27,21,21,17,17,17],[6,9,9,9,9,9,6],[15,1,2,2,4,4,4]];
  for(let i=0;i<7;i++)for(let j=0;j<7;j++)for(let k=0;k<5;k++){
     if((letters[i][j]&(16>>k))===0)continue;
     let x=(i*5.3+k-18)*.0124+Math.sign(i-2)*.006;
     l.box(x,y+(3-j)*.015,t+.027,.0127,.0152,.003,snow)
  }
  l.box(-.084,y,t+.027,.017,.019,.004,ice)
}
const wheels=new Map(),light=style(flat.clone(),'carLight');
export function alloy(id=0){
 if(wheels.has(id))return wheels.get(id);
 let b=new Batch(),off=id===2||id===8,gt=!id||id===7||id===9;
 let size=off?.189:gt?.253:.229,met=id===9?0xc4a479:id===8?0xdbb984:id===1?0xe4d5b9:0xb6b8c7;
 const point=(x,r,a)=>[x,r*cos(a),r*sin(a)];
 function ring(x,q,r,d,k,n=32){
   grid(b,n,1,(u,v)=>point(v?q:x,v?d:r,u*tau),k)
 }
 for(let [x,q,r,d,k] of [[-.139,-.139,.001,.322,ink],[-.139,-.107,.322,.345,slate],[-.107,.107,.345,.345,carbon],[.107,.129,.345,.336,ink],[.129,.144,.336,.31,0x252537],
   [.144,.147,.31,.289,ink],[.147,.145,.289,size,carbon],[.145,.157,size,size-.017,met],[.157,.132,size-.017,size-.027,steel],
   [.132,.121,size-.027,size-.031,ink],[.122,.115,size-.031,.013,metal],[.116,.122,.051,size-.045,steel]])ring(x,q,r,d,k);
 for(let r of [.285,.315])ring(.146,.146,r,r-.004,slate);
 for(let i=0;i<34;i++){
    let a=tau*i/34;
    if(off||i%2===0){
       let n=off?.006:.0032;
       join(b,point(.103,.345,a+.061),point(.005,.345,a+.123),n,slate,4);
       join(b,point(-.103,.345,a+.061),point(-.005,.345,a+.123),n,slate,4)
    }
    if(i%3!==0)join(b,point(.122,size*.716,a),point(.123,size*.716,a),.006,ink,5)
 }
 const spokes=id===9?9:off?6:id===4?8:5;
 for(let i=0;i<spokes;i++){
    let a=i*tau/spokes;
    let q=(x,r,v)=>point(x,r,v+a);
    b.face(q(.152,.051,-.4),q(.152,.051,.44),q(.138,size-.018,.29),q(.141,size-.018,-.063),slate);
    for(let k of [-1,1]){
       const d=.15*k;
       b.face(q(.167,.063,d-.14),q(.171,.063,d+.09),q(.157,size-.016,.167+d),q(.158,size-.016,.056+d),k===1?met:gt?steel:met)
    }
    join(b,q(.173,.036,.03),q(.177,.036,.03),.006,bright,5);
    if(i%2===0)join(b,q(.15,.297,-.163),q(.15,.297,.117),.004,threadColor(id),4)
 }
 ring(.16,.163,.064,.052,ink,20);
 ring(.163,.167,.052,.051,met,20);
 ring(.167,.171,.051,0,carbon,20);
 ring(.172,.173,.024,0,off?amber:red,16);
 let geo=b.mesh().geometry;wheels.set(id,geo);return geo
}
const threadColor=id=>[0x585562,0x6d727e,0xc6c3b1,0x635f6c,0xc3c1b6,0x62647a,0x9e6055,0xbb5862,0xe9d499,0x67cbca][id];
const wheelMat=style(new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x303043,shininess:49}),'car');
export function coach(id,color,ground,wrap=0){
   let data=skeleton(id,color),group=new T.Group(),shell=enamel(color,id,wrap),stop=style(flat.clone(),'carLight');
   const {geo,wide,axle,scale}=data;
   for(let [i,m] of [shell,privacy(),light,stop].entries()){
       const part=new T.Mesh(geo[i],m);part.castShadow=i<2;
       if(!cache.has(id+'_'+color))part.userData.privatePanel=true;
       group.add(part)
   }
   const rgb=data.patrol&&beacon02(group,data.patrol);
   group.add(ground(wide-.139,axle,axle,(dims[id][8]-dims[id][7])*.5));
   const wheels=[];
   for(let dir of [-1,1])for(let s of [-1,1]){
      let wheel=new T.Mesh(alloy(id),wheelMat);
      wheel.position.set(s*(wide-.139),.345*scale,dir*axle);
      wheel.scale.set(s,scale,scale);
      wheel.rotation.order='YXZ';wheel.castShadow=true;
      wheels.push(wheel);group.add(wheel)
   }
   let spin=0;
   group.userData.dress=shell.userData.dress;
   group.userData.update=(dist,steer,brake,t)=>{
      spin=(spin-dist/(.345*scale))%tau;
      for(let wheel of wheels){
         wheel.rotation.x=spin;if(wheel.position.z<0)wheel.rotation.y=-steer*.417
      }
      stop.color.setScalar(brake?2.82:.83);
      if(rgb)rgb(t)
   };
   group.userData.update(0,0,false,0);return group
}
