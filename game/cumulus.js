import * as T from 'three';
export function cloudTable(){
  const data=new T.TextureLoader().load(MARSH);
  data.wrapS=T.RepeatWrapping;
  data.anisotropy=2;
  return {value:data}
}
// Column headings, lit from the left, the right and from the zenith. All
// sky positions are directions. The banks change direction with actual camera
// translation, much more slowly than the near cirrus.
export const bankSky=`
uniform sampler2D marsh;
vec4 tallCloud(vec3 d,vec3 horizon,vec3 zenith,vec3 lightCol,float night,float sun){
  const float turn=.1591549431;
  vec3 toSky=normalize(d+fCam*vec3(.00016,.00019,.00016));
  vec2 e=normalize(toSky.xz+vec2(.000001));
  vec2 ray=normalize(fDisk.xz);
  float view=clamp(dot(e,ray),-1.,1.);
  float crossD=e.x*ray.y-e.y*ray.x;
  float theta=atan(e.y,e.x)*turn+.5;
  float altitude=asin(clamp(toSky.y,-1.,1.));
  vec2 direction=vec2(theta+fTime*.0001193,altitude*1.123+.026);
  float sway=sin(28.*altitude+dot(e,vec2(39.,24.))-.137*fTime);
  vec2 flow=vec2(.00047,.0044)*sway+.00042*vec2(sin(fTime*.294+83.*altitude),cos(fTime*.106));
  vec2 warp=direction+flow;
  vec2 dx=vec2((e.x*dFdx(e.y)-e.y*dFdx(e.x))*turn,dFdx(altitude)*1.123);
  vec2 dy=vec2((e.x*dFdy(e.y)-e.y*dFdy(e.x))*turn,dFdy(altitude)*1.123);
  vec4 cloud=textureGrad(marsh,warp,dx,dy);
  float depth=cloud.a;
  float area=mix(cloud.r,cloud.g,smoothstep(-.38,.38,crossD));
  float brightness=clamp(area*.617+cloud.b*.426,.0,1.);
  float edge=1.-smoothstep(.59,.982,depth);
  float skylight=smoothstep(.243,.581,cloud.b);
  float cosLight=smoothstep(-1.,1.,view);
  float warm=sun*(.254+.746*cosLight);
  float rim=pow(max(view,0.),4.3);
  float style=mix(brightness,.173*smoothstep(.204,.254,brightness)+.26*smoothstep(.494,.533,brightness)+.224*smoothstep(.669,.70,brightness)+.319*smoothstep(.82,.887,brightness),.688);
  float hot=smoothstep(.79,.956,brightness+edge*.12);
  vec3 shade=mix(vec3(.112,.213,.425),vec3(.094,.042,.196),sun);
  vec3 cool=mix(vec3(.276,.446,.762),vec3(.254,.09,.256),sun);
  vec3 day=mix(shade,cool,.121+skylight*.61);
  vec3 top=mix(vec3(1.024,1.069,1.18),mix(vec3(.781,.225,.276),vec3(1.29,.638,.357),rim),sun);
  day=mix(day,top,style*(.919+.032*sun));
  day+=hot*mix(vec3(.136,.114,.133),vec3(.366,.279,.074),sun)*(.16+.72*cosLight);
  day+=edge*edge*(.092+rim*.45)*mix(vec3(.24,.27,.375),lightCol,sun);
  day+=vec3(.079,.022,.011)*warm*(1.-smoothstep(.08,.67,brightness));
  vec3 dark=mix(zenith*.392,vec3(.053,.07,.231),.549*skylight+.23*style);
  dark+=vec3(.048,.094,.23)*style*(.36+.64*rim);
  dark+=vec3(.096,.258,.66)*hot*rim*rim*.43;
  dark+=edge*vec3(.079,.124,.251)*(.3+.42*rim);
  dark+=sun*vec3(.31,.059,.212)*(.273+.727*style);
  vec3 daynight=mix(day,dark,night);
  float mist=smoothstep(.003,.313,d.y);
  float thin=mix(.373,.047,mist);
  daynight=mix(daynight,horizon,thin);
  vec3 overcast=mix(.26*zenith,vec3(.13,.19,.32),.27+.53*style);
  daynight=mix(daynight,overcast,fRain*.898);
  float opacity=smoothstep(.026,.133,d.y)*(.938+.062*mist);
  return vec4(daynight,opacity*depth);
}
`;
// Compact lunar surface and a softly diffused aureole over the river.
export const lightingSky=`
float mare(vec3 d,float r){
    vec3 right=normalize(cross(vec3(0.,1.,0.),fDisk));
    vec3 above=cross(fDisk,right);
    vec2 uv=vec2(dot(d,right),dot(d,above))/r;
    float u=1.-dot(uv,uv);
    vec2 pt=uv/(.63+.33*sqrt(max(0.,u)));
    float x=snoise(pt*3.43+1.57)*.54+snoise(pt*7.5+.69)*.243+snoise(pt*14.3-6.1)*.163+snoise(pt*34.4)*.054;
    float shadow=1.-smoothstep(.304,.561,x);
    return .93-.25*smoothstep(.461,.517,shadow)-.191*shadow+.19*u-.13*uv.x;
}
float meteor(vec3 d){
   // A pair of moving streaks on the same great circle.
   float beat=floor(fTime/12.75),p=fract(fTime/12.75)*12.75;
   if(p>=1.21)return 0.;
   float yaw=6.283*hash(vec2(beat,13.91));
   vec3 x=vec3(cos(yaw),0.,sin(yaw));
   vec2 q=vec2(dot(d,vec3(-x.z,0.,x.x)),d.y);
   float f=smoothstep(.18,.63,dot(d,x));
   float lane=dot(q,vec2(.355,.935))-.392;
   float along=dot(q,vec2(.935,-.355));
   float dash=along+.475-p*1.035;
   float inset=1.-smoothstep(.0,.0021,abs(lane));
   float glint=inset*exp(-abs(dash)*7.9)*step(dash,0.);
   glint+=exp(-229.*length(vec2(dash,lane)));
   return glint*12.*f*smoothstep(.0,.18,p)*(1.-smoothstep(.63,1.13,p));
}
`;
