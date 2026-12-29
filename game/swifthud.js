import {setHidden,$,icon,set,cls,html} from './design';
import {ribbons} from './swiftbook';
const input={
 ' ':['空格','长索','A'],w:['W','收短','RT'],s:['S','放长','LT'],b:['B','翻滚','RB'],
 d:['D','摇杆右','摇杆右'],shift:['Shift','冲刺','LS'],r:['R','重试','重试'],t:['T','示范','←']
};
function hints(v){
   switch(v.style){
      case 'reel':return ['w'];
      case 'pay':case 'skim':case 'porpoise':return ['s'];
      case 'right':return ['d'];
      case 'burst':return ['shift'];
      case 'rush':return ['s','shift'];
      default:return []
   }
}
export function firstTip(g,v,after=false){
   const mode=g.book.save.settings.touch?1:g.controls().pad?2:0;
   let key=k=>input[k][mode];
   if(mode===1&&v.style==='rush')return '长索 + 冲刺放长';
   if(after&&(v.style==='porpoise'||v.style==='flip'))return key('b');
   return [' ',...hints(v)].map(key).join(' + ')
}
export function swiftHelp(g,s){
   if(s.done)return s.won?s.detail:'再试一次';
   if(!s.started)return (s.assist?'示范即将开始':'按住 '+firstTip(g,s.v))+'　·　'+s.v.goal;
   const v=s.v,m=v.style,p=g.p;
   if(s.n>=v.count){
      if(m==='porpoise'&&!s.under)return '准备出桥后翻滚';
      if((m==='porpoise'||m==='flip')&&!s.stunt)return p.trick?'翻滚中':g.book.save.settings.touch?'腾空，轻点翻滚':'腾空，按 '+firstTip(g,v,true)+' 翻滚';
      return s.peak?'好时机！穿过圆心。':'穿过前方的光圈'
   }
   if(v.count>1)return '金色松手 '+s.peak+' / '+v.count+'　腾空后马上再挂';
   if(s.window)return '现在松开长索！';
   if(m==='reel')return '收短长索，等金光亮起';
   if(m==='pay')return '放长飞索，越过花瓣';
   if(m==='wall'&&!s.kicks)return '继续按住，碰墙后回弹';
   if(m==='back'&&s.passed<2)return '别松手，等第二次金光';
   if(s.v.set===1)return '放长飞索，低空亮金松手';
   if(m==='right'&&s.turn>.419)return '松开方向，等飞索亮金';
   return '继续按住，等飞索变金'
}
function cue(g,s){
   const h=g.fly.hook,p=g.p,v=s.v,m=v.style,pre=firstTip(g,v);
   const cast=input[' '][g.book.save.settings.touch?1:g.controls().pad?2:0];
   if(s.done)return s.error?['','再来一次','repeat',3]:[s.grade+' 分',s.peak?'金燕归巢':'穿越成功','check',2];
   if(!s.started)return [pre,'按住起飞','wing',0];
   if(s.n>=v.count){
      if(m==='porpoise'&&!s.under)return ['','穿过桥洞','sea',1];
      if(m==='flip'||m==='porpoise'){
         if(!s.stunt&&!p.trick)return [input.b[g.book.save.settings.touch?1:g.controls().pad?2:0],'翻滚','repeat',2];
         return ['','空中翻身','repeat',1]
      }
      return [s.peak?'完美':'','飞向圆心','arrow',s.peak?2:1]
   }
   if(!h)return [cast,s.n?'接下一根':'按住','wing',1];
   if(s.window)return [cast,'现在松手','bolt',2];
   if(m==='back'&&h.passes<2)return [cast,h.passes?'继续回摆':'等第二次','repeat',1];
   if(m==='wall'&&!s.kicks)return [cast,s.wrap?'蹬墙回摆':'保持挂索','repeat',1];
   if(m==='right')return s.t<.439?[pre,'向右偏','right',1]:[cast,'松开方向','wing',1];
   if(m==='pay')return [pre,'压低高度','down',1];
   if(m==='reel')return [pre,'持续收短','up',1];
   if(v.set===1)return [m==='rush'&&s.boost&&!g.book.save.settings.touch?firstTip(g,{style:'skim'}):pre,'持续放长','sea',1];
   if(m==='burst'&&!s.boost)return [pre,'脉冲冲刺','bolt',1];
   return [cast,'继续按住','wing',1]
}
export function swiftHUD(g){
   let node=document.createElement('div'),prev=null;
   node.id='swiftCue';node.hidden=true;
   $('hud').appendChild(node);
   node.innerHTML='<div class="swSteps"></div><div class="swBar"><span></span><b></b><strong></strong></div>';
   let [steps,bar]=node.children;
   return ()=>{
      let s=g.d.step?.swift;
      if(s!==prev){
         prev=s;
         cls(document.body,'atSwift',!!s);
         const trim=$('pwingtrim'),tap=s?hints(s.v).filter(k=>k!=='d'):[];
         cls(document.body,'swTrim',!!tap.length);
         if(trim){
            trim.dataset.trim=tap.join('+');
            set(trim,tap.length>1?'冲刺放长':tap.length?input[tap[0]][1]:'')
         }
         if(s) {
            node.style.setProperty('--swColor',ribbons[s.v.set][3]);
            cls(document.body,'swTrick',['flip','porpoise'].includes(s.v.style));
         }
      }
      setHidden(node,!s);
      if(!s)return;
      const [key,text,ico,tone]=cue(g,s);
      node.className='feather'+tone;
      html(bar.children[0],icon(ico));
      set(bar.children[1],key);bar.children[1].hidden=!key;
      set(bar.children[2],text);
      cls(document.body,'swGold',tone===2&&s.n<s.v.count);
      let dots=s.v.count>1?Array.from({length:s.v.count},(_,i)=>'<i class="'+(s.n>i?s.marks[i]?'gold':'dim':s.n===i?'next':'')+'"></i>').join(''):'';
      html(steps,(s.assist?'<b>示范</b>':'')+dots);steps.hidden=!dots&&!s.assist
   }
}
