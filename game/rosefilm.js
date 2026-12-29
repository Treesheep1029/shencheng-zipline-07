import {placesInSky,upcoming,cruiseSeconds,sail} from './sailplan';
import {boardingLog} from './rosebook';
import {saveFile,pad} from './design';
const {round,abs,min,max}=Math;
export function apertureAt(t){
   const leg=upcoming(t),near=leg.elapsed<=leg.remain?leg.last:leg.point;
   return {...leg,near,margin:7.35-min(leg.elapsed,leg.remain),ahead:max(0,leg.remain-7.35)}
}
export function cruiseFilm(g,boat){
   const book=g.book,save=book.save;
   let pending=null,wait=0,last=-1;
   function take(){
      if(wait>0||pending||g.p.board!==boat)return;
      let a=apertureAt(boat.t);
      if(a.margin<0){
         g.toast('下一景  ·  '+a.point.name+'　还有 '+Math.ceil(a.ahead)+' 秒',2.39);return
      }
      pending={i:a.near.i,margin:a.margin,t:boat.t};
      wait=.654
   }
   function tick(dt){
      wait=max(0,wait-dt);
      if(g.p.board!==boat){last=-1;return}
      let a=apertureAt(boat.t);
      if(a.margin>=0&&last!==a.near.i){
        if(!save.deckShots.includes(a.near.i)){
           g.sound.fx('linerbell',.313);
           if(g.p.boardTime>1.63)g.toast('可拍摄  ·  '+a.near.name+'　'+(save.settings.touch?'点留影':g.controls().pad?'按 ↑':'按 G'),2.39)
        }
        last=a.near.i
      }
   }
   function expose(){
      if(!pending)return;
      let f=pending;pending=null;
      if(g.p.board!==boat||!g.active)return;
      const frame=g.renderer.domElement,wide=frame.width>frame.height;
      let ratio=min(1,926/max(frame.width,frame.height)),c=document.createElement('canvas');
      c.width=round(frame.width*ratio);c.height=round(frame.height*ratio);
      const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';
      ctx.drawImage(frame,0,0,c.width,c.height);
      let data=c.toDataURL('image/jpeg',.847);
      if(data.length>225000)data=c.toDataURL('image/jpeg',.648);
      let ok=book.poster(f.i+26,data);
      const record=save.rose.slots[f.i],quality=round(69+31*(f.margin/7.35));
      save.rose.slots[f.i]=max(quality,record);
      const first=book.add('deckShots',f.i);
      if(first){book.reward(84,36);g.d.unlock()}
      g.sound.fx('camera',.843);g.vibrate(.115,.24);
      g.toast(ok?(first?'留影成功':'更新留影')+'　'+placesInSky[f.i].name+'　'+save.deckShots.length+' / 10':'留影保存在本次游戏中，请导出存档',2.34);
      g.d.savePoint();book.persist()
   }
   return {take,tick,expose,get queue(){return pending}}
}
function decode(url){
   let im=new Image();im.src=url;return im.decode().then(()=>im)
}
function printLabel(c,str,x,y,size,color,font='sans-serif',weight=700,align='left'){
   c.fillStyle=color;c.textAlign=align;c.font=weight+' '+size+'px '+font;c.fillText(str,x,y)
}
export async function souvenir(g,i){
   let img=g.book.poster(26+i);
   if(!img){g.toast('本张留影还未保存');return false}
   let im=await decode(img),wide=im.naturalWidth>=im.naturalHeight,w=wide?2048:1392,h=wide?1536:2130;
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;
   let c=cv.getContext('2d'),ink='#27233b',red='#91253b',jade='#156361',paper='#fff0cf',brass='#b36c42',serif='"Songti SC","STSong","SimSun",serif';
   let slot=placesInSky[i],[label,copy]=boardingLog[i];
   const fill=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
   const border=(x,y,w,h,color,t)=>{c.strokeStyle=color;c.lineWidth=t;c.strokeRect(x,y,w,h)};
   fill(0,0,w,h,paper);border(31,31,w-62,h-62,red,6);border(45,45,w-90,h-90,brass,2);
   let X=80,Y=153,a=w-2*X,b=h-476,r=min(im.naturalWidth/a,im.naturalHeight/b);
   let sw=a*r,sh=b*r;
   c.drawImage(im,(im.naturalWidth-sw)*.5,(im.naturalHeight-sh)*.5,sw,sh,X,Y,a,b);border(X,Y,a,b,ink,4);
   printLabel(c,'海 棠 号　 ·　云 间 留 影',X,114,42,red,serif,900);
   printLabel(c,'H A I T A N G   /   0 7   ◆   '+pad(i+1)+'    —    10',w-X,111,25,ink,'sans-serif',800,'right');
   printLabel(c,slot.name+'　/　'+label,X,h-201,69,ink,serif,900);
   let scale=min(32,(w-336)/copy.length);
   printLabel(c,copy,X,h-132,scale,jade,'sans-serif',600);
   let cx=w-X-115,cy=h-187;
   c.save();c.translate(cx,cy);c.rotate(-.156);
   for(let r of [92,104]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.lineWidth=r===92?2:6;c.strokeStyle=red;c.stroke()}
   printLabel(c,'申城',0,-17,47,red,serif,900,'center');
   fill(-79,0,158,3,red);printLabel(c,'夜航',0,51,46,red,serif,900,'center');c.restore();
   printLabel(c,'MIDNIGHT   FM    /    '+round(slot.d)+' M    +    '+round(slot.y)+' M     ·     云上观光线',X,h-77,22,brass);
   return new Promise(resolve=>cv.toBlob(file=>{
      if(file)saveFile(file,'海棠号・'+pad(i+1)+slot.name+'・'+label+'.png');
      resolve(!!file)
   },'image/png'))
}
