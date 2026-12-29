// Ashlar, stock brick and curved copper on the riverfront.
// vPave.x is terrace height. vPave.y selects a house in the Bund swatch book.
export const riverstone=`
  {
    vec3 p=wPoint;
    vec3 wn=inverseTransformDirection(normal,viewMatrix);
    vec3 c=diffuseColor.rgb;
    float top=vPave.x;
    float slot=vPave.y;
    vec2 corner=mod(p.xz,82.)-41.;
    vec2 local=corner-sign(corner)*15.;
    bool east=abs(wn.x)>abs(wn.z);
    float u=east?local.y:local.x;
    float proj=abs(east?local.x:local.y)-10.8;
    float ledge=smoothstep(.41,.938,abs(wn.y));
    float terrace=smoothstep(.525,.917,wn.y);
    float high=smoothstep(.5,4.,p.y-top);
    float ground=1.-smoothstep(5.32,6.23,p.y);
    float phase=mod(p.y-6.03,3.90);
    float lip=1.-smoothstep(.0,.581,abs(top-1.43-p.y));
    float lintel=smoothstep(3.237,3.76,phase)*(1.-ground);
    float line=smoothstep(.0,.313,phase)*(1.-smoothstep(.883,1.577,phase));
    float returnWall=(1.-step(0.,dot(sign(corner),wn.xz)))*.41;
    float shell=(1.-ledge)*(1.-high)*(1.-returnWall);
    float stepBack=1.-smoothstep(.11,.522,proj);
    float shaft=abs(mod(u,4.06)-2.03);
    float cove=(1.-smoothstep(.0,.771,shaft))*stepBack;
    float foot=(1.-smoothstep(.0,.811,abs(p.y-5.19)))*stepBack;
    float metal=clamp((max(c.b,c.g)-c.r)*15.,0.,1.);
    float red=step(.063,c.r-c.g)*step(.093,c.r)*step(c.g,.212);
    vec3 eye=normalize(wPoint-cameraPosition);
    vec3 ray=reflect(eye,wn);
    float rim=1.-max(0.,dot(-eye,wn));
    float farShade=mix(1.,.822,smoothstep(52.,207.,length(vViewPosition)));
    vec3 stone=outgoingLight;
    float cap=1.-smoothstep(.18,1.306,abs(top-.274-p.y));
    float shadow=1.-.267*lip-.2*lintel*stepBack-.185*cove-.298*foot;
    shadow*=mix(.656,1.,smoothstep(.08,1.135,p.y));
    stone*=mix(.72,.945,smoothstep(1.,15.,p.y))+.046*terrace;
    // Six pools aligned with the ornamental columns. Light widens up the wall.
    float hall=smoothstep(5.63,6.75,p.y)*(1.-smoothstep(top-1.64,top-.21,p.y));
    float bulb=smoothstep(-.49,1.65,p.y);
    float rise=clamp((p.y-6.16)/max(1.,top-7.18),.0,1.);
    float width=mix(.417,1.711,rise)+.17*ground;
    float cone=1.-smoothstep(.041,width,shaft);
    float seam=1.-smoothstep(.33,.591,shaft);
    float shaftGlow=(.178+.873*cone+.118*seam)*(1.-.54*rise)*hall;
    float street=.117+bulb*(.195+.397*cone);
    float diffuse=farShade*mix(mix(.111,street,ground)+shaftGlow+.134*lip+.328*cap,.164+.029*ledge,ledge);
    float upper=smoothstep(top-.993,top+2.433,p.y);
    float lantern=smoothstep(0.,1.,sin(u*2.091+.12)+.136);
    diffuse=mix(diffuse,.152+.348*lantern+.073*ledge,upper);
    diffuse*=1.-returnWall*.72;
    vec3 flame=mix(vec3(1.113,.565,.205),vec3(1.212,.742,.399),step(.912,fract(slot*.393)));
    vec3 warmth=flame*c*diffuse;
    vec3 cool=vec3(.013,.017,.033)+.084*fMid*(ledge+.172*high);
    stone+=fNight*(warmth+cool);
    // The hourly chime runs down the quay, paused whenever the clock stops.
    float wave=abs(min(abs(p.z-108.),abs(p.z-384.))-fPeal*82.);
    float lightBand=(1.-smoothstep(.0,24.,wave))*(1.-smoothstep(2.8,4.1,fPeal))*(1.-fCalm);
    stone+=vec3(.367,.235,.124)*lightBand*(cap+high*.34+lip*.45);
    // A tiny shadow between blocks. Fade the courses across pixel footprints.
    vec2 course=vec2(u,p.y)*mix(vec2(.913,2.05128),vec2(2.291,5.127),red);
    vec2 pix=fwidth(course);
    vec2 tile=course+vec2(.5*mod(floor(course.y),2.),0.);
    vec2 st=fract(tile);
    float grain=hash(floor(tile));
    vec2 dist=min(st,1.-st);
    vec2 span=pix*.51+vec2(.008);
    vec2 join=1.-smoothstep(vec2(.009,.022)-span,vec2(.009,.022)+span,dist);
    float edge=max(join.x,join.y);
    float shade=1.-smoothstep(.009,span.y+.089,st.y);
    float nearPlate=(1.-smoothstep(.06,1.17,max(pix.x,pix.y)))*(1.-metal)*(1.-ledge)*(1.-high);
    float stock=(.91+.158*grain);
    float surface=mix(.41,.927,red)*nearPlate;
    stone*=mix(1.,stock-.129*edge-.174*shade,surface);
    stone+=mix(vec3(.025,.019,.026),vec3(.136,.098,.072),red)*edge*surface*(1.-fNight*.31);
    float salt=snoise(vec2(6.581*u,p.y*1.86)+p.xz*.239);
    float drips=snoise(vec2(1.79*u,p.y*.623));
    float runoff=clamp((lintel+foot+.3*line+.7*cove)*salt*.217,0.,.327);
    stone*=1.-surface*runoff;
    stone*=mix(1.,shadow,shell);
    // Through the rain, bronze catches the last light and copper goes green.
    float wear=metal*mix(.024,.175,salt+.344*drips);
    float glint=pow(max(dot(ray,fDisk),.0),27.)*(1.-fNight);
    float water=fDamp*(.33+.58*drips)*(.121+.886*terrace);
    float coat=smoothstep(1.3,4.6,p.y-top)*.6;
    float edgeGlow=pow(clamp(rim,0.,1.),3.);
    float shine=clamp(metal+coat+(.057+.326*terrace)*water,0.,1.);
    vec3 sky=mix(fHorizon,fMid,smoothstep(-.23,.711,ray.y));
    stone=mix(stone,stone*.877+c*vec3(.354,.937,.862),wear);
    stone+=sky*(.023+.129*edgeGlow+.073*water)*shine;
    stone+=fGlow*(1.236*glint+.147*fSunset*edgeGlow)*mix(.127,1.,shine);
    stone+=vec3(.002,.053,.061)*high*metal*fNight;
    outgoingLight=stone;
  }
`;

