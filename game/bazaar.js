import {bellRuns,waveNames} from './belltrip';
import {action,one,all,icon,pad,len,number} from './design';
import {pieces,shops,mementos,craftCount,boardingLog} from './rosebook';
import {placesInSky,cruiseMiles,cruiseSeconds,upcoming} from './sailplan';
import {rankStars} from './stallgame';
import {apertureAt,souvenir} from './rosefilm';
const button=(cmd,label,c='',attrs='')=>action('ht:'+cmd,label,c,attrs);
const fold=(n,len)=>(n%len+len)%len;
const tabs=['登船','云间夜市','十景留影','报时钟楼','风铃追航'];
const letter=n=>'<small class="htLabel">'+n+'</small>';
const pic=(i,c='')=>'<img data-mart="'+i+'" alt="" class="'+c+'" draggable="false">';
const strip=(id,name)=>'<div class="htStub"><span>'+icon(id)+name+'</span><i></i></div>';
const stamp=(top,bottom)=>'<div class="htRound"><strong>'+top+'</strong><small>'+bottom+'</small></div>';
const cta=(id,title,act=true,style='')=>button(id,'<b>'+title+'</b>'+icon('right'),'htAction '+style+(act?' primary':''));
const token=(ico,title,text)=>'<div class="htToken"><i>'+icon(ico)+'</i><div><b>'+title+'</b><span>'+text+'</span></div></div>';
const gatePin=(name,title)=>'<span class="htGate"><b>'+name+'</b><small>'+title+'</small></span>';
export function bazaar(g,api,data={}){
   const root=api.layer,cr=g.rose,boat=cr.boat,book=g.book,save=book.save,log=save.rose;
   const onboard=g.active&&g.p.board===boat&&!g.d.run,first=shops.find(v=>!log.scores[v.i*3]);
   let mode=data.mode??0,lastMode=mode,detail=!!data.detail,i=data.i??first?.i??0;
   let selected=data.level??0,point=data.point??(onboard?apertureAt(boat.t).near.i:0);
   let angle=data.angle??6,berth=!!data.berth,locked=false;
   const score=(x,k=0)=>log.scores[x*3+k];
   const at=(n)=>placesInSky[n];
   function head(){
     return '<header class="htMast"><div class="htShipName"><span class="htBud">'+icon('bloom')+'</span><div>'+
        '<small>H A I T A N G　 ◆　 0 7</small><h1>海 棠 号</h1></div></div><nav>'+
        tabs.map((t,k)=>button('mode:'+k,t,mode===k?'now':'','aria-pressed="'+(mode===k)+'"')).join('')+'</nav>'+
        button('return',icon(mode===1&&detail?'left':'close')+'<span>'+(mode===1&&detail?'逛夜市':'返回')+'</span>','htCross','aria-label="返回"')+'</header>'
   }
   function ticket(){
      let v=upcoming(boat.t),remaining=pieces(save);
      let tag=onboard?'正在飞往 '+v.point.name:'外滩钟楼登船';
      let aide=berth?'驾驶朱鹮 07 离开甲板。打开机库选 HT7，自动飞回海棠号。':onboard?'向前走到摊位旁，按互动键接委托。':'黄浦江上空的钟楼，已经四十年没有报时。六位摊主还在等一声收摊的钟。';
      return '<div class="htTwo htTickets"><div class="htGiant">'+pic(berth?9:1)+
         '<div class="htGateList">'+gatePin('黄浦江','出发')+icon('right')+gatePin('淀山湖','经停')+icon('right')+gatePin('外滩','终点')+'</div>'+
         '<div class="htVoyage">'+letter('SHANGHAI　·　AIR CRUISE')+'<h2>'+(berth?'云端停机坪':'把夜市开到天上')+'</h2><div class="htStats">'+
         '<span>'+icon('compass')+len(cruiseMiles)+'</span><span>'+icon('time')+'约 '+Math.round(cruiseSeconds/60)+' 分钟</span><span>'+icon('camera')+save.deckShots.length+' / 10 景</span></div></div>'+
         '</div><div class="htCream htCardStub">'+
         '<section>'+strip('sea','环城客票　／　自由登船')+letter('BOARDING　PASS')+'<h2>'+tag+'</h2><p>'+aide+'</p></section>'+
         '<div class="htCommission">'+button('mode:1',token('bloom','晚市委托',craftCount(save)+' / 18')+icon('right'))+
         button('mode:3',token('time','旧钟零件',remaining+' / 6')+icon('right'))+'</div>'+
         '<footer class="htBuy">'+(berth?cta('takeoff','从船尾起飞')+cta('board','回到夜市',false,'alt'):onboard?cta('board','继续逛甲板')+cta('panorama','云端环绕',false,'alt'):
             cta('reel','从外滩钩索登船')+cta('board','直接上甲板',false,'alt'))+
         '<span>'+(berth?'朱鹮 07　/　垂直起降':onboard?'走近摊位开店，走到船头看风景。':'也可在街上等船经过，用飞索登船。')+'</span></footer></div></div>'
   }
   function stores(){
      return '<main class="htRow">'+shops.map(b=>{
         let v=score(b.i),n=log.scores.slice(b.i*3,b.i*3+3).filter(Boolean).length;
         return button('store:'+b.i,'<div class="htShopPhoto">'+pic(2+b.i)+
         '<div class="htNumber">'+pad(b.i+1)+'</div><div class="htShopTitle">'+letter(b.host+'　／　'+b.name)+'<strong>'+b.game+'</strong></div></div>'+
         '<div class="htShopData">'+icon(v?'check':b.icon)+'<span>'+b.part+'</span><b>'+n+' / 3</b>'+icon('arrow')+'</div>',
         'htShop'+(i===b.i?' here primary':'')+(v?' complete':''),'style="--stall:'+b.color+'"')
      }).join('')+'</main>'
   }
   function closeUp(){
      const item=shops[i],n=score(i),current=score(i,selected);
      let complete=log.scores.slice(3*i,3*i+3).filter(Boolean).length;
      let welcome=n?item.letter:item.offer;
      return '<main class="htTwo htDetail" style="--stall:'+item.color+'"><section class="htCounter"><div class="htWall">'+pic(2+i)+
        '<div class="htBlurb">'+letter('夜市第 '+pad(i+1)+' 摊　／　'+item.host)+'<h2>'+item.name+'</h2></div>'+
        '<div class="htPair">'+button('prev',icon('left'),'','aria-label="上家店"')+button('next',icon('right'),'','aria-label="下家店"')+'</div></div>'+
        '<div class="htSpeech"><span>'+icon(item.icon)+'</span><div><b>'+item.host+'</b><p>'+welcome+'</p></div></div></section>'+
        '<section class="htCream htCharges">'+strip('game','夜市委托　'+complete+' / 3')+
        '<div class="htTaskIntro"><h2>'+item.game+'</h2><p>'+item.instruction+'</p></div><div class="htJobs">'+item.acts.map((q,j)=>{
           const k=score(i,j);
           return button('level:'+j,'<i>'+pad(j+1)+'</i><span>'+q+'</span>'+rankStars(k)+'<b>'+(k?k:'—')+'</b>',selected===j?'picked':'')
        }).join('')+'</div><div class="htHelpTag">'+icon(n?'check':'delivery')+(n?'已收到'+item.part:'首档委托送出「'+item.part+'」')+'</div>'+
        '<div class="htButtons">'+button('walk','走到店前','htNeutral')+cta('play',(current?'重玩':'开始')+' · '+item.acts[selected])+'</div></section></main>'
   }
   function viewbook(){
      const pt=at(point),url=book.poster(point+26),done=save.deckShots.includes(point),[poem,slip]=boardingLog[point];
      let desc=done?slip:'从这处景点附近开始巡航，换到喜欢的机位。看到留影提示时，按 '+(save.settings.touch?'留影键':g.controls().pad?'↑':'G')+' 拍下实景。';
      let code=pt.i===0?'起点':len(pt.d);
      return '<main class="htTwo htLedger"><div class="htJournal"><section class="htFilmBox'+(url?' exposed':'')+'">'+(url?'<img alt="甲板留影" class="htDeveloped" draggable="false">':pic([1,11,1,12,12,12,8,0,8,11][point]))+
        '<i>'+icon('camera')+(url?'甲板实拍':'等待曝光')+'</i><div class="htBlurb">'+letter('NO. '+pad(point+1)+'　'+pt.name+'　／　'+code)+'<h2>'+poem+'</h2></div></section>'+
        '<div class="htJournalText"><p>'+desc+'</p>'+(url?button('print',icon('down')+'印成明信片','htPrint'):'')+'</div></div>'+
        '<section class="htCream htStops">'+strip('location','云上十景　／　已留影 '+save.deckShots.length+' 张')+'<div class="htPlaces">'+placesInSky.map(q=>{
           let complete=save.deckShots.includes(q.i);
           return button('place:'+q.i,'<i>'+pad(q.i+1)+'</i><span>'+q.name+'</span>'+icon(complete?'check':'camera'),(point===q.i?'picked ':'')+(complete?'exposed':''))
        }).join('')+'</div><div class="htBuy">'+button('angle','<span>镜头</span><b>'+cr.perspectives[angle]+'</b>'+icon('repeat'),'htAngle')+cta('trip','从'+pt.name+'出发')+'</div></section></main>'
   }
   function pursuit(){
      const race=bellRuns[point],progress=log.dispatches.filter(Boolean).length;
      const med=save.records[race.id]?.medal;
      const pb=log.dispatches[point]?['','铜牌','银牌','金牌'][med||1]+'　'+number(log.dispatches[point])+' 分':'还未出发';
      const tag=waveNames[race.tier]+'　/　'+race.count+' 枚风铃';
      return '<main class="htTwo htLedger htBell"><div class="htJournal"><section class="htFilmBox exposed">'+pic(13+point)+
        '<i>'+icon('wing')+tag+'</i><div class="htBlurb">'+letter('NO. '+pad(point+1)+'　'+race.place+'　／　'+pb)+'<h2>'+race.name+'</h2></div></section>'+
        '<div class="htJournalText"><p>'+race.desc+'</p>'+button('guide',icon('book')+'怎么玩','htPrint')+'</div></div>'+
        '<section class="htCream htStops">'+strip('bloom','风铃追航　／　已完成 '+progress+' 段')+'<div class="htPlaces">'+bellRuns.map(q=>{
          let m=save.records[q.id]?.medal;
          return button('place:'+q.index,'<i>'+pad(q.index+1)+'</i><span>'+q.place+'</span>'+icon(m?'trophy':'wing'),(point===q.index?'picked ':'')+(m?'mht'+m:''))
        }).join('')+'</div><div class="htBuy">'+button('rules','<span>金牌目标</span><b>'+number(race.gold)+' 分</b>'+icon('right'),'htAngle')+cta('chase','追上海棠号')+'</div></section></main>'
   }
   function clockface(){
      const n=pieces(save),complete=n===6,ends=log.finale;
      let [title,line]=mementos[ends?3:n===6?2:n>=3?1:0];
      return '<main class="htTwo htClock"><section class="htCounter">'+
         '<div class="htWall">'+pic(10)+stamp(n+' / 6',ends?'报 时':'归 还')+'<div class="htBlurb">'+letter('MIDNIGHT BELL　／　钟楼旧事')+'<h2>'+title+'</h2></div></div>'+
         '<div class="htSpeech"><p>'+line+'</p></div></section><section class="htCream htCogs">'+
         strip('time','机芯修复　／　'+n+' 件归位')+
         '<div class="htParts">'+shops.map(b=>button('store:'+b.i,'<span>'+icon(b.icon)+'</span><div><b>'+b.part+'</b><small>'+b.name+'</small></div>'+icon(score(b.i)?'check':'arrow'),score(b.i)?'found':'')).join('')+'</div>'+
         '<p>'+(ends?'飞翼「海棠花雨」已送至工坊。':complete?'零件齐了。去甲板中央，听四十年后的第一声晚钟。':'完成每家小铺的第一档委托，就能取回散落的六件零件。')+'</p>'+
         (complete?'<div class="htButtons">'+(ends?button('wear','装备飞翼','htNeutral'):'')+cta('chime',ends?'再听一次':'合装 · 敲响晚钟')+'</div>':cta('store:'+first.i,'拜访'+first.name))+'</section></main>'
   }
   function draw(){
      let tip=mode===4?'挂索后等金色区亮起，松手飞出，再挂下一枚。':mode===1?(detail?'切换店铺，选择委托':'完成每家店的第一档委托，修复旧钟。'):mode===2?'登船后可走动或转动视角。':mode===3?'海棠花在钟声里开。':'离船后，可从地图重新登船。';
      let padButtons=g.controls().pad,ctrl=padButtons?'LB / RB　翻页　　A　确认　　B　返回':'[ ]　翻页　　方向键　选择　　回车　确认　　Esc　返回';
      root.innerHTML='<div class="htPage"><div class="htFolio">'+head()+
        (mode===0?ticket():mode===1?detail?closeUp():stores():mode===2?viewbook():mode===4?pursuit():clockface())+
        '<footer class="htGuide"><span>'+icon('bloom')+tip+'</span>'+(save.settings.touch?'':'<span>'+ctrl+'</span>')+'</footer></div></div>';
      all('[data-mart]',root).forEach(n=>n.src=window.MART[+n.dataset.mart]);
      const photo=one('.htDeveloped',root);
      if(photo){photo.onload=()=>photo.classList.toggle('portrait',photo.naturalWidth<photo.naturalHeight);photo.src=book.poster(26+point)}
      Object.assign(data,{mode,i,detail,level:selected,point,angle,berth})
   }
   function step(k){
      if(mode===1){i=fold(i+k,6);selected=0}
      if(mode===2||mode===4)point=fold(point+k,10);
      draw()
   }
   function act(cmd,v){
      if(locked)return;
      let j=Number(v);
      if(cmd==='return'){
         if(detail&&mode===1){
            detail=false;mode=lastMode===3?3:1;draw()
         }else api.back();return
      }
      if(cmd==='mode'){mode=j;detail=false;berth=false;draw();return}
      if(cmd==='store'){
         lastMode=mode;i=j;mode=1;detail=true;selected=0;draw();return
      }
      if(cmd==='prev'||cmd==='next'){step(cmd==='prev'?-1:1);return}
      if(cmd==='level'){selected=j;draw();return}
      if(cmd==='chase'){api.go(()=>g.d.play(bellRuns[point].id));return}
      if(cmd==='guide'){api.push('help',{page:'liner'});return}
      if(cmd==='rules'){api.push('event',{id:bellRuns[point].id});return}
      if(cmd==='place'){point=j;draw();return}
      if(cmd==='angle'){angle=fold(angle+1,cr.perspectives.length);draw();return}
      if(cmd==='wear'){
         if(!log.finale||!save.themes.includes(20))return;
         save.theme=20;g.fly.pickTheme(20);book.persist();g.toast('已装备飞翼　海棠花雨');return
      }
      if(cmd==='print'){
         locked=true;souvenir(g,point).then(ok=>{if(!ok)g.toast('留影尚未保存在本机')}).catch(()=>g.toast('请再试一次')).finally(()=>locked=false);return
      }
      if(cmd==='board'){if(onboard&&!berth)api.close();else api.go(()=>onboard?cr.board({x:0,z:17.21}):cr.cruise(0));return}
      if(cmd==='panorama'){api.close();cr.zoom(1);return}
      if(cmd==='reel'){api.go(()=>cr.reel());return}
      if(cmd==='chime'){api.go(()=>cr.chime());return}
      if(cmd==='takeoff'){api.go(()=>g.plane.deckLift());return}
      if(cmd==='trip'){api.go(()=>cr.cruise(point,angle));return}
      if(cmd==='walk'||cmd==='play'){
         api.go(()=>{
            cr.visit(i);
            if(cmd==='play')g.view('seagame',{i,level:selected})
         })
      }
   }
   function key(k,repeat){
      if(['prev','next','q','e'].includes(k)){
         if(!repeat)act('mode',fold(mode+(['prev','q'].includes(k)?-1:1),tabs.length));return true
      }
      if(k==='esc'||k==='back'||k==='plus'){
         if(!repeat)act('return');return true
      }
      if(k==='v'&&mode===2){if(!repeat)act('angle');return true}
      if(k==='p'&&mode===2){if(!repeat)act('print');return true}
      if((k==='enter'||k===' '||k==='f')&&!repeat){
         if(g.controls().pad&&mode===2&&k==='f')act('angle');
         else if(k==='f'&&mode===0)act('board');
         else if(k==='f'&&mode===1&&detail)act('walk');
         else if(root.contains(document.activeElement)&&document.activeElement.matches('button'))document.activeElement.click();
         else one('button.primary',root)?.click();
         return true
      }
      if(['a','d','w','s'].includes(k)){
         let dir=k==='a'||k==='w'?-1:1,side=k==='a'||k==='d';
         if(mode===1&&detail&&!side){selected=fold(selected+dir,3);draw();return true}
         if(mode===1||mode===2||mode===4){
            let columns=mode!==1?2:one('.htRow',root)?getComputedStyle(one('.htRow',root)).gridTemplateColumns.split(' ').length:1;
            step(dir*(side?1:columns));
            one(mode!==1?'.htPlaces .picked':'.htRow .here',root)?.scrollIntoView({behavior:save.settings.soften?'instant':'smooth',block:'nearest'});
            return true
         }
      }
      return false
   }
   draw();return {key,act,tick:()=>false,get mode(){return mode},get detail(){return detail},get i(){return i}}
}
