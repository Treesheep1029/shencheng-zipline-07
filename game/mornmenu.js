import {morningStalls,lanes07,marketEntrance,nearMarket,tag07,aisle07} from './mornbook';
import {orders07,nextOrder,earlyCount,rare07,sellers07} from './mornorder';
import {shopCounter} from './mornslip';
import {action,icon,one,swatch} from './design';
const click=(k,name,c='',attr='')=>action('ya07:'+k,name,c,attr);
const loop=(x,n)=>(x%n+n)%n;
export function earlyBird(g){
    g.d.openWorld('port',{...marketEntrance,quiet:true});g.weather.quick(7.334,.071);
    g.sound.fx('farebox',.411);g.snap();
    g.d.savePoint();g.book.persist();

}
export function packOrder(g,i){return landing(g,orders07[i].shop,false,i)}
function landing(g,shop,pin,at){
   const label=lanes07[shop.lane].label+' · '+shop.name,s={...shop.spot,name:label,quiet:true};
   if(pin){
      if(!g.active||g.d.run||!g.onFoot||g.p.y>2.21||aisle07(g.p)<0)earlyBird(g);
      g.d.way({...s,kind:'market',index:shop.id},false);g.snap();g.tweaked();return
   }
   let wasActive=g.active&&!g.d.run&&nearMarket(g.p.x,g.p.z,77);
   const {hour,rain,damp,live}=g.weather;
   g.d.openWorld('port',s);
   if(wasActive){g.weather.quick(hour,rain);g.weather.damp=damp;g.weather.live=live}
   else g.weather.quick(7.283,.044);
   g.snap();g.d.savePoint();g.book.persist();
   g.view('market',{stall:shop.id,index:at})
}
function stamp(v,id){
  const q=v.stubs[id];
  return '<i class="ysDot s'+q+'">'+(q===2?icon('star'):q===1?icon('check'):id%3+1)+'</i>'
}
export function morningDesk(g,api,data){
   const ledger=g.book.save.early,host=api.layer;
   if(morningStalls[data.stall])return shopCounter(g,api,data);
   let row=Number.isInteger(data.index)?loop(data.index,16):ledger.last/3|0;
   let slip=data.slip??nextOrder(ledger,row);
   let archive=false;
   function grid(){
      const shop=morningStalls[row],lane=lanes07[shop.lane],head=orders07[slip];
      const progress=earlyCount(ledger);
      const note=archive&&ledger.stubs[slip];
      const panels=lanes07.map(a=>click('lane:'+a.i,a.label,'ysLane'+(a.i===lane.i?' chosen':''))).join('');
      const entries=morningStalls.slice(lane.i*4,lane.i*4+4).map(q=>{
         const piece=[0,1,2].map(i=>stamp(ledger,q.id*3+i)).join('');
         return click('stall:'+q.id,'<mark style="--dye:'+swatch(q.color)+'">'+tag07(q.id)+'</mark><div><b>'+q.name+'</b><small>'+q.sale+'</small></div><span>'+piece+'</span>','ysStand'+(q===shop?' chosen':''))
      }).join('');
      const stubs=[0,1,2].map(i=>{
          let id=3*row+i;
          return click('turn:'+id,stamp(ledger,id)+['早班','加单','收市'][i],id===slip?'chosen':'')
      }).join('');
      host.className='market yaMarket';
      host.innerHTML='<section class="ysGuide"><header class="ysHd">'+click('exit',icon('left'),'ysRound','aria-label="返回"')+'<b>永安菜场</b>'+
         '<span class="ysTopline">十七路　 /　 第三站</span>'+
         '<div class="ysMetrics"><span>'+icon('bowl')+'逛摊 <b>'+sellers07(ledger)+'</b>/16</span><span>'+icon('letter')+'小票 <b>'+progress+'</b>/48</span><span>'+icon('star')+'独立 <b>'+rare07(ledger)+'</b></span></div>'+
         click('exit',icon('close'),'ysRound ysX','aria-label="关闭"')+'</header>'+
         '<div class="ysInside"><aside class="ysPoster"><img alt="白露在摊前挑橘子"><span class="ysFlag">'+icon('bus')+' 石库门　·　向阳弄</span>'+
         '<article><h1>今朝吃点啥？</h1><p>看纸条，按份数和总重配货。需要帮忙时，摊主会指给你看。</p>'+
         click('gate','从车站走进去'+icon('right'),'ysBright')+
         (g.book.save.settings.touch?'':'<small class="ysKeymap">'+(g.controls().pad?'↑ ↓ 换摊　← → 换巷　LB RB 换单　A 过秤':'W S 换摊　A D 换巷　[ ] 换单　Enter 过秤')+'</small>')+'</article></aside>'+
         '<main class="ysPage"><nav class="ysNav">'+panels+'</nav><div class="ysRows">'+entries+'</div>'+
         '<section class="ysMini"><div class="ysTabs">'+stubs+click('send','送上门'+icon('right'),'ysShip')+'</div>'+
         '<div class="ysText"><b>'+head.customer+'</b><span>'+head.ask+'</span></div>'+
         (note?'<div class="ysArchive">'+head.note+'</div>':'')+'</section>'+
         '<footer>'+(ledger.stubs[slip]?click('read',note?'收起背面':'读小票','ysRead'):'')+
         click('pin',icon('map')+'导航','ysOutline')+click('open',(ledger.stubs[slip]?'再去过秤':'到摊过秤')+icon('right'),'ysGo')+
         '</footer></main></div></section>';
      one('.ysPoster img',host).src=window.LANEART[16];
      Object.assign(data,{index:row,slip})
   }
   function select(n){
      row=loop(n,16);slip=nextOrder(ledger,row);archive=false;
      g.sound.fx('paper',.248);grid()
   }
   function act(k,v){
      if(k==='exit'){api.back();return}
      if(k==='lane'){select(+v*4);return}
      if(k==='stall'){select(+v);return}
      if(k==='turn'){slip=+v;archive=false;grid();return}
      if(k==='read'){archive=!archive;grid();if(archive){const box=one('.ysPage',host);box.scrollTop=box.scrollHeight}return}
      if(k==='send'){api.action('basket:'+slip);return}
      if(k==='gate'){api.go(()=>earlyBird(g));return}
      if(k==='pin'||k==='open'){
         const q=morningStalls[row];api.go(()=>landing(g,q,k==='pin',slip))
      }
   }
   function key(k,repeat){
      if(k==='w'||k==='s')select(row+(k==='w'?-1:1));
      else if(k==='a'||k==='d')select(row+(k==='a'?-4:4));
      else if(k==='prev'||k==='next')act('turn',row*3+loop(slip+(k==='next'?1:-1),3));
      else if(!repeat){
         if(k==='esc'||k==='back'||k==='market')act('exit');
         else if(k==='f')act('pin');
         else if(k==='r')act('read');
         else if(k==='t')act('gate');
         else if(k==='q')act('send');
         else if(k==='enter'||k===' '){
            if(host.contains(document.activeElement)&&document.activeElement?.matches('button:focus-visible'))document.activeElement.click();
            else act('open')
         }
      }
      return k!=='tab'
   }
   grid();
   return {act,key,tick(){return true},get index(){return row},get slip(){return slip}}
}
