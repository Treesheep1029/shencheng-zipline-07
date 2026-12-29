import {$,cls,pad,set} from './design';
import {lights01} from './relay01';
import {trackLength} from './raceway';
const {max,round}=Math;
export function evKey(s){
   return s.stage==='ready'?'发车':s.result?s.result.gold?'下一组':'重试':'换色'
}
export function evMeter(g){
   const top=$('sun01'),box=$('lane01');
   const cells=[...box.querySelectorAll('section i')],stamps=[...top.querySelectorAll('li')];
   const goal=$('sunGoal'),header=$('sunCountry'),note=$('sunNote'),line=$('sunLine');
   const name=$('laneName'),dist=$('laneDist'),hit=$('laneHit');
   const s=g.polar.s;
   let prev;
   return ()=>{
       const live=s.active&&g.polar.available();
       if(prev!==live){
           top.hidden=box.hidden=!live;
           cls(document.body,'evRun',live);
           prev=live
       }
       if(!live)return;
       const cfg=g.book.save.settings;
       const next=s.nodes[s.index],result=s.result,mark=g.book.save.sunrun;
       const padOn=g.controls().pad,touch=cfg.touch&&!padOn;
       const button=padOn?'RB':touch?'点':'B';
       const dir=padOn?'左摇杆':touch?'点左、右键':'A / D';
       const flip=touch?'点换色':button+' 换色';
       if(top.dataset.phase!==s.stage)top.dataset.phase=s.stage;
       const rank=!result?0:result.gold?2:1;
       if(+top.dataset.rank!==rank)top.dataset.rank=rank;
       set(header,'日月巡灯　'+pad(s.i+1)+' / '+s.route.title);
       for(let j=0;j<3;j++){
           const tag=mark[j]>=lights01[j].need?2:mark[j]?1:0;
           if(+stamps[j].dataset.level!==tag)stamps[j].dataset.level=tag
       }
       if(!result){
          set(goal,(s.stage==='ready'?'点亮 '+s.route.need+' 道灯门':s.hits+' / '+s.route.need+'　连中 × '+s.chain));
          set(note,s.stage==='ready'?(touch?'点发车':button+' 发车')+'，'+dir+' 变道。'+flip+'，对准相同的日月灯门。':
             dir+' 变道　'+flip+(touch?'':'　'+(padOn?'LT':'S')+' 减速'))
       }else{
          set(goal,(result.all?'全部点亮':result.gold?'金色达标':'再试一次')+'　'+s.hits+' / '+s.nodes.length);
          set(note,(result.unlock?'解锁「双生」涂装。':result.award?'首次达标 +346 金币。':result.gold?'达成 '+s.route.need+' 门目标。':'目标 '+s.route.need+' 门。')+'连中 '+s.streak+' 道，正中 '+s.perfect+' 道。')
       }
       line.style.width=(result?100:100*s.dist/trackLength).toFixed(1)+'%';
       cls(box,'evCab',g.angleMode===1);
       cls(box,'sunDay',s.pink);cls(box,'sunEnd',result);
       if(result){
          set(name,result.score+' 分');set(dist,result.time.toFixed(2)+' 秒');
          set(hit,button+(touch?'':' ')+evKey(s)+'　'+(touch?'点试驾':padOn?'X':'F')+' 自由驾驶');
          cls(hit,'evOff',!result.gold);
          return
       }
       set(name,s.pink?'☀　朝阳':'☾　新月');
       const m=max(0,(next?next.d:trackLength)-s.dist);
       set(dist,next?('第 '+(1+s.index)+' 门　'+round(m)+' m'):'终点　'+round(m)+' m');
       for(let j=0;j<3;j++){
          const i=cells[j],target=next?.lane===j-1;
          cls(i,'evHere',s.lane===j-1);
          cls(i,'evDay',target&&next.pink);
          cls(i,'evNight',target&&!next.pink);
          set(i,target?next.pink?'☀ 日':'☾ 月':['左','中','右'][j])
       }
       const bad=s.echo>0&&s.chain===0;
       const prompt=!next?'驶过终点':next.lane!==s.lane?(next.lane<s.lane?'往左':'往右')+(s.pink!==next.pink?'，再换色':'变道'):s.pink!==next.pink?flip:'保持灯色和车道';
       set(hit,s.echo>.219?s.warning:prompt);
       cls(hit,'evOff',bad||s.echo<=.219&&next&&s.pink!==next.pink)
   }
}
