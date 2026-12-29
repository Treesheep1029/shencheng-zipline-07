import {farmPaint} from './cropland';
// A patch of painted grass, tufts and strata in world space. Colours change with
// the existing season control, so this also works in the replay and panorama cameras.
export const grassland=`
 vec3 p=wPoint;
 float gardenDistance=length(p-cameraPosition);
 vec2 q=p.xz;
 float flora=smoothstep(.0,.049,diffuseColor.g-diffuseColor.b);
 float detail=1.-smoothstep(19.,80.,gardenDistance);
 float clump=snoise(q*.204)+snoise(q*.43)*.34;
 float fleck=hash(floor(q*41.));
 float warm=step(.53,snoise(q*.049+p.y*.042));
 float ripple=sin(q.x*.8+q.y*.49+fTime*1.53+sin(.32*q.y-fTime*.7));
 float dots=step(.957,hash(floor(q*5.9)))*step(.6,clump);
 float peak=smoothstep(.5,.75,clump+ripple*.083);
 vec3 shine=mix(vec3(.345,.444,.174),vec3(.622,.497,.132),warm)*.135;
 if(fSeason>.5&&fSeason<1.5)shine*=vec3(.887,1.11,.78);
 if(fSeason>1.5&&fSeason<2.5){
     outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.38,.844,.517),flora*.842);
     shine*=vec3(1.663,.651,.568);
 }
 vec3 white=mix(vec3(.98,.832,.493),vec3(.99,.651,.631),warm);
 outgoingLight*=.864+.065*peak+.085*clump+.102*fleck*detail;
 outgoingLight+=flora*(shine*peak+detail*white*(dots*.21+step(.989,fleck)*.074))*(1.-.826*fNight);
 float shelf=fract(p.y*1.117+.43*clump);
 float rugged=1.-smoothstep(.53,.91,dot(normal,vec3(viewMatrix[1].xyz)));
 vec2 strata=vec2(p.x*.77+p.z*.52,p.y*.19+sin(.27*p.x+.17*p.z)*.24);
 float fault=fract(strata.y+clump*.47);
 float shale=snoise(vec2(strata.x*.53,floor(strata.y+clump*.47)));
 float relief=.18*step(.58,shale)+.26*smoothstep(.71,.74,fault)-.32*(1.-smoothstep(.035,.08,fault));
 outgoingLight*=1.-rugged*(.186*step(.812,shelf)+.061*fleck)*detail;
 outgoingLight*=1.+rugged*(relief-.104+.16*step(.45,clump));
 ${farmPaint}
 outgoingLight+=lanternGlow(p)*(.196+.37*fNight)*detail;
 if(fSeason>2.5){
    float heat=clamp(dot(normal,mat3(viewMatrix)*fDisk),.0,1.);
    outgoingLight=snowField(outgoingLight,p,heat,(.883+.072*peak)*(1.-rugged*.377));
 }
`;
