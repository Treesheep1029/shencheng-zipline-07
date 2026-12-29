// The poster pass runs after the cel outline. Geometry coverage has already
// been resolved by WebGL, but the depth texture is still a single sample.
// Estimate the ends of a stair step and move the sample a fraction of a pixel
// across it. Keep sharp type, straight ink strokes and colour fields intact.
export const lineFinish=`
varying vec2 v;
uniform vec2 size;
uniform sampler2D plate;
uniform float amount;

float luma(vec3 c){return dot(c,vec3(.247,.647,.106));}
float readY(vec2 loc){return luma(texture2D(plate,loc).rgb);}
// The first pair comes from the 3x3 neighbourhood. Estimate the endpoint
// between probes, retaining unit steps around the short stairs on wires.
vec2 endOfLine(vec2 start,vec2 stepAlong,float mid,float width,float first){
   if(abs(first)>=width)return vec2(.5,first);
   const float taps[6]=float[6](2.,3.,4.5,6.5,9.5,14.5);
   float last=1.;
   for(int i=0;i<6;i++){
      float reach=taps[i];
      float delta=readY(start+stepAlong*reach)-mid;
      if(abs(delta)>=width)return vec2(mix(last,reach,clamp(width/abs(delta),.25,1.)),delta);
      last=reach;
   }
   return vec2(18.,0.);
}
void main(){
   vec2 dx=vec2(1./size.x,0.),dy=vec2(0.,1./size.y);
   vec3 rgb=texture2D(plate,v).rgb;
   float m=luma(rgb);
   float n=readY(v+dy),s=readY(v-dy),e=readY(v+dx),w=readY(v-dx);
   float low=min(m,min(min(n,s),min(e,w)));
   float high=max(m,max(max(n,s),max(e,w)));
   float contrast=high-low;
   float threshold=max(.028,.078*high);
   if(contrast<threshold){gl_FragColor=vec4(rgb,1.);return;}
   float nw=readY(v+dy-dx),ne=readY(v+dy+dx),se=readY(v-dy+dx),sw=readY(v-dy-dx);
   vec2 turns=abs(vec2(n+s,e+w)-2.*m)*2.;
   turns+=abs(vec2(nw+sw-2.*w,nw+ne-2.*n));
   turns+=abs(vec2(ne+se-2.*e,sw+se-2.*s));
   bool hor=turns.x>=turns.y;
   vec2 tangent=hor?dx:dy;
   vec2 normal=hor?dy:dx;
   float lead=hor?n:e,trail=hor?s:w;
   // A narrow ridge has two opposing normal gradients. Don't let the
   // endpoint on one side pull a straight section into its background.
   float ridge=smoothstep(.15,.83,(lead-m)*(trail-m)/(contrast*contrast));
   bool reverse=abs(trail-m)>abs(lead-m);
   if(reverse){lead=trail;normal=-normal;}
   float mid=(lead+m)*.5;
   float width=max(.009,abs(lead-m)*.24);
   vec2 origin=v+normal*.5;
   vec2 ends=hor?vec2(e,w):vec2(n,s);
   ends+=hor?(reverse?vec2(se,sw):vec2(ne,nw)):(reverse?vec2(nw,sw):vec2(ne,se));
   ends=ends*.5-mid;
   vec2 a=endOfLine(origin,tangent,mid,width,ends.x);
   vec2 b=endOfLine(origin,-tangent,mid,width,ends.y);
   // Clamp-to-edge texels outside the viewport are not evidence of a long span.
   float edge=hor?v.x:v.y;
   float span=hor?size.x:size.y;
   a.x=min(a.x,(1.-edge)*span);
   b.x=min(b.x,edge*span);
   vec2 tip=a.x<b.x?a:b;
   float distanceWeight=.5-tip.x/(a.x+b.x);
   float turn=tip.y*(m-mid)<0.?distanceWeight:0.;
   float average=(2.*(n+s+e+w)+ne+se+sw+nw)/12.;
   // Only smooth high frequencies that vary along the edge. A straight
   // one-pixel stroke (sign lettering, railings) needs no cross-edge blend.
   float variation=(hor?abs(e-m)+abs(w-m):abs(n-m)+abs(s-m))/contrast;
   float gate=smoothstep(.035,.52,variation);
   float fine=.43*smoothstep(.055,.84,abs(average-m)/contrast)*gate;
   // Balance coverage either side of a one-pixel stair. A moving bright
   // cable should not become a succession of dim and bright segments.
   float paired=1.-smoothstep(.05,.38,max(abs(ends.x),abs(ends.y))/contrast);
   float coverage=max(max(turn,fine),.34*gate*paired);
   coverage=mix(coverage,.34*variation*gate,ridge);
   // Same-sign endpoints enclose a short segment, unlike a long stroke
   // or a continuous silhouette. Share a little light with its neighbours.
   float segment=smoothstep(0.,width*width*2.,a.y*b.y);
   coverage=max(coverage,.074*segment*(1.+ridge));
   // Silhouettes, painted stripes and ink use the same geometric coverage.
   float shift=min(.49,coverage)*amount*smoothstep(threshold,threshold*1.65,contrast);
   vec3 clean=texture2D(plate,v+shift*normal).rgb;
   gl_FragColor=vec4(clean,1.);
}`;


