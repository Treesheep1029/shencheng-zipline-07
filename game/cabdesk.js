import {cabCount,dispatchNames,fares} from './nightcab';
import {drawFare,receipt} from './cabcards';
import {faceSpot} from './cabhud';
import {clockText} from './sky';
import {action,ibtn,icon,pad,cls,all,$,html,set} from './design';
const choose=(code,txt,k='',attr='')=>action('dispatch:'+code,txt,k,attr);
const roll=n=>(n+18)%18,shift=n=>Math.floor(n/6);
const marker=(i,txt,done)=>'<b class="'+(done?'achieved':'')+'">'+icon(i)+' '+txt+'</b>';
export function cabDesk(g,api,data){
   const s=g.book.save,root=api.layer,n=cabCount(s),touch=s.settings.touch,padMode=g.controls().pad;
   let index=data.i??g.d.step?.taxi?.trip.index??fares.find(f=>!s.records[f.id])?.index??fares.find(f=>!s.cabWishes.includes(f.index))?.index??0;
   let guide=data.auto??(s.settings.assist===2);
   let map=!!data.map,radio=false,exporting=false;
   const gift=s.cabWishes.length,earned=gift===18;
   const unlocks=marker('car',n>=3?'梧桐 07 已入库':'接送 3 位不同乘客解锁座驾',n>=3)+
                  marker('star',earned?'已解锁「十八盏灯」':'达成 18 个心愿解锁车贴',earned);
   const hints=touch?'轻点乘客头像接单':padMode?'方向键选单　·　Y 领航　·　X 地图　·　A 接单':'← → 选单　 ↑ ↓ 换班　 M 路线　 T 领航　 回车 接单';
   const guideTip=touch?'按住油门，自动转向、停靠和接送。':'按住 '+(padMode?'RT':'W')+'，自动转向、停靠和接送。';
   const manualTip=touch?'靠近灯框时减速，点接客或送达。':padMode?'RT 加速，LT 刹车，低速按 X 接送。':'W 加速，S 刹车，进灯框减速按 F 接送。';
   function frame(){
      root.style.setProperty('--taxiArt','url("'+window.LANEART[2]+'")');
      root.style.setProperty('--taxiSheet','url("'+window.LANEART[1]+'")');
      root.innerHTML='<header class="ctTop"><div class="ctBrand">'+icon('car')+'<b>梧桐夜班车</b><i></i><span>TAXI　/　07</span></div>'+
          '<aside><b>'+icon('check')+' 送达　'+n+' / 18</b><b>'+icon('star')+' 心愿　'+gift+' / 18</b></aside>'+ibtn('back','close','返回','ctClose')+'</header>'+
          '<main class="ctBook">'+
          '<section id="ctArt"><canvas id="ctChart" width="1420" height="846"></canvas>'+
          '<div id="ctPeek">'+choose('radio',icon('radio')+'<span>天亮再收车</span>','ctChip','id="ctRadio" aria-label="试听夜班车主题曲"')+choose('map','','ctChip','id="ctPlan"')+'</div></section>'+
          '<div class="ctTicket"><div class="ctPaper"><header><span>WT–07</span><i>派车单</i><span id="ctNo"></span></header>'+
          '<article><div class="ctActor"><i id="ctFace"></i><div><span id="ctGuest"></span><h2 id="ctTitle"></h2></div></div>'+
          '<div id="ctRoute"></div><div class="ctWishes"><b id="ctType"></b><span id="ctWant"></span></div>'+
          '<p id="ctQuote"></p><div class="ctGuideRow">'+choose('pilot','','','id="ctGuide"')+'<span id="ctHelp"></span></div></article>'+
          '<footer><div id="ctBest"></div>'+choose('save',icon('camera')+' 存票','ctPrint','id="ctPrint"')+'</footer></div>'+
          choose('go','<span id="ctGo"></span>'+icon('right'),'ctLaunch')+'</div></main>'+
          '<div class="ctDates"><nav>'+dispatchNames.map((v,i)=>choose('time:'+i,'<b>'+pad(i+1)+'</b><span>'+v+'</span>','ctTime')).join('')+'</nav><aside>'+unlocks+'</aside></div>'+
          '<section id="ctList"></section><footer class="ctBottom"><span>'+unlocks+'</span><b>'+hints+'</b></footer>';
      let x=0;
      $('ctArt').onpointerdown=e=>{x=e.clientX};
      $('ctArt').onpointerup=e=>{if(Math.abs(e.clientX-x)>42)select(index+(e.clientX<x?1:-1))}
   }
   function view(){
      data.auto=guide;data.map=map;
      cls($('ctGuide'),'on',guide);set('ctGuide',guide?'领航开':'领航关');
      $('ctGuide').setAttribute('aria-pressed',String(guide));
      set('ctHelp',guide?guideTip:manualTip);
      cls($('ctRadio'),'on',radio);
      cls($('ctArt'),'map',map);html('ctPlan',icon(map?'camera':'map')+(map?'看插画':'看路线'));
      if(map){
         let c=$('ctChart');
         drawFare(c.getContext('2d'),fares[index].trip,c.width,c.height,1.073)
      }
   }
   function select(i){
      index=roll(i);data.i=index;
      let f=fares[index],a=f.trip,v=a.rider,r=s.records[f.id],best=s.cabLog[index],happy=s.cabWishes.includes(index),group=shift(index);
      $('ctFace').style.backgroundPosition=faceSpot(v.i);
      set('ctNo',pad(index+1)+' / 18');set('ctGuest',v.name+'   ·   '+v.job);set('ctTitle',f.name);
      html('ctRoute','<b><em></em>'+a.from+'</b>'+icon('arrow')+'<b><em></em>'+a.to+'</b><strong>'+(a.routeLength/1000).toFixed(2)+' km</strong>');
      html('ctType',icon('star')+' '+a.topic);
      cls($('ctType'),'yes',happy);set('ctWant',a.summary);
      set('ctQuote','“'+(happy?a.thanks:a.start)+'”');
      html('ctBest',r?icon('trophy')+' 最高 '+r.value+' 分　'+(happy?'心愿达成':'心愿未达成'):icon('coin')+' '+f.reward+'　·　'+clockText(f.hour)+' 出发');
      $('ctPrint').hidden=!best||!r;
      set('ctGo',r?(happy?'再走一趟':'再接一单，完成心愿'):'接单出发');
      all('.ctTime',root).forEach((b,j)=>{cls(b,'on',group===j);b.setAttribute('aria-pressed',String(group===j))});
      html('ctList',fares.slice(group*6,group*6+6).map(e=>{
         const a=e.trip,v=a.rider,i=a.index,done=s.records[e.id],won=s.cabWishes.includes(i);
         let mark=won?icon('star'):done?icon('check'):pad(i+1);
         return choose('select:'+i,'<i style="background-position:'+faceSpot(v.i)+'"></i><div><small>'+clockText(e.hour)+'</small><b>'+v.name+'</b></div><em>'+mark+'</em>',
           'ctRider'+(i===index?' active':'')+(won?' won':''),'aria-pressed="'+(i===index)+'" title="'+v.name+' · '+e.name+'"')
      }).join(''));
      view()
   }
   function stop(){if(radio){g.sound.endShow();radio=false}}
   function act(k,t){
      if(k==='select')select(+t);
      if(k==='time')select(+t*6+index%6);
      if(k==='pilot'){guide=!guide;view()}
      if(k==='map'){map=!map;view()}
      if(k==='save'&&!exporting){
         exporting=true;receipt(g,fares[index],api).catch(()=>api.toast('车票没有生成，请重试')).finally(()=>exporting=false)
      }
      if(k==='radio'){
         if(radio)stop();
         else{radio=g.sound.startShow('nightcab');if(!radio)api.toast('请先开启声音和电台')}
         view()
      }
      if(k==='go'){
         api.go(()=>{
            g.d.play(fares[index].id);
            if(g.d.pilot!==guide)g.d.toggleGuide(true)
         })
      }
   }
   function key(k,repeat){
      if(k==='esc'||k==='back')return false;
      if(k==='a'||k==='d')select(index+(k==='d'?1:-1));
      else if(k==='w'||k==='s'||k==='prev'||k==='next')select(index+(['w','prev'].includes(k)?-6:6));
      else if(!repeat){
         if(k==='enter'||k===' ')act('go');
         else if(k==='m'||k==='f')act('map');
         else if(k==='t'||k==='e')act('pilot');
         else if(k==='p')act('save');
         else if(k==='cab')api.back();
         else if(k==='z')act('radio')
      }
      return true
   }
   frame();select(index);
   return {act,key,tick(){if(radio&&g.sound.head()>=79.92){stop();view()}return false},hide(){stop();root.style.removeProperty('--taxiArt');root.style.removeProperty('--taxiSheet')},get selected(){return index}}
}
