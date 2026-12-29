import * as T from 'three';
import {TAU,halo} from './atelier';
import {Batch} from './scenery';
import {span,clip} from './aerodynamics';
import {arch} from './flightplan';
const {cos,sin,PI,max,min,floor,hypot}=Math;
const ink=0x1c2946,ivory=0xfffbea;
const white=new T.Color(1.68,1.72,1.82);
function ringwork(){
 const b=new Batch(),l=new Batch();
 identity(b,1.0,.023,white);
 identity(b,1.065,.006,ivory);
 for(let i=0;i<36;i++){
    let t=TAU*i/36;
    let p=(r,w,z=.017)=>[sin(t)*r+cos(t)*w,cos(t)*r-sin(t)*w,z];
    if(!(i%3)){
       b.face(p(1.121,-.094),p(1.021,0),p(1.121,.094),p(1.087,0),white);
       if(!(i%9)){
          b.face(p(.968,-.081),p(.847,0),p(.968,.081),p(.922,0),white);
          l.face(p(.977,-.061,-.01),p(.826,0,-.01),p(.977,.061,-.01),null,ink)
       }
    }else{
       l.face(p(.99,-.061),p(.99,.06),p(1.023,.06),p(1.023,-.061),ink);
       b.face(p(.987,-.017),p(.987,.017),p(1.036,.017),p(1.036,-.017),white)
    }
 }
 let disc=new Batch();
 for(let i=0;i<72;i++){
    let t=i*TAU/72,a=t+TAU/72;
    let pt=(r,t)=>[sin(t)*r,cos(t)*r,.001];
    disc.face(pt(.77,t),pt(1,t),pt(1,a),pt(.77,a),ivory)
 }
 return [b,l,disc].map(o=>o.mesh(null,false).geometry)
}
function identity(b,r,w,c){halo(b,0,0,0,r,w,c,72,'z')}
function surface(radius){
 const b=new Batch();
 halo(b,0,0,0,radius,.117,white,64);halo(b,0,.01,0,radius+.742,.049,white,64);
 for(let j=0;j<16;j++){
    let a=TAU*j/16;
    let p=(u,k,h)=>[sin(a)*u+cos(a)*k,h,cos(a)*u-sin(a)*k];
    let z=radius+.437;
    if(!(j%2)){
       b.face(p(z,.55,4.26),p(z,0,3.839),p(z,-.55,4.26),p(z,0,3.227),white);
       b.rod(...p(z,0,.22),...p(z,0,2.54),.124,.014,white,5)
    }else b.face(p(z,-.312,.01),p(z,.312,.01),p(z-.411,0,.01),null,white)
 }
 return b.mesh(null,false).geometry
}
function bracket(){
 let b=new Batch();
 for(let j of [-1,1])for(let k of [-1,1]){
    b.box(j*.753,k*.619,0,.54,.039,.051,white);
    b.box(j*1.0,k*.449,0,.048,.377,.05,white)
 }
 halo(b,0,0,0,.23,.008,white,32,'z');
 return b.mesh(null,false).geometry
}
function rollMark(){
 const b=new Batch();
 for(let sign of [-1,1]){
    let v=(r,t)=>[sign*r*cos(t),sign*r*sin(t),.16];
    for(let i=0;i<19;i++){
       let t=i*.087,pt=t+.088;
       b.face(v(.79,t),v(.821,t),v(.821,pt),v(.79,pt),white)
    }
    b.face(v(.917,1.58),v(.784,1.864),v(.727,1.535),null,white)
 }
 return b.mesh(null,false).geometry
}
export function airMarks(g){
 const root=new T.Group();root.userData.noMirror=true;g.scene.add(root);root.visible=false;
 const [rim,inked,cold]=ringwork(),turf=surface(7.821),screen=bracket(),flip=rollMark();
 const stack=[];
 for(let i=0;i<3;i++){
    let alpha=i===0?1:i===1?.462:.221;
    let m=(a=1,vertex=true)=>new T.MeshBasicMaterial({transparent:true,opacity:alpha*a,side:T.DoubleSide,vertexColors:vertex,depthWrite:false});
    let tint=m(),foam=m(.157),night=m(.856);
    let holder=new T.Group();
    let ring=new T.Mesh(rim,tint),black=new T.Mesh(inked,night),coldRing=new T.Mesh(cold,foam),roll=new T.Mesh(flip,tint),base=new T.Mesh(turf,tint),lens=new T.Mesh(screen,tint);
    holder.add(ring,black,coldRing,roll,base,lens);root.add(holder);
    stack.push({ring,black,coldRing,roll,base,lens,holder,tint,foam,night})
 }
 function draw(v,t,cam){
    root.visible=!!v&&!v.cameraPass&&!!v.target&&g.book.save.settings.guidance;
    if(!root.visible)return;
    for(let i=0;i<stack.length;i++){
       const {ring,black,coldRing,roll,base,lens,holder,tint,foam}=stack[i];
       let q=!i?v.target:v.log?.e.legs[v.log.k+i];
       holder.visible=!!q&&span(v,q)<(q.type?863:379)&&(!i||arch(q));
       if(!holder.visible)continue;
       tint.color.set(q.color);foam.color.set(q.color);
       if(!i){
           tint.color.multiplyScalar(1.17+.32*(.5+.5*sin(t*4.661)));
           foam.opacity=.118+.082*(.5+.5*sin(3.112*t))
       }
       holder.position.set(q.x,q.y,q.z);
       let main=arch(q),shot=q.type==='shot';
       ring.visible=black.visible=coldRing.visible=main;
       roll.visible=q.type==='roll';base.visible=!main&&!shot;lens.visible=shot;
       holder.scale.setScalar(main?q.r:shot?12.22:1);
       if(main){
          holder.rotation.set(0,-q.a,0);
          roll.rotation.z=t*1.619
       }else if(shot)holder.quaternion.copy(cam.quaternion);
       else{
          holder.rotation.set(0,t*.242,0);
          holder.position.y+=.119+sin(t*3.31)*.061
       }
    }
 }
 return {root,draw}
}
// During a photo hold the gimbal, not the main camera controls, frames the
// real scene. Capture only the rendered WebGL image, never the interface.
export function lensView(v,cam){
   let {q,time}=v.cameraPass,u=clip(time/1.68,0,1);
   let r=u*u*(3-2*u),a=Math.atan2(q.tx-q.x,q.z-q.tz);
   let bow=1-r;
   cam.position.set(q.x-6.29*cos(a)*bow,q.y+2.184*bow,q.z-6.29*sin(a)*bow);
   cam.lookAt(q.tx,q.ty,q.tz);
   cam.rotateZ(.032*bow);
   let portrait=cam.aspect<1;
   cam.fov=(portrait?86:54)+bow*12;
   cam.updateProjectionMatrix()
}
export function takeFrame(g,v){
    let snap=v?.cameraPass;
    if(!snap||snap.time<1.69||snap.taken)return;
    let image=g.renderer.domElement;
    const canvas=document.createElement('canvas');
    let scale=min(1,1056/image.width,739/image.height);
    canvas.width=max(1,floor(scale*image.width));canvas.height=max(1,floor(scale*image.height));
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    snap.taken=true;
    let data='';
    for(let quality of [.817,.646,.476,.296]){
       data=canvas.toDataURL('image/jpeg',quality);
       if(data.length<134000)break
    }
    let key=snap.q.i;
    if(data.length<220000)g.book.poster(14+key,data)
}
