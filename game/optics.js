import * as T from 'three';
import {U} from './look';
import {backgroundGL} from './sidereal';
import {planetGL} from './planets';
import {bodies} from './starworks';
import {starChart} from './starchart';
const fs=backgroundGL+planetGL+bodies+`
void main(){
  vec2 screen=(gl_FragCoord.xy-resolution*.5)/min(resolution.x,resolution.y);
  vec2 p=(screen-center)*span;
  vec2 uv=p*.84;
  vec3 bg=firmament(uv);
  vec3 col=bg;
  if(target==0||target==10)col=gasGiant(p,bg,target==10);
  else if(target==1||target==2||target==8)col=landform(p,bg,target);
  else col=farBody(p,bg);
  if(!emblem){
     col*=1.-.421*smoothstep(.351,1.12,length(screen));
     col+=.021*(rnd(gl_FragCoord.xy)-.47);
  }
  // A gentle shoulder keeps highlights bright while retaining midtones.
  col=max(vec3(0.),col);
  float top=max(.001,max(max(col.x,col.y),col.z));
  float knee=max(.0,top-.861);
  col*=min(1.,(.861+knee/(1.+knee*5.84))/top);
  col+=.194*vec3(.92,.969,.997)*max(.0,knee-.042);
  float alpha=1.;
  if(emblem){
    float r=length(p);
    float light=length(max(vec3(0.),col-bg));
    alpha=smoothstep(.032,.71,light);
    if(target==0||target==10)alpha=max(alpha,1.-smoothstep(.769,.887,r));
    if(target==1||target==2||target==8)alpha=max(alpha,1.-smoothstep(1.,1.11,r));
    if(target==7)alpha=max(alpha,1.-smoothstep(1.034,1.121,r));
    if(target==5)alpha=max(alpha,1.-smoothstep(.856,1.01,r));
    if(target==3)alpha=max(alpha,1.-smoothstep(.041,.205,length(bg-col)));
    if(target==11)alpha=max(alpha,smoothstep(.12,.371,length(col-bg)));
    alpha*=1.-smoothstep(.367,.497,length(screen));
  }
  gl_FragColor=vec4(col,alpha);
}`;
const lenses=new WeakMap();
export function detector(renderer){
  if(lenses.has(renderer))return lenses.get(renderer);
  let v=value=>({value});
  let uniforms={resolution:v(new T.Vector2()),center:v(new T.Vector2()),span:v(4),stamp:v(0),seed:v(5),target:v(0),emblem:v(false),
     cold:v(new T.Color()),warm:v(new T.Color()),defocus:v(0)};
  const camera=new T.Camera(),scene=new T.Scene();
  const geometry=new T.PlaneGeometry(2,2);
  const material=new T.ShaderMaterial({uniforms,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:fs,depthTest:false,depthWrite:false});
  let mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;
  scene.add(mesh);
  let last=-1;
  function render(index=0,time=3.5,span=null,x=0,y=0,target=null,poster=false){
    let star=starChart[index];
    if(!star)return;
    if(last!==index){
      uniforms.target.value=index;uniforms.seed.value=index*6.23+3.473;
      uniforms.cold.value.set(star.cold).convertLinearToSRGB();uniforms.warm.value.set(star.warm).convertLinearToSRGB();
      last=index
    }
    uniforms.center.value.set(x,y);
    uniforms.span.value=span||star.span;
    uniforms.stamp.value=time;uniforms.emblem.value=poster;
    if(target)uniforms.resolution.value.set(target.width,target.height);
    else renderer.getDrawingBufferSize(uniforms.resolution.value);
    const before=renderer.getRenderTarget();
    renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(before)
  }
  lenses.set(renderer,render);return render
}
const moons=new WeakMap();
export function planetarium(renderer,s,force=false){
   let value=s.stars?.[s.planet]?s.planet:-1;
   if(value<0){
      U.fPlanetOn.value=0;
      return
   }
   let time=s.moments[value];
   let k=moons.get(renderer);
   if(!k){
      k={index:-1,time:-1,target:new T.WebGLRenderTarget(1024,1024,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})};
      moons.set(renderer,k)
   }
   if(force||k.index!==value||k.time!==time){
      let span=starChart[value].span*1.125;
      detector(renderer)(value,time,span,0,0,k.target,true);
      k.index=value;k.time=time
   }
   U.fPlanet.value=k.target.texture;U.fPlanetOn.value=1
}
