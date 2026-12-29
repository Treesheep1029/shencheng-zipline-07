import {one,action,pad,icon,number,timer,set,html} from './design';
import {songs} from './audio';
import {shops,pieces} from './rosebook';
import {marketGame} from './marketplay';
import {pinTable} from './lightball';
import {windfall} from './windfall';
import {teaCanvas} from './teahouse';
import {tileArt} from './tileart';
const {floor,min,max}=Math;
export const bp=(a,label,cl='',attrs='')=>action('htp:'+a,label,cl,attrs);
const starScore=n=>n>=94?3:n>=76?2:n>0?1:0;
export const rankStars=(n,extra='')=>'<div class="htStars '+extra+'">'+[1,2,3].map(v=>'<span class="'+(starScore(n)>=v?'lit':'')+'">'+icon('star')+'</span>').join('')+'</div>';
const hands=['选中接头，转动 90°','选第一块，再选另一块','点最后一字可退回','松手后仍有少许余流','击球蓄能，再去点灯','点唱片试听，也能看封面'];
const meters=['已通水','已复原','已排字','已上茶','已点灯','已成对'];
const hintNames=['指路','提示','找字','慢注','自动挡板','提示'];
const moveKeys={w:0,d:1,s:2,a:3};
let seeds=0;
export function stallGame(g,api,data={}){
   let {layer}=api,book=g.book,save=book.save,cfg=save.settings;
   let i=data.i||0,level=data.level||0,shop=shops[i],scoreId=3*i+level,best=save.rose.scores[scoreId]||0;
   let fx=(id,n=.64,p=0)=>g.sound.fx(id,n,p);
   let seed=710107+(++seeds)*79+floor(performance.now()/127);
   let unit=i===4?pinTable(level,seed,fx):marketGame(i,level,seed,fx);
   let {s}=unit;
   let recap=null,pausing=false,delay=0,showRec=false,soundId=0,buttonMap=new Map();
   let instructions=shop.instruction;
   let keyNote=cfg.touch?'点按方格操作':g.controls().pad?'方向键移动　A 确认':'方向键移动　空格确认';
   if(i===4)keyNote=cfg.touch?'点左侧或右侧击球':'A D 挡板　空格借风';
   if(i===3)keyNote=cfg.touch?'按住茶杯或注茶键':'按住空格　松开停水';
   const hintText=()=>s.help?'辅助已开':hintNames[i];
   const htbtn=(cmd,ic,title,extra='')=>bp(cmd,icon(ic)+'<span>'+title+'</span>','htPieceBtn '+extra);
   const frame=()=>{
      let main=i===4?'<div class="htFlipBtns"><button data-flip="0">左板</button>'+bp('blow','借风','htBlow')+'<button data-flip="1">右板</button></div>':
      i===3?'<button class="htPour" data-pour>'+icon('bowl')+'<span>按住注茶</span></button>':
      i===1?'<div class="htNegOps">'+bp('reveal',icon('camera')+' 看原片')+bp('numbers','显示编号')+'</div>':
      i===2?'<div class="htPaperProof" aria-label="诗句"></div>':'';
      layer.innerHTML='<div class="htScene type'+i+'" style="--stall:'+shop.color+'"><div class="htConsole">'+
         '<header class="htHead"><div><i>'+icon(shop.icon)+'</i><div><small>HAITANG　 /　 '+pad(i+1)+'　 '+shop.name+'</small><h2>'+shop.game+'<em>·</em>'+shop.acts[level]+'</h2></div></div>'+
         '<div class="htOptions">'+htbtn('hint','star',hintText(),'helper')+htbtn('reset','repeat','重玩')+htbtn('pause','pause','暂停')+htbtn('back','close','离开')+'</div></header>'+
         '<main class="htBench"><aside><div class="htPhoto"><img alt="" draggable="false"><div><i>'+pad(level+1)+'</i><span>'+shop.host+'的委托</span></div></div>'+
         '<div class="htDesc"><div class="htObjective"><span>'+meters[i]+'</span><strong></strong></div>'+
         '<div class="htBar"><i></i></div><p>'+instructions+'</p><div class="htPlayerMsg"></div><div class="htTally"></div></div>'+
         '<footer><small>个人最佳</small>'+rankStars(best)+'<b>'+ (best||'—')+'</b></footer></aside>'+
         '<section class="htField"><div class="htStage"><canvas aria-label="'+shop.game+'"></canvas></div>'+main+'</section></main>'+
         '<footer class="htInstructions"><span>'+icon('game')+keyNote+'</span><span>'+hands[i]+'</span><span class="htCost">'+([3,4].includes(i)?'辅助通关 · 保留进度':'每次提示扣 5 分')+'</span></footer>'+
         '</div><div class="htCover" hidden></div></div>';
      one('.htPhoto img',layer).src=window.MART[2+i]
   };
   frame();
   let stage=one('.htStage',layer),canvas=one('canvas',stage),glass=one('.htCover',layer),paint,tiles;
   if(i===3)paint=teaCanvas(canvas,s,cfg.soften);
   else if(i===4)paint=windfall(canvas,s);
   else{tiles=tileArt(canvas,s,cfg.soften);paint=tiles.draw}
   let values={};
   for(let k of ['.htObjective strong','.htPlayerMsg','.htTally','.htBar i','.helper span','.htPaperProof','.htPour span'])values[k]=one(k,layer);
   function adjust(){
      if(!canvas.isConnected||!canvas.width)return;
      if(i===1&&stage.clientHeight>0&&tiles.flip!==(stage.clientHeight>stage.clientWidth*1.09)){
         tiles=tileArt(canvas,s,cfg.soften,!tiles.flip);paint=tiles.draw;s.dirty=true
      }
      let ratio=canvas.width/canvas.height;
      let size=Math.min(stage.clientHeight,stage.clientWidth/ratio);
      canvas.style.width=Math.floor(size*ratio)+'px';canvas.style.height=Math.floor(size)+'px'
   }
   adjust();
   let observer=window.ResizeObserver?new ResizeObserver(adjust):null;
   observer?.observe(stage);
   function sound(){
      if(i!==5||s.clip===soundId||s.preview<0)return;
      soundId=s.clip;g.sound.startShow(songs[s.preview].id)
   }
   function info(){
      let live=s.count===s.total,divide=i===5?2:1;
      set(values['.htObjective strong'],pad(s.count/divide)+' / '+pad(s.total/divide));
      values['.htBar i'].style.width=100*s.count/s.total+'%';
      set(values['.helper span'],hintText());
      let msg=values['.htPlayerMsg'],detail='';
      msg.classList.toggle('neg',s.flash>0&&!s.good);
      if(i===4){
         detail='<span>连灯 <b>× '+s.streak+'</b></span><span>球台 <b>'+number(s.bonus)+'</b></span>'
      }else if(i===3)detail='<span>好茶 <b>'+s.grades.filter(x=>x>.983).length+'</b></span><span>重泡 <b>'+s.errors+'</b></span>';
      else{
         detail='<span>'+(i===5?'翻唱片':i===2?'校对':'操作')+' <b>'+(i===2?s.errors:s.moves)+'</b></span><span>提示 <b>'+s.hints+'</b></span>'
      }
      html(values['.htTally'],detail);
      let fallback=['蓝色是泉眼，金边是接头。',s.held<0?'绿框表示位置正确。':'再选一块交换底片。','下一字「'+(s.chars?.[s.count]||'完')+'」',hands[3],s.started?'灯火 '+s.charge+' / 7　·　借风也能蓄能':'点球台或按空格发球',s.preview>=0?'♪ '+songs[s.preview].title:'唱片里的曲子来自车载电台。'][i];
      set(msg,s.flash>0?s.last:live?'完成啦！':fallback);
      if(i===2){
         let k=0;
         html(values['.htPaperProof'],s.lines.map(line=>'<span>'+Array.from(line).map(c=>'<b class="'+(k++<s.count?'set':k-1===s.count?'now':'')+'">'+c+'</b>').join('')+'</span>').join(''))
      }
      if(i===3)set(values['.htPour span'],s.hold?'松开停水':s.wait?'换杯中':'按住注茶');
      if(i===1){
         set(one('[data-act="htp:numbers"]',layer),s.numbers?'隐藏编号':'显示编号');
         const btn=one('[data-act="htp:reveal"]',layer);
         html(btn,icon('camera')+(s.reveal?' 继续拼图':' 看原片'))
      }
      s.dirty=false
   }
   const endAudio=()=>{if(i===5)g.sound.endShow()};
   function finish(){
      if(recap)return;
      let first=!best,part=level===0&&first,fresh=s.points>best;
      let cash=first?85+level*65:fresh?48:0,xp=first?40+level*18:fresh?12:0;
      if(i===4)save.rose.pins=max(save.rose.pins,s.bonus);
      save.rose.scores[scoreId]=max(best,s.points);book.reward(cash,xp);
      g.d.unlock();g.d.savePoint();book.persist();
      g.vibrate(.179,.382);endAudio();fx('linerbell',.811);
      recap={first,fresh,part,xp,cash};delay=i===1?1.34:.824;s.dirty=true
   }
   function results(){
      let {first,fresh,part,xp,cash}=recap;
      showRec=true;glass.hidden=false;
      let piece=pieces(save),next=shops.find(v=>!save.rose.scores[v.i*3]);
      let headline=part?'收到'+shop.part:fresh?'刷新最佳成绩':'委托完成';
      let story=level===0?shop.letter:level===2?'第三份委托也办妥了。关摊前，去船头看看今晚的风吧。':'还有一份压箱底的委托，想试一试吗？';
      let special=part&&piece===6&&!save.rose.finale;
      let main=special?bp('clock','去钟楼合装'+icon('right'),'htGold primary'):
         level===0&&next?bp('visit','下一家 · '+next.name+icon('right'),'htGold primary'):
         level<2?bp('next','下一档 · '+shop.acts[level+1]+icon('right'),'htGold primary'):bp('back','返回夜市'+icon('right'),'htGold primary');
      glass.innerHTML='<div class="htReceipt"><div class="htTicketTitle"><span>'+shop.name+'</span><em>海 棠 号　/　'+pad(i+1)+'.'+(level+1)+'</em></div>'+
         '<div class="htSigned"><div>'+rankStars(s.points)+'<h2>'+headline+'</h2><small>'+shop.acts[level]+'　'+timer(s.time)+(s.time>60?'':' 秒')+(first?'　首次完成':fresh?'　新纪录':'')+'</small></div>'+
         '<div class="stamped"><b>'+s.points+'</b><span>分</span></div></div><p><b>'+shop.host+'</b>　'+story+'</p>'+
         '<div class="htEarn"><span>'+icon('gear')+'钟楼零件　'+piece+' / 6</span>'+(cash?'<span>'+icon('coin')+'+'+cash+'　+'+xp+' 经验</span>':'<span>最佳　'+max(best,s.points)+' 分</span>')+'</div>'+
         '<div class="htPayBtns">'+bp('back','夜市')+bp('reset','再来一次')+main+'</div></div>'
   }
   const pointerBinds=new Map();
   function give(key,id){
      if(pausing||s.finished||buttonMap.has(key))return;
      g.sound.unlock();buttonMap.set(key,id);
      unit.tap(id);s.dirty=true
   }
   function lift(key){
      if(!buttonMap.has(key))return;
      let id=buttonMap.get(key);
      buttonMap.delete(key);
      if(![...buttonMap.values()].includes(id))unit.up(id);
      s.dirty=true
   }
   function attach(node,fn){
      if(!node)return;
      node.onpointerdown=e=>{
         e.preventDefault();if(e.button>0||pausing||s.finished)return;
         node.setPointerCapture(e.pointerId);let id=fn(e);
         g.sound.unlock();let source='p'+e.pointerId;
         if(tiles){
            pointerBinds.set(source,id);s.keypad=false;
            if(i===1&&s.reveal){s.reveal=false;s.dirty=true;pointerBinds.set(source,-1);return}
            unit.tap(id);sound()
         }else give(source,id)
      };
      node.onpointerup=e=>{
         let name='p'+e.pointerId;
         if(tiles&&i===1&&pointerBinds.get(name)>=0&&s.held===pointerBinds.get(name)&&!s.finished&&!pausing){
            let to=tiles.pick(e);if(to>=0&&to!==s.held)unit.tap(to)
         }
         lift(name);pointerBinds.delete(name)
      };
      node.onlostpointercapture=node.onpointercancel=e=>{lift('p'+e.pointerId);pointerBinds.delete('p'+e.pointerId)};
   }
   attach(canvas,e=>tiles?tiles.pick(e):i===4?(e.clientX<canvas.getBoundingClientRect().left+canvas.clientWidth*.5?0:1):0);
   if(i===4)for(let j=0;j<2;j++)attach(one('[data-flip="'+j+'"]',layer),()=>j);
   if(i===3)attach(one('[data-pour]',layer),()=>0);
   function pause(on=!pausing){
      if(recap||s.finished)return;
      pausing=on;
      if(on){
         for(let k of buttonMap.keys())lift(k);
         pointerBinds.clear();
         glass.hidden=false;
         glass.innerHTML='<div class="htPause"><small>HAITANG　 · 　'+shop.name+'</small><h2>休息一会儿</h2><p>'+instructions+'</p><div class="htPayBtns">'+bp('back','离开')+bp('reset','重新开始')+bp('pause','继续'+icon('play'),'htGold primary')+'</div></div>';
         if(i===5)g.sound.pauseShow(true)
      }else{glass.hidden=true;glass.innerHTML='';if(i===5)g.sound.pauseShow(false)}
   }
   function act(cmd){
      if(cmd==='back'){api.show('bazaar',{mode:1,i,detail:true});return}
      if(cmd==='pause'){pause();return}
      if(cmd==='reset'){api.show('seagame',{i,level});return}
      if(pausing)return;
      if(showRec){
         if(cmd==='clock')api.show('bazaar',{mode:3});
         if(cmd==='visit'){let next=shops.find(v=>!save.rose.scores[v.i*3]);if(next)api.show('bazaar',{mode:1,i:next.i,detail:true})}
         if(cmd==='next')api.show('seagame',{i,level:min(2,level+1)});
         return
      }
      if(s.finished)return;
      if(cmd==='hint'){s.reveal=false;unit.assist();sound();s.dirty=true}
      if(cmd==='reveal'||cmd==='numbers'){
         let k=cmd==='reveal'?'reveal':'numbers';s[k]=!s[k];s.dirty=true
      }
      if(cmd==='blow'&&i===4)unit.tap(2)
   }
   function key(k,repeat){
      if(repeat&&(!tiles||!(k in moveKeys)))return true;
      const pick=k===' '||k==='enter'||k==='f';
      if(k==='back'||k==='esc'){
         if(showRec)act('back');else pause();return true
      }
      if(k==='r'){act('reset');return true}
      if(pausing){if(pick)pause(false);return true}
      if(showRec){if(pick)one('.primary',glass)?.click();return true}
      if(s.finished)return true;
      if(k==='h'||k==='e'){act('hint');return true}
      if(k==='p'||k==='tab'){pause();return true}
      if(i===1&&k==='v'){act('reveal');return true}
      if(i===3&&pick){give(k,0);return true}
      if(i===4){
         if(k==='a'||k==='prev'||k==='d'||k==='next')give(k,k==='a'||k==='prev'?0:1);
         else if(pick)act('blow');
         return true
      }
      if(tiles){
         s.keypad=true;if(s.reveal){s.reveal=false;s.dirty=true;if(pick)return true}
         if(k in moveKeys)unit.move(tiles.flip?[3,2,1,0][moveKeys[k]]:moveKeys[k]);
         if(pick){unit.tap();sound()}
      }
      return true
   }
   function tick(dt){
      if(pausing||showRec)return false;
      if(!recap){
         unit.step(dt);sound();
         if(s.finished)finish()
      }else if((delay-=dt)<=0){results();return false}
      paint(dt);
      if(s.dirty)info();
      return false
   }
   tick(0);adjust();
   return {tick,key,act,release:lift,hide(){observer?.disconnect();endAudio();buttonMap.clear();pointerBinds.clear()},
      game:{unit,pause,get paused(){return pausing},get result(){return recap}}}
}
