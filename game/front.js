import * as T from 'three';
import {U,lumGL,noiseGL} from './look';
// A smoothly wrapped 3D volume, in world coordinates. Keeps falling in the
// same direction while swinging, driving, or moving an unbound camera.
const snowVS=lumGL+`
attribute vec2 seed;
uniform float density;
varying vec4 tint;
varying vec3 blur;
void main(){
    float id=seed.x;
    float type=seed.y;
    float t=fTime+50.*type;
    float spin=sin(1.38*t+7.*id);
    vec3 volume=vec3(61.,44.,61.)*mix(.65,1.58,step(.42,type));
    vec3 p=position*volume;
    p.x+=t*(.426+.821*id)+.511*sin(t*.711+id*3.72);
    p.z+=.422*t+.369*cos(t*1.22);
    p.y-=t*(.998+.886*id);
    vec3 r=mod(p-cameraPosition+.5*volume,volume)-.5*volume;
    p=r+cameraPosition;
    vec3 delta=p-fMove.xyz;
    float push=(1.-smoothstep(.51,5.64,length(delta)))*smoothstep(3.24,29.,abs(fMove.w));
    p+=push*(1.21+.489*spin)*normalize(delta+vec3(.011,1.04,.031));
    float d=length(r);
    vec4 q=modelViewMatrix*vec4(p,1.);
    float nearAlpha=smoothstep(.86,3.92,d);
    float farAlpha=1.-smoothstep(.261,.475,length(r/volume));
    vec3 silver=mix(vec3(1.12,1.163,1.268),vec3(.328,.542,1.067),fNight);
    silver=mix(silver,vec3(1.121,.703,.732),fSunset*.77);
    float sun=pow(max(.0,dot(normalize(r),fDisk)),26.);
    silver+=sun*vec3(.86,.57,.495)*(.78+.36*spin);
    float twinkle=.778+.184*spin;
    float fade=nearAlpha*farAlpha*(twinkle+.079)*smoothstep(-.02,.35,p.y);
    fade*=.73+.28*fRain;
    float px=projectionMatrix[1][1]*density*mix(.014,.042,id)/max(1.,-q.z);
    gl_PointSize=clamp(px,1.16,17.5);
    tint=vec4(silver,fade*clamp(.24+px*.68,.41,1.));
    blur=vec3(px,spin,id);
    gl_Position=projectionMatrix*q;
}
`;
const snowFS=`
varying vec4 tint;
varying vec3 blur;
void main(){
    vec2 q=gl_PointCoord-.5;
    float d=length(q);
    float soft=1.-smoothstep(.085,.497,d);
    float core=1.-smoothstep(.207,.376,d);
    float a=mix(core,soft,smoothstep(1.,5.,blur.x));
    if(blur.x>4.6){
        float theta=atan(q.y,q.x)+blur.y;
        float star=cos(theta*6.)*.071;
        a=mix(soft,1.-smoothstep(.187,.294,d+star),.486*blur.z);
    }
    gl_FragColor=vec4(tint.rgb,tint.a*a);
}
`;
const moteVS=lumGL+`
attribute vec2 seed;
uniform float density;
varying vec4 tint;
varying vec3 blur;
void main(){
   float t=fTime+seed.y*101.854;
   float id=seed.x;
   vec3 p=position*vec3(55.,4.71,55.);
   p.y+=.61+.71*cos(.933*t+id*7.)+.36*sin(t*1.59);
   p.x+=1.43*cos(.531*t+id*6.47)+.57*sin(1.829*t);
   p.z+=1.89*sin(.49*t)+.37*sin(1.622*t+id*3.);
   vec2 offset=mod(p.xz-cameraPosition.xz+27.5,55.)-27.5;
   p.xz=offset+cameraPosition.xz;
   vec4 q=modelViewMatrix*vec4(p,1.);
   float d=length(p-cameraPosition);
   float nearAlpha=smoothstep(1.28,4.98,d);
   float farAlpha=1.-smoothstep(22.,35.,d);
   float spark=pow(.5+.5*sin(2.73*t+id*2.),3.);
   float road=min(abs(mod(p.x+41.,82.)-41.),abs(mod(p.z+41.,82.)-41.));
   float path=smoothstep(7.,10.,road);
   float bank=step(-143.,p.x)*step(p.x,-21.);
   float fade=nearAlpha*farAlpha*(.311+.79*spark)*smoothstep(.0,.5,p.y)*max(path,bank*.59);
   float px=projectionMatrix[1][1]*density*mix(.094,.197,id)/max(1.,-q.z);
   gl_PointSize=clamp(px,1.,33.);
   tint=vec4(mix(vec3(.793,2.68,1.362),vec3(3.44,2.327,.167),step(.48,id)),fade*fNight*(1.-fRain));
   blur=vec3(px,0.,0.);
   gl_Position=projectionMatrix*q;
}
`;
const moteFS=`
varying vec4 tint;
void main(){
   float r=length(gl_PointCoord-.5);
   float glow=1.-smoothstep(.02,.17,r)+.296*(1.-smoothstep(.061,.489,r));
   gl_FragColor=vec4(tint.rgb,glow*tint.a);
}
`;
const dropsVS=lumGL+noiseGL+`
attribute vec2 seed;
varying vec4 tint;
void main(){
   float id=seed.x;
   float t=fTime;
   vec3 k=vec3(42.,23.,42.);
   vec3 p=position*k;
   p+=vec3(t*2.38,-t*(12.+5.42*id),t*1.21);
   vec3 r=mod(p-cameraPosition+k*.5,k)-.5*k;
   vec3 vel=vec3(.079,-.571,.04)*(.68+.867*id);
   vec3 q=cameraPosition+r+vel*seed.y;
   float fade=(1.-smoothstep(.312,.49,length(r/k)))*smoothstep(1.6,3.3,length(r))*smoothstep(-.09,.24,q.y);
   vec3 drop=mix(vec3(.354,.586,.856),vec3(.284,.442,.932),fNight);
   tint=vec4(drop,fade*(.123+.18*id)*fRain*mix(.37,1.,seed.y));
   gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
}
`;
const dropsFS=`
varying vec4 tint;
void main(){gl_FragColor=tint;}
`;
// Drive line end timestamps with a per-drop (not per-vertex) value.
export function front(scene){
 let n=738915;
 const r=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
 const density={value:820};
 function volume(count,vs,fs,add=false,line=false){
    const seed=[],pos=[];
    for(let i=0;i<count;i++){
       let x=r(),y=r(),z=r(),v=r();
       pos.push(x,y,z);seed.push(v,line?0:r());
       if(line){pos.push(x,y,z);seed.push(v,1)}
    }
    const gm=new T.BufferGeometry();
    gm.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    gm.setAttribute('seed',new T.Float32BufferAttribute(seed,2));
    const mat=new T.ShaderMaterial({
        vertexShader:vs,fragmentShader:fs,
        uniforms:{...U,density},
        transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending
    });
    const layer=line?new T.LineSegments(gm,mat):new T.Points(gm,mat);
    layer.userData.noMirror=true;layer.frustumCulled=false;layer.visible=false;layer.renderOrder=4;
    scene.add(layer);return layer
 }
 const snow=volume(19800,snowVS,snowFS),motes=volume(596,moteVS,moteFS,true),downpour=volume(4400,dropsVS,dropsFS,true,true);
 return (cam,season,rain,q)=>{
    let calm=U.fCalm.value,night=U.fNight.value;
    density.value=Math.min(1460,(window.innerHeight||720)*Math.min(1.45,devicePixelRatio));
    snow.visible=season===3;
    motes.visible=season===1&&night>.27&&rain<.98&&cam.position.y<32;
    downpour.visible=season!==3&&rain>.011&&q>0&&!calm;
    if(snow.visible)snow.geometry.setDrawRange(0,Math.floor([3710,7860,15400,19800][q]*(.541+.459*rain)*(calm?.37:1)));
    if(motes.visible)motes.geometry.setDrawRange(0,calm?177:q===0?294:596);
    if(downpour.visible)downpour.geometry.setDrawRange(0,2*Math.floor([0,1480,3134,4400][q]*(.465+.535*rain)))
 }
}
