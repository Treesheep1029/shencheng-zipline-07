import {keepNegative} from './silverprint';
import {weather,seasons,clockText} from './sky';
import {district} from './topo';
// Take all four exposures before the simulation resumes, with one camera,
// field of view and character pose. Slices have no geometric seams.
export const layouts=['单张','四季卷','四格','朝暮卷'];
const {min,max,round}=Math;
const ink=['#ffb5cb','#85f0cd','#ffc175','#a7d4ff'],titles=['春','夏','秋','冬'];
const solar=[6.59,11.46,17.56,20.99];
export function panorama(g,kind,print,serial){
   const c=document.createElement('canvas'),world=g.renderer.domElement;
   c.width=world.width;c.height=world.height;
   const w=c.width,h=c.height,step=min(w,h)/900,b=c.getContext('2d');
   const list={...weather};
   const square=kind===2,portrait=w/h<.937;
   const font=(v,weight=800)=>weight+' '+(v*step)+'px "PingFang SC","Microsoft YaHei",sans-serif';
   const text=(s,x,y,size,color,align='left',weight)=>{
      b.font=font(size,weight);b.textAlign=align;b.textBaseline='middle';b.fillStyle=color;b.fillText(s,x,y)
   };
   const fill=(x,y,x2,y2,color)=>{b.fillStyle=color;b.fillRect(x,y,x2-x,y2-y)};
   const edge=square?round(2.2*step):0;
   const r=step*13;
   const clips=[];
   for(let i=0;i<4;i++){
       let x=0,y=0,u=w,v=h;
       if(square){
          const half=round(w/2),high=round(h/2);
          x=(i%2)*half;y=(i>>1)*high;
          u=i%2?w:half;v=i>1?h:high
       }else if(portrait){
          y=round(h*i*.25);v=round(h*(i+1)*.25)
       }else{
          x=round(w*i*.25);u=round(w*(i+1)*.25)
       }
       clips.push({x,y,u,v})
   }
   b.imageSmoothingQuality='high';fill(0,0,w,h,'#fff5df');
   try{
      for(let [i,{x,y,u,v}] of clips.entries()){
         weather.season=i;
         if(kind===3)weather.quick(solar[i],i===3?.49:0);
         g.renderPhoto();
         if(square)b.drawImage(world,x+edge,y+edge,u-x-edge*2,v-y-edge*2);
         else b.drawImage(world,x,y,u-x,v-y,x,y,u-x,v-y)
      }
   }finally{
      Object.assign(weather,list);
      g.renderPhoto()
   }
   if(!print)return c;
   for(let [i,{x,y,u,v}] of clips.entries()){
      b.save();b.beginPath();b.rect(x,y,u-x,v-y);b.clip();
      if(!square&&i>0){
          if(portrait)fill(x,y,u,y+1.47*step,'#fff7ddaa');else fill(x,y,x+1.47*step,v,'#fff7ddaa')
      }
      let px=x+step*(square?24:29),py=y+step*(square?24:29);
      b.translate(px,py);
      const bar=portrait&&!square;
      const boxW=(bar?138:57)*step,boxH=(bar?59:99)*step;
      b.shadowColor='#14152447';b.shadowBlur=.54*r;b.shadowOffsetY=step*2;
      b.fillStyle='#121733d1';b.beginPath();b.roundRect(0,0,boxW,boxH,step*4);b.fill();
      b.shadowColor='transparent';
      fill(0,0,boxW,3.39*step,ink[i]);
      text(titles[i],28.5*step,(bar?31:37)*step,36.4,ink[i],'center',900);
      if(bar){
         text(seasons[i],60*step,20.5*step,14,'#fff2d6','left',750);
         text(kind===3?clockText(solar[i]):'0'+(i+1)+' / 04',60*step,42.1*step,16,'#fff8e1')
      }else{
         text('0'+(i+1),28.5*step,68*step,14,'#faf0d5','center',700);
         text(kind===3?clockText(solar[i]):seasons[i],28.5*step,85.5*step,13.1,ink[i],'center')
      }
      b.restore()
   }
   keepNegative(c);
   let footer=b.createLinearGradient(0,h-step*157,0,h);
   footer.addColorStop(0,'#0f143300');footer.addColorStop(1,'#07122aa1');fill(0,h-step*157,w,h,footer);
   b.save();b.translate(29*step,h-41*step);
   const label=(kind===3?'朝暮':'四时')+' · '+district(g.p);
   b.strokeStyle='#fff7dd';b.lineWidth=2*step;
   b.fillStyle='#ef4b49';b.beginPath();b.roundRect(.0,-28*step,53*step,53*step,step*5);b.fill();b.stroke();
   text('申城',26*step,-12*step,19.7,'#fff7dd','center',900);
   text('飞索',26*step,9*step,19.7,'#fff7dd','center',900);
   text(label,71*step,-6*step,31,'#fff9e8','left',900);
   text('S H A N G H A I    •    0 7    /    '+String(serial).padStart(3,'0'),71*step,21.1*step,12,'#ffedc4');
   b.restore();
   b.save();b.translate(w-33*step,h-38*step);b.transform(1,0,-.132,1,0,0);
   text('07',0,0,58,'#ffd464','right',950);
   text(kind===3?'DAYLIGHT':'FOUR SEASONS',-78*step,-8*step,15.4,'#fff8df','right',900);
   text(kind===3?'06:35 — 20:59':clockText(list.hour),-78*step,11*step,15.6,'#ffdd93','right',800);
   b.restore();return c
}
