// The main skyline gets separate paints for its glass, opaque metal and
// the perforated enamel skin of the pink observation spheres.
export const pearl=`
{
    vec3 p=wPoint;
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    vec3 base=diffuseColor.rgb;
    vec3 eye=normalize(p-cameraPosition);
    vec3 ref=reflect(eye,n);
    float gloss=pow(max(0.,dot(ref,fDisk)),31.);
    float facing=clamp(abs(dot(eye,n)),.0,1.);
    float edge=pow(1.-facing,2.);
    vec2 origin=vec2(-202.,298.);
    float dist=length(p.xz-origin);
    float angle=atan(p.z-298.,p.x+202.);
    float v=p.y;
    vec2 anchor=abs(v-39.)<15.?vec2(39.,14.25):abs(v-105.)<12.?vec2(105.,11.18):vec2(134.,4.78);
    vec3 radial=vec3(p.x+202.,p.y-anchor.x,p.z-298.);
    float d=abs(length(radial)-anchor.y);
    float globe=1.-smoothstep(.117,.267,d);
    float brass=step(.88,base.r)*step(.676,base.g)*step(base.b,.628);
    float steel=step(.469,base.g)*(1.-brass);
    float magenta=step(base.g*1.877,base.r);
    float rate=fTime*(1.-.87*fCalm);
    float swell=.5+.5*cos(rate*.483-.061*v);
    float signal=(1.-smoothstep(.133,.298,abs(fPeal*.55-.006*v)))*(1.-smoothstep(3.48,4.509,fPeal))*(1.-fCalm);
    float height=clamp((v-anchor.x)/anchor.y,-.999,.999);
    float phi=asin(height);
    vec2 uv=vec2(angle*5.72957,phi*6.366198);
    vec2 tile=floor(uv);
    float seed=hash(tile);
    float z=fract(uv.x);
    float stripe=step(.39,fract(uv.y));
    float row=step(-.173,phi)*step(phi,.129);
    float luminance=clamp(.551+.259*n.y+.258*cos(angle-1.32),.19,1.);
    vec3 sky=mix(fHorizon,fMid,smoothstep(-.38,.74,ref.y));
    vec3 painted=outgoingLight;
    vec3 light=vec3(.122,.105,.216)*(.411+.549*luminance);
    float warm=step(.164,base.r)*step(base.r,.618)*step(base.b,.225);
    if(globe>.063){
       float grid=1.-smoothstep(.045,.094,min(abs(z-.5),abs(fract(uv.y)-.5)));
       float wing=.5+.5*cos(angle*3.+4.1*phi+rate*.616);
       float twinkle=smoothstep(.58,.82,sin(rate*1.128+tile.x*.874+tile.y*.588));
       float band=smoothstep(.072,.353,abs(phi));
       float grain=.503+.34*luminance+.174*seed;
       vec3 rose=mix(vec3(.751,.038,.181),vec3(1.,.241,.164),wing*.63+.174*twinkle);
       rose=mix(rose,vec3(.617,.009,.357),.286*swell);
       vec3 shell=rose*(.576+.436*luminance)*(.742+.317*seed+.15*stripe);
       vec3 crystal=mix(vec3(.479,.012,.142),vec3(.962,.098,.198),wing);
       crystal*=.687+.352*seed+.183*twinkle-.17*grid;
       crystal+=vec3(.18,.032,.024)*smoothstep(.342,.82,ref.y);
       vec3 beam=mix(vec3(.067,.09,.241),vec3(.734,.281,.079),step(.528,seed));
       float upper=1.-smoothstep(.2,.346,abs(phi));
       vec3 pane=mix(vec3(.065,.109,.191),sky,.196+.295*edge);
       float led=step(.75,fract(uv.x*1.998))*step(.16,fract(uv.y*2.));
       painted=mix(mix(shell,sky,.17+.26*edge),pane,upper);
       painted=mix(painted,base*.52+outgoingLight*.56,steel);
       painted+=.17*edge*vec3(1.,.747,.865);
       light=mix(crystal,beam*(.647+.567*led),upper);
       light+=vec3(.158,.06,.108)*luminance;
       light=mix(light,vec3(.993,.429,.471)*(.638+.519*wing),steel);
       light+=vec3(.566,.177,.112)*signal;
       if(brass>.5){
          painted=mix(sky,base,.456)+vec3(.171,.093,.021);
          light=mix(vec3(.91,.451,.078),vec3(1.262,.874,.298),led);
       }
    }else{
       // Pearlescent piers and a rising trail of small windows.
       float rib=abs(sin(angle*9.));
       float beam=smoothstep(.818,.995,rib);
       float tier=step(.829,fract(v*.198));
       float high=smoothstep(36.,95.,v);
       float chaser=pow(max(.0,cos(rate*.761-v*.092)),4.);
       vec3 pink=mix(vec3(1.151,.081,.291),vec3(.538,.101,.516),swell);
       vec3 white=mix(vec3(.226,.251,.454),vec3(.631,.613,.559),luminance);
       painted+=.15*sky*edge;
       light=(.168+.227*high+.186*beam+.16*chaser)*white;
       light+=vec3(.036,.067,.164)*tier;
       light=mix(light,pink*(.81+.19*tier),magenta);
       light=mix(light,vec3(1.141,.601,.201),brass);
       light+=vec3(.721,.322,.262)*chaser*beam;
       light+=vec3(.581,.291,.162)*signal;
    }
    light+=smoothstep(148.,161.,p.y)*vec3(1.738,.067,.212);
    float wet=gloss*(.367+edge+.226*fDamp);
    outgoingLight=mix(painted,light,fNight);
    outgoingLight+=wet*fGlow*(1.-fNight*.862);
    outgoingLight+=fSunset*base*.083;
}
`;
export const skylineMetal=`
{
    vec3 p=wPoint;
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    vec3 c=diffuseColor.rgb;
    vec3 eye=normalize(p-cameraPosition);
    vec3 ray=reflect(eye,n);
    float edge=pow(clamp(1.-abs(dot(n,eye)),0.,1.),2.);
    float glint=pow(max(0.,dot(ray,fDisk)),29.);
    vec3 sky=mix(fHorizon,fMid,smoothstep(-.43,.711,ray.y));
    float lam=dot(n,normalize(vec3(.56,.41,.315)));
    float satin=smoothstep(-.02,.23,lam)*.23+smoothstep(.61,.714,lam)*.39;
    float warm=step(.688,c.r)*step(c.b,c.r);
    float spec=step(.261,max(c.g,c.b));
    vec3 gold=vec3(1.177,.561,.179);
    vec3 jade=vec3(.212,.611,1.201);
    vec3 tube=mix(jade,gold,warm);
    float up=smoothstep(1.,22.,p.y);
    float crown=smoothstep(133.,195.,p.y);
    float wave=pow(max(0.,cos(fTime*(.41-.33*fCalm)-p.y*.033)),5.);
    float power=.131+.487*crown+.112*wave;
    float point=1.-smoothstep(.062,.228,abs(fPeal*.53-p.y*.0056));
    vec3 light=c*(vec3(.061,.073,.17)+tube*power)+.077*sky;
    light+=spec*point*vec3(.226,.174,.081)*(1.-fCalm);
    if(p.z<151.&&p.x> -223.&&p.x< -156.){
       float altitude=smoothstep(12.,79.,p.y);
       // Amber cornice, cool soffit and brushed brass upright are all lit
       // from the ledge below. Keep the dark side of each vertical fin.
       vec2 axis=p.xz-vec2(-201.,123.);
       float radial=dot(axis,n.xz)/max(1.,length(axis));
       float bevel=smoothstep(.41,.92,radial);
       float floorLamp=.43+.57*pow(.5+.5*cos(1.728*p.y-.813),2.);
       float sunSide=smoothstep(-.46,.931,n.x*.476+n.z*.797);
       float facing=.082+.44*bevel+.236*sunSide+.166*edge;
       vec3 brass=mix(vec3(.237,.091,.066),gold,facing)*(.672+.148*wave+.216*floorLamp);
       vec3 steel=mix(vec3(.067,.062,.115),vec3(.714,.424,.206),bevel*(.28+.72*sunSide));
       float soffit=smoothstep(.17,.94,-n.y);
       light=c*mix(steel*(.829+.672*floorLamp),brass*1.181,warm)+.093*sky;
       light+=gold*spec*(.074+.159*altitude)*bevel;
       light+=gold*smoothstep(118.,149.,p.y)*(.173+.243*bevel);
       light+=spec*point*vec3(.284,.172,.055)*(1.-fCalm);
       light=mix(light,vec3(.093,.042,.053)+.048*sky,soffit);
    }
    vec3 chrome=outgoingLight*.926+(.034+.105*edge+.076*satin)*sky+.089*c;
    chrome+=fGlow*glint*.748;
    outgoingLight=mix(chrome,light,fNight);
    outgoingLight+=tube*spec*.061*edge;
}
`;
// vPave is one unit per architectural bay. In the spiral tower that
// coordinate follows the continuous helical ribs all the way to the top.
export const finGlass=`
{
    vec3 p=wPoint;
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    vec3 c=diffuseColor.rgb;
    vec3 view=normalize(p-cameraPosition);
    vec3 ray=reflect(view,n);
    float dist=length(p-cameraPosition);
    float lightAngle=clamp(abs(dot(n,view)),.0,1.);
    float rim=pow(1.-lightAngle,2.341);
    float twist=step(-245.,p.x)*step(159.,p.z);
    float arch=step(p.x,-245.);
    float pagoda=(1.-arch)*(1.-twist);
    float vert=1.-smoothstep(.711,.96,abs(n.y));
    float span=length(p.xz-vec2(-209.,204.));
    float phase=fTime*(1.-.862*fCalm);
    float spin=atan(p.z-204.,p.x+209.);
    vec2 grid=vPave;
    float column=hash(vec2(floor(grid.x),floor(grid.y*.347)));
    vec2 cell=fract(grid),pix=fwidth(grid);
    float litSeed=hash(floor(grid)+floor(p.xz*.004));
    vec2 edge=min(cell,1.-cell);
    vec2 thickness=max(vec2(.002),pix*.459);
    vec2 post=smoothstep(vec2(.038,.102)-thickness,vec2(.038,.102)+thickness,edge);
    float glass=post.x*post.y;
    float high=smoothstep(.0,167.,p.y);
    vec3 sky=mix(fHorizon,fMid,smoothstep(-.323,.532,ray.y));
    sky=mix(sky,fTop,.711*smoothstep(.58,1.,ray.y));
    float shine=clamp(dot(ray,fDisk),0.,1.);
    float side=smoothstep(.3,1.,abs(cos(.627*ray.x+4.798*ray.z-.017*p.y)));
    float rich=step(1.5,fDetail);
    vec3 city=sky*(.614+.333*side);
    float limit=fDetail>2.5?156.:fDetail>1.5?106.:fDetail>.5?52.:0.;
    float nearWall=1.-smoothstep(.634*limit,max(.061,limit),dist);
    vec2 right=normalize(vec2(n.z,-n.x)+vec2(.00001));
    if(nearWall>.001&&vert>.54){
       vec3 reflected=rich>.5?neighbouringWindows(p,ray,windowSky(ray)):beyondGlass(ray,n,right);
       city=mix(city,reflected,nearWall);
    }
    float lit=step(.692,litSeed+.103*column);
    float soft=.562+.492*column;
    float pale=step(.507,column);
    vec3 blue=mix(vec3(.096,.572,1.168),vec3(.587,.688,1.383),pale);
    vec3 yellow=mix(vec3(1.24,.521,.121),vec3(1.091,.901,.493),pale);
    vec3 office=mix(blue,yellow,step(.711,litSeed*.592+column*.394+pagoda*.23));
    float presence=.022+.955*soft*lit;
    float light=presence*glass;
    float sheet=smoothstep(.231,.743,c.r);
    vec3 tint=mix(vec3(.056,.154,.257),c,.278+.118*high);
    vec3 band=mix(vec3(.317,.441,.663),vec3(1.075,.566,.29),pagoda);
    vec3 bodyDay=mix(tint,city*(.913+.094*sheet),.576+.322*rim);
    bodyDay*=.891+litSeed*.126;
    bodyDay+=.113*outgoingLight;
    bodyDay+=vec3(.179,.226,.269)*high*sheet;
    vec3 bodyNight=mix(sky,band,.276)*(.124+.316*high)+city*.192;
    bodyNight+=light*office;
    bodyNight*=1.-.351*pagoda*(1.-lit*glass);
    bodyNight+=band*.123*sheet;
    bodyNight+=vec3(.004,.022,.057);
    vec3 answer=mix(bodyDay,bodyNight,fNight);
    if(nearWall>.013&&glass>.005&&fDetail>1.5&&vert>.56&&dist<54.){
       vec3 scene=throughPane(cell,lit*pale*3.,dist,vec4(right*2.314,2.814,litSeed),city,1.);
       answer=mix(answer,scene+.062*c,glass*(1.-smoothstep(22.,54.,dist))*.852);
    }
    vec3 steel=mix(c*.357+sky*.169,tint*.28+band*.071,fNight);
    answer=mix(steel,answer,.235+.765*glass);
    answer+=fGlow*(.28*pow(shine,16.)+.461*pow(shine,171.))*(1.-.803*fNight);
    float tracer=.5+.5*cos(phase*.49-p.y*.036+spin*.233);
    vec3 ripple=mix(vec3(.027,.561,1.422),vec3(.989,.16,1.071),tracer);
    float vertical=1.-smoothstep(.011,.22,abs(mod(grid.x+.5,6.)-.5));
    float ribbon=1.-smoothstep(.03,.173,abs(mod(grid.y+.5,6.)-.5));
    float bloom=pow(max(.0,cos(phase*.711-.051*p.y+1.9*spin)),4.);
    float plume=smoothstep(176.,197.,p.y);
    float motion=1.-smoothstep(.023,.294,abs(fPeal*.536-p.y*.00566));
    answer+=twist*fNight*ripple*(.413*ribbon+.206*vertical+.142*bloom+.29*plume+.234*plume*ribbon);
    answer+=arch*fNight*vec3(.075,.699,.998)*(.087*vertical+.192*ribbon);
    answer+=pagoda*vec3(.984,.681,.339)*(.041+.065*fNight)*(.5+.5*column);
    answer+=motion*fNight*vec3(.157,.166,.131)*(1.-fCalm);
    outgoingLight=mix(outgoingLight*.681+sky*.133,answer,vert);
}
`;
