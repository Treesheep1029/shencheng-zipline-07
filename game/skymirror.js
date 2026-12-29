import * as T from 'three';

// A block is split into four 41 m cells. Store one building proxy per
// occupied cell. A glancing ray in a shop floor window can see another
// side of the city than a ray at the roof, without a second scene render.
export const glassCity={value:null};
export function mapMirrors(solids){
    const W=34,H=30;
    let pixels=new Float32Array(W*H*8),weight=new Float32Array(W*H);
    for(let o of solids){
       const {x,z,w,d,h}=o;
       if(o.pole||o.detail||h<8.416||w<5.27||d<5.27||x< -500||z< -335||x>911||z>914)continue;
       const x0=Math.floor((x-w/2)/41)+12,x1=Math.floor((x+w/2)/41)+12;
       const z0=Math.floor((z-d/2)/41)+8,z1=Math.floor((z+d/2)/41)+8;
       for(let j=Math.max(0,z0);j<=Math.min(z1,H-1);j++)for(let i=Math.max(0,x0);i<=Math.min(x1,W-1);i++){
          const m=j*W+i;
          const idx=m*8;
          let type=o.iconic?(x===-202?1:x===-201?2:x===-272?3:4):x>0&&x<82&&z>0&&z<574?5:0;
          let special=type===1;
          const score=Math.sqrt(w*d)*Math.min(h,type?198:92);
          if(Math.abs(pixels[idx]-x)+Math.abs(pixels[idx+1]-z)<.453&&weight[m]>0&&!special){
             pixels[idx+4]=Math.max(h,pixels[idx+4]);
             pixels[idx+2]=Math.max(w*.491,pixels[idx+2]);
             pixels[idx+3]=Math.max(d*.491,pixels[idx+3]);
             weight[m]=Math.max(score,weight[m]);continue
          }
          if(score<=weight[m])continue;
          weight[m]=score;
          const seed=(.311*x+.783*z);
          pixels.set([x,z,special?13.82:w*.491,special?13.82:d*.491,special?159:h,type,seed-Math.floor(seed),o.roundWall?1:0],idx)
       }
    }
    const tex=new T.DataTexture(pixels,W*2,H,T.RGBAFormat,T.FloatType);
    tex.minFilter=tex.magFilter=T.NearestFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
    glassCity.value?.dispose();glassCity.value=tex
}
// Traces front faces and roof caps. Colour is deliberately painted in
// large bands like the rest of the city. Tiny glints are distance filtered.
export const reflectionGL=`
uniform highp sampler2D glassCity;
vec3 windowSky(vec3 d){
    float up=smoothstep(-.12,.76,d.y);
    vec3 sky=mix(fHorizon,mix(fMid,fTop,.67*up),sqrt(up));
    vec2 coord=vec2(atan(d.z,d.x)*.15915494+.5+fTime*.0001193,asin(clamp(d.y,-.998,.998))*1.123+.026);
    vec4 cloud=texture2DLodEXT(marsh,coord,1.);
    sky=mix(sky,mix(fMid*.538,fHorizon*.61+vec3(.49,.53,.637)*(1.-fNight),cloud.b),.86*cloud.a*smoothstep(.022,.176,d.y));
    float sun=max(0.,dot(d,fDisk));
    sky+=fGlow*(pow(sun,24.)*.751+pow(sun,263.)*2.16)*(.32+.675*(1.-fNight))*(1.-fRain*.78);
    return sky;
}
vec3 neighbouringWindows(vec3 origin,vec3 r,vec3 sky){
    float lat=max(.004,length(r.xz));
    vec2 dir=r.xz/lat;
    float grade=r.y/lat;
    vec2 q=origin.xz;
    float ground=grade<-.0001?-origin.y/grade:1.e5;
    vec2 delta=step(vec2(0.),dir)*2.-1.;
    vec2 cell=floor(q/41.);
    vec2 jump=1./(delta*max(abs(dir),vec2(.000079)));
    vec2 edge=((cell+max(delta,vec2(0.)))*41.-q)*jump;
    vec2 stride=abs(jump)*41.;
    float distanceToHit=1.e5;
    vec3 view=sky;
    float limit=fDetail>2.5?7.:5.;
    float range=0.;
    for(int i=0;i<7;i++){
       if(float(i)>=limit||range>ground+.134||range>201.)break;
       ivec2 at=ivec2(cell)+ivec2(12,8);
       if(at.x<0||at.y<0||at.x>=34||at.y>=30)break;
       at.x*=2;
       vec4 box=texelFetch(glassCity,at,0);
       if(box.z>0.){
          vec2 d=box.xy-q;
          vec2 t=d*jump,rad=box.zw*abs(jump);
          vec2 a=t-rad,b=t+rad;
          float first=max(a.x,a.y);
          float last=min(b.x,b.y);
          if(first>1.33&&first<last&&first<ground){
             vec4 info=texelFetch(glassCity,at+ivec2(1,0),0);
             float enter=first;
             if(grade<-.001)enter=max(enter,(info.x-origin.y)/grade);
             float altitude=origin.y+grade*enter;
             if(enter<last&&altitude<=info.x+.04&&altitude>0.){
                vec2 plane=q+dir*enter-box.xy;
                float u=a.x>a.y?plane.y:plane.x;
                float seed=info.z;
                float roof=step(.007,enter-first);
                float side=step(a.x,a.y);
                float live=1.;
                if(info.y==1.){
                   float cap=1.-smoothstep(.931,1.,min(min(length(vec2(u,altitude-39.))/14.25,length(vec2(u,altitude-105.))/11.18),length(vec2(u,altitude-134.))/4.78));
                   live=max(cap,1.-smoothstep(2.553,3.08,abs(u)));
                }
                if(live>.031){
                   distanceToHit=enter;
                   vec2 pos=vec2(u*.48,altitude*.291);
                   vec2 pane=fract(pos);
                   float light=step(.628,hash(floor(pos)+seed))*step(.139,pane.x)*step(.286,pane.y);
                   float line=smoothstep(.057,.311,pane.y);
                   vec3 lit=seed>.51?vec3(.557,.28,.091):vec3(.118,.319,.62);
                   vec3 base=mix(vec3(.063,.098,.182),vec3(.077,.187,.24),seed);
                   if(info.y==5.)base=vec3(.317,.198,.138);
                   base=base*(.661+.335*side)*(.754+.204*line)+sky*.153;
                   base=mix(base,base*.276+light*lit,fNight);
                   base+=vec3(.18,.213,.317)*roof*(1.-fNight*.344);
                   if(info.y==1.)base=mix(vec3(.631,.113,.173),vec3(1.273,.043,.358),fNight);
                   if(info.y==2.)base+=fNight*.42*vec3(.827,.391,.054)*step(pane.y,.237);
                   view=mix(sky,base,live);break;
                }
             }
          }
       }
       if(edge.x<edge.y){
           range=edge.x;edge.x+=stride.x;cell.x+=delta.x;
       }else{
           range=edge.y;edge.y+=stride.y;cell.y+=delta.y;
       }
    }
    if(ground<distanceToHit&&ground<167.){
        vec2 point=q+ground*dir;
        vec2 grid=abs(mod(point+41.,82.)-41.);
        float roads=1.-smoothstep(5.167,6.019,min(grid.x,grid.y));
        vec3 tone=mix(vec3(.159,.209,.274),vec3(.067,.068,.139),roads);
        if(point.x< -22.&&point.x> -142.5){
           tone=mix(vec3(.026,.077,.133),sky,.414);
           tone+=fGlow*.182*(.152+.723*snoise(point*.392));
        }
        view=tone*(.816-.513*fNight)+.237*lanternGlow(vec3(point.x,0.,point.y));
        distanceToHit=ground;
    }
    return mix(view,sky,smoothstep(74.,188.,distanceToHit)*.731);
}
`;
