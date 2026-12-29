import {icon,action,pad,len,number,btn} from './design';
import {pageOf} from './petalletters';
import {countBits} from './petalvault';
import {chapters,nextPetal,petalWins,blossomName} from './petalbook';
import {stamp} from './petalprint';

function note(m,v){
    const kind=v.pattern[m.k-1],type=blossomName(kind);
    if(m.late)return type+'踩晚了，白线进金色就起跳';
    if(!m.hit){
       if(kind==='l'&&!m.low)return '低花要压低起跳的弧线';
       if(kind==='h'&&m.low)return '高花要松开前进键再跳';
       if(kind==='b'&&!m.flipped)return '翻花需要在起跳后马上翻身';
       return '偏离花心，等金边靠近再跳'
    }
    if(!m.hot)return type+'已穿过，再等一瞬就到金色';
    return (m.flipped?'翻身':m.cut?'抢索':m.low?'低跃':'高跃')+'，金色起跳'+(m.other?'，拿到花笺':'')
}
function bead(m,s,open){
    const type=s.v.pattern[m.k-1];
    const label='第 '+m.k+' 跃　'+note(m,s.v);
    const tag=m.hit?type==='b'?'✧':type==='l'?'↓':type==='h'?'↑':'•':'×';
    const title='title="'+label+'" aria-label="'+label+'，查看这一跳"';
    return action('petalJump:'+(m.k-1),'<i>'+tag+'</i><span>'+pad(m.k)+'</span>',
          'pfBeat '+(m.hit?m.hot?'orange':'green':'red')+(m.other?' extra':''),title+(open?'':' disabled'))
}
const stat=(n,tag)=>'<div><b>'+n+'</b><small>'+tag+'</small></div>';
export function scorePetal(g,data){
   const {step,cash,xp,medal,run,value}=data,{petal:s,plaque:a}=step,{v}=s;
   const save=g.book.save,page=pageOf(save,v),next=nextPetal(save,v.index);
   const end=petalWins(save)===24,alias='petal:'+v.index;
   const clock=s.arrival.toFixed(2)+' s',n=v.count,got=countBits(a.newBits);
   const problem=s.marks.find(m=>!m.hit)||s.marks.find(m=>!m.hot);
   const streak=problem?'第 '+problem.k+' 跃　'+note(problem,v):s.wins?'花心全中，点跃全金。这一季的风追不上你。':'花心全中。起跳后抢索，可以更早抵达下一站。';
   const events=[a.complete?'花笺册终章已展开':a.earned&&chapters[v.chapter][0]+'季完赛',...a.wings.map(i=>'新飞翼　'+(i===27?'玉兰初绽':'花信风')),a.launched&&(a.lastRecord?'用时刷新':'首条手动纪录'),a.update&&'首次夺魁',got&&'新花笺 × '+got].filter(Boolean);
   const title=run.assist?'示范完成':a.perfect?'满贯夺魁':s.wins?'率先冲线':a.sweep?'满载而归':'顺利抵达';
   const medalWord=['完赛','铜牌','银牌','金牌'][medal];
   const continueBtn=a.complete?btn(alias+':final','翻开终章','main'):
       run.assist?btn('retry:full','亲自试试','main'):end?btn(alias+':toc','查看花笺册','main'):
           btn('play:'+next.id,'下一站　'+next.flower,'main');
   const buttons=continueBtn+(!run.assist||a.complete?btn('retry:full','重跑'):'')+
      (step.film?btn('replay:now','回放'):'')+btn(alias,'选关')+btn('leave','回到城市');
   return '<section class="pfBill"><div class="pfBillHead"><img alt="" draggable="false" src="'+stamp(v.index)+'"><div><small>花信赛　/　'+pad(v.index+1)+'　'+v.name+'</small>'+
      '<h1>'+title+'</h1><p>'+v.place+'　'+len(v.total)+'</p></div><strong>'+value+'<small>分 · '+medalWord+'</small></strong></div>'+
      '<div class="pfBillBody"><div class="pfMeasure">'+stat(clock,(s.wins?'领先 ':'落后 ')+Math.abs(s.delta).toFixed(2)+' 秒')+
      stat(s.hits+' / '+n,'穿过花心')+stat(s.gold,'金色起跳')+stat(s.best,'最长连金')+stat(s.flips+' / '+s.cuts,'翻身 / 抢索')+'</div>'+
      '<div class="pfStrip">'+s.marks.map(m=>bead(m,s,!!step.film)).join('')+'</div><div class="pfAdvice">'+streak+
      (step.film?'<span>'+icon('play')+' 点序号看慢放</span>':'')+'</div>'+
      action(alias+':mail','<div>'+icon('letter')+'</div><article><small>'+v.flower+'　/　'+(page.letters.length?'本场花笺 '+s.letters+' / '+page.letters.length:'十七路电车')+
      '</small><h3>'+page.title+'</h3><p>'+page.caption+'</p></article>'+icon('right'),'pfVisit')+
      '<section class="pfTakeHome"><p>'+(run.assist?'示范场最高铜牌，花笺保留。':'')+events.map(t=>'<span>'+t+'</span>').join(' · ')+'</p><b>'+icon('coin')+' '+number(cash)+'　+'+xp+' XP</b></section></div>'+
      '<div class="pfResultActions">'+buttons+'</div></section>'
}
