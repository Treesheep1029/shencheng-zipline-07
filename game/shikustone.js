// Shikumen courts, alternately burnt headers and stretchers. The material
// distinguishes shallow ceramic ridges, lime render and painted iron.
export const shikustone=`
{
   vec3 p=wPoint;
   vec3 n=inverseTransformDirection(normal,viewMatrix);
   vec3 c=diffuseColor.rgb;
   float roof=vPave.y;
   float top=vPave.x;
   float u=abs(n.x)>abs(n.z)?p.z:p.x;
   float h=p.y;
   vec3 viewRay=normalize(p-cameraPosition);
   vec3 r=reflect(viewRay,n);
   float wet=fDamp;
   vec3 light=lanternGlow(p);
   vec3 colour=outgoingLight;
   if(roof>.5) {
      vec2 grid=p.xz*vec2(3.2,2.685);
      vec2 pix=fwidth(grid);
      float relief=1.-smoothstep(.19,.863,max(pix.x,pix.y));
      float trough=abs(fract(grid.x)-.5);
      float pipe=1.-smoothstep(.056,.166,trough);
      float bevel=1.-smoothstep(.06,.162,abs(trough-.155));
      float cut=fract(grid.y+.151*hash(vec2(floor(grid.x),.286)));
      float shade=1.-smoothstep(.024,.143,cut);
      float lip=smoothstep(.88,.971,cut);
      float grain=hash(floor(grid))*2.-1.;
      float lacquer=snoise(p.xz*1.814);
      float level=1.-.3*bevel+.466*pipe-.438*shade+.184*lip+.121*grain;
      vec3 sky=mix(fHorizon,fMid,smoothstep(.08,.632,r.y));
      float glint=pow(max(dot(fDisk,r),0.),22.);
      float shiny=pow(1.-clamp(abs(dot(viewRay,n)),0.,1.),2.);
      colour*=mix(1.,level,relief)*(.842+.176*lacquer);
      colour+=c*(fNight*.327+.054)*(.79+.47*pipe*relief);
      colour+=(shiny*.082+wet*.064)*sky*mix(.658,.284+.96*pipe,relief);
      colour+=fGlow*(.068+.186*wet)*glint*mix(.73,.146+.794*pipe,relief)*(.51+.61*lacquer);
      colour+=vec3(.008,.018,.035)*fNight;
   }else{
      float brick=step(.087,c.r)*step(c.r,.538)*step(.159,c.r-c.g)*step(.05,c.g)*step(c.g,.217);
      float stone=step(.41,c.r)*step(.296,c.g)*step(.116,c.b);
      float face=(1.-smoothstep(.28,.67,abs(n.y)));
      vec2 course=vec2(u*2.72727,h*6.095);
      vec2 size=fwidth(course);
      vec2 bond=course+vec2(.5*mod(floor(course.y),2.),0.);
      vec2 gap=min(fract(bond),1.-fract(bond));
      vec2 sm=vec2(.011)+.459*size;
      vec2 joins=1.-smoothstep(vec2(.018,.047)-sm,vec2(.018,.047)+sm,gap);
      float grit=hash(floor(bond));
      float speck=snoise(vec2(u*5.77,h*3.566));
      float patina=snoise(vec2(u*1.733,h*.562)+p.xz*.362);
      float crack=max(joins.x,joins.y);
      float faded=1.-smoothstep(.33,1.154,max(size.x,size.y));
      float crease=1.-smoothstep(.0,.071+sm.y,fract(bond.y));
      float lift=smoothstep(.889,.983,fract(bond.y));
      float plaster=face*brick*faded;
      float shadow=1.-smoothstep(.06,1.267,top-h);
      float lid=mod(h-4.009,3.3);
      float rafter=smoothstep(2.873,3.281,lid)*step(2.318,h);
      float ground=1.-smoothstep(.084,1.331,h);
      float veil=1.-.269*ground-.23*shadow-.118*rafter;
      colour*=mix(1.,.757+.367*grit+.086*speck+.096*lift-.22*crease,plaster);
      colour+=vec3(.159,.141,.116)*crack*plaster*(1.-.747*fNight);
      colour+=stone*vec3(.009,.017,.037)*(1.-speck)*faded;
      colour*=mix(1.,.814+.203*patina+.069*speck,face);
      colour*=veil;
      float water=(ground*.681+rafter*.246+.208)*smoothstep(.411,.845,patina)*wet;
      colour*=1.-water*.364;
      float bay=pow(max(0.,cos(u*1.624)),4.);
      float up=1.-smoothstep(3.08,11.41,h);
      vec3 porch=vec3(1.73,.847,.248)*(.239+.663*bay)*(.213+.787*up);
      colour+=c*(.34+.66*veil)*(.71*light+porch*fNight);
      colour+=vec3(.016,.022,.047)*fNight;
      float sheen=pow(1.-clamp(abs(dot(viewRay,n)),0.,1.),2.);
      colour+=fMid*.079*(water+.077)*sheen;
      colour+=c*vec3(.222,.057,.036)*fSunset*sheen;
   }
   outgoingLight=colour;
}
`;
