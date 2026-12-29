import * as T from 'three';
import {probeMSAA} from './renderQuality';
import {lineFinish,printShading,shadePlate,resolveShade} from './inkline';
import {sunlight,lensFunctions} from './shafts';
import {U,lumGL,noiseGL,mirrorOffset} from './look';

export const visual={shafts:true,cabin:0,focus:0,aperture:0,quality:2,reflection:true,outlines:true,bloom:true,streaks:true,grade:0,exp:1,compensate:0,shutter:0,stats:{}};
const quadVS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const downFS=`uniform sampler2D base;uniform vec2 pixel;uniform float filterCut;varying vec2 v;
 // Limit individual fireflies before they enter either halo. Preserve the
 // hue and slope through the knee, including the uncompressed sun/moon.
 vec3 haloTap(vec2 uv){
  vec3 c=texture2D(base,uv).rgb;
  if(any(isnan(c))||any(isinf(c)))return vec3(0.);
  float peak=max(c.r,max(c.g,c.b));
  if(filterCut>.01&&peak>3.){
   float excess=peak-3.;
   c*=(3.+3.*excess/peak)/peak;
  }
  return c;
 }
 void main(){
  vec3 a=haloTap(v+pixel)+haloTap(v+pixel*vec2(1,-1));
  a+=haloTap(v+pixel*vec2(-1,1))+haloTap(v-pixel);
  a*=.25;
  float k=max(max(a.x,a.z),a.y);
  gl_FragColor=vec4(a*(filterCut<.01?1.:smoothstep(filterCut*.51,filterCut*1.58,k)),1.);
 }`;
const blurFS=`uniform sampler2D base;uniform vec2 pixel;varying vec2 v;
 void main(){
  vec3 a=texture2D(base,v).rgb*.227;
  a+=(texture2D(base,v+pixel*1.38462).rgb+texture2D(base,v-pixel*1.38462).rgb)*.3162;
  a+=(texture2D(base,v+pixel*3.23077).rgb+texture2D(base,v-pixel*3.23077).rgb)*.0703;
  gl_FragColor=vec4(a,1.);
 }`;
