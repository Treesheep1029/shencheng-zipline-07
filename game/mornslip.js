import {morningStalls,lanes07,tag07} from './mornbook';
import {orders07,seal07,earlyCount,nextOrder,weigh07} from './mornorder';
import {scaleStage} from './mornscale';
import {action,icon,one,all,cls,set,pad} from './design';

const b=(k,c,s='',attr='')=>action('ya07:'+k,c,s,attr);
const cycle=(x,n)=>(x%n+n)%n;
function heading(shop){
   return '<header class="ysHead">'+b('back',icon('left'),'ysRound','aria-label="回到弄堂"')+
     '<div><small>永安菜场　/　'+lanes07[shop.lane].label+'</small><h3><em>'+tag07(shop.id)+'</em>'+shop.name+'</h3></div></header>'
}
function row(q,i,padMode,touch){
   return '<div class="ysProduce" data-line="'+i+'">'+
      b('plus:'+i,(!padMode&&!touch?'<kbd>'+(i+1)+'</kbd>':'')+'<span>'+q.shop.items[i]+'</span><small>'+q.grams[i]+' g / 份</small>','ysWhat')+
      '<div>'+b('minus:'+i,'−','ysMinus','aria-label="拿掉一份'+q.shop.items[i]+'"')+
      '<b class="ysN">0</b>'+b('plus:'+i,'+','ysPlus','aria-label="加一份'+q.shop.items[i]+'"')+'</div></div>'
}
export function shopCounter(g,api,data){
   const save=g.book.save,v=save.early,host=api.layer,shop=morningStalls[data.stall];
   const k0=shop.id*3,touch=save.settings.touch,padMode=g.controls().pad;
   let index=Number.isInteger(data.index)&&data.index>=k0&&data.index<k0+3?data.index:nextOrder(v,shop.id);
   let win=false,table,active=0,help=null,tip='',order,bonus=0,rank=0,openAt=-1;
   const stage=scaleStage(g,shop);
   let window07;
   function draw(){
      host.className='market yaStall'+(win?' ysWon':'');
      const tabs=[0,1,2].map(i=>{
         const n=i+k0,t=v.stubs[n];
         return b('change:'+n,(t?icon(t===2?'star':'check'):'')+['早班','加单','收市'][i],n===index?'chosen':'','aria-pressed="'+(n===index)+'"')
      }).join('');
      const outer='<nav class="ysSlipNav">'+tabs+b('close',icon('close'),'','aria-label="退出过秤"')+'</nav>';
      const header='<header class="ysName"><small>第 '+pad(order.id+1)+' 号　／　街坊委托</small><h1>'+order.customer+'</h1></header>';
      const footer='<p class="ysHelp">'+(padMode?'↑ ↓ 选货　← → 加减　A 封单':touch?'点货名加一份　 ·　 也可以点 − 和 +':'1 2 3 放货　 ·　 Q 撤回　 ·　 Enter 封单')+'</p>';
      const request='<div class="ysRequest"><div><small>凑齐 '+order.amount+' 份</small><span><b>'+order.target+'</b> g</span></div>'+
         '<div class="ysRuler"><span><i id="ysProgress"></i></span><strong id="ysGoalText"></strong></div>'+
         '<div><small id="ysCount"></small><span><b id="ysWeight"></b> g</span></div></div>'+
         '<div class="ysRule"><b>'+order.rule+'</b><span id="ysTip" aria-live="polite"></span></div>';
      const controls='<div class="ysTrays">'+[0,1,2].map(i=>row(order,i,padMode,touch)).join('')+'</div>'+
         '<div class="ysMoves">'+b('undo',icon('undo')+'撤回')+b('clear','清盘')+b('hint',(padMode?'Y　':touch?'':'T　')+'帮我看秤')+'</div>'+
         b('submit','称好，封单'+icon('right'),'ysGo ysSend')+footer;
      let rows=win?shop.items.map((s,i)=>'<div><em>'+s+'</em><span>'+order.grams[i]+'g × '+table.stock[i]+'</span><b>'+(order.grams[i]*table.stock[i])+' g</b></div>').join(''):'';
      const receipt='<div class="ysReceipt"><div class="ysTotal"><span>实收 '+order.amount+' 份</span><b>'+order.target+' g</b><strong>'+icon('coin')+' +'+bonus+'</strong></div>'+
         '<div class="ysBill">'+rows+'</div><p><em>小票背面　/　后来呢</em>'+order.note+'</p>'+
         '</div><span class="ysOwned"><span class="ysSeal">'+icon(rank===2?'star':'check')+(rank===2?'独立过秤':'已收讫')+'</span>'+icon('letter')+' 已收小票 '+earlyCount(v)+' / 48</span>'+
         '<footer>'+b('again',icon('repeat')+'重称','ysOutline')+b('send',(padMode?'Y ':touch?'':'T ')+'送上门','ysSendUp')+b('continue','下一单'+icon('right'),'ysGo')+'</footer>';
      const words=win?shop.call:order.ask;
      host.innerHTML='<section class="ysLeft">'+heading(shop)+'<div class="ysLook"></div><div class="ysTalk">'+
         '<strong>'+(win?shop.host:order.customer)+'</strong><p>'+words+'</p></div></section>'+
         '<section class="ysSlip">'+outer+'<article class="ysOrder">'+header+(win?receipt:request+controls)+'</article></section>'+
         b('book',icon('map')+'看摊位','ysBook');
      window07=one('.ysLook',host);if(!win)update()
   }
   function update(){
      let used=table.mass(),k=order.target-used,ready=table.ready(),size=table.stack.length,full=size===order.amount,rule=order.test(table.stock);
      cls(host,'ysMatch',ready);cls(host,'ysOver',k<0);
      set('ysWeight',String(used));set('ysCount','盘中 '+size+' 份');
      set('ysGoalText',k>0?'差 '+k+' g':k<0?'多 '+(-k)+' g':'重量正好');
      one('#ysProgress',host).style.width=Math.min(100,used*100/order.target)+'%';
      for(let [i,o] of all('.ysProduce',host).entries()){
         cls(o,'ysPick',i===active&&!touch);
         set(one('.ysN',o),String(table.stock[i]));
         let add=one('.ysPlus',o),sub=one('.ysMinus',o);
         cls(add,'ysBump',help?.i===i&&help.plus);cls(sub,'ysBump',help?.i===i&&!help.plus);
         add.disabled=one('.ysWhat',o).disabled=full||table.stock[i]>=6;sub.disabled=!table.stock[i]
      }
      let say=ready?'正好，封单吧':tip||(!size?'放货上秤':full?rule?'调一份试试':'再看要求':k<=0?'先撤一份':'还差 '+(order.amount-size)+' 份');
      set('ysTip',say);
      for(let k of ['undo','clear'])one('[data-act="ya07:'+k+'"]',host).disabled=!size;
      one('[data-act="ya07:hint"]',host).disabled=ready;
      one('.ysSend',host).disabled=!ready
   }
   function start(id){
      index=id;data.index=id;v.last=id;g.book.mark();
      order=orders07[index];table=weigh07(index);win=false;
      tip='';help=null;active=0;stage.fill(table);draw()
   }
   function change(k,i=active){
      if(win)return;
      let done;
      if(k==='plus')done=table.take(i);
      else if(k==='minus')done=table.remove(i);
      else if(k==='clear'){table.clear();done=true}
      else if(k==='undo')done=table.remove();
      else return;
      tip='';help=null;
      if(done){
        active=i;stage.fill(table);
        g.sound.fx(table.ready()?'ding':k==='plus'?'clink':'ratchet',table.ready()?.621:.416);
        if(table.ready())g.vibrate(.052,.234)
      }else tip=table.ready()?'正好，封单吧':table.stack.length===order.amount?'已满，先拿掉一份':'看看别样的';
      update()
   }
   function sell(){
      if(win||!table.ready())return;
      win=true;rank=table.hints?1:2;openAt=performance.now();
      const prior=v.stubs[index];
      bonus=prior===0?(rank===2?190:135):prior===1&&rank===2?55:0;
      v.stubs[index]=Math.max(prior,rank);v.last=index;v.loads[index]=seal07(table.stock);
      if(bonus)g.book.reward(bonus,!prior?51:11);
      g.d.savePoint();g.book.persist();g.sound.fx('farebox',.714);
      g.vibrate(.147,.499);draw()
   }
   function book(){
      g.view('market',{index:shop.id,slip:index,field:true})
   }
   function act(k,n){
      const num=Number(n);
      if(['exit','back','close'].includes(k)){api.back();return}
      if(k==='book'){book();return}
      if(k==='change'){if(num!==index){g.sound.fx('paper',.226);start(num)}return}
      if(win){
          if(k==='send'){api.go(()=>g.d.play('basket'+(index+1)));return}
          if(k==='again')start(index);
          if(k==='continue'){
             const q=[1,2].map(n=>k0+(index+n)%3).find(i=>!v.stubs[i]);
             if(q!==undefined)start(q);
             else{
                let next=shop.id;
                for(let j=1;j<=16;j++){
                   let i=(shop.id+j)%16;
                   if(!v.stubs[nextOrder(v,i)]){next=i;break}
                }
                g.view('market',{index:next,field:true})
             }
          }
          return
      }
      if(k==='submit'){sell();return}
      if(k==='hint'){
         help=table.help();if(!help)return;
         active=help.i;tip=(help.plus?'加':'减')+'一份'+shop.items[help.i];
         g.sound.fx('fuurin',.247);update();return
      }
      change(k,Number.isInteger(num)?num:active)
   }
   function key(k,repeat){
      if(k==='tab')return false;
      if(repeat)return true;
      if(k==='back'||k==='esc'||k==='market'){api.back();return true}
      if(k==='prev'||k==='next'){act('change',k0+cycle(index+(k==='prev'?-1:1),3));return true}
      if(k==='m'){book();return true}
      const el=document.activeElement;
      if(k==='enter'||k===' '||k==='f'){
         if(k!=='f'&&el?.matches('button:focus-visible:enabled')&&host.contains(el))el.click();
         else if(!win||performance.now()-openAt>231)act(win?'continue':'submit');
         return true
      }
      if(el&&host.contains(el))el.blur();
      if(win){if(k==='r')act('again');else if(k==='t')act('send');return true}
      if(k==='w'||k==='s'){active=cycle(active+(k==='w'?-1:1),3);update()}
      else if(['1','2','3'].includes(k))change('plus',Number(k)-1);
      else if(k==='a'||k==='d')change(k==='a'?'minus':'plus');
      else if(k==='q'||k==='r'||k==='t')act(k==='q'?'undo':k==='r'?'clear':'hint');
      return true
   }
   function tick(dt){stage.paint(dt,win,window07);return true}
   function hide(){stage.dispose()}
   start(index);g.sound.fx('bell',.314);
   return {tick,act,key,hide,get win(){return win},get table(){return table},get stage(){return stage},get index(){return index}}
}
