// Snow picks up the existing shadow term instead of glowing through buildings.
// Bare wheel paths and open seams let wet asphalt reflect signs and headlights.
export const driftGL=`
vec3 snowField(vec3 source,vec3 location,float sunPower,float amount){
   vec2 q=location.xz;
   float d=distance(location,cameraPosition);
   float grain=.5+(hash(floor(q*81.))-.5)*(1.-smoothstep(2.41,13.78,d));
   float detail=1.-smoothstep(22.,53.,d);
   float patches=snoise(q*.43+location.y*.17)*.61+snoise(q*.997)*.39;
   float dirt=clamp(.65*patches+.128*grain*detail+.243,0.,1.);
   float depth=clamp(.634+.582*dirt+.115*fRain,.0,1.)*amount;
   vec3 shade=mix(vec3(.321,.433,.62),vec3(.061,.105,.252),fNight);
   shade=mix(shade,vec3(.552,.281,.42),fSunset*.427);
   vec3 key=mix(vec3(.738,.883,1.042),vec3(.176,.248,.464),fNight)*fLight;
   float pattern=mix(.895+.156*dirt,.96+.112*(grain-.23),detail*.419);
   float fleck=step(.991,grain)*step(.61,dirt)*detail;
   vec3 layer=shade*(1.-.239*fRain)+key*(.107+.846*sunPower);
   layer=layer*pattern+vec3(.316,.424,.631)*fleck+lanternGlow(location)*.481;
   return mix(source,layer+source*.086,depth);
}
`;
export const banks=`
    if(fSeason>2.5){
      float deck=dot(normal,mat3(viewMatrix)[1]);
      if(deck>.32){
         float direct=length(reflectedLight.directDiffuse)/max(.012,length(diffuseColor.rgb));
         float exposure=smoothstep(.017,.657,direct);
         float pack=smoothstep(.32,.95,deck)*(.763+.182*smoothstep(.21,.755,snoise(wPoint.xz*.46)));
         outgoingLight=snowField(outgoingLight,wPoint,exposure,pack);
      }
    }
`;
export const avenue=`
    if(fSeason>2.5){
       float direct=length(reflectedLight.directDiffuse)/max(.012,length(diffuseColor.rgb));
       float exposure=smoothstep(.021,.552,direct);
       float splash=.46*drops+.297*snoise(st*.88)+.243*snoise(st*3.61);
       float turnoff=.139*(drops-.5)+.233*(splash-.5)+.086*sin(along*.126);
       float cleared=1.-smoothstep(.058,.171+.436*splash,abs(wheel-.808+turnoff));
       cleared*=smoothstep(5.19,9.63,axis);
       float ditch=inside*smoothstep(7.24,8.46,lateral);
       float white=step(.66,max(diffuseColor.r,diffuseColor.g));
       float bank=max(.929*ditch,(.136+.472*smoothstep(.352,.664,splash))*(1.-cleared*.886)*(.376+.61*inside));
       road=snowField(road,p,exposure,bank*(1.-.661*white));
       gleam*=1.-.85*bank;
    }
`;
export const paving=`
   if(fSeason>2.5){
      float direct=length(reflectedLight.directDiffuse)/max(.012,length(diffuseColor.rgb));
      float exposure=smoothstep(.018,.514,direct);
      float winter=mix(.831,.532,river)*(.814+.211*wash-.427*line*details);
      pavement=snowField(pavement,point,exposure,winter);
   }else if(fSeason>1.5&&fDetail>.5&&d<26.){
      // Partly windblown, tessellated leaves, away from tree bases as well.
      vec2 lane=st*vec2(2.59,2.78);
      float toss=hash(floor(lane));
      vec2 mid=fract(lane)-.5;
      mid+=(vec2(fract(toss*18.31),fract(toss*22.13))-.5)*.557;
      float angle=toss*41.97;
      vec2 leaf=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*mid;
      float shape=abs(leaf.y)+abs(leaf.x)*.471;
      float cover=smoothstep(.71,.75,toss*.721+wash*.422);
      float blend=1.-smoothstep(.064,.091+aa,shape);
      vec3 c=mix(vec3(.513,.073,.026),vec3(1.13,.521,.108),fract(toss*17.46));
      c*=.792+.302*step(0.,leaf.y)-.37*fNight;
      pavement=mix(pavement,c,cover*blend*(1.-smoothstep(13.,26.,d)));
   }
`;
