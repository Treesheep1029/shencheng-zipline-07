import * as T from 'three';
import {U} from './look';
import {windCurtain} from './sightline';

// Each lane of cloth is a bent grid in space. Its luff stays on the mast
// as the wind rolls down the embankment. No billboards face the camera.
const cloth=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
cloth.onBeforeCompile=s=>{
  Object.assign(s.uniforms,U);
  s.vertexShader='uniform float fTime, fRain, fCalm; varying vec2 pattern; varying float crease; varying float gust;\n'+s.vertexShader.replace('#include <project_vertex>',`
     vec4 home=modelMatrix*vec4(transformed,1.);
     pattern=uv;
     float wave=(1.-.74*fCalm)*fTime;
     float pull=.704+.218*sin(wave*1.63-home.z*.048)+fRain*.137;
     float phase=wave*(3.814+.521*fRain)+.097*home.z-8.67*uv.x+.693*uv.y;
     gust=sin(phase);
     float flutter=cos(phase*1.579+home.y*.46);
     float fold=pull*(.478*gust+.153*flutter);
     transformed.x+=fold*uv.x;
     transformed.z+=.103*uv.x*sin(phase*.839);
     transformed.y+=uv.x*(.229*pull*sin(phase*.83+1.161)+.071*flutter-.46*(1.-pull));
     crease=.188*pull*cos(phase)+.117*pull*sin(phase*1.579+home.y*.46);
     #include <project_vertex>
  `);
  s.fragmentShader='uniform float fNight, fSunset; varying vec2 pattern; varying float crease; varying float gust;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 pos=pattern,st=(pos-vec2(.438,.529))*vec2(1.79,1.);
     float d=length(st);
     float ang=atan(st.y,st.x);
     float sm=clamp(fwidth(d)*.577,.003,.072);
     vec3 cloth=diffuseColor.rgb;
     vec3 ribbon=mix(vec3(.946,.383,.085),vec3(.975,.731,.391),pos.y);
     vec3 cotton=vec3(1.,.872,.614);
     float frame=min(min(abs(pos.y-.078),abs(pos.y-.922)),abs(pos.x-.045)*1.8);
     float edge=1.-smoothstep(.02-sm,.02+sm,frame);
     float moon=1.-smoothstep(.015-sm,.015+sm,abs(d-.307));
     float petal=.151+.091*cos(5.*ang-1.571);
     float vanes=1.-smoothstep(petal-sm,petal+sm,d);
     float center=1.-smoothstep(.061-sm,.061+sm,d);
     float swell=1.-smoothstep(.024-sm,.024+sm,abs(pos.y-.176-.069*sin(12.566*pos.x)))*1.;
     cloth=mix(cloth,ribbon,.736*swell);
     cloth=mix(cloth,ribbon,edge);
     cloth=mix(cloth,cotton,max(moon,vanes));
     cloth=mix(cloth,ribbon,center);
     float darken=mix(.694,1.021,smoothstep(.06,.41,pos.x));
     cloth*=darken*(.917+crease+.106*gust);
     outgoingLight=cloth*mix(vec3(.982,.942,.954),vec3(.651,.551,.514),fNight)
              +mix(vec3(.022,.017,.013),vec3(.012,.02,.042),fNight)+fSunset*.074*cotton;
     outgoingLight+=.137*max(0.,crease)*ribbon;
     #include <opaque_fragment>
  `);
  windCurtain(s)
};
export function riverFlags(){
   const pos=[],col=[],uv=[],idx=[];
   const colours=[0xa12239,0x074d6e,0x0f6c61,0xd74932,0x302f62,0x1b637a,0xc5283b];
   function add(s,h,house){
      const k=house.slot;
      if(k===0||k===3||k===7||k===10||k===12)return;
      let sign=k===11||k%3===1?-1:1;
      const pole=sign>0?-9.02:9.02;
      const raise=house.theme==='spire'||house.theme==='sun'?1.21:0;
      let y=h+.105+raise;
      const amber=0xf2b864,tint=0x805039;
      s.box(pole,h+.105-.728,.579,.233,1.545,.621,tint,true);
      s.box(pole,h+.105-.268,.611,.118,3.976+raise,.112,0x474753,true);
      for(let v of [.323,.68,.921,3.404])s.box(pole,y+v,.611,.192,.063,.172,amber,true);
      s.box(pole,y+3.673,.611,.201,.246,.195,amber,true);
      const paint=new T.Color(colours[(k*5+3)%colours.length]);
      let count=pos.length/3,W=15,H=7;
      for(let i=0;i<=W;i++)for(let j=0;j<=H;j++){
         let u=i/W,v=j/H;
         let span=4.297*u-(k%3===1?.873*(1-Math.abs(1-2*v))*u**3:0);
         let p=s.pt(pole+sign*(span+.053),y+.92+v*2.486-.176*u,.631+.188*u);
         pos.push(...p);uv.push(u,v);col.push(paint.r,paint.g,paint.b);
         if(i<W&&j<H){
             let n=count+i*(H+1)+j;
             idx.push(n,n+H+1,n+H+2,n,n+H+2,n+1)
         }
      }
   }
   function finish(group){
      if(!idx.length)return;
      const geometry=new T.BufferGeometry();
      geometry.setIndex(idx);
      geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geometry.setAttribute('color',new T.Float32BufferAttribute(col,3));
      geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geometry.computeBoundingSphere();geometry.boundingSphere.radius+=.91;
      const mesh=new T.Mesh(geometry,cloth);
      mesh.name='江风 · 玉兰幌';
      group.add(mesh)
   }
   return {add,finish}
}
