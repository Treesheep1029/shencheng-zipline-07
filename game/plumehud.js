import {$,set,cls} from './design';
import {holdTime} from './pointlaunch';
import {clamp} from './scenery';

export function plumeHUD(g){
   const q=document.createElement('div');
   q.id='plumeMark';q.hidden=true;
   q.innerHTML='<span><kbd></kbd><b></b></span><i><u></u></i>';
   $('hud').appendChild(q);
   const tag=q.querySelector('kbd'),title=q.querySelector('b'),tick=q.querySelector('u'),bands=q.querySelector('i');
   const config=g.book.save.settings;
   let last=null,width=0,height=0,on=false,side=0;
   return ()=>{
      const s=g.onFoot&&g.p.pounce;
      const engage=!!s&&s.state!==2;
      if(!engage&&!on&&q.hidden)return;
      const inRange=engage&&s.ready,lit=inRange&&(s.loaded?s.perfect:s.remaining<=s.gold&&s.remaining>=-.072);
      const button=$('pspace');
      if(config.touch&&button){
         cls(button,'plumeReady',inRange);cls(button,'plumeGold',lit);
         if(inRange)set(button,s.loaded?'踏出':'点跃');
         else if(on)set(button,g.fly.longMode?'长索':'飞索')
      }
      on=!!inRange;
      q.hidden=!config.guidance||!engage&&!(s&&s.t<.163);
      if(q.hidden){last=null;return}
      const finish=s.loaded;
      const active=finish?s.perfect:lit,dir=s.bias||s.side;
      const wide=innerWidth>559&&innerHeight>414;
      if(s!==last||width!==innerWidth||height!==innerHeight||side!==dir){
         width=innerWidth;height=innerHeight;last=s;side=dir;
         const extent=Math.min(.5*width-(wide?79:53),Math.max(wide?125:89,height*.237));
         q.style.left=(width*.5+dir*extent)+'px';
         q.style.top=clamp(height*.42,Math.min(148,height*.427),.56*height)+'px';
         const total=Math.min(s.span,.819)+holdTime;
         const pc=v=>(100*(1-(v+holdTime)/total)).toFixed(2)+'%';
         bands.style.setProperty('--ready',pc(s.window));
         bands.style.setProperty('--gold',pc(s.gold));
         bands.style.setProperty('--end',pc(-.072))
      }
      const key=config.touch?'飞索':g.controls().pad?'A':'空格';
      set(tag,finish?'✓':key);
      set(title,finish?active?'金弧点跃':'屋脊点跃':!inRange?'等亮灯':lit?'金弧点跃':'点跃');
      cls(q,'open',inRange||finish);cls(q,'lit',active);cls(q,'locked',finish);
      const ptr=clamp(1-(s.remaining+holdTime)/(Math.min(s.span,.819)+holdTime),0,1);
      tick.style.left=(ptr*100).toFixed(2)+'%';
      q.style.opacity=String(!s.state?clamp((s.span-s.remaining)*16,0,1):s.state===1?1:clamp(1-s.t*6.25,0,1))
   }
}
