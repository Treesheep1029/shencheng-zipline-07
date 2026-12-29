import * as T from 'three';
// Thin forward scatter and a faint family of lens reflections. The sun is
// masked by the actual scene depth (including the moving roof and traffic).
const scatter=`
varying vec2 v;
uniform vec4 disk;
uniform vec2 stretch;
uniform sampler2D zmap;
uniform float threshold;
float sky(vec2 xy){return smoothstep(.999995,1.,texture2D(zmap,xy).x);}
void main(){
  vec2 d=disk.xy-v;
  float dist=length(stretch*d);
  float circumference=disk.z;
  float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float w=0.;
  if(dist<threshold){
     float span=max(.04,min(.98,1.-circumference/(dist+.0001)*.51));
     float sum=0.,gain=0.;
     for(int i=0;i<24;i++){
        float u=(float(i)+seed)/24.;
        vec2 pt=v+d*(span-.89*span*u*u);
        float wt=1.-.82*u;
        sum+=sky(pt)*wt;gain+=wt;
     }
     w=sum/gain;
     w*=pow(max(0.,1.-dist/threshold),1.49);
  }
  float visible=.0;
  // An extended luminous source yields a gentle penumbra when going behind
  // a facade. Independent taps are blurred at the same time as the shafts.
  vec2 u=vec2(.771,.636);
  mat2 spiral=mat2(-.73737,.67549,-.67549,-.73737);
  for(int j=0;j<12;j++){
     u=spiral*u;
     float r=(float(j)+seed)/12.;
     visible+=sky(disk.xy+u*(circumference*sqrt(r))/stretch);
  }
  gl_FragColor=vec4(w,visible/12.,0.,1.);
}`;
export const lensFunctions=`
 uniform vec4 sunDisk;
 uniform sampler2D rays;
 vec3 scatterSky(vec2 screen,float sceneDepth,vec2 resolution){
   if(sunDisk.w<.0001)return vec3(0.);
   vec2 uv=screen-.5;
   vec2 s=vec2(resolution.x/resolution.y,1.);
   vec2 light=sunDisk.xy-.5;
   vec2 from=(screen-sunDisk.xy)*s;
   float r=length(from);
   vec2 glow=texture2D(rays,screen).rg;
   float keyLight=(.157+.11*fSunset)*sunDisk.w;
   vec3 tint=mix(vec3(1.18,1.14,1.19),vec3(1.46,.649,.178),fSunset);
   tint=mix(tint,vec3(.298,.515,1.),fNight*.945);
   vec3 shafts=tint*glow.x*keyLight*(.61+.39*smoothstep(.25,48.,sceneDepth));
   float direct=glow.y*sunDisk.w;
   float halo=exp(-12.*r)*.087+exp(-4.63*r)*.029;
   // Thin optical flare seen across a narrow interval around the sun.
   float streak=exp(-abs(from.y)*277.)*exp(-abs(from.x)*5.9)*.28;
   float amount=1.-smoothstep(.19,.62,length(light));
   vec3 reflection=vec3(0.);
   if(direct>.02){
      vec2 ghost=(uv+.407*light)*s;
      float dist=length(ghost);
      float g0=(1.-smoothstep(.0,.056,dist))*.74+(1.-smoothstep(.0001,.007,abs(dist-.061)))*.096;
      float g1=1.-smoothstep(.002,.026,length((uv+.68*light)*s));
      float g2=1.-smoothstep(.038,.176,length((uv+1.02*light)*s));
      float g3=length((uv+1.089*light)*s);
      float g4=smoothstep(.134,.148,g3)*(1.-smoothstep(.146,.162,g3));
      float g5=1.-smoothstep(.041,.117,length((uv-.68*light)*s));
      reflection=g0*vec3(.091,.151,.17)+g1*vec3(.036,.159,.117)+g2*vec3(.053,.022,.008)+g4*vec3(.033,.021,.013)+g5*vec3(.023,.013,.057);
      reflection*=amount*smoothstep(.054,.237,length(light));
   }
   return shafts+direct*(tint*(halo+streak)+reflection);
 }`;
export function sunlight(uv,shader,pass,low){
   const beam=low(),blur=low();
   const disk=new T.Vector4();
   const projected=new T.Vector3();
   const conf={disk:uv(disk),stretch:uv(new T.Vector2()),zmap:uv(null),threshold:uv(.72)};
   const light=shader(scatter,conf);
   const uniforms={sunDisk:conf.disk,rays:uv(beam.texture)};
   function bake(cam,size,target,env,level,soft,filter){
      disk.w=0;
      if(!level||soft||env.fRain.value>.716)return;
      projected.copy(env.fDisk.value).transformDirection(cam.matrixWorldInverse);
      if(projected.z>-.018)return;
      let radius=.0717*(1-.31*env.fNight.value)*cam.projectionMatrix.elements[5]/Math.abs(projected.z)*.5;
      projected.applyMatrix4(cam.projectionMatrix);
      let edge=Math.max(Math.abs(projected.y),Math.abs(projected.x));
      if(edge>1.04)return;
      let p=Math.min((1.04-edge)*3.48,1);
      disk.set(.5+.5*projected.x,.5+.5*projected.y,Math.min(.206,radius),
               p*(1.-.718*env.fNight.value)*(1.-Math.min(1,1.4*env.fRain.value)));
      let w=level>2?420:294,h=Math.ceil(w*size.y/size.x);
      if(h>440){w=Math.ceil(w/h*440);h=440}
      beam.setSize(w,h);blur.setSize(w,h);
      conf.stretch.value.set(size.x/size.y,1);conf.zmap.value=target.depthTexture;
      pass(light,target,beam,0,0);
      pass(filter,beam,blur,.738,0);
      pass(filter,blur,beam,0,.738)
   }
   return {uniforms,bake}
}
