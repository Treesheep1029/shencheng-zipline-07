import {bellScene} from './bellart';
import {windHarbor} from './windharbor';
import {starpath} from './pathlight';
import {tideArt} from './streamers';
import {hillPitch} from './estuary';
import {GATE} from './county';
import {bridge,surface,crown,crossfall,QUAY,BANK} from './topo';
import {gateAt,gateHeight} from './gates';
import * as T from 'three';
import {Batch,flat,random,clamp} from './scenery';
import {halo,ellipse,TAU,mat} from './atelier';
import {along,lengthOf} from './routing';
import {U} from './look';
import {visual} from './ink';
import {kitten} from './whiskers';
import {cats,tapes,photos,thermals,stores,flatPin} from './atlas';
import {point,eventPins} from './events';
import {tapeObject,cityCat,courierDrone} from './objects';
const {sin,cos,atan2,abs,hypot,PI}=Math;
const spanHeight=q=>q.x>BANK&&q.x<QUAY&&bridge(q.z)?crown(q.x):0;
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const gold=0xffc739,lemon=0xffee81,blue=0x48ffef,poppy=0xff415d,cream=0xfff7dc,grape=0xd56cff;
const fresnelV=`varying vec2 tc;void main(){tc=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const material=(color,glsl,fac=1)=>new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{u:U.fTime,ink:{value:new T.Color(color)},alpha:{value:fac}},
    vertexShader:fresnelV,
    fragmentShader:`varying vec2 tc; uniform vec3 ink; uniform float u,alpha;
      void main(){vec2 q=(tc-.5)*2.;float t=u;`+glsl+`}`
});
const ringGL=`
    float r=length(q);
    if(r>1. || r<.6)discard;
    float a=atan(q.y,q.x)*.159154943+.5;
    float spin=fract(a*3.-t*.16);
    float pix=max(.002,fwidth(r)*.77);
    float stripe=1.-smoothstep(.013,.013+pix,abs(r-.84));
    float rim=1.-smoothstep(.009,.009+pix,abs(r-.873));
    float index=1.-smoothstep(.0023,.0023+pix,abs(r-.939));
    float dash=smoothstep(.34,.35,fract(a*52.+t*.56))*step(.893,r)*step(r,.92);
    float halo=exp(-abs(r-.854)*24.);
    float side=step(.32,spin)*step(.946,r)*step(r,.963);
    float tri=1.-smoothstep(.085,.086+pix,abs(fract(a*12.-.5)-.5)+abs(r-.799)*1.15);
    tri*=1.-smoothstep(.79,.83,r);
    float strength=stripe+.84*rim+.68*dash+.26*index+.78*side+.94*tri;
    float v=strength+.74*halo;
    vec3 col=mix(ink,vec3(1.5,1.16,.68),rim*.84)*(.9+min(1.,v)*1.27);
    gl_FragColor=vec4(col,clamp(v,0.,1.)*alpha);`;
const bandGL=`
    float j=tc.y,edge=1.-smoothstep(.0,1.,j);
    float spark=step(.983,fract(j*7.-t*1.21))*edge;
    float line=step(.963,fract(tc.x*21.+t*.34))*.16;
    float rim=(1.-smoothstep(.0,.037,j));
    float a=spark*.31+line*edge+.43*edge*edge+rim;
    gl_FragColor=vec4(ink*1.63,a*alpha);`;
const windGL=`
    float h=tc.y,x=tc.x;
    float f=fract(h*8.0-1.02*t);
    float rim=step(.958,f)*.23*step(.16,fract(x*8.+t));
    float spiral=smoothstep(.81,1.,fract(h*7.+x*3.-t*1.54))*.161;
    float streak=1.-smoothstep(.01,.042,abs(fract(x*22.+h*1.55-t*.28)-.5));
    float taper=(1.-smoothstep(.77,1.,h))*(.4+.6*smoothstep(.0,.11,h));
    float strip=exp(-17.*h);
    float opacity=(strip*1.25+rim+spiral+.056+.33*streak*smoothstep(.61,.99,fract(h*6.+x*16.-t*1.78)))*taper;
    gl_FragColor=vec4(ink*1.72,alpha*opacity);`;
function gate(){
   let o=new T.Mesh(new T.PlaneGeometry(2,2),material(gold,ringGL));
   o.renderOrder=4;return o
}
function compass(color,width,height){
   let b=new Batch();
   for(let sign of [-1,1])b.face([0,.06*height,0],[width*.51*sign,height*.81,0],[width*.51*sign,height,0],[0,.27*height,0],color);
   return b.mesh(mat.lamp,false)
}
const softDisc=(c=0x77ecf2,w=1)=>new T.Mesh(new T.PlaneGeometry(2,2),material(c,`
   float r=length(q);
   if(r>1.) discard;
   float rim=(1.-smoothstep(.013,.019,abs(r-.87)))+.42*(1.-smoothstep(.004,.009,abs(r-.93)));
   float arc=step(.7,fract(atan(q.x,q.y)*.477+t*.27))*step(r,.80)*step(.76,r);
   float a=.049+.18*smoothstep(.52,.83,r);
   gl_FragColor=vec4(ink*1.81,(1.-smoothstep(.89,1.,r))*(a+rim+arc)*alpha);`,w));
const marker=()=>{
   const o=new T.Group();
   const m=softDisc(gold),b=new T.Mesh(new T.CylinderGeometry(1.02,1,1,56,1,true),material(gold,bandGL));
   m.rotation.x=-PI/2;b.position.y=.51;o.add(m,b);
   const h=compass(gold,1.61,1.06);o.add(h);
   return {mesh:o,m,b,h}
};
const orbitRing=softDisc(blue);
function air(){
   let o=new T.Group();
   const b=new T.Mesh(new T.CylinderGeometry(6.85,5.43,1,58,1,true),material(blue,windGL));
   o.add(b);
   let m=orbitRing.clone();m.rotation.x=-PI/2;o.add(m);m.scale.setScalar(6.36);
   const raw=new Batch();
   for(let j=0;j<9;j++){
      let theta=j*TAU/9;
      for(let side of [-1,1]){
         const pt=(a,h)=>[5.34*sin(theta+a*side),h,5.34*cos(theta+a*side)];
         raw.face(pt(.0,1.63),pt(.174,.79),pt(.174,1.11),pt(0,1.95),blue)
      }
   }
   let turn=raw.mesh(mat.lamp,false);o.add(turn);
   return {o,b,m,turn}
}
function chips(){
   let b=new Batch();
   b.face([-1.18,.05,1.02],[0,.05,-.341],[0,.05,-1.08],[-1.18,.05,.34],lemon);
   b.face([1.18,.05,1.02],[0,.05,-.341],[0,.05,-1.08],[1.18,.05,.34],lemon);
   const geo=b.mesh().geometry;
   const obj=new T.InstancedMesh(geo,mat.lamp,40);
   obj.frustumCulled=false;obj.count=0;obj.userData.noMirror=true;
   let loc=new T.Object3D();
   const tick=(s,t,route,player,race)=>{
     obj.count=0;
     if(route.length<2)return;
     let market=s.kind==='market';
     let max=Math.min(162,lengthOf(route)-(market?.782:1.26)),start=market?.548+t*1.226%1.683:4.9+t*2.31%4;
     if(max<start)return;
     for(let a=start;a<max&&obj.count<40;a+=market?1.683:race?7.84:5.86){
        let q=along(route,a);
        if(q.a==null)continue;
        let h=.13;
        if(race||player.deck?.y>.19){
           let v=route[0],f=a;
           for(let i=1;i<route.length;i++){
             let w=route[i],l=dist(v,w);
             if(l>=f&&l>.01){h+=Math.max(0,(v.y||0)+((w.y||0)-(v.y||0))*f/l);break}
             f-=l;v=w
           }
        }
        if(player.foil&&q.x>BANK&&q.x<QUAY)h=Math.max(-.47,.17-.14*Math.min(q.x-BANK,QUAY-q.x));
        const lift=player.foil?0:spanHeight(q);loc.position.set(q.x,h+.041+lift,q.z);loc.rotation.set(0,-q.a,lift?Math.atan(crossfall(q.x)):0,'ZYX');
        if(q.z<GATE){
           let y=player.foil?-.513:surface(q),r=player.foil?0:hillPitch(q.x,q.z,q.a);
           loc.position.y=Math.max(-.52,y+.171);loc.rotation.set(Math.atan(r),-q.a,0,'YXZ')
        }
        loc.scale.setScalar(market?.384+.039*sin(a*1.14-t*3.21):race?1.28:.92+.13*sin(a*.54-t*4.33));
        loc.updateMatrix();
        obj.setMatrixAt(obj.count,loc.matrix);
        obj.count++
     }
     obj.instanceMatrix.needsUpdate=true
   };
   return {obj,tick}
}
function sparks(scene){
   let n=0,stamp=new T.Object3D(),rand=random(71841);
   const count=348,arr=Array.from({length:count},()=>({life:0}));
   const sparkle=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),count);
   sparkle.frustumCulled=false;sparkle.count=0;sparkle.userData.noMirror=true;scene.add(sparkle);
   const hues={cat:[0xffce88,0xff8398],tape:[0xff4085,0xffa193],stage:[0x59ffff,0xffb954],photo:[0x53ffff,0xbffcff],story:[0xffdf53,0xff773d],wind:[0x5dfff6,0xc6ffff],skid:[0xffab24,0xff651d]};
   function add(x,y,z,vx,vy,vz,color,r,life,type=0){
      let v=arr[n++%count];Object.assign(v,{x,y,z,vx,vy,vz,color,r,total:life,life,type})
   }
   function burst(x,y,z,kind='story'){
      let colors=hues[kind]||hues.story;
      for(let j=0;j<41;j++){
        let a=rand()*TAU,r=1.54+rand()*8.3;
        let c=new T.Color(j%5?colors[j%2]:0xfff6d7).multiplyScalar(2.4);
        let edge=kind==='story'?1.74:.54;
        add(x+edge*cos(a),y,z+edge*sin(a),r*cos(a),rand()*8+1,r*sin(a),c,.042+rand()*.084,.43+rand()*.91)
      }
   }
   function tick(dt,g){
      const p=g.p,go=g.onFoot?(p.gliding||p.hooked||p.burst>.05):g.boosted||g.sliding;
      if(go&&abs(p.speed)>9){
         let c=g.onFoot?U.fFeather.value:(g.boosted?new T.Color(blue):new T.Color(0xff9325));
         for(let j=0;j<2;j++){
            const side=(j*2-1)*(g.onFoot?p.gliding?3.3:.52:.84);
            let z=g.onFoot?.53:1.56;
            let x=p.x-sin(p.a)*z+side*cos(p.a),u=p.z+cos(p.a)*z+sin(p.a)*side;
            let h=g.y+(g.onFoot?1.08+rand()*.76:.25);
            add(x,h,u,-4*sin(p.a),g.onFoot?-1:rand()*2.44,4*cos(p.a),c,.028+rand()*.056,.21+rand()*.41,1)
         }
      }
      sparkle.count=0;
      for(let v of arr)if(v.life>0){
        v.life-=dt;
        if(v.life<=0)continue;
        let age=v.life/v.total;
        v.x+=v.vx*dt;v.y+=v.vy*dt;v.z+=v.vz*dt;v.vy-=dt*(v.type?3:11);
        let size=v.r*Math.pow(age,.51);
        stamp.position.set(v.x,v.y,v.z);stamp.scale.set(size,size*2.91,size);
        stamp.rotation.set(age*8+v.vx,age*6,age*5+v.vz);stamp.updateMatrix();
        sparkle.setMatrixAt(sparkle.count,stamp.matrix);sparkle.setColorAt(sparkle.count++,v.color)
      }
      if(sparkle.count){sparkle.instanceMatrix.needsUpdate=true;sparkle.instanceColor.needsUpdate=true}
   }
   return {burst,tick,sparkle}
}
function badge(kind){
  const b=new Batch(),out=kind==='camera'?blue:kind==='cat'?apricot:kind==='hunt'?gold:kind==='garage'?0xff7140:0x56ffe4;
  if(kind==='camera'){
    for(let k of [-1,1]){
       b.box(0,k*.33,0,.94,.076,.078,out);b.box(k*.46,0,0,.069,.711,.079,out)
    }
    b.box(0,.401,0,.41,.159,.087,out);halo(b,0,0,0,.196,.044,out,16,'z')
  }else if(kind==='cat'){
    for(let i=-1;i<=1;i++)ellipse(b,i*.238,.116+.164*(i===0),0,.104,.137,.084,out,7,5);
    ellipse(b,0,-.148,0,.269,.189,.116,out)
  }else if(kind==='garage'){
    b.rod(-.39,-.39,0,.265,.265,0,.087,.09,out);
    halo(b,.264,.264,0,.133,.032,out,9,'z')
  }else{
    for(let i=-2;i<=2;i++)b.box(i*.18,.04,0,.109,[.415,.785,1.09,.841,.47][i+2],.078,out)
  }
  return b.mesh(mat.lamp,false)
}
const apricot=0xff975e;
function totem(){
 let box=new Batch();
 for(let i=-1;i<=1;i+=2)box.box(i*4.76,2.12,0,.26,4.24,.27,gold);
 box.box(0,4.26,0,9.7,.15,.19,lemon);
 for(let j=-6;j<=6;j++)box.box(j*.66,4.53,0,.53,j%2?.42:.21,.25,cream);
 let panel=box.mesh(mat.lamp,false);
 return panel
}
function houseKey(layer){
   const root=new T.Group(),b=new Batch(),fob=new T.Group();
   const glint=0xffca69;
   halo(b,0,.21,0,.366,.064,glint,28,'z');
   for(let s of [-1,1]){
      b.rod(0,.414,0,.226*s,.221,0,.033,.033,cream,7);
      b.box(.154*s,.156,0,.047,.229,.067,cream)
   }
   b.box(0,.051,0,.337,.038,.061,cream);
   b.box(0,-.584,0,.131,.831,.099,glint);
   b.box(.111,-.93,0,.26,.103,.1,glint);
   b.box(.087,-.715,0,.191,.095,.1,glint);
   fob.add(b.mesh(mat.lamp,false));
   let disc=softDisc(glint,.817);disc.rotation.x=-PI/2;disc.scale.setScalar(1.424);
   root.add(fob,disc);root.position.set(flatPin.x,flatPin.y+.049,flatPin.z);layer.add(root);
   return (p,t,d,cam)=>{
      root.visible=!d.run&&hypot(p.x-flatPin.x,p.z-flatPin.z,(p.y||0)-flatPin.y)<66;
      if(root.visible){fob.quaternion.copy(cam.quaternion);fob.rotateZ(-.342+.126*sin(t*2.79));fob.position.y=1.982+.163*sin(t*2.396)}
   }
}
export function signals(scene){
  const layer=new T.Group(),life=new T.Group();layer.userData.noMirror=true;
  scene.add(layer,life);
  const bell=bellScene(scene,layer,gate);
  const airpost=windHarbor(scene,layer,gate),constellation=starpath(layer),tides=tideArt(layer),spark=sparks(layer),mask=marker(),flags=chips(),drone=courierDrone();
  const wind=thermals.map(p=>{let a=air();a.o.position.set(p.x,p.y-.08,p.z);a.b.scale.y=p.h-p.y+.3;a.b.position.y=a.b.scale.y*.5;layer.add(a.o);return a});
  const set=Array.from({length:4},()=>{let r=gate(),b=badge('hunt');layer.add(r,b);return {r,b}});
  const buoys=Array.from({length:4},()=>{let a=totem();layer.add(a);return a});
  layer.add(mask.mesh,flags.obj,drone.mesh);
  const fixtures=[],home=houseKey(layer);
  for(let p of [...tapes,...cats,...photos,...stores]){
     const m=p.kind==='cat'?cityCat(p):null;
     const symbol=p.kind==='tape'?tapeObject():badge(p.kind==='cat'?'cat':p.kind==='photo'?'camera':'garage');
     const b=new T.Group();b.add(symbol);
     let ring=softDisc(p.kind==='cat'?apricot:p.kind==='tape'?0xff356a:blue,.71);
     ring.rotation.x=-PI/2;b.add(ring);ring.scale.setScalar(p.kind==='cat'?.67:p.kind==='photo'?2.24:1.34);
     b.position.set(p.x,p.y,p.z);layer.add(b);
     if(m)life.add(m.mesh);
     if(p.kind==='tape')ring.position.y=-1.34;
     fixtures.push({p,b,m,symbol,ring})
  }
  const raw=new T.Color();
  function frame(g,d,dt,photo=false){
    const p=g.p,t=g.time,cam=g.cam;
    airpost.frame(g,d,photo);bell.draw(g,d.step?.bell,photo);
    layer.visible=!photo;life.visible=true;home(p,t,d,cam);
    for(let {p:o,b,m,symbol,ring} of fixtures){
       let l=dist(o,p),cat=!!m;
       let near=l<(cat?54:o.kind==='tape'?126:69);
       if(m){
          m.mesh.visible=near;
          if(near)m.tick(t,p,l<8);
          const close=near&&hypot(l,g.y-o.y)<(m.cat?16:12.6);
          if(close){
             let color=g.book.save.home.collars[o.index];
             if(!m.cat){
                m.cat=kitten(o.index,color);life.add(m.cat.root);m.color=color;
                m.cat.root.position.set(o.x,o.y-.03,o.z)
             }
             if(color!==m.color){m.cat.dye(color);m.color=color}
             m.mesh.visible=false;m.cat.root.visible=true;m.cat.root.rotation.y=m.mesh.rotation.y+PI;
             m.cat.pose(t,{rest:.971,look:clamp(atan2(g.y+.941-o.y,l),-.213,.446),tilt:sin(o.index+1.734*t)*.113})
          }else if(m.cat){
             m.cat.root.visible=false;
             if(l>77){m.cat.dispose();m.cat=null}
          }
       }
       b.visible=near&&!o.done&&!photo&&!g.skyway.s&&!g.storm.s&&!g.theatre.s;
       if(!b.visible)continue;
       let size=clamp(l*.05,1,2.69);
       symbol.scale.setScalar((cat?.34:o.kind==='photo'?.82:1.04)*size);
       symbol.position.y=(cat?1.42:o.kind==='photo'?1.92:o.kind==='garage'?4.41:.17)+.138*sin(t*3.75+o.index);
       if(o.kind==='tape'){
          symbol.rotation.y=t*1.95+o.index;symbol.rotation.z=.14*sin(t*1.85);symbol.children[2].rotation.z=-t;
       }else symbol.quaternion.copy(cam.quaternion);
       ring.rotation.z=t*.94
    }
    if(photo)return;
    const q=d.goal,j=d.job;let r=g.onFoot,power=g.onFoot?clamp((p.speed-32)/21,0,.61):clamp((p.speed-33)/17,0,.65);
    U.fEnergy.value=g.book.save.settings.soften?0:Math.max(power,r?clamp((p.burst||0)*3.17,0,1):g.boosted?.78:0);
    U.fMove.value.set(p.x,g.y,p.z,p.speed);
    spark.tick(dt,g);
    for(let i=0;i<wind.length;i++){
      let item=wind[i],o=thermals[i];
      item.o.visible=!d.step?.bell&&!g.plane.s&&!g.skyway.s&&!g.storm.s&&!g.theatre.s&&(dist(p,o)<150||d.mark?.id===o.id||d.lift===o)&&(j?.kind!=='lift'||i===0);
      if(item.o.visible){
         item.b.material.uniforms.alpha.value=(d.lift===o||j?.kind==='lift'||d.mark?.id===o.id)?.76:!r?.12:.35;
         item.turn.rotation.y=t*.64;
         item.turn.position.y=.67+.66*sin(t*3.68)
      }
    }
    mask.mesh.visible=false;
    drone.mesh.visible=!!d.drone;
    if(d.drone)drone.show(d.drone,t);
    for(let a of set){a.r.visible=a.b.visible=false}
    for(let v of buoys)v.visible=false;
    flags.obj.visible=false;
    tides.update(g,d,dt);constellation.tick(g,d);
    if(!q||g.plane.s||j?.kind==='airpass')return;
    if(!j?.rally&&(!r||g.cycle.s||q.kind==='market'&&!p.air)&&d.path.length>1&&g.book.save.settings.guidance){
       flags.obj.visible=true;
       flags.tick(q,t,d.path,p,j?.kind==='circuit')
    }
    if(j?.marine||j?.kind==='pedal'||j?.kind==='taxi')return;
    if((j?.kind==='route'&&j.move!=='car'||j?.kind==='lift')&&(r||!j.relay)){
       for(let i=0;i<d.arcs.length;i++){
          let o=d.arcs[i],gn=set[i].r;
          let {angle:theta,radius}=gateAt(d.step,j,d.step.index+i);
          if(dist(o,p)>481)continue;
          gn.visible=true;gn.material.uniforms.ink.value.set(i?blue:gold);
          gn.material.uniforms.alpha.value=(i?.47:1)*clamp(dist(o,p)*.083,.27,1);
          gn.scale.setScalar(radius);
          let h=gateHeight(o,j,g.y);
          gn.position.set(o.x,h,o.z);gn.rotation.order='YXZ';
          gn.rotation.set(j.kind==='lift'?-PI*.5:0,-theta,0);
          if(j.kind!=='lift'&&Math.abs(cos(theta-atan2(o.x-p.x,p.z-o.z)))<.32)gn.quaternion.copy(cam.quaternion)
       }
       return
    }
    if(j?.kind==='route'&&j.move==='car'||j?.relay&&!r){
       let a=d.arcs;
       for(let i=0;i<a.length;i++){
          let v=buoys[i],o=a[i],last=i?a[i-1]:d.step.points[d.step.index-1]||d.step.start,next=a[i+1]||o;
          if(dist(o,p)>241)continue;
          v.visible=true;v.position.set(o.x,.18+spanHeight(o),o.z);
          v.rotation.y=-atan2(o.x-last.x,last.z-o.z);
          v.scale.set(i?.99:1.32,1.14,1)
       }
    }
    if(j?.kind==='hunt'){
       for(let i=0;i<d.arcs.length;i++){
         let o=d.arcs[i],b=set[i].b;
         b.visible=true;b.position.set(o.x,o.y+1.61+sin(t*4)*.39,o.z);b.scale.setScalar(1.41);b.quaternion.copy(cam.quaternion)
       }
    }
    if(j?.kind==='circuit'||j?.kind==='follow')return;
    if(dist(p,q)>440)return;
    let color=!j&&q.kind!=='market'?blue:gold,scale=q.kind==='market'?.855:clamp(q.r||5.5,2.7,9.1);
    if(j?.kind==='route')scale=6.37;
    mask.mesh.visible=true;mask.mesh.position.set(q.x,['signal','hunt'].includes(j?.kind)||j?.kind==='route'&&j.move==='car'?.142+spanHeight(q):Math.max(.136+spanHeight(q),q.y||0),q.z);
    const close=clamp((dist(q,p)-scale*.74)/(scale*1.27),0,1);
    if(j?.kind==='visit'||j?.kind==='photo'||j?.kind==='perch'||!j)scale=Math.min(scale,3.14);
    mask.m.scale.setScalar(scale);
    mask.m.material.uniforms.alpha.value=clamp(.06+.75*close,.06,.81);
    mask.b.material.uniforms.alpha.value=close*(q.kind==='market'?.376:.84);
    mask.b.visible=close>.026;
    const h=clamp(scale*.855,1.83,6.17);mask.b.scale.set(scale*.866,h,scale*.866);mask.b.position.y=h*.5;
    for(let item of [mask.m,mask.b])item.material.uniforms.ink.value.set(color);
    let v=mask.h;v.visible=dist(p,q)>5.11&&close>.44;
    v.position.y=h+.24+sin(t*3.73)*.29;
    v.quaternion.copy(cam.quaternion);
    v.scale.setScalar(clamp(dist(q,p)*.034,1,4.51))
  }
  return {frame,airpost,flare:tides.flare,burst:spark.burst,layer,life,hide(){bell.root.visible=false;airpost.root.visible=false;layer.visible=false;life.visible=false;U.fEnergy.value=0}}
}
