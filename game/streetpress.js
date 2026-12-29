import {saveFile,pad} from './design';
import {streetNotes} from './streetnotes';
const navy='#133a60',milk='#fff6df',red='#c84d38',jade='#107c75',soft='#487072';
const load=src=>new Promise(done=>{
   if(!src){done(null);return}
   const im=new Image();im.onload=()=>done(im);im.onerror=()=>done(null);im.src=src
});
export async function printIssue(sources,stars){
   const images=await Promise.all(sources.map(load));
   const page=document.createElement('canvas'),w=2190,h=2718;
   page.width=w;page.height=h;
   const c=page.getContext('2d');c.imageSmoothingQuality='high';
   const fill=(x,y,u,v,p=navy)=>{c.fillStyle=p;c.fillRect(x,y,u,v)};
   const font=(n,weight,type)=>weight+' '+n+'px '+(type||'"PingFang SC","Microsoft YaHei",sans-serif');
   const type=(s,x,y,n,tint=navy,weight=700,side='left',face=null,width=2080)=>{
      c.fillStyle=tint;c.font=font(n,weight,face);c.textAlign=side;
      c.textBaseline='middle';c.fillText(s,x,y,width)
   };
   const ring=(x,y,r,width,col)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=col;c.lineWidth=width;c.stroke()};
   const rosette=(x,y,r,col)=>{
      c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=col;
      for(let i=0;i<8;i++){
         c.beginPath();c.moveTo(0,-.201);c.quadraticCurveTo(-.39,-.418,0,-1);
         c.quadraticCurveTo(.39,-.418,0,-.201);c.fill();c.rotate(Math.PI*.25)
      }
      c.restore();ring(x,y,r*.057,r*.088,col);
   };
   const note=(s,x,y,width)=>{
      let line='',lineNo=0;
      const output=()=>{type(line,x,y+lineNo*43,29,navy,500,'left',null,width+3);lineNo++;line=''};
      c.font=font(29,500);
      for(let a of s){
         if(c.measureText(line+a).width>width&&!/[，。！？、”]/.test(a))output();
         line+=a
      }
      if(line)output()
   };
   const serif='"Songti SC","STSong","SimSun",serif';
   fill(0,0,w,h,milk);
   fill(79,68,w-158,11);fill(79,88,w-158,3);
   rosette(183,216,83,red);type('申城画报',311,221,171,navy,900,'left',serif);
   type('SHENCHENG  /  CITY JOURNAL',1099,176,30,navy,700);
   type('玉 兰 街 拍',1094,242,72,red,900);
   type('十七秒特刊',2115,170,46,jade,900,'right');
   const count=images.filter(Boolean).length;
   type(pad(count)+' / 09　·　'+pad(stars.length)+' 张头版',2114,243,32,navy,700,'right');
   fill(79,333,w-158,5);
   const cell=650,gap=40,row=723;
   for(const q of streetNotes){
      const i=q.index,col=i%3,top=Math.floor(i/3);
      const x=80+col*(cell+gap),y=387+top*row;
      const photo=images[i],ready=!!photo;
      const wide=photo&&photo.width/photo.height;
      const height=384;
      const ink=ready?navy:soft;
      fill(x,y,cell,height,ready?navy:'#e6e8d3');
      if(ready){
         let scale=Math.min(cell/photo.width,height/photo.height);
         if(wide>1.3&&wide<2.16)scale=Math.max(cell/photo.width,height/photo.height);
         const a=photo.width*scale,b=photo.height*scale;
         c.save();c.beginPath();c.rect(x,y,cell,height);c.clip();
         c.drawImage(photo,x+(cell-a)*.5,y+(height-b)*.5,a,b);
         c.restore()
      }else{
         rosette(x+325,y+147,79,'#98b8a3');
         type('等你经过',x+325,y+284,34,soft,700,'center')
      }
      fill(x,y,106,51,ready?red:soft);type('Nº '+pad(i+1),x+53,y+25,25,milk,800,'center');
      if(stars.includes(i)){
         c.save();c.translate(x+cell-67,y+height-53);c.rotate(-.226);
         fill(-62,-35,124,70,red);fill(-55,-28,110,56,milk);fill(-52,-25,104,50,red);type('头版',0,0,34,milk,900,'center');c.restore()
      }
      type(ready?q.title:q.p.name,x,y+439,46,ink,900,'left',serif);
      type(ready?q.p.name+'  /  '+q.from:'征集照片',x+cell,y+441,24,ready?jade:soft,700,'right',null,316);
      fill(x,y+480,cell,2,ink);
      if(ready)note(q.body,x,y+525,cell);
      else type('来信人　'+q.from,x,y+526,29,soft,600)
   }
   fill(79,h-148,w-158,4);fill(79,h-136,w-158,2);
   type('申城飞索 07　·　午夜电台',82,h-86,34,red,800);
   type('09 CROSSINGS     /     17 SECONDS',w/2,h-86,26,soft,600,'center');
   type('摄影　/　你',w-80,h-86,32,navy,700,'right');
   const blob=await new Promise(r=>page.toBlob(r,'image/png'));
   if(!blob)throw Error('print');
   saveFile(blob,'申城画报·十七秒特刊·'+pad(count)+'.png')
}
