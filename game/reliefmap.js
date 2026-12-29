import {earthField,fieldInfo,humpbacks} from './estuary';
import {roads} from './backroad';
import {townX,townN} from './county';
const {min,max}=Math;
export function northChart(b,trace){
  const {y,bank}=earthField(),{X,Z,S,W,H}=fieldInfo;
  const tile=document.createElement('canvas');tile.width=W;tile.height=H;
  const ink=tile.getContext('2d'),pixels=ink.createImageData(W,H);
  for(let j=0,k=0;j<H;j++)for(let i=0;i<W;i++,k++){
     let x=i*S+X,n=j*S+Z,h=y[k];
     let c=n<551?0x453448:x<50||n>1280&&x<73?0x214a50:n>581&&x<481&&n<1112?0x433955:n<580?0x304758:x>510?0x244953:0x415553;
     const v=bank[k],u=k*4;
     let factor=1;
     if(v>0)c=0x0d324d;
     else if(v>-1.97)c=0x4ba1a7;
     else if(h>1.32){
       let d=y[i===W-1?k:k+1]-y[i?k-1:k]+y[j===0?k:k-W]-y[j===H-1?k:k+W];
       factor=.93+Math.min(.48,h*.0034)+min(.236,max(-.246,d*.054));
       if(Math.abs(h%13)<1.04&&h>6)factor+=.21
     }
     pixels.data[u]=(c>>16)*factor;pixels.data[u+1]=((c>>8)&255)*factor;pixels.data[u+2]=(c&255)*factor;pixels.data[u+3]=255
  }
  ink.putImageData(pixels,0,0);
  b.save();b.translate(X-S*.5,-Z+S*.5);b.scale(1,-1);
  b.drawImage(tile,0,0,S*W,S*H);b.restore();
  for(let [a,c] of townX)for(let [u,v] of townN){
    b.strokeStyle='#987273';b.lineWidth=2;b.strokeRect(a,-v,c-a,v-u)
  }
  for(let {x,z,dx,dz} of humpbacks){
     b.fillStyle='#cf9679';b.fillRect(x-dx,z-dz,dx*2,dz*2)
  }
  for(let o of roads)trace(b,o.chain,'#282f45',o.width+3.7);
  for(let o of roads)trace(b,o.chain,o.style===1?'#7a7686':o.style===2?'#987975':'#667488',o.width);
  for(let o of roads)trace(b,o.chain,o.style===2?'#f3bb8f':o.style===1?'#e1b789':'#8aafba',1.43,o.style===1?[5.84,3.974]:[])
}
