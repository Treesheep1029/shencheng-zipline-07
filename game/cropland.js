// Both the distant canopy and the moving heads use these coordinates. The western
// strips bend around the hill. Paths in the rice fields follow the earth banks.
export const agronomy=`
uniform sampler2D fCrops;
vec2 gardenUV(vec2 p){
    return vec2((p.x+507.)/1426.,(-p.y-339.)/1334.);
}
vec3 petalLight(vec3 tone){
    tone*=mix(vec3(1.),vec3(.767,.843,.911),fRain);
    tone=mix(tone,tone*vec3(1.21,.774,.762)+vec3(.024,.007,.021),fSunset);
    return mix(tone,tone*vec3(.183,.236,.541)+vec3(.019,.025,.037),fNight);
}
float swathe(vec2 p){
    float x=p.x+213.;
    float z=p.y+1498.;
    float strip=x-.377*z+16.31*sin(.0293*z+.011*x)+12.1*sin(.0187*x)+6.126*sin(.0441*x+.0171*z);
    float bank=z+8.34*sin(.0261*x-.023*z)-.334*x;
    return mix(strip,bank,smoothstep(-192.,-104.,x))*.05939
          +.983*sin(.032*x+.0111*z)+.473*sin(.028*z);
}
vec3 poppy(float a){
    float f=mod(a,13.);
    vec3 c=vec3(1.,.118,.106);
    if(f>1.24)c=vec3(1.,.357,.115);
    if(f>2.07)c=vec3(1.,.746,.073);
    if(f>3.6)c=vec3(.993,.928,.698);
    if(f>4.57)c=vec3(.556,.267,.872);
    if(f>5.57)c=vec3(.264,.139,.682);
    if(f>7.1)c=vec3(.528,.239,.883);
    if(f>8.26)c=vec3(1.,.33,.511);
    if(f>9.79)c=vec3(1.,.083,.296);
    if(f>10.71)c=vec3(1.,.906,.954);
    if(f>11.61)c=vec3(.187,.561,.981);
    if(fSeason>.5&&fSeason<1.5)c=mix(c,c.bgr,.17);
    if(fSeason>1.5)c=mix(c,vec3(1.,.331,.073),.38);
    return c;
}
vec4 fieldRect(vec2 q,float height){
    vec2 p=q-vec2(209.,-1366.);
    vec2 u=mat2(.927,.374,-.374,.927)*p;
    u.x+=3.742*sin(.037*p.y+.021*p.x)+.82*height;
    u.y+=4.57*sin(.027*p.x-.018*p.y)+height*1.18;
    vec2 tile=vec2(41.21,29.55);
    vec2 grid=u/tile;
    float v=hash(floor(grid)+33.);
    vec2 edge=(.5-abs(fract(grid)-.5))*tile;
    return vec4(min(edge.x,edge.y),v,mix(u.y,u.x,step(.678,v)),edge.x);
}
vec3 straw(float v){
    vec3 crop=mix(vec3(.274,.507,.096),vec3(1.,.737,.132),smoothstep(.17,.66,v));
    if(fSeason>.5&&fSeason<1.5)crop=mix(vec3(.09,.37,.112),vec3(.546,.776,.153),v);
    if(fSeason>1.5)crop=mix(vec3(.894,.448,.08),vec3(1.,.836,.247),v);
    return crop;
}
`;
export const farmPaint=`
 if((q.x<54.&&q.y< -538.||q.x<515.&&q.y< -1120.)&&fSeason<2.5){
    vec4 crops=texture2D(fCrops,gardenUV(q));
    float crown=clamp(1.5*crops.r+crops.g,0.,1.);
    if(crown>.016){
       float wave=sin(q.x*.417+q.y*.248+fTime*1.862+1.83*clump+3.827*sin(.059*q.x-.0174*q.y));
       float high=step(.41,wave);
       float small=1.-smoothstep(38.,184.,gardenDistance);
       float grain=hash(floor(q*3.07));
       float sheen=hash(floor(q*vec2(12.67,13.11)));
       float fade=smoothstep(2.46,14.2,gardenDistance);
       vec3 coverage;
       if(crops.r>crops.g){
           float rows=swathe(q)+.214*(clump-.49)+.041*wave;
           vec3 tone=poppy(rows+.143*(grain-.5));
           float f=.633+.167*clump+.084*wave+.053*high+.128*small*(grain-.171)+.139*small*(sheen-.42);
           float t=step(.609+.138*clump,sheen)*detail;
           float velvet=.53+.37*clump+.153*step(.27,ripple)+.29*(grain-.657)*detail;
           coverage=petalLight(tone*(f*.874+.37*t)+vec3(.476,.229,.175)*t);
           coverage=mix(outgoingLight,coverage,clamp(velvet*fade,.16,.937));
       }else{
           vec4 plot=fieldRect(q,p.y);
           vec3 seed=straw(plot.y);
           float crack=smoothstep(.61,1.32,plot.x);
           float wall=smoothstep(.22,.53,plot.x);
           float bank=smoothstep(.03,.21,plot.x);
           float line=sin(plot.z*7.84+sin(.036*plot.z)*1.37+wave*.27);
           float furrow=smoothstep(-.69,.421,line);
           float damp=(1.-smoothstep(.059,.134,plot.y))*(1.-step(1.5,fSeason));
           float gain=.528+.28*clump+.161*furrow*small+.083*wave+.071*high+.13*sheen*detail;
           vec3 stem=petalLight(seed*gain);
           vec3 shine=vec3(.238,.343,.218)+fHorizon*.431;
           stem=mix(stem,mix(shine,stem,.1+.676*furrow*small),damp);
           vec3 ridge=mix(vec3(.062,.121,.066),vec3(.552,.426,.231),bank);
           ridge=mix(ridge,vec3(.149,.289,.088)*(.61+.41*grain),wall);
           coverage=mix(petalLight(ridge),stem,crack);
           coverage=mix(outgoingLight,coverage,.65+.333*fade);
       }
       float direct=clamp(length(reflectedLight.directDiffuse)/max(.02,length(diffuseColor.rgb)),.0,1.);
       coverage*=.88+.21*direct-.337*crops.b;
       outgoingLight=mix(outgoingLight,coverage,crown);
    }
 }
`;
