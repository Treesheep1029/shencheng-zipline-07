export const bodies=`
 float swirl(vec2 p,float t){
    float s=atan(p.y,p.x);
    vec2 a=vec2(cos(s),sin(s));
    float w=length(p);
    float v=rough(a*8.+vec2(w*.244,t*.1));
    float q=rough((a*vec2(24.,26.)+vec2(w-t*.36,4.71))*.721+v*.811);
    return v*.54+q*.46;
 }
 vec3 plasma(vec2 p,vec3 tint,float t){
    float r=length(p);
    float f=max(.001,abs(1.-r));
    vec2 n=p/max(.001,r);
    float spine=swirl(p,t),ridges=silk(n*58.+vec2(t*.17,1.24));
    float halo=exp(-max(0.,r-1.)*2.26);
    float field=exp(-f*(3.71+1.668*spine));
    float curls=rough(p*3.813+n*t*.073+vec2(spine,-ridges));
    float flame=exp(-f*(7.791+2.681*curls))*(2.115*curls+1.36*ridges);
    vec3 atmosphere=tint*(.396*halo+.416*field*spine+.321*flame);
    vec3 veil=mix(tint,vec3(1.),.41*curls);
    atmosphere+=veil*(.089*halo+.631*exp(-f*16.)+.157*field*ridges);
    if(r<1.){
       vec3 q=vec3(p,sqrt(1.-dot(p,p)));
       q.xz=spin(t*.057)*q.xz;
       vec2 u=q.xy+.36*q.z;
       float filaments=rough(u*13.+cos(t*.1)+vec2(curls));
       float granules=rough((u+filaments*.057)*67.);
       float solar=(.271+.321*filaments+.466*granules+.173*curls)*(.716+.331*q.z);
       vec3 col=tint*1.02+vec3(1.,.851,.689)*pow(solar,4.);
       atmosphere=mix(col,atmosphere,.131+.791*smoothstep(.97,1.,r));
    }
    return atmosphere;
 }
 vec3 binary(vec2 p,vec3 bg){
    float t=stamp*.061+.283;
    vec2 offset=vec2(1.393*cos(t),.531*sin(t)+.199);
    vec2 x=(p-offset*.66)/.658,y=(p+offset)/.381;
    float a=length(x),b=length(y);
    vec3 red=vec3(1.221,.342,.084),blue=vec3(.176,.633,1.347);
    vec3 halo=plasma(x,red,stamp);
    vec3 frost=plasma(y,blue,-stamp);
    vec2 bridge=spin(-atan(offset.y,offset.x))*p;
    vec2 q=vec2(bridge.x,bridge.y+.217*sin(2.671*bridge.x-.208*stamp));
    float smoke=rough(vec2(q.x*2.444+stamp*.29,q.y*7.45));
    float mass=exp(-17.*abs(q.y))*(1.-smoothstep(.65,1.23,abs(q.x+.23)));
    vec3 color=bg+halo+frost+mix(red,blue,clamp(.51-bridge.x*.56,0.,1.))*mass*smoke*1.72;
    color=mix(color,b<=a?frost:halo,1.-smoothstep(.917,1.,min(a,b)));
    color+=linestars(x,4.95,.396)*red+linestars(y,4.6,.471)*blue;
    return color;
 }
 vec3 spiral(vec2 p,vec3 bg){
    vec2 u=spin(.406)*p;
    u.y*=1.395;
    float r=length(u);
    vec2 b=spin(.179+3.283*log(.419+r)-stamp*.0161)*u;
    float a=atan(b.y,b.x);
    float field=rough(b*4.272+vec2(r-.214,6.791));
    float dust=rough(u*17.119+.635*field);
    float fine=vnoise(u*214.961)*.411+vnoise(u*44.731)*.589;
    float flow=a*2.+(field-.44)*2.81+.682*sin(4.721*r);
    float lines=smoothstep(-.194,.472,cos(flow))*.532+.434*smoothstep(.106,.974,cos(flow*2.+1.131));
    float gas=pow(max(.0,1.167*cos(flow)+1.),.7)*.428;
    float arms=(.116+.476*lines+.676*gas)*(.327+.771*field+.986*dust+.571*fine);
    float knot=abs(cos(flow*3.)-.778);
    float loss=exp(-1.349*r*r*.592);
    vec3 color=mix(vec3(.181,.217,.863),vec3(.691,.541,1.122),dust);
    vec3 col=bg+color*loss*arms;
    col+=vec3(1.102,.233,.588)*smoothstep(.78,1.,fine)*smoothstep(.33,.879,lines)*(.67+arms)*loss;
    col+=vec3(.46,.654,1.)*pow(max(.001,gas),4.)*dust*loss*.77;
    col*=1.-.699*loss*(1.-smoothstep(.273,.518,dust))*band(knot,.861);
    col+=vec3(1.479,.746,.439)*exp(-r*5.61)*1.387+vec3(1.,.965,.929)*exp(-r*r*22.);
    col+=pointField(u,93.,.64,.292)*.876*arms*loss;
    col+=pointField(u,39.,.461,.383)*pow(arms,2.)*.637*loss;
    return col;
 }
 vec3 eclipse(vec2 p,vec3 bg){
    vec2 drift=.026*vec2(cos(stamp*.117),sin(stamp*.117));
    float d=length(p),r=length(p+drift),t=stamp*.14;
    float u=atan(p.y,p.x);
    vec2 n=p/max(.0001,d);
    vec2 a=n+vec2(.062*sin(t),.073*cos(.8*t));
    float wind=rough(a*6.347-t*.447);
    float v=rough(n*19.117+.119*wind+d*.036-t*.131);
    float lobe=silk(n*170.127-d*3.11-t*.15);
    float glow=exp(-3.621*max(.0,d-1.));
    float ray=pow(wind+.211,2.96)*v;
    vec3 ash=vec3(1.2,.263,.061),flame=vec3(1.15,.772,.371);
    vec3 col=bg+ash*glow*(.199+.411*lobe+.482*ray)+flame*ray*exp(-1.08*r)*1.14;
    col+=vec3(1.312,.829,.469)*exp(-abs(d-1.)*18.)*(.643+.71*wind+.231*v);
    col+=vec3(1.,.937,.714)*exp(-abs(d-1.)*57.)*(1.457+.18*v+.766*wind);
    vec3 stone=mix(vec3(.003,.004,.016),vec3(.041,.026,.047),smoothstep(.72,1.011,r));
    col=mix(stone,col,smoothstep(.995,1.003,r));
    vec2 q=p-vec2(cos(.892+.035*t),sin(.892+.035*t));
    col+=vec3(1.25,.791,.546)*(linestars(q,1.617,3.1)+.177*linestars(spin(.62)*q,1.38,3.)+.373*exp(-4.73*length(q)));
    return col;
 }
 vec3 comet(vec2 p,vec3 bg){
    vec2 q=spin(-.331)*p;
    float l=q.x-.005;
    vec2 v=vec2(l,q.y-.091*sin(l*1.46+.993)+.013*sin(l*.769));
    float plume=rough(v*vec2(1.071,18.17)-vec2(stamp*.462,0.));
    float bed=rough(v*vec2(.719,8.994)-vec2(stamp*.214,.0));
    float mist=rough(vec2(v.x*.52,v.y*37.21+.811*bed-l*.189)-stamp*.13);
    vec3 ice=vec3(.169,1.233,1.389),dusk=vec3(.223,.359,1.027);
    float flake=vnoise(v*90.114);
    vec3 outc=bg;
    float forward=exp(-max(.0,-l)*9.1);
    float tail=exp(-max(.0,l)*.321)*forward;
    float pale=exp(-abs(v.y+.134*l*l*.13)*7.442/(.82+max(.0,l)*.44))*tail;
    float charged=exp(-sq(v.y-.032*l*(l+1.)+.051*mist)*11.57/(1.+max(.0,l)*.37))*tail;
    outc+=ice*pale*(.449+.577*plume+.429*mist)+dusk*charged*bed*(.56+.477*flake);
    outc+=vec3(.876,.566,1.)*tail*band(v.y*.751+l*.053+.01*sin(l*4.+stamp*.23),.023)*(.171+.566*plume);
    outc+=vec3(.874,.919,1.)*vnoise(v*vec2(34.9,51.93))*pale*step(.761,flake);
    outc+=dusk*.413*exp(-3.15*length(q))+ice*exp(-5.222*length(q));
    outc+=linestars(p,1.427,1.3)*vec3(.781,1.,1.);
    outc+=vec3(.782,.982,1.16)*exp(-33.*dot(p,p));
    for(int i=0;i<5;i++){
       float a=float(i)*.684;
       vec2 point=vec2(.37+.477*a+.271*sin(.311*stamp+a),.51*sin(4.123*a+.16*stamp));
       outc+=linestars(q-point,.193,.81)*ice+exp(-11.*length(q-point))*.127*ice;
    }
    return outc;
 }
 vec3 butterfly(vec2 p,vec3 bg){
    vec2 q=spin(.248)*p;float r=length(q);
    float theta=atan(q.y,abs(q.x));
    float w=pow(max(.0,cos(theta*2.14+.144)),.58);
    float tip=1.1-.611*cos(theta*4.+.711)+.13*sin(theta*13.);
    vec2 u=vec2(abs(q.x),q.y);
    float t=stamp*.00641;
    vec2 gas=vec2(rough(2.7*u+t),rough(4.247*u+1.349));
    float n=rough(4.337*spin(1.413*r)*u+gas*.681);
    float detail=rough(14.711*u+2.321*gas);
    float edges=rough(q*24.731+n*.71);
    float x=r-tip-.462*(n-.47);
    float shells=band(x,.411)+.571*band(x+.361,.19);
    float wing=(1.-smoothstep(-.131,.41,x))*smoothstep(.04,.817,u.x);
    float fall=smoothstep(0.,.261,abs(cos(theta)))*(1.-smoothstep(1.258,2.214,r));
    float veins=(.336+sin(26.1*theta+1.814*n)*.16+.75*n)*detail;
    vec3 light=mix(vec3(.719,.102,.432),vec3(1.233,.317,.104),n);
    vec3 cloud=light*shells*(n*.761+edges*.721)*fall;
    vec3 cyan=mix(vec3(.165,.169,.741),vec3(.099,1.087,1.),n);
    cloud+=cyan*veins*wing*fall*1.54;
    cloud+=cyan*.416*shells*detail*fall;
    cloud+=light*exp(-abs(q.y)*7.3)*exp(-2.741*r);
    float l=exp(-sq(r-.313)*13.);
    cloud=mix(cloud,vec3(1.872,.629,.279)*detail,.619*fall*l);
    cloud*=.671+.437*detail+.274*edges;
    return bg+cloud+vec3(.231,.611,1.)*exp(-4.*r)+vec3(1.,.882,.815)*linestars(q,.93,3.61);
 }
 vec3 torusLight(vec3 where,float r,float vel){
    vec3 dust=where;dust.z=dot(vec3(0.,-.183,.983),where);
    float a=atan(dust.x,dust.z)-stamp*.137/pow(r+.14,1.299);
    float drift=silk(vec2(71.11*r+1.372,a*.919));
    float detail=silk(vec2(r*291.73+.97*drift,a*3.54));
    float veins=.388+.527*detail+.541*drift;
    float split=cos(r*186.+a*.873+drift*7.333);
    float l=mix(.842+.096*split,1.009,detail)*veins;
    l*=smoothstep(.862,1.112,r)*exp(-1.042*max(.0,r-1.141));
    l*=1.057+.762*vel;
    vec3 warmEdge=mix(vec3(1.78,.646,.146),vec3(1.732,.272,.079),smoothstep(1.228,3.18,r));
    vec3 col=mix(vec3(1.54,1.469,1.31),warmEdge,smoothstep(.831,1.463,r));
    return col*l;
 }
 vec3 gravityLens(vec2 p,vec3 bg){
    vec2 q=spin(.163)*p;
    float b=length(q);
    float impact=b*b;
    if(b>4.48)return bg;
    vec3 pos=vec3(q,6.8),v=vec3(0,0,-1);
    // Integrate an inverse fifth-power light deflection in polar coordinates,
    // recording every disk-plane crossing on the incoming and returning paths.
    vec3 axis=normalize(vec3(0.,.983,.183));
    const float rs=.306;
    vec3 found=vec3(0.);
    float trans=1.,nearest=9.,haze=0.,weight=0.,captured=0.;
    for(int i=0;i<64;i++){
       float rr=length(pos);
       if(rr<.283){captured=1.;break;}
       if(rr>7.516&&dot(pos,v)>.0)break;
       nearest=min(nearest,rr);
       float stepR=clamp(rr*.131,.033,.523);
       float t=dot(axis,pos);
       vec3 accel=-1.5*rs*impact*pos/(rr*rr*rr*rr*rr);
       v+=accel*stepR;
       vec3 next=pos+v*stepR;
       float u=dot(axis,next);
       if(t*u<=0.){
          vec3 at=pos-v*stepR*(t/(u-t));
          float rho=length(at);
          if(rho>.872&&rho<5.39){
             float vel=clamp(dot(cross(at/rho,axis),normalize(v)),-1.,1.);
             float af=1.-smoothstep(3.117,5.39,rho);
             vec3 plate=torusLight(at,rho,vel);
             found+=plate*trans*af;
             trans*=1.-af*.836*smoothstep(.872,1.097,rho);
          }
       }
       float profile=exp(-abs(t)*7.17)*exp(-1.186*abs(rr-1.291));
       haze+=trans*stepR*profile*.473;
       weight+=stepR*exp(-abs(rr-.511)*21.16);
       pos=next;
    }
    float ring=band(b-.806,.027);
    vec3 fire=vec3(1.367,.596,.218);
    float yaw=1.+.561*q.x/(b+.15);
    vec2 bent=vec2(v.x,v.y)*3.711+q;
    vec3 distant=bg*.674+pointField(bent,18.,.641,.71)*.784;
    vec3 col=distant*trans*(1.-captured);
    col+=found+fire*haze*yaw;
    col+=vec3(1.67,1.206,.937)*(weight*.671+.659*ring);
    col+=fire*exp(-abs(b-.806)*8.12)*.306;
    col+=fire*.09*exp(-6.*abs(q.y))*yaw;
    return mix(col,bg,smoothstep(2.83,4.379,b));
 }
 float boxS(vec3 p,vec3 r){
   vec3 a=abs(p)-r;
   return min(.0,max(a.x,max(a.y,a.z)))+length(max(a,.0));
 }
 float circleZ(vec3 p,vec2 r){
   vec2 a=abs(vec2(length(p.xy),p.z))-r;
   return min(max(a.x,a.y),.0)+length(max(a,.0));
 }
 vec2 join2(vec2 a,float d,float id){return d<a.x?vec2(d,id):a;}
 vec3 relayPos(vec3 p){
    p.xy=spin(-.283-.132*sin(stamp*.071))*p.xy;
    p.xz=spin(.572+.163*cos(stamp*.147))*p.xz;
    p.yz=spin(.309-.163*sin(stamp*.134))*p.yz;
    return p;
 }
 vec2 probeMap(vec3 q){
    vec3 p=vec3(abs(q.x),q.y,q.z);
    vec2 v=vec2(circleZ(p-vec3(0,0,-.01),vec2(.368,.513)),1.);
    float r=length(p.xy);
    v=join2(v,circleZ(p-vec3(0,0,.369),vec2(.408,.073)),2.);
    v=join2(v,circleZ(p-vec3(0,0,-.44),vec2(.404,.046)),2.);
    v=join2(v,circleZ(p-vec3(0,0,.018),vec2(.396,.086)),3.);
    v=join2(v,circleZ(p-vec3(0,0,.582),vec2(.199,.09)),4.);
    float dish=max(abs(p.z-.633-.72*r*r)-.016,r-.573);
    v=join2(v,dish,5.);
    v=join2(v,circleZ(p-vec3(0,0,.919),vec2(.026,.298)),2.);
    v=join2(v,circleZ(p-vec3(0,0,1.15),vec2(.068,.079)),7.);
    v=join2(v,boxS(p-vec3(.679,0,-.117),vec3(.411,.046,.053)),2.);
    v=join2(v,boxS(p-vec3(1.466,0,-.116),vec3(.738,.427,.069)),1.);
    v=join2(v,boxS(p-vec3(1.462,0,-.116),vec3(.719,.401,.079)),6.);
    v=join2(v,boxS(p-vec3(1.467,0,-.116),vec3(.026,.434,.092)),2.);
    v=join2(v,boxS(p-vec3(2.173,.422,-.116),vec3(.051,.038,.084)),7.);
    v=join2(v,boxS(p-vec3(.219,.511,-.342),vec3(.019,.531,.022)),3.);
    v=join2(v,length(p-vec3(.219,1.047,-.342))-.046,7.);
    v=join2(v,circleZ(p-vec3(0,0,-.702),vec2(.219,.201)),4.);
    v=join2(v,circleZ(p-vec3(0,0,-.926),vec2(.287,.114)),7.);
    return v;
 }
 vec3 relayNormal(vec3 p){
    float a=.001;
    vec2 w=vec2(a,-a);
    return normalize(w.xyy*probeMap(p+w.xyy).x+w.yyx*probeMap(p+w.yyx).x+w.yxy*probeMap(p+w.yxy).x+w.xxx*probeMap(p+w.xxx).x);
 }
 vec3 relay(vec2 p,vec3 bg){
    vec3 col=bg;
    vec2 globe=(p+vec2(.311,6.7))/4.83;
    if(globe.y<1.6)col=landform(globe,bg,1);
    vec3 origin=relayPos(vec3(p,3.61)),ray=relayPos(vec3(0,0,-1));
    float t=.0;
    vec2 f=vec2(0.);
    for(int i=0;i<68;i++){
       vec3 q=origin+ray*t;
       f=probeMap(q);
       if(f.x<.0021||t>6.418)break;
       t+=f.x*.806;
    }
    if(t<6.418&&f.x<.004){
       vec3 q=origin+ray*t,n=relayNormal(q);
       vec3 sun=relayPos(normalize(vec3(-.454,.893,.512)));
       float facing=max(.0,dot(sun,n)),rim=pow(1.-abs(dot(ray,n)),2.78);
       vec3 tone=vec3(.916,.886,.759);
       if(f.y==2.)tone=vec3(.213,.257,.397);
       if(f.y==3.)tone=vec3(1.,.311,.076);
       if(f.y==4.)tone=vec3(.963,.661,.217);
       if(f.y==5.)tone=vec3(.899,.983,1.);
       if(f.y==6.){
          vec2 uv=q.xy*vec2(7.317,8.137);
          float light=step(.038,min(fract(uv.x),fract(uv.y)));
          tone=mix(vec3(.537,.716,.881),vec3(.021,.137,.491)*(.716+.514*rnd(floor(uv))),light);
       }
       float haze=.29+.71*smoothstep(-.11,.39,dot(sun,n));
       col=tone*(vec3(.176,.223,.443)+facing*.811)*haze+vec3(.017,.038,.107);
       col+=vec3(.161,.267,.581)*rim;
       col+=vec3(1.,.874,.552)*pow(max(.0,dot(reflect(ray,n),sun)),32.)*.688;
       if(f.y==7.)col=vec3(1.,.613,.071)*(1.12+.221*sin(5.551*stamp));
    }
    vec2 turn=spin(-.283-.132*sin(stamp*.071))*p;
    vec3 glow=vec3(.312,.937,1.113);
    float r=length(turn*vec2(.619,1.));
    float field=band(fract(1.283*r-stamp*.371)-.51,.071);
    col+=field*glow*.224*smoothstep(.937,1.413,r)*(1.-smoothstep(1.914,2.741,r));
    return col;
 }
 vec3 farBody(vec2 p,vec3 bg){
    if(target==3)return binary(p,bg);
    if(target==4)return spiral(p,bg);
    if(target==5)return gravityLens(p,bg);
    if(target==6)return comet(p,bg);
    if(target==7)return eclipse(p,bg);
    if(target==9)return butterfly(p,bg);
    return relay(p,bg);
 }
`;
