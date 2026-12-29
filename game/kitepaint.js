// Four articulated festival kites. Every shell, silk panel, printed border
// and gilt thread is built in deck coordinates. Local -Z points into wind.
import * as T from 'three';
import {Batch} from './scenery';
import {mat,ellipse,halo,cyl,TAU} from './atelier';
const {cos,sin,PI,max,min,abs}=Math;
const sumi=0x211e3c,gold=0xffba43,light=0xffe290,paper=0xfff1ce,black=0x13152c;
const colors=[
  [0xb8233d,0xf83c45,0xff9c58,0x1b2347,0x26417a,0x4fdbdd],
  [0xe43725,0xff6035,0xffb83e,0x88203b,0xbf2443,0x5dd9dd],
  [0x113480,0x00b7a8,0x83ffc2,0x123565,0x007998,0xfc4e36],
  [0x332589,0x6161ef,0xbbd6ff,0x151747,0x3846a3,0xef93ff]
];
const mix=(a,b,k)=>a+(b-a)*k;
const print=(b,c,a,d,h,color)=>b.face(c,a,d,h,color);
function spoke(b,a,d,r,color,r2=r,n=5){b.rod(...a,...d,r,r2,color,n)}
function feather(b,p,q,bulge,width,color){
    const fn=(v,k)=>{
        const t=sin(PI*v),dx=q[0]-p[0],dz=q[2]-p[2],m=width*t*k/Math.hypot(dx,dz);
        return [p[0]+dx*v+dz*m,p[1]+(q[1]-p[1])*v+t*bulge,p[2]+dz*v-dx*m]
    };
    for(let i=0;i<8;i++){
       let v=i/8,w=(i+1)/8;
       print(b,fn(v,-1),fn(v,1),fn(w,1),fn(w,-1),color)
    }
}
function jewel(b,m,s,x,y,z,r,azure){
    const n=new T.Vector3(.742*s,.357,-.568).normalize();
    const u=new T.Vector3(.568*s,0,.742).normalize(),v=n.clone().cross(u).multiplyScalar(-s);
    const map=(j,a,h,dx=0,dy=0)=>{
       let p=new T.Vector3(s*x,y,z);
       p.addScaledVector(n,h*r).addScaledVector(u,(j*cos(a)+dx)*r).addScaledVector(v,(j*sin(a)+dy)*r);
       return [p.x,p.y,p.z]
    };
    ellipse(b,s*x,y,z,r*1.06,r*1.12,r*1.09,sumi,11,7);
    let layers=[[1.28,.07,1.16,.65,gold],[1.16,.65,1.04,.73,light],[1.04,.73,.93,.91,sumi],[.93,.91,.724,1,azure],[.724,1,.572,1.081,black],[.572,1.081,0,1.16,black]];
    for(let [a,h,k,l,c] of layers)for(let j=0;j<19;j++){
       let q=j*TAU/19,u=(j+1)*TAU/19;
       (k===.724?m:b).face(map(a,q,h),map(a,u,h),map(k,u,l),map(k,q,l),c)
    }
    for(let [dx,dy,d] of [[-.24,.29,.251],[.31,-.26,.105]]){
       for(let i=0;i<9;i++)m.face(map(0,0,1.17,dx,dy),map(d,i*TAU/9,1.17,dx,dy),map(d,(i+1)*TAU/9,1.17,dx,dy),null,0xfffeef)
    }
}
function boat(b,m,t){
    // z, radius, belly height, spine. Angular bands wrap both sides.
    const ribs=[
       [[-6,.08,.1,-1.2],[-5,.95,.97,-1.13],[-4,1.47,1.37,-1.16],[-2,1.92,1.28,-1.45],[.6,1.72,1.09,-1.56],[3,1,.88,-1.82],[5,.38,.43,-1.76]],
       [[-6.5,.57,.76,-1.63],[-5.87,1.72,1.44,-1.51],[-4.4,2.09,1.79,-1.46],[-2,2.26,2.17,-2.37],[.5,2.29,1.96,-2.15],[3,1.63,1.46,-2.09],[5,.68,.87,-1.85],[6.3,.54,.56,-1.68]],
       [[-6.2,.2,.27,-.93],[-5.3,.88,.88,-.71],[-4.4,1,1.14,-.83],[-3.36,1.02,1.16,-1.32],[-2,1.62,1.36,-1.49],[.4,1.57,1.32,-1.66],[3,.78,.62,-1.59],[5,.3,.32,-1.26]],
       [[-6.8,.73,.6,-1.55],[-6.2,2,1.53,-1.55],[-4.4,2.52,1.93,-1.59],[-1.94,2.89,2.17,-2.4],[.8,2.78,2.05,-2.16],[3.45,1.72,1.59,-2.17],[5.31,.86,1.01,-2.19],[7,.45,.45,-1.49]]
    ][t];
    let [deep,red,glow,night,dark,azure]=colors[t],count=18;
    const at=(r,k)=>{
       let a=k*TAU/count;
       return [r[1]*sin(a),r[3]+r[2]*cos(a),r[0]]
    };
    for(let j=0;j<ribs.length-1;j++)for(let i=0;i<count;i++){
       let l=min(i,count-i-1),c=l>=6?(l===6?glow:paper):l===5?sumi:l>=3?deep:dark;
       if(!t&&j===0)c=l<=4?gold:deep;
       if(t===1)c=l>=6?paper:l===5?gold:l>=3&&((l+j)%3||j===0)?red:l<2&&j===2?night:l===3?deep:glow;
       if(t===2)c=l>=6?light:l>=3&&j<=3?red:l===4?azure:l===5?glow:dark;
       if(t===3)c=l>=6?(l===6?glow:paper):l===5?red:l>1?dark:night;
       const a=ribs[j],d=ribs[j+1];
       b.face(at(a,i),at(a,i+1),at(d,i+1),at(d,i),c);
       if(l===0||l===5)spoke(b,at(a,i<9?i:i+1),at(d,i<9?i:i+1),.046,l?light:gold)
    }
    for(let n of [ribs[0],ribs[ribs.length-1]])for(let i=0;i<count;i++)b.face([0,n[3],n[0]],at(n,i),at(n,i+1),null,t===1?deep:night);
    for(let s of [-1,1]){
       let [x,y,z,r]=[[1.023,-.78,-4.82,.341],[1.932,-1.26,-4.82,.426],[.882,-.57,-5.09,.326],[2.407,-1.65,-4.35,.36]][t];
       jewel(b,m,s,x,y,z,r,azure);
       if(t===0||t===2){
          spoke(b,[.27*s,-.83,-5.46],[.13*s,-1.26,t?-7.48:-7],.35,gold,.02,6);
          for(let k=0;k<3;k++){
             const p=[s*.34,-.26,-5.1],q=[s*(t?1.66:.76)-s*k*.52,t?1.41-k*.19:.351-k*.092,t?-2.52-k*.29:-3.58-k*.33];
             feather(b,p,q,.25,.36,[red,glow,deep][k]);
             spoke(m,p,q,.041,gold,.012)
          }
       }
       if(t===1){
          // A raised vermilion forehead shield and gilded 'gill' flourish.
          feather(b,[s*.033,-.096,-5.91],[s*1.33,-.019,-3.07],.49,.613,deep);
          feather(m,[s*.102,-.041,-5.83],[s*1.11,.103,-3.33],.55,.264,light);
          let prev=[s*1.934,-1.73,-4.49];
          for(let j=1;j<=9;j++){
             let k=j/9,r=[s*(2.118+.216*sin(k*PI)-.422*k),-1.79+1.82*k,-4.59+.772*sin(k*PI)];
             spoke(m,prev,r,.084,light,.061,5);prev=r
          }
          const at=j=>[s*(.28+3.5*sin(PI*.73*j)),-1.91-.54*sin(PI*j)+.231*j,-6.19-3.43*j+3.96*j*j];
          for(let i=0;i<14;i++)spoke(m,at(i/14),at((i+1)/14),.066-i*.003,light);
          ellipse(m,...at(1),.124,.124,.124,gold);
          // Scalloped, overlapping scales on both flanks.
          for(let i=0;i<5;i++)for(let j=0;j<3;j++){
             let z=-3.1+1.25*i+.36*(j%2),y=-2.56+j*.655;
             const off=2.46-.111*((z+.8)*.91)**2-.29*(y+1.76)**2;
             if(off<1.13)continue;
             ellipse(b,s*off,y,z,.173,.478,.758,(i+j)%3?red:paper,8,4);
             ellipse(m,s*(off+.068),y,z+.119,.13,.367,.584,(i+j)%3?0xf69430:light,8,4)
          }
       }
       if(t===3){
          feather(m,[s*.21,-.597,-6.47],[s*2.256,-.278,-2.46],.58,.215,azure);
          for(let i=0;i<8;i++){
             const p=[s*(2.8-.046*(i-3)**2),-1.45+.524*sin(i*2.71),i*.911-4];
             ellipse(m,...p,.115,.13,.19,i%3?glow:light,7,4)
          }
          feather(b,[s*.86,-2.71,.25],[s*2.68,-4.29,3.77],.47,.62,red)
       }
    }
}

