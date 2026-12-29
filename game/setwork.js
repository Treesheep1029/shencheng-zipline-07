import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {random} from './scenery';
import {U,noiseGL} from './look';

export const oak=1,linen=2,metal=3,paper=4,glass=5,light=6,tile=7,reed=8,dial=9,groove=10;
export const oldGold=0xe7a857,cream=0xffe5ab,ink=0x1b182d,rust=0x8c4b39,pine=0x366f6c,red=0xea573d,aqua=0x53e9d6,plum=0x452c45,ivory=0xffefce;
const {min,max,cos,sin,PI,sqrt}=Math;
export const tau=PI*2;
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const unit=v(0,1,0);
const shades=new Map();
export function shade(c,f=1){
  let k=c*1e3+Math.round(f*100);
  if(!shades.has(k))shades.set(k,new T.Color(c).multiplyScalar(f).getHex());return shades.get(k)
}
const shaders=`
    vec3 p=deskWorld,N=normalize(roomNorm);
    float dist=length(cameraPosition-p);
    float f=clamp(1.-dist*.036,.38,1.);
    vec3 base=diffuseColor.rgb;
    vec3 view=normalize(cameraPosition-p);
    float fres=pow(1.-max(0.,abs(dot(N,view))),3.);
    float hash1=hash(floor(p.xz*671.7)+floor(p.y*763.));
    float hash2=hash(floor(p.xy*193.)-floor(p.z*219.));
    float k=floor(fabric+.5);
    float shine=.018,spec=.02,env=1.,mirror=0.;
    vec2 st=abs(N.y)>.65?p.xz:abs(N.x)>.65?p.zy:p.xy;
    if(k==1.){
       vec2 uv=st*vec2(2.2,36.);
       float wave=.09*sin(uv.x+uv.y*.14)+.21*snoise(uv*.23);
       float grain=snoise(vec2(uv.x,uv.y*2.94+2.8*wave));
       float bands=snoise(vec2(uv.x*.3,uv.y*.29+wave));
       base*=.78+grain*.194+bands*.29;
       shine=.046;spec=.085;
    }else if(k==2.){
       vec2 tex=fract(st*400.);
       base*=.866+.136*hash1+.079*hash2+.027*step(tex.x,tex.y);
       shine=.038;spec=.005;
    }else if(k==3.){
       base*=.94+.12*hash2;
       shine=.167;spec=.297;mirror=.11;
    }else if(k==4.){
       base*=.971+.056*hash1;
    }else if(k==5.){
       base*=.58;shine=.126;spec=.254;mirror=.21;
    }else if(k==7.){
       vec2 sub=st/.327;
       float gap=min(abs(fract(sub.x)-.5),abs(fract(sub.y)-.5));
       float border=1.-smoothstep(.01,.024+max(fwidth(sub.x),fwidth(sub.y)),gap);
       base*=.88+.17*hash(floor(sub+.5));
       base=mix(base,vec3(.052,.041,.068),border);
       shine=.078;spec=.14;
    }else if(k==8.){
       base*=.86+.21*step(.32,fract(st.y*91.2));
    }else if(k==10.){
       base*=.66+.37*smoothstep(.03,.29,fract((st.x+st.y*.03)*16.5));
    }
    float sun=.5+.5*dot(N,normalize(vec3(-.47,.56,.68)));
    float key=.315*smoothstep(.296,.434,sun)+.254*sun;
    vec3 lit=base*(.155+key*.786)*vec3(.571,.627,.948)+.213*outgoingLight;
    vec3 pool=vec3(0.),reflection=vec3(0.);
    for(int i=0;i<12;i++){
       vec3 diff=bulbs[i].xyz-p;
       float radius=bulbs[i].w;
       float a=dot(diff,diff);
       vec3 dir=normalize(diff);
       float l=max(.0,dot(dir,N)),d=1./(.628+2.91*a/max(.01,radius*radius));
       float edge=1.-smoothstep(.428,1.66,sqrt(a)/max(.001,radius));
       float specular=pow(max(0.,dot(reflect(-dir,N),view)),31.);
       float blurred=pow(max(0.,dot(reflect(-dir,N),view)),5.9);
       pool+=hues[i]*edge*d*(l*.848+.164);
       reflection+=hues[i]*(specular*spec+blurred*mirror)*d*edge;
    }
    vec3 c=lit+base*pool+reflection;
    vec3 windowGlow=wallTint*.51*(.27+.72*smoothstep(1.64,4.,-p.z));
    c+=fres*shine*(windowGlow+pool*.51);
    c+=shine*windowGlow*(.1+.31*max(0.,N.y));
    if(k==11.||k==12.){
       // Pinch shadows stay cool; the lamp paints only a thin warm rim.
       float key1=dot(N,normalize(vec3(-.54,.89,.12)));
       float cool=clamp(.581*key1+.459,.02,1.);
       float k1=.141+.427*cool+.191*smoothstep(.14,.23,key1)+.22*smoothstep(.7,.86,key1);
       vec3 glaze=base*vec3(1.,.67,.574)*(.165+.143*max(N.y,0.));
       vec3 warm=base*mix(vec3(.693,.49,.417),vec3(1.,1.,.99),cool)*k1;
       float spark=pow(max(.0,dot(view,reflect(-normalize(vec3(-.661,.713,.3)),N))),27.);
       c=warm+glaze+vec3(.125,.089,.04)*step(.433,spark)+spark*.086;
       c+=min(vec3(.055),pool*.019)*base;
       if(k==12.)c*=.621+.371*hash1+.185*hash2;
    }
    if(k==13.)c=base*(.52+.511*max(0.,dot(N,normalize(vec3(.1,.93,.19)))))+
          min(vec3(.16),pool*.056)*base;
    if(k==6.)c=base;
    if(k==9.)c=base*(.47+.669*step(.51,sin(4.26*fTime+182.28*p.x+7.1*p.y)));
    c*=1.+(.04*hash1+.029*hash2-.033)*f;
    if(k!=6.&&k!=9.){
       float corner=min(5.776-abs(p.x),4.265-abs(p.z));
       float wall=abs(N.y)>.63?smoothstep(.016,.672,corner):smoothstep(.0,.46,p.y);
       c*=.624+.376*wall;
    }
    outgoingLight=max(c,vec3(.001));
`;
function furnitureMaterial(bulbs,hues,tint){
  let m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{fTime:U.fTime,bulbs:{value:bulbs},hues:{value:hues},wallTint:{value:new T.Color(tint)}});
    let common='varying float fabric; varying vec3 deskWorld,roomNorm;\n';
    shader.vertexShader=common+'attribute float desk;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      fabric=desk;deskWorld=(modelMatrix*vec4(transformed,1.)).xyz;
      roomNorm=mat3(modelMatrix)*normal;
    `);
    shader.fragmentShader=common+noiseGL+'uniform vec4 bulbs[12];uniform vec3 hues[12];uniform float fTime;uniform vec3 wallTint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',shaders+'\n#include <opaque_fragment>')
  };
  m.customProgramCacheKey=()=>'lamplight-2';return m
}
export function interior(scene,tint=0x88adf6,seed=81434){
 const r=random(seed),p=[],n=[],c=[],grain=[],idx=[];
 let space=new T.Matrix4(),pos=v(),axis=v(),euler=new T.Euler(),mat=new T.Matrix4(),scale=v(),matN=new T.Matrix3();
 let rot=new T.Quaternion(),rgb=new T.Color(),store=new Map(),cleanup=[],updates=[];
 const lights=Array.from({length:12},()=>new T.Vector4(0,0,0,0)),colors=lights.map(()=>new T.Color(0));
 const blocks=[],sites=[],owned=[];
 let lightCount=0;
 const material=furnitureMaterial(lights,colors,tint);
 const own=o=>(owned.push(o),o);
 const clean=fn=>cleanup.push(fn);
 const animate=fn=>updates.push(fn);
 function base(id,fn){if(!store.has(id))store.set(id,fn());return store.get(id)}
 function point(x,y,z){return v(x,y,z).applyMatrix4(space)}
 function at(x,y,z,a,draw,pitch=0,roll=0){
    const save=space;
    space=new T.Matrix4().makeRotationFromEuler(euler.set(pitch,a,roll,'YXZ')).setPosition(x,y,z).premultiply(save);
    draw();space=save
 }
 function bake(g,x,y,z,w,h,d,col,type,boost=1,yaw=0,pitch=0,roll=0,rotation=null){
    mat.compose(pos.set(x,y,z),rotation||rot.setFromEuler(euler.set(pitch,yaw,roll,'YXZ')),scale.set(w,h,d)).premultiply(space);
    matN.getNormalMatrix(mat);
    const start=p.length/3;
    let verts=g.attributes.position,normals=g.attributes.normal,bakedAO=g.attributes.toast;
    rgb.set(col).multiplyScalar(boost);
    for(let i=0;i<verts.count;i++){
      pos.fromBufferAttribute(verts,i).applyMatrix4(mat);
      axis.fromBufferAttribute(normals,i).applyNormalMatrix(matN);
      p.push(pos.x,pos.y,pos.z);n.push(axis.x,axis.y,axis.z);if(bakedAO){let b=bakedAO.getX(i);c.push(b*rgb.r,b*b*rgb.g,b*b*b*rgb.b)}
      else c.push(rgb.r,rgb.g,rgb.b);
      grain.push(type||0)
    }
    if(g.index)for(let j of g.index.array)idx.push(j+start);
    else for(let i=0;i<verts.count;i++)idx.push(start+i)
 }
 function box(x,y,z,w,h,d,col,type=0,yaw=0,pitch=0,roll=0,boost=1){
    bake(base('box',()=>new T.BoxGeometry()),x,y,z,w,h,d,col,type,boost,yaw,pitch,roll)
 }
 function glow(x,y,z,w,h,d,col,boost=2.3,yaw=0,pitch=0,roll=0){
    box(x,y,z,w,h,d,col,light,yaw,pitch,roll,boost)
 }
 function pad(x,y,z,w,h,d,rad,col,type=linen,yaw=0,pitch=0,roll=0){
    let g=base([w,h,d,rad].join('_'),()=>new RoundedBoxGeometry(w,h,d,2,rad));
    bake(g,x,y,z,1,1,1,col,type,1,yaw,pitch,roll)
 }
 function egg(x,y,z,w,h,d,col,type=0,yaw=0,pitch=0,roll=0,boost=1){
    bake(base('ova',()=>new T.SphereGeometry(1,12,7)),x,y,z,w,h,d,col,type,boost,yaw,pitch,roll)
 }
 function rod(a,b,ra,rb,col,type=0,sides=10,boost=1){
    let [x,y,z]=a,h=axis.set(b[0]-x,b[1]-y,b[2]-z).length();
    if(h<.00001)return;
    let rate=rb/ra,shape=base('t'+rate+'_'+sides,()=>new T.CylinderGeometry(rate,1,1,sides,1));
    rot.setFromUnitVectors(unit,axis.normalize());
    bake(shape,(x+b[0])*.5,(y+b[1])*.5,(z+b[2])*.5,ra,h,ra,col,type,boost,0,0,0,rot)
 }
 function cyl(x,y,z,h,ra,rb,col,type=0,sides=12,boost=1){
    rod([x,y-h*.5,z],[x,y+h*.5,z],ra,rb,col,type,sides,boost)
 }
 function ring(x,y,z,rad,w,col,type=0,yaw=0,pitch=0,span=tau,roll=0,boost=1){
    let ratio=w/rad,id='ring'+ratio+'_'+span;
    bake(base(id,()=>new T.TorusGeometry(1,ratio,6,Math.ceil(6*span),span)),x,y,z,rad,rad,rad,col,type,boost,yaw,pitch,roll)
 }
 function cable(points,width,col,type=0,smooth=1.6,boost=1){
   let path=new T.CatmullRomCurve3(points.map(a=>v(...a)));
   let tube=new T.TubeGeometry(path,Math.max(6,Math.ceil(points.length*smooth)),width,6,false);
   bake(tube,0,0,0,1,1,1,col,type,boost);tube.dispose()
 }
 const floorInk=[],wallInk=[];
 function dark(x,z,w,d,opacity=.632,y=.019,yaw=0){
    let m=new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z).premultiply(space);
    floorInk.push({m,w,d,opacity})
 }
 function smudge(x,y,z,w,h,opacity=.31){
    wallInk.push({m:new T.Matrix4().makeRotationX(PI/2).setPosition(x,y,z).premultiply(space),w,d:h,opacity})
 }
 function groundShadow(){
   const p=[],uv=[],idx=[],values=[];
   for(let {m,w,d,opacity} of [...floorInk,...wallInk]){
      let a=p.length/3;
      for(let [u,t] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
         let pos=v(w*u,0,d*t).applyMatrix4(m);
         p.push(pos.x,pos.y,pos.z);uv.push(u,t);values.push(opacity)
      }
      idx.push(a,a+1,a+2,a+2,a+3,a)
   }
   let g=own(new T.BufferGeometry());
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
   g.setAttribute('occlusion',new T.Float32BufferAttribute(values,1));
   let m=own(new T.ShaderMaterial({vertexShader:'attribute float occlusion; varying vec3 q;void main(){q=vec3(uv,occlusion);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:'varying vec3 q;void main(){gl_FragColor=vec4(.007,.003,.015,q.z*(1.-smoothstep(.29,.978,length(q.xy))));}',
     transparent:true,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
   let o=new T.Mesh(g,m);o.renderOrder=1;scene.add(o)
 }
 function lamp(x,y,z,rad,col,level=1){
    let q=point(x,y,z),id=lightCount++;
    if(id>=12)return;
    lights[id].set(q.x,q.y,q.z,rad);colors[id].set(col).multiplyScalar(level)
 }
 function wall(x,z,w,d,h=1){
    let a=point(x-w*.5,0,z-d*.5),b=point(x+w*.5,0,z+d*.5),c=point(x-w*.5,0,z+d*.5),e=point(x+w*.5,0,z-d*.5);
    blocks.push({x0:min(a.x,b.x,c.x,e.x),x1:max(a.x,b.x,c.x,e.x),z0:min(a.z,b.z,c.z,e.z),z1:max(a.z,b.z,c.z,e.z),h})
 }
 function spot(id,x,y,z,wx,wz,label,desc,ic,face=null){
    let a=point(x,y,z),b=point(wx,0,wz);sites.push({id,x:a.x,y:a.y,z:a.z,wx:b.x,wz:b.z,label,desc,ic,face})
 }
 function addMesh(mesh,x,y,z,a=0,pitch=0,roll=0){
   let q=new T.Matrix4().makeRotationFromEuler(euler.set(pitch,a,roll,'YXZ')).setPosition(x,y,z).premultiply(space);
   mesh.applyMatrix4(q);scene.add(mesh);
   return mesh
 }
 function finish(){
   let g=own(new T.BufferGeometry());
   for(let [id,arr,w] of [['position',p,3],['normal',n,3],['color',c,3],['desk',grain,1]])g.setAttribute(id,new T.Float32BufferAttribute(arr,w));
   g.setIndex(idx);
   let mesh=new T.Mesh(g,own(material));
   mesh.receiveShadow=mesh.castShadow=true;scene.add(mesh);
   for(let piece of store.values())piece.dispose();store.clear();
   if(floorInk.length||wallInk.length)groundShadow();floorInk.length=wallInk.length=0;
   p.length=n.length=c.length=grain.length=idx.length=0;
   return mesh
 }
 return {scene,r,at,point,material,lights,colors,bake,box,glow,pad,egg,cyl,rod,ring,cable,dark,smudge,lamp,wall,spot,addMesh,own,clean,animate,finish,sites,blocks,
   frame:(t,dt)=>{for(let f of updates)f(t,dt)},
   dispose:()=>{for(let f of cleanup)f();for(let piece of owned)piece.dispose()}}
}
