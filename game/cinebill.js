import {icon,action,timer,number,btn} from './design';
import {nextCut,takeWins} from './cinebook';
import {clapper,finishedBook,cinemaLabel} from './cineclub';
import {stampNames} from './cinevault';
import {takeGrade} from './cineplay';
const medals=['杀青','铜牌','银牌','金牌'];
export function cineBill(g,data){
   const save=g.book.save;
   const {step,run,cash,xp,value,medal,better,first,was}=data,s=step.take,v=s.v,details=step.takeSummary;
   const next=nextCut(save,v.index),all=takeWins(save),mode=Number(v.second);
   const done=finishedBook(save,mode),debut=done&&!(save.movie.credits&(1<<mode));
   const cap=run.assist;
   const preview=step.cineTape?btn('cineReview', '回放','mvCutAgain'):'';
   const main=debut?btn('screenCredits:'+mode,'放映全片','main'):cap?btn('retry:full','亲自开拍','main'):
         all===32?btn('movies:'+v.index,'回片场','main'):btn('movies:'+next.index,'下一场　'+next.name,'main');
   const keys=main+preview+(done&&!debut?btn('screenCredits:'+mode,'片尾'):'')+(!cap?btn('retry:full','重拍'):'')+
      (cap||all!==32||debut?btn('movies:'+v.index,'选片'):'')+btn('leave','自由探索');
   const stars=details.stars;
   const stamp='<div class="mvPrizes">'+stampNames.map((v,i)=>'<span class="'+(stars&(1<<i)?'stamped':'')+'">'+icon('star')+v+'</span>').join('')+'</div>';
   const measures=['收片','动作','速度','特技','稳定'];
   const totals=[29,37,15,9,10];
   let score=0;
   const tab=takeGrade(s).map((q,i)=>{
       let n=Math.round(score+q)-Math.round(score);score+=q;
       return '<div><span>'+measures[i]+'</span><b>'+n+'</b><small> / '+totals[i]+'</small></div>'
   }).join('');
   const reward=step.keyAcquired&&step.artAcquired?'<b class="mvClaim">追光 84 ＋ 猫眼胶片</b>':step.artAcquired?'<b class="mvClaim">涂装 · 猫眼胶片</b>':step.keyAcquired?'<b class="mvClaim">'+icon('car')+' 追光 84 已入库</b>':step.extraStars?'<b class="mvClaim">新印章 × '+step.extraStars+'</b>':'';
   const clerk=cap?'示范场次最高铜牌':first?'首映成功':better?'个人最佳':was!=null?'上次最佳 '+was+' 分':'完成拍摄';
   return '<section class="mvTicket">'+
      '<div class="mvStill"><img alt="" src="'+window.CAMERA07[v.slot]+'"><div>'+clapper+' <span>'+cinemaLabel(v)+'　/　'+v.place+'</span></div>'+
      '<h2>'+v.name+'</h2></div>'+
      '<article><header><b>'+icon('trophy')+medals[medal]+'</b><strong>'+value+'</strong><span>分</span><small>'+clerk+'</small></header>'+
      '<p>'+v.closing+'</p>'+
      '<div class="mvReport">'+tab+'</div>'+
      '<div class="mvResults">'+
        ['入画 '+details.kept+'/'+details.entered,'精准 '+details.perfect,'蓝片 '+details.tokens,'连击 × '+details.chain,'用时 '+timer(details.clock)].map(t=>'<span>'+t+'</span>').join('')+
      '</div>'+stamp+
      '<div class="mvEarnings">'+icon('coin')+' +'+number(cash)+'<span>+'+number(xp)+' XP</span>'+reward+
      '<small>'+icon('check')+' 杀青 '+all+' / 32</small></div>'+
      '<footer>'+keys+'</footer></article></section>'
}
export function cineRetry(g,reason){
   const s=g.d.step.take,v=s.v,stored=g.book.save.movie.saved[v.index];
   return '<div class="window retryPanel mvTakeLost"><div class="kicker">'+cinemaLabel(v)+'　/　'+v.name+'</div><h1>再来一条</h1>'+
      '<p>'+reason+'</p><div class="tipRow">'+icon('camera')+'<p>'+v.advice+'</p></div>'+
      (stored?btn('beginCut:'+v.index+':resume','续拍第 '+(stored.k+1)+' 镜　·　'+timer(stored.clock-stored.t)+' 剩余','main'):'')+
      btn('retry:full','从头开拍',stored?'':'main')+btn('beginCut:'+v.index+':demo','搭档示范')+btn('movies:'+v.index,'回片场')+action('leave','自由探索','dimBtn')+'</div>'
}