// Silk folded lengthwise over a spar. The narrow pigment bands are part
// of the same surface as the brocade so they don't flicker at distance.
function vane(b,m,s,t,from,tip,width,arch,style,eye=0,tail=false){
    const [deep,red,glow,night,dark,azure]=colors[t];
    const dx=tip[0]-from[0],dz=tip[2]-from[2],h=Math.hypot(dx,dz);
    const p=(u,v=0,l=0)=>{
       const a=.41+.96*sin(PI*(.15+u*.85))+.136*sin(u*TAU),r=width*max(.001,a)*(1-u**4);
       const sway=(tail?1.37:[-.45,.62,-.46,.61][t])*sin(PI*u);
       return [s*(from[0]+dx*u-(v*r+sway)*dz/h),mix(from[1],tip[1],u)+arch*sin(u*PI)-.226*abs(v)*r+.15*(v>0?v:-v)*sin(u*PI)+l,
          from[2]+dz*u+(v*r+sway)*dx/h]
    };
    const pal=[[night,gold,dark,red,deep,dark,paper,night],[night,light,red,paper,glow,red,deep,night],[sumi,gold,dark,red,glow,dark,deep,sumi],[night,paper,deep,dark,red,dark,gold,night]][style];
    const steps=[-1,-.93,-.846,-.46,0,.48,.73,.92,1];
    for(let j=0;j<15;j++){
       let a=j/15,c=(j+1)/15;
       for(let i=0;i<8;i++){
          let f=steps[i],q=steps[i+1];
          let color=i===0||i===7?night:i===1?gold:j===13?gold:j===14?deep:
             i>1&&i<7&&(j===6||j===10)?(j===6?light:glow):i===2&&j<5?red:pal[i];
          b.face(p(a,f),p(a,q),p(c,q),p(c,f),color)
       }
       if(j<14)spoke(b,p(a,0,.026),p(c,0,.026),.047-a*.023,gold,.047-c*.023,4);
       if(j<12&&j>1&&j%3===0)spoke(m,p(a,-.893,.047),p(c,-.893,.047),.055,paper,.041,4)
    }
    if(eye){
       for(let [size,c,dy] of [[1,sumi,0],[.82,gold,.025],[.71,azure,.053],[.48,dark,.081],[.22,paper,.114]]){
          const at=u=>p(eye+.11*size*cos(u),size*.75*sin(u),.079+dy);
          for(let j=0;j<16;j++){
             const k=j*TAU/16;
             (size===.22?m:b).face(at(k),at(k+TAU/16),p(eye,0,.105+dy),null,c)
          }
       }
    }
    return p
}
function wing(t,s,wear=false){
    const b=new Batch(),m=new Batch();
    let sets=[
      [[1.25,-1.44,-2.6,12.84,.78,-3.57,1.61,1.56,0,.568],
       [1.24,-1.39,-1.92,10.93,.63,.04,1.37,1.06,0,.72],
       [1.16,-1.5,-.72,9.74,.24,2.89,1.33,.95,1,0],
       [1.09,-1.62,.48,7.84,-.56,5.34,1.09,.67,0,.72]],
      [[1.42,-1.92,-2.47,9.69,.16,.51,1.92,.97,1,.61],
       [1.37,-1.87,-1.71,9.58,-.29,3.09,1.52,.84,1,.69],
       [1.19,-1.94,-.93,8.74,-.9,5.1,1.22,.73,1,0],
       [.97,-1.97,.77,6.37,-1.13,6.91,1,.68,1,0]],
      [[.91,-1.51,-2.23,13.14,1.33,-5.15,1.26,1.1,2,.73],
       [.87,-1.62,-1.94,13.97,1.14,-2.68,1.19,.978,2,.741],
       [1,-1.58,-1.82,13.48,.97,.14,1.36,.793,2,.75],
       [1.16,-1.64,-.92,12.12,.58,2.67,1.25,.672,2,.72],
       [1.12,-1.71,-.35,10.3,.06,4.99,1.18,.597,2,.701],
       [1.03,-1.74,.43,8.07,-.34,6.16,1.14,.583,2,.684]],
      [[1.58,-2,-3,12.83,-.12,1.28,2.34,1.48,3,.637],
       [1.37,-2.17,-2.14,11.53,-.39,4.69,2.31,1.23,3,0],
       [1.29,-2.17,-.86,8.89,-1.51,6.21,2.16,.761,3,.661]]
    ][t];
    for(let [x,y,z,a,h,d,w,v,c,e] of sets){
       const p=vane(b,m,s,t,[x,y,z],[a,h,d],w,v,c,e);
       let q=p(.976,0);
       ellipse(m,...q,.095,.095,.095,light,6,4);
       if(t===3){
          for(let j=0;j<7;j++){
             let k=.29+j*.092,v=.56*cos(j*2.5),r=j%4?.064:.134;
             const spot=p(k,v,.076);ellipse(m,...spot,r,.12,r,j%2?paper:0xb1f3ff,6,4);
             if(j>0)spoke(m,p(k-.092,.56*cos((j-1)*2.5),.125),spot,.021,light,.019,4)
          }
       }
    }
    if(wear){
       let [,red,glow,night]=colors[t];
       const dy=t===1||t===3?-1.98:-1.534;
       for(let j of [-1,1]){
          spoke(b,[-.321,dy,.22],[2.31,dy,j*1.24],.44,night,.29,6);
          spoke(m,[1.39,dy,.22],[2.191,dy+.78,j*.713],.18,glow,.081,4)
       }
       let n=[2,2,3,1][t];
       for(let i=0;i<n;i++)vane(b,m,1,t,[.729,dy,.52],[1.77+2.414*i,-1.31-.29*i,9.87-1.465*i],.821,.49,t,.714,true);
       for(let i=0;i<3;i++){
          let x=1.24+i*.37;spoke(b,[x,dy-.46,1.43],[x+1.08,dy-.59,8.17-i],.167,i?red:gold,.016)
       }
    }
    let group=new T.Group();group.add(b.mesh(mat.silk,false),m.mesh(mat.lamp,false));return group
}

