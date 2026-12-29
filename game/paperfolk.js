// Jointed stage puppets made of folded lacquer screens. The articulation
// points stay on the paper rivets; one skinned draw call per actor.
import * as T from 'three';
import {Batch} from './scenery';
import {ellipse,halo,cyl,TAU} from './atelier';
import {companies} from './nightplay';
import {style} from './look';
const {sin,cos,PI,hypot,max,min,abs,sqrt}=Math;
const black=0x151022,ink=0x201a35,navy=0x2f294e,shadow=0x513350,rosewood=0x883545,
 gold=0xffbd4c,shine=0xffe899,bronze=0xb66837,snow=0xfff1cf,bone=0xffd9a3,red=0xec342a,scarlet=0xff6333;
const light=new T.Color(0xfff494).multiplyScalar(2.38),cold=new T.Color(0xb1fdff).multiplyScalar(2.34);
const halves=[-1,1];
const cache={};
export function lacquer(){
 return style(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'theatre')
}
export class Rig extends Batch{
 joints=[];active=0;link=[];names=[];
 at(name,parent,x,y,z){
    let i=this.names.indexOf(parent);
    this.active=this.joints.length;this.joints.push([i,x,y,z]);this.names.push(name);
    return this.active
 }
 next(name){this.active=this.names.indexOf(name)}
 face(a,b,c,d,tone){
    for(let i=0;i<(d?4:3);i++)this.link.push(this.active,0,0,0);
    return super.face(a,b,c,d,tone)
 }
 finish(scale){
    const g=this.mesh(null,false).geometry;
    let weights=new Float32Array(this.link.length);
    for(let j=0;j<weights.length;j+=4)weights[j]=1;
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.link,4));
    g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
    return {g,names:this.names,joints:this.joints,scale}
 }
}
export function castRig(source){
 let {g,names,joints,scale}=source;
 const mesh=new T.SkinnedMesh(g,lacquer()),bones=joints.map(()=>new T.Bone()),keys={};
 joints.forEach(([i,x,y,z],j)=>{
    const n=bones[j];keys[names[j]]=n;
    if(i<0){mesh.add(n);n.position.set(x,y,z)}
    else{
       const [,u,v,w]=joints[i];
       bones[i].add(n);n.position.set(x-u,y-v,z-w)
    }
 });
 mesh.bind(new T.Skeleton(bones));mesh.boundingSphere=g.boundingSphere.clone();
 mesh.boundingSphere.radius*=1.72;
 mesh.castShadow=true;mesh.receiveShadow=true;
 return {mesh,keys,scale}
}
const line=(b,pts,r,c,n=4)=>{
 for(let j=1;j<pts.length;j++)b.rod(...pts[j-1],...pts[j],r,r,c,n)
};
function plate(b,levels,palette,n=12){
 const edge=(k,i)=>{let [y,x,z,d=0,w=0]=levels[k],a=TAU*i/n;return [w+sin(a)*x,y,d-cos(a)*z]};
 for(let k=0;k<levels.length-1;k++){
    let c=palette[k%palette.length];
    for(let i=0;i<n;i++){
       b.face(edge(k,i),edge(k,i+1),edge(k+1,i+1),edge(k+1,i),Array.isArray(c)?c[i%c.length]:c)
    }
 }
}
const pin=(b,x,y,z,r,c=gold)=>{
 ellipse(b,x,y,z,r,r,r,ink,10,5);
 ellipse(b,x,y,z-.26*r,r*.827,r*.827,.82*r,c,9,4);
 ellipse(b,x,y,z-1.06*r,r*.33,r*.33,r*.16,light,7,3)
};
function knot(b,x,y,z,r,c,hang=.155){
 b.rod(x,y,z,x,y-hang,z+.024,r*.1,r*.1,bronze,4);
 b.rod(x,y-hang,z+.024,x,y-hang-.137,z+.058,r*.57,r,c,6);
 b.rod(x,y-hang-.117,z+.052,x,y-hang-.13,z+.058,r*1.03,r*1.06,shine,6);
 pin(b,x,y-hang+.028,z+.024,r*.826,gold)
}
function blade(b,x,y,z,dx,dy,dz,width,c1,c2,gilt=gold){
 const d=hypot(dx,dy)||1;
 const f=(u,v,w=0)=>[x+dx*u-dy/d*width*v,y+dy*u+dx/d*width*v,z+dz*u+w*width];
 for(let s of halves){
    let c=s===1?c1:c2;
    b.face(f(0,0),f(.412,s),f(.79,s*.58),f(.73,0,-.29),c);
    b.face(f(.73,0,-.29),f(.79,s*.58),f(1,0),null,c);
    b.face(f(0,0),f(.412,s*.261,-.181),f(.73,0,-.29),null,c2);
    b.face(f(0,0,-.021),f(.412,s,-.016),f(.412,s*.914,-.04),null,gilt);
    b.face(f(.412,s,-.016),f(.79,s*.58,-.016),f(.79,s*.491,-.056),f(.412,s*.914,-.044),gilt);
    b.face(f(.79,s*.58,-.016),f(1,0,-.016),f(.79,s*.491,-.056),null,gilt)
 }
 b.face(f(.74,0,-.32),f(.53,.18,-.31),f(.278,0,-.172),f(.53,-.18,-.31),gilt)
}
function petal(b,x,y,z,r,c,n=5,roll=0){
 for(let i=0;i<n;i++){
    let t=roll+TAU*i/n;
    let f=(u,v)=>[x+r*(u*cos(t)-v*sin(t)),y+r*(u*sin(t)+v*cos(t)),z-.019*u];
    b.face(f(.08,0),f(.62,.269),f(1,0),f(.62,-.269),c);
    b.face(f(.08,0),f(.62,.269),f(.81,0),null,gold)
 }
 pin(b,x,y,z-.014,.14*r,shine)
}
function head(b,y,z,r,c,ear,shape=0){
 // Facets meet at a central ridge. The print below is projected onto the
 // convex front surface to prevent eye and brow clipping during side views.
 const owl=shape===2,crab=ear==='fork'&&!shape,blue=ear==='fork'&&shape,night=ear==='antenna'&&!owl,monkey=ear==='round',hare=ear==='hare',fox=ear==='fox';
 const pt=(x,u,d)=>[x*r,y+u*r,z+d*r];
 const mask=(x,u,k=0)=>pt(x,u,-.826+.343*abs(x)+.216*abs(u)-k);
 let rim=[[0,-.79],[.5,-.55],[.85,-.22],[.984,.34],[.536,.796],[0,.891],[-.536,.796],[-.984,.34],[-.85,-.22],[-.5,-.55]];
 for(let i=0;i<rim.length;i++){
    let [x,u]=rim[i],[a,v]=rim[(i+1)%rim.length];
    let A=mask(x,u),B=mask(a,v),C=pt(a*.83,v*.87,.343),D=pt(x*.83,u*.87,.343);
    b.face(A,B,C,D,[bone,snow,shadow,ink,navy,navy,ink,shadow,snow,bone][i]);
    b.face(C,D,pt(0,0,.846),null,i%2?ink:navy);
    b.face(A,B,mask(0,0),null,night?i===4||i===5?shadow:ink:crab?i===0||i===9?ink:red:blue?navy:monkey?i===0||i===9?bone:rosewood:owl?ink:i===0||i===9?bone:snow);
    line(b,[A,B],.022*r,gold)
 }
 for(let s of halves){
    let m=(x,h,d=.08)=>mask(s*x,h,d);
    let cut=(color,pts,l=.08)=>b.face(...pts.map(([x,u])=>m(x,u,l)),...pts.length===3?[null,color]:[color]);
    if(ear==='cat'||ear==='fox'){
       const fox=ear==='fox';
       let a=pt(.238*s,.641,-.357),t=pt(s*(fox?1.36:1.004),fox?1.823:1.258,.233),f=pt(.953*s,.296,-.217),v=pt(.644*s,.679,.245);
       b.face(a,t,f,null,c);b.face(v,t,f,null,shadow);b.face(a,t,v,null,ink);
       let r1=pt(.418*s,.631,-.426),r2=pt(s*(fox?1.2:.922),fox?1.53:1.076,.062),r3=pt(.856*s,.452,-.304);
       b.face(r1,r2,r3,null,ink);
       b.face(r1,r2,pt(.725*s,.63,-.307),null,red);
       line(b,[a,t,f],.031*r,gold);
       if(fox)knot(b,...pt(s*1.086,1.274,.019),.069*r,red,.28*r)
    }else if(ear==='hare'){
       blade(b,...pt(.451*s,.57,.03),s*.46*r,1.96*r,.34*r,.34*r,snow,c);
       blade(b,...pt(.451*s,.66,-.075),s*.401*r,1.61*r,.185*r,.186*r,0xff897f,rosewood,ink)
    }else if(ear==='round'){
       ellipse(b,...pt(1.016*s,.107,-.083),r*.361,r*.415,r*.174,gold);
       ellipse(b,...pt(1.037*s,.107,-.16),r*.29,r*.31,r*.14,red)
    }else{
       blade(b,...pt(.653*s,.55,.22),s*.79*r,.91*r,.48*r,.226*r,c,shadow)
    }
    // Painted arched eyes, gilded liner and cheeks.
    if(hare||night||monkey){
       let d=monkey?.37:.435;
       if(monkey){
         cut(red,[[.04,.09],[.25,.61],[.767,.32],[.71,-.174]],.082);
         cut(snow,[[.006,-.41],[.425,-.283],[.527,-.451],[.15,-.637]],.083)
       }
       const rim=night?0xab51b3:monkey?gold:ink;
       cut(rim,[[.018,.063],[d,.345],[.802,.107],[d,-.262]],.11);
       cut(night?snow:ink,[[.143,.075],[d,.269],[.69,.087],[d,-.202]],.133);
       cut(night?c:monkey?light:cold,[[d-.11,.076],[d,.239],[d+.12,.068],[d,-.154]],.158);
       if(hare||monkey)cut(ink,[[d-.04,.085],[d,.199],[d+.04,.087],[d,-.076]],.169);
       cut(hare?0xf89586:night?0x5cddef:gold,[[.395,-.291],[.781,-.09],[.682,-.252]],.106);
       cut(c,[[.054,.581],[.332,.423],[.496,.591],[.251,.744]],.14);
       if(night){
          cut(gold,[[.561,.386],[.86,.299],[.711,.164]],.12);
          cut(snow,[[.089,-.319],[.252,-.476],[.015,-.583]],.166)
       }
    }else if(crab||blue||owl){
       let dark=crab?ink:navy;
       cut(crab?ink:c,[[.01,-.19],[.164,.295],[.923,.213],[.481,-.25]],.116);
       cut(dark,[[.01,.012],[.847,.162],[.571,-.213],[.182,-.193]],.129);
       cut(crab?light:cold,[[.074,-.04],[.713,.078],[.599,-.041],[.111,-.118]],.151);
       cut(gold,[[.003,.373],[.319,.313],[.971,.536],[.315,.591]],.174);
       cut(gold,[[.333,.369],[.713,.604],[1.13,.611]],.171);
       cut(crab?bone:gold,[[.336,-.223],[.709,-.241],[.448,-.506]],.15);
       if(crab){
          cut(snow,[[.291,-.271],[.505,-.354],[.412,-.72]],.16);
          line(b,[m(.204,-.335,.164),m(.836,-.435,.172),m(1.281,-.174,.167)],r*.062,ink)
       }
       if(owl){
          cut(snow,[[.361,-.233],[.91,-.163],[1.095,.034],[.647,-.34]],.137);
          cut(red,[[.211,-.294],[.634,-.381],[1.116,-.281]],.155)
       }
    }else{
    cut(c,[[.061,.027],[.647,.297],[.966,.326],[.42,-.331]],.071);
    cut(black,[[.051,-.021],[.81,.218],[.611,-.14],[.266,-.214]],.127);
    cut(shape?cold:light,[[.134,-.069],[.63,.068],[.495,-.103],[.307,-.128]],.153);
    cut(ink,[[.354,-.002],[.403,-.115],[.451,.03]],.161);
    cut(red,[[.253,-.346],[.81,-.151],[.586,-.342]],.135);
    cut(gold,[[.024,.274],[.777,.481],[.275,.43]],.123);
    cut(ink,[[.008,.378],[.63,.672],[.29,.408]],.111);
    cut(c,[[.008,.612],[.259,.626],[.035,.84]],.1);
    line(b,[m(.461,-.362,.161),m(.878,-.355,.162),m(1.143,-.226,.164)],r*.021,c);
    if(fox){
       cut(red,[[.033,-.569],[.216,-.503],[.041,-.638]],.132);
       cut(c,[[.224,.296],[.623,.367],[.628,.409],[.486,.502]],.136)
    }
    }
    if(ear==='cat'||ear==='fox'){
       line(b,[m(.431,-.412,.152),m(.966,-.52,.163)],r*.017,ink)
    }
 }
 if(!crab&&!night&&!blue&&!owl)b.face(mask(-.13,-.345,.111),mask(.13,-.345,.111),mask(0,-.458,.123),null,hare?red:ink);
 if(shape===2){
    b.face(mask(-.309,-.231,.146),mask(0,-.133,.172),pt(0,-.736,-1.651),null,gold);
    b.face(mask(.309,-.231,.146),mask(0,-.133,.172),pt(0,-.736,-1.651),null,bronze)
 }
 petal(b,...mask(0,.57,.169),r*.238,c,4,.78);
 pin(b,...mask(0,.57,.182),r*.074,red)
}
function ruff(b,c,tone=snow){
 for(let i=0;i<12;i++){
    let t=i*TAU/12,k=(i+1)*TAU/12,m=(t+k)*.5;
    let f=(a,u,v)=>[sin(a)*u,v,-cos(a)*u];
    b.face(f(t,.24,1.1),f(k,.24,1.1),f(m,.481,.726),null,i%2?tone:c);
    b.face(f(t,.24,1.1),f(m,.313,.917),f(m,.481,.726),null,gold)
 }
}
function gown(b,c,big,shell=false){
 plate(b,[[.234,0,0],[.277,.343,.281],[.424,.391,.326],[.656,.235,.226],[.855,.341,.283],[1.101,.236,.193],[1.14,0,0]],
     [navy,shadow,[ink,navy],c,[c,rosewood],ink],12);
 for(let i=0;i<10;i++){
    let a=i*TAU/10,v=(i+1)*TAU/10;
    const f=(k,w,y)=>[sin(k)*w,y,-cos(k)*w*.903];
    let knee=i===0||i===9?.305:big?.039:.171;
    let A=f(a,.259,.65),B=f(v,.259,.65),C=f(v,.508,knee+.1),D=f(a,.508,knee+.1),E=f((a+v)*.5,.53,knee);
    b.face(A,B,C,D,i%2?navy:c);
    b.face(C,D,E,null,bronze);
    line(b,[A,D,E,C],.0087,gold);
    b.face(A,f(a+.11,.492,knee+.136),f(a+.31,.514,knee+.16),null,i%2?c:ink)
 }
 cyl(b,0,.566,0,.087,.321,ink,16,.302);
 cyl(b,0,.585,0,.042,.33,gold,16,.323);
 if(!shell)ruff(b,c);
 petal(b,0,.638,-.392,.163,c,6);
 knot(b,0,.59,-.41,.054,c,.14)
}
function arm(b,c,s,id,big,flap=false){
 b.at('arm'+id,'body',s*.294,.929,0);
 pin(b,s*.319,.939,.014,.15,c);
 b.rod(s*.327,.935,0,s*.556,.683,-.055,.108,.192,[ink,c,c,navy],8);
 b.rod(s*.52,.736,-.047,s*.556,.683,-.055,.192,.204,gold,8);
 b.at('wrist'+id,'arm'+id,s*.55,.68,-.055);
 b.rod(s*.556,.69,-.051,s*.629,.451,-.24,.174,.118,[c,snow,c,shadow],8);
 pin(b,s*.629,.451,-.24,.112,ink);
 if(flap){
    // Long folded water sleeves.
    for(let i=0;i<4;i++){
       let x=.41+i*.126;
       const f=(p,h,z)=>[s*p,h,z];
       let v=i%2?.161:.082;
       b.face(f(x,.656,-.111),f(x+.122,.66,-.121),f(x+.24,v+.065,.073),f(x+.102,v,.104),i%2?snow:c);
       line(b,[f(x,.656,-.124),f(x+.102,v,.107),f(x+.244,v+.063,.073)],.009,gold)
    }
 }
 if(!big){
    for(let j=0;j<3;j++)blade(b,s*(.569+.059*j),.453,-.273,s*.047,-.083,-.19,.041,bone,bronze)
 }
}
function legs(b,c,s,id,x=.199,z=.04){
 b.at('leg'+id,'body',s*x,.43,z);
 b.rod(s*x,.44,z,s*(x+.061),.233,z+.011,.118,.109,shadow,7);
 pin(b,s*(x+.061),.229,z,.109,c);
 b.at('knee'+id,'leg'+id,s*(x+.061),.234,z);
 b.rod(s*(x+.061),.234,z,s*x,.097,z-.064,.099,.123,ink,6);
 ellipse(b,s*x,.089,z-.119,.143,.094,.212,c,9,4);
 b.box(s*x,.039,z-.154,.25,.048,.32,ink);
 b.box(s*x,.068,z-.154,.257,.021,.337,shine)
}
function tail(b,name,c,x,y,z,wide=1){
 b.at(name,'body',x,y,z);
 const w=wide;
 plate(b,[[y,.045*w,.053*w,z,x],[y+.24,.112*w,.151*w,z+.32,x],
    [y+.482,.169*w,.18*w,z+.517,x],[y+.674,.159*w,.18*w,z+.59,x],
    [y+.761,.151*w,.16*w,z+.601,x],[y+.885,.198*w,.171*w,z+.624,x],
    [y+1.089,.141*w,.149*w,z+.657,x],[y+1.328,0,0,z+.58,x]],
   [ink,c,shadow,gold,c,snow,snow],8);
 petal(b,x,y+.943,z+.441,.111*w,c,4)
}
function operaFan(b,x,y,z,a,span,r,c,pleats=18,shell=ink){
 let f=(i,l,t=0)=>{
    let k=a+span*(i/pleats-.5);
    return [x+r*l*sin(k),y+r*l*cos(k),z+r*(l*(i%2?.034:-.032)+t)]
 };
 for(let i=0;i<pleats;i++){
   let s=i+1;
   b.rod(...f(i,-.065),...f(i,1),.011,.0068,i%2?bronze:shine,5);
   b.face(f(i,.37),f(s,.37),f(s,.958),f(i,.958),i%2?c:shell);
   b.face(f(i,.62,-.01),f(s,.69,-.01),f(i,.84,-.01),null,i%2?shadow:gold);
   b.face(f(i,.953),f(s,.953),f(s,1),f(i,1),gold);
   b.face(f(i,.906,-.008),f(s,.906,-.008),f(s,.939,-.008),f(i,.939,-.008),snow)
 }
 b.rod(...f(pleats,0),...f(pleats,1.031),.021,.012,bronze,5);
 pin(b,x,y,z,.059*r)
}
function quadruped(b,k,c){
 let fox=k==='queen',cat=k==='cat';
 gown(b,c,fox);
 for(let i=0;i<2;i++){
    let s=halves[i];legs(b,c,s,i);arm(b,c,s,i,fox,fox);
    if(fox&&i===1)operaFan(b,.629,.466,-.324,.71,2.39,.88,c);
    if(k==='jak'&&i===1){
       let h=.058;
       b.rod(.709,-.19,-.274,.709,1.49,-.274,h,h,red,9);
       for(let y of [-.27,-.106,1.196,1.4])cyl(b,.709,y,-.274,.121,.083,gold,10);
       ellipse(b,.709,1.599,-.274,.107,.148,.106,red)
    }
 }
 b.at('head','body',0,1.111,-.056);
 head(b,1.317,-.144,fox?.452:cat?.474:.426,c,cat?'cat':fox?'fox':k==='hare'?'hare':'round',k==='hare'?1:0);
 if(k==='jak'){
    cyl(b,0,1.579,-.138,.061,.388,gold,20,.351);
    pin(b,0,1.619,-.517,.09,red);
    for(let s of halves)blade(b,.21*s,1.61,-.092,.57*s,.74,.829,.133,red,rosewood)
 }
 if(k==='hare'){
    b.at('bundle','body',0,.853,.234);
    ellipse(b,0,.761,.354,.376,.406,.302,ink,9,5);
    cyl(b,0,.62,.35,.111,.393,c,12);
    for(let i=-2;i<=2;i++)blade(b,i*.056,1.071,.489,i*.213,.45+cos(i)*.157,.213,.112,0x00ab92,c)
 }
 if(fox){
   b.at('tiara','head',0,1.526,-.286);
   for(let j=-2;j<=2;j++)blade(b,j*.047,1.605,-.263,j*.179,.697-.11*abs(j),.29,.113,navy,red);
   petal(b,0,1.77,-.287,.179,c,6);
   for(let s of halves){
      petal(b,s*.206,1.697,-.31,.10,c,5);
      knot(b,s*.435,1.621,-.217,.047,red,.259)
   }
 }
 if(k!=='hare')for(let i=0;i<(fox?9:1);i++){
    let a=fox?(i-4)*.243:0;
    tail(b,'tail'+i,c,a*.137,.456,.273+.18*cos(a),fox?1.38:1)
 }
}
function winged(b,k,c){
 let bird=k==='crow';
 gown(b,c,bird);
 for(let i=0;i<2;i++){
    let s=halves[i];
    legs(b,c,s,i,.127);
    b.at('wing'+i,'body',s*.215,1.017,.061);
    if(bird){
       b.rod(.18*s,1.04,.15,.94*s,1.274,.321,.188,.112,[ink,navy],8);
       b.rod(.94*s,1.274,.321,1.36*s,1.32,.415,.136,.048,gold,7);
       for(let j=0;j<10;j++){
          let t=j/9;
          let x=s*(.296+t*.91),y=1.052+t*.23,z=.181+t*.161;
          let u=1.808*t-1.156;
          blade(b,x,y,z,s*1.08*cos(u),.98*sin(u),.314-.16*t,.146,
             j%2?0xf7f0d9:c,j%2?0x4b6db2:navy,j%2?gold:bone);
          blade(b,x*.924,y+.036,z-.081,s*.61*cos(u+.271),.544*sin(u+.271),.14,.095,ink,navy);
       }
       petal(b,.78*s,1.224,.011,.222,c,5);
       knot(b,1.266*s,1.299,.213,.05,red,.53)
    }else{
       for(let v of [1,-1]){
          let x=.14*s,y=.935,z=.215;
          let f=(u,t,w=0)=>[x+s*(u+.106*t),y+t*v,z+.11*u+.039*t+w];
          let pts=[[0,0],[.31,.482],[.83,.81],[1.22,.801],[1.04,.497],[.909,.132],[.677,-.05]];
          for(let i=1;i<pts.length-1;i++){
             let here=f(...pts[i]),next=f(...pts[i+1]);
             b.face(f(0,0),here,next,null,i%2?0x793795:ink);
             line(b,[here,next],.027,gold);
             let [x1,y1]=pts[i],[x2,y2]=pts[i+1];
             b.face(f(.186,.112,-.016),f(.88*x1,.88*y1,-.016),f(.89*x2,.89*y2,-.016),null,i%2?0x994182:c)
          }
          let at=f(.731,.391,-.045);
          ellipse(b,...at,.179,.228,.038,ink,12,4);
          petal(b,at[0],at[1],at[2]-.042,.151,0x92edfe,4,.09)
       }
       knot(b,s*.903,.462,.304,.047,c,.269)
    }
 }
 b.at('head','body',0,1.093,-.069);
 head(b,1.323,-.19,.408,c,'antenna',bird?2:1);
 for(let s of halves){
    if(bird){
       blade(b,s*.161,1.5,-.053,.32*s,.713,.457,.163,c,navy);
       blade(b,s*.094,1.57,-.033,.04*s,.727,.33,.083,red,rosewood);
       knot(b,s*.376,1.348,-.226,.043,c,.245)
    }else{
       let pts=[[s*.136,1.574,-.226],[s*.211,1.856,-.156],[s*.466,2.01,-.141]];
       line(b,pts,.022,ink);pin(b,...pts[2],.085,c)
    }
 }
 if(bird){
    // Tail screen with individual enamel peacock eyes.
    for(let j=-5;j<=5;j++){
       b.at('plume'+(j+5),'body',0,.586,.363);
       let y=1.556-.089*abs(j),x=.022*j;
       blade(b,x,.61,.441,.11*x,y,.611,.172,0x3e5295,ink);
       let top=.61+y;
       ellipse(b,x,top-.22,.761,.116,.19,.044,c,8,5);
       ellipse(b,x,top-.22,.716,.094,.15,.032,navy,8,5);
       petal(b,x,top-.22,.662,.081,red,5)
    }
 }
}
function shell(b,k,c){
 let crab=k==='crab';
 plate(b,[[.187,.02,.019],[.248,.626,.564],[.431,.727,.594],[.657,.663,.607],[.76,.48,.431],[.938,0,0]],[shadow,ink,[navy,rosewood],gold,c],16);
 for(let j=0;j<12;j++){
    let t=j*TAU/12,x=sin(t),z=cos(t);
    let f=(d,h,o)=>[d*x+z*o,h,-d*z+x*o];
    b.face(f(.426,.84,0),f(.725,.522,.185),f(.756,.431,0),f(.725,.522,-.185),j%2?c:navy);
    line(b,[f(.318,.829,0),f(.721,.541,.194),f(.772,.421,0),f(.721,.541,-.194),f(.318,.829,0)],.013,gold);
    pin(b,...f(.707,.649,0),.05)
 }
 cyl(b,0,.838,0,crab?.262:.041,.417,crab?red:navy,18,.397);
 cyl(b,0,crab?1.1:.879,0,.036,.41,gold,18);
 if(crab){
    cyl(b,0,1.136,0,.032,.354,snow,18);
    halo(b,0,1.175,0,.24,.026,red,18);
    for(let i=0;i<8;i++)pin(b,.429*cos(i*PI/4),1.043,.429*sin(i*PI/4),.039)
 }
 b.at('head','body',0,.575,-.473);
 head(b,.644,-.496,.345,c,'fork',crab?0:1);
 for(let i=0;i<2;i++){
    let s=halves[i];
    for(let j=0;j<(crab?4:2);j++){
       let x=s*(crab?.56:.39),z=(crab?j/3-.5:j-.5)*.735,dx=x*(crab?2.13:1.89)*(1-.21*abs(z)),dz=z*1.81;
       b.at('claw'+(i*4+j),'body',x,.482,z);
       b.rod(x,.482,z,dx,.623,dz,.137,.091,[ink,c],7);
       pin(b,dx,.606,dz,.098,c);
       b.rod(dx,.61,dz,dx+s*.08,.163,dz,.091,.064,[c,rosewood,ink],7);
       b.rod(dx+s*.08,.163,dz,dx+s*.051,.023,dz-.084,.081,.013,gold,6)
    }
    if(crab){
       b.at('arm'+i,'body',.428*s,.583,-.32);
       b.rod(.428*s,.583,-.32,.787*s,.767,-.769,.137,.166,ink,7);
       b.rod(.751*s,.737,-.721,.817*s,.787,-.82,.181,.183,gold,7);
       b.at('wrist'+i,'arm'+i,.817*s,.787,-.82);
       let p=[.813*s,.872,-.952];
       ellipse(b,...p,.361,.276,.253,c,12,5);
       blade(b,...p,.305*s,.697,-.312,.233,red,rosewood);
       blade(b,...p,-.282*s,.551,-.293,.161,red,shadow);
       petal(b,.813*s,.894,-1.194,.212,red,6);
       knot(b,.896*s,.702,-1.096,.052,red,.204)
    }
 }
}
const scaleTable={cat:.92,hare:.886,jak:1.13,shell:1.175,queen:1.754,moth:.737,crow:1.981,crab:1.981};
export function puppet(k){
 if(!cache[k]){
    const b=new Rig(),def=companies[k],crust=k==='shell'||k==='crab';
    b.at('body',null,0,crust?.392:.674,0);
    if(k==='moth'||k==='crow')winged(b,k,def.tone);
    else if(crust)shell(b,k,def.tone);
    else quadruped(b,k,def.tone);
    cache[k]=b.finish(scaleTable[k])
 }
 const {mesh,keys:b,scale}=castRig(cache[k]);
 const hip=b.body.position.y,glow=new T.Color(0xff9546);
 const move=(o,t,floor,calm=false)=>{
    let c=o.cue,u=c?c.u:0,attack=c?.live?1-min(1,(c.t-c.dur)*3.05):0,
        ready=c?sin(min(1,u)*1.62)*(1-attack):0,fire=max(0,o.glow-.029)*6.52,dead=o.hp<1,
        f=dead?max(0,min(1,o.dead*2.53)):1,walk=o.walk*4.013+o.id*1.34,
        air=o.kind==='crow'||o.kind==='moth',fall=dead?1-o.dead/.651:0,
        pace=sin(t*3.21+o.id*.97),beat=sin(t*6.87+o.id),tailbeat=sin(t*4.4);
    mesh.visible=f>.003;
    if(!mesh.visible)return;
    mesh.position.set(o.x,floor+o.h+(air?.05*beat:0)+sin(fall*PI)*.51,o.z);
    mesh.rotation.set(-fall*.611+o.jolt*.64,-o.a+3.72*fall,fall*.72,'YXZ');
    mesh.scale.setScalar(scale*f);
    mesh.material.emissive.copy(o.fury?glow.setHex(0xff240a):glow.setHex(o.def.tone)).multiplyScalar((o.fury?.116:0)+ready*.186);
    mesh.material.emissive.addScalar(fire*(calm?.051:.214));
    b.body.position.y=hip+.024*pace-.109*ready+.053*attack;
    b.body.rotation.set(.012-.082*attack+.062*ready,.04*beat,.028*pace+o.jolt*1.18);
    b.head.rotation.set(.053*beat-.08*attack+.13*ready,-.073*pace,.145*pace-.197*attack);
    for(let i=0;i<2;i++){
       let s=halves[i],kick=sin(walk)*s;
       b['leg'+i]?.rotation.set(kick*.479+.43*ready+(i?1:-1)*attack*.656,0,s*.137);
       b['knee'+i]?.rotation.set(-.283-.17*kick-.81*ready,0,0);
       b['arm'+i]?.rotation.set(.31-.31*kick+1.121*attack+1.21*ready,.33*s*attack,s*(.25+.182*beat+.592*ready));
       b['wrist'+i]?.rotation.set(.223+.246*pace+ready*.9,-s*.173,-s*.234*attack);
       b['wing'+i]?.rotation.set(.132*pace,s*(sin(t*(k==='moth'?10.45:4.79))*.79+ready*.411),s*(.277+.231*beat+ready*.37-.667*attack));
       for(let j=0;j<4;j++){
          b['claw'+(i*4+j)]?.rotation.set(.244*cos(walk+j*1.83),.161*s*sin(walk+j*2.43),s*(.06+.168*sin(walk*1.5+j*2.12)+.276*ready))
       }
    }
    if(k==='queen'){
       for(let i=0;i<9;i++){
          let v=(i-4);
          b['tail'+i].rotation.set(.115*beat-.472-.131*cos(i*1.62+t)-.241*ready,.108*v,.418*v+.051*sin(i*1.53+t*2.91),'YXZ');
          b['tail'+i].scale.setScalar(1.353+.14*sin(i*1.51+t*2.12)+.143*ready)
       }
    }else if(b.tail0)b.tail0.rotation.set(.215*tailbeat,.291*tailbeat,.73+.332*pace);
    if(k==='crow')for(let j=0;j<11;j++){
       let n=b['plume'+j];
       n.rotation.set(-.08-.344*ready+.061*sin(t*4+j*.58),0,(j-5)*(.251+.049*pace+.062*ready));
       n.scale.y=1.243+.132*cos(t*3+j*.89)
    }
 };
 return {mesh,move}
}
