import * as T from 'three';
import {random} from './scenery';
import {U} from './look';
const {sin,cos,PI,pow,min,max,sqrt,floor}=Math;
// Channel packing for the painted clusters. Red is leaf tone, green is the
// glint on a blade or flower, blue is a twig. Bark occupies the fourth tile.
function atlas(){
 let page=document.createElement('canvas'),c=page.getContext('2d'),r=random(7134);
 page.width=page.height=1024;
 const dot=(x,y,w,h,a=0)=>{c.beginPath();c.ellipse(x,y,w,h,a,0,2*PI);c.fill()};
 const colour=(v,flame=0,stem=0)=>'rgb('+floor(v*255)+','+floor(255*flame)+','+floor(255*stem)+')';
 function leaf(x,y,w,h,a,l,f,wide){
    let ax=cos(a)*h,ay=sin(a)*h,dx=-sin(a)*w,dy=cos(a)*w;
    c.fillStyle=colour(l,f);
    c.beginPath();c.moveTo(x-ax,y-ay);
    c.quadraticCurveTo(x+dx*2+ax*.21,y+dy*2+ay*.21,x+ax,y+ay);
    if(wide){
       c.lineTo(x+.23*ax-dx*.68,y+.23*ay-dy*.68);
       c.lineTo(x-dx*1.32,y-dy*1.32)
    }
    c.quadraticCurveTo(x-dx*1.59-ax*.12,y-dy*1.59-ay*.12,x-ax,y-ay);c.fill();
    c.fillStyle=colour(l+.119,f+.029);
    c.beginPath();c.moveTo(x-ax,y-ay);c.lineTo(x+.941*ax,y+.941*ay);
    c.quadraticCurveTo(x+1.173*dx,y+1.52*dy,x-ax,y-ay);c.fill()
 }
 function floret(x,y,radius,v){
    let a=r()*PI;
    for(let i=0;i<5;i++){
       let t=a+PI*.4*i;
       c.fillStyle=colour(v+.17*r(),.49+.51*r());dot(x+cos(t)*radius*.52,y+sin(t)*radius*.52,radius*.52,radius*.369,t)
    }
    c.fillStyle=colour(.83,.17);dot(x,y,.21*radius,.21*radius)
 }
 function crown(n){
   let tight=n===1,flower=n===2;
   c.save();c.translate((n%2)*512+256,floor(n/2)*512+256);
   c.beginPath();c.rect(-245,-245,490,490);c.clip();
   let points=[];
   // A shadowed centre surrounded by loose tufts leaves negative space
   // between branch tips. No card has a hard rectangular silhouette.
   if(!flower){
      for(let i=0;i<36;i++){
         let a=i*2.399,dx=(120+42*r())*cos(a),dy=(88+56*r())*sin(a);
         c.fillStyle=colour(.23+.146*r());
         dot(.52*dx,.52*dy,63+38*r(),51+25*r(),a)
      }
   }
   for(let i=0;i<(flower?17:tight?30:37);i++){
      let a=i*2.394,d=pow(r(),.55),x=cos(a)*(16+174*d),y=sin(a)*(34+127*d);
      c.strokeStyle=colour(.48,0,.91);c.lineWidth=2+5*r();
      c.beginPath();c.moveTo(0,55);c.quadraticCurveTo(.616*x,.43*y+50,x,y);c.stroke();
      points.push({x,y,d,a})
   }
   points.sort((a,b)=>b.y-a.y);
   for(let {x,y,d,a} of points){
      let hi=.48+.21*r()-.26*y/191;
      if(!flower){c.fillStyle=colour(hi-.19);dot(x,y+6,22+28*r(),25+12*r(),r()*.89)}
      let j=flower?18:tight?26:23;
      for(let i=0;i<j;i++){
         let b=r()*2*PI,dist=sqrt(r()),u=x+cos(b)*dist*48,v=y+sin(b)*dist*39;
         if(u*u+v*v>53824)continue;
         let turn=b*.563+a*.437+.662*(r()-.5);
         let l=hi+.103*dist+.237*(r()-.5)-.13*sin(b);
         let h=tight?17+12*r():8+13*r();
         if(flower)h*=.862;
         leaf(u,v,h*(.35+r()*.34),h,turn,l,r()<.14?.322:.061,!tight)
      }
      for(let j=0;j<(flower?12:tight?2:5);j++){
         let b=r()*2*PI,u=x+cos(b)*43*r(),v=y+sin(b)*38*r();
         if(u*u+v*v<50780)floret(u,v,flower?6.3+6*r():4.94+5.78*r(),hi+.224)
      }
   }
   c.restore()
 }
 for(let n=0;n<3;n++)crown(n);
 c.save();c.translate(512,512);
 c.fillStyle=colour(.534);c.fillRect(0,0,512,512);
 for(let i=0;i<1030;i++){
    let x=r()*512,y=r()*512;
    c.fillStyle=colour(.21+r()*.65,r()*.38);
    let w=2+pow(r(),4)*16,h=3+pow(r(),2)*54;
    c.beginPath();c.moveTo(x,y+h);c.lineTo(x-w,y+h*.131);
    c.lineTo(x+.163*w,y-h);c.lineTo(x+.54*w,y-h*.31);c.lineTo(x+w,y+h*.231);c.fill()
 }
 c.restore();
 const tex=new T.CanvasTexture(page);tex.anisotropy=4;
 return tex
}
export function canopyMaterial(){
 const map=atlas();
 const mat=new T.MeshBasicMaterial({map,alphaTest:.385,side:T.DoubleSide});
 mat.userData.inkRole='cherry';
 mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{fTrack:U.fTrack,fSeason:U.fSeason,fTime:U.fTime,fSun:U.fSun,fNight:U.fNight,fSunset:U.fSunset,fLight:U.fLight,fRain:U.fRain});
    const shared=`
       uniform float fTime,fRain,fNight,fSunset,fSeason;
       uniform vec4 fTrack;
       varying vec3 trunk;
       varying vec3 climate;
       uniform vec3 fSun,fLight;
       varying vec4 tone;
       varying vec3 variety;
       varying float fade;
    `;
    shader.vertexShader=shared+'attribute vec4 leaf;attribute vec3 axis;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 N=normalize(mat3(instanceMatrix)*normal);
      vec3 P=(instanceMatrix*vec4(position,1.)).xyz;
      trunk=P;
      float breeze=sin(P.z*1.133+P.x*.832+fTime*1.45)+.618*sin(P.x*2.363-fTime*2.22+P.y*.873);
      transformed.xz+=vec2(.044,.03)*breeze*leaf.w*(1.+.86*fRain);
      transformed.y+=.022*leaf.w*cos(P.z*1.753+P.y*2.56+fTime*2.161);
      float sun=dot(N,fSun);
      float halo=clamp(dot(normalize(P-cameraPosition),fSun)*.87+.13,.0,1.);
      float glint=smoothstep(.688,.942,sun+.103*breeze);
      float local=sin(P.x*.67+P.y*1.74-P.z*1.41+.03*breeze);
      tone=vec4(leaf.x+.221*sun+.061*local+.11*glint,leaf.y,leaf.z,halo*halo);
      variety=instanceColor;
      vec2 origin=instanceMatrix[3].xz;
      float tint=fract(sin(dot(origin,vec2(.15168,.5174)))*2924.643);
      climate=vec3(tint,N.y,position.y);
      if(fSeason>.5&&fSeason<1.5){
          variety=mix(vec3(.041,.305,.198),vec3(.374,.667,.129),.837*tint);
          if(tint<.42)variety=mix(vec3(.032,.372,.17),vec3(.047,.564,.519),tint*2.38);
      }else if(fSeason>1.5&&fSeason<2.5){
          variety=mix(vec3(.637,.065,.042),vec3(1.041,.373,.032),smoothstep(.074,.565,tint));
          variety=mix(variety,vec3(1.04,.777,.087),smoothstep(.521,.91,tint));
          if(tint<.118)variety=vec3(.259,.307,.146);
      }
      vec3 ax=mat3(instanceMatrix)*axis;
      fade=leaf.y>.99?1.:smoothstep(.06,.24,abs(dot(normalize(ax),normalize(P-cameraPosition))));
    `);
    shader.fragmentShader=shared+shader.fragmentShader.replace('#include <map_fragment>',`
      vec4 paint=texture2D(map,vMapUv);
      if(fTrack.w>.001){
         vec3 ray=fTrack.xyz-cameraPosition;
         vec3 local=trunk-cameraPosition;
         float span=dot(ray,ray);
         float t=clamp(dot(ray,local)/max(.01,span),.0,1.);
         vec3 offset=local-ray*t;
         float radius=fTrack.w*(.47+.63*t);
         offset.y*=.635;
         float gap=length(offset);
         float holes=1.-smoothstep(radius*.763,radius*1.46,gap);
         float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.067111,.00583715))));
         if(dither<holes*1.093)discard;
      }
      diffuseColor.a*=paint.a*fade;
    `).replace('#include <opaque_fragment>',`
      float pink=smoothstep(.36,.674,variety.b+variety.r*.5-variety.g*.5);
      float amber=smoothstep(.22,.88,variety.r-variety.g)*(1.-pink);
      if(fSeason>.5)pink=.0;
      float l=tone.x+.914*(paint.r-.475);
      float light=smoothstep(.31,.458,l);
      float sun=smoothstep(.708,.806,l);
      float edge=smoothstep(.882,.971,l);
      vec3 low=variety*vec3(.279,.316,.435)+vec3(.014,.021,.049);
      vec3 high=variety*vec3(1.19,1.138,.881)+mix(vec3(.169,.204,.059),vec3(.245,.274,.245),pink);
      vec3 day=mix(low,variety*.893+vec3(.012,.028,.044),light);
      day=mix(day,high,.72*sun);
      day+=edge*(.11*fLight+.04+.14*variety);
      vec3 blossom=mix(vec3(.71,.81,.325),vec3(1.17,.831,.896),pink);
      if(fSeason>1.5)blossom=vec3(1.141,.637,.096);
      day=mix(day,blossom,smoothstep(.43,.897,paint.g)*(.61+.31*pink));
      day*=.721+.289*clamp(l,.019,1.31);
      day*=1.-smoothstep(.19,.294,paint.g)*(1.-smoothstep(.3,.4,paint.g))*.139;
      day+=tone.w*(vec3(.076,.061,.029)+variety*.143)*(light+.63*paint.g);
      vec3 evening=day*vec3(1.21,.694,.716)+vec3(.089,.008,.041)*sun;
      vec3 lamp=vec3(.62,.253,.431)*pink+vec3(.078,.172,.136)*(1.-pink)+vec3(.483,.17,.026)*amber;
      vec3 night=day*vec3(.184,.216,.394)+vec3(.011,.018,.055)+lamp*(.203+.099*light+.132*paint.g+.214*edge);
      vec3 col=mix(day,evening,fSunset*.86);
      col=mix(col,night,fNight*.953);
      col*=mix(vec3(1.),vec3(.553,.64,.721),fRain);
      float bark=max(tone.y,smoothstep(.31,.74,paint.b));
      vec3 brown=mix(vec3(.071,.032,.078),vec3(.395,.235,.153),smoothstep(.14,.845,l));
      brown=mix(brown,vec3(.622,.551,.498)*(.491+.62*l),tone.z);
      brown*=mix(vec3(1.),vec3(.293,.301,.52),fNight)*(1.-.276*fRain);
      if(fSeason>2.5){
         float crown=clamp((climate.z-2.65)*.264,.0,1.);
         float snow=smoothstep(.16,.42,.37*climate.y+.48*crown+.73*(paint.r-.51)+.18*climate.x);
         vec3 base=mix(vec3(.044,.071,.114),vec3(.137,.243,.299),light+.171*sun);
         base*=mix(vec3(1.),vec3(.28,.24,.49),fNight);
         vec3 frost=mix(vec3(.369,.495,.692),vec3(.903,.965,1.13),clamp(.471*light+.421*sun+.203*crown,.0,1.));
         frost+=.061*edge;
         frost=mix(frost,frost*vec3(1.09,.721,.864)+.071*sun,fSunset*.836);
         frost*=mix(vec3(1.),vec3(.165,.219,.426),fNight)*(1.-.268*fRain);
         col=mix(base,frost,snow);
         float line=step(.45,climate.y)*smoothstep(1.411,2.631,climate.z);
         brown=mix(brown*.814,frost,.727*line);
      }
      outgoingLight=mix(col,brown,bark);
      #include <opaque_fragment>
    `)
 };
 mat.customProgramCacheKey=()=>'foliage-9';
 return mat
}
