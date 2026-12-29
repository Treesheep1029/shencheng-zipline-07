import {screens,sourceOf} from './silverbook';
const faces='"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
const opera='"Songti SC","STSong","Noto Serif SC",serif';
export const readStill=src=>new Promise((resolve,reject)=>{
   if(typeof src!=='string'){resolve(src);return}
   const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('image unavailable'));i.src=src
});
const {min,max,PI}=Math;
export function makeBoard(w=1200){
   const cv=document.createElement('canvas');cv.width=w;cv.height=Math.round(w*9/16);return cv
}
// Retain the entire subject in portrait and panoramic shots. The two side
// gutters are finished as a separate title card instead of stretching the frame.
export function printStill(cv,image,entry,i){
   const b=cv.getContext('2d'),W=1600,H=900;
   const {title,author,style}=entry;
   const titleStyle=style===0,night=style===1,plain=style===3;
   const gold=titleStyle?'#ffdb94':night?'#fffafa':'#fff7e2';
   const tint=titleStyle?'#ffb755':night?'#55ffee':'#ed462e';
   const shadow=titleStyle?'#170e2b':night?'#101537':'#0d2635';
   const label=screens[i].name,number='0'+(i+1);
   const text=(s,x,y,size,color,maxWidth=1320,weight=800,kind=faces,align='left')=>{
      b.fillStyle=color;b.textAlign=align;b.textBaseline='middle';
      b.font=weight+' '+size+'px '+kind;b.fillText(s,x,y,maxWidth)
   };
   const rect=(x,y,w,h,c)=>{b.fillStyle=c;b.fillRect(x,y,w,h)};
   function star(x,y,l,c){
      b.save();b.translate(x,y);b.rotate(PI/4);rect(-l/2,-l/2,l,l,c);b.restore()
   }
   b.save();b.setTransform(cv.width/W,0,0,cv.height/H,0,0);
   b.imageSmoothingEnabled=true;b.imageSmoothingQuality='high';
   rect(0,0,W,H,shadow);
   const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
   const a=w/h,frame=a<1.325||a>2.28,portrait=a<1.325;
   let s=frame?min(W/w,H/h):max(W/w,H/h);
   let left=(W-w*s)/2,top=(H-h*s)/2;
   if(frame&&!plain){
      const half=portrait?W-w*s:0;
      if(portrait)left=half;
      const radius=b.createRadialGradient(W*.26,280,10,W*.26,280,960);
      radius.addColorStop(0,titleStyle?'#784237':night?'#3f285c':'#27617a');
      radius.addColorStop(1,shadow);rect(0,0,W,H,radius);
      for(let n=0;n<6;n++){
         b.strokeStyle=n%2?'#ffffff34':'#ffeab830';b.lineWidth=3;
         b.beginPath();b.arc(186,291,119+51*n,0,PI*2);b.stroke()
      }
      if(portrait){
         rect(left-9,0,5,H,tint);rect(left-28,0,3,H,gold);
         for(let n=0;n<20;n++)rect(left-58,12+45*n,18,27,gold)
      }
   }
   b.drawImage(image,left,top,w*s,h*s);
   if(plain){b.restore();return cv}
   const shaded=portrait?min(1330,left-170):1280;
   const glaze=b.createLinearGradient(0,0,0,H);
   glaze.addColorStop(0,shadow+'79');glaze.addColorStop(.239,shadow+'00');
   glaze.addColorStop(.514,shadow+'00');glaze.addColorStop(.838,shadow+'af');glaze.addColorStop(1,shadow+'fa');
   if(portrait)rect(0,0,left-58,H,glaze);
   else rect(0,0,W,H,glaze);
   if(titleStyle){
      b.lineWidth=4;b.strokeStyle=gold;b.strokeRect(32,32,1536,836);
      b.lineWidth=1.8;b.strokeRect(44,44,1512,812);
      for(let sx of [1,-1])for(let sy of [1,-1]){
         b.save();b.translate(sx<0?W:0,sy<0?H:0);b.scale(sx,sy);
         let x=38,y=38;
         star(x,y,24,gold);rect(34,51,9,167,gold);rect(51,34,167,9,gold);
         for(let n=0;n<3;n++){b.beginPath();b.arc(x,y,34+n*12,0,PI/2);b.stroke()}
         b.restore()
      }
   }
   let x=titleStyle?118:79;
   if(night){
      b.save();b.transform(1,0,-.243,1,0,0);
      for(let j=0;j<4;j++)rect(81+23*j,73,14,58,j===0?'#ff6994':tint);
      rect(145,785,min(shaded+41,1161),9,'#fa4987');b.restore();x=78
   }
   const mono=titleStyle?opera:faces;
   rect(night?178:x,78,322,67,shadow+'e6');
   text(label+'　/　'+number,night?196:x+16,112,37,titleStyle?gold:tint,289,800,mono);
   if(!portrait){
      b.shadowColor='#130b25b8';b.shadowBlur=6;
      text('浦 江 片 场',W-106,109,39,'#fff6db',415,800,mono,'right');b.shadowBlur=0
   }
   const displayY=portrait?506:frame?702:659;
   const rightToEdge=portrait?min(left-161,872):1381;
   const maxTitle=max(213,min(shaded,rightToEdge));
   b.save();b.translate(x,displayY);
   if(night)b.transform(1,0,-.112,1,0,0);
   const n=[...title].length;
   const size=min(portrait?126:titleStyle?141:158,max(73,maxTitle/Math.max(n,1)));
   b.shadowBlur=14;b.shadowColor='#150e21cd';b.shadowOffsetY=4;
   text(title,6,7,size,night?'#942459':'#201a32',maxTitle,900,mono);
   b.shadowBlur=0;b.shadowOffsetY=0;
   text(title,0,0,size,gold,maxTitle,900,mono);
   if(style===2){
      b.save();b.translate(min(n*size,maxTitle)+42,-size*.084);b.rotate(.04);
      rect(0,-39,78,78,tint);text('映',39,0,53,'#fff6cc',71,900,opera,'center');b.restore()
   }
   b.restore();
   let footY=portrait?683:791;
   if(!night){
      rect(x,footY-43,Math.min(584,maxTitle),3,gold);
      star(x+7,footY-41,13,gold);star(x+Math.min(584,maxTitle)-9,footY-41,13,gold)
   }
   const signature=author?'出品　'+author:'申城飞索 07';
   text(signature,x,footY+(night?31:0),42,'#fff1db',maxTitle,700,mono);
   if(!portrait){
      const end=titleStyle?W-109:W-73;
      text('SHANGHAI   /   07',end,794,36,gold,381,800,'Arial,sans-serif','right')
   }
   b.restore();return cv
}
// Save a compact duplicate so replacing a journal photograph cannot change
// an existing marquee. The original image stays in the user's photo collection.
export function silverCopy(img){
   const cv=document.createElement('canvas'),w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
   const scale=min(1,1024/max(w,h));cv.width=max(1,Math.round(w*scale));cv.height=max(1,Math.round(h*scale));
   const b=cv.getContext('2d');b.imageSmoothingQuality='high';b.drawImage(img,0,0,cv.width,cv.height);
   for(const q of [.875,.767,.662,.51,.375,.249]){
      const data=cv.toDataURL('image/jpeg',q);
      if(data.length<225000)return data
   }
   return null
}
export async function stillFor(book,i,entry){
   return readStill(sourceOf(book,i,entry)).catch(()=>readStill(window.LANEART[8]))
}

// Retain a clean negative beneath the camera stamp until review closes.
// A 4K capture only needs the lower strip, where the imprint is painted.
export function keepNegative(cv){
   const t=document.createElement('canvas');
   t.width=cv.width;t.height=Math.ceil(cv.height*.245);
   t.getContext('2d').drawImage(cv,0,t.height-cv.height);cv.negative=t
}
export function unmarked(cv){
   if(!cv.negative)return cv;
   const t=document.createElement('canvas'),neg=cv.negative;
   t.width=cv.width;t.height=cv.height;
   const ctx=t.getContext('2d');ctx.drawImage(cv,0,0);ctx.drawImage(neg,0,t.height-neg.height);
   return t
}
