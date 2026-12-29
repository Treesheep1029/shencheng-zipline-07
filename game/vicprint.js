import {saveFile,pad} from './design';
import {styles} from './folklore';
const {min,max,PI,round}=Math;
export function postcard(g,scene,box,q,pic,lead){
   const render=g.renderer,canvas=render.domElement;
   const print=document.createElement('canvas');
   let w=2052,h=round(w*box.h/box.w),f=56;
   print.width=w+f*2;print.height=h+f*2+211;
   let p=print.getContext('2d'),red='#cc3430',ink='#192e3b';
   p.fillStyle='#fff4d7';p.fillRect(0,0,print.width,print.height);
   try{
      let fs=min(4096/max(innerWidth,innerHeight),max(1,w/box.w));
      render.setPixelRatio(fs);render.setSize(innerWidth,innerHeight,false);
      scene();
      const sw=canvas.width/innerWidth,sh=canvas.height/innerHeight;
      p.drawImage(canvas,box.left*sw,box.top*sh,box.w*sw,box.h*sh,f,f,w,h)
   }finally{g.resize()}
   p.fillStyle=ink;p.textAlign='left';p.textBaseline='middle';
   p.font='900 82px "Songti SC","STSong","Source Han Serif SC",serif';
   p.fillText(q.place,69,h+161);
   p.font='700 34px "PingFang SC",sans-serif';p.fillText('弄 堂 纪 念　 /　 申 城 飞 索　 0 7',72,h+246);
   p.textAlign='right';p.font='700 60px "PingFang SC",sans-serif';
   p.fillText((lead?'白露':'阿七')+'   ×   '+q.name,1745,h+160);
   p.fillStyle=red;p.font='700 34px "PingFang SC",sans-serif';
   p.fillText('街坊簿   '+pad(q.i+1)+'  /  18　 ·　 '+styles[pic],1742,h+243);
   p.translate(1972,h+182);p.rotate(-.22);p.strokeStyle=red;
   for(let d of [100,91]){
      p.beginPath();p.arc(0,0,d,0,2*PI);p.lineWidth=d===91?3:10;p.stroke()
   }
   p.textAlign='center';p.font='900 83px "Songti SC","STSong",serif';p.fillText('沪',0,-8);
   p.font='900 20px Helvetica,sans-serif';p.fillText('S H  0 7',0,55);
   print.toBlob(blob=>{if(blob)saveFile(blob,'申城街坊簿·'+q.place+'·'+q.name+'.png')})
}
