import * as T from 'three';
import {U,noiseGL} from './look';
import {random} from './scenery';
const {abs,hypot,max,min,sin,cos,PI}=Math;
export function wakePainter(scene,sz=1,tint=0x58edff){
 const LENGTH=88,LANES=4,N=486,root=new T.Group(),rng=random(93476);
 root.userData.noMirror=true;root.visible=false;scene.add(root);
 const buf=new T.BufferGeometry();
 const attr=(len,size,array=new Float32Array(len*size))=>new T.BufferAttribute(array,size).setUsage(T.DynamicDrawUsage);
 const vertices=attr(LENGTH*LANES*2,3),shape=attr(LENGTH*LANES*2,4);
 const idx=[];
 for(let j=0;j<LANES;j++)for(let i=0;i<LENGTH-1;i++){
    let a=(j*LENGTH+i)*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)
 }
 buf.setIndex(idx);buf.setAttribute('position',vertices);buf.setAttribute('shape',shape);
 const ink=new T.ShaderMaterial({
    vertexShader:`attribute vec4 shape;varying vec4 wt;varying vec3 wpos;
    void main(){wpos=position;wt=shape;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader:noiseGL+`
    varying vec4 wt;varying vec3 wpos;
    uniform float fTime,fNight;uniform vec3 sprayHue;
    void main(){
      float rim=abs(wt.y),r=wt.y,d=wt.x,t=fTime;
      vec2 q=wpos.xz*vec2(1.8,1.99)+t*.76;
      float u=snoise(q)+.46*snoise(q*2.91+.41*t);
      float v=sin(r*6.1-d*9.+u*5.1);
      float crest=1.-smoothstep(.047,.31,abs(r-.157*v-u*.39+.26));
      float lace=step(.752+.209*rim,u+.135*v);
      float alpha=(.135+.54*lace+.42*crest+.152*max(0.,v))*(1.-smoothstep(.5,1.,rim+.106*v));
      float spec=step(1.018,u)*.72;
      vec3 hot=mix(vec3(1.56,1.848,1.54),vec3(.66,1.22,1.41),fNight*.83);
      vec3 c=mix(sprayHue*1.404,hot,clamp(.276+.34*crest+.52*lace+spec,0.,1.));
      c+=max(.0,v)*vec3(.17,.19,.226);
      gl_FragColor=vec4(c,min(1.,alpha*wt.z));
    }`,
    uniforms:{fTime:U.fTime,fNight:U.fNight,sprayHue:{value:new T.Color(tint)}},
    side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true
 });
 let foam=new T.Mesh(buf,ink);foam.frustumCulled=false;foam.renderOrder=2;root.add(foam);
 const geo=new T.BufferGeometry(),pos=attr(N,3),life=attr(N,3);
 geo.setAttribute('position',pos);geo.setAttribute('drop',life);
 const shader=new T.ShaderMaterial({
    uniforms:{fNight:U.fNight,aqua:{value:new T.Color(tint)}},
    vertexShader:`attribute vec3 drop;varying vec3 mist;
    void main(){
       mist=drop;
       vec4 clip=projectionMatrix*viewMatrix*vec4(position,1.);
       gl_Position=clip;gl_PointSize=clamp(drop.x*410./max(1.,clip.w),1.,26.);
    }`,
    fragmentShader:`uniform float fNight; uniform vec3 aqua;varying vec3 mist;
    void main(){
      vec2 q=gl_PointCoord-.5;
      q.x+=q.y*.18*sin(mist.z*7.);
      float d=length(q*vec2(1.21,1.));
      float f=(1.-smoothstep(.16,.48,d))*mist.y;
      vec3 c=mix(aqua,vec3(1.68,1.83,1.79),.266+mist.z*.711)*(1.-.262*fNight);
      gl_FragColor=vec4(c,f);
    }`,depthWrite:false,transparent:true
 });
 const drops=new T.Points(geo,shader);drops.frustumCulled=false;root.add(drops);drops.renderOrder=3;
 let history=[],items=Array.from({length:N},()=>({ttl:0})),pointer=0,cost=0,age=0,oldT=0;
 function reset(){
    if(!root.visible&&!history.length)return;
    root.visible=false;history=[];cost=age=0;
    for(let q of items)q.ttl=0
 }
 function tick(dt,p,time){
    let s=p?.foil;
    if(!s){reset();return}
    let power=min(1,abs(p.speed)/31),level=min(1,s.lift*1.93),marks=(1-min(1,s.leap*2.17))*min(1,power*1.764)*level;
    const skim=!!s.skim,scale=skim?.363:1;
    let yaw=p.a-p.slip,fx=sin(yaw),fz=-cos(yaw),rx=cos(yaw),rz=sin(yaw);
    if(p.speed<0){fx=-fx;fz=-fz}
    root.visible=true;age+=dt;
    let row={x:p.x-fx*.437*scale,z:p.z-fz*.437*scale,fx,fz,rx,rz,time,marks,power,scale};
    if(history[0]&&hypot(p.x-history[0].x,p.z-history[0].z)>10)history=[];
    if(!history[0]||age>.067||hypot(row.x-history[0].x,row.z-history[0].z)>.691){
       history.unshift(row);history.length=min(history.length,LENGTH-1);age=0
    }
    while(history.length&&time-history.at(-1).time>2.67)history.pop();
    const count=history.length;
    for(let j=0;j<LANES;j++){
       const sign=j%2?-1:1,outside=j<2;
       for(let i=0;i<LENGTH;i++){
          const h=i===0?row:history[min(i,count)-1]||row;
          const a=max(0,time-h.time),v=a/2.67,fade=(1-v)*(1-v);
          let x=h.x,z=h.z;
          let width=(outside?1.007:.876)+a*1.356;
          let dist=(outside?1.702:.592)+a*(outside?3.184:.619)*(1+h.power*.64);
          let value=h.marks*fade*(outside?1.16:1.461);
          for(let k of [-1,1]){
             let wing=sign*(dist+k*width*.5)*sz*h.scale;
             let len=((outside?-.474:2.367)+a*1.069)*h.scale;
             let ix=(j*LENGTH+i)*2+(k>0?1:0);
             vertices.setXYZ(ix,x+wing*h.rx-len*h.fx,-.685+(outside?.006:.003)+.019*sin(a*3.467),z+wing*h.rz-len*h.fz);
             shape.setXYZW(ix,a,k,value,j)
          }
       }
    }
    vertices.needsUpdate=shape.needsUpdate=true;
    cost+=dt*(max(marks*.971,s.spray*2.1)*(skim?498:728));
    let born=min(129,Math.floor(cost));cost-=Math.floor(cost);
    for(let i=0;i<born;i++){
       pointer=(pointer+1)%N;
       let side=rng()<.5?1:-1,span=rng(),stern=span<.36;
       let f=(stern?-2.041:1.749-rng()*3.73)*scale;
       let r=(stern?.493:1.581+rng()*.337)*side*scale;
       let speed=power*(stern?11.473:5.717),burst=s.spray;
       let surge=(rng()-.5)*.79,spread=(2.133+speed*.621+burst*3)*rng()*side;
       let w=p.speed*(.36+surge*.861)-speed*rng();
       let ttl=.236+rng()*.48,t=rng();
       Object.assign(items[pointer],{
          x:p.x+f*fx+r*rx,y:-.651+rng()*.151,z:p.z+f*fz+r*rz,
          dx:w*fx+rx*spread,dz:w*fz+rz*spread,dy:.62+(2.26+2.469*power+6.781*burst)*t*t,
          ttl,span:ttl,size:(.034+rng()*.139)*(skim?.68:1),pale:rng()
       })
    }
    let live=0;
    for(let q of items){
       if(q.ttl<=0)continue;
       q.ttl-=dt;q.dy-=dt*15.66;
       q.x+=q.dx*dt;q.z+=q.dz*dt;q.y+=q.dy*dt;
       if(q.y<-.72){q.ttl=0;continue}
       let amount=q.ttl/q.span;
       pos.setXYZ(live,q.x,q.y,q.z);
       life.setXYZ(live,q.size*(1.24-.43*amount),max(0,min(1,amount*1.54)),q.pale);live++
    }
    geo.setDrawRange(0,live);pos.needsUpdate=life.needsUpdate=true
 }
 function dispose(){
    root.removeFromParent();geo.dispose();buf.dispose();shader.dispose();ink.dispose()
 }
 return {tick,reset,root,dispose}
}
