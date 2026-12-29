import {$,set,cls,pad,cap,style} from './design';
const {min,max,abs}=Math;
const progress=x=>cap((x+1.062)/1.83);
export function bellHUD(g){
   const bar=$('bellDial');
   let open=false;
   return ()=>{
      const o=g.d.step,b=o?.bell,key=$('pspace');
      if(!b&&!open)return;
      open=!!b;bar.hidden=!open;cls(document.body,'chasingBells',open);
      if(!b){cls(key,'brGold',false);return}
      const {phase:f,k,route:r,assist}=b;
      const wind=f==='swing',pick=f==='set',home=f==='home',over=f==='reel',net=f==='recover',final=k.i===r.count-1;
      const touch=g.book.save.settings.touch,p=g.controls().pad;
      const grip=p?'A':touch?'挂索':'空格',jump=p?'LB':touch?'收索':'Q',trick=p?'RB':touch?'翻滚':'B';
      const gold=b.sweet&&!b.bound;
      const crossed=b.pickTurn&&!wind&&f!=='hold';
      const delta=k.flower-(b.x+b.vx*.119);
      const shift=!!r.tier&&!assist&&abs(delta)>2.43&&!crossed&&(!pick||b.d<k.ring-1.9);
      const arrow=(delta<0?'← ':'')+(p?'摇杆':touch?'摇杆':delta<0?'A':'D')+(delta>=0?' →':'');
      const lose=wind&&b.theta>k.goal+k.band;
      let title=wind?b.bound?'准备弹起':gold?'现在松手！':lose?'松手弹起':'继续按住 '+grip:
         over?'收索登船':net?'回收索接住了你':home?'按 '+jump+' 登船':
         pick&&b.held?(final?'准备登船':'已锁定下一枚'):pick&&final?'按 '+jump+' 登船':'按住 '+grip+' 挂索';
      if(assist)title=over?'收索登船':gold?'金色松手':'领航示范';
      let mark=wind?progress(b.theta):pick||home||over?1:0;
      let bonus=b.scan>0?'花印 +'+b.collected:b.pulse>0?b.hint+(b.last>0?' +'+b.last:''):b.combo>1?'连中 ×'+b.combo:'花印 '+b.petals+' / '+r.count;
      let tip=net?'回到跳台后重新挂索':over?'海棠号 · 船尾':home?'用收索追上海棠号':
            pick?b.used?'空翻 +94':(final?'抓稳最后一根索':trick+'　空翻加分'):lose?'腾空再按一次':gold?'松手后接下一枚':b.bound?'下一枚等金色再松手':'指针入金色时松手';
      if(!assist&&pick&&!final&&b.used&&!b.held)tip='再按住 '+grip+' 接下一枚';
      if(assist)tip=p?'十字键左切回手动':touch?'点手动接管':'按 T 切回手动';
      if(over||net||home)bonus='花印 '+b.petals+' / '+r.count;
      set('brSlot',pad(k.i+1));
      set('brAction',title);set('brTip',tip);set('brBonus',bonus);
      set('brFlower',net?'−215':over?'到达':home?'船尾':shift?arrow:crossed?'✿ '+(b.scan>0?'命中':'已过'):r.tier?'✿ 对准':'✿ 自动');
      cls(bar,'inGold',gold);cls(bar,'brief',pick||net||home||over);cls(bar,'bumped',lose||net||b.bound);cls(bar,'steer',shift);
      cls(key,'brGold',gold);
      style(bar,'brTrack',max(0,min(100,100*mark)).toFixed(2)+'%');
      style(bar,'brLo',(100*progress(k.goal-k.band))+'%');
      style(bar,'brWin',(100*k.band*2/1.83)+'%')
   }
}
