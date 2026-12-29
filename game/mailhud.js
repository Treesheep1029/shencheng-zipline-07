import {$,set,cls,style} from './design';
import {kites} from './skyexpress';
const {hypot,round,min,abs,max}=Math;
export function mailHUD(g){
    const box=$('sendKite'),needle=$('sealPin');
    let current=false;
    return ()=>{
       let o=g.d.step,s=o?.cloud;
       if(!s&&!current)return;
       cls(document.body,'postFlight',s);box.hidden=!s||s.phase==='end';
       current=!!s;
       if(!s)return;
       const touch=g.book.save.settings.touch,controller=g.controls().pad;
       const key=touch?'双索':controller?'LB + RB':'1';
       let hold=s.phase==='draw',lift=s.phase==='air',rescue=s.phase==='return',land=s.phase==='catch';
       let ready=hold&&g.p.fork?.sweet,within=hold&&s.ideal?.distance<=s.ring;
       let hit=ready&&s.lock;
       let pin=s.ideal;
       let title='',desc='',rundown='';
       const tip=touch?'拖动双索键':controller?'右摇杆瞄准':'W / S 调高度';
       const aux=touch?'点辅助':controller?'十字键左':'按 T';
       let dotX=0,dotY=0;
       if(hold&&pin){
          let g1=abs(s.dx)>.02&&s.tier>1?s.dx>0?['D','右']:['A','左']:null;
          let g2=abs(s.dy)>.02&&s.tier?s.dy>0?['W','上']:['S','下']:null;
          let prompts=[g2,g1].filter(Boolean);
          dotX=pin.side/s.ring;dotY=-pin.dy/s.ring;
          let f=max(1,hypot(dotX,dotY)/1.79);dotX/=f;dotY/=f;
          let guide=prompts.map(a=>touch||controller?a[1]:a[0]).join(touch||controller?'':' + ');
          title=s.assist?'辅助对准':hit?'现在松手！':within?'等指针进金区':guide?(controller||touch?'向':'按 ')+guide+' 微调':'对准灯环';
          desc=s.assist?'继续按住 '+key+'，自动发射':hit?pin.distance<s.ring*.446?'正中风铃　·　金弦落印':'已在灯环内　·　松开发射':
               within?s.pulse>.562?'按住不放，等下一次':'保持方向，金色时松手':(controller||touch?tip:'移动红点到内圈')+'　偏差 '+round(pin.distance)+' m';
          rundown='蓄力 '+round(g.p.fork.power*100)+'%'
       }else if(lift||land){
          title=!s.canCatch?'偏离灯环':land?s.accurate&&s.isSweet?'金弦落印':'落点确认':s.accurate?'正中风铃':'准备落地';
          desc=s.canCatch?land?s.assist?'继续按住 '+key:'落稳后再次按住 '+key:'距下一只纸鸢 '+round(hypot(g.p.x-s.now.destination.x,g.p.z-s.now.destination.z))+' m':
                 abs(s.last.dy)>abs(s.last.side)?s.last.dy>0?'下次压低一点':'下次再拉高一点':s.last.side>0?'下次向左一点':'下次向右一点';
          rundown=land?s.combo+' 连中':round(s.speed*3.6)+' km/h'
       }else if(rescue){
          title='回收双索';desc='回到出发点，再试一次';rundown='计时继续'
       }else{
          title=s.blocked?'先松开 '+key:'按住 '+key+(s.assist?' 连飞':' 蓄力');
          desc=s.blocked?'落稳再拉开下一次双索':s.assist?'辅助已开，按住直到终点':!s.tier?'自动瞄准　·　金色时松手':touch||controller?tip+'　·　金区松手':s.tier===1?'W 抬高　S 压低　·　金区松手':'WASD 瞄准　·　金区松手';
          rundown=touch?(s.assist?'点手动取消':'可点辅助'):s.assist?aux+' 手动':aux+' 辅助'
       }
       set('sealName',kites[(land?s.final:s.net||s.station).model]);set('sealCmd',title);set('sealTip',desc);set('sealStatus',rundown);
       set('sealCount',s.combo>0?'×'+s.combo:kites[s.station.model].slice(-1));
       cls(box,'stringing',hold);cls(box,'dropping',lift||rescue||land);cls(box,'landed',land);
       cls(box,'locked',hold?within:s.canCatch&&(lift||land));cls(box,'go',hit||land&&s.isSweet&&s.accurate);
       cls(box,'offcourse',hold&&!within||rescue||lift&&!s.canCatch);
       style(needle,'x',dotX*23.6+'%');style(needle,'y',dotY*23.6+'%');
       style(box,'beat',(s.pulse||0)/1.016*100+'%')
    }
}