const mixFS=lumGL+noiseGL+lensFunctions+`
varying vec2 v;
uniform vec2 size,planes;
uniform sampler2D base,zmap,nearHalo,farHalo;
uniform vec4 options;
uniform float bloomPower;
uniform float zoomStreak;
uniform float flash,windshield;
uniform mat4 viewToWorld;
uniform float power;
float depth(vec2 uv){return planes.x/(1.+(planes.x/planes.y-1.)*texture2D(zmap,uv).r);}
${printShading}
${resolveShade}
vec3 toPrint(vec3 raw){
 return mix(raw*12.92,1.055*pow(max(raw,vec3(.0001)),vec3(.41666667))-.055,step(.0031308,raw));
}
void main(){
 vec2 u=v-.5;
 vec2 stepPx=vec2(1.)/size;
 float z=depth(v);
 vec3 raw=texture2D(base,v).rgb;
 float loss=0.;
 if(options.w>.001){
   float plane=options.z;
   float coc=clamp((abs(1.-plane/max(z,.1))-.156)*1.203,0.,1.);
   loss=smoothstep(.012,.35,coc)*options.w;
   if(loss>.006){
     vec2 direction=vec2(.47,.882);
     vec3 gather=raw;
     float norm=1.;
     mat2 rotate=mat2(-.73737,.67549,-.67549,-.73737);
     for(int i=1;i<=32;i++){
       direction=rotate*direction;
       vec2 p=v+stepPx*direction*sqrt(float(i)/32.)*(.017*size.y*options.w*coc);
       float other=depth(p);
       float accept=smoothstep(-.14,.0,(other-z)/z)+step(1.58*plane,other);
       vec3 tex=texture2D(base,p).rgb;
       float level=dot(tex,vec3(.22,.7,.08));
       float w=min(1.,accept)*(.46+1.83*smoothstep(.22,1.,level));
       gather+=w*tex;norm+=w;
     }
     raw=mix(raw,gather/norm,min(1.,loss*2.5));
   }
 }
 vec3 shine=texture2D(nearHalo,v).rgb;
 vec3 bloom=texture2D(farHalo,v).rgb;
 raw+=scatterSky(v,z,size);
 // Retain the tight neon halo. Reduce only the broad wash over distant detail.
 float halo=mix(.225,.16,smoothstep(32.,160.,z));
 vec3 col=raw+(shine*.214+bloom*halo)*bloomPower;
 col*=power;
 float l=max(.001,max(max(col.r,col.g),col.b));
 float neck=max(0.,l-.78);
 col*= (.78+neck/(1.+neck*2.99))/max(l,.78);
 col=toPrint(col);
 col=mix(vec3(dot(col,vec3(.22,.68,.10))),col,1.104);
 col=(col-.5)*1.052+.514;
 // Soft local colour separation in shadows, bright warm rolloff in daylight.
 col+=vec3(.013,.009,.031)*max(0.,1.-2.*l);
 if(drawing.y>.5&&loss<.34){
    float ao=paperShade(z)*(1.-smoothstep(.064,.34,loss));
    col*=vec3(1.)-vec3(1.04,.995,.798)*ao*drawing.z;
 }
 if(options.x>.5&&drawing.x>.5&&loss<.127&&z<115.){
    vec2 ix=vec2(stepPx.x,0.),iy=vec2(0.,stepPx.y);
    vec4 leaf=vec4(depth(v-ix),depth(v+ix),depth(v-iy),depth(v+iy));
    vec2 shade=border(stepPx,z,leaf);
    col=mix(col,mix(vec3(.091,.073,.19),vec3(.015,.016,.065),fNight),shade.x*(.378+.054*shade.y));
 }
 if(options.x>.5&&loss<.127&&drawing.x<.5&&z<115.){
   vec2 px=stepPx*clamp(size.y/760.,.86,1.79);
   vec2 dx=vec2(px.x,0.),dy=vec2(0.,px.y);
   float w=depth(v-dx),e=depth(v+dx),d=depth(v-dy),n=depth(v+dy);
   float edge=max(abs(w+e-2.*z),abs(n+d-2.*z))/max(z,1.);
   float fade=inkRange(z);
   float line=smoothstep(.047,.205,edge)*fade;
   float relief=clamp((4.*z-w-e-d-n)/max(.3,z),0.,.12);
   col*=1.-relief*.47*fade;
   col=mix(col,mix(vec3(.097,.072,.185),vec3(.015,.016,.065),fNight),line*.39);
 }
 if(fScan.w>=0.){
   vec4 pos=viewToWorld*vec4(v*2.-1.,texture2D(zmap,v).r*2.-1.,1.);
   float rad=distance(pos.xyz/pos.w,fScan.xyz);
   float ds=rad-fScan.w;
   float back=(1.-smoothstep(0.,85.,abs(ds)))*step(ds,2.);
   float ring=(1.-smoothstep(.0,3.5,abs(ds)))+back*.21;
   col+=ring*vec3(.05,.76,.64)*(1.-smoothstep(138.,185.,fScan.w));
   col+=vec3(.1,.45,.36)*step(.982,fract(pos.y/pos.w*.5))*back;
 }
 if(options.y>.5){
   if(options.y<1.5)col=vec3(1.056,.987,.885)*col+vec3(.025,.001,.054);
   else if(options.y<2.5)col=mix(vec3(.016,.048,.12),vec3(1.,.96,.84),dot(col,vec3(.25,.6,.15)));
   else if(options.y<3.5)col=mix(vec3(.12,-.012,.17),vec3(1.16,.94,1.06),col)*vec3(.93,1.08,1.);
   else col=mix(col,vec3(.22,.76,.76)*col.bgr,.16);
 }
 float rim=dot(u,u);
 col*=1.-smoothstep(.084,.56,rim)*.216;
 if(zoomStreak>.05){
   vec2 q=u*vec2(size.x/size.y,1.);
   float a=atan(q.y,q.x);
   float r=length(q);
   float k=hash(vec2(floor(a*263.),floor(fTime*10.)));
   float dash=smoothstep(.38+k*.35,.98,r)*step(.86,k);
   col+=zoomStreak*(dash*.61+rim*.32)*vec3(.66,.86,1.);
 }
 if(fRain>.05&&fSeason<2.5){
   vec2 uv=(gl_FragCoord.xy+vec2(.21*gl_FragCoord.y,0.))*vec2(.048,.006);
   float drop=hash(vec2(floor(uv.x),floor(uv.y+fTime*7.5)));
   float s=fract(uv.y+fTime*7.5);
   float streak=(1.-smoothstep(.012,.064,abs(fract(uv.x)-.5)))*smoothstep(.0,.28,s)*(1.-smoothstep(.26,.52,s))*step(.83,drop);
   col+=fRain*streak*(fDetail>.5?.039:.14)*(1.-.65*fCalm)*vec3(.65,.75,1.)*step(windshield*1.01,z);
   if(windshield>.5&&windshield<4.&&z>1.25){
     vec2 m=u*vec2(size.x/size.y,1.);
     float phase=fTime*5.06;
     vec2 q=m-vec2(-.27,-.113);
     float da=abs(atan(q.y,q.x)-(1.-cos(phase))*.979);
     float wiped=windshield>1.5?.56:(1.-smoothstep(.56,.67,length(q)))*(1.-smoothstep(.068,.92,da));
     vec2 bead=m*vec2(49.,39.);
     bead.y+=.129*fTime;
     vec2 uv2=fract(bead)-.5;
     float rng=hash(floor(bead));
     uv2.x+=(rng-.5)*.527;
     float dist=length(uv2);
     float radius=(.024+.145*rng)*smoothstep(.51,.95,.67+.34*cos(fTime*2.3+rng*541.));
     float droplet=(1.-smoothstep(radius,radius+.036,dist))*step(.008,radius)*fRain*(1.-wiped);
     col=mix(col,col*.69+vec3(.067,.124,.223)+smoothstep(.03,.14,uv2.y)*.47,droplet);
   }
 }
 col+=(hash(gl_FragCoord.xy)-.5)*.0035;
 col=mix(col,vec3(1.),flash);
 gl_FragColor=vec4(clamp(col,.0,1.),1.);
}`;
const ramp=(x,start,end)=>{
 const f=Math.min(1,Math.max(0,(x-start)/(end-start)));
 return f*f*(3-2*f)
};
function planar(renderer,cam,scene,type){
 const clone=new T.PerspectiveCamera();
 const normal=new T.Vector3(0,1,0),plane=new T.Plane(normal,.0);
 const v=new T.Vector4(),q=new T.Vector4();
 const point=new T.Vector3(),cameraUp=new T.Vector3();
 const tex=U.fMirrorMatrix.value;
 const target=new T.WebGLRenderTarget(4,4,{type,depthBuffer:true});
 const omit=[],frustum=new T.Frustum(),pv=new T.Matrix4();
 const eye=new T.Vector3(),rotation=new T.Quaternion(),projection=new T.Matrix4();
 let age=0,stamp=0,hour=0,levelAtDraw=-1,season=-1;
 function off(){
   levelAtDraw=-1;U.fMirrorOn.value=0;U.fMirror.value=null;
   visual.stats.mirror='off'
 }
 // Conservative bounds for the main river and northern lakes/canals.
 // Test the nearest visible reach, not the enormous plane below the city.
 function water(pos,left,right,back,front){
   const radius=240;
   const x0=Math.max(left,pos.x-radius),x1=Math.min(right,pos.x+radius);
   const z0=Math.max(back,pos.z-radius),z1=Math.min(front,pos.z+radius);
   let margin=Math.min(x1-x0,z1-z0);
   if(margin<=0)return 0;
   for(let i=0;i<6;i++){
      const plane=frustum.planes[i];
      const n=plane.normal;
      const d=plane.constant+n.x*(n.x>0?x1:x0)+n.z*(n.z>0?z1:z0)-.71*n.y;
      if(d<=0)return 0;
      // Near/far clipping is binary. A low, downward camera can be just
      // two metres from a sheet of water filling the entire viewport.
      if(i<4)margin=Math.min(margin,d*12/Math.min(12,1+.32*(pos.y+.71)))
   }
   return ramp(margin,0,12)
 }
 function demand(pos,level){
   // Lowest corner ray, including roll and portrait/wide FOV.
   const m=cam.matrixWorld.elements,p=cam.projectionMatrix.elements;
   const dip=m[9]-m[1]*p[8]/p[0]-m[5]*p[9]/p[5]+Math.abs(m[1]/p[0])+Math.abs(m[5]/p[5]);
   if(dip<=0)return 0;
   const height=level>=3?1-ramp(pos.y,260,360):1-ramp(pos.y,162,222);
   if(height===0)return 0;
   // Road shaders fade out completely by 123 m. A dry night alone is
   // not a reason to draw the entire city again.
   const road=ramp(U.fDamp.value,.355,.46)*(1-ramp(pos.y/dip,65,123));
   let need=road;
   if(need<1){
      frustum.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
      need=Math.max(road,water(pos,-144,-21,-530,934),water(pos,-507,520,-1670,-488))
   }
   return need*height*ramp(dip,0,.11)
 }
 function update(size,level,toggle){
   const pos=cam.position;
   if(!toggle||level===0||pos.y<.31)return off();
   const strength=demand(pos,level);
   if(strength<.001)return off();
   const width=level>=3?800:level===2?512:320;
   const ratio=Math.min(1,width/Math.max(size.x,size.y));
   const w=Math.max(64,Math.round(size.x*ratio)),h=Math.max(64,Math.round(size.y*ratio));
   const now=U.fTime.value,elapsed=now-stamp;
   // Reuse the image AND its capture matrix. The water shader projects
   // world positions through that same camera until the next capture.
   if(!visual.stillFrame&&level<3&&level===levelAtDraw&&target.width===w&&target.height===h&&
      elapsed>0&&elapsed<.069&&season===U.fSeason.value&&Math.abs(hour-U.fCivilHour.value)<.06){
      const delta=pos.distanceToSquared(eye),dot=Math.abs(cam.quaternion.dot(rotation));
      const p=cam.projectionMatrix.elements,old=projection.elements;
      const still=delta<.0025&&dot>.999999;
      const period=(level===2?2:3)+(still?1:0);
      if(++age<period&&delta<1.69&&dot>.99955&&Math.abs(p[0]-old[0])<.024&&
         Math.abs(p[5]-old[5])<.035&&p[8]===old[8]&&p[9]===old[9]){
         U.fMirror.value=target.texture;U.fMirrorOn.value=strength;
         visual.stats.mirror='reuse';return
      }
   }
   off();
   if(target.width!==w||target.height!==h)target.setSize(w,h);
   clone.position.copy(pos);clone.position.y=-pos.y+mirrorOffset;
   point.set(0,0,-1).applyQuaternion(cam.quaternion);point.y*=-1;point.add(clone.position);
   cameraUp.set(0,1,0).applyQuaternion(cam.quaternion);cameraUp.y*=-1;clone.up.copy(cameraUp);
   clone.lookAt(point);clone.updateMatrixWorld();
   clone.projectionMatrix.copy(cam.projectionMatrix);
   // Reflection reverses the camera's horizontal axis, including view offsets.
   clone.projectionMatrix.elements[8]*=-1;
   tex.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
   tex.multiply(clone.projectionMatrix).multiply(clone.matrixWorldInverse);
   plane.normal.set(0,1,0);plane.constant=-.18;plane.applyMatrix4(clone.matrixWorldInverse);
   const m=clone.projectionMatrix.elements;
   v.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
   q.set((Math.sign(v.x)+m[8])/m[0],(Math.sign(v.y)+m[9])/m[5],-1,(1+m[10])/m[14]);
   const denom=v.dot(q);
   if(denom<=.015)return;
   v.multiplyScalar(2/denom);
   m[2]=v.x;m[6]=v.y;m[10]=v.z+1;m[14]=v.w;
   clone.projectionMatrixInverse.copy(clone.projectionMatrix).invert();
   for(let o of omit){
      const u=o.userData;u.restoreMirror=o.visible;
      if(u.reflection){
         u.restoreProxy=u.reflection.visible;
         if(!u.approximate)continue;
         if(o.visible)u.reflection.visible=true
      }
      o.visible=false
   }
   const auto=renderer.shadowMap.autoUpdate;
   renderer.shadowMap.autoUpdate=false;
   const cover=U.fTrack.value.w;U.fTrack.value.w=0;
   const prior=renderer.getRenderTarget();
   try{
      renderer.setRenderTarget(target);renderer.render(scene,clone)
   }catch(error){
      renderer.setRenderTarget(prior);throw error
   }finally{
      U.fTrack.value.w=cover;renderer.shadowMap.autoUpdate=auto;
      for(let o of omit){
         const u=o.userData;o.visible=u.restoreMirror;
         if(u.reflection)u.reflection.visible=u.restoreProxy
      }
   }
   age=0;stamp=now;hour=U.fCivilHour.value;season=U.fSeason.value;
   levelAtDraw=visual.stillFrame?-1:level;
   eye.copy(pos);rotation.copy(cam.quaternion);projection.copy(cam.projectionMatrix);
   U.fMirror.value=target.texture;U.fMirrorOn.value=strength;
   visual.stats.mirror='draw'
   return true
 }
 update.rebuild=()=>{off();omit.length=0;scene.traverse(o=>{if(o.userData.noMirror)omit.push(o)})};
 return update
}
export function ink(renderer,cam,scene,prepareTextures){
 const hdr=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float');
 const type=hdr?T.HalfFloatType:T.UnsignedByteType;
 const mirror=planar(renderer,cam,scene,type);
 const size=new T.Vector2(),final=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
 let target=null;
 const low=()=>new T.WebGLRenderTarget(2,2,{type,depthBuffer:false});
 const a=low(),b=low(),c=low(),d=low();
 const uv=val=>({value:val});
 const shader=(fs,inputs)=>new T.ShaderMaterial({uniforms:inputs,vertexShader:quadVS,fragmentShader:fs,depthTest:false,depthWrite:false});
 const input={base:uv(null),pixel:uv(new T.Vector2()),filterCut:uv(0)};
 const down=shader(downFS,input),blur=shader(blurFS,input);
 const sun=sunlight(uv,shader,pass,low);
 const vals={...sun.uniforms,...U,base:uv(null),zmap:uv(null),size:uv(size),planes:uv(new T.Vector2()),nearHalo:uv(a.texture),farHalo:uv(c.texture),options:uv(new T.Vector4()),flash:uv(0),windshield:uv(0),power:uv(1),bloomPower:uv(1),zoomStreak:uv(0),viewToWorld:uv(new T.Matrix4()),projectionScale:uv(new T.Vector2()),drawing:uv(new T.Vector3())};
 const occlusion=new T.WebGLRenderTarget(2,2,{format:T.RGFormat,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 vals.shadeSize=uv(new T.Vector2());
 vals.occlusion=uv(null);
 const wash=shader(shadePlate,{zmap:vals.zmap,planes:vals.planes,size:vals.size,projectionScale:vals.projectionScale,fDetail:U.fDetail});
 const result=shader(mixFS,vals);
 const plate=new T.WebGLRenderTarget(2,2,{depthBuffer:false});
 const finish=shader(lineFinish,{plate:uv(plate.texture),size:uv(size),amount:uv(1)});
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),result);quad.frustumCulled=false;final.add(quad);
 function pass(mat,src,dst,x,y,cut=0){
   input.base.value=src.texture;input.pixel.value.set(x/src.width,y/src.height);input.filterCut.value=cut;
   quad.material=mat;renderer.setRenderTarget(dst);renderer.render(final,ortho)
 }
 renderer.info.autoReset=false;
 let multi=probeMSAA(renderer.getContext(),hdr);
 const single={type,samples:0};
 const prepared=new WeakMap();
 function prepare(root,level,force=false){
   if(!prepareTextures||(!force&&prepared.get(root)===level))return;
   prepareTextures(root,level);prepared.set(root,level)
 }
 let ready=false;
 function draw(altScene=null,altCam=null,over=null,indoor=false,foreground=null){
   let alternate=!!(altScene?.isScene&&altCam?.isCamera);
   const activeCam=alternate?altCam:cam;
   renderer.info.reset();
   renderer.getDrawingBufferSize(size);
   const level=visual.quality,format=level>=1?multi:single;
   if(!target||format.samples!==target.samples||format.type!==target.texture.type){
     target?.dispose();
     target=new T.WebGLRenderTarget(size.x,size.y,{...format,depthBuffer:true});
     target.depthTexture=new T.DepthTexture(size.x,size.y);
     vals.base.value=target.texture;vals.zmap.value=target.depthTexture;
   }
   target.setSize(size.x,size.y);
   activeCam.updateMatrixWorld();
   prepare(scene,level,!ready);
   if(alternate)prepare(altScene,level);
   if(over)prepare(over.scene,level);
   if(!ready){mirror.rebuild();ready=true}
   const captured=mirror(size,level,!alternate&&visual.reflection&&!indoor);
   renderer.setRenderTarget(target);
   // On a capture frame Three already updated the full world, including
   // invisible meshes. The curtain only switches visibility. Mounted
   // first-person props still need their own fresh transforms.
   const autoWorld=scene.matrixWorldAutoUpdate;
   if(captured&&!foreground)scene.matrixWorldAutoUpdate=false;
   try{
      if(!alternate&&draw.curtain){
         draw.curtain(activeCam);
         foreground?.mount();
         try{renderer.render(scene,activeCam)}finally{foreground?.unmount();draw.curtain.end()}
      }else renderer.render(alternate?altScene:scene,activeCam);
   }finally{
      if(captured&&!foreground)scene.matrixWorldAutoUpdate=autoWorld
   }
   // The loft looks out over the live city. Draw its near field with
   // a separate light rig, resolving outlines and bloom only once.
   if(over){
      const auto=renderer.autoClear;renderer.autoClear=false;
      try{renderer.clearDepth();renderer.render(over.scene,over.cam)}
      finally{renderer.autoClear=auto}
   }
   const bloom=level!==0&&visual.bloom;
   if(bloom){
     const k=level>=3?3:4;
     a.setSize(Math.ceil(size.x/k),Math.ceil(size.y/k));b.setSize(a.width,a.height);
     c.setSize(Math.ceil(a.width/3),Math.ceil(a.height/3));d.setSize(c.width,c.height);
     pass(down,target,a,.9,.94,.759-.198*U.fNight.value);pass(blur,a,b,1.21,0);pass(blur,b,a,0,1.21);
     pass(down,a,c,.82,.82);pass(blur,c,d,1.81,0);pass(blur,d,c,0,1.81)
   }
   sun.bake(activeCam,size,target,U,level,alternate||!visual.shafts||level<2,blur);
   vals.planes.value.set(activeCam.near,activeCam.far);
   vals.viewToWorld.value.multiplyMatrices(activeCam.matrixWorld,activeCam.projectionMatrixInverse);
   vals.options.value.set(visual.outlines?1:0,visual.grade,visual.focus,visual.aperture);
   vals.bloomPower.value=bloom?.54+.72*U.fNight.value:0;
   vals.power.value=visual.exp*(1.+visual.compensate);
   vals.zoomStreak.value=visual.streaks?U.fEnergy.value:0;
   vals.flash.value=visual.shutter;vals.windshield.value=over?8:visual.cabin;
   // At the lowest preset use the four-neighbour outline plus one render target.
   const variant=DEBUG?(visual.inkTest??27):27;
   const smooth=(variant&1)&&level>0;
   const projection=activeCam.projectionMatrix.elements;
   vals.projectionScale.value.set(1/projection[0],1/projection[5]);
   const tint=(variant&16)&&level>=2&&!activeCam.isOrthographicCamera;
   vals.drawing.value.set((variant&2)&&level>0?1:0,tint?1:0,DEBUG?(visual.shadeAmount??1):1);
   if(tint){
      const fraction=level>2?2/3:.5;
      occlusion.setSize(Math.ceil(size.x*fraction),Math.ceil(size.y*fraction));
      vals.shadeSize.value.set(occlusion.width,occlusion.height);
      quad.material=wash;renderer.setRenderTarget(occlusion);renderer.render(final,ortho);
      vals.occlusion.value=occlusion.texture
   }else{vals.occlusion.value=null;occlusion.setSize(2,2)}
   if(smooth)plate.setSize(size.x,size.y);
   else plate.setSize(2,2);
   quad.material=result;renderer.setRenderTarget(smooth?plate:null);renderer.render(final,ortho);
   if(smooth){
      finish.uniforms.amount.value=DEBUG?(visual.lineAmount??1):1;
      quad.material=finish;renderer.setRenderTarget(null);renderer.render(final,ortho)
   }
   visual.stats.calls=renderer.info.render.calls;visual.stats.faces=renderer.info.render.triangles;
   visual.stats.aa=target.samples;visual.stats.hdr=target.texture.type===T.HalfFloatType
 }
 draw.warm=object=>{
    if(!target)return;
    const back=renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    try{renderer.compile(object,cam,scene)}finally{renderer.setRenderTarget(back)}
 };
 draw.rebuild=()=>{ready=false};
 draw.restore=()=>{multi=probeMSAA(renderer.getContext(),hdr);ready=false};
 return draw
}
