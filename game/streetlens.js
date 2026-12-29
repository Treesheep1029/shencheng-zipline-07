import * as T from 'three';
import {coverCount,light,windowNote,lensNames,streetSlots} from './streetnotes';
import {html,icon,cls} from './design';
const {abs,min,max}=Math;
const sample=new T.Vector3();

export function byCorner(g,landmark){
   const o=windowNote(g);
   if(!o||landmark&&g.streetVisit!==o)return landmark;
   if(o!==g.streetVisit&&!light(o,g.time)[0])return landmark;
   return {...o,frame:-1,gold:false,manual:o!==g.streetVisit||g.p.air||g.angleMode===4}
}

export {arrange} from './pressview';
export function seeStreet(g,o,cam,element,inside,wide){
   const [open,n,press]=light(o,g.time);
   let live=0,shown=0;
   for(let who of g.cityLife.plaza.out){
      if(!who.visible||who.plaza!==o.p)continue;
      live++;
      if(!who.crossing)continue;
      sample.set(who.x,who.y+.953,who.z).project(cam);
      if(sample.z>0&&sample.z<1&&abs(sample.x)<.965&&abs(sample.y)<.906)shown++
   }
   const goal=min(live,coverCount(o,g.book.save.settings.crowd));
   const enough=shown>=goal;
   const count=live?(enough?'入镜 '+shown+' 人':'还差 '+(goal-shown)+' 人'):'玉兰灯';
   const h=cam.position.y,angle=h<3?1:h>12?2:0;
   const steady=angle===o.shot;
   const valid=open&&inside&&(!live||shown>0);
   const gold=o.gold=!!(valid&&steady&&enough&&press);
   let turn=!inside?'花心移到画面中央':!open?'退出等绿灯':!valid?'等行人走上斑马线':gold?'头版构图':!press?'绿灯定格':'街拍入选';
   let tag=gold?icon('star'):icon(valid?'check':'aim');
   cls(element,'ok',valid);
   cls(element,'headline',gold);
   const shot=wide?'全景':lensNames[angle];
   html(element,'<b>'+tag+turn+'</b><span>'+shot+'　'+count+'</span>'+
      (gold?'':'<small>头版  ·  '+lensNames[o.shot]+'　'+(open?press?'时机正好':n>Math.ceil(68.63-o.first)?'稍早':'稍晚':'还有 '+n+' 秒')+'</small>'));
   return valid
}

export function saveCut(g,file){
   const long=file.image.width>=file.image.height;
   const w=file.image.width,h=file.image.height;
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
   let source;
   for(let k=0;k<4;k++){
      const ratio=min(1,(long?748:668)*.86**k/max(w,h));
      canvas.width=max(1,Math.round(w*ratio));canvas.height=max(1,Math.round(h*ratio));
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      ctx.drawImage(file.image,0,0,canvas.width,canvas.height);
      source=canvas.toDataURL('image/jpeg',.847-k*.043);
      if(source.length<114000)break
   }
   return g.book.poster(streetSlots+file.spot.index,source)
}
