import {LinearMipmapLinearFilter,LinearFilter,UnsignedByteType,HalfFloatType} from 'three';

// Windows reports touch points on many laptops, including when a mouse is
// the primary pointer. A scaled desktop window can also be shorter than 820px.
export function smallTouch(touch,w=globalThis.innerWidth,h=globalThis.innerHeight){
   return touch&&Math.min(w,h)<820&&!globalThis.matchMedia?.('(pointer: fine)').matches
}

const uhd=3840*2160;
const desktopBudget=[1080000,4200000,4800000,uhd];
const phoneBudget=[650000,1100000,2100000,3500000];
export function renderRatio(level,touch,width,height,dpr,classic=false){
   const area=width*height;
   const mobile=smallTouch(touch,width,height);
   // Classic has no half-float bloom, planar or AO targets.
   const budget=mobile?phoneBudget[level]:classic?uhd:desktopBudget[level];
   return Math.min(level>=2?2:1.5,dpr,Math.sqrt(budget/area))
}

// Stabilize in the orthographic camera's right/up basis, not the city's
// XZ plane. Both ends move together, so the light direction never changes.
// The two outdoor rigs have centred frusta and never point straight down.
export function followShadow(light,pos,ray,distance){
   const {camera:c,mapSize}=light.shadow;
   const sx=(c.right-c.left)/(c.zoom*mapSize.x),sy=(c.top-c.bottom)/(c.zoom*mapSize.y);
   const r=1/Math.sqrt(ray.x*ray.x+ray.z*ray.z);
   const rx=ray.z*r,rz=-ray.x*r;
   const ux=ray.y*rz,uy=ray.z*rx-ray.x*rz,uz=-ray.y*rx;
   const x=pos.x,y=pos.y||0,z=pos.z;
   const u=x*rx+z*rz,v=x*ux+y*uy+z*uz;
   const du=Math.round(u/sx)*sx-u,dv=Math.round(v/sy)*sy-v;
   const target=light.target.position.set(x+rx*du+ux*dv,y+uy*dv,z+rz*du+uz*dv);
   light.position.copy(target).addScaledVector(ray,distance)
}

// One pass on scene creation/rebuild or a preset change. Avoid both duplicate
// visits to shared materials and re-uploading textures on ordinary frames.
export function filterTextures(renderer,scene,level,extra=[]){
   const cap=Math.max(1,renderer.capabilities.getMaxAnisotropy());
   const af=Math.min(cap,[4,8,16,16][level]);
   const seen=new Set();
   function filter(tex){
      if(!tex?.isTexture||!tex.generateMipmaps||tex.isRenderTargetTexture||tex.isDepthTexture||
         tex.isDataTexture||tex.isVideoTexture||tex.isCubeTexture||tex.type!==UnsignedByteType||
         tex.magFilter!==LinearFilter)return;
      if(tex.anisotropy===af&&tex.minFilter===LinearMipmapLinearFilter)return;
      tex.minFilter=LinearMipmapLinearFilter;
      tex.anisotropy=af;
      if(tex.image)tex.needsUpdate=true
   }
   function material(m){
      if(!m||seen.has(m))return;
      seen.add(m);
      for(const key of Object.keys(m)){
         if(key==='map'||key.endsWith('Map'))filter(m[key])
      }
      if(m.uniforms)for(const u of Object.values(m.uniforms))filter(u?.value);
   }
   scene.traverse(({material:m})=>Array.isArray(m)?m.forEach(material):material(m));
   extra.forEach(filter)
}

// The colour buffer and Three's UnsignedInt depth attachment must support
// the same sample count. ANGLE can expose renderable RGBA16F without MSAA.
// Cap at 4x even on ultra: a single 4K 8x HDR+depth pair costs ~760 MiB.
export function probeMSAA(gl,hdr){
   function counts(format){
      try{return Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES)||[])}
      catch{return []}
   }
   const half=hdr?counts(gl.RGBA16F):[],bytes=counts(gl.RGBA8);
   const depth=counts(gl.DEPTH_COMPONENT24);
   for(const samples of [4,2]){
      if(!depth.includes(samples))continue;
      if(half.includes(samples))return {samples,type:HalfFloatType};
      if(bytes.includes(samples))return {samples,type:UnsignedByteType}
   }
   return {samples:0,type:hdr?HalfFloatType:UnsignedByteType}
}
