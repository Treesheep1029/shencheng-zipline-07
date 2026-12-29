import * as T from 'three';
import {starChart} from './starchart';
import {detector} from './optics';
import {saveFile} from './design';
function expose(renderer,index,t,w,h,span){
 const target=new T.WebGLRenderTarget(w,h,{depthBuffer:false});
 try{
   detector(renderer)(index,t,span,0,0,target);
   const plane=new Uint8Array(w*h*4);
   renderer.readRenderTargetPixels(target,0,0,w,h,plane);
   const canvas=document.createElement('canvas');
   canvas.width=w;canvas.height=h;
   const dc=canvas.getContext('2d',{alpha:false});
   const pixels=dc.createImageData(w,h);
   let n=w*4;
   for(let y=0;y<h;y++)pixels.data.set(plane.subarray((h-y-1)*n,(h-y)*n),y*n);
   dc.putImageData(pixels,0,0);return canvas
 }finally{target.dispose()}
}
const thumbs=[];
export function starscape(renderer,index){
 if(thumbs[index])return thumbs[index];
 let canvas=expose(renderer,index,3.5,208,146,starChart[index].span*.816);
 return thumbs[index]=canvas.toDataURL('image/webp',.88)
}
export function cosmicPrint(g,index,t,raw=false,poster=false){
 let star=starChart[index],w=poster?1440:2560,h=poster?2560:1440;
 let canvas=expose(g.renderer,index,t,w,h,star.span);
 if(!raw){
   let c=canvas.getContext('2d'),x=poster?84:131;
   c.fillStyle='#f8de99';c.font='600 27px Helvetica, Arial, sans-serif';c.letterSpacing='5px';
   c.fillText('SC   /   07    •    STAR ATLAS',x,117);
   c.textAlign='right';
   c.fillText(star.code,w-x,117);c.textAlign='left';
   c.fillStyle='white';c.font='bold 72px "Songti SC", serif';c.letterSpacing='9px';c.fillText(star.title,x,h-162);
   c.font='bold 27px Arial';c.fillStyle='#ffdfa4';c.letterSpacing='6px';c.fillText(star.sub,x,h-98);
   c.strokeStyle='#f9ebd25c';c.lineWidth=2;
   c.beginPath();c.moveTo(x,155);c.lineTo(w-x,155);c.stroke();
   c.textAlign='right';c.letterSpacing='3px';c.fillStyle='#f9ede4';c.font='bold 35px "PingFang SC", sans-serif';
   c.fillText('星河天文台  /  申城',w-x,h-167);
   c.font='25px Arial';c.fillText('AZ  '+star.bearing.toFixed(2)+'°    ALT  '+star.alt.toFixed(2)+'°',w-x,h-98)
 }
 const title=star.code+' '+star.title+(raw?'':' · 星河天文台')+(poster?' 竖版':'')+'.png';
 saveFile(canvas.toDataURL('image/png'),title)
}
