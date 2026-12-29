import {broadcasts,hotline,percent,rating,pads,schedule} from './hotline';
import {$,action,ibtn,btn,icon,number,cost,ext,pad,cls,html,set,key,cap} from './design';
import {songs} from './audio';

const tints=['#6bf8d7','#ffcc60','#ff7e98'];
const {min,max,round,cos,sin,PI}=Math;
const scoreName=['空线','接通','清晰','完美','长按'];
const program=i=>songs.find(o=>o.id===broadcasts[i].track);
const item=(x,y,k,c,a)=>'<i style="--i:'+x+';--step:'+y+';--tint:'+c+'"></i>';
const clock=t=>Math.floor(t/60)+':'+pad(Math.max(0,Math.floor(t%60)));
export function switchboard(g,box,profile,handlers){
 let board=null,index=0,paused=false,stream=false,playback=0,startDelay=0,grace=0,focus=0;
 let bursts=[],results=null,elapsed=0,paintAt=0,lastFrame=0,taps=[0,0,0],lastHit=-3,word='',glint='#fff',active=true;
 const music=g.sound;
 const keyOf=k=>pads.indexOf(k);
 const close=()=>{board=null;music.endShow();active=false;handlers.close()};
 function menu(){
   let scores=profile.best,mask=hits=>hits>=600?icon('check'):'';
   let text='<header><div><small>ON AIR　 /　 0 7</small><h2>夜航热线</h2></div>'+ibtn('room:cancel','close','离开调音台')+'</header>';
   text+='<p>来电进入横线时按下对应的键，也可以直接点下方的彩色接线键。亮条要按住，双灯同时按。接通率达到 <b>60%</b> 就算完成值班。</p>';
   text+='<section class="lineChoices">';
   for(let [i,o] of broadcasts.entries()){
      let song=program(i);
      text+=action('room:onair:'+i,'<em>'+pad(i+1)+'</em><span><small>'+o.label+'　 ·　'+Math.ceil(cuesEnd(i))+' 秒</small><b>'+o.name+'</b><small>'+song.title+'　'+(i?'双线 / 长按':'单键')+'</small></span><i>'+mask(scores[i])+(scores[i]?percent(scores[i]):'开始')+'</i>'+icon('right'),'lineShow '+(i===focus?'hasFocus':''),'style="--cue:'+tints[i]+'"')
   }
   html(box,'<div class="rfCurtain"><section class="nightSheet hotlineMenu">'+text+'</section><div class="howLine">'+key('a')+key('s')+key('d')+' 依次对应左、中、右三线</div></section></div>');
 }
 const cuesEnd=i=>schedule(i).at(-1).at+1.33;
 function flash(i,k,s){
    let t=s.time;
    if(k>0){
      taps[i]=t;
      if(k!==4)for(let j=0;j<12;j++)bursts.push({t,i,angle:j*.63,s:56+43*sin(j*2.191)});
      if(k===3)g.vibrate?.(.034,.147)
    }
    if(k<=0&&word==='完美'&&t-lastHit<.02)return;
    glint=k>0?tints[i]:'#ff8589';lastHit=t;
    word=k<0?'错过':scoreName[k]
 }
 function start(i){
    index=focus=i;
    results=null;paused=false;bursts=[];lastHit=-4;taps=[-8,-8,-8];elapsed=0;grace=0;paintAt=0;
    board=hotline(i,flash);playback=0;startDelay=0;lastFrame=performance.now()*.001;
    stream=music.startShow(broadcasts[i].track);
    const columns=pads.map((a,j)=>'<button class="linkPad" data-line="'+j+'" style="--cue:'+tints[j]+'" aria-label="接通第 '+(j+1)+' 线"><i>'+icon('radio')+'</i><b>'+a.toUpperCase()+'</b><em>'+['一','二','三'][j]+'线</em></button>').join('');
    html(box,'<div class="consoleGame"><header class="lineHead"><div><small>'+program(i).title+'　/　'+broadcasts[i].label+'</small><b>'+broadcasts[i].name+'</b></div><span id="lineClock"></span><div class="linePct"><em>接通率</em><b id="linePoints">0%</b></div>'+ibtn('room:break','pause','暂停  Esc')+'</header><main class="lineField"><canvas id="phoneWire"></canvas><div class="linkKeys">'+columns+'</div></main><div id="lineOverlay"></div></div>');
    for(let b of box.querySelectorAll('.linkPad')){
       let j=+b.dataset.line;
       b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);handle(j,true)};
       b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>handle(j,false)
    }
    render()
 }
 function handle(i,down){
    if(!board||paused||grace>0||i<0)return;
    let prev=board.s.time,a=stream?music.head():null;
    let now=a==null?prev+min(.072,max(0,performance.now()*.001-lastFrame)):a;
    board.input(i,down,min(prev+.135,now))
 }
 function finish(){
    let s=board.s;
    music.endShow();
    const before=profile.best[index],pass=s.score>=600;
    let earned=pass?round(broadcasts[index].prize*(before<600?1:.226)*(s.score>=930?1.319:1)):0;
    let xp=pass?round(earned*.269):0;
    profile.rounds++;profile.played[index]++;profile.best[index]=Math.max(s.score,before);
    handlers.progress(earned,xp);
    board=null;results=s;paused=false;
    let title=rating(s.score);
    let stats=[['完美',s.perfect],['已接通',s.hit+' / '+s.count],['最高连击',s.high],['漏接',s.miss]];
    html(box,'<div class="rfCurtain"><div class="nightSheet airResult"><small>节目结束　 /　 '+broadcasts[index].name+'</small><div class="lineTitle"><h2>'+title+'</h2><b>'+percent(s.score)+'</b></div><div class="airReadout">'+stats.map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('')+'</div><p>'+(pass?'谢谢你陪这座城市值了一个夜班。 '+cost(earned)+'　+'+xp+' XP':'接通率达到 60% 就能完成值班。试着让来电正好落在横线上。')+(s.score>before?'　<b>新纪录</b>':'')+'</p><div class="airActions">'+btn('room:cancel','回到电台',pass?'main':'')+btn('room:onair:'+index,'再播一遍',pass?'':'main')+btn('room:lineMenu','换个节目')+'</div></div></div>')
 }
 function pause(value){
    if(!board||value===paused)return;
    paused=!!value;
    music.pauseShow(paused);
    if(paused){
       html('lineOverlay','<div class="rfCurtain"><div class="nightSheet pauseAir"><small>暂 停　 /　 ON HOLD</small><h2>稍等，正在接线</h2><div class="airActions">'+btn('room:continueAir','继续值班','main')+btn('room:onair:'+index,'重新开始')+btn('room:lineMenu','选节目')+'</div></div></div>')
    }else{
       for(let i=0;i<3;i++)board.s.pressed[i]=false;
       // Give an interrupted sustain its tail without latching the key down.
       html('lineOverlay','');lastFrame=performance.now()*.001;
    }
 }
 function render(){
    let {s}=board;
    const t=s.time,cv=$('phoneWire'),l=s.rule.lead;
    if(!cv)return;
    let W=cv.clientWidth,H=cv.clientHeight,d=min(devicePixelRatio,2);
    if(!W||!H)return;
    if(cv.width!==round(W*d)||cv.height!==round(H*d)){cv.width=round(W*d);cv.height=round(H*d)}
    const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);
    let line=H*.837,step=W/3,size=cap(H*.046,11,22),yOf=a=>line-(a-t)/l*line;
    const rect=(x,y,w,h,col,alpha=1,r=0)=>{
       c.fillStyle=col;c.globalAlpha=alpha;
       if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)
    };
    const label=(x,y,s,h,col,v=1)=>{
       c.globalAlpha=v;c.font='900 '+h+'px -apple-system, "PingFang SC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y)
    };
    let i=0;
    for(let b of box.querySelectorAll('.linkPad')){
       const on=s.pressed[i],col=tints[i],x=step*i;
       cls(b,'on',on||t-taps[i]<.111);
       rect(x+1,0,step-2,H,col,.039+(on?.12:0));
       rect(x+1,0,1,H,col,.166);
       rect(x+step*.499,0,1,H,col,.084);
       rect(x+4,line-size*.851,step-8,size*1.702,col,on?.54:.15,7);
       rect(x+6,line-1.7,step-12,3.4,col,.827);
       if(t-taps[i]<.289)rect(x+2,line-size*1.2,step-4,size*2.4,'white',.294*(1-(t-taps[i])/.289),13);
       i++
    }
    const active=s.list.filter(o=>!o.mark&&t>o.at-l-.31);
    for(let o of active){
       const x=step*(.5+o.id),w=step*.749,y=o.hold?line:yOf(o.at),col=tints[o.id];
       if(o.len){
          let yt=yOf(o.at+o.len);
          rect(x-w*.154,yt,.308*w,max(.3,y-yt),col,.498,6);
          rect(x-2,yt,4,max(.3,y-yt),col,.931);
          rect(x-w*.266,yt-size*.258,w*.532,size*.539,'#fcffe6',.841,7)
       }
       rect(x-w*.5,y-size*.5,w,size,col,1,6);
       rect(x-w*.5+3,y-size*.486,w-6,3,'#f9ffe9',.72,4);
       if(o.len)label(x,y+1,'按住',max(9,size*.538),'#202039');
       else rect(x-w*.196,y-1,w*.392,2,'#28274a',.728)
    }
    bursts=bursts.filter(o=>t-o.t<.48);
    for(let p of bursts){
       let f=(t-p.t)/.48,r=(1-Math.pow(1-f,3))*p.s;
       rect(step*(p.i+.5)+cos(p.angle)*r,line+sin(p.angle)*r-61*f,4.3,4.3,tints[p.i],1-f,2)
    }
    if(t<1.925){
       let a=Math.round(2.68-t);
       label(W/2,H*.309,stream?'直播即将开始':'跟着亮灯接线',min(W*.048,25),ivory());
       label(W/2,H*.461,a,min(W*.161,79),'#ffda63');
    }else{
       let strength=cap(1-(t-lastHit)*1.61);
       if(s.combo>1)label(W/2,H*.229,'× '+s.combo,max(19,size*1.71),'#fff1c4',.927);
       if(strength>0)label(W/2,H*.395-12*(1-strength),word,max(20,size*1.43),glint,strength);
    }
    rect(0,0,W,3,'#dbe7fc',.17);
    rect(0,0,W*cap(t/s.until),3,tints[index]);
    set('linePoints',percent(s.score));set('lineClock',clock(max(0,Math.ceil(s.until-t))))
 }
 function tick(dt){
    if(!board||paused)return;
    lastFrame=performance.now()*.001;
    let a=stream?music.head():null;
    if(stream&&a!==null){
       if(a<=board.s.time+.0001)startDelay+=dt;else startDelay=0;
       if(startDelay>1.34){stream=false;a=null;music.endShow()}
    }else if(a===null&&stream){stream=false;music.endShow()}
    elapsed=a===null?Math.max(elapsed,board.s.time)+dt:a;
    board.tick(elapsed);render();if(board.s.ended)finish()
 }
 function act(b,c){
   if(b==='cancel')close();
   else if(b==='onair')start(Number(c));
   else if(b==='break')pause(true);
   else if(b==='continueAir')pause(false);
   else if(b==='lineMenu'){board=null;results=null;paused=false;music.endShow();menu()}
 }
 function keydown(k,repeat){
    let i=keyOf(k);
    if(!board){
       if(!repeat){
          if(k==='esc'||k==='back'){close();return true}
          if(k===' '||k==='enter'){if(results?.score>=600)close();else start(focus);return true}
          if(!results&&'wasd'.includes(k)){focus=(focus+('wa'.includes(k)?2:1))%3;menu();return true}
          if(!results&&'123'.includes(k)){start(Number(k)-1);return true}
       }
       return false
    }
    if(repeat)return true;
    if(k==='esc'||k==='back'||k===' '||k==='enter')pause(!paused);
    else if(i>=0)handle(i,true);
    return true
 }
 const ivory=()=>'#fff4cc';
 menu();
 return {act,key:keydown,tick,release(k){let i=keyOf(k);if(i>=0)handle(i,false)},hide(){music.endShow();active=false},pause, get board(){return board},get active(){return active}}
}
