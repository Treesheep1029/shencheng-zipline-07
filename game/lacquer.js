import * as T from 'three';
import {style,U} from './look';
import {wrapTexture} from './wraps';
const shell=`
varying vec3 vPanel,vLocal;
uniform vec3 vPaint;
uniform vec4 vBody;
uniform float vArt,vBonnet;
uniform sampler2D vLivery;
`;
export function enamel(color,model,wrap=0,booth=false){
 let p=new T.Color(color);
 let mat=style(new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x554858,shininess:84}),'car');
 let vArt={value:wrap},vLivery={value:wrapTexture(wrap)};
 mat.userData.livery={model,color,wrap};
 mat.userData.dress=i=>{
    vArt.value=i;vLivery.value=wrapTexture(i);mat.userData.livery.wrap=i
 };
 const compile=mat.onBeforeCompile;
 mat.onBeforeCompile=shader=>{
   compile(shader);
   let b=model===5?2.15:model===6?.93:model===2?1.05:model===8?1.21:model===7?.87:.849;
   Object.assign(shader.uniforms,{vLivery,vArt,vBonnet:{value:model===11?1:0},vPaint:{value:p},vBody:{value:new T.Vector4(
      ...({5:[5.44,2.183,.64,.627],6:[1.187,.961,-.357,.453],7:[4.42,.74,0,.218],8:[4.03,1.09,.033,.417],9:[4.76,1.027,.041,.188],10:[4.82,.953,0,.214],11:[4.77,.773,-.142,.452]}[model]||[3.94,b,0,.115]))}});
   shader.vertexShader=shell+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vPanel=position;vLocal=normal;
   `);
   shader.fragmentShader=shell+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 n1=normalize(vLocal);
     vec3 orig=diffuseColor.rgb;
     float body=1.-smoothstep(.003,.075,distance(orig,vPaint));
     if(body>.01&&vArt>.5){
       vec2 uv=vec2(.5-(vPanel.z-vBody.z)*sign(vPanel.x)/vBody.x,(vPanel.y-vBody.w)/(vBody.y-vBody.w));
       vec4 decal=texture2D(vLivery,clamp(uv,.001,.999));
       float ok=step(0.,uv.y)*step(uv.y,1.)*step(abs(uv.x-.5),.5)*smoothstep(.48,.94,abs(n1.x));
       float stripe=abs(vPanel.x+.084);
       float accent=1.-smoothstep(.07,.074,stripe);
       accent+=smoothstep(.083,.091,stripe)*(1.-smoothstep(.112,.117,stripe));
       float hood=max(step(vBody.w,.2),vBonnet)*smoothstep(.61,.97,n1.y)*smoothstep(.36,.58,-vPanel.z)*accent;
       vec3 hoodArt=texture2D(vLivery,vec2(.502,.277)).rgb;
       diffuseColor.rgb=mix(orig,decal.rgb,body*decal.a*ok);
       diffuseColor.rgb=mix(diffuseColor.rgb,hoodArt,hood*body*.74);
     }
   `).replace('#include <opaque_fragment>',`
       vec3 sight=normalize(vViewPosition),refl=reflect(-sight,normal);
       vec3 rWorld=inverseTransformDirection(refl,viewMatrix);
       float edge0=1.-abs(dot(sight,normal));
       float top0=.5+.5*rWorld.y;
       float fresnel=.06+.94*pow(edge0,2.9);
       float skyline=sin(rWorld.z*17.+rWorld.x*13.+wPoint.z*.035)+.49*cos(rWorld.z*31.-wPoint.x*.064);
       float trim0=.495+.076*skyline;
       float street1=smoothstep(trim0-.006,trim0+.02,top0);
       float blade=smoothstep(.0,.29,rWorld.y)*(1.-smoothstep(.39,.67,rWorld.y));
       float line1=1.-smoothstep(.004,.052,abs(refl.y+.214*refl.x-.23));
       float line2=1.-smoothstep(.005,.068,abs(refl.y+.08*refl.x-.71));
       vec3 frame0=mix(fMid,fHorizon,.79);
       vec3 lacquer=mix(vec3(.034,.05,.16),frame0,.46)*street1;
       vec3 hue=mix(vec3(.41,.69,1.),vec3(1.,.31,.225),smoothstep(-.8,.34,refl.x));
       lacquer+=line1*hue*.53+line2*vec3(.39,.41,.58)+blade*vec3(.18,.15,.25);
       vec3 chrome=outgoingLight*(.66+.16*street1)+.21*diffuseColor.rgb;
       chrome+=lacquer*(.085+fresnel*.55)+diffuseColor.rgb*(.21*blade+.16*line1);
       outgoingLight=mix(outgoingLight,chrome,body);
       #include <opaque_fragment>
   `)
 };
 mat.customProgramCacheKey=()=> 'radio-lacquer-v1';
 return mat
}
let panes;
export function privacy(){
 if(panes)return panes;
 panes=style(new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x607989,shininess:54}),'glassCar');
 return panes
}
