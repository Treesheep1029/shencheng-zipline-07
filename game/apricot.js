// The veranda is an area light. Reflect the sky on varnished surfaces,
// use the shadow map of the interior to project its frame across the floor.
import * as T from 'three';
import {contents,bounds} from './homedata';
const varnish=`
  if(k!=6.&&k!=9.){
      float h=clamp(.77-p.y*.413,.01,.81);
      float windowLight=(1.-smoothstep(-3.71,4.92,p.z));
      float rise=smoothstep(.11,.91,abs(N.y));
      float mask=smoothstep(.01,.93,getShadowMask());
      float cover=1.;
      if(p.y<.3&&N.y>.36){
        for(int j=0;j<23;j++){
           vec4 b=footprints[j];
           if(b.w<0.)continue;
           vec2 d=max(abs(p.xz-b.xy)-b.zw,0.);
           float bias=smoothstep(.0,.24,p.y);
           float ao=1.-smoothstep(.0,.41,length(d));
           cover=min(cover,.977-.57*ao*(1.-bias));
        }
      }
      float back=1.-smoothstep(2.97,4.21,abs(p.z));
      float sideRoom=1.-smoothstep(4.433,5.874,abs(p.x));
      float shade=(.252+.18*loftColor.w+.067*windowLight)*mix(.64,1.,sideRoom*.63+.37*back);
      float spray=.312*dot(reflectedLight.directDiffuse,vec3(.32,.55,.13));
      float directional=clamp(dot(N,normalize(vec3(loftSun.x,loftSun.y,-6.36))),0.,1.);
      vec3 sunbeam=(base*.836+.062)*loftColor.rgb*mask*(directional+.024)*loftSun.w;
      vec3 inward=vec3(.164,.111,.329)*(1.-loftColor.w)*windowLight*base;
      float bounce=smoothstep(1.6,3.8,p.y)*.093;
      vec3 bounceLight=vec3(.131,.092,.039)*base*(.91-windowLight+bounce);
      vec3 soft=base*pool*(.223+.51*(1.-h))*(1.-windowLight*.33);
      vec3 roomC=lit*shade+soft+reflection*.473+sunbeam+bounceLight+inward+.052*base;
      roomC+=base*vec3(.054,.066,.106)*windowLight*(1.-mask);
      roomC+=vec3(.11,.046,.017)*spray;
      if(rise>.2&&N.y>.53&&k==1.){
         vec3 R=reflect(-view,N);
         if(R.z<-.083){
           vec2 win=p.xy+(R.xy-.042*(hash1-.5))*(p.z+2.81)/max(.03,-R.z);
           vec2 pick=vec2(1.-smoothstep(4.717,5.77,abs(win.x)),1.-smoothstep(1.17,1.817,abs(win.y-1.981)));
           float glare=pick.x*pick.y;
           float frame=abs(abs(win.x)-1.731);
           float occl=.42+.58*smoothstep(.013,.11,frame);
           float shine=glare*occl*(.021+fres*.184)*(.832+.254*hash2);
           vec3 glow=mix(vec3(.523,.577,1.04),loftColor.rgb,loftColor.w);
           roomC+=glow*shine;
         }
      }
      roomC+=fres*shine*windowGlow*.61;
      c=roomC*cover;
      if(loftSun.z>.5)c=mix(c,base*(.646+.21*N.y)+vec3(.16)*outgoingLight,.67);
  }
`;
export function glaze(){
   const u={loftColor:{value:new T.Vector4()},loftSun:{value:new T.Vector4()},
            footprints:{value:contents.map(()=>new T.Vector4(0,0,0,-1)).concat(new T.Vector4(0,0,0,-1))}};
   function coat(k){
      const o=k.material,hook=o.onBeforeCompile;
      o.onBeforeCompile=(shader,renderer)=>{
         hook(shader,renderer);Object.assign(shader.uniforms,u);
         shader.fragmentShader='uniform vec4 footprints[23],loftColor,loftSun;\n'+shader.fragmentShader
           .replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>')
           .replace('c*=1.+(.04*hash1',varnish+'\n c*=1.+(.04*hash1')
      };
      o.customProgramCacheKey=()=>'veranda-light-1'
   }
   function move(id,row){
      const b=u.footprints.value[id];
      if(!row||contents[id].mat)return b.w=-1;
      const {x0,x1,z0,z1}=bounds(id,row);b.set((x0+x1)*.5,(z0+z1)*.5,(x1-x0)*.473,(z1-z0)*.473)
   }
   function color(sun,night,plan,hour){
      let c=sun.color;
      u.loftColor.value.set(c.r,c.g,c.b,night?.082:hour>16?.61:.93);
      u.loftSun.value.set(sun.position.x,sun.position.y,+plan,plan?.329:night?.511:hour>16?2.237:1.166)
   }
   return {coat,move,color}
}