// Use reciprocal depth for discontinuities. That makes a planar surface give
// zero response even at a grazing angle. Derivatives for contact shading
// use the short side of the depth jump at the silhouette.
export const printShading=`
uniform vec3 drawing;
float curveWeight(vec4 sides){
   vec2 strength=abs(sides.xz+sides.yw);
   return smoothstep(.052,.225,max(strength.x,strength.y));
}
float inkRange(float z){return 1.-smoothstep(26.,115.,z);}
vec2 border(vec2 pixel,float z,vec4 leaf){
   vec4 h=1.-z/max(leaf,vec4(.005));
   float soft=inkRange(z);
   float scale=min(1.,z*1.194)*mix(.66,1.,soft);
   float rise=curveWeight(h*scale);
   vec4 diagonals=vec4(depth(v-pixel),depth(v+pixel),depth(v+vec2(pixel.x,-pixel.y)),depth(v+vec2(-pixel.x,pixel.y)));
   vec4 q=1.-z/max(diagonals,vec4(.005));
   float tip=curveWeight(q*scale*.775);
   // Reserve the second texel for close silhouettes. Distant, high-DPI
   // contours contract to the inner sample before the ink itself fades.
   float bleed=smoothstep(862.,1584.,size.y)*(1.-smoothstep(12.,64.,z));
   float rim=rise*(.709-.149*bleed)+tip*(.257+.108*bleed);
   if(bleed>.002){
      vec2 p=pixel*2.;
      vec4 outside=vec4(depth(v-vec2(p.x,0)),depth(v+vec2(p.x,0)),depth(v-vec2(0,p.y)),depth(v+vec2(0,p.y)));
      rim=mix(rim,rim*.8+.397*curveWeight((1.-z/max(outside,vec4(.005)))*scale*.652),bleed);
   }
   float behind=clamp(-dot(h,vec4(.58)),0.,1.);
   return vec2(clamp(rim,0.,1.)*soft,behind*soft);
}
`;


