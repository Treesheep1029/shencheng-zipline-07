// Every drop has an origin on the street, so moving the camera doesn't move
// the ripple. Its entire footprint fits within the cell at its largest radius.
// Shade and bend the reflected sign with the same pair of expanding waves.
export const poolGL=`
float asphaltGrain(vec2 p,float span){
   float t=min(1.,span*.52);
   float strength=(1.-t*t)*(1.-smoothstep(.22,1.634,span)*.561);
   return .5+(hash(floor(p))-.5)*strength;
}
vec3 ringField(vec2 st,float span,float visible){
   float wet=visible*smoothstep(.108,.816,fRain)*(1.-smoothstep(.038,.115,span));
   if(wet<.001||fDetail<.5||fSeason>2.5)return vec3(0.);
   vec2 cell=st*1.263;
   vec2 id=floor(cell);
   float seed=hash(id);
   float cycle=fTime*(.722+.809*seed)*(1.-fCalm*.441)+seed*31.15;
   vec2 r=fract(cell)-.5;
   float now=floor(cycle);
   vec2 centre=vec2(hash(id+now),hash(id-now+vec2(.483,7.879)));
   r-=(centre-.5)*.391;
   float interval=fract(cycle);
   float age=interval*(1.489+.81*seed);
   float d=length(r);
   float delta=d-(.023+.261*age);
   float softness=clamp(span,.006,.069);
   float stroke=1.-smoothstep(.003,.012+softness,abs(delta));
   float echo=1.-smoothstep(.001,.008+softness,abs(delta+.061));
   float fade=(1.-smoothstep(.24,1.,age))*smoothstep(.0,.069,age);
   vec2 n=r/max(d,.014);
   float narrow=.017/(.014+softness);
   float ink=wet*fade*narrow*(1.-.61*fCalm)*(.67+.71*seed);
   float sine=stroke-echo*.61;
   float crest=(stroke+.49*echo)*(.56+.41*dot(n,vec2(.76,-.648)));
   return vec3(n*sine,crest)*ink;
}
vec3 poolLight(vec3 p,vec2 jitter,vec3 colour,float sheen,vec3 rings,float softness){
   if(fMirrorOn>=.001&&sheen>.0005){
      vec4 projected=fMirrorMatrix*vec4(p,1.);
      vec2 uv=projected.xy/max(.001,projected.w)+jitter+rings.xy*vec2(.017,.034);
      float edge=max(abs(uv.x-.5),abs(uv.y-.5));
      uv=clamp(uv,.001,.999);
      vec3 light=texture2D(fMirror,uv).rgb;
      if(fDetail>1.5){
         vec2 spread=vec2(.00023,.00244+.0057*softness);
         light=light*.532+.234*(texture2D(fMirror,uv-spread).rgb+texture2D(fMirror,uv+spread).rgb);
      }
      colour=mix(colour,light,step(.001,projected.w)*fMirrorOn*clamp(sheen*(1.-smoothstep(.46,.5,edge)),0.,1.));
   }
   return colour+rings.z*(mix(vec3(.392,.478,.613),vec3(.082,.12,.206),fNight)+colour*.387);
}
`;
