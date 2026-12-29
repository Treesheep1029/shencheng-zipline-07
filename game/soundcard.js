// A souvenir print built from the currently posed actors and the amplitude
// envelope used for this particular line, including its exact timing mark.
import {cast} from './story';
import {pad} from './design';
import {jawSamples} from './expressions';
import {clockText} from './sky';

const {min,max,round,floor}=Math;
function wrap(text,limit){
 const out=[];
 while(text.length>limit){
    let stop=limit;
    while(stop>limit*.55&&!/[。！？，；、…]/.test(text[stop-1]))stop--;
    if(stop<=limit*.55)stop=limit;
    while(/[”」）。，！？、…]/.test(text[stop]||''))stop++;
    out.push(text.slice(0,stop));text=text.slice(stop)
 }
 if(text.length)out.push(text);
 return out
}
export function soundcard(cv,v,seconds){
 const canvas=document.createElement('canvas'),b=canvas.getContext('2d');
 const vertical=cv.width/cv.height<.86;
 const u=cv.width/(vertical?916:1390),fw=cv.width/u,fh=cv.height/u;
 const mx=vertical?48:56,w=fw+2*mx,top=vertical?110:79,y=fh+top;
 const limit=vertical?20:28,lines=wrap(v.text,limit),lineHeight=vertical?57:62,block=lines.length*lineHeight;
 const h=y+block+(vertical?292:252);
 canvas.width=round(w*u);canvas.height=round(h*u);b.scale(u,u);
 const actor=cast[v.role],coral='#eb4c29',night='#18152a',dusk='#332338',cream='#fff1cc',ochre='#ffb86d';
 const text=(s,x,y,n,color=cream,weight=760,align='left',sp=0,family='"PingFang SC","Microsoft YaHei",sans-serif',span=w)=>{
   b.font=weight+' '+n+'px '+family;
   b.letterSpacing=sp+'px';b.fillStyle=color;b.textAlign=align;b.textBaseline='middle';b.fillText(s,x,y,span)
 };
 const num=(s,x,y,n,color=cream,align='left',sp=2,weight='bold')=>text(s,x,y,n,color,weight,align,sp,'"Avenir Next",Arial,sans-serif');
 const row=(x,y,a,c,t)=>{b.fillStyle=t;b.fillRect(x,y,a,c)};
 const hole=(x,y,a,c,r,t)=>{b.fillStyle=t;b.beginPath();b.roundRect(x,y,a,c,r);b.fill()};
 const base=b.createLinearGradient(0,0,w,h);base.addColorStop(0,'#24243b');base.addColorStop(.69,night);base.addColorStop(.97,'#251c2c');
 row(0,0,w,h,base);
 b.drawImage(cv,mx,top,fw,fh);
 const n=max(6,round(fh/59)),pitch=fh/n;
 for(let x of [mx/2,w-mx/2]){
    for(let k=0;k<n;k++)hole(x-mx*.178,top+pitch*(k+.5)-13,mx*.356,26,4,'#ecdaa9');
    row(x*.28+(x>w/2?w*.72:0),top,1.7,fh,'#c1a39744')
 }
 let t=round(top/2)+1;
 hole(mx,t-18,78,36,4,actor.color);num('07',mx+39,t+1,27,night,'center',2,910);
 text('申城飞索',mx+96,t,vertical?29:26,cream,850,'left',4);
 num('FM 107.7',mx+291,t+1,vertical?26:23,ochre,'left',3);
 if(!vertical)num('MIDNIGHT  /  RADIO',w/2,t+1,21,'#c7aeaa','center',5);
 num('CH. '+pad(v.chapter),w-mx-158,t+1,25,ochre,'right',1.64);
 num('NO. '+pad(v.id+1),w-mx,t+1,25,cream,'right',1.64);
 const lip=vertical?28:34,tag=y+lip;
 row(mx,tag,fw,h-tag-mx*.69,'#fff2d4');
 row(mx,tag,fw,7,actor.color);
 const left=mx+49,right=w-left,sy=tag+(vertical?58:49);
 text(v.stage.name,left,sy,vertical?31:29,night,860,'left',3);
 const old=v.role===3,stamp=old?'A 面':clockText(v.id>=42?0:v.stage.hour);
 text(stamp+'　/　'+v.label,right,sy,vertical?24:23,'#744548',710,'right',2);
 row(left,sy+34,right-left,2,'#d4b695');
 const label=sy+(vertical?78:72);
 hole(left,label-25,7,block-8,3,coral);
 text(actor.name,left+27,label+4,vertical?37:39,coral,930,'left',3);
 const start=left+(vertical?151:167),size=vertical?32:38;
 for(let j=0;j<lines.length;j++)text(lines[j],start,label+4+j*lineHeight,size,dusk,728,'left',1,'"PingFang SC","Microsoft YaHei",sans-serif',right-start);
 const foot=h-mx*.69-(vertical?49:43),end=right-127;
 const data=jawSamples(v.id),progress=min(1,max(0,seconds/v.duration));
 num('A'+pad(v.id+1),left,foot,24,night,'left',2);
 const from=left+85,dim='#c49374';
 for(let j=0;j<data.length;j++){
    const x=from+(end-from)*j/data.length,a=2+(data.charCodeAt(j)>>4)*1.1;
    row(x,foot-a,max(1.2,(end-from)*.64/data.length),a*2,j<data.length*progress?dusk:dim)
 }
 row(from+(end-from)*progress-2,foot-21,4,42,coral);
 num(pad(floor(v.duration))+' . '+pad(floor(v.duration*100)%100)+' s',right,foot+1,23,coral,'right',1.15);
 return canvas
}
