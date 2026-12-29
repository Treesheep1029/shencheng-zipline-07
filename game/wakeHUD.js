import {$,html,icon,set,cls} from './design';
import {laneKeys,gullBridges} from './currentLine';
const {ceil,min,max}=Math;
const range=v=>min(1,max(0,v));
const ribbon='<svg viewBox="0 0 71 24" aria-hidden="true"><path fill="currentColor" d="M1 5Q20 -2 35 13Q47 -1 70 2Q51 7 36 22Q23 10 1 5Z"/><path fill="#ffd06a" d="M5 11Q17 10 31 21Q14 15 5 11M43 20L64 8L48 20Z"/></svg>';
const code=(n,m=2)=>n.toFixed(m);
export function wakeHUD(g){
   const el=document.createElement('section'),hud=$('hud');
   el.id='wake07';el.hidden=true;hud.append(el);
   el.innerHTML='<div class="wakeStub"><div class="wsTitle">'+ribbon+'<span>四桥逐浪</span><em id="wkWay"></em><strong id="wkClock"></strong></div>'+
      '<h2><b id="wkGoal"></b><i id="wkCount"></i></h2><nav id="wkPins"></nav><p id="wkHelp"></p></div>'+
      '<div class="wkPull"><div class="wkLanes"><i></i><i></i><i></i></div>'+
      '<div class="wkPush"><small id="wkMile"></small><strong id="wkPress"></strong><span id="wkRing"></span></div>'+
      '<div id="wkCue"><u></u><em></em><i></i></div></div>'+
      '<section class="wkBook"><span class="wkWing">'+ribbon+'</span><section><small id="wkAward"></small><strong id="wkHigh"></strong><span id="wkTouch"></span></section>'+
      '<p id="wkOver"></p></section>';
   const line=$('wkCue'),pips=el.querySelectorAll('.wkLanes i'),pins=$('wkPins');
   let surf=false,first=null;
   function swapButtons(active){
      if(!$('pspace'))return;
      if(active){
         set('pspace','牵引');set('pe','离开');set('pq','回岸');set('pb','跃浪');
         const pt=$('pt');
         if(pt){pt.hidden=false;cls(pt,'selected',g.p.surf?.assist);set(pt.querySelector('span'),g.p.surf?.assist?'手动':'辅助')}
      }
   }
   return ()=>{
      const r=g.onFoot&&g.p?.surf;
      if(!r&&!surf)return;
      if(!!r!==surf){
         surf=!!r;el.hidden=!surf;
         cls(document.body,'hasWake07',surf);
         if(!r){first=null;cls(document.body,'wakeSignal',false);return}
      }
      if(!r)return;
      if(first!==r){
         first=r;el.classList.remove('approach');
         set('wkWay',r.way>0?'北浦 → 南浦':'南浦 → 北浦');
         r.memento=g.book.save.gull.high[r.dir]
      }
      swapButtons(true);
      const pad=g.controls()?.pad,touch=!pad&&g.book.save.settings.touch;
      const hold=pad?'A':touch?'牵引':'空格',turn=pad||touch?'摇杆':'A / D',out=pad?'Y':touch?'离开':'E',shore=pad?'LB':touch?'回岸':'Q';
      const zone=r.zone,next=zone?zone.name+'大桥':'终点',res=r.done&&r.show>.31;
      if(touch&&$('pspace'))set('pspace',r.done?'返程':r.gold?'松手':'牵引');
      cls(el,'isGold',r.gold);cls(el,'isDock',r.ready);cls(el,'atEnd',r.done);cls(el,'isBook',res);
      cls(document.body,'wakeSignal',r.gold);
      el.dataset.gates=r.n;el.dataset.assist=r.assist?'1':'0';
      el.dataset.ready=r.ready?'1':r.done?'2':'0';
      el.dataset.lane=r.zone?r.zone.lane:0;el.dataset.where=Math.round(r.x/12.09);
      set('wkGoal',r.ready?r.origin==='resume'?'继续逐浪':'白浪鸥就绪':r.done?r.total===4?'四桥抵达':'顺江抵达':next);
      set('wkCount',r.ready&&r.memento?'最高 '+r.memento:r.score+' 分');
      set('wkClock',code(r.clock,1)+' s');
      html(pins,r.marks.map((_,j)=>{
         const i=r.way===1?j:3-j,grade=r.marks[i];
         return '<span class="lv'+grade+(zone?.i===i?' current':'')+'"><i>'+(grade>=3?'✦':grade?'✓':j+1)+'</i>'+gullBridges[i]+'</span>'
      }).join(''));
      const guide=pad?'方向键左':touch?'辅助':'T';
      const steering=r.assist?'自动选道':turn+' 换道';
      set('wkHelp',r.ready?r.assist?'自动选道中，出桥亮金时松手':steering+'　'+guide+(touch?'选道':' 辅助')+'　亮金松手':r.done?touch?'可选择返程、展翼离开或收索回岸':out+' 离开　'+shore+' 收索回岸':r.leave?'穿出桥洞后离开':r.armed?'松索成功，准备腾跃':r.toss?.perfect?'空中按住'+hold+'接索':!r.held?'按住'+hold+'重新牵引':r.exit<47?'亮金松手，立即腾跃':touch?steering+'，出桥亮金松手':steering+'　'+out+' 离开　'+shore+' 回岸');
      if(!r.done){
         let mark=r.exit<48&&zone&&r.held;
         cls(el,'approach',mark);
         const dir=zone?.lane||0,steer=r.turn;
         for(let i=0;i<3;i++){
            cls(pips[i],'pick',i-1===dir);
            cls(pips[i],'where',i-1===Math.round(r.x/12.09));
         }
         const flag=r.flash>0&&r.last&&!r.armed;
         const lane=laneKeys[dir+1]+'道';
         set('wkMile',r.ready?'准备出发':flag?(r.lastTag?'穿环　':'过桥　')+(r.lastGold?'亮金':'完成'):zone?(r.dist>.81?lane+' · '+ceil(r.dist)+' m':'出桥窗口'):'最后一跃');
         let msg=r.ready?'按住'+hold:r.armed?'起跳！':r.gold?(r.held?'松开'+hold:'按住再松开'):!r.held?'按住'+hold:flag&&r.lastGold?'金弧腾跃':!zone?'到站':r.exit<43?'准备松索':steer&&r.assist?'自动选道':steer?(steer<0?'向左换道':'向右换道'):'保持航向';
         if(r.leave)msg='即将离开';
         set('wkPress',msg);
         html('wkRing',r.gold?'✦':r.armed||flag&&r.lastGold?icon('wing'):r.ready||r.near?icon('checkin'):icon(steer<0?'left':'right'));
         if(mark){
            const t=r.exit/max(12,r.speed),value=range((1.37-t)/1.637);
            line.style.setProperty('--progress',code(value*100,1)+'%')
         }
      }else if(res){
         const v=Math.max(0,r.total);
         set('wkHigh',r.score+' 分');
         set('wkAward',v<4?'巡江记录':r.perfect===4?'全程穿金':r.record?'个人新纪录':'四桥逐浪');
         set('wkTouch','穿环 '+r.tags+' / '+v+'　腾跃 '+r.goldCount+' / '+v+'　'+code(r.seconds*.001)+' 秒');
         set('wkOver',touch?'返程再来一局　·　离开展翼　·　回岸收索':hold+' 反向再来　'+out+' 离开　'+shore+' 回岸')
      }
   }
}
