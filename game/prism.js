// Painted curtain walls on the east bank, divided into floors and rooms.
// The mullions, reflective film and office behind each pane use the same
// room coordinates, so they stay locked to the building as the player moves.
export const prism=`
 {
    vec3 p=wPoint;
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    vec3 substrate=diffuseColor.rgb;
    float horizontal=abs(n.y);
    vec3 sight=normalize(p-cameraPosition);
    vec3 ray=reflect(sight,n);
    float dist=length(vViewPosition);
    float elevation=smoothstep(1.,68.,p.y);
    vec2 quadrant=floor(p.xz/41.);
    vec2 center=(quadrant+.5)*41.+sign(vec2(.5)-mod(quadrant,2.))*vec2(6.18,6.04);
    vec2 delta=p.xz-center;
    float seed=hash(quadrant*1.772+vec2(14.3,71.4));
    if(horizontal>.82){
       float grid=max(abs(fract(p.x*.542)-.5),abs(fract(p.z*.542)-.5));
       float seam=smoothstep(.449,.497,grid);
       vec3 tile=vec3(.164,.201,.291)*(.93+.33*seed);
       float wet=fDamp*clamp(1.+n.y,0.,1.);
       float rim=1.-abs(dot(n,sight));
       outgoingLight=mix(tile*(1.-.77*fNight),outgoingLight,.48)*(.962-.273*seam);
       outgoingLight+=.161*wet*fMid*rim;
    }else{
       vec2 right=normalize(vec2(n.z,-n.x));
       float along=dot(delta,right);
       float variant=floor(seed*5.);
       float width=variant<1.?2.23:variant<2.?3.31:variant<3.?2.667:variant<4.?3.883:3.115;
       float floorH=vFloorSpec.y;
       if(p.y<6.)width=3.071;
       float spanW=abs(n.x)>.5?vFloorSpec.w:vFloorSpec.z;
       float cols=max(1.,floor(spanW/width+.5));
       width=spanW/cols;
       vec2 scale=vec2(width,floorH);
       vec2 grid=vec2(along,p.y-vFloorSpec.x)/scale+vec2(cols*.5,.0);
       vec2 pix=fwidth(grid);
       vec2 tile=floor(grid),st=fract(grid);
       float room=hash(tile+floor(vFloorSpec.x*.37)+quadrant*.678+floor(.65*n.xz+.5)*5.211);
       float table=hash(vec2(floor(tile.x*.5),tile.y)+quadrant*1.0816);
       float incidence=clamp(-dot(n,sight),.0,1.);
       float rim=1.-incidence;
       float frequency=1.-smoothstep(.067,.426,max(pix.x,pix.y));
       float wideSlab=variant==1.?1.:0.;
       float spandrel=mix(.132,.204,wideSlab);
       if(p.y<6.)spandrel=.044;
       vec2 span=vec2(.027,spandrel);
       vec2 depth=min(st,1.-st);
       vec2 aa=max(pix*.51,vec2(.0013));
       vec2 border=smoothstep(span-aa,span+aa,depth);
       float glazed=border.x*border.y;
       float seam=abs(st.x-.5);
       float edge=1.-smoothstep(.012-aa.x,.016+aa.x,seam);
       float rail=smoothstep(.021,.052,depth.y)*(1.-smoothstep(.055,.076,depth.y));
       float col=abs(mod(grid.x,variant>2.5?2.:3.));
       float spar=(1.-smoothstep(.026-aa.x,.045+aa.x,min(col,variant>2.5?2.-col:3.-col)));
       vec3 tint=mix(vec3(.042,.136,.213),substrate,.69);
       vec3 sky=mix(fHorizon,fMid,smoothstep(-.48,.71,ray.y));
       float reverb=max(.0,dot(ray,fDisk));
       float shade=.76+.237*smoothstep(.19,.764,.5+.5*cos(5.51*ray.x+6.8*ray.z+.016*p.y));
       float highlight=pow(reverb,23.);
       vec3 plain=sky*shade*vec3(.601,.841,1.04)+fGlow*highlight*.82*(1.-fNight);
       vec3 env=plain;
       float zoom=fDetail>2.5?95.:fDetail>1.5?62.:fDetail>.5?32.:0.;
       float nearWall=1.-smoothstep(.39*zoom,max(zoom,.1),dist);
       // Blend towards a world-locked bank of distant facades before
       // giving way to the sky wash. The close pass uses the real blocks.
       float outer=fDetail>2.5?197.:fDetail>1.5?131.:0.;
       float skyline=smoothstep(.5,.927,1.-nearWall)*(1.-smoothstep(.568*outer,max(.1,outer),dist));
       if(skyline>.001)env=mix(plain,beyondGlass(ray,n,right),skyline*.572);
       if(nearWall>.001){
          vec3 image=windowSky(ray);
          vec3 opposite=fDetail>1.5?neighbouringWindows(p,ray,image):beyondGlass(ray,n,right);
          env=mix(env,opposite,nearWall*.912);
       }
       float occupied=step(.758-.083*step(.42,table),room);
       float tone=step(.56,table);
       vec3 interior=mix(vec3(.301,.722,1.42),vec3(1.38,.724,.258),tone);
       interior=mix(interior,vec3(1.31,.98,.679),step(.868,room)*.64);
       float val=.54+.512*hash(tile+seed*77.316);
       float bulb=occupied*val;
       vec3 blue=vec3(.014,.038,.089);
       vec3 shadeDay=tint*(.482+.371*room)*(.625+.394*elevation)+.129*outgoingLight;
       vec3 shadeNight=blue+substrate*(.052+.131*room)+interior*bulb;
       vec3 body=mix(shadeDay,shadeNight,fNight);
       float coverage=clamp(.393+.182*elevation+.277*rim*rim-.223*fNight-.201*fNight*occupied,.05,.956);
       vec3 inside=mix(body,env,coverage);
       if(nearWall>.012&&glazed>.007){
          float width=1.-span.x*2.,height=1.-span.y*2.;
          vec4 pack=vec4(right*scale.x*width,scale.y*height,room);
          float type=occupied>.5&&tone>.5?3.:step(.846,table);
          vec3 details=throughPane(clamp((st-span)/vec2(width,height),.0,1.),type,dist,pack,env,1.);
          details+=tint*(.172-.074*fNight);
          details+=bulb*interior*fNight*.23;
          inside=mix(inside,details,nearWall*.939);
       }
       // Dull aluminium, dark seam, then a bright edge catching the sky.
       vec3 reveal=mix(outgoingLight*.71+tint*.28,tint*.23+blue*.45,fNight);
       reveal+=env*.076+vec3(.001,.008,.021)*fNight;
       float horizontalShadow=.77+.237*smoothstep(.076,.609,st.y);
       inside*=horizontalShadow+.056*rim;
       vec3 plate=mix(reveal,inside,glazed);
       vec3 trim=mix(vec3(.027,.052,.095)+.087*env,.44*outgoingLight+.088*env,step(.566,seed));
       float flutes=mix(.562,1.,step(.336,seed));
       plate=mix(plate,trim,frequency*flutes*edge*glazed);
       plate=mix(plate,trim,.796*spar*frequency);
       float stroke=1.-smoothstep(.0,.009+aa.x,abs(depth.x-.023));
       plate+=vec3(.062,.099,.114)*(.36+.647*st.y)*frequency*stroke;
       plate+=frequency*rail*vec3(.052,.067,.082);
       float shine=pow(max(0.,dot(ray,fDisk)),65.);
       plate+=fGlow*(.17+.361*glazed)*shine*(.72+.248*room)*(1.-fNight*.74);
       plate+=fNight*lanternGlow(p)*.313*(1.-elevation);
       float hairline=1.-smoothstep(.006,.027+aa.y,abs(st.y-.044));
       float strip=1.-step(1.,mod(tile.y+seed*9.,5.));
       vec3 leds=mix(vec3(.034,.571,1.197),vec3(1.051,.462,.147),step(.667,seed));
       plate+=leds*strip*hairline*(.085+.495*fNight)*frequency;
       if(fDamp>.45&&dist<21.&&fDetail>1.5){
          vec2 streak=vec2(p.x+p.z,p.y)*vec2(6.34,1.063);
          float rain=hash(vec2(floor(streak.x),.261));
          float run=mod(streak.y+fTime*(.911+.903*rain),7.);
          float thread=1.-smoothstep(.0,.042,abs(fract(streak.x)-.61));
          plate+=sky*.139*fDamp*(1.-smoothstep(.076,2.18,run))*thread*step(.736,rain);
       }
       outgoingLight=plate;
    }
 }
`;