// Half-resolution contact darkening. The centre of every tap is snapped
// to an actual depth texel. A spiral samples the hemisphere above that
// surface, and the resolve rejects samples on a different depth layer.
export const shadePlate=`
uniform vec2 size,planes,projectionScale;
uniform sampler2D zmap;
uniform float fDetail;
varying vec2 v;
float linearZ(vec2 uv){
   return planes.x/(1.+(planes.x/planes.y-1.)*texture2D(zmap,uv).r);
}
vec3 pairAxis(float z,float lo,float hi,vec3 axis,vec3 ray){
   if(abs(lo-z)<abs(hi-z))return lo*axis+ray*(z-lo);
   return hi*axis+ray*(hi-z);
}
void main(){
   vec2 uv=(floor(v*size)+.5)/size;
   float z=linearZ(uv);
   float layer=min(1.,.117*log2(z+.33)+.181);
   if(z>92.||z<.18){gl_FragColor=vec4(0.,layer,0.,1.);return;}
   vec2 pixel=1./size;
   vec2 metric=projectionScale*pixel*2.;
   vec3 ray=vec3((uv*2.-1.)*projectionScale,1.);
   vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
   float lo=linearZ(uv-dx),hi=linearZ(uv+dx),bt=linearZ(uv-dy),tp=linearZ(uv+dy);
   vec3 hor=pairAxis(z,lo,hi,vec3(metric.x,0.,0.),ray);
   vec3 ver=pairAxis(z,bt,tp,vec3(0.,metric.y,0.),ray);
   vec3 normal=cross(ver,hor);
   normal*=inversesqrt(max(1.e-22,dot(normal,normal)));
   float confidence=max(min(abs(lo-z),abs(hi-z)),min(abs(bt-z),abs(tp-z)));
   float support=1.-smoothstep(.04,.162,confidence/max(.33,z));
   float radius=clamp(.084+.043*z,.104,1.745);
   float pixelDist=metric.y*z;
   float span=clamp(radius/pixelDist,3.,37.);
   float range=1./(radius*radius);
   float angle=dot(mod(floor(gl_FragCoord.xy),4.),vec2(1.57079633,3.92699082));
   vec2 p=vec2(cos(angle),sin(angle));
   const mat2 rotate=mat2(-.7373689,.67549029,-.67549029,-.7373689);
   float total=0.,taps=fDetail>2.5?18.:12.;
   for(int k=0;k<18;k++){
      if(float(k)>=taps)break;
      float phase=(float(k)+.5)/taps;
      vec2 offset=round(p*(1.387+span*.847*phase));
      vec2 where=uv+offset/size;
      float a=linearZ(where);
      vec3 delta=ray*(a-z)+vec3(offset*metric*a,0.);
      float d=dot(delta,delta);
      float fall=clamp(1.-d*range,0.,1.);
      float cosine=dot(delta,normal)*inversesqrt(max(d,1.e-10));
      total+=max(0.,cosine-.089)*fall*fall;
      p=rotate*p;
   }
   float amount=min(.306,total*1.477/taps)*support;
   amount*=smoothstep(.22,1.13,z)*mix(.471,1.,smoothstep(2.,6.54,z));
   amount*=(1.-smoothstep(38.,92.,z));
   gl_FragColor=vec4(amount*3.,layer,0.,1.);
}`;
export const resolveShade=`
uniform sampler2D occlusion;
uniform vec2 shadeSize;
vec2 pairAO(vec2 p,float layer,float w){
   vec2 s=texture2D(occlusion,p/shadeSize).rg;
   float d=(s.y-layer)*132.;
   float weight=w/(1.+d*d);
   return vec2(s.x,1.)*weight;
}
float paperShade(float z){
   if(z>92.||z<.2)return 0.;
   float layer=.117*log2(z+.33)+.181;
   vec2 p=v*shadeSize;
   vec2 centre=floor(p)+.5;
   vec2 delta=p-centre;
   vec2 near=.66-delta*.59,farther=.66+delta*.59;
   vec2 s=pairAO(centre,layer,1.);
   s+=pairAO(centre+vec2(-1.,0.),layer,near.x);
   s+=pairAO(centre+vec2(1.,0.),layer,farther.x);
   s+=pairAO(centre+vec2(0.,-1.),layer,near.y);
   s+=pairAO(centre+vec2(0.,1.),layer,farther.y);
   s+=pairAO(centre+vec2(-1.,-1.),layer,near.x*near.y);
   s+=pairAO(centre+vec2(-1.,1.),layer,near.x*farther.y);
   s+=pairAO(centre+vec2(1.,-1.),layer,farther.x*near.y);
   s+=pairAO(centre+vec2(1.,1.),layer,farther.x*farther.y);
   return max(0.,s.x/(max(1.087,s.y)*3.)-.005);
}
`;
