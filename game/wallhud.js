import {setHidden,$,style,cls,set,icon} from './design';
export const gripHint=(touch,pad)=>touch?'摇杆沿墙走 · 反蹬跳起 · 离墙下落':pad?'左摇杆沿墙走 · Y 蹬墙跳 · B 离墙':'WASD 沿墙走 · Shift + W 快爬 · 空格蹬墙 · C 离墙';
export const gripState=grip=>grip.over?'翻上楼顶':grip.move>.12?'贴墙行走':'贴墙站立';
export function wallDisplay(g){
   const el=document.createElement('div');el.id='wallRibbon';el.hidden=true;
   el.innerHTML='<div class="wrData">'+icon('wing')+'<strong id="wrLength"></strong><span id="wrTurns"></span><b id="wrPower"></b></div>'+
     '<div class="wrMeter"><i></i><s></s></div><div id="wrHow"></div>';
   $('hud').appendChild(el);
   return ()=>{
      const v=g.p?.wallRun,grip=g.p?.wallGrip;
      if(setHidden(el,!(g.onFoot&&(grip||v?.pose&&!v.paint))))return;
      const s=g.book.save.settings,pad=g.controls().pad,touch=s.touch&&!pad;
      const edge=!grip&&v.corner&&v.age>.237&&v.m>3.17;
      cls(el,'onGold',edge);
      cls(el,'gripped',grip);
      setHidden($('wrHow'),!s.captions);
      if(grip){
         const base=grip.b.bottom||0,top=grip.b.h;
         const fraction=Math.min(1,Math.max(0,(g.p.y-base)/Math.max(.01,top-base)));
         set('wrLength',gripState(grip));
         set('wrTurns','');
         set('wrPower','距楼顶 '+Math.max(0,Math.ceil(top-g.p.y))+' m');
         style(el,'wrAt',(fraction*100).toFixed(2)+'%');
         set('wrHow',grip.blockedAt!=null?'上方有遮挡 · 沿墙横移找空位':gripHint(touch,pad));
         return
      }
      set('wrLength',Math.floor(v.m)+' m');
      set('wrTurns',v.turns+' 弯');
      const d=Math.max(0,v.pose.dist-2.12),r=Math.min(1,d/14);
      let f=edge?.864:v.pose.corner?.743:.767*(1-r);
      style(el,'wrAt',(f*100).toFixed(3)+'%');
      style(el,'wrFill',String(Math.min(1,v.age/6.33)));
      set('wrHow',edge?'松开冲刺　·　金角飞跃':touch?'摇杆升降 · 松开冲刺贴墙':pad?'摇杆升降 · 松开 LS 贴墙':'W / S 升降 · 松开 Shift 贴墙');
      set('wrPower',edge?'现在松手':v.age>5.4?'即将减速':'距楼角 '+Math.ceil(Math.max(0,v.pose.dist))+' m')
   }
}


export function brushHUD(g){
   const el=document.createElement('div');
   el.id='brushBeat';el.hidden=true;
   el.innerHTML='<div id="bbWord"><b id="bbDir"></b><strong id="bbLead"></strong><span id="bbThen"></span></div><div id="bbBand"><em></em><s></s><i></i></div>'+
      '<div id="bbResult"></div>';
   $('hud').appendChild(el);
   let visible=false;
   return ()=>{
      const step=g.d.step,v=step?.paint;
      if(!v&&!visible)return;
      visible=!!v;el.hidden=!v;
      cls(document.body,'inPaint',visible);
      cls(document.body,'brushGold',!!v?.swing);
      cls(document.body,'brushExit',!!v?.finish);
      if(!v)return;
      const {touch,captions}=g.book.save.settings,pad=g.controls().pad;
      const lead=touch?'飞索':pad?'A':'空格';
      const gate=v.paint[v.pigment],b=v.bends[v.corner],now=v.position;
      const paint=gate&&(gate.pos<(b?.pos??Infinity));
      const distance=paint?gate.pos-now:b?b.start-now:0;
      const aim=gate?.lane??0;
      const track=aim?(touch||pad?'摇杆'+(aim>0?'向上':'向下'):'按住 '+(aim>0?'W':'S')):'松开回中';
      const hit=v.stain&&v.time-v.stain.t<.64,plus=v.shine&&v.time-v.shine.t<.64;
      const combo=v.combo>1?'　×'+v.combo:'';
      const clean=!!v.finish;
      cls(el,'inkDraw',!!paint);
      cls(el,'inkReady',!!step.ready);
      el.dataset.lap=v.lap;
      let dir=step.ready?'▶':clean?'✦':v.swing?'✦':paint?['↓','●','↑'][aim+1]:'◇';
      let action=paint?(aim?track:v.lane?track:'保持居中'):v.swing?'点按 '+lead:b?'准备飞索':'收笔';
      if(v.assist&&!clean)action=v.swing?'甩出飞索':paint?(aim?aim>0?'上行':'下行':'回中'):'等到金色';
      let note=v.swing?'转角撒金':(paint?'色环 ':'金星 ')+Math.max(0,Math.ceil(distance))+' m';
      if(step.ready){action=(touch?'点':'按')+' '+lead+' 出发';note='目标 53 分'}
      if(clean){action=v.prize?v.record.name:'还差 '+(53-v.score)+' 分';note=v.prize?'已点亮':'再试一次'}
      set('bbDir',dir);set('bbLead',action);set('bbThen',note);
      let u=paint?1-distance/16:b?(now-b.start+15)/22.748:1;
      el.style.setProperty('--bbAt',(Math.max(0,Math.min(1,u))*100).toFixed(2)+'%');
      let line=step.ready?(pad||touch?'摇杆升降':'W / S 升降')+'　松开回中　金星亮时点'+lead:
         clean?v.prize?v.record.quote:'对准色环，按提示甩出飞索':
         plus?(v.shine.sun?'正中金心':'金粉')+combo:hit?v.stain.hit>0?'着色'+combo:'错过色环':
         v.time-v.lost<.63?'错过金星':v.time-v.early<.357?'再晚一点':
         paint?'下一个转角点飞索':gate?'下个色环　'+['↓ 下行','● 居中','↑ 上行'][1+aim]:'最后一颗金星';
      set('bbResult',line);$('bbResult').hidden=!captions&&!clean;
      cls(el,'bbAcquired',!!(hit&&v.stain.hit>0||plus));
      if(touch)set('pspace',step.ready?'出发':'飞索')
   }
}