function coin(b,m,t){
   const [,red,glow,night,dark]=colors[t];
   cyl(b,0,-.239,0,.184,2.185,night,56,2.38);
   cyl(b,0,-.301,0,.061,2.13,gold,56,2.23);
   const spot=(a,r,h)=>[r*cos(a),h,r*sin(a)];
   for(let i=0;i<48;i++){
      let f=i*TAU/48,q=(i+1)*TAU/48;
      b.face(spot(f,.04,-.025),spot(q,.04,-.025),spot(q,2.34,-.025),spot(f,2.34,-.025),i%2?night:sumi);
      let v=i%6===0?.086:.023;
      m.face(spot(f-v,2.274,.014),spot(f+v,2.274,.014),spot(f+v*.58,i%6?2.19:2.021,.014),spot(f-v*.58,i%6?2.19:2.021,.014),i%6?gold:glow)
   }
   for(let [r,h,c] of [[.58,.024,gold],[.685,.029,glow],[1.71,.021,gold],[1.882,.054,red],[2.012,.018,gold],[2.36,.068,light]])halo(m,0,.015,0,r,h,c,56);
   for(let i=0;i<12;i++){
      const a=i*TAU/12,dir=i%2?-1:1;
      for(let side of [-1,1]){
         let point=(k,f,h)=>{
            let r=.736+(.765+.136*dir)*k,v=sin(PI*k);
            return spot(a+side*v*(.22-f*.061)+.11*k,r,h)
         };
         for(let j=0;j<7;j++){
            let k=j/7,h=(j+1)/7;
            b.face(point(k,0,-.012),point(h,0,-.012),point(h,1,-.012),point(k,1,-.012),gold);
            b.face(point(k,1,-.012),point(h,1,-.012),point(h,4,-.012),point(k,4,-.012),side*dir>0?red:dark)
         }
      }
      let star=(h,r)=>spot(a+h,r,.023);
      m.face(star(-.038,1.43),star(0,1.24),star(.038,1.43),star(0,1.639),light)
   }
   for(let i=0;i<4;i++){
      let a=i*PI/2;
      b.face(spot(a,.597,.001),spot(a+.44,.153,.001),spot(a+PI/2,.597,.001),[0,.001,0],gold)
   }
}
function fringe(b,m,t,s){
   let [deep,red,glow,night,dark,azure]=colors[t];
   let flag=(x,y,z,w,c,v,from=2)=>vane(b,m,s,t,[.16,-1.55,from],[x,y,z],w,.34,c,v,true);
   if(t===0){
      flag(5.17,-1.37,12.62,1.18,0,.647);
      flag(4.4,-.85,9.71,1.2,1,0)
   }else if(t===1){
      flag(5.51,-1.31,10.89,1.62,1,.64,4.43);
      flag(3.19,-.91,11.26,1.66,1,0,4.33);
      flag(1.14,-.91,9.19,1.12,1,0,4)
   }else if(t===2){
      for(let j=0;j<4;j++)flag(2.094+j*1.862,-1.34-.08*j,16.21-j*2.34,1.04,2,.819-j*.052)
   }else{
      flag(6,-.5,10.76,1.23,3,.66,5.55);
      flag(4.48,-.56,10.83,1.24,3,0,5.11);
      flag(1.64,-.91,9.84,1.48,3,0,4.83)
   }
   for(let i=0;i<3;i++){
      let a=[.88*s,-.56,-1+i*.931],d=[(2.96+i*.08)*s,-1.61,-1+i*1.16];
      spoke(b,a,d,.081,i===1?deep:light);
      let p=[s*2.56,-.86,1.31];
      if(i)continue;
      spoke(b,[s*1.7,-.121,.93],p,.073,gold);
      spoke(b,p,[s*2.57,-2.47,1.33],.06,night);
      ellipse(b,...p,.31,.29,.31,deep);
      ellipse(m,s*2.59,-1.73,1.31,.43,.67,.43,(k,j)=>j===0||j===7?gold:k%4===0?glow:red,12,8);
      for(let j of [-1,1])cyl(b,s*2.59,-1.73+.593*j,1.31,.117,.269,dark,8);
      for(let j=-2;j<=2;j++)spoke(m,[s*2.59,-2.42,1.31],[s*2.59+j*.106,-3.32+.094*abs(j),1.68],.053,j?red:azure,.013)
   }
}
export function silkKite(t){
    let b=new Batch(),m=new Batch();
    boat(b,m,t);coin(b,m,t);
    for(let s of [-1,1])fringe(b,m,t,s);
    const root=new T.Group();
    root.add(wing(t,-1),wing(t,1),b.mesh(mat.silk,false),m.mesh(mat.lamp,false));
    return root
}

export function wearable(id){
   const t=id-15,rig=wing(t,1,true);
   rig.position.set(-.097,t===1||t===3?.406:.314,.141);
   rig.scale.set([.19,.228,.177,.193][t],.207,.192);
   rig.rotation.set(-.027,0,.086);
   return rig
}
