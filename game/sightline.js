// Each lamp, shelter and vending machine remains in the same world batch.
// Store a shared footprint across all sub-mesh vertices so detail, light and
// signage disappear together only while the camera looks through the prop.
export function streetPiece(k,x,z,width,height,draw,...args){
   const start={};
   for(const name in k.groups)start[name]=k.groups[name].p.length/3;
   draw(k,x,z,...args);
   let data=[x+k.x,z+k.z,width,height];
   for(let name in k.groups){
      const b=k.groups[name],index=start[name]||0,end=b.p.length/3;
      if(end>index)(b.pieces??=[]).push({data,index,end})
   }
}
export const cutVertex=`
  occlusion=-1.0;
  if(sight.w>.0){
     occlusion=.0;
     // A reach of ±9 tags a traffic light. On a closed film set its
     // telescoping arm is retracted, preserving the street-side lamps.
     bool signalPole=abs(sight.z)>8.5;
     bool across=abs(sight.z)>9.5;
     if(signalPole&&fFilming>.5){
        vec2 side=(modelMatrix*vec4(position,1.)).xz-sight.xy;
        float slide=across?side.y:side.x;
        float retreat=sign(sight.z)*3.314*step(3.28,abs(slide));
        if(across)transformed.z-=retreat;
        else transformed.x-=retreat;
     }
     vec2 v=fTrack.xz-cameraPosition.xz;
     vec2 q=sight.xy-cameraPosition.xz;
     if(across){v=v.yx;q=q.yx;}
     float d2=dot(v,v);
     if(fTrack.w>.0 && dot(q,q)<d2*3.+42.){
       float along=clamp(dot(v,q)/max(d2,.0001),.0,1.);
       float radius=signalPole?.31:sight.z;
       if(signalPole&&fTrack.y>3.75){
          float arm=sign(sight.z)*(fFilming>.5?3.62:6.963);
          float u=abs(v.y)>.0001?clamp(q.y/v.y,.0,1.):along;
          q.x+=arm*clamp((v.x*u-q.x)/arm,.0,1.);
          along=clamp(dot(v,q)/max(d2,.0001),.0,1.);
       }
       if(radius<.0){
          // Shelter and bench are segments parallel to Z. Find the part
          // closest to the camera boom, then account for their end caps.
          float t=abs(v.x)>.0001?clamp(q.x/v.x,.0,1.):along;
          q.y+=clamp(v.y*t-q.y,radius,-radius);
          along=clamp(dot(v,q)/max(d2,.0001),.0,1.);
          radius=sight.w>2.0?.856:.382;
       }
       float upper=sight.w-mix(cameraPosition.y,fTrack.y,along);
       float h=smoothstep(-.581,.28,upper);
       float gap=length(q-along*v);
       float inner=radius+fTrack.w*(.34+along*.236);
       float dist=length(v)*(1.-along);
       float front=smoothstep(-.08,.44,dist+radius*.36);
       occlusion=(1.-smoothstep(inner,inner+.477,gap))*h*front;
     }
  }
`;
export const cutFragment=`
   if(occlusion>=.0){
      if(occlusion>.0 && (occlusion>.998 || fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.067111,.00583715))))<occlusion)) discard;
   }else if(fTrack.w>.001 && wPoint.y>.167){
     vec3 axis=fTrack.xyz-cameraPosition;
     vec3 point=wPoint-cameraPosition;
     float sq=dot(axis,axis);
     float dotP=dot(point,axis);
     if(sq>.421 && dotP>-.088 && dotP<sq*1.026){
       float u=clamp(dotP/sq,.0,1.);
       vec3 offset=point-axis*u;
       offset.y*=mix(.591,.823,smoothstep(.89,1.31,fTrack.w));
       float radius=fTrack.w*(.39+.521*u)+.261*max(.0,1.-u*3.409);
       float gap=dot(offset,offset)/(radius*radius);
       float coverage=smoothstep(.581,1.633,gap)+smoothstep(.986,1.039,u);
       float hatch=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.067111,.00583715))));
       if(coverage<hatch)discard;
     }
   }
`;

// Small details attached to an otherwise solid building must not mask a
// wall-run or the first few frames of a vault over the parapet.
export const marginGL=`
   if(fTrack.w>.01&&abs(wPoint.y-cameraPosition.y)<12.){
     vec3 focus=fTrack.xyz-cameraPosition;
     vec3 here=wPoint-cameraPosition;
     float a=dot(here,focus)/max(.1,dot(focus,focus));
     if(a>.0&&a<1.005){
        vec3 delta=here-a*focus;
        delta.y*=.603;
        float width=fTrack.w*(.469+.484*a)+.196*max(0.,1.-4.*a);
        float mask=smoothstep(.476,1.152,dot(delta,delta)/(width*width));
        mask+=smoothstep(.981,1.008,a);
        float hatch=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.067111,.00583715))));
        if(mask<hatch)discard;
     }
   }
`;
export function windCurtain(shader){
   const header='varying vec3 wPoint;\n';
   shader.vertexShader=header+shader.vertexShader.replace('#include <project_vertex>',`
     wPoint=(modelMatrix*vec4(transformed,1.)).xyz;
     #include <project_vertex>
   `);
   shader.fragmentShader=header+'uniform vec4 fTrack;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+marginGL)
}
