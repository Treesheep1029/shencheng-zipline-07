import * as T from 'three';
import {Batch} from './scenery';
import {halo,ellipse,TAU,mat} from './atelier';
import {clip} from './aerodynamics';
import {U} from './look';
const {abs,sin,cos,max,min}=Math;
const bronze=0xffbb53,bone=0xfff0ce,ink=0x15203a,iron=0x626c81,shadow=0x262d41,teal=0x58fddd;
const sides=[-1,1];
function ribbon(root,k,mat){
   const length=47,geo=new T.BufferGeometry(),indices=[],f=new Float32Array(length*6),u=new Float32Array(length*4);
   for(let i=0;i<length;i++){
      let j=i*2;
      if(i)indices.push(j-1,j-2,j,j,j+1,j-1);
      u.set([i/(length-1),0,i/(length-1),1],i*4)
   }
   const buffer=new T.BufferAttribute(f,3);buffer.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',buffer);
   geo.setAttribute('uv',new T.BufferAttribute(u,2));geo.setIndex(indices);
   let mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=4;root.add(mesh);
   let last=-1e4;
   const a=new T.Vector3(),b=new T.Vector3();
   function draw(model,t,v){
      let large=k===2||k===-2;
      let fast=clip((v.speed-8)/35,0,1);
      let w=(v.boost?.398:.201)*(large?.537:1);
      let pos=large?2.38:6.889,j=large?3.451:2.247,z=large?4.881:.652;
      let x=k<0?-pos:pos;
      a.set(x-w,j-w*.28,z).applyMatrix4(model.rig.matrixWorld);
      b.set(x+w,j+w*.28,z).applyMatrix4(model.rig.matrixWorld);
      mesh.visible=fast>.01&&(!large||v.boost||v.rollLife>.032||v.speed>42);
      if(t<last||t-last>1.836||v.newTrail){
         for(let i=0;i<length;i++){a.toArray(f,i*6);b.toArray(f,i*6+3)}
         last=t
      }else if(t-last>=.0155){
         f.copyWithin(6,0,length*6-6);last=t
      }
      if(!mesh.visible){
         last=-1e4;return
      }
      a.toArray(f,0);b.toArray(f,3);buffer.needsUpdate=true
   }
   return draw
}
function tailPaint(){
 return new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{power:{value:0},strength:{value:0},hue:{value:new T.Color(0x60eafb)},clock:U.fTime},
    vertexShader:`varying vec2 lane;
     void main(){lane=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float power,strength,clock;uniform vec3 hue;varying vec2 lane;
     void main(){
       float a=abs(lane.y*2.-1.);
       float solid=1.-smoothstep(.2,1.,a+.7*lane.x);
       float tail=(1.-lane.x);float flutter=.83+.17*cos(lane.x*19.6-clock*13.2);
       float opacity=tail*tail*solid*strength*(.7+.494*power);
       vec3 color=mix(hue,vec3(1.,.871,.678),(.18+.61*power)*solid);
       gl_FragColor=vec4(color*(.92+.59*power),min(1.,opacity*flutter));
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
  })
}
function contact(){
 const m=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{h:{value:0},spin:{value:0},rpm:{value:0},night:U.fNight},
    vertexShader:`varying vec2 p;void main(){p=(uv-.5)*vec2(19.,17.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float h,spin,rpm,night;
    void main(){
       vec2 u=vec2(abs(p.x),p.y);
       float soft=.31+.153*h;
       vec2 a=vec2(u.x/1.39,(u.y-.584)/4.38);
       float body=1.-smoothstep(.16,.98+soft,length(a));
       vec2 rotor=u-vec2(4.85,-.62);
       float pair=length(rotor);
       float shade=(1.-smoothstep(.93,2.75+soft,pair))*.436;
       shade+=body*.567+(1.-smoothstep(0.,.947+soft,length(vec2(u.x/4.64,u.y+.61))))*.278;
       float ang=atan(rotor.y,rotor.x);
       float radius=mod(spin*.47+pair*.637,1.);
       float spray=smoothstep(.54,.61,radius)*(1.-smoothstep(.616,.688,radius))*(1.-smoothstep(2.72,4.64,pair));
       spray*=smoothstep(.1,3.2,pair)*rpm*(.51+.49*cos(3.*ang-spin*.146));
       float lens=(1.-smoothstep(.17,1.,length(vec2((u.x-.933)/2.17,(u.y-4.44)/4.24))))*night;
       vec3 c=mix(vec3(.014,.018,.039),vec3(.679,.854,1.),clamp(lens*2.47+spray*1.83,0.,1.));
       float op=(1.-smoothstep(2.4,16.6,h))*min(.68,shade+spray*.318+lens*.415);
       gl_FragColor=vec4(c,op);
       #include <colorspace_fragment>
    }`
 });
 let geo=new T.PlaneGeometry(19,17);geo.rotateX(-Math.PI*.5);
 let mesh=new T.Mesh(geo,m);mesh.renderOrder=3;
 return mesh
}
export function crate(palette=0){
 const b=new Batch(),attach=new Batch();
 const color=[0xe83326,0x1894b4,0xffa123,0x5e43ac,0x239372,0xcb4b78][palette%6];
 b.box(0,.02,0,2.366,1.491,2.168,shadow);
 let yoke=1.408;
 for(let s of sides){
    for(let t of sides){
       b.box(s*1.116,0,t*1.03,.17,1.692,.167,iron);
       b.box(s*1.097,.76,t*1.014,.241,.19,.239,bronze);
       attach.rod(s*1.091,.863,t*1.002,0,yoke,0,.037,.036,ink,5);
       attach.rod(s*1.091,.863,t*1.002,s*.606,1.113,t*.557,.042,.041,bronze,6)
    }
    for(let j=0;j<7;j++){
       let x=(j-3)*.278;
       b.box(x,0,s*1.098,.259,1.325,.062,color);
       b.box(s*1.183,0,x,.063,1.294,.238,color)
    }
    b.box(0,s*.743,0,2.443,.137,2.222,iron);
    for(let t of sides){
       b.box(t*.731,0,1.138*s,.111,1.68,.067,bronze);
       b.box(t*.731,.818,0,.111,.046,2.336,bronze);
       b.box(t*.731,-.804,0,.111,.089,2.336,bronze)
    }
    b.box(0,.087,s*1.143,.792,.683,.031,bone);
    b.box(0,.086,s*1.164,.338,.404,.026,color);
    b.box(s*1.221,.022,0,.091,.723,.767,ink);
    b.box(s*1.265,.074,0,.053,.411,.591,teal);
    b.box(s*1.297,.123,0,.028,.148,.45,ink);
    b.box(s*.759,-.936,0,.268,.216,2.214,ink)
 }
 ellipse(attach,0,yoke,0,.179,.148,.179,bronze,10,5);
 halo(attach,0,yoke+.038,0,.175,.034,ink,10,'z');
 const group=new T.Group();group.add(b.mesh(mat.stone),attach.mesh(mat.lamp,false));
 return group
}
export function airEffects(g){
 let root=new T.Group();root.visible=false;root.userData.noMirror=true;g.scene.add(root);
 const shade=contact();root.add(shade);
 const main=tailPaint(),tails=[1,-1,2,-2].map(k=>ribbon(root,k,main));
 let line=new T.Mesh(new T.CylinderGeometry(.041,.054,1,7),new T.MeshBasicMaterial({color:0x363249}));
 const hook=new T.Mesh(new T.SphereGeometry(.176,10,7),new T.MeshBasicMaterial({color:0xffc550}));
 const yAxis=new T.Vector3(0,1,0),vec=new T.Vector3(),p=new T.Vector3(),start=new T.Vector3();
 root.add(line,hook);
 const loads=[];
 function inventory(i){
   for(let q of loads)if(q)q.visible=false;
   if(i==null)return;
   let mesh=loads[i];
   if(!mesh){mesh=loads[i]=crate(i);root.add(mesh)}
   mesh.visible=true;return mesh
 }
 function reset(){
    inventory(null);root.visible=false
 }
 function draw(v,model,t,hide=false){
    root.visible=!hide;
    if(hide)return;
    shade.visible=v.agl<16.46&&(v.pad&&hypot2(v,v.pad)<36||abs(v.x+287)<12&&v.z> -265&&v.z< -56);
    if(shade.visible){
       shade.position.set(v.x,v.floor+.022,v.z);shade.rotation.y=-v.a;
       let u=shade.material.uniforms;u.h.value=v.agl;u.spin.value=v.spin;u.rpm.value=v.rpm
    }
    main.uniforms.hue.value.set(model.paint[5]);main.uniforms.power.value=v.boost?1:0;
    main.uniforms.strength.value=clip((v.speed-8)/38,0,1);
    for(let f of tails)f(model,t,v);
    v.newTrail=false;
    let cargo=v.cargo||v.readyCargo||v.leftGoods;
    let mesh=inventory(cargo?.id);
    line.visible=hook.visible=false;
    if(cargo){
       mesh.position.set(cargo.x,cargo.y,cargo.z);mesh.rotation.set(.754*(cargo.rollX||0),-v.a,.754*(cargo.rollZ||0),'YXZ');
       if(v.readyCargo&&!v.hoisting||v.leftGoods&&!v.hoisting)return;
       start.set(0,.421,.114).applyMatrix4(model.rig.matrixWorld);
       p.set(0,1.56,0).applyQuaternion(mesh.quaternion).add(mesh.position);
       p.lerp(start,1-(v.hoisting??1));vec.subVectors(p,start);
       let l=vec.length();if(l>.07){
          line.position.copy(start).lerp(p,.5);line.scale.y=l;
          line.quaternion.setFromUnitVectors(yAxis,vec.normalize());
          hook.position.copy(p);
          line.visible=hook.visible=true
       }
    }
 }
 return {root,draw,reset}
}
function hypot2(a,b){return (a.x-b.x)**2+(a.z-b.z)**2}
