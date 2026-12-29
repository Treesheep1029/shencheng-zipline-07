import {action,icon,pad,timer,number} from './design';
import {basketWins,basketGold,nextBasket} from './basketlane';
import {thanks07,cloth07} from './baskettales';
import {creelIcon} from './baskethud';
export function basketBill(g,o){
   const {step,cash,xp,first,run,better,medal}=o;
   const s=step.basket,{v,result:q}=s,save=g.book.save;
   const next=nextBasket(save,v.index),n=basketWins(save),gold=basketGold(save);
   const top=save.records[v.id];
   const all=n===48;
   const newCloth=cloth07.filter((c,i)=>!!i&&(c[6]?s.newGold&&gold===c[5]:first&&n===c[5]));
   const [gift,note]=thanks07[v.index];
   const head=run.assist?'示范送达':all&&first?'四十八家，都到齐了':q.score===100?'分毫不差':s.casts>1?'再试就到了':s.plan.hot?'一投正中':'稳稳送达';
   const by=s.freeMiles>v.length*s.count/v.legs?'自由飞行':'穿结';
   const tally=[['送达',36],['落点',q.core],['速度',q.clock],[by,q.wing],['首投',q.first]];
   const receipt='basket:'+v.index;
   const report=s.assist||run.assist?'示范最高铜牌。独立送达的记录优先保存。':better?first?'收到第一件回礼':'刷新了个人最佳':'最佳 '+top.value+' 分';
   const hud=first&&n>1&&!run.assist?'首次送到'+v.name:report;
   const follow=run.assist?'retry:full':all?receipt+':3':'send07:'+next.index;
   const label=run.assist?'亲自送一次':all?'去看回礼':'下一单 · '+next.name;
   const drop=newCloth.length?newCloth.map(c=>c[0]).join('、'):'';
   return '<section class="bagStub"><header>'+creelIcon+'<div><small>一篮江风　/　'+pad(v.index+1)+'　'+v.name+'</small><h1>'+head+'</h1><p>'+
      timer(s.total)+' s　·　风结 '+s.count+' / '+v.legs+'　·　投篮 '+s.casts+' 次</p></div>'+
      '<div class="bagStampMedal sm'+medal+'"><b>'+q.score+'</b><small>'+['送达','铜牌','银牌','金牌'][medal]+'</small></div></header>'+
      '<div class="bagTally">'+tally.map(([k,r])=>'<span><small>'+k+'</small><b>+'+r+'</b></span>').join('')+'</div>'+
      '<div class="bagTip"><b>距靶心 '+s.plan.error.toFixed(2)+' m</b><span>'+hud+'</span></div>'+
      '<article><div class="bagObject"><small>'+icon('letter')+' '+v.order.customer+'的回礼</small><h2>'+gift+'</h2><p>'+note+'</p></div>'+
      action(receipt+':1',creelIcon+'<b>'+(drop?'新包布':'看竹篮')+'</b><small>'+(drop||'试色 · 换装')+'</small>','bagEquip')+'</article>'+
      '<div class="bagPay"><span>已送 '+n+' / 48　·　金牌 '+gold+'</span><b>'+icon('coin')+' +'+number(cash)+'　+'+number(xp)+' XP</b></div>'+
      '<footer>'+action(follow,label+icon('right'),'main')+(run.assist?'':action('retry:full','再来'))+action(receipt,'选单')+
      action('morning','回早市')+action('leave','自由飞行')+'</footer></section>'
}
