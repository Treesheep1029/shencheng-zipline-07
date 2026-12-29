import * as T from 'three';
import {Batch,random,flat} from './scenery';
import {mat} from './atelier';
import {unitAt} from './regatta';
import {wakePainter} from './foam';
import {U} from './look';
const {PI,min,max,sin,cos,atan2,abs,hypot}=Math;
const tau=PI*2;
const colors=[0x39eafb,0xffbf31,0xff5485,0xf7ffed];
const hot=(col,m=1.61)=>new T.Color(col).multiplyScalar(m);
function edge(batch,x,y,z,w,d,col,a=0,b=PI*2,s=36){
 for(let i=0;i<s;i++){
   let pt=(f,r)=>[x+r*cos(f),y+r*sin(f),z],u=a+(b-a)*(i/s),v=u+(b-a)/s;
   batch.face(pt(u,w),pt(v,w),pt(v,w+d),pt(u,w+d),col)
 }
}
function glyph(mark){
 let b=new Batch(),c=colors[mark],l=hot(c),cream=0xfffce3;
 if(mark===1){
   for(let i of [-1,1]){
      let tip=[i*2.34,1.14,-.19],pin=[0,.121,.03],rear=[i*.55,-.284,-.336],back=[i*1.615,.022,-.632];
      b.face(tip,pin,rear,null,hot(0xffbc2c,1.19));
      b.face(tip,rear,back,null,hot(0xff6134));
      b.face(pin,tip,[1.172*i,.763,-.31],null,hot(cream));
      b.face(rear,[0,-.54,-.97],[i*.353,-.092,.17],null,hot(0xe97222));
      b.face([0,.28,.21],[i*.411,-.337,-.131],[0,-.576,.57],null,hot(i>0?0xffbc34:0xffeb77));
      b.face([0,.28,.21],[i*.411,-.337,-.131],pin,null,hot(0xff9a23))
   }
 }else if(mark===2){
   b.face([-.554,.33,0],[.511,.971,0],[.511,-.971,0],[-.554,-.33,0],cream);
   b.box(-.569,0,0,.519,.72,.2,l);
   for(let i=0;i<3;i++)edge(b,.194,0,0,.863+i*.427,.185,i%2?l:cream,-.89,.89,15);
   edge(b,0,0,-.22,2.185,.063,l)
 }else if(mark===3){
   for(let i=-5;i<=5;i++)for(let j=0;j<3;j++){
      let h=sin(i*.84)*.243;
      b.box(i*.407,h+j*.408,.176*cos(i*.88),.412,.412,.119,(j+i)%2?0x152543:hot(cream))
   }
 }else{
    for(let i of [-1,1])b.face([0,-.604,0],[i*1.29,.47,0],[i*1.29,.944,0],[0,.103,0],hot(0x85faf9));
    edge(b,0,0,-.118,1.626,.094,l)
 }
 return b.mesh(flat,false)
}
function post(mark){
 let b=new Batch(),a=colors[mark],c=hot(a,1.53),dark=0x15234c,white=hot(0xfefce3);
 for(let i of [-1,1]){
   let x=i*10.584;
   const pole=(y,h,r,q,col)=>b.rod(x,y,0,x,y+h,0,r,q,col,10);
   pole(-.29,.63,.76,.74,dark);pole(.29,.33,.762,.54,c);pole(.62,.356,.551,.374,white);
   pole(.973,2.74,.272,.146,c);pole(1.14,.22,.265,.265,dark);
   pole(3.682,.27,.369,.35,dark);pole(3.952,.344,.334,.261,white);
   b.face([x,3.647,0],[x,2.091,0],[x+i*1.61,2.473,.531],[x+i*2.349,3.43,.72],c);
   for(let j=0;j<2;j++){
      const p=j*.617;
      b.face([x-p*i,1.73,0],[x-(p+.477)*i,1.276,0],[x-(p+.477)*i,.937,0],[x-p*i,1.32,0],white)
   }
 }
 return b.mesh(flat,false)
}
const visorGeo=new T.PlaneGeometry(22.86,9.75);
function visor(){
 let mx=new T.ShaderMaterial({
    side:T.DoubleSide,depthWrite:false,transparent:true,
    uniforms:{fTime:U.fTime,tint:{value:new T.Color(colors[0])},strength:{value:1}},
    vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 st;uniform float fTime,strength;uniform vec3 tint;
    void main(){
       vec2 q=vec2(st.x*2.-1.,st.y*1.1);
       float x=abs(q.x),r=length(q),f=fract(atan(q.y,x)*5.1-fTime*.794);
       float rim=abs(r-.946),dash=abs(r-.896);
       float pix=max(fwidth(r)*.65,.001);
       if(r>1.)discard;
       float white=1.-smoothstep(.006,.006+pix,rim);
       float stripe=(1.-smoothstep(.014,.014+pix,dash))*step(.25,f);
       float edge=exp(-25.*rim);
       float dots=step(.65,fract(q.y*34.-fTime*2.61));
       float fade=smoothstep(.49,.961,r)*.136*(.45+.55*dots)+exp(-20.*q.y)*.45;
       gl_FragColor=vec4(tint*(1.237+.91*stripe+.27*f)+white*.683,(white*.81+stripe*.63+edge*.687+fade)*strength);
    }`
 });
 const o=new T.Mesh(visorGeo,mx);o.renderOrder=4;o.position.y=4.874;
 return o
}
function makeGates(parent){
  let shapes=colors.map((_,i)=>({h:glyph(i),b:post(i)}));
  let slots=Array.from({length:4},(_,i)=>{
     let root=new T.Group(),canvas=visor();
     let kit=shapes.map(sh=>{
        let icon=sh.h.clone(),mark=sh.b.clone();root.add(icon,mark);
        return {icon,mark}
     });
     root.add(canvas);parent.add(root);
     return {root,kit,canvas}
  });
  return (d,p,t)=>{
     for(let [i,o] of slots.entries()){
        let dest=d.arcs[i];
        let l=dest&&hypot(dest.x-p.x,dest.z-p.z);
        o.root.visible=!!dest&&l<321;
        if(!o.root.visible)continue;
        let mark=dest.order===d.step.points.length-1?3:dest.mark;
        for(let [j,h] of o.kit.entries())h.mark.visible=h.icon.visible=j===mark;
        let bump=.141*sin(t*2.62+dest.order*1.28);
        o.root.position.set(dest.x,-.727+bump*.35,dest.z);
        let a=-dest.a;
        if(!i&&l>10.6&&abs(cos(a+atan2(dest.x-p.x,p.z-dest.z)))<.42)a=-atan2(dest.x-p.x,p.z-dest.z);
        o.root.rotation.y=a;
        const {icon}=o.kit[mark];
        icon.position.set(0,mark===1?3.41+bump:4.74+bump,0);
        icon.rotation.set(mark===1?.216*sin(t*3.5):0,.244*sin(t*3.36),.066*cos(t*1.74));
        icon.scale.setScalar(i?.98:1.181+.077*sin(t*4));
        let q=o.canvas.material.uniforms;
        q.tint.value.set(colors[mark]);q.strength.value=i?.32:1
     }
  }
}

// Streamlined time-trial pace boats. These are visible projections and never
// apply collision impulses to the player's hull.
function escort(col,index){
 let body=new Batch(),lit=new Batch(),navy=0x1c2142,steel=0x979fbb,w=0xfaf0d2;
 for(let side of [-1,1]){
    let panels=[[-3.24,.462,.61],[-2.284,1.132,.64],[-.713,1.257,.643],[.364,1.533,.741],[1.368,1.525,.651],[2.334,1.317,.451]];
    for(let j=0;j<panels.length-1;j++){
       let s=panels[j],v=panels[j+1];
       const p=(a,dx=0,h=0)=>[side*(a[1]+dx),a[2]+h,a[0]];
       const c=(a,h=0)=>[0,a[2]+h,a[0]];
       body.face(p(s),p(v),p(v,-.124,-.564),p(s,-.124,-.564),j===2?navy:col);
       body.face(p(s),p(v),c(v,.103),c(s,.103),j===1?w:col);
       body.face(p(s,-.124,-.564),p(v,-.124,-.564),c(v,-1.09),c(s,-1.09),navy);
       lit.face(p(s,.014,-.139),p(v,.014,-.139),p(v,.005,-.226),p(s,.005,-.226),hot(j%2?col:w));
    }
    for(let j=0;j<4;j++){
       let z=.19+j*.179;
       lit.face([side*1.55,.58,z],[side*1.55,.58,z+.08],[side*1.46,.27,z+.22],[side*1.46,.27,z+.14],hot(w))
    }
    const pts=[[-1.68,.67,.556],[-.38,1.472,.426],[.71,1.595,.54],[1.79,.539,.687]];
    for(let i=0;i<3;i++){
       let a=pts[i],c=pts[i+1];
       body.face([0,a[1],a[0]],[side*a[2],a[1]-.124,a[0]],[side*c[2],c[1]-.124,c[0]],[0,c[1],c[0]],i===1?col:0x343960);
       body.face([side*a[2],a[1]-.124,a[0]],[side*c[2],c[1]-.124,c[0]],[side*.772,.55,c[0]],[side*.772,.55,a[0]],side>0?0x524484:0x342550)
    }
    body.face([side*.856,.419,.772],[side*1.088,1.961,1.986],[side*1.087,2.01,2.48],[side*.881,.346,2.139],col);
    body.rod(side*.654,.371,1.99,side*.654,.35,2.516,.388,.274,navy,12);
    lit.rod(side*.654,.341,2.495,side*.654,.225,3.886,.23,.056,hot(col),9);
    lit.box(side*1.028,.543,2.305,.449,.108,.169,w)
 }
 body.box(0,.25,1.835,2.439,.536,.958,navy);
 body.box(0,.374,-1.987,.861,.548,2.336,col);
 body.box(0,.724,.48,1.689,.424,1.879,steel);
 lit.box(0,1.523,.188,.73,.134,.123,hot(w));
 const root=new T.Group();
 root.add(body.mesh(mat.silk,false),lit.mesh(mat.lamp,false));
 const banner=new Batch();
 for(let j=0;j<=index;j++)banner.box((j-index*.5)*.323,2.74,0,.167,.484,.13,hot(col,2.5));
 root.add(banner.mesh(flat,false));return root
}
function comets(layer){
 let rng=random(124),a=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),448);
 a.frustumCulled=false;a.count=0;layer.add(a);
 let page=0,buffer=Array.from({length:448},()=>({time:-10,ttl:0})),stamp=new T.Object3D();
 function flare(q,p,t){
    for(let i=-1;i<2;i++){
       let offset=13*i,forward=39+18*rng(),h=11+14*rng();
       for(let j=0;j<76;j++){
          const l=rng()*2-1,c=1-l*l,u=rng()*tau,v=7+rng()*7;
          let pt=buffer[page++%buffer.length];
          Object.assign(pt,{time:t+.092*abs(i),x:q.x+sin(p.a)*forward+cos(p.a)*offset,y:h,z:q.z-cos(p.a)*forward+sin(p.a)*offset,
             dx:v*c*cos(u),dz:v*c*sin(u),dy:v*l,hue:hot(j%4===0?0xffffd6:colors[abs(q.mark+(j%3===0?1:0))%3],2.49),s:.069+.113*rng(),ttl:.87+.57*rng()})
       }
    }
 }
 function tick(t){
    a.count=0;
    for(let m of buffer){
       let elapsed=t-m.time;
       if(elapsed<0||elapsed>=m.ttl)continue;
       let h=(1-Math.exp(-elapsed*2.46))*.594;
       stamp.position.set(m.x+h*m.dx,m.y+h*m.dy-3.76*elapsed*elapsed,m.z+h*m.dz);
       let scale=m.s*(1-elapsed/m.ttl);
       stamp.scale.set(scale,scale*2.328,scale);stamp.rotation.set(.153*m.dz,0,-.153*m.dx);
       stamp.updateMatrix();a.setMatrixAt(a.count,stamp.matrix);a.setColorAt(a.count,m.hue);a.count++
    }
    if(a.count){a.instanceMatrix.needsUpdate=true;a.instanceColor.needsUpdate=true}
 }
 return {flare,tick}
}
export function tideArt(layer){
   let root=new T.Group();root.visible=false;layer.add(root);
   let buoys,stars,roster=[],oldId=0;
   function update(g,d,dt){
      const o=d.step,e=d.job,p=g.p,t=g.time;
      root.visible=!!e?.marine;
      if(!e?.marine)return;
      if(!buoys){buoys=makeGates(root);stars=comets(root)}
      buoys(d,p,t);stars.tick(t);
      while(roster.length<o.ghostUnits.length){
          let index=roster.length,col=[0xff5853,0xf2ca35,0x9962fa][index];
          let boat=escort(col,index),wash=wakePainter(root,.714,col);
          root.add(boat);roster.push({boat,wash,foil:{lift:1,spray:0,leap:0},slip:0,a:0})
      }
      for(let [i,h] of roster.entries()){
          let u=o.ghostUnits[i],ride=h.boat;
          if(!u||u.at<14||u.at>=e.length||o.id!==oldId){ride.visible=false;h.wash.reset();continue}
          let v=unitAt(e,u.at,i);
          if(hypot(v.x-p.x,v.z-p.z)>158){ride.visible=false;h.wash.reset();continue}
          ride.visible=true;
          h.x=v.x;h.z=v.z;h.foil.leap=v.leap;h.speed=u.v;
          let yaw=atan2(sin(v.a-h.a),cos(v.a-h.a));
          h.a=v.a;
          ride.position.set(v.x,-.674+v.leap+sin(i*1.3+t*3.41)*.061,v.z);
          ride.rotation.set(.061*sin(t*2.37)+.078,-v.a,-.024*sin(t*4.1)-max(-.329,min(.329,yaw*2.37)),'YXZ');
          h.wash.tick(dt,h,t)
      }
      oldId=o.id
   }
   return {update,flare:(...args)=>stars?.flare(...args)}
}
