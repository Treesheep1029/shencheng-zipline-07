import {selectShot} from './postselect';
import {tracking} from './tracking';
import {playFlight} from './silver';
import {cap,pad} from './design';
import {postbag} from './windletters';
const {min,max,abs}=Math;
const white='#fff5dd',gold='#ffd364',green='#79f5da',ink='#0c132b';
const sans='"PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif';
const digits='"Avenir Next",Arial,'+sans;
const serif='"Songti SC","STSong","Noto Serif CJK SC",'+sans;
export const styles=['双机位','肩后追随','迎面','侧跟','高空俯瞰','环绕','路边机位','仰角擦肩'];
export const grades=['原时刻','蜜橘','蓝印','黑白'];
const ease=v=>{v=cap(v);return v*v*(3-2*v)};
export const reelInfo=done=>done?{intro:2.5,scene:5,outro:4.5,span:42}:{intro:1.75,scene:1.75,outro:2,span:16};
export const clipAt=(clock,t)=>cap(Math.floor((t-clock.intro)/clock.scene),0,6);
export function projection(g,canvas,done,edit,soundtrack){
   const {save}=g.book;
   const source=g.renderer.domElement,c=canvas.getContext('2d',{alpha:false});
   const clock=reelInfo(done),{intro,scene,outro,span}=clock;
   const reels=postbag.map((p,i)=>{
      const best=done?save.ghosts[p.id]:null,record=save.records[p.id];
      const clip=best||p.clip,track=playFlight(clip);
      const secs=done?3.14:1.32;
      const prefer=cap((track.marks[p.gate-1]??clip.span*p.cut)-secs*.432,.11,max(.12,clip.span-secs-.13));
      const offset=selectShot(g.world,track,secs,prefer,i);
      return {best:!!best,mark:record?.value??p.time,last:max(0,clip.span-secs-.06),clip,track,offset,secs}
   });
   const borrowed=reels.filter(q=>!q.best).length;
   let active=-1,rig=null,view=-1,ready=false;
   function dimensions(record=false){
      const long=record&&save.settings.quality>1?1920:1280,short=long*9/16;
      canvas.width=edit.tall?short:long;canvas.height=edit.tall?long:short;
      c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';
      ready=true
   }
   function center(i){const h=reels[i];return cap(h.offset+edit.trim[i],0,h.last)}
   function move(i,v){
      const h=reels[i];
      edit.trim[i]=cap(center(i)+v,0,h.last)-h.offset
   }
   function words(s,x,y,size,color=white,weight=820,align='left',font=sans,limit){
      c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.font=weight+' '+size+'px '+font;
      if(limit)c.fillText(s,x,y,limit);else c.fillText(s,x,y)
   }
   function rectangle(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
   function mark(x,y,h,label){
      c.save();c.translate(x,y);c.scale(h/34,h/34);
      for(let k=0;k<15;k++){
         const s=4+Math.pow(Math.sin(k*2.39),2)*(k===6?13:9);
         rectangle(k*7,-s,3.3,2*s,k%3?green:white)
      }
      words(label,124,0,25,white,820,'left',digits);
      c.restore()
   }
   function shade(w,h,p,k,color){
      const grd=c.createLinearGradient(0,h*p,0,h*k);
      grd.addColorStop(0,'rgba(8,14,34,0)');grd.addColorStop(1,color);rectangle(0,0,w,h,grd)
   }
   function draw(t){
      if(!ready)dimensions();
      const i=clipAt(clock,t),p=postbag[i],h=reels[i],u=t-intro-i*scene;
      const local=cap(u/scene),atEnd=t>=span-outro,atFront=t<intro;
      if(active!==i){
         rig?.hide();active=i;view=-1;
         rig=tracking(g,h.track,h.clip,{kind:'rewind',projection:true})
      }
      const nextView=atFront?3:atEnd?1:edit.eye[i]||(save.settings.soften?1:p.views[done&&local>.487?1:0]);
      if(view!==nextView){view=nextView;rig.view(nextView)}
      let pos=center(i)+h.secs*local;
      if(atFront)pos=max(0,center(0)-.7+(.7*t/intro));
      else if(atEnd)pos=min(h.clip.span,pos+1.9*(t-span+outro)/outro);
      rig.frame(pos);
      const tall=edit.tall,w=tall?1080:1920,y=tall?1920:1080;
      const bar=tall?109:70,edge=tall?63:96;
      const cover=max(w/source.width,y/source.height),dx=(w-source.width*cover)/2,dy=(y-source.height*cover)/2;
      c.save();c.scale(canvas.width/w,canvas.height/y);
      c.drawImage(source,dx,dy,w-2*dx,y-2*dy);
      if(edit.grade===1){c.globalCompositeOperation='soft-light';rectangle(0,0,w,y,'#f1a06a8a')}
      if(edit.grade===2){c.globalCompositeOperation='soft-light';rectangle(0,0,w,y,'#56bde4ad')}
      if(edit.grade===3){c.globalCompositeOperation='saturation';rectangle(0,0,w,y,'#444')}
      c.globalCompositeOperation='source-over';
      shade(w,y,.36,-.026,'rgba(7,16,40,.61)');shade(w,y,.58,.978,'rgba(8,13,34,.88)');
      if(atFront||atEnd){
         const tail=cap((t-span+outro)/outro);
         rectangle(0,0,w,y,atFront?'#0b173290':'rgba(7,17,38,'+(.656+.21*tail)+')');
         const band=w-2*edge;
         if(atFront){
            const k=ease(t/(intro*.72));
            c.save();c.translate(0,(1-k)*27);c.globalAlpha=.5+k*.5;
            const x=tall?w*.5:edge+46,b=tall?'center':'left';
            const l=tall?y*.47:y*.487;
            words('申 城 飞 索  07    /    午 夜 电 台',x,l-132,34,green,820,b,digits);
            words('银幕那头',x,l+4,tall?151:165,white,950,b,sans,band);
            words(done?'一部由七次飞行剪成的电影':'七 封 风 线 来 信    /    预 告',x,l+154,tall?44:38,gold,780,b,serif,band);
            c.restore()
         }else{
            const x=w*.5,l=y*.48;
            words(done?'片 尾 署 名':'七 封 风 线 来 信',x,l-(tall?234:155),37,green,780,'center');
            words(done?(edit.name||'七号放映员'):'银幕那头',x,l-35,tall?108:119,white,900,'center',sans,band);
            const sum=reels.reduce((a,r)=>a+r.mark,0).toFixed(2);
            words(done?'七 段 飞 行    /    '+sum+' 秒':'飞过七条风线，剪一部自己的电影。',x,l+(tall?119:96),tall?39:35,gold,850,'center',digits,band);
            if(done){
               words('配 乐    '+soundtrack()+'      ·      申 城  07',x,l+(tall?213:173),tall?33:30,white,730,'center',digits,band);
               if(borrowed)words('其中 '+borrowed+' 幕使用来信镜头',x,l+(tall?296:238),30,white,700,'center')
            }
         }
      }else{
         const baseline=y-bar-(tall?158:127);
         if(!done||edit.words){
             const l=done?(local<.487?p.one:p.two):p.name;
             const dy=done?10*(1-ease(local*14)):0;
             c.save();c.shadowBlur=9;c.shadowColor='#070d1fb5';c.shadowOffsetY=2;
             words(l,w/2,baseline+dy,done?(tall?52:54):68,white,880,'center',done?serif:sans,w-edge*2);
             c.restore()
         }
         if(edit.badge||!done){
            words('第 '+pad(i+1)+' 幕   /   '+p.info.sky,edge,bar+71,tall?35:29,green,850);
            words(p.info.start+'  →  '+p.info.end,edge,bar+126,tall?47:43,white,840,'left',sans,w-edge*2);
            if(done)words((h.best?'个人最佳':'来信镜头')+'     '+h.clip.span.toFixed(2)+' s',w-edge,y-bar-47,tall?32:27,gold,750,'right',digits)
         }
      }
      if(edit.badge||!done||atEnd||atFront){
         rectangle(0,0,w,bar,ink);rectangle(0,y-bar,w,bar,ink);
         mark(edge,bar/2,tall?41:35,'FM 107.7');
         words('SHANGHAI    /    07',w-edge,bar*.5,tall?30:26,gold,810,'right',digits);
         const total=w-2*edge,gap=15,seg=(total-gap*6)/7;
         for(let j=0;j<7;j++){
            const x=edge+j*(seg+gap),l=y-bar/2;
            rectangle(x,l-3,seg,6,'#36415c');
            rectangle(x,l-3,seg*cap((t-intro-j*scene)/scene),6,j===i?gold:green)
         }
      }
      const dim=atFront?.54*(1-ease(t/.42)):atEnd?.74*ease((t-span+.63)/.64):.52*(1-ease(min(u,scene-u)/.163));
      if(dim>.003){c.globalAlpha=dim;rectangle(0,0,w,y,ink)}
      c.restore();
      return {i,view:nextView,pos,local,bookend:atEnd||atFront}
   }
   function hide(){rig?.hide();rig=null;active=-1}
   return {draw,move,hide,center,dimensions,reels,clock,borrowed}
}
