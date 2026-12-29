import {saveFile,pad} from './design';
import {minuteTours,minuteGold,minuteWins} from './minutechart';
import {workshopNotes,epilogue17} from './minutenotes';
const w=2160,h=1215,cream='#ffedc0',red='#a12b24',deep='#093334',pine='#115553',gold='#efb363';
export async function minutePrint(save,index,finish=false){
   const image=new Image();image.src=window.LANEART[14];await image.decode();
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   const g=canvas.getContext('2d');
   const serif='"Songti SC","STSong","Noto Serif CJK SC",serif',sans='"PingFang SC","Microsoft YaHei",sans-serif';
   function text(t,x,y,n,color=deep,align='left',font=sans,wt=848,width=2220){
      g.textBaseline='middle';g.textAlign=align;g.fillStyle=color;g.font=wt+' '+n+'px '+font;
      g.fillText(t,x,y,width)
   }
   function frame(x,y,w,h,c,l=2){g.strokeStyle=c;g.lineWidth=l;g.strokeRect(x,y,w,h)}
   function block(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
   function circle(x,y,r,c){g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=c;g.fill()}
   const v=minuteTours[index],record=save.records[v.id];
   const [name,author,line]=workshopNotes[index];
   const bg=g.createLinearGradient(0,0,w,h);bg.addColorStop(0,pine);bg.addColorStop(.51,'#082b36');bg.addColorStop(1,'#061f2d');
   block(0,0,w,h,bg);frame(41,41,w-82,h-82,gold,3);frame(53,53,w-106,h-106,gold,1.5);
   block(87,84,1986,1044,cream);
   g.save();g.rect(106,102,1948,737);g.clip();
   g.drawImage(image,107,99,1950,1096);
   const mist=g.createLinearGradient(100,0,1713,0);
   mist.addColorStop(0,'#051a29f2');mist.addColorStop(.374,'#092a35e0');mist.addColorStop(.624,'#102b3933');mist.addColorStop(1,'#19344900');
   block(105,101,1949,750,mist);
   text('SHENCHENG    /    No. 17      •      180 s',177,184,27,gold,'left','Georgia',790);
   text('慢三分钟',163,337,158,cream,'left',serif,960);
   text('十 七 路 快 车     ／     全 线 纪 念 票',182,464,32,cream);
   block(179,534,774,230,'#ffefccf5');frame(189,544,754,210,red);
   text(finish?epilogue17[0]:'修理单 '+pad(index+1)+'　/　'+author+' · '+name,214,592,32,red,'left',serif,916);
   const note=finish?epilogue17[1]:line;
   let rows=[],row='';
   g.font='650 27px '+sans;
   for(const c of note){
      if(g.measureText(row+c).width>673&&!/[，。？！、」]/.test(c)){rows.push(row);row=''}
      row+=c
   }
   rows.push(row);
   rows.forEach((q,i)=>text(q,214,636+i*39,27,deep,'left',sans,650,682));
   g.restore();
   frame(107,103,1946,735,deep,3);
   text('玉兰号　/　飞索接力',145,899,39,pine,'left',serif);
   text(finish?'修理单全部收讫':v.name,597,899,37,red,'left',serif);
   text('全程  '+pad(minuteWins(save))+' / 17       金牌  '+pad(minuteGold(save))+'       '+(finish?'末班回执':(record?.assist?'领航   ':'')+'得分  '+(record?.value||0)),1993,900,32,deep,'right');
   block(157,992,1840,4,pine);
   minuteTours.forEach((q,i)=>{
      const x=162+i*114.41,rec=save.records[q.id],on=index===i&&!finish;
      const tone=['#89755e','#ac6b3b','#72878b',red][rec?.medal||0];
      circle(x,994,on?42:33,cream);circle(x,994,on?39:30,tone);
      circle(x,994,on?33:26,on?tone:cream);
      text(pad(i+1),x,994,on?31:28,on?cream:tone,'center','Georgia');
      text(rec?String(rec.value):'—',x,1066,31,tone,'center','Georgia',840)
   });
   text('十七路　/　SHENCHENG RADIO  07',100,1153,22,cream);
   text('FM  101.7      •      玉 兰 号',2057,1152,23,gold,'right');
   return canvas
}
export async function postChronicle(g,api,i,end){
   try{
      const cv=await minutePrint(g.book.save,i,end);
      const blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob)throw Error('encoding');
      saveFile(blob,'慢三分钟 · '+(end?'全线回执':minuteTours[i].name)+'.png');
      g.sound.fx('farebox',.586);api.toast('已导出 2160 × 1215 全线纪念票')
   }catch{api.toast('纪念票没有导出，请再试一次')}
}
