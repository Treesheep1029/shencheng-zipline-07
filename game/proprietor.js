import * as T from 'three';
import {playerOnSet} from './onset';
import {v,interior,oak,metal,light,linen,tile,ivory} from './setwork';
import {parlour,identity,streetWindow,furnishings,printer} from './parlour';
import {borrowCity} from './tracking';
import {indoorWalk} from './carpet';
import {looks} from './neighbours';
const {sin,cos,PI,abs,hypot,min,max}=Math;
const up=v(0,1,0);
function lace(k,m){
 const {at,box,glow,cyl,wall,dark}=k;
 const {ink,wood,trim,tone}=m;
 const slate=0x193441;
 at(-2.481,0,1.437,0,()=>{
    wall(0,0,2.289,1.517,1.226);
    dark(0,0,1.811,1.23,.763);
    for(let w of [-1,1]){
       for(let z of [-1,1]){
          box(w*.942,.502,z*.543,.154,.968,.154,wood,oak);
          cyl(w*.942,.191,z*.543,.076,.139,.126,trim,metal)
       }
       box(.954*w,.41,0,.134,.161,1.386,ink,oak)
    }
    box(0,.414,0,1.981,.176,.127,wood,oak);
    box(0,.781,0,2.113,.317,1.347,ink,oak);
    box(0,.896,0,2.247,.086,1.428,trim,metal);
    box(0,.967,0,2.333,.126,1.507,wood,oak);
    box(0,1.035,0,2.209,.039,1.376,slate,linen);
    for(let j of [-1,1]){
       glow(j*1.047,1.061,0,.017,.011,1.261,trim,1.425);
       glow(0,1.061,j*.635,2.114,.011,.018,trim,1.442);
       box(j*.497,.786,.684,.762,.108,.042,tone,oak)
    }
    printer(k).board(0,.783,.715,1.637,.207,'掌柜委托',tone,ivory,0,0,0,1.091,'',2,392)
 })
}
function reflection(g,scene,cam,m,front){
 const layer=g.renderer;
 const tex=new T.WebGLRenderTarget(16,16,{type:g.visual.stats.hdr?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true});
 const tmp=new T.PerspectiveCamera(),project=new T.Matrix4();
 const film=new T.ShaderMaterial({transparent:true,depthWrite:false,
    uniforms:{mapFloor:{value:tex.texture},polish:{value:m.studio?.355:m.clean?.269:.213},mirror:{value:project}},
    vertexShader:`
      uniform mat4 mirror;
      varying vec4 parcel;
      varying vec3 p;
      void main(){
         vec4 pos=modelMatrix*vec4(position,1.);
         p=pos.xyz;parcel=mirror*pos;gl_Position=projectionMatrix*viewMatrix*pos;
      }`,
    fragmentShader:`
      varying vec3 p;
      varying vec4 parcel;
      uniform sampler2D mapFloor;
      uniform float polish;
      void main(){
         vec2 st=parcel.xy/max(.0001,parcel.w)*.5+.5;
         vec2 board=vec2(fract(p.x*2.752),fract(p.z*.935));
         float ripple=sin(p.x*37.93+sin(p.z*46.)*.287)*.00088+board.x*.00027;
         st+=ripple;
         vec3 a=texture2D(mapFloor,st).rgb;
         a+=texture2D(mapFloor,st+vec2(.00172,-.00383)).rgb;
         a+=texture2D(mapFloor,st-vec2(.00157,.00425)).rgb;
         float cosEye=abs(normalize(cameraPosition-p).y);
         float gloss=pow(1.-cosEye,1.281);
         float grain=.687+.256*smoothstep(.01,.117,board.x)+.06*board.y;
         float f=step(.003,st.x)*step(st.x,.997)*step(.003,st.y)*step(st.y,.997)*step(0.,parcel.w);
         gl_FragColor=vec4(a*.334,grain*f*(gloss*.256+polish*.799));
      }`});
 const mesh=new T.Mesh(new T.PlaneGeometry(9.645,7.862),film);
 mesh.rotation.x=-PI*.5;mesh.position.y=.0021;mesh.renderOrder=-9;scene.add(mesh);
 const focus=v(),camup=v();
 function draw(ground){
    const level=g.visual.quality;
    mesh.visible=false;if(level<1||!g.visual.reflection||cam.position.y<.15)return;
    const w=Math.round(min(innerWidth,level>2?864:level===2?652:426));
    tex.setSize(w,Math.round(min(1152,w/cam.aspect)));
    tmp.position.copy(cam.position);tmp.position.y*=-1;
    cam.getWorldDirection(focus);focus.y*=-1;focus.add(tmp.position);
    camup.set(0,1,0).applyQuaternion(cam.quaternion);camup.y*=-1;
    tmp.up.copy(camup);tmp.lookAt(focus);tmp.updateMatrixWorld(true);
    tmp.projectionMatrix.copy(cam.projectionMatrix);
    tmp.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    project.multiplyMatrices(tmp.projectionMatrix,tmp.matrixWorldInverse);
    const old=layer.getRenderTarget(),update=layer.shadowMap.autoUpdate;
    layer.shadowMap.autoUpdate=false;ground.visible=false;
    try{layer.setRenderTarget(tex);layer.render(scene,tmp)}
    finally{layer.setRenderTarget(old);ground.visible=mesh.visible=true;layer.shadowMap.autoUpdate=update}
 }
 return {draw,dispose(){tex.dispose();mesh.geometry.dispose();film.dispose()}}
}
function polish(m,time,light,store){
 const mat=store.material,warm=time>15&&time<19.15,night=time>=19.15||time<5.31;
 const compile=mat.onBeforeCompile;
 const ray=new T.Vector4();ray.set(light.position.x,light.position.y,warm?1.12:night?.319:.917,night?0:.783);
 mat.onBeforeCompile=s=>{
   compile(s);
   s.uniforms.streetKey={value:ray};
   s.fragmentShader='uniform vec4 streetKey;\n'+s.fragmentShader
      .replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>')
      .replace('c*=1.+(.04*hash1',`
        if(k!=6.&&k!=9.){
           vec3 sunbeam=normalize(vec3(streetKey.xy,6.9));
           float visible=getShadowMask();
           float height=1.-smoothstep(1.2,3.9,p.y);
           float nearFront=smoothstep(-2.86,3.72,p.z);
           float f=height*nearFront;
           vec3 spill=streetKey.w*vec3(1.,.493,.236)+vec3(.164,.225,.384);
           vec3 key=base*spill*max(.0,dot(N,sunbeam))*visible*streetKey.z;
           float shade=.67+.236*visible;
           float top=smoothstep(.553,1.,N.y);
           float mapH=smoothstep(.021,.179,p.y);
           float life=(.071+.066*top)*nearFront;
           c=c*(.501+.219*shade)*vec3(.82,.924,1.)+key+(.033+life)*base*vec3(.376,.777,1.271);
           // Broad soft occlusion for the joins under the counter, cabinets and beams.
           vec3 edge=vec3(abs(p.x),p.y,abs(p.z));
           float ridge=1.-smoothstep(.02,.65,3.873-edge.z);
           float brace=1.-smoothstep(.006,.713,4.711-edge.x);
           c*=(.726+.274*mapH+.192*top*(1.-mapH))*(1.-.23*top*max(ridge,brace));
           float shelf=step(2.917,edge.x)*smoothstep(2.4,3.667,edge.z);
           float brass=1.-smoothstep(.0,.101,abs(mod(p.y+.024+.242,.484)-.242));
           c*=1.-.23*(1.-top)*brass*shelf;
           if(k==1.){
               vec2 uvp=(N.y>.65?p.zx:abs(N.z)>.62?p.xy:p.zy)*vec2(1.41,17.);
               float smudge=.5+.5*sin(uvp.y+1.12*sin(uvp.x*3.57)+1.11*snoise(uvp*.45));
               c*=vec3(.876,.875,.915)+smudge*.191+.076*snoise(uvp*.362);
           }
           if(top>.6&&p.y>1.056&&p.y<1.181&&abs(p.z+1.63)<.588){
               vec2 d=p.xz-vec2(1.689,-1.529);
               float occlusion=1.-smoothstep(.009,.171,dot(d,d));
               d=p.xz-vec2(1.038,-1.402);occlusion=max(occlusion,1.-smoothstep(.003,.048,dot(d,d)));
               d=p.xz-vec2(2.774,-1.572);occlusion=max(occlusion,1.-smoothstep(.006,.234,dot(d,d)));
               d=p.xz-vec2(-1.641,-1.69);d.x*=.4;occlusion=max(occlusion,1.-smoothstep(.025,.366,dot(d,d)));
               c*=1.-.58*occlusion;
           }
           c+=f*.082*base*vec3(.43,.286,.164);
        }
        c*=1.+(.04*hash1`)
 };
 mat.customProgramCacheKey=()=>'street-interior-6'
}
function glitter(k){
 const g=k.own(new T.BufferGeometry()),p=[],uv=[];
 for(let j=0;j<153;j++){
    p.push(k.r()*8.24-4.12,k.r()*3.82,k.r()*5.8-2.2);
    uv.push(k.r(),k.r())
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const time={value:0};
 const mat=k.own(new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{t:time},blending:T.AdditiveBlending,
    vertexShader:`uniform float t; varying float f;
      void main(){
        vec3 q=position;
        q.x+=.17*sin(t*(.73+uv.x)+position.y*7.);
        q.y+=.14*cos(t*(.5+uv.y*.12)+position.z*4.);
        q.z+=.31*sin(t*.476+uv.x*6.2832);
        vec4 a=modelViewMatrix*vec4(q,1.);
        f=.19*(.54+.46*cos(t*1.871+uv.y*9.))*smoothstep(.56,1.57,-a.z);
        gl_PointSize=clamp((5.+9.*uv.x)/max(.4,-a.z),1.,9.);
        gl_Position=projectionMatrix*a;
      }`,
    fragmentShader:`varying float f;void main(){
      float d=length(gl_PointCoord-.5);
      gl_FragColor=vec4(1.,.864,.53,f*(1.-smoothstep(.08,.5,d)));
    }`
 }));
 const dust=new T.Points(g,mat);
 k.scene.add(dust);k.animate(t=>time.value=t)
}
export function showroom(g,s){
 const restore=borrowCity(g),save=g.book.save,scene=new T.Scene();
 const cam=g.cam.clone(),city=g.cam;
 const m=identity(s.id),h=m.hour=g.weather.hour;
 const dark=h>19.03||h<5.225;
 const sky=new T.HemisphereLight(dark?0xffcfcc:0xffe9da,0x806297,1.573);
 const key=new T.DirectionalLight(h>15&&h<19.3?0xffc183:dark?0x88bbff:0xffebcd,dark?1.711:2.63);
 key.position.set(h<12?-3.75:h>15?3.22:.897,h>15||h<8?2.601:6.941,6.9);
 key.castShadow=true;
 Object.assign(key.shadow.camera,{left:-6.83,right:6.83,bottom:-6.3,top:6.3,near:.04,far:22});key.shadow.camera.updateProjectionMatrix();
 key.shadow.mapSize.setScalar(g.visual.quality>=2?1536:1024);
 key.shadow.normalBias=.008;key.shadow.bias=-.00017;
 const rim=new T.DirectionalLight(m.studio?0xff767e:0xffc095,1.671);rim.position.set(-1.7,3,-4);
 scene.add(sky,key,key.target,rim);
 const stores=[];
 function make(seed=1){
    const group=new T.Group();scene.add(group);const k=interior(group,m.trim,seed*17+m.i*5+94);stores.push(k);return k
 }
 function drop(k){
    const at=stores.indexOf(k);if(at<0)return;
    stores.splice(at,1);k.scene.removeFromParent();k.dispose()
 }
 const hall=make(),porch=make(2),floor=make(3),cast=make(4);
 printer(hall);parlour(hall,m);furnishings(hall,m);lace(hall,m);hall.finish();
 streetWindow(porch,m);porch.finish();
 floor.box(0,-.079,0,9.723,.159,7.88,[0x995433,0xc58851,0x85838a,0x593039][m.mode],m.clean?tile:oak);
 floor.finish();glitter(cast);
 const lady=playerOnSet(cast,23+m.i,.256,-2.336,PI,0);
 lady.root.position.y=.081;
 const hero=playerOnSet(cast,0,0,1.551,0,save.theme);
 hero.root.userData.become(save.lead,save.wardrobe.worn[save.lead]);
 const walk=indoorWalk(hall.blocks,4.377,3.477,.286);
 const oldNear=city.near;
 const spin=new T.Quaternion().setFromAxisAngle(up,s.a);
 const front=v(s.x+s.s*1.819,.117,s.z+s.c*1.819).addScaledVector(v(s.s,0,s.c),-3.941);
 const gloss=reflection(g,scene,cam,m,porch.scene);
 function finish(k){
    for(let j=0;j<12;j++){k.lights[j].copy(hall.lights[j]);k.colors[j].copy(hall.colors[j])}
    polish(m,h,key,k)
 }
 for(let store of stores)finish(store);
 const pos=v(),viewBox=new T.Box3(v(-4.722,.607,3.873),v(4.722,3.377,4.039)),router=new T.Frustum(),vp=new T.Matrix4();
 let alive=true;
 function point(from,look,fov,shift=0){
    cam.aspect=innerWidth/innerHeight;cam.fov=fov;cam.far=city.far;cam.near=.044;
    cam.position.copy(from);cam.lookAt(look);cam.updateProjectionMatrix();
    cam.projectionMatrix.elements[9]+=shift;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld(true)
 }
 function tick(t,dt,p,mode='walk',show=true){
    const heroAt=hero.root.position.set(p.x,hypot(p.x-.18,p.z-1.14)<1.645?.035:.013,p.z);
    const there=lady.root.position;
    const friend=v(there.x,looks[22+s.id].scale*1.537+.081,there.z);
    hero.root.visible=show;hero.root.rotation.y=-p.a;
    if(show)hero.pose(t,mode==='talk'?'speak':'idle',abs(p.a)<1.366&&p.z<1.53?friend:null,p.v||0,dt);
    const to=pos.copy(heroAt);to.y+=1.58;
    lady.root.rotation.y=PI+max(-.454,min(.454,Math.atan2(p.x-there.x,p.z-there.z)*.631));
    lady.pose(t*1.03+2.7,mode==='talk'?'speak':p.z<.61?'wave':'idle',to,0,dt);
    for(let store of stores)store.frame(t,dt)
 }
 function draw(t,showCity=true){
   if(!alive)return;
   const rain=g.U.fRain.value,clock=g.U.fTime.value;
   g.U.fRain.value=0;g.U.fTime.value=t;
   try{
      gloss.draw(floor.scene);
      const near=cam.position.z<3.832;
      vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);router.setFromProjectionMatrix(vp);
      if(showCity&&near&&router.intersectsBox(viewBox)){
         city.near=cam.near;city.fov=cam.fov;city.aspect=cam.aspect;
         city.projectionMatrix.copy(cam.projectionMatrix);city.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
         city.position.copy(cam.position).applyQuaternion(spin).add(front);
         city.quaternion.copy(cam.quaternion).premultiply(spin);city.updateMatrixWorld(true);
         g.world.high.window=s;
         g.playback(t,city.position,0,{scene,cam})
      }else g.roomFrame(scene,cam)
   }finally{g.world.high.window=null;g.U.fRain.value=rain;g.U.fTime.value=clock}
 }
 function dispose(){
   if(!alive)return;
   alive=false;for(let k of stores)k.dispose();gloss.dispose();key.shadow.dispose();
   city.near=oldNear;restore();g.resize()
 }
 return {s,m,hero,lady,scene,cam,hall,porch,walk,point,make,drop,finish,tick,draw,dispose}
}
