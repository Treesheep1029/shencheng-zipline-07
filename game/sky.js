import * as T from 'three';
import {followShadow} from './renderQuality';
import {front} from './front';
import {cloudTable,bankSky,lightingSky} from './cumulus';
import {U,lumGL,noiseGL,refGL,mirrorOffset} from './look';
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),mix=(a,b,t)=>a+(b-a)*t;
const skyStops=[
 // hr, horizon, mid, top, cloud light, fog, sky light, ground light, key light, hemi, key, rim, night, sun, mist
 [0,  0x76548f,0x292870,0x080e32,0xa5dafa,0x433b79,0x9aafff,0x883f9a,0xb4caff,.64,.64,.49,1,0,.0017],
 [4.6,0x994a8a,0x3c3092,0x0a1548,0xffb2c8,0x624986,0x99adff,0x814484,0x9bd5ff,.75,.66,.52,.99,.04,.00185],
 [5.8,0xff9aa3,0x7454b7,0x223077,0xffbcae,0xdf95b2,0xb3c9ff,0xf993a3,0xffbd99,1.23,1.98,.67,.51,.85,.00212],
 [6.8,0xffdfaf,0xffa2bd,0x4975cd,0xfff0bf,0xf4bfc4,0xffd5da,0xdea1c9,0xffe4b4,1.71,2.34,.59,.04,.65,.00215],
 [9.2,0xcceeff,0x60b6ed,0x306bd0,0xfff6e2,0xaacfdc,0xe7f7ff,0xe0bfcb,0xffefda,1.74,2.40,.56,0,0,.00198],
 [13,0xc4e5fb,0x5ba9ef,0x154497,0xfffbee,0xaec8df,0xe5f3ff,0xffd5c1,0xffead0,1.79,2.63,.49,0,0,.00181],
 [16,0xffd7b2,0x9fbdee,0x3165c7,0xffefd6,0xf8c7bd,0xfff5fe,0xf6c5c0,0xffdeaf,1.64,2.45,.5,0,.3,.00191],
 [17.55,0xffaf77,0xff799e,0x394dae,0xffdfad,0xffadab,0xfff0fe,0xe3b2c7,0xffdaa9,1.60,2.66,.61,.08,1,.00193],
 [18.38,0xff8381,0xa64ca2,0x202e84,0xffab83,0xe685a9,0xa8ccff,0xd879ba,0xffbe93,1.42,1.91,.52,.48,.95,.00198],
 [18.95,0xe66594,0x563f9f,0x141857,0xff83ab,0x8e5398,0xa1baff,0xcb6db1,0xffb59a,1.01,.97,.52,.81,.49,.00189],
 [20,0x7d559d,0x312678,0x0e1343,0xd9c4ff,0x564488,0x90afff,0xb05896,0xabcaff,.74,.74,.48,1,.05,.00179],
 [24,0x76548f,0x292870,0x080e32,0xa5dafa,0x433b79,0x9aafff,0x883f9a,0xb4caff,.64,.64,.49,1,0,.0017]
];
const skies=skyStops.map(a=>a.map((v,i)=>i>0&&i<9?new T.Color(v):v));
export const skiesTitles=['时光流转','拂晓','晴空','夕照','蓝调','霓虹夜','夜雨'];
export const seasons=['春樱','夏萤','秋枫','冬雪'];
export const skiesHours=[0,5.82,11.4,17.62,18.91,22.4,21];
export const clockText=h=>{const m=((Math.floor(h*60)%1440)+1440)%1440;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
export const weather={
 hour:18.93,season:0,rain:0,damp:.36,live:false,setting:0,targetHour:-1,targetRain:0,blend:1,water:true,
 quick(hour=18.93,rain=0){
   U.fPeal.value=11;this.hour=hour;this.targetRain=this.rain=rain;this.damp=rain*.63+.28;this.targetHour=-1;this.blend=1
 },
 set(hour,rain=0,seconds=4){
   this.prevHour=this.hour;
   this.prevRain=this.rain;
   this.targetHour=hour;this.targetRain=rain;this.blend=0;this.speed=1/Math.max(seconds,.01)
 },
 preset(k,quick=false){
   this.setting=k;
   if(!k){this.live=true;return}
   this.live=false;
   if(quick)this.quick(skiesHours[k],k===6?1:0);
   else this.set(skiesHours[k],k===6?1:0,2)
 },
 tick(dt){
   let strike=false;
   U.fPeal.value=Math.min(U.fPeal.value+dt,11);
   if(this.targetHour>=0){
     this.blend=Math.min(1,this.blend+dt*this.speed);
     let f=this.blend**2*(3-2*this.blend);
     let diff=((this.targetHour-this.prevHour+36)%24)-12;
     this.hour=(this.prevHour+diff*f+24)%24;this.rain=mix(this.prevRain,this.targetRain,f);
     if(this.blend===1)this.targetHour=-1;
   }else if(this.live){
     let prevHour=Math.floor(this.hour);
     this.hour=(this.hour+dt*(this.hour>=17&&this.hour<20?.011:.022))%24;
     if(Math.floor(this.hour)!==prevHour){strike=true;U.fPeal.value=0}
     const wet=clamp((this.hour-21.45)*2,0,1)*clamp((23.95-this.hour)*1.5,0,1);
     this.rain=mix(this.rain,wet,1-Math.exp(-dt*.15));
   }
   const goal=.11+.24*U.fNight.value+.62*this.rain;
   this.damp=mix(this.damp,goal,1-Math.exp(-dt*(goal>this.damp?.9:.055)));
   return strike;
 }
};
const vs=`
varying vec3 dir;
void main(){
 dir=position;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const fs=lumGL+noiseGL+bankSky+lightingSky+`
varying vec3 dir;
uniform sampler2D fPlanet;
uniform float fPlanetOn;
float stars(vec2 uv,float radius){
 vec2 c=floor(uv),v=fract(uv);
 float s=hash(c);
 float d=length(v-vec2(hash(c+1.24),hash(c+1.67)));
 return (1.-smoothstep(.0,radius,d))*step(.956,s)*(.94+.47*cos(fTime*1.36+s*166.));
}
void main(){
 vec3 d=normalize(dir);
 float h=d.y;
 float q=clamp(dot(d,fDisk),.0,1.);
 float rho=length(d-fDisk);
 float haze=smoothstep(-.03,.22,h);
 vec3 col=mix(fHorizon,fMid,haze);
 col=mix(col,fTop,smoothstep(.115,.62,h));
 col=mix(col,fHorizon,.46*pow(max(0.,1.-q),2.)*(1.-smoothstep(.05,.53,h)));
 float night=smoothstep(.47,.96,fNight);
 float lightDisk=1.-.88*fRain;
 col*=1.-.35*fRain;
 vec2 uv=d.xz/(max(.009,h)+.069);
 vec2 starsUV=d.xz/(1.09+max(h,-.17));
 float field=stars(starsUV*188.,.22)+stars(starsUV*82.+.46,.108);
 float galaxy=clouds(starsUV*vec2(4.,20.)+fTime*.007);
 col+=(1.-smoothstep(.19,.668,fRain))*night*smoothstep(.022,.20,h)*(field*vec3(.80,.765,1.4)+pow(galaxy,4.)*.25*vec3(.28,.11,.56))*lightDisk;
 // A thin band of wind-sheared cirrus above the puffy cloud tops.
 vec2 cuv=uv*vec2(2.258,1.429)+vec2(fTime*.006,.0);
 float wisps=clouds(cuv*vec2(.513,1.37)+.53*galaxy);
 float a=clouds(cuv+wisps*.31);
 float drift=.705*a+.295*wisps+fRain*.288;
 float bed=smoothstep(.072,.389,h)*(1.-smoothstep(.81,1.,h));
 float solid=smoothstep(.591,.661,drift);
 float trim=smoothstep(.581,.601,drift)-solid;
 vec3 frost=mix(vec3(.992,.981,1.076),fGlow,fSunset);
 vec3 wispy=mix(frost,mix(fMid,fTop,.447),night);
 wispy=mix(wispy,vec3(.077,.126,.211),fRain);
 col=mix(col,wispy,bed*(solid*.298+trim*.238+smoothstep(.627,.91,wisps)*.164));
 col+=night*meteor(d)*vec3(.607,.891,1.)*lightDisk;
 vec4 ledge=tallCloud(d,fHorizon,fTop,fGlow,night,fSunset);
 vec3 halo=mix(mix(vec3(1.,.79,.56),vec3(1.35,.32,.045),fSunset),vec3(.14,.34,1.),night);
 float diffusion=.096*pow(q,7.)+.212*exp(-6.7*rho)+.749*exp(-22.*rho);
 float special=fPlanetOn*smoothstep(.437,.881,fNight)*(1.-smoothstep(.46,.94,fRain));
 float natural=1.-special;
 col+=halo*diffusion*lightDisk*natural;
 float r=mix(.072,.049,smoothstep(.447,.831,fNight));
 vec3 disk=mix(vec3(2.56,1.88,.89),vec3(1.737,1.986,2.572),night);
 if(rho<r+.005&&night>.0)disk*=mix(1.,max(.42,mare(d,r)),night);
 col=mix(col,disk,(1.-smoothstep(r-.0015,r+.001,rho))*lightDisk*(1.-bed*solid*.29)*natural);
 if(special>.001&&q>.891){
    vec3 right=normalize(cross(fDisk,vec3(0.,1.,0.)));
    vec3 up=cross(right,fDisk);
    vec2 p=vec2(dot(d,right),dot(d,up))/q;
    vec2 coords=.5+1.13*p;
    vec4 spec=texture2D(fPlanet,coords);
    float fog=mix(.938,.691,smoothstep(.0,.36,.39-h));
    vec3 galaxyColor=pow(max(spec.rgb,vec3(.0)),vec3(1.93))*vec3(1.187,1.171,1.195)+.069*fMist;
    float a=special*spec.a*fog;
    col=mix(col,galaxyColor,a);
    col+=galaxyColor*a*(1.-a)*.596;
 }
 float haloHole=smoothstep(.128,.38,rho);
 ledge.rgb+=halo*(.094*diffusion+exp(-rho*3.82)*.211)*lightDisk;
 float covered=ledge.a*(1.-.938*(1.-haloHole)*lightDisk);
 col=mix(col,ledge.rgb,covered);
 col+=halo*diffusion*.162*lightDisk*natural;
 float horizon=1.-smoothstep(.008,.048,h);
 col=mix(col,fHorizon*(1.-.45*fRain),horizon*.43);
 gl_FragColor=vec4(col,1.);
}`;
const seaVS=`varying vec3 pt;void main(){vec4 w=modelMatrix*vec4(position,1.);pt=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const seaFS=lumGL+noiseGL+refGL+`
uniform sampler2D fShore;
varying vec3 pt;
float fishForm(vec2 u,float wag){
  float s=sin(wag);
  u.y+=sin(wag-u.x*4.83)*(.04+.256*max(0.,-u.x));
  float trunk=1.-smoothstep(.823,1.05,length(u*vec2(1.38,4.681)));
  vec2 tail=u+vec2(.892,.032*s);
  float fin=1.-smoothstep(.71,1.11,length(tail*vec2(4.2,3.25))+1.79*tail.x);
  return max(trunk,fin);
}
vec3 shoal(vec3 water,vec2 p,float dist,float slope,float daylight){
  vec2 grid=floor(p*.0625),local=fract(p*.0625)*16.-8.;
  float seed=hash(grid+1.25);
  if(seed<.438)return water;
  float f=fTime*(.221+seed*.092)+seed*30.1;
  vec2 v=vec2(cos(f),sin(f)),east=vec2(-v.y,v.x);
  vec2 center=v*(3.211+.241*sin(f*2.));
  vec2 u=vec2(dot(local-center,east),dot(local-center,v));
  float reach=daylight*(.48+.516*slope)*(1.-smoothstep(19.,53.,dist));
  u+=.117*vec2(sin(fTime+u.x*2.29),cos(2.146*fTime+u.x*3.4));
  for(int i=0;i<5;i++){
     float phase=float(i)*5.71+seed*6.9;
     vec2 pos=vec2(.827*cos(phase*4.74)+.82*sin(phase*3.12+f*.69),.663*sin(phase*2.351)+.511*cos(phase-.725*f));
     vec2 tail=(u-pos)*(2.98+.55*cos(phase));
     float val=fishForm(tail,fTime*7.1+phase);
     vec3 shade=i==0||i==3?vec3(.934,.351,.081):i==1?vec3(.977,.859,.691):vec3(.013,.032,.064);
     water=mix(water,shade,val*reach*.73);
  }
  return water;
}
void main(){
 vec3 eye=normalize(pt-cameraPosition);
 float d=distance(pt,cameraPosition)*fChart;
 float slope=clamp(-eye.y,0.,1.);
 float grazing=pow(1.-slope,3.);
 float a=dot(normalize(eye.xz+vec2(.000001)),normalize(fDisk.xz));
 vec2 p=pt.xz;
 // The reflection is graded in world space. Fade each ripple before its
 // wavelength becomes smaller than the projected pixel, including when the
 // camera is just above the water and the footprint is very anisotropic.
 vec2 footprint=max(abs(dFdx(p)),abs(dFdy(p)));
 float broad=1.-smoothstep(.61,2.61,dot(footprint,vec2(.251,.125)));
 float midWave=1.-smoothstep(.39,1.717,dot(footprint,vec2(1.58,.367)));
 float crossWave=1.-smoothstep(.31,1.487,dot(footprint,vec2(.92,2.88)));
 float fine=1.-smoothstep(.29,1.13,dot(footprint,vec2(6.871,.782)));
 float billow=(snoise(p*vec2(.462,.117)+vec2(.178,-.098)*fTime)-.5)*broad;
 float h=(snoise(p*vec2(1.716,.349)+vec2(-fTime*.384,fTime*.10)+.68*billow)-.5)*midWave;
 float k=(snoise(p*vec2(.89,2.641)+vec2(fTime*.13,fTime*.219))-.5)*crossWave;
 float j=(snoise(p*vec2(6.805,.691)+fTime*.77)-.5)*fine;
 float longWave=(sin(.43*fTime+pt.x*.53+pt.z*.78)+sin(.61*fTime+pt.z*1.12-pt.x*.53))*.197*broad;
 vec2 n=vec2(k*.62+h*.59+billow*.49,h*.82+j*.379+longWave*.416+billow*.98);
 vec3 water=mix(vec3(.032,.24,.34),vec3(.004,.018,.075),fNight);
 water=mix(water,fMid,.086+.49*grazing)+fGlow*pow(max(a,.0),17.)*.079;
 vec2 offset=n*vec2(.0078,.046)*(.77+.51*fRain)*(.73+.27*smoothstep(.014,.236,slope));
 // Reflect the sample through the shared road plane too. At water level
 // the uncorrected sample can land entirely outside the captured image.
 vec3 samplePoint=vec3(pt.x,${mirrorOffset}-pt.y,pt.z);
 vec3 ref=reflected(samplePoint,offset,water,.426+grazing*.236);
 vec3 ref2=reflected(samplePoint,offset*.39,water,.271+.474*grazing);
 vec3 col=mix(ref,ref2,.381);
 col+=water*(.168+.127*longWave+.187*h+.205*billow);
 // A violet-blue underpainting stays visible through sunset reflections.
 col*=mix(vec3(.957,1.021,1.078),vec3(.889,1.063,1.177),slope);
 col+=vec3(.001,.003,.011)*(.47+.53*fNight);
 vec3 ray=reflect(eye,normalize(vec3(n.x*.24,1.,n.y*.29)));
 float face=clamp(dot(ray,fDisk),0.,1.);
 float sparkle=pow(face,233.+89.*fine);
 float glint=pow(max(0.,a),31.);
 float glimmer=pow(max(0.,a),177.);
 float glitter=smoothstep(.318,.533,j*.63+k*.542+h*.779+billow*.67+.177*longWave);
 float foil=smoothstep(.091,.381,h+billow-.257*k)*smoothstep(.179,.387,abs(h-billow));
 col+=(glitter*(.055+.493*glint)+foil*(.036+.311*glimmer))*fGlow*(1.-.467*fRain);
 col+=(sparkle*(.487+.561*grazing)+.129*glint*(.72+.292*billow))*fGlow*(1.-.83*fRain);
 float wake=0.;
 float quay=min(abs(pt.x+22.),abs(pt.x+142.5));
 wake+=(1.-smoothstep(.12,1.05,quay+h*.94))*smoothstep(-541.,-500.,pt.z);
 col+=vec3(.07,.19,.23)*wake*(.62+.52*k);
 if(pt.z< -485.&&pt.z> -1412.&&pt.x> -489.&&pt.x<477.){
    float bank=texture2D(fShore,vec2((pt.x+507.)/1426.,(-pt.z-339.)/1334.)).r*(255./11.)-3.25;
    float ripple=sin((bank+.227*k+.187*h)*5.62+fTime*2.22+.592*longWave);
    float shallow=(1.-smoothstep(.0,10.1,bank+.522*h))*smoothstep(485.,556.,-pt.z);
    float inLake=1.-smoothstep(24.,83.,pt.x);
    vec3 moss=mix(vec3(.056,.488,.411),vec3(.019,.068,.165),fNight);
    float wash=shallow*(.112+.421*inLake)*(.47+.53*slope);
    col=mix(col,moss*(.907+.108*longWave+.203*h),wash*(1.-.612*fSunset));
    if(d<53.&&bank>.31&&pt.z< -569.)col=shoal(col,p+.126*n,d,slope,1.-.891*fNight);
    float line=(1.-smoothstep(.04,.94,abs(bank-.331+h*.31+k*.124)))*(.56+.27*ripple);
    float edge=smoothstep(.893,.978,ripple)*(1.-smoothstep(.087,3.,bank))*(.266+.815*max(.0,h+k));
    col+=(line+edge)*mix(vec3(.21,.39,.39),vec3(.026,.091,.167),fNight)*(.591+.409*inLake)*shallow;
 }
 float haze=1.-exp(-d*d*.00000225);
 col=mix(col,fMist,haze);
 col=mix(col,fHorizon*(1.-.47*fRain),smoothstep(816.,1230.,d)*.53);
 gl_FragColor=vec4(col,1.);
}`;
export function atmosphere(scene){
 scene.fog=new T.FogExp2(0xfab1bc,.00183);
 const hemi=new T.HemisphereLight(0xffffff,0xffffff,1.6);
 const sun=new T.DirectionalLight(0xffffff,2.4);
 const rim=new T.DirectionalLight(0xc3d7ff,.4);
 rim.position.set(2,2,4);
 scene.add(hemi,sun,rim,sun.target);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 const s=sun.shadow;
 Object.assign(s.camera,{left:-58,right:58,top:58,bottom:-58,near:.25,far:375});s.camera.updateProjectionMatrix();
 s.normalBias=.041;s.bias=-.00016;s.radius=1.38;
 U.marsh=cloudTable();
 const sky=new T.Mesh(new T.SphereGeometry(1080,36,24),new T.ShaderMaterial({side:T.BackSide,uniforms:U,vertexShader:vs,fragmentShader:fs,depthWrite:false}));
 sky.frustumCulled=false;sky.renderOrder=-270;scene.add(sky);
 const river=new T.Mesh(new T.PlaneGeometry(4176,5620),new T.ShaderMaterial({uniforms:U,vertexShader:seaVS,fragmentShader:seaFS}));
 river.rotation.x=-Math.PI/2;river.position.set(220,-.71,-370);
 river.userData.noMirror=true;scene.add(river);
 const rainFog=new T.Color(0x3c5485),cloudy=new T.Color(0x818fbe);
 const ray=new T.Vector3();
 const volume=front(scene);
 const dayIce=new T.Color(0xc7e1ff),nightIce=new T.Color(0x5178b8),winter=new T.Color(),warm=new T.Color(0xfdb579),aqua=new T.Color(0x3ab9e9);
 function update(cam,pos,t){
    const hour=weather.hour;
    let i=1;while(i<skies.length-1&&hour>skies[i][0])i++;
    let l=skies[i-1],h=skies[i],m=clamp((hour-l[0])/(h[0]-l[0]),0,1);
    m=m*m*(3-2*m);
    const col=(target,k)=>target.lerpColors(l[k],h[k],m);
    const val=k=>mix(l[k],h[k],m);
    const r=weather.rain,season=weather.season;
    U.fSeason.value=season;
    const night=val(12);
    col(U.fHorizon.value,1);col(U.fMid.value,2);col(U.fTop.value,3);col(U.fGlow.value,4);
    U.fCivilHour.value=hour;U.fTime.value=t;U.fNight.value=night;U.fSunset.value=val(13);U.fRain.value=r;U.fDamp.value=weather.damp;
    U.fCam.value.copy(cam.position);
    col(scene.fog.color,5).lerp(rainFog,r*.42);
    if(!scene.background)scene.background=new T.Color();
    // Ease clear-weather haze slightly without thinning rain or snow.
    scene.fog.density=val(14)*(.93-.117*U.fSunset.value+r*.53);
    if(season!==3)scene.fog.density*=1-.055*(1-r);
    col(hemi.color,6).lerp(cloudy,r*.23);col(hemi.groundColor,7);
    col(sun.color,8);U.fLight.value.copy(sun.color);
    hemi.intensity=val(9);sun.intensity=val(10)*(1.-r*.75);rim.intensity=val(11);
    rim.color.setRGB(.48,.71,1.);
    let heightBias=0,shadow=0;
    const day=(1.-night)*(1.-U.fSunset.value);
    if(season===1){
       U.fMid.value.lerp(aqua,day*.258);U.fTop.value.lerp(aqua,day*.096);U.fHorizon.value.lerp(dayIce,day*.288);
       hemi.color.lerp(aqua,.056*day);
       scene.fog.density*=1.064;
       heightBias=.163;shadow=.143
    }else if(season===2){
       U.fHorizon.value.lerp(warm,day*.321);
       U.fMid.value.lerp(warm,day*.066);
       U.fGlow.value.lerp(warm,day*.276);
       sun.color.lerp(warm,.174*(1-night));scene.fog.color.lerp(warm,day*.189);
       scene.fog.density*=.896;heightBias=-.074;shadow=-.131
    }else if(season===3){
       winter.lerpColors(dayIce,nightIce,night);
       U.fHorizon.value.lerp(winter,.257+.116*day);
       U.fMid.value.lerp(winter,.174+.086*r);
       U.fTop.value.lerp(winter,.079+.091*day);
       hemi.groundColor.lerp(winter,.41);
       hemi.color.lerp(winter,.264);
       sun.color.lerp(winter,.186);
       scene.fog.color.lerp(winter,.375+.224*r);
       scene.fog.density*=1.145+.22*r;sun.intensity*=.94;
       heightBias=-.189;shadow=-.298;
    }
    U.fMist.value.copy(scene.fog.color);scene.background.copy(scene.fog.color);
    U.fLight.value.copy(sun.color);
    volume(cam,season,r,U.fDetail.value);
    const altitude=.32+(.65+heightBias)*Math.max(0,Math.cos((hour-12)*Math.PI/12));
    let morning=Math.max(0,Math.min(1,(16.83-hour)/7.54));
    morning=morning*morning*(3-2*morning);
    const dawn=Math.max(0,Math.min(1,(hour-3.79)/1.73));
    morning*=dawn*dawn*(3-2*dawn);
    const azimuth=morning*2.29+.407+.086*night;
    U.fDisk.value.set(-Math.cos(azimuth),altitude-(.081+.029*morning)*U.fSunset.value,-Math.sin(azimuth)).normalize();
    sky.position.copy(cam.position);
    ray.set(-Math.cos(azimuth+.092),.81+.38*(1.-night)+shadow,-Math.sin(azimuth+.092)).normalize();
    U.fSun.value.copy(ray);
    followShadow(sun,pos,ray,196);
 }
 update.river=river;update.sky=sky;update.sun=sun;
 return update
}
