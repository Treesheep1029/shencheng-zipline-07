// Convex flutes reflect a narrow band of sky. At a distance the small
// ridges are integrated out instead of shimmering as the camera sweeps.
export const rooflines=`
   vec3 no=inverseTransformDirection(normal,viewMatrix);
   vec2 uv=mix(wPoint.xz,wPoint.zx,step(abs(no.z),abs(no.x)));
   vec2 grid=uv*vec2(3.72,2.99);
   float smoothTile=1.-smoothstep(.16,.81,max(fwidth(grid.x),fwidth(grid.y)));
   float cap=abs(fract(grid.x)-.5);
   float trim=1.-smoothstep(.08,.13,cap);
   float bevel=1.-smoothstep(.0,.19,abs(cap-.196));
   float joint=1.-smoothstep(.0,.095,fract(grid.y+.21*hash(floor(grid.x)*vec2(1.,.25))));
   float variation=.91+.145*hash(floor(grid))+.08*snoise(wPoint.xz*.81);
   float shade=(1.-.314*bevel+.38*trim)*(1.-.46*joint)*variation;
   vec3 eye=normalize(wPoint-cameraPosition);
   vec3 r=reflect(eye,no);
   float sheen=pow(max(0.,dot(fDisk,r)),17.);
   vec3 sky=mix(fHorizon,fMid,smoothstep(.0,.6,r.y));
   float streak=smoothstep(.4,1.,cos((grid.x+.12)*6.283))*.73;
   float glaze=pow(1.-abs(dot(eye,no)),3.);
   vec3 clay=outgoingLight*mix(1.,shade,smoothTile);
   clay+=sky*(glaze*.103+fDamp*.04)*mix(.61,.284+streak,smoothTile);
   clay+=fGlow*(.087+.22*fDamp)*sheen*mix(.64,streak,smoothTile);
   outgoingLight=clay;
`;
export const inkboard=`
    vec3 p=diffuseColor.rgb;
    float ribbon=1.-smoothstep(.242,.256,vMapUv.y);
    float plaque=smoothstep(.494,.506,vMapUv.y);
    float mica=smoothstep(.145,.452,p.r)*smoothstep(.115,.26,p.g);
    float bulb=mix(.87,.51,plaque)*mica;
    float wave=.916+.049*sin(fTime*1.08+floor(wPoint.z)*.675+wPoint.y*.72);
    outgoingLight=outgoingLight*(.74-.19*bulb)+p*(.205+.173*bulb);
    outgoingLight+=p*vec3(1.124,.836,.586)*fNight*(wave*bulb+.127);
    outgoingLight+=.036*lanternGlow(wPoint)*(1.+ribbon);
`;

