import {$,cap,cls,html,icon,pad,set,style,timer} from './design';
import {cues,reels,needed} from './cinebook';
import {instant} from './cinedeck';
import {nearBend,remaining} from './cinedrive';
const {ceil,abs,round}=Math;
const buttonNames={a:'左移',d:'右移',q:'钩索',s:'刹车',f:'回车',b:'反光',e:'弹射',w:'油门',' ':'起跳',c:'俯身',t:'示范',v:'视角',r:'复位'};
const padNames={w:'RT',s:'LT',q:'LB',e:'Y',f:'X',b:'RB',' ':'A',a:'摇杆左',d:'摇杆右',c:'B',t:'←',v:'RS',r:''};
const touchId=k=>'pcl'+(k===' '?'jump':k);
const cover=k=>touchId(k).slice(1);
export function filmControls(btn){
    return '<div id="cutPad">'+Object.entries(buttonNames).map(([k,v])=>btn(k,v,cover(k))).join('')+'</div>'
}
const light=type=>type===2?'gold':type===1?'mint':type===-1?'red':'';
const pct=v=>(100*cap(v)).toFixed(2)+'%';
const pic=(s,letter)=>'<span class="'+s+'">'+letter+'</span>';
export function filmHUD(g){
   const el=$('cutHud');
   el.innerHTML='<div class="cutCard">'+
     '<div><strong id="cutNum"></strong><b id="cutTitle"></b><time id="cutWatch"></time></div>'+
     '<div class="cutRoll"><span id="cutStock"></span><small id="cutCases"></small><span id="cutCombo"></span></div>'+
   '</div>'+
   '<section id="cutLine"><div><label id="cutHot"></label><b id="cutHead"></b><em id="cutWait"></em></div>'+
     '<div id="cutBar"><i></i><s></s><u></u></div><p id="cutSub"></p>'+
   '</section>'+
   '<div id="cutSkates"><div id="cutFeet"></div><div id="cutReels"></div></div>'+
   '<div class="cutEdge"><div id="cutPop"></div><strong id="cutMark"></strong><b id="cutTag"></b></div>'+
   '<div class="cutAssist" id="cutAssist"></div><div id="cutManual"></div>';
   let last='',lit='',stamp='';
   const $line=$('cutLine'),$bar=$('cutBar'),$hot=$('cutHot'),$wait=$('cutWait');
   function tap(s,phase,ready,k,on,code){
       const auto=s.assist,cam=phase==='roof'||phase==='cross',key=auto?'t':k;
       const cmd=phase==='drive'?'弯钩':phase==='kick'?'钩索':code==='x'?'换索':code==='h'?'吊索':'抓拍';
       const plan=phase+' '+cmd+Number(auto)+Number(ready);
       if(plan!==last){
          last=plan;
          set(touchId('t'),auto?'接手':'示范');
          set(touchId('q'),cmd);set(touchId('b'),cam?'反光':'翻滚');
          const show=phase==='drive'?'wsaqed':phase==='kick'?'qb':phase==='loaded'?'f':cam?'adqbc ':'';
          for(let j of Object.keys(buttonNames)){
             let x=$(touchId(j));
             if(x)x.hidden=!(show+'tvr').includes(j)
          }
          $('cutPad').dataset.mode=phase;
       }
       if(lit!==key){
           if(lit)cls($(touchId(lit)),'on',false);
           if(key)cls($(touchId(key)),'on',true);
           lit=key
       }
       cls($('cutPad'),'bright',on||auto)
   }
   function draw(){
      const o=g.d.step,s=o?.take;
      const doc=document.body;
      if(el.hidden===!!s){
          el.hidden=!s;cls(doc,'shootingFilm',s);
          if(!s){
              cls(doc,'cutRoller',false);last=stamp='';
              if(lit)cls($(touchId(lit)),'on',false);lit='';
          }
      }
      if(!s)return;
      const v=s.v,r=s.r,p=s.phase,hot=!!g.controls().pad,touch=g.book.save.settings.touch&&!hot;
      const auto=s.assist,wait=!!o.ready;
      const driver=p==='drive',deck=p==='roof',cross=p==='cross';
      const line=deck||cross,rolling=driver&&!wait;
      const label=k=>touch?buttonNames[k]:hot?padNames[k]:k===' '?'空格':k.toUpperCase();
      const bind=(k,b)=>!label(k)?'':'<kbd>'+label(k)+'</kbd>'+b;
      const turn=g.turns.s;
      cls(doc,'cutRoller',rolling);
      if(stamp!==v.id){
         stamp=v.id;style(el,'chapter',reels[v.part][2]);set('cutNum',(v.second?'R':'')+pad(v.slot+1));set('cutTitle',v.name)
      }
      set('cutWatch',timer(o.left,false));
      cls($('cutWatch'),'red',o.left<=15);
      set('cutStock','片盒  '+s.k+' / '+v.size);
      html('cutCases',Array.from({length:v.size},(_,i)=>'<i class="'+(s.k>i?'full':s.k===i?'now':'')+'"></i>').join(''));
      html('cutCombo',icon('bolt')+' × '+s.chain);
      const gain=s.keep>0&&(!deck||!r.ok||s.tint<0);
      const pop=$('cutPop');pop.hidden=!gain||p==='done'||p==='loaded';
      if(gain){set(pop,s.note);pop.className=light(s.tint)}
      let key='',name='',time='',sub='',color='',now=false,x=-1,a=0,b=1;
      let mark='',tag='',extra='',code='';
      const bar=(t,min=1,max=1)=>{x=t;a=min;b=max};
      if(wait){
          key='w';name=s.resumed?'按住油门续拍':'按住油门开机';color='gold';now=true;
          sub='搭档帮你转弯，追近再按 '+label('e')+(touch?'':' 弹射');
          mark=v.place;tag=(v.second?'返场  ·  ':'')+'第 '+(v.part+1)+' 卷  /  '+reels[v.part][0];
          extra=bind('e','弹射')+bind('q','钩上车顶')+bind('f','回到座驾')
      }else if(driver){
          if(s.want){
             key='e';name='弹射上车';now=true;color='gold';time=round(s.gap)+' m';
             sub='离开座驾后按 '+label('q')+(touch?'':' 抓住金环');
             if(s.heat<1.274)bar(1-s.heat/1.274)
          }else if(turn){
             key=turn.gold?'':'q';name=turn.gold?'金弧加速':turn.sweet?'再按一次':'等到金色';
             now=turn.sweet;color=now||turn.gold?'gold':'mint';
             bar(turn.flow,.375,.96);
             sub=turn.gold?'松开转向，保持油门':'在金色区间补一钩，加速出弯'
          }else if(nearBend(s)&&s.seatSpeed>6){
             key='q';name=s.corner.dir>0?'右弯挂索':'左弯挂索';time=ceil(s.corner.lead)+' m';
             sub='选做动作，按住油门也能过弯';
             color='gold';now=true
          }else{
             key='w';name=s.seatSpeed<4?'按住油门':'追上摄影车';
             const distance=ceil(remaining(s));
             time=distance>0?distance+' m':'';
             let token=s.props.find(f=>!f.done&&f.u>s.seat.u-1&&f.u<s.seat.u+55);
             sub=token&&(v.part||v.second)?(token.type==='gate'?'避开红灯架':token.side<0?'左移接片，避开红灯架':'右边接片，避开红灯架'):s.busy?'保持油门，过弯后弹射':distance>28?'跟着路面箭头，收集蓝色片盘':distance>0?'准备按 '+label('e')+(touch?'':' 弹射'):'再靠近一点，等到金环亮起';
             bar(1-remaining(s)/v.runs[s.k],.975,1)
          }
          mark=round(Math.max(0,s.seatSpeed)*3.6)+' km/h';tag='蓝片  '+pad(s.tokens)+'   /   金弧  '+pad(s.bonus);
          extra=bind('w','油门')+bind('a','')+bind('d','变道')+bind('q','转弯')+bind('e','弹射')
      }else if(p==='kick'){
          key='q';name='钩上车顶';now=s.timer>=.149;color='gold';
          const limit=g.spring.active?.low?.833:1.393;
          bar(s.timer/limit,.152/limit,1);
          sub=now?'对准完成，立刻出手':'空中按一次，抓住猫眼金环';
          time=((limit-s.timer)/.446).toFixed(1)+' s';
          mark='慢镜';tag='升空  /  锁定机位';
          extra=bind('b','翻滚加分')+bind('q','挂索')
      }else if(p==='zip'){
          name='飞向机位';sub=v.advice;
          bar(s.timer/(s.targeting?.path.span||.72));
          color='mint';mark='第 '+(s.k+1)+' 镜';tag='抵达后看上方指令'
      }else if(line){
          const script=v.script[s.k];
          code=r.code;
          const clip=cues[code];
          const want=r.wanted;
          const tm=r.at-r.t,lane=want!=null,frame=instant(code),jump=code==='j';
          const next=script[r.n+1];
          const need=needed(v,script.length);
          mark='入画  '+r.hits+' / '+need;tag=r.hits>=need?'已达标  ·  多接多加分':'本镜共 '+script.length+' 格';
          key=clip[2];name=clip[0];color='mint';
          const part='第 '+(1+r.n)+' 格';
          time=part;
          if(lane){
              const gap=want-r.lane;
              key=gap>0?'d':gap<0?'a':'';
              name=gap===0?'保持位置':clip[0];
              color=gap===0?'gold':'mint';now=!!gap;
              sub=gap?(abs(gap)>1?'按住连移两格':'轻点换一格，站在金线上'):'等片盘到脚边，不用再按';
              bar(1-tm/r.at,.927,1)
          }else if(code==='h'){
              now=true;color='gold';
              name=r.suspended?'继续按住':'按住吊索';
              sub=r.suspended?'越过高墙后自动落地':'让无人机吊你越过高墙';
              bar(r.t/r.at,.772,1)
          }else{
              let begin=frame?r.window:jump?.532:.417,end=frame?-.101:jump?.079:.055;
              const target=r.at+.13;
              bar(r.t/target,(r.at-begin)/target,(r.at-end)/target);
              now=tm<=begin&&tm>=end;color=now?'gold':'mint';
              sub=now?(code==='d'?'按住，直到灯架通过':'现在按，正好赶上'):tm<end?'镜头经过':'等白线进入金色区域';
              if(!frame&&(jump?r.y>.177:r.duck>.441))sub=jump?'腾空中':'继续俯身';
          }
          if(r.ok||cross){
             name=cross?'飞向对车':s.note||'接片成功';key='';color=r.ok===2?'gold':r.ok<0?'red':'mint';
             sub=next?'接下来  ·  '+cues[next][0]:'最后一格';now=false
          }
          const tiles=Array.from({length:3},(_,i)=>'<b class="'+(i-1===want?'target ':'')+(r.lane===i-1?'feet':'')+'"></b>');
          html('cutFeet',tiles.join(''));
          html('cutReels',Array.from(script,(c,i)=>pic(i<r.n?'used':r.n===i?'now':'',cues[c][1])).join(''));
          extra=bind('a','')+bind('d','换位')+(v.index>=2?bind(' ','起跳'):'')+(v.index>=3?bind('c','俯身'):'')+(v.index>=4?bind('q',v.second?'抓拍 / 换索 / 吊索':'抓拍 / 换索'):'')+(v.index>=5?bind('b','反光'):'')
      }else if(p==='loaded'){
          key='f';now=true;color=s.got?'gold':'red';name=s.got?'带片回车':'回车补拍';
          time=ceil((3.718-s.timer)/.823)+' s';if(s.timer>=3.718)time='';
          bar(1-s.timer/3.718);
          sub=s.got?'按下立即回车，也可等待自动回收':'命中 '+r.hits+' 格，还差 '+(needed(v,r.total)-r.hits)+' 格';
          mark=s.got?'收片':'补拍';tag='已收齐的片盒会保留'
      }else if(p==='home'){
          name='收索回车';sub=s.got?'准备接回油门':'返回同一镜，重新拍摄';color='mint';
          bar(s.timer/.638)
      }else{
          name='杀青';sub='全部片盒已收齐';color='gold';mark=s.score+' 分';tag='本场最佳连击 × '+s.bestChain
      }
      $line.className=color+(now?' hit':'');
      $hot.hidden=!key;
      set($hot,touch&&key?(key==='q'?driver?'弯钩':p==='kick'?'钩索':code==='x'?'换索':code==='h'?'吊索':'抓拍':buttonNames[key]):key?label(key):'');
      set('cutHead',name);set($wait,time);$wait.hidden=!time;set('cutSub',sub);$('cutSub').hidden=!sub;
      $bar.hidden=x<0;
      if(x>=0){style($bar,'x',pct(x));style($bar,'a',pct(a));style($bar,'b',pct(b))}
      $('cutSkates').hidden=!line;
      cls(el,'hasReels',line);cls(el,'hasSlate',wait);cls(el,'inTransit',p==='zip'||cross||p==='home');
      set('cutMark',mark);set('cutTag',tag);
      const demo=$('cutAssist');
      demo.hidden=!auto&&!g.d.run?.assist;
      if(!demo.hidden)set(demo,(auto?'示范中　'+(touch?'点接手':label('t')+' 接手'):'本场用过示范')+'　·　上限铜牌');
      const controls=$('cutManual');
      controls.hidden=touch||!g.book.save.settings.captions||p==='done';
      if(!controls.hidden)html(controls,extra+(auto?'':bind('t','示范'))+bind('v','远近')+(!hot&&!wait?bind('r','复位'):''));
      if(g.book.save.settings.touch)tap(s,p,wait,key,now,code)
   }
   return draw
}
