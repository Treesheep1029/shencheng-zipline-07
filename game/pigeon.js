import {envelopes} from './lanternair';
import {saveFile} from './design';
import {random} from './scenery';
const ink='#252a43',lake='#165878',chop='#ad4336',tau=Math.PI*2;
const family='"Songti SC","STSong","Noto Serif CJK SC","PingFang SC",serif';
const kai='"Kaiti SC","STKaiti","KaiTi","Noto Serif SC","PingFang SC",serif';
const clean='"PingFang SC","Microsoft Yahei",sans-serif';
const style=['#b24331','#b54d63','#99641e','#23678a','#c14825','#433873'];
const codes=['BLOSSOM WIND FARM','WESTERN SHORE','RICE TERRACES','ZHUJIAJIAO','JADE LIGHT','STAR RIDGE'];
export function printSky(canvas,i){
   let l=envelopes[i],g=canvas.getContext('2d');
   const W=canvas.width=1896,H=canvas.height=1340;
   let r=random(147013),tint=style[i];
   function text(label,x,y,px,weight=620,c=ink,font=clean,w=1536,align='left'){
      g.font=weight+' '+px+'px '+font;g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;
      g.fillText(label,x,y,w)
   }
   function ring(x,y,r,c,w=2){
      g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,tau);g.stroke()
   }
   g.fillStyle='#fff7e8';g.fillRect(0,0,W,H);
   for(let i=0;i<7241;i++){
      g.fillStyle=r()<.56?'#65351a12':'#ddb78955';
      g.fillRect(W*r(),H*r(),1+3*r(),.5+1.5*r())
   }
   for(let m=-1;m<46;m++){
      g.fillStyle=m%2?lake:chop;
      for(let y of [0,H-14]){
         let x=m*44;
         g.beginPath();g.moveTo(x,y);g.lineTo(x+23,y);g.lineTo(x+11,y+14);g.lineTo(x-12,y+14);
         g.fill()
      }
   }
   function stamp(){
      g.save();g.translate(1730,1206);g.rotate(-.167);
      g.globalAlpha=.844;
      ring(0,0,90,chop,4);
      ring(0,0,81,chop,1.88);
      for(let i=0;i<30;i++){
         g.rotate(tau/30);g.fillStyle=chop;g.fillRect(-1.5,-85,3,4)
      }
      text('申 城 航 邮',0,-49,20,824,chop,clean,98,'center');
      for(let y of [-27,27])g.fillRect(-69,y,138,2.5);
      text('0'+(i+1)+'  /  06',0,2,30,822,chop,'Arial',116,'center');
      text('R A D I O   0 7',0,51,17,740,chop,'Arial',107,'center');
      g.restore()
   }
   let image=new Image();image.onload=()=>{
      g.drawImage(image,44,44,1808,1080);
      g.strokeStyle='#42281350';g.lineWidth=2;g.strokeRect(44,44,1808,1080);
      text('云 中 来 信      /      '+codes[i],55,1174,23,805,tint,clean,520);
      text(l.name+'  ·  '+l.place,54,1235,48,800,ink,family,542);
      text('ALT.    '+l.levels[0]+' M     /     '+l.levels[1]+' M',55,1283,20,820,tint,'Arial',412);
      g.fillStyle='#b6a586';g.fillRect(627,1163,2.6,129);
      let para=l.words.split('。');
      text(para[0]+'。',678,1194,36,522,ink,kai,895);
      text(para.slice(1).join('。'),678,1257,36,522,ink,kai,895);
      stamp();
      canvas.dataset.ready='1'
   };
   image.src=window.SKYMAIL[i]
}
export function saveSky(i){
   let c=document.querySelector('.skyStamp canvas[data-ready]');
   if(!c)return;
   c.toBlob(blob=>{if(blob)saveFile(blob,'云中来信 · '+envelopes[i].name+'.png')},'image/png')
}
