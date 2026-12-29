import {storyTake} from './castAudio';
import {mouthFor} from './dubbing';
import {edition,studioLines} from './edition';
import * as T from 'three';
import {takes} from './jawmotion';
import {makePrint} from './print';
import {vocalPrint} from './voicepaint';
import {style} from './look';
const {max,min,abs,sin,floor}=Math;
const decoded=[],skin=[];
// The moving face is a second, clean print conforming to the real skinned
// head. Only the four speaking characters use this shader.
function sheet(id){
   if(skin[id])return skin[id];
   const paper=id<2?makePrint(id,true):vocalPrint(id);
   const page=document.createElement('canvas');page.width=512;page.height=1024;
   page.getContext('2d').drawImage(paper,0,0);paper.width=paper.height=1;
   const tex=new T.CanvasTexture(page);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   skin[id]=tex;
   return skin[id]
}
const expression=`
uniform sampler2D inkFace;
uniform vec4 inkLip,inkGaze;
vec3 inColour(vec3 c,vec3 to,float level){return mix(c,to,clamp(level,0.,1.));}
vec3 inCharacter(vec2 p){
   float gape=inkLip.x,smile=inkLip.z;
   float cheek=abs(p.x-256.);
   float blink=inkLip.w;
   vec2 fp=p;
   // Small shifts follow the off-centre irises, with softer movement at
   // the boundary so the whites of the eye and the liner stay in place.
   float eye=(1.-smoothstep(20.,48.,abs(cheek-79.)))*(1.-smoothstep(9.,27.,abs(p.y-262.)));
   fp.xy-=vec2(inkGaze.x*7.3,inkGaze.y*4.8)*eye;
   float brow=(1.-smoothstep(27.,54.,abs(p.y-205.)))*smoothstep(9.,30.,cheek);
   fp.y+=inkGaze.z*(16.-smoothstep(22.,123.,cheek)*22.)*brow;
   fp.y-=blink*(1.-smoothstep(19.,59.,abs(p.y-257.)))*5.;
   vec2 st=vec2(fp.x,clamp(fp.y,2.,509.))/vec2(512.,-1024.)+vec2(0.,1.);
   vec3 c=texture2D(inkFace,st).rgb;
   c=mix(c,texture2D(inkFace,st-vec2(0.,.5)).rgb,smoothstep(.25,.81,blink));
   if(p.y<343.||cheek>87.||p.y>452.)return c;
   float open=smoothstep(0.,1.,gape);
   float rounding=mix(.87,1.26,inkLip.y);
   float r=mix(52.+max(smile,0.)*7.,33.*rounding+smile*3.,.96*smoothstep(.001,.66,gape));
   float u=(p.x-256.)/r;
   float taper=clamp(1.-u*u,0.,1.);
   float soft=clamp((448.-p.y)*.06,0.,1.);
   float lift=smile*11.*(1.-taper)+inkGaze.w*u*.85;
   float base=385.-lift;
   float dist=p.y-base;
   float shape=mix(taper,sqrt(taper),.77*open+(1.-inkLip.y)*.177);
   float a=(-1.46-10.43*gape)*shape,b=(1.47+24.*gape)*shape;
   float edge=max(abs(p.x-256.)-r,max(a-dist,dist-b));
   float aa=clamp(.55*fwidth(dist),.83,2.96);
   vec3 lip=vec3(.088,.012,.037);
   float mask=1.-smoothstep(.25-aa,1.09+aa,edge-.44*taper);
   if(inkGaze.w>2.)lip*=.73;
   c=inColour(c,lip,mask);
   vec3 deep=vec3(.16,.017,.035);
   float tip=smoothstep(b*.16+16.*u*u+1.6,b*.16+16.*u*u+3.9,dist);
   deep=mix(deep,vec3(.688,.09,.089),tip*(.48+.51*shape));
   float white=smoothstep(.17,.47,gape)*(.67+.33*inkLip.y);
   float teeth=(1.-smoothstep(a+max(1.,6.*inkLip.y)*shape+1.,a+max(1.,6.*inkLip.y)*shape+2.37,dist));
   deep=mix(deep,vec3(1.,.878,.726),teeth*white);
   c=inColour(c,deep,1.-smoothstep(-2.32-aa,-2.32+aa,edge));
   float lower=p.y-398.-19.*gape+3.*u;
   float shade=1.-smoothstep(1.,1.15,length(vec2((p.x-256.)/24.,lower/4.33)));
   c=inColour(c,vec3(.713,.113,.136),.29*shade*soft);
   float shine=1.-smoothstep(.44,1.224,length(vec2((p.x-251.)/9.,(lower+.834)/1.89)));
   c=inColour(c,vec3(1.,.93,.736),shine*(.24+inkGaze.w*.061));
   return c;
}
`;
export function speakingMaterial(mesh,role){
   const base=mesh.material;
   const m=style(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:base.map}),'actor');
   const lip=new T.Vector4(),gaze=new T.Vector4(0,0,0,role===2?2.37:role===0?-1.1:1.65),map=sheet(role);
   const compile=m.onBeforeCompile;
   m.onBeforeCompile=shader=>{
      compile(shader);
      Object.assign(shader.uniforms,{inkFace:{value:map},inkLip:{value:lip},inkGaze:{value:gaze}});
      shader.vertexShader='uniform vec4 inkLip;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         if(abs(surface-2.)<.1){
            float f=(1.-smoothstep(1.537,1.615,position.y))*smoothstep(.015,.105,-position.z);
            transformed.y-=f*.0061*inkLip.x;
            transformed.z+=f*.00165*inkLip.x;
         }
      `);
      shader.fragmentShader=expression+shader.fragmentShader.replace('diffuseColor*=expression;',`
          if(abs(vSurface-2.)<.1)expression.rgb=inCharacter(vec2(256.-2000.*vCut.x,2000.*(1.78-vCut.y)));
          diffuseColor*=expression;
      `)
   };
   m.customProgramCacheKey=()=> '07-faces-7';
   mesh.material=m;
   return {lip,gaze}
}
export function jawSamples(id,input=edition.voices[id]){
   return input?mouthFor(input):decoded[id]||(decoded[id]=atob(storyTake(id,studioLines[id].text)?.jaw||takes[id]))
}
export function syncJaw(lip,id,seconds,input){
   let a=jawSamples(id,input),t=max(0,seconds*24),j=floor(t);
   let left=a.charCodeAt(j)||7,right=a.charCodeAt(j+1)||7,u=t-j;
   lip.x=((left>>4)*(1-u)+(right>>4)*u)/15;
   lip.y=((left&15)*(1-u)+(right&15)*u)/15;
   return lip.x
}
export function expressionBeat(face,role,id,t,secs,duration,mood,act,drift,nod=0,input){
   const {gaze,lip}=face;
   const elapsed=min(secs,duration),end=T.MathUtils.smoothstep(elapsed,duration-.85,duration);
   if(act)syncJaw(lip,id,elapsed,input);else{lip.x=0;lip.y=.55}
   const blinkAt=1.34+((id*7+role*13)%35)*.031;
   const phase=(t+6.48-blinkAt)%6.48;
   let delta=min(phase,6.48-phase,abs(phase-3.82),id%3===1?abs(phase-3.57):8);
   lip.z=mood*(1+end*.11)+sin(.817*t+role)*.041;
   lip.w=1-T.MathUtils.smoothstep(delta,.038,.122);
   const move=sin(t*2.37+id);
   gaze.x=drift*.37+Math.tanh(3*move)*.205;
   gaze.y=.162*sin(t*2.064)+nod*.272;
   gaze.z=-mood*.556+max(0,sin(elapsed*2.67))*.195+.125*lip.x;
   return lip.x
}
