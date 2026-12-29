import * as T from 'three';
import {Batch,lit} from './scenery';
import {style} from './look';
import {riverLights,lanternPath} from './dragonpond';
const {sin,cos,PI,abs,min,max,sqrt,hypot,floor}=Math,tau=2*PI;
const red=0xff5346,ink=0x24182b,foam=0xfffae5,porcelain=0xffdba5;
const mid=(u,v,s)=>u+(v-u)*s;
const mix=(a,b,s)=>a.map((n,j)=>mid(n,b[j],s));
const chain=(k,a,b,width,c,n=6)=>k.rod(...a,...b,width,width,c,n);
function mote(k,x,y,z,rx,ry,rz,c,n=8){
    const p=(i,j)=>[x+rx*cos(i*tau/n)*sin(j*PI/5),y+ry*cos(j*PI/5),z+rz*sin(i*tau/n)*sin(j*PI/5)];
    for(let i=0;i<n;i++)for(let j=0;j<5;j++)k.face(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),c)
}
// A hollow lantern. The scales follow the axial coordinates of the shell,
// with three types of ribbing and a second translucent colour on the crest.
function body(r){
  const k=new Batch(),{main,gold,shade}=r;
  const profile=[
    [-4.74,-.24,.19,.158],[-4.438,-.176,.715,.548],[-3.87,-.071,1.14,1.057],
    [-3.003,.016,1.53,1.41],[-2.132,.042,1.79,1.613],[-1.04,.027,1.811,1.638],
    [.271,0,1.739,1.622],[1.428,-.008,1.477,1.461],[2.425,0,1.159,1.178],
    [3.423,.083,.737,.892],[4.163,.157,.471,.533],[4.71,.141,.307,.398],[5.04,.183,.186,.23]
  ];
  const n=24;
  const at=(j,i,v=0)=>{
     let [z,off,w,h]=profile[j],a=tau*i/n;
     return [sin(a)*(w+v),off+cos(a)*(h+v),z]
  };
  for(let j=1;j<profile.length;j++)for(let i=0;i<n;i++){
     let s=cos((i+.5)*tau/n),c=main;
     if(s<-.57)c=s<-.761?foam:gold;
     if(j===1)c=gold;
     else if(j<=3)c=s>-.57?main:porcelain;
     else if(j===4||j===10)c=s>-.817?shade:gold;
     else if(s>.85)c=shade;
     k.face(at(j-1,i),at(j-1,i+1),at(j,i+1),at(j,i),c)
  }
  const size=k.p.length/3;
  const stripe=(j,col,width)=>{
    for(let i=0;i<n;i++)chain(k,at(j,i,.024),at(j,i+1,.024),width,col,5)
  };
  stripe(1,porcelain,.041);stripe(3,gold,.067);stripe(4,gold,.044);stripe(9,porcelain,.041);stripe(10,gold,.059);
  for(let i of [0,4,8,16,20])for(let j=2;j<profile.length;j++){
     chain(k,at(j-1,i,.023),at(j,i,.023),.032,i===0?gold:porcelain,4)
  }
  for(let s of [-1,1]){
     let p=(u,v,w)=>[u*s,v,w];
     mote(k,...p(1.256,.196,-3.591),.166,.571,.531,gold,12);
     mote(k,...p(1.37,.214,-3.592),.138,.474,.456,foam,12);
     mote(k,...p(1.468,.178,-3.666),.116,.358,.357,ink,12);
     mote(k,...p(1.572,.333,-3.729),.067,.122,.123,foam,9);
     mote(k,...p(1.563,.043,-3.629),.049,.062,.081,gold);
     for(let j=0;j<3;j++)mote(k,...p(1.6+j*.055,-.057,-2.804+j*.217),.109,.168,.087,foam,7);
     let a=p(.286,-.344,-4.674);
     for(let j=1;j<=16;j++){
         let t=j/16,q=p(.286+2.205*t+.343*sin(t*tau),-.344-.936*sin(PI*t)-.214*t,-4.674-.548*sin(PI*2*t)+t*2.8);
         chain(k,a,q,.069-.047*t,gold,5);a=q
     }
     mote(k,...a,.161,.169,.13,porcelain,6);
     // Paired swept pectoral and pelvic fins, with shell, bone and edge.
     for(let z of [-1.86,1.209]){
        let fore=z<0,span=fore?2.187:1.142;
        let start=p(fore?1.538:1.29,-.48,z);
        const edge=t=>p((fore?1.57:1.164)+span*(.26+.763*sin(PI*(t+.11)*.873)),.036-.755*sin(PI*t)-.636*t,z+span*(.55+1.274*t));
        for(let j=0;j<8;j++){
           let u=edge(j/8),v=edge((j+1)/8);
           k.face(start,u,v,null,j<2?gold:j%2?main:shade);
           chain(k,start,u,.032,gold,4);chain(k,u,v,.054,porcelain,4)
        }
     }
  }
  for(let s of [-1,1]){
      let foot=[0,.161,4.23];
      let pt=t=>[.083*sin(t*PI),.149+s*(.25+1.511*sin(PI*(t+.106)*.907)+.411*sin(t*PI*2)),4.54+2.41*t+.741*sin(2.141*t)];
      for(let j=0;j<10;j++){
         let p=pt(j/10),q=pt((j+1)/10),a=mix(foot,p,.665),b=mix(foot,q,.665);
         k.face(foot,a,b,null,j%2?main:gold);k.face(a,p,q,b,j%2?shade:main);
         chain(k,foot,p,.033,porcelain,5);chain(k,p,q,.073,gold,5)
      }
  }
  // A lacquered saddle, at local y = 1.778, stays fixed as the caudal fin sways.
  k.box(0,1.498,0,2.56,.261,3.502,shade);
  k.box(0,1.655,0,2.654,.09,3.598,gold);
  k.box(0,1.721,0,2.55,.112,3.479,main);
  for(let i of [-1,1]){
     k.box(i*1.183,1.819,0,.11,.116,3.456,gold);
     k.box(0,1.825,1.619*i,2.192,.093,.107,gold)
  }
  for(let i=0;i<24;i++){
     let dot=j=>[.696*cos(j*tau/24),1.785,.697*sin(j*tau/24)];
     chain(k,dot(i),dot(i+1),.031,porcelain,4)
  }
  for(let i of [-1,1])k.face([0,1.797,.933],[.39*i,1.797,.134],[.21*i,1.797,-.212],[0,1.797,-.784],gold);
  for(let i=0;i<5;i++){
     let x=1.699+i*.472,h=1.456-i*.252;
     const p=[0,h-.165,x],q=[0,h+.056,x+.53],t=[0,h+.763,x+.683];
     k.face(p,q,t,null,i%2?gold:main);
     chain(k,p,t,.047,gold,5)
  }
  for(let s of [-1,1]){
     let a=[s*.713,-1.244,2.151],b=[s*.896,-1.143,2.319];
     for(let i=1;i<=24;i++){
        let t=i/24;
        let c=[s*(.821+1.279*t+.635*sin(t*tau)),-1.237-t*1.227+.525*sin(t*7),2.279+t*6.389];
        let d=[c[0]+s*(.39-.216*t),c[1]+.099*sin(8*t),c[2]];
        k.face(a,b,d,c,i%6===0?gold:main);
        chain(k,b,d,.027,gold,4);a=c;b=d
     }
  }
  const g=k.mesh(lit,false).geometry;
  let mask=new Float32Array(k.p.length/3);
  mask.fill(1,0,size);g.setAttribute('shell',new T.BufferAttribute(mask,1));
  g.boundingSphere.radius+=3.15;
  return g
}
function lanternDye(){
   let m=style(lit.clone(),'carp'),fn=m.onBeforeCompile;
   m.onBeforeCompile=shader=>{
      fn(shader);
      const vs='varying vec4 fish;\n';
      shader.vertexShader=vs+'attribute float shell;\nuniform float fTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        fish=vec4(position,shell);
        float tail=smoothstep(1.91,7.41,position.z);
        float fin=smoothstep(1.92,4.31,abs(position.x));
        float prop=fTime*2.71;
        transformed.x+=tail*(1.58*sin(prop-position.z*.53)+.311*sin(prop*1.52));
        transformed.y+=tail*.173*sin(prop*1.651-position.z*.341)+fin*.69*sin(prop-position.z*.432);
        transformed.z-=tail*abs(transformed.x-position.x)*.197;
      `);
      shader.fragmentShader=vs+shader.fragmentShader
   };
   return m
}
// Larger sky craft use the parade's flexible lacquer shell and carry
// a separate pair of geared propellers and illuminated fins.
export {body as carpHull,lanternDye as carpFinish};
export function paradeFish(art){
  const lit=lanternDye(),root=new T.Group();
  art.install(root,264,-858,817);
  for(let r of riverLights){
    let geo=body(r),bodyMesh=new T.Mesh(geo,lit);
    root.add(bodyMesh);
    const o=lanternPath(r,0,{kind:'koi',id:'fish'+r.index,index:r.index,name:r.name,w:2.651,d:3.561,glideHook:true,ride:true});
    art.movers.push(o);
    const shift=t=>{
       lanternPath(r,t,o);
       bodyMesh.position.set(o.x,o.y-1.777,o.z);
       bodyMesh.rotation.set(0,-o.a,0);
    };
    shift(0);
    art.runtime.push({x:r.x,z:r.z,fn:shift})
  }
}
