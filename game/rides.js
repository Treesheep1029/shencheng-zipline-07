import * as T from 'three';
import {Batch,flat} from './scenery';
import {style,U} from './look';
import {Kit,mat,TAU,ellipse,cyl,halo,glowSign,strand,pod,sin,cos} from './atelier';
const {PI,abs}=Math;
const turquoise=0x11e3cb,pink=0xf74297,coral=0xff4935,cream=0xfff6de,sky=0x65cfff,dark=0x493b64,lemon=0xffc14a;
const neon=[0xff5d55,0x48d9ff,0xffbc34,0xff64c7,0x72ffb3,0xc769ff];
const main=0xc43a56;
function carriage(){
 let b=new Batch();
 // Suspended, upright passenger pods with a back-lit roof and side panels.
 b.box(0,-.73,0,3.01,.82,2.39,0xd13b60);
 b.box(0,.31,0,2.78,1.51,2.24,0x283363);
 b.box(0,1.27,0,3.2,.46,2.51,0xffc765);
 b.box(0,-1.12,0,2.66,.32,1.97,0x842747);
 b.rod(0,1.32,0,0,2.96,0,.142,.141,0x8c5b78,5);
 for(let c of [-1,1]){
    b.box(c*1.41,.36,0,.05,.99,1.83,0xffd47a);
    b.box(0,.28,1.154*c,2.39,1.056,.049,0xffc278);
    b.box(0,.337,1.182*c,.13,1.23,.082,0x803a63);
    b.box(0,-.54,1.21*c,2.86,.16,.07,0xffdfaa)
 }
 return b.mesh(style(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'cab'))
}
function ferris(k,anim){
 const g=k.gl,b=k.b;
 k.g.userData.key=true;
 let hub=new T.Group(),spin=new T.Group(),ring=new Kit(0,0,67,[]);
 const theta=-1.033,R=39.92,h=46.65,count=20;
 const u=cos(theta),v=sin(theta);
 hub.rotation.y=theta;hub.position.set(0,h,0);hub.add(spin);k.g.add(hub);
 const axis=new Kit(0,0,25,[]);
 axis.b.rod(0,0,-5.24,0,0,5.24,2.22,2.22,dark,12);
 for(let side of [-1,1]){
   const z=5.61*side;
   for(let s of [-1,1]){
     let dx=14.4*s;
     axis.b.rod(dx,-h,z,0,0,z,1.117,.75,0xb24277,8);
     axis.gl.rod(dx,-h,z+.93*side,0,0,z+.93*side,.172,.149,0xff7842,6);
     axis.b.box(dx,-h+.52,z,3.11,1.22,3.48,dark);
     k.solid(u*dx+v*z,-v*dx+u*z,2.17,2.17,4.13);
     for(let j=1;j<6;j++){
       let px=dx*(1-(j-.5)/6);
       k.solid(u*px+v*z,-v*px+u*z,2.07,2.17,h*(j+1)/6,j*h/6,{detail:true})
     }
   }
   axis.b.rod(0,0,z,0,0,z+.41*side,5.4,5.4,0xb33173,24);
   ellipse(axis.b,0,0,z,5.17,5.17,.33,0x442859,20,8);
   halo(axis.gl,0,0,z+.47*side,5.25,.281,lemon,44,'z');
   halo(axis.gl,0,0,z+.49*side,4.62,.145,coral,44,'z');
   for(let i=0;i<5;i++){
     let a=TAU*i/5,d=TAU*(i+2)/5;
     axis.gl.rod(3.99*sin(a),3.99*cos(a),z+.54*side,3.99*sin(d),3.99*cos(d),z+.54*side,.16,.16,0xffd553,5);
   }
 }
 axis.finish(hub);
 k.solid(0,0,7,7,h+4.98,h-4.91);
 for(let i=0;i<count;i++){
    let a=TAU*i/count,c=TAU*(i+1)/count;
    let p=(r,t,z=0)=>[r*cos(t),r*sin(t),z];
    let hot=neon[i%neon.length],cherry=i%2===0?0xff5994:0x61e3ff;
    ring.b.rod(...p(R,a,-1.47),...p(R,a,1.47),.351,.351,0xb75673,5);
    for(let side of [-1,1]){
       let z=1.24*side;
       for(let r of [R,R-3.32]){
          ring.b.rod(...p(r,a,z),...p(r,c,z),.271,.269,0x983964,6);
          ring.gl.rod(...p(r,a,z+.23*side),...p(r,c,z+.23*side),.172,.172,r===R?hot:0xffce7a,5)
       }
       ring.b.rod(...p(R,a,z),...p(R-3.32,c,z),.142,.142,0xc76788,5);
       ring.b.rod(...p(R-3.32,a,z),...p(R,c,z),.12,.132,0xb05677,5);
       ring.b.rod(...p(R-3.32,a,z),...p(3,a,z),.139,.24,0x7f6492,5);
       ring.gl.rod(...p(R-3.41,a,z+.143*side),...p(5.47,a,z+.184*side),.092,.131,cherry,4);
       ring.gl.rod(...p(R-8.78,a,z),...p(R-8.78,c,z),.051,.051,hot,4);
       for(let j=1;j<=4;j++){
         let e=p(R,a+(c-a)*j/5,z+.31*side);
         ring.gl.box(...e,.421,.423,.41,cream)
       }
    }
 }
 ring.finish(spin);
 const shell=carriage();
 let body=new T.InstancedMesh(shell.geometry,shell.material,count),tmp=new T.Matrix4();
 hub.add(body);body.frustumCulled=false;
 k.box(0,.06,0,25.54,1.23,22.64,0x765575);
 for(let a of [-1,1]){
   k.box(a*18,.12,16,7.74,4.54,5.13,0x7f315d);
   g.box(a*18,4.63,16,8.18,.37,5.57,a>0?turquoise:pink);
   g.box(a*18,2.06,18.61,5.78,1.87,.128,0xffbf76);
   glowSign(k,2,a*18,4.91,18.91,6.39,2.72)
 }
 for(let i=0;i<6;i++){
   let r=11.26+i*.63;
   k.box(0,.06,r,12.9,1.11-.177*i,.698,0xab83a3);
   g.box(0,1.17-.177*i,r+.32,12.94,.028,.12,pink)
 }
 const tops=Array.from({length:count},(_,i)=>({x:0,y:0,z:0,w:3.14,d:2.48,a:-theta,kind:'wheel',id:200+i}));
 for(const car of tops)car.reelAhead=lead=>{
    const a=car.rideTheta+.118*lead,x=R*cos(a);
    return {x:k.x+u*x,y:h+R*sin(a)-1.477,z:k.z-v*x}
 };
 k.movers.push(...tops);
 anim(t=>{
   let a=t*.118-.5*PI;
   spin.rotation.z=a;
   for(let i=0;i<count;i++){
     let q=a+TAU*i/count,x=R*cos(q),y=R*sin(q)-2.98,vel=-R*.118*sin(q);
     tmp.makeTranslation(x,y,0);body.setMatrixAt(i,tmp);
     Object.assign(tops[i],{rideTheta:q,x:k.x+u*x,z:k.z-v*x,y:h+y+1.503,vx:u*vel,vz:-v*vel,vy:R*.118*cos(q)})
   }
   body.instanceMatrix.needsUpdate=true
 })
}
function carousel(k,anim){
 let b=k.b,g=k.gl;
 k.g.userData.key=true;
 cyl(b,0,.04,0,1.04,18.62,0xad314f,32);k.solid(0,0,28,28,1.11);
 cyl(g,0,.87,0,.18,18.85,0xffbf5e,32);
 cyl(b,0,1.07,0,.27,17.22,0xf9c576,32);
 cyl(b,0,1.21,0,10.27,3.22,[0x792144,0xb44158],12);k.solid(0,0,6.1,6.2,16);
 for(let i=0;i<3;i++)cyl(g,0,3+i*2.52,0,.23,3.27,0xffdf76,12);
 cyl(b,0,9.49,0,2.12,18.5,[0xb42c51,0xc14a62],32);
 for(let y of [9.57,11.63])cyl(g,0,y,0,.25,18.59,lemon,32);
 cyl(b,0,11.85,0,7.51,18.45,[0xff4861,0xffcea1],32,.573);
 k.solid(0,0,29,29,12.65,9.46);k.solid(0,0,14,14,15.57,12.65);
 cyl(b,0,18.71,0,4.31,.16,0x773e47,5);
 b.face([0,23,0],[5.43,21.91,0],[0,20.43,0],null,main);
 const turn=new T.Group();k.g.add(turn);let flock=[];
 for(let j=0;j<16;j++){
   let a=j*TAU/16,x=sin(a),z=cos(a);
   g.rod(18.42*x,11.89,18.42*z,.54*x,19.46,.54*z,.099,.111,lemon,5);
   ellipse(g,18.47*x,10.68,18.47*z,.527,.52,.52,lemon,6,4);
   const h=new Kit(0,0,j,[]),hc=j%2?0x69dbed:cream;
   h.b.rod(0,-3.77,0,0,6.8,0,.13,.13,bronze,6);
   ellipse(h.b,0,0,0,1.55,.731,.59,hc,8,4);
   h.b.rod(1.08,.21,0,1.51,1.69,0,.55,.37,hc,6);
   ellipse(h.b,1.867,1.51,0,.81,.46,.41,hc,8,4);
   h.b.rod(1.81,1.91,0,2.12,2.81,0,.206,0,lemon,6);
   h.b.rod(-1.29,.14,0,-1.99,-1.24,.18,.29,.072,coral,6);
   h.b.box(-.09,.63,0,1.21,.41,1.33,0xf45865);
   for(let v of [-1,1]){
     h.b.box(1.98,1.63,v*.395,.132,.14,.061,dark);
     for(let u of [-1,1])h.b.rod(u*.86,-.22,v*.21,u*1.49,-1.23,v*.27,.174,.127,hc,5)
   }
   let horse=h.finish(turn),r=j%2?14.03:9.81;
   horse.position.set(x*r,4,z*r);horse.rotation.y=a;flock.push(horse)
 }
 anim(t=>{turn.rotation.y=t*.29;for(let i=0;i<flock.length;i++)flock[i].position.y=3.66+.69*sin(t*1.7+i*1.15)});
 for(let v of [-1,1])for(let u of [-1,1]){
   cyl(b,21*v,0,21*u,5.73,.192,dark,6);
   for(let n=0;n<3;n++)ellipse(g,21*v+sin(n*2.09),6.12+n*.64,21*u+cos(n*2.09),.987,1.27,.986,neon[(n+2)%5],8,6)
 }
}
const bronze=0xc58941;
function expo(k){
 k.g.userData.key=true;
 const b=k.b,g=k.gl;
 for(let q=0;q<4;q++)k.box(0,q*.39,0,51.76-q*1.16,.39,51.76-q*1.16,0xd6a896);
 for(let v of [-1,1])for(let u of [-1,1]){
    let x=v*9.4,z=u*9.4;
    k.box(x,1.56,z,8.21,20.17,8.21,0x98304a);
    for(let d=0;d<8;d++){
       let dx=(d-3.5)*1.04;
       b.box(x+dx,11.54,z,.66,19.81,8.44,0xc42d39);b.box(x,11.54,z+dx,8.45,19.82,.64,0xc63135)
    }
    g.box(x,20,z,8.37,.24,8.68,0xff8a4a)
 }
 for(let i=0;i<8;i++){
    let y=19+2.47*i,size=30+3.16*i;
    k.box(0,y,0,size,2.49,size,i%2?0x962042:0x83183a);
    let n=16;
    for(let j=0;j<n;j++){
       let t=(j+.5-n*.5)*size/n;
       const w=1.33;
       b.box(t,y+1.24,0,w,1.96,size+1.97,0xe32f35);b.box(0,y+1.23,t,size+1.99,1.96,w,0xd53327)
    }
    g.box(0,y+.184,0,size+.81,.224,size+.88,0xff8929)
 }
 b.box(0,38.9,0,53.55,.411,53.55,0xff7959);
 b.box(0,39.32,0,51.18,.438,51.18,0x422b5d);
 for(let i=-6;i<=6;i++){
    g.box(i*3.912,39.556,0,.215,.116,49.22,pink);
    g.box(0,39.556,i*3.912,49.22,.116,.215,coral)
 }
 k.solid(0,0,51.18,51.18,39.55,38.75)
}
function stage(k){
 const g=k.gl,b=k.b;
 k.box(0,0,-9,42.8,2.21,26.8,0x362c53);
 for(let v of [-1,1]){
   k.box(v*18.4,2.21,-10,3.77,24.11,3.94,dark);
   for(let j=0;j<8;j++){
      b.box(v*16.32,3.51+j*2.82,-7.61,4.5,2.61,2.44,0x1b1d3d);
      g.box(v*16.32,2.52+j*2.82,-6.34,4.37,.262,.16,neon[j%6]);
      halo(g,v*16.35,3.65+j*2.82,-6.33,1,.079,neon[(j+2)%6],12,'z')
   }
 }
 k.box(0,5.41,-13,26.42,19.8,1.12,dark);
 k.ad.add(25,0,15.36,-12.31,23,18.17);
 k.box(0,26,-10,45.29,2.87,8.1,0x493450);
 k.ad.add(0,0,27.32,-5.87,14.11,4.87);
 for(let i=0;i<12;i++){
   let t=i*TAU/12;
   g.rod(16*cos(t),2.38,16*sin(t)+5,13.37*cos(t),2.38,13.37*sin(t)+5,.085,.085,neon[i%6],4)
 }
 for(let n=0;n<5;n++){
    let r=5.77+n*2.4;
    k.box(0,.05,r,19,2.13-.415*n,2.414,0x673d68);
    g.box(0,2.17-.415*n,r+1.189,18.91,.123,.157,neon[n])
 }
}

