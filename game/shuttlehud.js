import {$,all,set} from './design';
import {kicks} from './featherball';
import {colour} from './folklore';
const {PI,abs,min,max,sin}=Math;
const dark='#101b35',cream='#fff4d6',warm='#ff805c';
export function rallyLabels(stage,s,sym){
   const cv=$('vicWatch'),g=cv.getContext('2d'),toes=all('[data-hit]');
   const thumb=document.querySelector('.vicGauge i'),zone=document.querySelector('.vicGauge span'),cross=$('vicTiming');
   const lives=Array.from($('vicFails').children);
   let w=0,h=0,scale=1,font=16,px=1;
   function fit(){
      w=innerWidth;h=innerHeight;scale=min(2.5,devicePixelRatio||1);
      cv.width=w*scale;cv.height=h*scale;
      g.setTransform(scale,0,0,scale,0,0);g.lineJoin='round';g.lineCap='round';
      font=max(12.5,min(28,h*.0241,w*.0167));px=font/16
   }
   function arc(x,y,r,c,a,b=PI*2,t=0){
      g.beginPath();g.arc(x,y,r,t,b);g.strokeStyle=c;g.lineWidth=a;g.stroke()
   }
   function banner(x,y,text,ink=cream,small=1,point=false){
      const fontSize=small*font;
      g.font='900 '+fontSize+'px "PingFang SC","Microsoft YaHei",sans-serif';
      g.textAlign='center';g.textBaseline='middle';
      let f=fontSize*.75,dx=g.measureText(text).width*.5+f*.826;
      x=max(dx+6,min(w-dx-6,x));
      g.fillStyle=dark;g.beginPath();g.roundRect(x-dx,y-f,dx*2,f*2,f*.449);g.fill();
      g.lineWidth=1.5*px;g.strokeStyle=ink;g.stroke();
      if(point){
         g.beginPath();g.moveTo(x-.45*f,y+f);g.lineTo(x,y+1.48*f);g.lineTo(x+.45*f,y+f);g.fillStyle=ink;g.fill()
      }
      g.fillStyle=ink;g.fillText(text,x,y+.023*fontSize)
   }
   function draw(){
      if(innerWidth!==w||innerHeight!==h)fit();
      g.clearRect(0,0,w,h);
      const te=s.phase==='catch',serve=s.phase==='serve',passing=s.phase==='send',hoop=!!s.hoop;
      const left=s.countdown||0,k=s.kind;
      let key=sym.kick[k]===kicks[k]?'':sym.kick[k],colourNow=colour[k];
      const [x0,y0]=stage.project(s.me.x,.05,.01),[x1,y1]=stage.project(s.target,.06,.03);
      const before=te||serve;
      const small=w<680||h<431;
      const compact=w<549;
      const stand=s.wide&&s.aid===0&&s.level>=2;
      const labelY=y0+(compact?21:25)*px;
      const [cx,cy]=stage.project(s.me.x,2.160,.02);
      const [tx,ty]=stage.project(s.target,2.383,.04);
      if(before){
         let tilt=s.me.x>s.target?-1:1;
         if(stand){
            if(abs(x0-x1)>2*font){
               g.strokeStyle='#142341';g.lineWidth=6*px;
               g.beginPath();g.moveTo(x0,labelY);g.lineTo(x1,labelY);
               g.moveTo(x1-tilt*7*px,labelY-5*px);g.lineTo(x1,labelY);g.lineTo(x1-tilt*7*px,labelY+5*px);
               g.stroke();g.lineWidth=2.7*px;g.strokeStyle=colourNow;g.stroke()
            }
            if(!s.answer)banner(cx,cy-font*.73,tilt===1?'往右 →':'← 往左',colourNow,.988,true)
         }else{
            const good=s.answer?'已抬脚':s.hot?'踢  '+key:s.aid===2?'示范':s.early?'再等等':'你';
            const hot=s.hot&&!s.answer;
            banner(cx,cy-font*.831,good,s.early?warm:hot?colourNow:cream,hot?1.39:s.early?.9:.83,true)
         }
         if(s.level>=2&&s.aid===0&&stand&&abs(tx-cx)>10*font)banner(tx,ty+font*.691,'落点',colourNow,.82,true)
      }else if(s.hush>0||s.won){
         const rise=min(1,s.age/.417);
         let info=s.phase==='down'?s.last:s.lastGate?s.last:s.perfect&&s.chain>=2?'正中 × '+s.chain:s.last;
         if(info)banner(cx,cy-(.344+1.228*rise)*font,info,s.phase==='down'||s.lastGate==='out'?warm:cream,small?.915:1,true)
      }
      if(hoop&&s.phase!=='down'&&!s.won&&!s.lastGate){
         const [x,y]=stage.project(0,s.hoop.y+.73,-.327);
         let t=small||!key?kicks[k]:kicks[k]+' · '+key;
         if(!before&&abs(s.feather.x)<.82)t=kicks[k];
         banner(x,y-font*.311,t,colourNow,small?.85:.94)
      }
      // Trace the coin end, not the feather tip, so the timing cue remains
      // legible against the illuminated glass and the pale horizon.
      let [u,v]=stage.project(s.feather.x,s.feather.y+.068,.072);
      if(before||passing){
         let pulse=.5+.5*sin(s.time*6.94);
         const size=min(19,max(7,abs(stage.project(s.feather.x+.172,s.feather.y,.072)[0]-u)))*.83;
         arc(u,v,size+1,dk(.54),4.6);
         arc(u,v,size,te&&s.hot?colourNow:'#fff9d1',1.47+pulse)
      }
      if(te&&left<.591){
         let [x,y]=stage.project(s.target+.541,.567,.062);
         let d=max(4,abs(x-x1)*.61);
         let radius=max(13*px,d),bb=radius*(1.004+max(0,left-.067)*2.331);
         const c=s.wide?warm:colourNow;
         arc(x,y,radius,dk(.56),5*px);
         arc(x,y,radius,te&&s.hot?c:cream,2.16*px);
         for(let j=0;j<4;j++){
            let a=j*PI*.5;
            arc(x,y,bb,dk(.61),5*px,a+1.18,a+.12);
            arc(x,y,bb,c,2.74*px,a+1.18,a+.12)
         }
      }
      update(te,k,left,stand,colourNow)
   }
   function dk(a){return 'rgba(13,23,44,'+a+')'}
   function update(te,k,left,stand,hue){
      let p=te?min(1,left/.945):1;
      let good=te&&s.hot,armed=!!s.answer;
      const caption=kicks[k]===sym.kick[k]?kicks[k]:kicks[k]+' · '+sym.kick[k];
      const tip=armed?'已抬脚':s.early?'太早啦':stand&&te?s.target>s.me.x?'往右跑 →':'← 往左跑':
        te?(good?'踢！':caption):s.phase==='down'?'掉了':s.hush>0?s.last:s.won?'完成！':s.phase==='serve'?'看好来球':'回传中';
      const hint=s.phase==='serve'?'准备接毽':te?armed?'等下一球':good&&!stand?caption:
        stand?'先跑进光圈':s.early?'等圆环收紧':'亮起时踢一次':s.phase==='down'?'下一球再来':'精准 '+s.precise+'　连击 '+s.row;
      set('vicSignal',tip);set('vicHint',hint);set('vicTotal',s.hits);set('vicPoints',s.tally+' 分');set('vicTip',s.level>=6?'穿环 '+s.hoops:'接力');
      for(let [i,x] of lives.entries())x.classList.toggle('faded',i>=3-s.faults);
      cross.className=good&&!stand?'goNow':stand?'shiftNow':'';
      thumb.style.left=(100-100*p)+'%';
      zone.style.width=(100*s.window/.945)+'%';
      cross.style.setProperty('--tip',stand?warm:hue);
      for(let [i,b] of toes.entries()){
         b.classList.toggle('asked',k===i);
         b.classList.toggle('now',good&&!armed&&!stand&&k===i);
         b.classList.toggle('fired',s.answer?.kind===i)
      }
   }
   return draw
}
