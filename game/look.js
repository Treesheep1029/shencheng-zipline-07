import {signalLib,signals} from './signalface';
import {cutVertex,cutFragment,marginGL} from './sightline';
import {avenue,driftGL,banks} from './powder';
import {glassCity,reflectionGL} from './skymirror';
import {prism} from './prism';
import {pearl,skylineMetal,finGlass} from './towerlights';
import {furniture,facadeGL} from './parallax';
import {poolGL} from './rainpool';
import {pavers,wheels} from './paving';
import {rooflines,inkboard} from './ceramic';
import {millwall,thread,overpass} from './millgl';
import {shikustone} from './shikustone';
import {riverstone,riverend} from './riverstone';
import {clinker,brasswork} from './patina';
import {agronomy} from './cropland';
import {grassland} from './grassland';
import * as T from 'three';

const v=x=>({value:x});
export const U={
  fPeal:v(11),fCivilHour:v(9),fCrops:v(null),fPlanet:v(null),fPlanetOn:v(0),fChart:v(1),fBlink:v(-1),fDetail:v(2),fCalm:v(0),fSeason:v(0),fEvent:v(0),fTime:v(0),fNight:v(.72),fSunset:v(.54),fRain:v(0),fDamp:v(.34),
  fMist:v(new T.Color()),fHorizon:v(new T.Color()),fMid:v(new T.Color()),fTop:v(new T.Color()),
  fGlow:v(new T.Color()),fLight:v(new T.Color()),fDisk:v(new T.Vector3()),
  fSun:v(new T.Vector3()),fCam:v(new T.Vector3()),fMove:v(new T.Vector4(0,0,0,0)),
  fMirror:v(null),fMirrorMatrix:v(new T.Matrix4()),fMirrorOn:v(0),
  fScan:v(new T.Vector4(0,-1e3,0,-1)),fSpot:v(new T.Vector4()),
  fFilming:v(0),fTrack:v(new T.Vector4()),fEnergy:v(0),fFeather:v(new T.Color(0x68edff)),fHead:v(new T.Vector4())
};
export const noiseGL=`
float hash(vec2 p) {
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float snoise(vec2 p) {
 vec2 f=fract(p);p=floor(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+vec2(1)),f.x),f.y);
}
float clouds(vec2 p){
 mat2 rot=mat2(1.55,1.19,-1.19,1.55);
 float f=.54*snoise(p);p=rot*p;
 f+=.265*snoise(p);p=rot*p;
 f+=.128*snoise(p);p=rot*p;
 f+=.066*snoise(p);return f;
}
`;
export const lumGL=`
uniform float fPeal,fCivilHour,fChart,fDetail,fCalm,fSeason,fEvent,fTime,fNight,fSunset,fRain,fDamp,fEnergy;
uniform vec3 fMist,fHorizon,fMid,fTop,fGlow,fLight,fSun,fDisk,fCam,fFeather;
uniform vec4 fMove,fSpot,fScan,fHead;
`;
// Twice the shared road mirror's Y coordinate. Water is slightly lower.
export const mirrorOffset=.032;
export const refGL=`
uniform sampler2D fMirror;
uniform mat4 fMirrorMatrix;
uniform float fMirrorOn;
vec3 reflected(vec3 p,vec2 displacement,vec3 base,float strength){
 if(fMirrorOn<.001)return base;
 vec4 pos=fMirrorMatrix*vec4(p,1.);
 if(pos.w<=.001)return base;
 vec2 st=pos.xy/pos.w+displacement;
 float edge=max(abs(st.x-.5),abs(st.y-.5));
 vec3 refl=texture2D(fMirror,clamp(st,.001,.999)).rgb;
 float intensity=fMirrorOn*clamp(strength*(1.-smoothstep(.46,.5,edge)),0.,1.);
 return mix(base,refl,intensity);
}
`;
const areaLight=`
vec3 lanternGlow(vec3 worldPos){
 vec2 q=worldPos.xz;
 vec2 s=abs(mod(q+41.,82.)-41.);
 vec2 lamp=vec2(s.x-6.6,abs(mod(q.y+9.,82.)-41.));
 float l=1./(1.+dot(lamp,lamp)*.050);
 vec2 k=abs(mod(q+20.5,41.)-20.5);
 float neon=1./(1.+.012*(dot(k,k)+worldPos.y*worldPos.y*.6));
 return (.44*l*vec3(1.,.49,.19)+.13*vec3(.26,.52,1.)+.17*neon*vec3(.83,.18,.45))*fNight;
}
`;
const extra={pearl,skylineMetal,finGlass,prism,shikustone,riverend,riverstone,millwall,thread,overpass,brasswork,clinker,pavers,grassland,rooflines,inkboard,
  cloudpave:`
    vec2 st=wPoint.xz;
    vec2 q=st*vec2(.936,1.633);q.x+=.5*mod(floor(q.y),2.);
    vec2 rim=abs(fract(q)-.5);
    float mortar=smoothstep(.471,.492,max(rim.x,rim.y))*(1.-smoothstep(.118,.443,fwidth(q.y)));
    float marble=clouds(st*2.827);
    float base=hash(floor(q));
    float damp=clouds(st*.374-.21);
    float wet=smoothstep(.49,.59,damp+.086*marble);
    vec3 ray=reflect(normalize(wPoint-cameraPosition),vec3(.0,1.,0.));
    float glint=pow(max(.0,dot(ray,fDisk)),29.);
    float shine=pow(1.-abs(ray.y),3.);
    vec3 sky=mix(fHorizon,fMid,smoothstep(.13,.65,abs(ray.y)));
    vec3 tint=mix(vec3(.58,.73,1.),vec3(1.23,.64,.38),fSunset);
    vec3 paved=(outgoingLight*.787+diffuseColor.rgb*(.103+.026*fNight))*(.633+.314*base+.257*marble-.222*wet);
    paved+=((.165*sky+.049*tint)*(.18+.74*shine)*(.4+wet)+.247*glint*vec3(1.,.636,.31)*(.21+wet));
    outgoingLight=paved*(1.-.426*mortar);
  `,
  lacquerboard:`
    vec2 lk=wPoint.xz;
    vec3 board=diffuseColor.rgb;
    float lam=dot(vec3(.42,.53,.05),board);
    vec3 along=normalize(wPoint-cameraPosition);
    float angle=1.-abs(along.y);
    float brushed=hash(floor(lk*196.62))*.51+.46*snoise(vec2(lk.x*17.,lk.y*.852));
    float gate=pow(max(0.,cos(lk.x*.459+lk.y*.064+.08*fTime)),4.);
    vec3 sky=mix(vec3(.473,.345,.694),vec3(.383,.644,.972),brushed);
    float gleam=pow(angle,3.)*(.63+fRain*.317);
    vec3 very=board*(.714+lam*.527+.272*brushed+.192*gate);
    outgoingLight=very+sky*(.17+.19*gate)*gleam+.016*sky*brushed;
    outgoingLight+=.073*totalEmissiveRadiance;
  `,
  airframe:`
    vec3 paint = diffuseColor.rgb;
    vec3 eye = normalize(vViewPosition);
    float side = clamp(abs(dot(eye,normal)),0.,1.);
    vec3 viewN = inverseTransformDirection(normal,viewMatrix);
    vec3 ray = reflect(normalize(wPoint-cameraPosition),viewN);
    float lift = dot(viewN,fSun);
    float lam = dot(viewN,normalize(vec3(.44,.91,.15)));
    vec3 bounce = mix(vec3(.37,.39,.59),vec3(.48,.69,.91),smoothstep(.14,.48,lam));
    vec3 key = mix(vec3(.42,.403,.53),vec3(.93,.94,.996),smoothstep(-.08,-.031,lam));
    key += .246*smoothstep(.23,.28,lift)*vec3(1.18,.97,.81)*(1.-fNight);
    float spec = max(0.,dot(ray,fSun));
    float corner = smoothstep(.1,.035+.2,1.-side)*smoothstep(.4,.87,1.-side);
    vec3 edge = mix(vec3(.41,.164,.08),vec3(.129,.49,.82),smoothstep(-.21,.12,viewN.y));
    vec3 sheen = mix(fMist,fTop,smoothstep(.02,.76,ray.y));
    float satin = smoothstep(.91,.932,spec)*.85+pow(spec,53.)*.67;
    vec3 ink = mix(vec3(.024,.011,.036),.59*paint,.142);
    float pigment = dot(paint,vec3(.52,.295,.185));
    vec3 colorA = paint*key*(1.-.287*fNight)+outgoingLight*.192;
    colorA += (satin*vec3(1.31,1.04,.82)*(1.-.795*fNight)+sheen*(.055+.151*corner)+.042*bounce)*(.27+.73*smoothstep(.015,.57,pigment));
    colorA += edge*corner*.37;
    float emit = smoothstep(1.08,1.35,max(max(paint.r,paint.g),paint.b));
    outgoingLight = mix(mix(ink,colorA,smoothstep(.012,.093,side)),paint*(1.+.41*fNight),emit)+totalEmissiveRadiance;
  `,
  theatre:`
    vec3 paper=diffuseColor.rgb;
    float lip=1.-abs(dot(normal,normalize(vViewPosition)));
    float gilded=smoothstep(.55,.72,paper.r)*smoothstep(.24,.5,paper.g)*(1.-smoothstep(.125,.62,paper.b));
    float tilt=dot(normal,normalize(vec3(.47,.85,.38)));
    vec3 low=vec3(.516,.462,.608);
    vec3 hi=vec3(1.025,.933,.88);
    vec3 key=mix(low,hi,smoothstep(-.09,-.05,tilt));
    key+=smoothstep(.67,.75,tilt)*vec3(.14,.113,.06);
    vec3 rim=smoothstep(.683,.873,lip)*mix(vec3(.216,.174,.224),vec3(.14,.21,.293),fNight);
    float sparkle=pow(max(0.,sin(dot(wPoint,vec3(1.43,2.91,.612))-fTime*3.54)),15.);
    outgoingLight=key*paper+.088*outgoingLight+rim;
    outgoingLight+=gilded*(.331+.397*sparkle)*vec3(1.,.62,.22);
    outgoingLight+=totalEmissiveRadiance;
  `,
  linen:`
    vec3 paper=diffuseColor.rgb;
    float skin=abs(dot(normal,normalize(vViewPosition)));
    float side=pow(1.-skin,1.68);
    float base=1.-smoothstep(.06,.674,vCloth.y);
    float flare=(.129+.777*burner)*(.123+.877*fNight);
    float fire=.57+.31*burner;
    vec3 rim=vec3(1.,.657,.361)*side*.253;
    vec3 amber=vec3(1.714,.827,.434)*(base+.168)*fire;
    vec3 tone=paper*(.136+.61*fNight)*vec3(1.,.81,.83);
    outgoingLight=outgoingLight*.834+tone+rim+paper*amber*flare;
  `,
  carp:`
    vec3 skin=diffuseColor.rgb;
    float lum=dot(skin,vec3(.34,.56,.1));
    vec3 tint=skin*(.316+.668*fNight);
    if(fish.w>.52&&fish.z>-2.19&&fish.z<3.82){
       vec2 p=vec2(fish.z*2.93,atan(fish.y,abs(fish.x)+.001)*3.817);
       float grain=hash(floor(p*5.079));
       float u=p.x-.26*cos(6.28318*p.y)+mod(floor(p.y),2.)*.5;
       float stroke=1.-smoothstep(.031,.113+fwidth(u),abs(fract(u)-.5));
       float marks=smoothstep(.34,.89,snoise(p*.532));
       float dist=distance(wPoint,cameraPosition);
       float visible=1.-smoothstep(32.,91.,dist);
       tint+=vec3(1.231,.772,.224)*visible*(.39*stroke+.062*grain+.19*marks);
       tint=mix(tint,skin*.213,visible*.416*smoothstep(.82,.91,fract(1.579*fish.z)));
    }
    float edging=pow(1.-abs(dot(normalize(vViewPosition),normal)),1.7);
    outgoingLight=outgoingLight*.527+tint+vec3(.77,.521,.093)*smoothstep(.036,.161,lum)*edging*.373;
  `,
  signal:signals,
  cab:`
    vec3 base=diffuseColor.rgb;
    outgoingLight+=(.16+fNight*mix(.32,1.18,step(.23,base.g)))*base;
  `,
  coastlamp:`
    {
      vec3 base=diffuseColor.rgb;
      vec3 p=wPoint;
      if(base.r<.001){
          // The front light of an elevated train is followed by 7 cars.
          float dir=step(0.,-p.x)*2.-1.;
          float track=base.b>.6?p.z*dir:p.x;
          float id=mod(track+fTime*(17.86-13.91*fCalm),389.);
          if(id>=83.4||fract(id/11.914)>.972)discard;
          float glass=step(.19,fract(id*.624))*step(13.23,p.y)*step(p.y,14.412);
          float lit=step(.183,hash(vec2(floor(id*.624),.275)));
          vec3 body=mix(vec3(.238,.327,.429),vec3(.032,.022,.097),fNight);
          vec3 seat=mix(vec3(.055,.106,.272),vec3(1.088,.519,.217)*(.273+.741*lit),fNight);
          outgoingLight=mix(body,seat,glass);
          outgoingLight+=vec3(.057,.449,.931)*step(12.48,p.y)*step(p.y,12.936);
          outgoingLight+=vec3(.541,.423,.261)*step(id,1.113);
      }else{
          float pulse=.5+.5*cos(.31*p.z-.33*p.x+fTime*1.639);
          outgoingLight=base*(.592+fNight*(.712+.184*pulse));
      }
    }
  `,
  lamp:`
    vec3 base=diffuseColor.rgb;
    vec3 p=wPoint;
    float signal=step(.85,base.r)*step(.15,base.g)*step(base.g,.40)*step(base.b,.15);
    float pulse=.5+.5*cos(fTime*3.1+p.y*.7+p.z*.11);
    outgoingLight=base*(.77+fNight*(.82+.18*pulse+.22*signal)+fEvent*.61);
  `,
  screen:`
    vec3 base=diffuseColor.rgb;
    vec3 p=wPoint;
    float screen=1.-smoothstep(8.,48.,distance(wPoint,cameraPosition));
    float line=smoothstep(.6,1.,sin((p.y+fTime*.08)*55.));
    float sweep=smoothstep(.96,1.,cos(p.y*.38-fTime*.79));
    outgoingLight=base*(.94+.83*fNight)*(1.-.13*screen*line)+.093*screen*sweep*(base+.08);
  `,
  pond:`
    vec3 p=wPoint;
    float ripple=snoise(p.xz*vec2(.57,1.38)+fTime*.13)+snoise(p.xz*vec2(1.02,4.1)-.23*fTime)*.396;
    vec3 surface=mix(fMid,fGlow,.14*ripple);
    float line=smoothstep(.88,1.02,ripple);
    vec3 light=mix(vec3(.33,.84,.93),vec3(1.,.46,.18),fNight);
    outgoingLight=outgoingLight*(.62+.37*ripple)+surface*(.065+.09*ripple)+line*light*.32;
    outgoingLight+=fNight*lanternGlow(p)*.45;
  `,
  silk:`
    vec3 p=wPoint;
    vec3 base=diffuseColor.rgb;
    float ridge=abs(dot(normal,mat3(viewMatrix)[1]));
    float flood=(.21+pow(max(0.,cos((p.x+p.z)*1.31)),3.)*.18);
    outgoingLight*=.8+.24*smoothstep(.0,3.,p.y);
    outgoingLight+=base*(lanternGlow(p)*1.54+fNight*flood*vec3(1.44,.61,.26));
    outgoingLight+=vec3(.013,.024,.053)*(1.-ridge);
    outgoingLight+=fNight*ridge*base*.28;
  `,
  plaster:`
  vec3 p=wPoint;
  float high=smoothstep(0.,20.,p.y);
  vec3 nc=normalize(mat3(viewMatrix)[0]*0.+normal);
  float side=1.-abs(dot(nc,mat3(viewMatrix)[1]));
  float rim=smoothstep(.62,1.,1.-max(0.,dot(normalize(vViewPosition),nc)));
  float wallgrain=hash(floor(p.xz*1.1)+floor(p.y*.7)*vec2(13.,4.));
  outgoingLight*=mix(.79,1.,smoothstep(0.,3.,p.y))*(.991+.019*wallgrain);
  outgoingLight+=high*fSunset*max(0.,rim*.14)*vec3(1.,.405,.31);
  outgoingLight+=diffuseColor.rgb*lanternGlow(p)*mix(1.32,.19,high);
  outgoingLight+=fNight*side*.046*vec3(.23,.45,.96)*high;
  `,
  bund:`
  vec3 p=wPoint;
  vec3 wn=inverseTransformDirection(normal,viewMatrix);
  float u=abs(wn.x)>.5?p.z:p.x;
  float beam=pow(max(0.,cos(u*1.3)),4.);
  float edge=1.-smoothstep(.0,.28,abs(fract((p.y-1.75)/4.)-.5));
  float ledge=step(.95,abs(wn.y));
  float shadow=1.-smoothstep(17.,32.,p.y);
  float flood=(.24+.64*beam)*(.26+.74*shadow)+ledge*.21+edge*.055;
  vec3 c=diffuseColor.rgb;
  outgoingLight*=mix(.72,1.,smoothstep(0.,3.,p.y));
  outgoingLight+=fNight*(flood*vec3(1.38,.62,.265)*c+vec3(.038,.027,.042));
  outgoingLight+=fNight*pow(max(0.,c.r-.51)*2.,2.)*.22*vec3(1.,.55,.22);
  `,
  panes:`
  vec2 mapUV=vMapUv;
  // Select the window rows of the sign atlas. Keep clock, masonry and signs independent.
  float arch=step(mapUV.y,.2)*step(.25,mapUV.x)*(1.-step(.5,mapUV.x));
  float window=step(.2,mapUV.y)*(1.-step(.40,mapUV.y));
  vec3 base=diffuseColor.rgb; float l=dot(base,vec3(.22,.65,.13));
  vec2 wp=wPoint.xz;
  float style=mod(floor(mapUV.x*8.),4.);
  float line=floor((wPoint.y+.04)*.175);
  float unit=hash(vec2(line*5.,floor((wp.x+wp.y)*.12)));
  vec3 skyColor=mix(fMid,vec3(.034,.068,.16),fNight);
  float front=step(.70,l);
  vec3 indoor=mix(vec3(.035,.085,.19),vec3(.064,.19,.54),unit)*(.44+l);
  if(style>2.5)indoor=(.28+base*1.6)*vec3(1.6,.72,.174)*(.52+.44*l);
  else if(style>.5&&style<1.5)indoor*=mix(.34,2.5,smoothstep(.38,.66,unit));
  if(l<.062)indoor*=.23;
  vec3 glaze=mix(base*(.79+.21*l)+fSunset*base.r*vec3(.115,.026,.13),indoor,fNight);
  glaze+=front*fSunset*vec3(.26,.085,.09);
  vec3 sign=base*(.86+.34*fNight)+fNight*smoothstep(.28,.96,l)*base*1.33;
  if(arch>.5)sign=base*mix(1.,1.11,fNight);
  outgoingLight=mix(sign,glaze,window);
  if(mapUV.x<.25&&mapUV.y<.2){
     vec2 st=(mapUV-vec2(.125,.1))*vec2(8.,10.);
     float d=length(st);
     float aa=clamp(length(fwidth(st))*.46,.002,.087);
     vec2 hour=vec2(sin(.52359878*fCivilHour),cos(.52359878*fCivilHour));
     vec2 minute=vec2(sin(6.28318531*fCivilHour),cos(6.28318531*fCivilHour));
     float hx=abs(dot(st,vec2(-hour.y,hour.x))),hy=dot(st,hour);
     float mx=abs(dot(st,vec2(-minute.y,minute.x))),my=dot(st,minute);
     float hp=1.-smoothstep(-aa,aa,max(max(-.14-hy,hy-.499),hx-.039+.022*hy));
     float mp=1.-smoothstep(-aa,aa,max(max(-.178-my,my-.73),mx-.025+.011*my));
     outgoingLight=base*mix(vec3(.94,.9,.91),vec3(1.032,.86,.693),fNight);
     outgoingLight=mix(outgoingLight,vec3(.012,.016,.035),max(hp,mp));
     float rosette=step(.2,fDetail)*(1.-smoothstep(.162-aa,.162+aa,d));
     float nib=max(1.-smoothstep(.035-aa,.035+aa,abs(hy-.356)*.487+hx),1.-smoothstep(.036-aa,.036+aa,abs(my-.565)*.537+mx));
     outgoingLight=mix(outgoingLight,vec3(.022,.026,.034),nib);
     outgoingLight=mix(outgoingLight,vec3(.58,.32,.105),(1.-smoothstep(.071-aa,.071+aa,d))*rosette);
     outgoingLight=mix(outgoingLight,vec3(.24,.038,.011),1.-smoothstep(.032-aa,.032+aa,d));
     float wave=abs(d-.26-fPeal*.76);
     outgoingLight+=vec3(.711,.418,.129)*(1.-smoothstep(.0,.084,wave))*(1.-fCalm);
     outgoingLight+=vec3(.069,.023,.007)*(1.-smoothstep(.514,2.43,fPeal));
  }
  if(window>.5&&fDetail>.5&&roomPack.z>.4){
    float walk=distance(cameraPosition,wPoint);
    float upper=fDetail<1.5?68.:146.;
    if(walk<upper){
      vec2 pane=clamp((fract(mapUV*vec2(8.,10.))-.011719)/.976562,.0,1.);
      outgoingLight=mix(throughPane(pane,style,walk,roomPack,vec3(0.),0.),glaze,smoothstep(.52*upper,upper,walk));
    }
  }
  `,
  glass:`
  vec3 p=wPoint;
  vec3 wn=inverseTransformDirection(normal,viewMatrix);
  float vertical=1.-smoothstep(.4,.98,abs(wn.y));
  float fi=step(abs(wn.z),abs(wn.x));
  float u=mix(p.x,p.z,fi);
  float top=floor((p.y+1.)/3.4);
  float altitude=smoothstep(2.,140.,p.y);
  float r=hash(floor(p.xz*.067)*.17+top);
  vec2 grid=vec2(u*.58,p.y/3.42-.19);
  vec2 cellUV=fract(grid);
  float window=step(.08,cellUV.x)*step(.24,cellUV.y)*step(cellUV.y,.85)*step(.15,p.y)*vertical;
  float ran=hash(floor(grid)+floor(mix(p.z,p.x,fi))*.15);
  float activeRoom=smoothstep(.70,.76,ran+r*.21)*(.24+.69*step(.6,ran));
  vec3 icy=mix(vec3(.088,.81,1.4),vec3(.69,.77,1.42),r);
  vec3 lightCol=mix(icy,vec3(1.4,.74,.35),step(.43,r));
  vec3 warm=mix(vec3(.018,.04,.09),lightCol,.79*activeRoom);
  vec3 sight=normalize(p-cameraPosition);
  vec3 mirror=reflect(sight,wn);
  float warmEdge=pow(max(dot(mirror,fDisk),0.),14.);
  vec3 sky=mix(fHorizon,fMid,clamp(.22+mirror.y*.83,.0,1.));
  float strip=smoothstep(.32,.7,abs(cos(mirror.x*5.+mirror.z*6.+p.y*.007)));
  vec3 original=outgoingLight;
  outgoingLight=original*(.68+.13*strip)+vertical*sky*(.06+.24*altitude+.14*strip);
  outgoingLight+=vertical*fGlow*warmEdge*.65*(1.-fNight);
  outgoingLight+=window*mix(vec3(.037,.032,.05),warm,fNight);
  outgoingLight+=vertical*fNight*vec3(.008,.027,.066)*(.6+strip);
  if(p.x<-128.&&p.z>99.&&p.z<310.&&p.y>27.){
    // Landmark ribbons trace the architecture rather than wrapping the whole district.
    float tower=1.-step(27.,length(p.xz-vec2(-209.,204.)));
    float swfc=1.-step(19.6,length(p.xz-vec2(-272.,195.)));
    float pagoda=1.-step(23.,length(p.xz-vec2(-201.,123.)));
    float shine=smoothstep(.37,.65,diffuseColor.r);
    float trace=(1.-smoothstep(0.,.56,abs(mod(p.y+8.,22.)-11.)));
    float attack=pow(max(0.,cos(fTime*.62-p.y*.034)),6.);
    vec3 leds=mix(vec3(.04,.57,1.56),vec3(1.41,.127,.74),.5+.5*sin(p.y*.031+fTime*.31));
    outgoingLight+=fNight*tower*(trace*.71+shine*(.41+attack)*.8+smoothstep(178.,197.,p.y)*.83)*leds;
    outgoingLight+=fNight*swfc*shine*vec3(.15,.9,1.55)*1.25;
    outgoingLight+=fNight*pagoda*(.22+shine*.68)*vec3(1.24,.68,.26);
  }
  `,
  foliage:`
   vec3 p=wPoint;
   float light=xmix;
   outgoingLight*=.84+.18*smoothstep(.0,1.,light)+.1*sin(p.y*1.36+p.x*.8);
   outgoingLight+=lanternGlow(p)*diffuseColor.rgb*.74;
   outgoingLight+=fNight*vec3(.009,.024,.032);
   if(fSeason>1.5&&fSeason<2.5)outgoingLight=mix(outgoingLight,vec3(.672,.169,.053)*(.751+light*.311-.512*fNight),.75);
  `.replace('xmix','dot(normal,normalize(vec3(.1,.8,.4)))'),
  stripe:`
    float spec=(.78+.13*snoise(wPoint.xz*2.38)+.079*hash(floor(wPoint.xz*48.)));
    outgoingLight*=mix(.922,.37,fNight)*spec*(1.-fRain*.175);
    outgoingLight+=diffuseColor.rgb*(.097+.108*fNight)*spec;
    outgoingLight+=diffuseColor.rgb*.63*fNight*step(5.,wPoint.y);
  `,
  actor:`
    vec3 n=normalize(normal),v=normalize(vViewPosition);
    vec3 base=diffuseColor.rgb;
    float face=1.-step(.42,abs(vSurface-2.));
    float skin=1.-step(.42,abs(vSurface-1.));
    float hair=1.-step(.42,abs(vSurface-3.));
    float metal=1.-step(.42,abs(vSurface-4.));
    float luminous=1.-step(.42,abs(vSurface-5.));
    float tone=dot(n,vec3(-.486,.712,.462));
    float fres=clamp(abs(dot(n,v)),0.,1.);
    float lit=smoothstep(.01,.075,tone+.13*face);
    float key=smoothstep(.61,.72,tone);
    float spec=smoothstep(.876,.91,dot(n,normalize(vec3(-.36,.47,.8))));
    float edge=(1.-smoothstep(.105,.281,fres));
    vec3 local=mix(vec3(.44,.385,.54),vec3(.867,.84,.955),lit);
    local+=key*vec3(.22,.16,.103)+.072;
    vec3 c=base*local+outgoingLight*.155;
    c*=1.-.10*fNight;
    c=mix(c,base*mix(vec3(.78,.57,.54),vec3(1.,.974,.957),lit*.844+.136),max(face,skin)*.84);
    vec3 cool=mix(vec3(1.,.45,.25),vec3(.15,.81,1.),fNight);
    vec3 rim=mix(vec3(1.,.278,.079),cool,smoothstep(-.11,.26,n.x));
    c+=rim*edge*(.086+.17*fNight+.082*fSunset+.32*hair+.23*metal+.09*fEnergy);
    c+=spec*(hair*vec3(.055,.04,.131)+metal*vec3(.09,.082,.13));
    c+=luminous*base*(.69+.86*fEnergy);
    // Use the pre-skinning coordinates so the dyed weave follows cloth panels.
    vec2 fabric=vec2(vCut.x+.414*vCut.z,vCut.y+.048*vCut.x);
    float stitch=length(fwidth(fabric));
    float closeWeave=1.-smoothstep(.0038,.0172,stitch);
    if(vSurface>5.5){
      if(vSurface<6.5){
         // Jacquard, a six-petal flower over a fine diagonal lozenge.
         vec2 q=vec2(fabric.x+fabric.y,fabric.x-fabric.y)*12.55;
         vec2 f=fract(q)-.5;
         float d=length(f);
         float leaf=.241+.118*cos(atan(f.y,f.x)*6.+.28);
         float grid=smoothstep(.45,.5,max(abs(f.x),abs(f.y)));
         float weave=(1.-smoothstep(.0,.038,abs(d-leaf)))+1.-smoothstep(.043,.104,d)+.34*grid;
         c+=closeWeave*weave*(vec3(.132,.084,.027)+.122*base);
         c+=vec3(.168,.08,.039)*pow(1.-fres,2.);
      }else if(vSurface<7.5){
         // Oil-slick reflective shell, with uneven wet highlights.
         vec3 foil=.5+.5*cos(vec3(1.8,5.7,3.1)+fres*8.21+vCut.y*6.7+n.x*1.38+sin(vCut.z*18.));
         float strand=.5+.5*sin(fabric.x*68.+fabric.y*64.);
         c+=foil*(.057+.245*pow(1.-fres,1.51)+.092*strand*closeWeave+.106*fDamp);
         c+=spec*vec3(.217,.296,.329);
      }else if(vSurface<8.5){
         vec2 tile=abs(fract(fabric*8.173)-.5);
         float plaid=step(.268,tile.x)+step(.268,tile.y);
         c*=1.-.235*plaid*closeWeave;
         float hem=1.-smoothstep(.008,.029,min(abs(tile.x-.158),abs(tile.y-.158)));
         float wool=.51+.49*sin((fabric.x+fabric.y)*1397.);
         c+=closeWeave*(hem*vec3(.091,.071,.046)+base*.097*wool*(1.-smoothstep(.0007,.0035,stitch)));
      }else if(vSurface<9.5){
         vec3 reflection=mix(vec3(.152,.314,.516),vec3(.396,.206,.119),fSunset);
         c+=reflection*(.69*spec+pow(1.-fres,1.35));
         c+=vec3(.124,.183,.194)*smoothstep(.481,.511,n.y)*step(n.y,.667);
      }
    }
    outgoingLight=c;
  `,
  hero:`
    vec3 n=normalize(normal);
    vec3 p=wPoint;
    vec3 base=diffuseColor.rgb;
    vec3 eye=normalize(vViewPosition);
    float fres=1.-max(0.,dot(n,eye));
    float rim=smoothstep(.55,.83,fres);
    float tone=dot(n,vec3(-.42,.76,.54));
    float lit=smoothstep(-.32,-.245,tone);
    float spec=smoothstep(.81,.97,tone);
    vec3 localLight=(.23+.28*lit+.11*spec)*mix(vec3(.905,.83,1.),vec3(.93,.83,1.28),fNight);
    vec3 coat=outgoingLight*.51+base*localLight;
    vec3 moon=mix(vec3(1.,.64,.31),vec3(.12,.927,1.58),fNight);
    float warm=step(.47,base.r)*step(base.b+.18,base.r);
    coat+=warm*base*(.15+.27*fNight)+base.r*.052*fSunset;
    coat+=rim*(.086+.29*fNight)*mix(vec3(1.1,.25,.3),moon,clamp(.57-n.x*.6,0.,1.));
    coat+=smoothstep(.73,.95,base.b)*base*(.15+.65*fEnergy);
    outgoingLight=coat;
  `,
  ding:`
    vec3 co=diffuseColor.rgb;
    vec3 n=normalize(normal);
    vec3 eye=normalize(vViewPosition);
    vec3 R=inverseTransformDirection(reflect(-eye,n),viewMatrix);
    float f=pow(1.-abs(dot(eye,n)),2.);
    vec3 sky=mix(fHorizon,fMid,smoothstep(.08,.91,R.y));
    float lamp=pow(max(0.,cos(17.*R.y+R.x*6.)),39.);
    float line=pow(max(0.,cos(31.*R.y-R.z*7.+wPoint.x*.07)),46.);
    float flash=smoothstep(.8,1.,sin(wPoint.x*1.213+wPoint.z*.913));
    float enamel=step(co.r+.035,co.g);
    vec3 coat=co*(.155+fNight*.526)+outgoingLight*.949;
    coat+=.29*lanternGlow(wPoint)*co*fNight;
    coat+=vec3(1.,.62,.242)*(.039+.072*flash)*lamp;
    coat+=(vec3(.029,.041,.094)+sky*.252+line*.237*vec3(.63,.77,.8))*f*(1.+enamel*.47);
    coat+=co*max(.0,-R.y)*.094+sky*(.026+.028*enamel);
    outgoingLight=coat;
  `,
  transit:`
    vec3 N=normalize(normal);
    vec3 V=normalize(vViewPosition);
    vec3 base=diffuseColor.rgb;
    vec3 normalWS=inverseTransformDirection(N,viewMatrix);
    vec3 R=inverseTransformDirection(reflect(-V,N),viewMatrix);
    float fres=pow(max(.0,1.-abs(dot(N,V))),2.);
    float glitter=pow(max(.0,cos(13.*R.y+R.z*4.)),42.)*.037;
    float top=step(.825,normalWS.y);
    outgoingLight=outgoingLight*(1.02-.09*top)+base*(.118+.29*fNight)+.39*fNight*lanternGlow(wPoint)*base;
    outgoingLight+=(.063+.069*top)*fres*vec3(.55,.73,1.0)+glitter*vec3(.87,.68,.47);
  `,
  fleet:`
    vec3 c=diffuseColor.rgb;
    float glass=step(.18,c.b)*step(c.g,.49)*step(.11,c.g);
    float tails=step(.85,c.r)*(1.-step(.033,c.g));
    float head=step(.91,c.r)*step(.93,c.g)*step(c.b,.63);
    outgoingLight+=fNight*((.15+.27*glass)*c+2.53*c*(tails+head));
    outgoingLight+=fNight*lanternGlow(wPoint)*.19;
  `,
  carLight:`
    vec3 base=diffuseColor.rgb;
    float lamp=step(.57,base.r);
    outgoingLight=base*mix(.71+.16*fNight,.98+1.33*fNight,lamp);
    outgoingLight+=vec3(.029,.076,.12)*pow(max(.0,1.-abs(dot(normalize(wPoint-cameraPosition),vec3(.1,.98,.1)))),2.)*(1.-lamp);
  `,
  glassCar:`
    vec3 N=normalize(normal);
    vec3 V=normalize(vViewPosition);
    vec3 reflectV=reflect(-V,N);
    vec3 f=inverseTransformDirection(reflectV,viewMatrix);
    float fr=pow(1.-abs(dot(N,V)),2.);
    float cells=floor(atan(f.x,f.z)*18.);
    float shape=hash(vec2(cells,17.1));
    float horizon=.055+.26*shape;
    float tower=1.-smoothstep(horizon-.012,horizon+.01,f.y);
    float sheen=smoothstep(.88,.97,sin(reflectV.x*6.+reflectV.y*3.));
    float windows=smoothstep(.51,.72,sin(74.*f.y))*tower*step(.6,shape);
    vec3 sky=mix(fHorizon,fMid,smoothstep(.035,.82,f.y));
    vec3 mirror=mix(sky,vec3(.02,.035,.09),tower);
    outgoingLight=diffuseColor.rgb*(.39+.22*sheen)+mirror*(.076+.26*fr);
    outgoingLight+=vec3(.024,.088,.12)*sheen*(.22+fr)+vec3(.25,.245,.11)*fNight*windows*.24;
    outgoingLight+=fr*vec3(.047,.13,.23);
  `,
  car:`
    vec3 n=normalize(normal);
    vec3 worldN=inverseTransformDirection(n,viewMatrix);
    vec3 eye=normalize(wPoint-cameraPosition);
    vec3 ref=reflect(eye,worldN);
    float shine=pow(1.-max(.0,dot(n,normalize(vViewPosition))),3.);
    float upper=step(-.3,worldN.y);
    float sheen=pow(max(0.,dot(ref,fDisk)),18.);
    float edge=pow(max(0.,1.-abs(ref.y)),4.)*upper;
    vec3 trim=mix(fHorizon,fMid,smoothstep(0.,.78,ref.y));
    outgoingLight+=upper*(.033+shine*.39)*trim+fGlow*sheen*.54;
    outgoingLight+=fNight*vec3(.04,.36,.7)*edge*(.038+.42*shine);
    outgoingLight+=diffuseColor.rgb*(.13+.13*fNight);
    outgoingLight+=fNight*(.13+edge*.17)*lanternGlow(wPoint);
  `,
  road:`
    vec3 p=wPoint;
    vec2 st=p.xz;
    vec3 dir=normalize(p-cameraPosition);
    float close=1.-smoothstep(47.,123.,length(p-cameraPosition));
    float flatness=clamp(1.-abs(dir.y),.0,1.);
    float wash=pow(flatness,3.);
    vec2 linePos=abs(mod(p.xz+41.,82.)-41.);
    float gutter=.58+.26*smoothstep(6.9,8.25,max(min(linePos.x,linePos.y),0.));
    vec2 reach=fwidth(st);
    float span=max(reach.x,reach.y);
    float grain=asphaltGrain(st*71.,span*71.);
    float grain2=asphaltGrain(st*14.,span*14.)-.5;
    float drops=snoise(st*.31);float wet=fDamp*close;
    float pools=smoothstep(.5,.77,drops+grain2*.09);
    float glint=pow(max(.0,dot(reflect(dir,vec3(0.,1.,0.)),fDisk)),22.);
    vec3 road=outgoingLight*(.82+grain*.27)*(1.-wet*.26);
    road+=fSunset*vec3(.43,.17,.074)*glint*(.44+.53*grain)*close;
    road+=fNight*close*(.024+.26*drops)*lanternGlow(p);
    vec2 q=st-fHead.xy;
    vec2 car=fHead.zw;
    float fx=dot(q,car),fy=dot(q,vec2(-car.y,car.x));
    float beams=smoothstep(1.,4.,fx)*(1.-smoothstep(5.,15.4,fx))*(1.-smoothstep(.55,2.+max(0.,fx)*.38,abs(fy)));
    float tails=smoothstep(1.2,2.8,-fx)*(1.-smoothstep(2.9,6.5,-fx))*(1.-smoothstep(.4,1.55,abs(abs(fy)-.69)));
    road+=(.1+fNight)*vec3(.27,.39,.5)*beams+vec3(.23,.009,.016)*tails;
    ${wheels}
    float gleam=(smoothstep(.125,.97,wet)*.93+.039*wet)*(.384+.526*pools)*(.359+.638*wash)+wetVerge;
    ${avenue}
    vec2 ripple=vec2(grain2*.00191,(grain*2.-1.)*.00187)*close;
    ripple+=vec2(.0071,.0113)*(drops-.5);
    float skim=(snoise(st*vec2(2.138,.931))-.5)*(1.-smoothstep(.14,.54,span));
    ripple+=vec2(-.003,.0061)*skim;
    vec3 drip=ringField(st,span,close*(.624+.376*pools));
    outgoingLight=poolLight(p,ripple,road,gleam,drip,1.-.816*pools);
  `
};
export function style(mat,type,cut=false){
 if(mat.userData.inkRole===type&&!cut)return mat;
 mat.userData.inkRole=type;
 const country=type==='countryroad',uvLayer=country||type==='finGlass'||type==='shikustone'||type==='riverstone'||type==='millwall'||type==='thread'||type==='overpass';
 if(type==='linen')mat.userData.burner={value:.58};
 const vertex=(type==='linen'?'varying vec2 vCloth;\n':'')+(uvLayer?'#define WAYROAD\nvarying vec2 vPave;\n':'')+`varying vec3 wPoint;\n`+(type==='actor'?'varying float vSurface;varying vec3 vCut;\n':'');
 mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,U);
   shader.vertexShader=vertex+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    #ifdef WAYROAD
      vPave=uv;
    #endif
    wPoint=(modelMatrix*vec4(transformed,1.)).xyz;
    #ifdef USE_BATCHING
      wPoint=(modelMatrix*batchingMatrix*vec4(transformed,1.)).xyz;
    #endif
    #ifdef USE_INSTANCING
      wPoint=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    #endif
   `);
   if(type==='riverstone'||type==='shikustone'||type==='shorelamp'){
      const height=type==='riverstone'?'vPave.x-1.64':type==='shikustone'?'3.05':'3.4';
      shader.fragmentShader='uniform vec4 fTrack;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(wPoint.y>'+height+'){'+marginGL+'}\n')
   }
   if(type==='linen'){
      shader.uniforms.burner=mat.userData.burner;
      shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vCloth=uv;');
      shader.fragmentShader='uniform float burner;\n'+shader.fragmentShader;
   }
   if(type==='prism'){
      shader.vertexShader='attribute vec4 floorSpec;varying vec4 vFloorSpec;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFloorSpec=floorSpec;');
      shader.fragmentShader='varying vec4 vFloorSpec;\n'+shader.fragmentShader;
   }
   if(type==='prism'||type==='finGlass'){
      shader.uniforms.glassCity=glassCity;
      shader.uniforms.flatMap=furniture
   }
   if(type==='panes'){
      shader.uniforms.flatMap=furniture;
      shader.vertexShader='attribute vec4 roomCell;\nvarying vec4 roomPack;\n'+shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n roomPack=roomCell;');
   }
   if(cut){
      const cutHeader='uniform float fFilming; uniform vec4 fTrack; varying float occlusion;\n';
      shader.vertexShader='attribute vec4 sight;\n'+cutHeader+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+cutVertex);
      shader.fragmentShader=cutHeader+shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+cutFragment)
   }
   const thick=['silk','plaster','bund','riverstone','riverend','shikustone','prism','finGlass','skylineMetal','glass','foliage','rooflines','clinker','brasswork'].includes(type);
   shader.fragmentShader=vertex+lumGL+noiseGL+areaLight+(type==='signal'?signalLib:'')+(type==='grassland'?agronomy:'')+((thick||country||type==='road'||type==='pavers'||type==='grassland')?driftGL:'')+(type==='panes'?'varying vec4 roomPack;\n'+facadeGL:(type==='prism'||type==='finGlass')?facadeGL+reflectionGL:'')+(country||['road','pavers'].includes(type)?refGL+poolGL:'')+shader.fragmentShader.replace('#include <opaque_fragment>',(country?extra.road:type==='shorelamp'?extra.lamp:extra[type]||'')+(thick?banks:'')+'\n#include <opaque_fragment>');
 };
 if(type==='actor'){
   const original=mat.onBeforeCompile;
   mat.onBeforeCompile=shader=>{
      original(shader);
      shader.vertexShader='attribute float surface;\nvarying float faceEdge;\nuniform float fTime,fBlink;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vSurface=surface;faceEdge=position.x;vCut=position;
        if(abs(surface-2.)<.1){
          float closeTime=mod(fTime+3.4+(surface-2.)*173.,6.42);
          float blink=min(abs(closeTime-.25),min(abs(closeTime-4.21),abs(closeTime-4.52)));
          float blinkMask=fBlink<0.?step(blink,.054):(fBlink<1.5?fBlink:0.);
          vMapUv.y-=.5*blinkMask;
        }
      `);
      // Do the two samples before blending, to avoid interpolating the UV
      // across the nose into the uniform print underneath the face atlas.
      shader.fragmentShader='varying float faceEdge;uniform float fBlink;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #ifdef USE_MAP
          vec4 expression=texture2D(map,vMapUv);
          if(fBlink>1.5&&abs(vSurface-2.)<.1){
            float side=faceEdge*(fBlink<2.5?-1.:1.);
            vec4 shut=texture2D(map,vMapUv-vec2(0.,.5));
            expression=mix(expression,shut,smoothstep(-.014,.014,side));
          }
          diffuseColor*=expression;
        #endif
      `)
   }
 }
 mat.customProgramCacheKey=()=>type+(cut?'-street-28':'-radio-27');
 mat.needsUpdate=true;return mat;
}
