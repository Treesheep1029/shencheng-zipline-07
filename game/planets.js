export const planetGL=`
 // Local ring Z is found by intersecting the eye ray with its inclined
 // plane. It can pass behind the globe and cast a shadow onto the globe.
 vec3 gasGiant(vec2 p,vec3 background,bool ice){
    vec2 q=spin(ice?-1.041:-.319)*p;
    float radius=ice?.762:.81;
    float d=length(q)/radius;
    float tilt=ice?.521:.285;
    float yaw=sqrt(1.-tilt*tilt);
    float ringR=ringRadius(q,tilt);
    vec3 sun=normalize(vec3(-.723,.556,.236));
    vec3 eye=vec3(q,-q.y*yaw/tilt);
    vec3 n=normalize(vec3(q,sqrt(max(0.,radius*radius-dot(q,q)))));
    float lit=dot(n,sun);
    bool covered=d<1.&&eye.z<n.z*radius;
    vec3 bright=ice?vec3(.372,.991,1.19):vec3(1.38,.991,.65);
    vec3 deep=ice?vec3(.103,.259,.599):vec3(.641,.203,.211);
    vec3 col=background;
    if(d<1.061){
       float lat=asin(clamp(dot(n,vec3(.0,yaw,tilt)),-1.,1.));
       float lon=atan(n.x,n.z*yaw-n.y*tilt)+stamp*.033;
       vec2 uv=vec2(lon,lat);
       vec2 squall=(uv-vec2(.044,-.238))*vec2(2.91,6.91);
       float red=length(squall);
       float storm=exp(-1.39*red*red);
       uv+=.067*storm*vec2(-squall.y,squall.x);
       float height=uv.y*1.956+.076*silk(uv*vec2(5.,12.))-.03*storm;
       float tide=vnoise(vec2(18.,height*4.67));
       float layer=rough(vec2(uv.x*1.386+.546*tide,28.*height));
       float fray=rough(vec2(uv.x*7.1,24.*height+layer));
       float skin=.2+.531*tide+.421*layer+.081*sin(height*11.57+1.296*layer);
       vec3 cream=ice?vec3(.819,.916,1.):vec3(1.,.926,.764);
       vec3 cloud=mix(deep,bright,smoothstep(.469,.997,skin));
       cloud=mix(cloud,cream,.477*smoothstep(.473,.718,fray));
       cloud*=.772+.344*fray+.087*cos(height*53.+tide*5.);
       cloud=mix(cloud,deep*(.897+.291*cos(red*14.2)),ice?.061*storm:.815*storm);
       vec3 axis=vec3(.0,yaw,tilt);
       float shift=-radius*dot(n,axis)/dot(sun,axis);
       float shadow=length(n*radius+sun*shift);
       float groove=step(0.,shift)*smoothstep(.953,1.183,shadow)*(1.-smoothstep(1.693,1.796,shadow));
       lit=mix(lit,lit*.37,groove*(.805+.195*sin(shadow*53.)));
       float light=smoothstep(-.111,.112,lit);
       vec3 ray=cloud*mix(vec3(.072,.089,.147),vec3(1.),light)*(.41+.62*max(.0,lit));
       ray+=bright*pow(1.-n.z,3.)*(.138+.533*light);
       ray+=cold*.043*(1.-light);
       col=mix(col,ray,1.-smoothstep(.995,1.004,d));
    }
    col+=bright*exp(-10.*abs(d-1.))*(.14+.102*lit);
    if(!covered&&ringR>.892&&ringR<2.412){
       float plane=dot(eye,sun);
       float umbra=length(eye-sun*plane);
       float daylight=1.-(1.-smoothstep(radius-.031,radius+.122,umbra))*step(plane,0.);
       float spiral=ringR*113.;
       float density=.7+.23*cos(spiral)*sin(37.*ringR)+.026*sin(2.41*spiral);
       density*=.57+.621*silk(vec2(spiral*1.433,45.6));
       float grooves=1.-.93*band(ringR-1.629,.047)-.62*band(ringR-1.261,.027);
       float opacity=smoothstep(.924,1.076,ringR)*(1.-smoothstep(1.723,1.871,ringR));
       opacity=max(opacity,.716*band(ringR-1.957,.028)+.484*band(ringR-2.081,.016));
       opacity=clamp(opacity*grooves*(.482+.628*density),.0,1.);
       vec3 bandcolor=mix(deep,bright,.772+.391*sin(11.*ringR)*density);
       vec3 sheen=mix(bandcolor,vec3(1.29,1.21,1.13),.275+.273*cos(73.34*ringR));
       sheen*=.41+.611*density;
       col=mix(col,sheen*(.21+.79*daylight),opacity);
       col+=bright*daylight*(.063*band(ringR-1.512,.759)+.247*band(ringR-1.57,.076));
    }
    float a=stamp*.054+2.179;
    col=satellite(p-vec2(1.412+.133*cos(a),.991+.112*sin(a)),col,.104,sun,vec3(.98,.896,.824));
    col=satellite(p-vec2(-1.476+.128*cos(a),-.966+.271*sin(a)),col,.186,sun,deep+vec3(.31,.26,.311));
    return col;
 }
 vec3 landform(vec2 p,vec3 bg,int mode){
    bool water=mode==1,lava=mode==8;
    vec3 star=normalize(vec3(-.777,.633,water?.417:lava?-.331:.136));
    float radius=water?1.062:lava?1.:.992;
    float d=length(p)/radius;
    vec3 n=vec3(p/radius,sqrt(max(.0,1.-d*d)));
    float l=dot(star,n);
    vec3 tint=water?vec3(.113,.736,1.481):lava?vec3(1.416,.276,.066):vec3(.587,.759,.913);
    vec3 col=bg;
    if(d<=1.014){
       float t=stamp*.0116;
       vec3 q=n;q.xz=spin(.27+t)*q.xz;q.xy=spin(.229)*q.xy;
       float lambert=smoothstep(-.166,.222,l);
       float light=max(.0,l);
       float rim=pow(1.-n.z,3.);
       vec3 crust;
       if(water){
          vec2 loc=vec2(q.x+.232*q.z,q.y-.612*q.z);
          vec2 drift=vec2(silk(loc*6.4),silk(loc*6.4+34.76));
          float ground=rough(3.61*loc+.182*drift)+.127*rough(26.796*loc);
          float land=smoothstep(.543,.561,ground);
          vec3 surface=mix(vec3(.072,.381,.261),vec3(.793,.591,.318),smoothstep(.47,.777,ground));
          surface=mix(surface,vec3(.918,.968,.985),smoothstep(.683,.781,ground)*.729);
          vec3 sea=mix(vec3(.017,.147,.477),vec3(.056,.677,.899),smoothstep(.434,.542,ground));
          float glint=pow(max(.0,dot(star,reflect(vec3(0,0,-1),n))),18.);
          sea+=glint*vec3(.899,.783,.641);
          vec3 base=mix(sea,surface,land);
          vec2 flow=loc*vec2(3.82,6.58)+t*vec2(1.,.139);
          float weather=rough(flow+drift*1.11);
          weather+=.131*silk(loc*56.+drift*3.);
          float wind=smoothstep(.511,.791,weather);
          base=mix(base,vec3(.929,.983,1.),wind);
          base=mix(base,vec3(.95,.97,1.),smoothstep(.76,.996,abs(q.y)+.083*ground));
          crust=base*(vec3(.034,.063,.149)+lambert*(.39+.61*light));
          float cities=smoothstep(.729,.95,vnoise(loc*169.))*band(ground-.569,.103);
          crust+=vec3(1.,.577,.164)*cities*(1.-lambert);
          crust+=tint*(.049+.688*rim)*(.41+.74*lambert);
       }else if(lava){
          vec2 loc=q.xy+vec2(.31,-.69)*q.z;
          float banks=rough(loc*3.697);
          float bed=rough(loc*4.796+vec2(banks*1.581,-.838*banks));
          float fracture=abs(bed-.526);
          float stripes=band(fracture,.026)+.74*band(banks-.567,.0138);
          float boil=rough(loc*27.+vec2(t,0.));
          vec3 dark=mix(vec3(.073,.043,.091),vec3(.331,.103,.082),boil);
          vec3 hot=mix(vec3(1.014,.068,.014),vec3(1.392,.944,.281),stripes);
          crust=dark*(.367+.73*light)+hot*(stripes+exp(-19.*fracture)*.69)*(.731+.353*boil);
          crust+=tint*rim*(.24+.64*light);
       }else{
          vec2 uv=q.xy+vec2(.21,-.243)*q.z;
          float relief=scars(uv*5.17)+.661*scars(uv*17.662)+.341*scars(uv*41.117);
          float rock=.516+.413*rough(uv*5.651)+.11*rough(uv*41.)+.391*relief;
          float area=smoothstep(.38,.576,rough(uv*2.804+5.1));
          vec3 ash=mix(vec3(.451,.518,.683),vec3(.961,.937,.898),area);
          crust=ash*rock*(.104+.328*lambert+.661*light)+vec3(.027,.041,.11)*(1.-lambert);
          crust+=tint*.178*rim;
       }
       col=mix(col,crust,1.-smoothstep(.996,1.004,d));
    }
    float atmosphere=exp(-abs(d-1.)*(water?15.3:lava?10.:57.));
    col+=tint*(atmosphere*(.176+.281*max(.0,l))+.163*exp(-3.8*abs(d-1.)));
    if(water)col=satellite(p-vec2(-1.491,.718)-.137*vec2(sin(stamp*.064),cos(stamp*.064)),col,.214,star,vec3(.927,.819,.725));
    return col;
 }
`;
