import {setHidden,$,cls,set,pad} from './design';
import {hills} from './skyroll';
const {min,max,round,abs,PI}=Math;
export function rollMeter(g){
   const box=$('tideTrial'),s=g.skyroll.s,meter=$('tideDial');
   const top=$('tdCountry'),title=$('tdName'),desc=$('tdNote'),dist=$('tdDist'),name=$('tdNameR'),alt=$('tdAir');
   const modes=[...box.querySelectorAll('li')],range=meter.querySelector('i'),cursor=meter.querySelector('em');
   return ()=>{
      let trial=g.skyroll.lesson(),ok=g.skyroll.can(),a=s.take,r=s.result,x=!!(r&&s.pending>0);
      const live=ok&&(trial||s.armed||a||x);
      setHidden(box,!live);setHidden(meter,!live||!a&&!s.armed&&!x);
      if(!live)return;
      const padOn=g.controls().pad,touch=!padOn&&g.book.save.settings.touch;
      const k=padOn?'RB':touch?'预压':'B',jump=padOn?'RB':touch?'锁定':'B';
      const retry=padOn?'↑ ':touch?'':'G ',next=padOn?'← ':touch?'':'T ';
      const b=trial?hills[s.route]:null;
      box.dataset.phase=a?a.locked?'gold':a.hot?'lock':'air':r?'result':s.armed?'load':'wait';
      if(r)box.dataset.rank=r.rank;else if(box.dataset.rank)delete box.dataset.rank;
      set(top,trial?'潮汐拉力　/　'+pad(s.route+1)+'　'+b.name:'潮汐拉力　/　R–16');
      const m=g.book.save.tideMarks;
      for(let j=0;j<modes.length;j++)if(+modes[j].dataset.level!==m[j])modes[j].dataset.level=m[j];
      if(a){
         set(title,a.locked?'已锁定　准备落地':a.hot?'现在按「'+jump+'」':a.u>a.to?'晚了一步':s.warning?'稍早了　再试一次':'滚转　'+round(abs(s.angle)*180/PI)+'°');
         set(desc,a.locked?'保持车身稳定，落地后补充氮气。':a.u>a.to?'让车自己落地，下一跳早一点按。':'白针进入金色区时，按「'+jump+'」锁定落地。')
      }else if(r){
         let v=r.rank;
         set(title,v===2?(r.unlock?'解锁涂装「破浪」':'金色落地　'+r.points+' 分'):v===1?'完成滚转　'+r.points+' 分':v===0?'预压后再起跳':'偏离落地区');
         set(desc,trial?(v===2&&g.skyroll.stamps()===3?'三站全金　':'')+retry+'重试　'+next+'换站　'+(touch?'点退出':padOn?'停车后 X 下车':'R 退出'):
            r.record?'个人新纪录　'+round(r.dist)+' 米':v>0?'三站试跳　'+g.skyroll.stamps()+' / 3 金':'保持直线，给车顶留出空间。')
      }else if(s.armed){
         set(title,trial?'离起跳还有 '+round(max(0,s.range))+' 米':'悬挂预压');
         set(desc,trial&&s.auto?'助跑中。腾空后等金色区亮起，按「'+jump+'」。':'冲上跳台，在金色区按「'+jump+'」锁定落地。')
      }else{
         set(title,'按「'+k+'」预压起步');
         set(desc,'起跳后在金色区再按一次。'+retry+'重试　'+next+'换站。')
      }
      if(meter.hidden)return;
      const hot=!!(a?.hot||a?.locked||x&&r.rank===2);
      cls(meter,'tideGold',hot);cls(meter,'tideFinish',x&&!a);cls(meter,'preload',!a&&!x);
      cls(meter,'tCab',g.angleMode===1||g.angleMode===2);
      let power=min(1,a?a.u:s.pressure);
      let distance=a?a.dist:r?r.dist:0;
      set(name,a?a.locked?'已锁定':a.hot?'按 '+jump+' 锁定':a.u>a.to?'准备落地':'等金色区':r?r.rank===2?'金色落地':r.rank===1?'滚转完成':'再来一跳':'预压　'+round(power*100)+'%');
      set(dist,distance?distance.toFixed(1)+' m':'R–16');
      set(alt,a?(a.dist/max(a.u,.016)).toFixed(0)+' m 预计':r?.rank>0?(r.record?'新纪录':'积分')+'　'+r.points:'');
      if(a){
         range.style.left=a.from*100+'%';range.style.width=(a.to-a.from)*100+'%';
      }else{
         range.style.left=0;range.style.width=power*100+'%'
      }
      cursor.style.left=power*100+'%'
   }
}