// The far side uses 7 low-poly neighbourhoods in one draw. Reconstruct
// window rows from the same spacing as the close version, without an atlas.
export const riverend=`
 {
   vec3 p=wPoint;
   vec3 n=inverseTransformDirection(normal,viewMatrix);
   vec3 c=diffuseColor.rgb;
   vec2 a=mod(p.xz,82.)-41.;
   vec2 coord=a-sign(a)*15.;
   float v=abs(n.x)>.5?coord.y:coord.x;
   float panels=mod(v+2.03,4.06)-2.03;
   vec2 dist=min(abs(p.xz-vec2(24.,384.)),abs(p.xz-vec2(24.,108.)));
   float clock=step(max(dist.x,dist.y),4.771)*step(22.4,p.y)*step(p.y,34.3);
   float high=step(5.8,p.y);
   vec2 pane=vec2(abs(panels),abs(mix(p.y-2.736,mod(p.y-5.948,3.9)-1.88,high)));
   vec2 span=mix(vec2(1.433,2.196),vec2(1.052,1.306),high);
   vec2 aa=clamp(fwidth(vec2(v,p.y))*.418,.218,1.211);
   vec2 screen=1.-smoothstep(span-aa,span+aa,pane);
   float shade=1.-smoothstep(.31,.781,abs(n.y));
   float reveal=clamp(1.267-.281*abs(panels),.0,1.);
   float stone=step(.154,c.r);
   float window=screen.x*screen.y*shade*stone*(1.-clock)*reveal;
   float room=hash(vec2(floor(v*.25+.5)+floor(p.x+p.z-v)*.1432,floor((p.y-6.)/3.9)));
   float lit=step(.777,room);
   float ledge=1.-smoothstep(.062,1.022,abs(mod(p.y+.34,3.9)-2.392));
   float edge=abs(panels)*.371;
   float glare=.117+.495*edge+.148*ledge;
   vec3 daylight=vec3(.092,.138,.219)+room*vec3(.068,.045,.04);
   vec3 interior=mix(vec3(.046,.09,.168),vec3(1.83,.773,.246),lit);
   vec3 colour=.965*outgoingLight+c*vec3(1.02,.49,.18)*glare*fNight;
   colour=mix(colour,mix(daylight,interior,fNight),window);
   // Cornices, doors and parapet lights stay readable at silhouette distances.
   float height=max(abs(coord.x),abs(coord.y));
   float capLight=step(10.977,height)*shade;
   colour=mix(colour,.194*outgoingLight+(.67+.153*fNight)*c*vec3(1.,.835,.618),capLight);
   float sunlit=step(10.842,height)*stone*(1.-shade);
   float roof=step(.89,n.y)*(1.-sunlit)*stone*(1.-clock);
   vec3 roofTile=mix(vec3(.129,.087,.135),vec3(.71,.546,.457),smoothstep(3.09,3.91,max(abs(coord.x),abs(coord.y)*1.02)));
   colour=mix(colour,roofTile*(.96-.59*fNight),.64*roof);
   float marquee=step(abs(v),3.533)*(1.-smoothstep(.14,1.326,abs(p.y-4.471)))*stone;
   colour=mix(colour,vec3(.621,.094,.04)+vec3(.48,.318,.136)*fNight,marquee);
   float upper=step(27.221,p.y)*clock;
   float lens=length(vec2(min(dist.x,dist.y),p.y-30.56));
   float dial=(1.-smoothstep(2.31,3.114,lens))*upper;
   vec2 hand=vec2(dist.x>dist.y?p.z-(p.z<222.?108.:384.):24.-p.x,p.y-30.56);
   if(n.x>.5||n.z>.5)hand.x=-hand.x;
   vec2 tick=vec2(sin(fCivilHour*6.283185),cos(fCivilHour*6.283185));
   vec2 tock=vec2(sin(fCivilHour*.523599),cos(fCivilHour*.523599));
   float armA=length(hand-tick*clamp(dot(hand,tick),-.387,2.123));
   float armB=length(hand-tock*clamp(dot(hand,tock),-.387,1.438));
   float arm=1.-smoothstep(.0,.587,min(armA,armB));
   colour=mix(colour,vec3(.083,.061,.03),upper*(1.-smoothstep(2.868,3.213,lens)));
   colour=mix(colour,vec3(1.09,.845,.438)*(1.-arm*.831),dial);
   float peak=step(.95,c.r)*step(.24,c.g)*step(c.g,.48);
   colour+=vec3(.914,.498,.177)*peak*fNight;
   outgoingLight=colour;
 }
`;
