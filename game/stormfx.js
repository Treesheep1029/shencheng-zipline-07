import * as T from 'three';
import {relay} from './relays';
import {kit} from './rigid';
const {cos,sin,PI,max,min,abs,atan2,sqrt,pow}=Math;
const clamp=x=>min(1,max(x,0)),up=new T.Vector3(0,1,0);
const make=(parent,geo,mat)=>{
  let m=new T.Mesh(geo,mat);parent.add(m);return m
};
const luminous=(color,b,alpha=1)=>new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(b),transparent:alpha<1,opacity:alpha,depthWrite:alpha>=1,side:T.DoubleSide});
const glyph=new T.BufferGeometry();
function web(base){
   let k=kit();
   for(let i=0;i<24;i++){
     let a=i*PI/12;
     let color=i%3===0?0xffdc69:0x56eeff;
     for(let r of [19,48]){
       k.ring(color,0,0,0,r,i%3?.025:.042,a+.018,.224,1.127);
       let j=r===19?-1:1,t=[r*cos(a),r*sin(a),0];
       k.box(i%2?0xffeb93:0xbafff2,...t,i%3?.72:1.973,.193,.097,0,0,a,1.275)
     }
   }
   let sheet=make(base,k.bake(),new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.69,depthWrite:false}));
   sheet.rotation.x=-PI/2;
   return sheet
}
const arrow=()=>{
 let k=kit();
 for(let i=0;i<3;i++){
   let a=PI*2*i/3,c=cos(a),s=sin(a);
   function p(r,v){return [r*c-v*s,r*s+v*c,0]}
   k.patch(0xffce4e,[p(1.09,-.129),p(1.09,.129),p(.874,0)],1.779);
   k.ring(0xffe068,0,0,0,1,.018,a+.366,1.355,2.056);
   k.ring(0xfff6e8,0,0,0,1.05,.014,a+1.175,.481,1.85)
 }
 return k.bake()
};
function hitPool(root){
 const maxBits=584,live=[],moves=[],traces=[],discs=[];
 const pins=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),maxBits);
 pins.instanceMatrix.setUsage(T.DynamicDrawUsage);pins.frustumCulled=false;pins.count=0;root.add(pins);
 let tmp=new T.Object3D(),v=new T.Vector3(),shade=new T.Color(),offset=new T.Vector3(),n=0,mom=0;
 const add=(geo,material,count,order)=>{
    let m=new T.InstancedMesh(geo,material,count);
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.renderOrder=order;m.count=0;root.add(m);return m
 };
 const flashes=add(new T.RingGeometry(.933,1,53),luminous(0xffffff,1,.87),90,14);
 const bolts=add(new T.CylinderGeometry(1,1,1,5),luminous(0xffffff,1,.93),168,8);
 const halo=add(new T.CylinderGeometry(1,1,1,5),luminous(0xffffff,1,.241),168,7);
 const spark=(p,color,size=1,num=21,level=1.214)=>{
   for(let i=0;i<num&&live.length<maxBits;i++){
     let a=-38+i*2.399,c=cos(a),s=sin(a),dy=((i*173%193)/93-1);
     let r=1+max(0,1-dy*dy)*3.96;
     let t=.412+(i*17%31)*.00745;
     let vel=(.718+(i*37%71)*.018)*size;
     live.push({x:p.x,y:p.y,z:p.z,u:c*r*vel,v:dy*vel*4.75,w:s*r*vel,dt:t*sqrt(size),time:0,r:Math.min(3.124,size)*(.052+.052*sin(a*1.36)**2),color:i%5===1?0xffffd3:i%5===2?0xff9f39:color,alpha:level})
   }
 };
 const flash=(p,color,r=5,time=.447,plane=0,thick=1)=>{
   discs.push({x:p.x,y:p.y,z:p.z,color,r,time,plane,thick,age:0})
 };
 const arc=(p,q,color,time=.321,w=.141)=>{
   traces.push({x:p.x,y:p.y,z:p.z,u:q.x,v:q.y,k:q.z,color,time,width:w,age:0})
 };
 const line=(p,q,color,w=.136,b=1)=>{
    if(bolts.count>=168)return;
    v.set(q.x-p.x,q.y-p.y,q.z-p.z);
    let len=v.length();if(len<.001||!Number.isFinite(len))return;
    tmp.position.set(p.x+v.x/2,p.y+v.y/2,p.z+v.z/2);
    tmp.quaternion.setFromUnitVectors(up,v.divideScalar(len));
    tmp.scale.set(w,len,w);tmp.updateMatrix();
    shade.setHex(color).multiplyScalar(b);
    bolts.setColorAt(bolts.count,shade);bolts.setMatrixAt(bolts.count++,tmp.matrix);
    tmp.scale.set(w*3.74,len,w*3.74);tmp.updateMatrix();halo.setColorAt(halo.count,shade);halo.setMatrixAt(halo.count++,tmp.matrix)
 };
 function disc(p,r,col,quat,brightness=1,stretch=1){
    if(flashes.count>=90)return;
    tmp.position.set(p.x,p.y,p.z);tmp.quaternion.copy(quat);tmp.scale.set(r,r*stretch,r);
    tmp.updateMatrix();flashes.setMatrixAt(flashes.count,tmp.matrix);
    flashes.setColorAt(flashes.count++,shade.setHex(col).multiplyScalar(brightness))
 }
 const flat=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-PI/2);
 const tilt=new T.Quaternion(),rot=new T.Euler();
 function step(dt,cam){
    pins.count=flashes.count=bolts.count=halo.count=0;
    for(let i=live.length-1;i>=0;i--){
       const p=live[i];
       p.time+=dt;let t=p.time/p.dt;
       if(t>1){live.splice(i,1);continue}
       let z=1-(1-t)**2;
       tmp.position.set(p.x+z*p.u,p.y+z*p.v-1.56*t*t,p.z+z*p.w);
       v.set(p.u,p.v-3.4*t,p.w).normalize();
       tmp.quaternion.setFromUnitVectors(up,v);
       let w=p.r*(1-t*t);tmp.scale.set(w,6.18*w,w);tmp.updateMatrix();
       pins.setMatrixAt(pins.count,tmp.matrix);
       pins.setColorAt(pins.count++,shade.setHex(p.color).multiplyScalar(p.alpha*(1.876-.732*t)))
    }
    for(let i=discs.length-1;i>=0;i--){
       let d=discs[i],t=(d.age+=dt)/d.time;
       if(t>=1){discs.splice(i,1);continue}
       let r=d.r*(.12+.88*(1-(1-t)**3));
       let ori=d.plane===0?cam.quaternion:d.plane===1?flat:tilt.setFromEuler(rot.set(1.127,d.plane*1.11,d.plane*.471));
       disc(d,r,d.color,ori,1.276+1.619*(1-t));
       if(d.thick>1)disc(d,r*.916,0xfffbdf,ori,1.282)
    }
    for(let i=traces.length-1;i>=0;i--){
       let d=traces[i],t=(d.age+=dt)/d.time;
       if(t>1){traces.splice(i,1);continue}
       let first=d;
       for(let j=1;j<=9;j++){
          let f=j/9,w=j===9?0:sin(f*PI)*(.847+t*.53);
          let a={x:d.x+(d.u-d.x)*f+w*sin(j*3.67+t*18),y:d.y+(d.v-d.y)*f+w*cos(j*1.59+t*6),z:d.z+(d.k-d.z)*f+w*sin(j*4.21)};
          line(first,a,d.color,d.width*(1-t*.94),2.61);
          first=a
       }
    }
 }
 function upload(){
    for(let m of [pins,bolts,halo,flashes]){
      if(!m.count)continue;
      m.instanceMatrix.needsUpdate=true;
      if(m.instanceColor)m.instanceColor.needsUpdate=true
    }
 }
 function reset(){live.length=discs.length=traces.length=0;upload()}
 return {step,flash,spark,line,arc,upload,disc,reset,flat}
}
function barrage(root){
   const shotG=new T.IcosahedronGeometry(1,1);
   let shots=[];
   for(let i=0;i<4;i++){
     let outer=make(root,shotG,luminous(0xff493d,1,.37)),tail=make(root,shotG,luminous(0xff7147,1.72,.87)),core=make(root,shotG,luminous(0xffedd7,2.84));
     outer.renderOrder=9;tail.renderOrder=10;shots.push({outer,tail,core})
   }
   const point={},point2={},aim={};
   return function(s,cam,fx){
      for(let i=0;i<shots.length;i++){
         let {outer,tail,core}=shots[i],o=s.shots[i];
         outer.visible=tail.visible=core.visible=!!o;
         if(!o)continue;
         let p=o.pos,t=o.age/o.duration;
         let c=o.color,b=.763+.21*sin(t*31),r=.466+.221*sin(t*PI);
         let now=t<.46?o.source:o.pos;
         let warn=t<.41;
         let actor=s.seat;
         let launch=Math.max(.02,min(1,(t-.38)/.62));
         let target=o.kind==='shot'?o.aim:actor;
         let height=o.kind==='top'?7:o.kind==='bottom'?-7:0;
         let x=now.x,y=now.y,z=now.z;
         if(warn){
            let xz=o.source.type.reach*o.source.scale*1.061;
            x+=sin(o.source.rot)*xz;z+=cos(o.source.rot)*xz;
            y+=o.source.type.large?1.46:.246;
            r*=.39+1.83*t
         }else if(height)y=s.center.y+height;
         for(let ball of [outer,tail,core]){ball.position.set(x,y,z);ball.scale.setScalar(r*(ball===outer?2.06:ball===core?.458:1))}
         outer.material.color.setHex(c).multiplyScalar(1.63);tail.material.color.setHex(c).multiplyScalar(2.44);
         point.x=x;point.y=y;point.z=z;
         if(!height){
           aim.x=target.x;aim.y=target.y+.789;aim.z=target.z;
           fx.line(point,aim,c,warn?.027:.047,warn?.733:1.19);
           if(!warn){
              point2.x=x+(o.origin.x-x)*.388;point2.y=y+(o.origin.y-y)*.388;point2.z=z+(o.origin.z-z)*.388;
              fx.line(point,point2,c,.149,1.89)
           }
         }else{
           let ax=cos(s.a)*22,az=sin(s.a)*22;
           for(let y2 of [0,-4,4]){
             point.x=x+ax;point.z=z+az;point.y=y+y2;
             point2.x=x-ax;point2.z=z-az;point2.y=y+y2;
             fx.line(point,point2,c,y2===0?.264:.082,1.737)
           }
         }
         if(o.kind==='nova'||o.kind==='quake'){
           let rr=s.radius*launch;
           fx.disc(s.center,rr,c,fx.flat,2.18);
           point.x=s.center.x;point.z=s.center.z;point.y=s.center.y+.95;
           fx.disc(point,rr*.988,0xffeddd,fx.flat,1.87)
         }
         if(warn){
           point.x=x;point.y=y;point.z=z;
           fx.disc(point,3.317-t*4.761,c,cam.quaternion,2.19);
         }
      }
   }
}
export function stormArt(g){
 const root=new T.Group();root.visible=false;g.scene.add(root);
 const pool=new Map(),bubbles=hitPool(root),buttons=barrage(root);
 const ring=web(root),arrowhead=make(root,arrow(),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.931,depthWrite:false,depthTest:false}));
 arrowhead.renderOrder=16;
 const modelFor=(q)=>{
    let item=pool.get(q.kind);if(!item)pool.set(q.kind,item=[]);
    let next=item.find(o=>!o.live);
    if(!next){next=relay(q.kind);item.push(next);root.add(next.root)}
    next.live=true;
    return next
 };
 let before=0;
 function hide(){
    root.visible=false;before=0;bubbles.reset()
 }
 function draw(s,cam,dt,photo=false){
    root.visible=true;
    rings(s);let t=s.t,delta=min(max(0,s.t-before),.077);before=s.t;
    bubbles.step(delta,cam);
    let anchor=s.mob.find(q=>q.locked);
    for(let set of pool.values())for(let q of set){q.live=false;q.root.visible=false}
    for(let q of s.mob){
       if(q.life<=0)continue;
       let v=modelFor(q);
       v.root.visible=true;
       let size=q.life;
       if(q.dead)size=size*size;
       v.animate(s.t+g.time*.017+(s.preview>0?2.68-s.preview:s.ready?0:2.68),q,q.rot,size);
       if(q.kind==='pin'&&anchor&&!q.dead&&q.life>.327){
          bubbles.line(q,anchor,0xffbe44,.057+.012*cos(14*t),1.37)
       }
    }
    let p=s.target;
    arrowhead.visible=!!p&&!photo&&!s.ended;
    if(arrowhead.visible){
       arrowhead.scale.setScalar((p.type.large?p.type.reach*1.31:p.type.reach*1.611)*(.978+.041*cos(t*4.7)));
       arrowhead.position.set(p.x,p.y,p.z);arrowhead.quaternion.copy(cam.quaternion);
       arrowhead.rotateZ(t*.626)
    }
    buttons(s,cam,bubbles);
    if(s.guard>0||g.down('f')||g.down('g')){
       let v=s.guard>0?1.9:.86;
       bubbles.disc({x:s.actor.x,y:s.actor.y+1,z:s.actor.z},1.971,0x75ffed,cam.quaternion,v)
    }
    bubbles.upload()
 }
 function rings(s){
    ring.position.set(s.center.x,s.center.y-17.14,s.center.z);ring.rotation.z=.062*s.t
 }
 function event(k,v,s){
    const fx=bubbles;
    if(k==='wave')bubbles.reset();
    if(k==='kill'){
       let b=!!v.type.large;
       fx.flash(v,b?0xffbf60:0xff884f,b?11.461:5.621,b?.581:.453,0,2);
       fx.flash(v,0xffdf6c,b?18.11:6.79,.473,2.53,1);
       fx.spark(v,v.hue,b?2.95:1.48,b?113:44,1.534)
    }
    if(k==='strike'){
       const q=v.q;
       let c=v.kind==='rebound'?0x66ffee:v.kind==='pulse'?0x91b3ff:0xffbe58;
       fx.flash(q,c,q.type.reach*1.723,.255,0,1);
       fx.spark(q,c,1.191,15)
    }
    if(k==='guard')fx.flash(s.actor,0x7ffffa,3.933,.28,0);
    if(k==='parry'){
       fx.arc(s.actor,v.source,0x6dffff,.353,.207);
       fx.spark(s.actor,0xa6fff7,.893,27);
       fx.flash(s.actor,0x69ffaa,4.12,.332,0,2)
    }
    if(k==='shatter')fx.spark(v,0x78e6ff,1.361,47,1.536);
    if(k==='link')fx.arc(v.from,v.to,v.heal?0x75ff95:0x8bffff,.361,.171);
    if(k==='pulse'){
       fx.spark(v,0x8afaff,2.03,53);
       for(let i=0;i<6;i++)fx.flash(v,i%2?0x51fdff:0xd2feff,45.1+i*3.967,.511+.083*i,i+1,i%2===1?2:1);
       for(let q of s.mob)if(!q.dead)fx.arc(v,q,0x99efff,.471,.229)
    }
    if(k==='blink')fx.spark(s.actor,0x31e3ff,.993,17);
    if(k==='hurt')fx.spark(s.actor,0xff6645,1.172,20);
    if(k==='rebuild')fx.flash(v,0xffb953,12.472,.481,1,1)
 }
 return {draw,hide,event,root,clear:bubbles.reset,hideMarkers(){arrowhead.visible=false}}
}
