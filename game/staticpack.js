import * as T from 'three';

// These are linear rather than sRGB values. Preserve deep blues and brick
// shadows with sixteen bits, and keep HDR or custom channels as floats.
export function stoneColor(source){
   const packed=new Uint16Array(source.length);
   for(let i=0;i<packed.length;i++){
      let c=source[i];
      if(!(c>=0&&c<=1))return new T.Float32BufferAttribute(source,3);
      packed[i]=c*65535+.5
   }
   return new T.BufferAttribute(packed,3,true)
}
// Three first computes the smooth or flat normals with float precision.
// Quantization here never affects position, collision, picking or animation.
export function stoneNormal(geo,precise=false){
   const a=geo.attributes.normal;
   if(!a||a.normalized||a.isInterleavedBufferAttribute||a.itemSize!==3)return;
   const N=a.array;
   const out=precise?new Int16Array(N.length):new Int8Array(N.length);
   const mult=precise?32767:127;
   for(let i=0;i<N.length;i++){
      let v=N[i]*mult;
      out[i]=v<0?v-.5:v+.5
   }
   geo.setAttribute('normal',new T.BufferAttribute(out,3,true))
}