// Figure eight flume. A continuous curve carries cars, handrails, wheels,
// supports and the walkable roof targets from the same arc-length parameter.
function comet(k,anim){
 k.g.userData.key=true;
 const control=[
   [-22,9,-23],[-3,12,-26],[14,13,-19],[40,17,2],[77,24,22],[96,27,21],[105,24,4],[102,14,-18],[82,7,-25],[63,8,-21],[44,9,-3],[12,9,18],[-3,9,22],[-21,9,19],[-26,9,4]
 ].map(p=>new T.Vector3(...p));
 const c=new T.CatmullRomCurve3(control,true,'centripetal'),len=c.getLength(),b=k.b,g=k.gl;
 function basis(t){
    let x=((t%1)+1)%1;
    const p=c.getPointAt(x),d=c.getTangentAt(x),r=new T.Vector3(d.z,0,-d.x).normalize();
    return {p,r,d}
 }
 let steps=124;
 for(let i=0;i<steps;i++){
    let {p,r}=basis(i/steps),v=basis((i+1)/steps);
    b.rod(...p,...v.p,.488,.497,0x633168,6);
    for(let side of [-1,1]){
       let a=p.clone().addScaledVector(r,side*1.17),q=v.p.clone().addScaledVector(v.r,side*1.17);
       b.rod(...a,...q,.163,.178,0xd63353,6);
       g.rod(a.x,a.y+.16,a.z,q.x,q.y+.16,q.z,.12,.12,side>0?sky:pink,5);
       b.rod(...a,...p,.192,.178,0xbd8991,5);
    }
    if(i%5===0&&(p.x<29||p.x>53)){
       b.rod(p.x,.17,p.z,p.x,p.y-.27,p.z,.59,.32,0xb88294,7);
       k.solid(p.x,p.z,.92,.92,p.y,0,{pole:true});
       b.box(p.x,.61,p.z,1.94,1.31,1.97,0x9d6c91)
    }
    if(i%2===0)k.solid(p.x,p.z,3.03,3.03,p.y+.27,p.y-.45,{detail:true})
 }
 const cars=[];
 for(let j=0;j<5;j++){
   const pod=new Batch(),n=j===0?0xff6247:neon[(j+2)%6];
   pod.box(0,.42,0,2.12,.93,3.46,n);pod.box(0,.13,0,2.26,.22,3.71,0x271a4b);
   pod.box(0,1.03,0,1.83,.38,3.03,0x372442);
   for(let s of [-1,1]){
     pod.box(s*.91,1.14,0,.212,.53,3.46,n);
     pod.box(0,1.33,s*.813,1.62,.88,.26,0x431c43)
   }
   let o=pod.mesh(mat.silk);k.g.add(o);
   let mv={kind:'comet',x:0,y:0,z:0,w:2.13,d:3.48,a:0,id:240+j};
   mv.reelAhead=lead=>{
      const f=((mv.railTime+lead)*16-j*3.82)/len;
      const p=c.getPointAt(f-Math.floor(f));
      return {x:k.x+p.x,y:p.y+1.64,z:k.z+p.z}
   };
   k.movers.push(mv);cars.push([o,mv])
 }
 anim(t=>{
    for(let i=0;i<cars.length;i++){
       let {p,r,d}=basis((t*16-i*3.82)/len),[o,m]=cars[i];
       o.position.copy(p);o.lookAt(p.x+d.x+k.x,p.y+d.y,p.z+d.z+k.z);
       Object.assign(m,{railTime:t,x:k.x+p.x,y:p.y+1.64,z:k.z+p.z,vx:d.x*16,vy:d.y*16,vz:d.z*16,a:Math.atan2(d.x,-d.z)})
    }
 })
 for(let x of [0,82]){
    k.box(x,0,-3,13,3.15,13,0x67406d);
    k.box(x,3.15,-3,10,4.12,10,0x343356);
    glowSign(k,22,x,5.53,2.27,6.75,2.93);
    for(let u of [-1,1]){
       ellipse(g,x+u*3.6,8.34,-2,2.39,2.46,2.36,u<0?lemon:sky,10,5)
    }
 }
}
export function moonLab(k,anim){
 let g=k.gl,b=k.b;
 k.g.userData.key=true;
 k.box(0,0,0,45.83,4.1,37.81,0x934755);
 k.box(0,4,0,40.83,6.78,33.18,0x35405e,'glass');
 k.box(0,10.46,0,46.53,1.64,39.76,0x613d5a);
 for(let s of [-1,1]){
   k.gl.box(0,10.92,0,46.71,.464,39.93,0xa66aff);
   glowSign(k,4,0,7.13,17*s,17.73,6.41,s<0?PI:0)
 }
 ellipse(k.glass,0,12.12,0,18.23,18,18.23,(i,j)=>i%2?0x755c98:0x376a99,32,10,0,PI/2);
 for(let i=0;i<12;i++){
    let a=i*TAU/12,x=cos(a),z=sin(a);
    for(let j=0;j<10;j++){
       let u=j*PI/20,v=(j+1)*PI/20;
       b.rod(18.32*x*sin(u),12.12+18.11*cos(u),18.32*z*sin(u),18.32*x*sin(v),12.12+18.11*cos(v),18.32*z*sin(v),.099,.096,0x8888c6,5)
    }
 }
 for(let i=0;i<4;i++)k.solid(0,0,32-4.8*i,32-4.8*i,18.3+3.82*i,12+4*i);
 const orbit=new Kit(0,0,46,[]);
 for(let [r,c] of [[23.43,pink],[24.42,turquoise],[26.67,lemon]])halo(orbit.gl,0,0,0,r,.217,c,64,'y');
 for(let i=0;i<5;i++){
   let r=i%2===0?26.63:23.4;
   ellipse(orbit.b,r*sin(i*1.2566),0,r*cos(i*1.2566),1.53,1.53,1.53,neon[i],10,6)
 }
 let body=orbit.finish(k.g);
 body.position.y=23;body.rotation.order='ZXY';body.rotation.z=-.415;
 anim(t=>{body.rotation.y=t*.43;body.rotation.x=.156*sin(t*.24)})
}
function aquarium(k){
 const b=k.b,g=k.gl;
 k.box(0,.09,0,42,7.78,32.28,0x435386,'glass');
 k.box(0,7.83,0,47.55,1.21,36.74,0x7aa7bd);
 k.gl.box(0,7.71,0,46.82,.36,35.81,0x49e6fa);
 for(let a of [-1,1])glowSign(k,2,0,4.79,16.81*a,16.37,5.87,a>0?0:PI);
 for(let i=-4;i<=4;i++){
   b.box(i*5,4.08,0,.421,7.78,32.69,0xa3e1ec);
   g.box(i*5,3.66,16.45,.176,6.68,.192,0x00edfa)
 }
 // Giant whale sign
 ellipse(b,0,15.5,0,14,6.27,7.19,(i,q)=>q>=5?0xffdcb0:0x1aa5c6,22,8);
 ellipse(b,11.3,15.13,0,5.71,3.33,3.45,0x24a5bf,12,6);
 for(let s of [-1,1]){
    ellipse(b,17.38,15.78,3.17*s,4.11,.89,4.03,0x2cb9c9,10,4);
    ellipse(b,-6.81,16.13,6.2*s,.641,.832,.46,0x112549,10,5);
    ellipse(g,-7.04,16.47,6.53*s,.184,.192,.133,cream,8,4);
    ellipse(b,-6.35,14.79,6.52*s,1.13,.37,.17,0xf78c94,8,4);
    b.rod(0,14.59,6*s,3.71,10.94,11.47*s,1.58,.329,0x0b7baa,7)
 }
 k.solid(0,0,21.3,11.56,20.66,9.04);
 for(let j=0;j<6;j++){
   let a=j*2.4;
   ellipse(g,-4+cos(a)*3,24.5+j*1.81,sin(a)*2.7,.82,1.13,.8,j%2?sky:turquoise,8,5)
 }
}
export function amusement(k,i,j,anim){
 if(i===0&&j===8)ferris(k,anim);
 else if(i===0&&j===9)carousel(k,anim);
 else if(i===0&&j===10)aquarium(k);
 else if(i===2&&j===8)expo(k);
 else if(i===0&&j===7||i===3&&j===10)stage(k);
 else if(i===1&&j===9)comet(k,anim);
 else if(i===2&&j===9)return true;
 else return false;
 return true
}
