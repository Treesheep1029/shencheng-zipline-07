import {icon,action,pad,number,len} from './design';
import {minuteWins,nextMinute} from './minutechart';
import {minuteScore} from './minuteflight';
import {workshopNotes,sealNames} from './minutenotes';

const tally=(v,k)=>'<span><strong>'+v+'</strong>'+k+'</span>';
const verdict={side:'接票前先选对左右，中票不用换手。',held:'握得太久了。看到金格亮起就松手。',early:'松手太早。试试按住借时，让金格走慢一点。',late:'放索稍晚了，指针一进金格就可以松手。',far:'还没摆到票边。等上一张票入袋，就可以预先按住飞索。',loose:'错过挂索。每次接完票，记得重新按住飞索。'};
const lead=q=>q.type==='stamp'?'第 '+(q.n+1)+' 张':'第 '+(q.k+1)+' 站';
function evaluation(q){
   if(q.type==='return')return q.why==='stay'?'先抓紧飞索，接到票再回车。':q.result?'回到车顶了。等指针进金格再收索，可以多拿分。':'最后一张票过后，等指针进金格再收索回车顶。';
   if(q.type==='noflip')return '拿到星票后，空翻要在下一次挂索之前完成。';
   return verdict[q.why]||(q.lag<0?'早了 ':'晚了 ')+Math.abs(q.lag*1000).toFixed()+' 毫秒。'+(q.result===2?'正点！':'再靠近金格一点。')
}
function chips(s,tape){
   return s.marks.filter(q=>q.type==='stamp').map(q=>{
      const label=lead(q)+' · '+evaluation(q);
      return action('minuteJump:'+q.n,pad(q.n+1),'mbChip mbState'+q.result,
        'title="'+label+'" aria-label="'+label+'"'+(tape?'':' disabled'))
   }).join('')
}
export function minuteBill(g,payload,lost=false){
   const {step,run,medal,cash,xp,first,better}=payload,{minute:s}=step,{v}=s,save=g.book.save;
   const next=nextMinute(save,v.index),arrived=minuteWins(save),all=arrived===17;
   const value=minuteScore(s),tape=s.tape.length>0&&s.tape.length<2700;
   const title=lost?'下一班再试':run.assist?'领航到站':value===100?'一秒不差':all&&first?'全线到站':'顺利到站';
   const total=lost?'再接一张':sealNames[medal];
   const cue=s.marks.find(q=>q.type==='stamp'&&!q.result)||s.marks.find(q=>q.result<2&&q.type!=='land');
   const hint=lost&&!s.stamps?'先按住挂索，在金色亮起时松手。接到一张票并达到 32 分就能完赛。':
       cue?lead(cue)+'　'+evaluation(cue):run.assist?'纸燕已经带你飞过这一程。亲自来一次，冲击金牌。':'每一张铃票都踩在金格里，回车也正好赶上铃响。';
   const meta=lost?'这次旅程不会覆盖已保存的成绩。':run.assist?'辅助场最高铜牌，手动成绩优先保留。':better?first?'首张完赛凭证':'更新了个人最佳':'最高分 '+save.records[v.id]?.value;
   const follow=lost||run.assist?'retry:full':all?'minute:'+v.index+':notes':'expressRun:'+next.index;
   const label=lost?'重新出发':run.assist?'亲自试试':all?'全线回执':'下一班 · '+next.name;
   const wing=save.themes.includes(29);
   const [name,who,note]=workshopNotes[v.index];
   const alias='minute:'+v.index;
   const jump=action(alias+':'+(lost?'guide':'notes'),'<i>'+icon(lost?'book':'letter')+'</i><div><small>'+(lost?'十七路快车 · 玩法':'修理单 '+pad(v.index+1)+' / '+who)+'</small>'+
      '<b>'+(lost?'六步学会空中接力':name)+'</b><p>'+(lost?'练习换手、借时和回到行驶中的电车。':note)+'</p></div>'+icon('right'),'mbClue');
   return '<section class="mtPage mbBill"><header><div><small>十七路快车　/　'+pad(v.index+1)+'　'+v.name+
       '</small><h1>'+title+'</h1><span>'+v.place+'　·　'+len(v.meters)+'</span></div>'+
       '<div class="mbValue"><b>'+value+'</b><span>'+(run.assist&&!lost?'领航 · ':'')+total+'</span></div></header>'+
       '<article><div class="mbTally">'+tally(s.stamps+' / '+v.stamps,'已盖印')+tally(s.perfect,'正点票')+
       tally(s.stars+' / '+v.flips,'摘星')+tally(s.goldDocks+' / '+v.legs.length,'正点回车')+tally(s.best,'最长连印')+'</div>'+
       '<div class="mbNotes">'+chips(s,tape)+(tape?'<span>'+icon('play')+' 选票号看慢放</span>':'')+'</div>'+
       '<p class="mbHint">'+hint+'</p><div class="mbVisits">'+jump+action(alias+':wing',icon('wing')+
          '<b>报时燕</b><small>'+(wing?'试穿飞翼':arrived+' / 4 班')+'</small>','mbGift')+'</div>'+
       '<div class="mbEarnings"><span>'+meta+'</span><b>'+(lost?'32 分完赛':icon('coin')+' '+number(cash)+'　+'+xp+' XP')+'</b></div>'+
       '<footer>'+action(follow,label+icon('right'),'mtInk main')+
          (lost?action('expressRun:'+v.index+':demo','领航','mtFlat'):!run.assist?action('retry:full','再来','mtFlat'):'')+
          (tape?action('minuteJump:start','回放','mtFlat'):'')+action(alias,'选线','mtFlat')+action('tramFlight:'+v.legs.at(-1).j.next.i,'回到车顶','mtFlat')+'</footer></article></section>'
}
