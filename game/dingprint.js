import {saveFile,pad} from './design';
import {endings17} from './dingstories';
import {routeStops} from './dingline';
const {PI,max}=Math;
const ink='#103831',brick='#ae3122',jade='#15635a',mustard='#ce8748',tile='#f4deb4',cream='#fff5d7',sepia='#876048';
const serif='"Songti SC","STSong","Noto Serif CJK SC",serif',song='"PingFang SC","Microsoft YaHei",sans-serif',sans='"Avenir Next",Arial,sans-serif';
const art=async k=>{let i=new Image();i.src=window.LANEART[k];await i.decode();return i};
export async function memorial17(g,st,side=0,film=null,chapter=-1){
   const v=g.book.save.coach17,final=chapter>=0,story=final?null:st.paths[side];
   const W=1920,H=1080,cv=document.createElement('canvas');
   cv.width=W;cv.height=H;
   const b=cv.getContext('2d'),no=pad(st.i+1),stamp=final?(chapter?'终页':'尾声'):side?'乙联':'甲联';
   // Frame a fresh 2× portrait for the ticket regardless of the player's
   // current screen shape. Keep the conversation clock and eye direction.
   let view=null;
   if(film){
      const {renderer,cam}=g;
      view=document.createElement('canvas');view.width=1596;view.height=1012;
      try{
         const ratio=renderer.getPixelRatio();
         renderer.setSize(Math.round(view.width/ratio),Math.round(view.height/ratio),false);
         cam.aspect=view.width/view.height;film.paint();
         view.getContext('2d').drawImage(renderer.domElement,0,0,view.width,view.height)
      }finally{g.resize();film.paint()}
   }else view=await art((final?chapter:side)?13:11);
   const dot=(x,y,r,c)=>{b.fillStyle=c;b.beginPath();b.arc(x,y,r,0,2*PI);b.fill()};
   const words=(text,x,y,w,size,c=ink,font=song,weight=870,align='left')=>{
      b.fillStyle=c;b.textAlign=align;b.textBaseline='middle';b.font=weight+' '+size+'px '+font;b.fillText(text,x,y,w)
   };
   const para=(text,x,y,w,size,c,h,font=song,weight=555)=>{
       b.font=weight+' '+size+'px '+font;
       let line='';
       for(let s of Array.from(text)){
          if(line&&b.measureText(line+s).width>w&&!('，。！；？」、…'.includes(s))){
             words(line,x,y,w,size,c,font,weight);y+=h;line=''
          }
          line+=s
       }
       if(line)words(line,x,y,w,size,c,font,weight);
       return y+h
   };
   const box=(x,y,w,h,c)=>{b.fillStyle=c;b.fillRect(x,y,w,h)};
   const frame=(x,y,w,h,c,d=2)=>{b.strokeStyle=c;b.lineWidth=d;b.strokeRect(x,y,w,h)};
   const line=(x,y,a,d,c,n=2)=>{b.beginPath();b.moveTo(x,y);b.lineTo(a,d);b.lineWidth=n;b.strokeStyle=c;b.stroke()};
   box(0,0,W,H,ink);
   const paper=b.createLinearGradient(0,0,W,H);
   for(let [k,t] of [[0,'#ffdba1'],[.41,'#fff3d4'],[.72,'#fbe5ba'],[1,'#f5cf92']])paper.addColorStop(k,t);
   box(35,38,W-70,H-76,paper);
   for(let i=0;i<380;i++)line(20+i*8,44,-568+i*8,1035,'#8f58100b',2);
   for(let x=57;x<W-47;x+=31){dot(x,38,6.91,ink);dot(x,H-38,6.91,ink)}
   for(let x of [35,W-35])for(let y of [38,H-38,H/2])dot(x,y,25,ink);
   frame(77,72,1766,935,ink,5);frame(87,82,1746,915,mustard,2.4);
   box(104,101,1712,107,ink);
   words('17',150,164,144,109,cream,sans,980);
   line(316,112,316,198,mustard,3);
   words('申 城 電 車',352,162,337,54,cream,serif,900);
   words('玉 兰 号　·　复 驶 纪 念',758,160,473,33,'#f1c680',serif);
   words(final?'LINE 17   /   ALL STOPS':'No. 07 - 17 - '+no+' - '+(side?'B':'A'),1758,161,440,36,cream,sans,900,'right');
   const x=123,y=245,w=798,h=506;
   const ratio=max(w/view.width,h/view.height),pw=w/ratio,ph=h/ratio;
   b.drawImage(view,(view.width-pw)*.5,(view.height-ph)*.5,pw,ph,x,y,w,h);
   frame(x-7,y-7,w+14,h+14,ink,4);
   frame(x+8,y+8,w-16,h-16,'#fff1caab',2.2);
   b.save();b.translate(827,681);b.rotate(-.16);
   const col=final?brick:side?jade:brick;
   dot(0,0,97,col);dot(0,0,88,tile);dot(0,0,83,col);dot(0,0,72,tile);
   words(stamp,0,-14,133,54,col,serif,900,'center');
   words('第 十 七 路',0,34,109,19,col,song,890,'center');
   b.restore();
   let title=final?endings17[chapter][0]:story.object;
   let label=final?'十七站全程票　•　到站请响铃':(st.i<17?routeStops[st.i].name:st.i===17?'售票员':'驾驶员')+'　/　'+st.name+'　　'+st.title;
   words(label,989,272,792,32,col,song,840);
   words(title,984,379,792,87,ink,serif,900);
   line(986,450,1789,450,ink,4);line(986,458,1789,458,mustard,2);
   if(!final)words('「'+story.question+'」',981,504,778,36,sepia,serif,900);
   para(final?endings17[chapter][1]:story.answer,986,final?510:572,784,final?35:34,ink,48,serif,720);
   words('站章 '+v.stops.length+' / 17　　铃票 '+v.bells.length+' / 17　　纪念物 '+(v.kind.length+v.pages.length)+' / 38',986,753,739,27,sepia);
   b.save();b.setLineDash([7,8]);line(101,796,1819,796,sepia,2);b.restore();
   line(164,842,1756,842,mustard,5.56);
   for(let [i,q] of routeStops.entries()){
      let x=164+i*99.5,here=!final&&st.i===i,paint=here?brick:ink,bell=v.bells.includes(i);
      if(here)box(x-45,875,90,91,brick);
      dot(x,842,24,paint);dot(x,842,20.6,v.stops.includes(i)?paint:tile);
      words(pad(i+1),x,845,37,21.3,v.stops.includes(i)?cream:paint,sans,900,'center');
      if(bell){dot(x+21,825,10.4,cream);dot(x+21,825,7.29,brick)}
      const count=q.name.length===4||[3,6,12,14].includes(i)?2:1;
      for(let j=0;j<2;j++)words(j?q.name.slice(count):q.name.slice(0,count),x,906+j*36,65,27.4,here?cream:ink,serif,870,'center')
   }
   return cv
}
export async function issueTicket(g,api,st,side,film,chapter){
   try{
       const cv=await memorial17(g,st,side,film,chapter);
       const blob=await new Promise(resolve=>cv.toBlob(resolve,'image/png'));
       if(!blob)throw Error('canvas');
       saveFile(blob,'十七路 · '+(chapter>=0?endings17[chapter][0]:st.name+' · '+st.paths[side].object)+'.png');
       g.sound.fx('farebox',.67);api.toast('已导出 1920 × 1080 纪念车票')
   }catch{api.toast('纪念票没有导出，请再试一次')}
}
