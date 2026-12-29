import {paving} from './powder';
// Sunken joints, granite, brass edging and a lacquered waterfront path.
// All distances are in metres and features fade at their pixel footprint.
export const pavers=`
 vec3 point=wPoint;
 vec2 st=point.xz,base=abs(mod(st+41.,82.)-41.);
 float d=distance(point,cameraPosition);
 float bankDist=point.x< -80.?-142.5-point.x:point.x+22.;
 float river=step(0.,bankDist)*step(bankDist,13.19);
 vec2 axis=base.x<base.y?st.xy:st.yx;
 if(river>.5)axis=vec2(bankDist,st.y);
 float walk=min(base.x,base.y);
 vec2 size=mix(vec2(.78,.46),vec2(1.29,.722),river);
 vec2 q=axis/size;
 q.x+=.5*mod(floor(q.y),2.);
 vec2 seam=(.5-abs(fract(q)-.5))*size;
 vec2 width=max(fwidth(axis),.001);
 float joint=min(seam.x,seam.y);
 float aa=max(width.x,width.y)*.574;
 float line=1.-smoothstep(.002,.012+aa,joint);
 float trim=1.-smoothstep(.018,.022+aa,joint);
 float local=hash(floor(q));
 float footprint=aa*1.74;
 float grain=asphaltGrain(st*118.,footprint*118.);
 float fleck=asphaltGrain(st*16.,footprint*16.);
 float nearView=1.-smoothstep(8.,66.,d);
 float details=1.-smoothstep(.083,.516,aa);
 float wash=snoise(st*.567);
 vec3 pavement=outgoingLight;
 float turn=.918+.115*local+.118*(grain-.5)+.091*(fleck-.5);
 pavement*=mix(1.,turn,details);
 pavement*=1.+details*(trim*.116-.52*line);
 float metal=0.;
 if(river>.5){
    float lane=abs(bankDist-3.746);
    float rim=1.-smoothstep(.0,.078+aa,abs(lane-1.067));
    float borderMix=smoothstep(1.011,1.139+aa,lane);
    float mid=step(abs(mod(axis.y,2.71)-1.32),.616)*step(lane,.022+.61*aa);
    float arrow=abs(mod(axis.y-abs(bankDist-3.746)*.713,19.83)-9.932);
    float motif=(1.-smoothstep(.031,.118+aa,arrow))*step(lane,.559);
    vec3 paint=point.x< -80.?vec3(.216,.679,.732):vec3(.938,.379,.324);
    vec3 track=pavement*paint*vec3(1.11,1.018,1.34);
    track+=.024*paint;
    track*=.87+.17*wash+.069*(grain-.5);
    pavement=mix(track,pavement,borderMix);
    float stencil=clamp(rim+.561*mid+.776*motif,.0,1.)*(1.-smoothstep(.064,.79,aa));
    pavement=mix(pavement,vec3(.896,.791,.586)*(.849-.483*fNight),stencil*.817);
    metal=max(1.-smoothstep(.016,.073+aa,abs(axis.x-1.401)),1.-smoothstep(.036,.069+aa,abs(axis.x-8.809)));
    metal*=details;
    float shade=1.-smoothstep(.0,.624,axis.x);
    pavement*=1.-.397*shade;
    float hue=step(.714,axis.x)*step(axis.x,1.33);
    pavement*=1.-hue*.213;
    vec2 bridgeGrid=vec2(bankDist-.458,abs(mod(axis.y+2.93,5.857)-2.93));
    float lamp=1./(1.+1.67*dot(bridgeGrid,bridgeGrid));
    float along=step(.446,mod(floor((st.y+.102)/5.857),2.));
    vec3 lantern=point.x< -80.?vec3(.073,.64,1.):vec3(1.,.456,.157);
    pavement+=fNight*lantern*(lamp*.232+(.009+.071*along)*shade);
 }else{
    float curb=1.-smoothstep(9.,9.452+aa,walk);
    pavement*=1.-curb*.29;
    vec2 inset=vec2(walk-9.653,abs(mod(axis.y+.31,1.18)-.587));
    float channel=1.-smoothstep(.048,.084+aa,abs(inset.x));
    pavement*=1.-.473*channel*details;
    metal=(1.-smoothstep(.019,.049+aa,abs(walk-13.78)))*details;
    float shadow=smoothstep(12.41,15.61,walk);
    pavement*=1.-.297*shadow;
 }
 pavement=mix(pavement,pavement*vec3(.872,.591,.324)+vec3(.068,.036,.022),metal);
 vec3 eye=normalize(point-cameraPosition);
 float shiny=pow(1.-abs(eye.y),4.);
 float sun=pow(max(0.,dot(reflect(eye,vec3(0.,1.,0.)),fDisk)),29.);
 float wet=clamp(fDamp*1.18-.23,.0,1.);
 pavement*=1.-.139*wet;
 pavement+=lanternGlow(point)*(.133+.143*wash);
 pavement+=fSunset*sun*vec3(.293,.137,.048)*(.276+.72*wash);
 float strength=wet*nearView*(.231+.347*shiny)*(.387+.61*wash);
 vec2 drift=vec2(grain-.5,fleck-.5)*.00222+vec2(.0027,.0053)*(wash-.5);
 vec3 rings=ringField(st,footprint,nearView*(.54+.394*wash));
 pavement=poolLight(point,drift,pavement,strength,rings,.573);
 ${paving}
 outgoingLight=mix(outgoingLight,pavement,step(.6,abs(dot(normal,mat3(viewMatrix)[1]))));
`;
export const wheels=`
    #ifdef WAYROAD
    float lateral=abs(vPave.x)*8.856;
    float across=vPave.x*8.856;
    bool horizontal=true;
    float along=vPave.y;
    float axis=step(0.,vPave.y)*13.;
    float inside=step(0.,vPave.y);
    float wheel=abs(lateral-3.394);
    #else
    float lateral=min(linePos.x,linePos.y);
    bool horizontal=linePos.x>linePos.y;
    float across=horizontal?st.y:st.x;
    float along=horizontal?st.x:st.y;
    float axis=max(linePos.x,linePos.y);
    float inside=smoothstep(8.37,12.21,axis);
    float wheel=abs(mod(lateral-2.211+2.056,4.112)-2.056);
    #endif
    float skid=1.-smoothstep(.063,.511,abs(wheel-.783));
    float roadEdge=smoothstep(7.98,9.,lateral);
    float ribbon=abs(lateral-8.531);
    float grate=1.-smoothstep(.175,.21,ribbon);
    float size=max(fwidth(along),fwidth(across));
    float localRoad=1.-smoothstep(.058,.29,size);
    float gutterEdge=1.-smoothstep(.02,.031+size*.5,abs(lateral-8.368));
    float dent=step(abs(mod(along+6.831,10.25)-5.13),.49)*grate;
    float bars=step(.366,fract(along*10.244));
    float wetVerge=wet*.367*roadEdge*inside;
    road*=1.-.162*inside*skid*close*(.59+.421*drops);
    road*=1.-(.172*roadEdge+localRoad*(.371*gutterEdge+dent*(.28+.441*bars)))*inside;
    road*=1.+.069*(snoise(st*.516)-.5);
    // Cast iron inspection covers with a stippled face, two in each block.
    vec2 point=mod(st+41.,82.)-41.;
    vec2 cover=vec2((horizontal?point.y:point.x)+4.132,abs(horizontal?point.x:point.y)-22.733);
    #ifdef WAYROAD
    cover=vec2(across+6.431,mod(along+3.,49.)-24.5);
    #endif
    float circle=length(cover);
    float place=(1.-smoothstep(.412,.439+size,circle))*localRoad;
    float band=(1.-smoothstep(.011,.023+size,abs(circle-.36)))+1.-smoothstep(.005,.014+size,abs(circle-.181));
    float knurl=step(.584,fract((cover.x+cover.y)*16.))*step(.7,fract((cover.x-cover.y)*16.));
    road=mix(road,road*vec3(.844,.717,.682)*(.643+.194*knurl+.632*band),place);
    float sunsetLight=pow(max(0.,dot(dir,fDisk)),3.);
    road+=fSunset*vec3(.057,.018,.009)*sunsetLight*wash;
`;
