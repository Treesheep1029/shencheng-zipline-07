// Artwork in detector coordinates. The same optical field is used in live
// observation, on the player's printed plate, and for the night panorama.
export const backgroundGL=`
 uniform vec2 resolution,center;
 uniform float span,stamp,seed,defocus;
 uniform int target;
 uniform bool emblem;
 uniform vec3 cold,warm;
 const float PI=3.14159265359;
 const float TAU=6.28318530718;
 mat2 spin(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 float rnd(vec2 p){
    vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
    a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
 }
 vec2 rand2(vec2 p){
    vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
    a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy);
 }
 float vnoise(vec2 p){
    vec2 g=floor(p),q=fract(p);q=q*q*(3.-2.*q);
    return mix(mix(rnd(g),rnd(g+vec2(1,0)),q.x),mix(rnd(g+vec2(0,1)),rnd(g+vec2(1)),q.x),q.y);
 }
 float rough(vec2 p){
    mat2 turn=mat2(1.584,-1.361,1.361,1.584);
    float a=.509*vnoise(p);p=turn*p;
    a+=.251*vnoise(p);p=turn*p;
    a+=.139*vnoise(p);p=turn*p;
    a+=.0651*vnoise(p);p=turn*p;
    a+=.034*vnoise(p);p=turn*p;
    a+=.0164*vnoise(p);return a;
 }
 float silk(vec2 p){
    float a=.56*vnoise(p);p=p.yx*2.227-7.;
    a+=.267*vnoise(p);p=p.yx*1.961+9.;
    return a+.155*vnoise(p);
 }
 float band(float a,float w){return 1.-smoothstep(0.,w,abs(a));}
 float disk(vec2 p,float r,float f){return 1.-smoothstep(r-f,r+f,length(p));}
 float sq(float f){return f*f;}
 float linestars(vec2 p,float radius,float power){
    vec2 v=abs(p);
    float glow=exp(-17.*length(v)/radius);
    float blink=exp(-5.*v.x/radius)*band(v.y,.026*radius)+exp(-5.*v.y/radius)*band(v.x,.026*radius);
    return (glow+.731*blink)*power;
 }
 vec3 pointField(vec2 p,float density,float size,float freq){
    vec2 where=p*density;
    vec2 id=floor(where),sub=fract(where)-.5;
    vec2 rand=rand2(id+freq);
    vec2 v=sub-.773*(rand-.5);
    float key=rnd(id*.931+5.);
    float k=mix(.14,1.,key*key*key);
    float d=length(v);
    float w=size*(.013+.039*k);
    float visible=step(freq,key);
    float twinkle=.825+.175*cos(14.*key+stamp*(.714+1.15*rand.x));
    float rho=k*1.726*exp(-d*d/(w*w))+.102*exp(-11.*d/(w*18.));
    if(key>.967&&density<17.){
       rho+=linestars(spin(.182)*v,.438,.735)+exp(-9.*d)*.25;
    }
    vec3 tint=mix(vec3(1.311,.721,.534),vec3(.472,.763,1.465),rand.y);
    return tint*twinkle*visible*rho;
 }
 vec3 firmament(vec2 u){
    vec2 p=spin(.149*seed+.361)*u+vec2(41.117,13.132)*seed;
    float time=stamp*.00297;
    float curl=rough(p*.44+time);
    vec2 sky=p+vec2(curl*.937,.611*silk(p*.338));
    float ink=rough(sky*vec2(.466,.776)-time*.643);
    float sheen=rough(sky*1.472+vec2(5.,-2.3));
    float veins=rough(sky*3.718+vec2(ink,-ink)*1.766);
    float haze=exp(-sq(1.173*u.y-.522*u.x+curl*1.619-.857));
    float clouds=pow(max(0.,ink*.766+sheen*.234),3.)*(.329+.811*haze);
    float dust=smoothstep(.399,.682,veins+ink*.079);
    vec3 col=vec3(.008,.011,.046)+cold*(.016+.072*ink);
    col+=warm*clouds*(.337+.437*veins);
    col+=cold*pow(max(0.,sheen),2.5)*(.386+.477*haze)*(.13+.87*dust);
    col*=.551+.517*veins+.256*haze;
    col*=1.-.527*smoothstep(.667,.781,ink-.027*veins);
    // A fine field, a layer with diffraction rays and a few large coloured suns.
    vec3 stars=pointField(p,57.,.77,.358)*.54;
    stars+=pointField(p+3.,21.3,.861,.63)*.684;
    stars+=pointField(p*.833+5.,6.2,.735,.716)*1.27;
    stars+=pointField(p*1.2,2.77,.539,.837);
    col+=stars*(.33+.692*haze+.281*dust);
    col+=smoothstep(.765,.923,vnoise(p*117.))*dust*haze*.054;
    return col;
 }
 float ringRadius(vec2 p,float tilt){return length(vec2(p.x,p.y/tilt));}
 float scars(vec2 surface){
    vec2 id=floor(surface),q=fract(surface);
    float v=.0;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
       vec2 g=vec2(i,j);vec2 w=g-q+rand2(g+id);
       float r=.028+.413*pow(rnd(g+id+33.16),2.14);
       float d=length(w)/r;
       float bowl=(1.-smoothstep(.3,1.,d))*(.275+.443*w.x/r);
       float edge=band(1.-d,.215)*(.318-.731*w.x/r);
       v+=edge-bowl;
    }
    return v;
 }
 float scarlet(vec3 p,float repeatN){
    vec2 a=p.xy+.741*p.z;
    vec2 b=p.xz+.791*p.y;
    return mix(rough(repeatN*a),rough(repeatN*b),.3);
 }
 vec3 satellite(vec2 p,vec3 col,float r,vec3 sun,vec3 hue){
    vec2 q=p/r;float d=length(q);
    if(d>1.91)return col;
    vec3 n=vec3(q,sqrt(max(.0,1.-d*d)));
    float lit=max(.0,dot(n,sun));
    float relief=.47+.706*scarlet(n,4.)+.119*scars(n.xy*6.);
    vec3 side=hue*(.082+.92*lit)*relief;
    side+=hue*.163*pow(1.-n.z,4.);
    col=mix(col,side,1.-smoothstep(.973,1.009,d));
    return col+hue*.116*exp(-13.*abs(d-1.));
 }
`;
