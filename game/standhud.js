import {$,set,cls} from './design';
import {standTime} from './wheelstand';

export function standHUD(g){
   const meter=document.createElement('div');
   meter.hidden=true;meter.id='stand77';
   meter.innerHTML='<div><strong></strong><small></small></div><i><b></b><em></em></i>';
   $('hud').append(meter);
   const call=meter.querySelector('strong'),value=meter.querySelector('small');
   const zone=meter.querySelector('b'),mark=meter.querySelector('em');
   return ()=>{
      const s=g.wheelie.s,enabled=g.wheelie.can();
      const shown=!!(enabled&&(s.started||s.flash>0||s.slow));
      if(meter.hidden===shown)meter.hidden=!shown;
      if(!shown)return;
      const active=s.started,hot=s.hot||s.pulse>.113;
      const {touch}=g.book.save.settings;
      const tap=touch&&!g.controls().pad;
      const launch=g.controls().pad?'Y':touch?'弹射':'E';
      cls(meter,'gold77',hot);cls(meter,'miss77',s.miss||!s.started&&!hot&&!s.slow);
      cls(meter,'lens77',g.angleMode===1||g.angleMode===2);
      cls(meter,'finish77',!active);
      set(call,s.slow?(tap?'自动起步':'保持油门'):!active?s.call:s.hot?tap?'点冲刺 / 弹射':'松手冲刺  /  '+launch+' 起飞':s.miss?'晚了一拍':'抬轮 · 等金区');
      set(value,active?Math.round(57.2958*s.lift)+'°':hot?(s.paid?'+'+s.paid+'%':'MAX'):'M 77');
      zone.style.left=(s.low*100)+'%';
      zone.style.width=((s.high-s.low)*100)+'%';
      mark.style.left=Math.min(100,s.age*100/standTime)+'%'
   }
}
