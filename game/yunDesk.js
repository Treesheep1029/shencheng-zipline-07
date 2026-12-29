import {action,icon,pad,one,face} from './design';
import {skyBlocks} from './yunLayout';
import {minutes,minutesFor,firstUnsent,endings,tomorrow,endingFor} from './yunBook';
import {cast} from './story';
import {winding,puzzleInfo} from './yunLocks';
import {drawLocks} from './yunSketch';
import {skyClock} from './yunHud';
import {punchTicket} from './yunTicket';
import {schools} from './shoalPath';
import {carriage} from './yunSeat';
const button=(code,body,cl='',attr='')=>action('sky07:'+code,body,cl,attr);
const pages=['cover','stops','album','route','how','tide'];
const names=['车票','八站','回忆','风门','玩法','灯鲤'];
function still(i,cl=''){
   return '<div class="yArt '+cl+'" style="--xx:'+(-50*(i%2))+'%;--yy:'+(-50*(i%4>1?1:0))+'%"><img alt="'+minutes[i].thing+'" data-yart="'+(19+(i>>2))+'"></div>'
}
function plate(){
   return '<div class="yPaper"><img alt="飞越云海里的阿七与白露" data-yart="18"></div>'
}
const call=(k,label,body,cl='')=>button(k,label+' '+icon(body||'right'),'yPrime '+cl);
const title=(en,t)=>'<small class="yTiny">'+en+'</small><h2>'+t+'</h2>';
const choice=(v,i)=>v.decisions[i]===0?'归还':v.decisions[i]===1?'转寄':'';
export function yunDesk(g,api,data={}){
   const host=api.layer,sky=g.yun,v=g.book.save.yun;
   let game,paint,slot=0,j=-1,result='',read=!!data.read,last,returnTo='stops',index=data.i??sky.s?.target??firstUnsent(v),page=data.page||'cover';
   const active=()=>!!sky.s;
   let rideSelect=0;
   function tideChoices(){
      const r=sky.s?.tide,c=v.tide.slot;
      let rows=[];
      if(r&&!r.done)rows.push(['resume','继续渡江　·　'+r.marks.length+' / 8'],['exit','离开鱼灯　·　保留进度']);
      else if(c){
         const name=schools[c.way>0?c.marks.length:8-c.marks.length].name;
         rows.push(['keep','从'+name+'续渡　·　'+c.marks.length+' / 8'])
      }
      return rows.concat([['up','上行　外滩天台 → 云海里口'],['down','下行　云海里口 → 外滩天台']])
   }
   function river(done=false){
      const m=v.tide,d=data.cross,hand=g.controls().pad,phone=g.book.save.settings.touch&&!hand;
      const begin='<section class="yTwin yFerry"><div class="yPaper"><img alt="阿七从金色灯鲤腾身而起" data-yart="21">'+
         '<div class="yBig"><em>申城往返</em><h1>灯鲤渡</h1><span>黄浦江上　·　七鲤引路</span></div></div><div class="yText">';
      const end='</div></section>';
      const mount=m.scales.length===16?button('cross:mount','乘追日游申城','yPlain yRideFish'):'';
      if(done&&d){
         let upper=d.way>0;
         let h=d.gold?'金鳞八连':d.zip===8?'观光抵达':d.longest>=5?'跃过龙门':'鱼灯靠岸';
         return begin+title(upper?'终点　/　云海里口':'终点　/　外滩天台',h)+
           '<div class="yNet">'+d.marks.map((n,i)=>'<i class="grade'+n+'">'+(n===2?'✦':n===1?'◆':n===-1?'›':'○')+'</i>').join('')+'</div>'+
           '<h3>'+skyClock(d.time)+(d.best?'　个人新纪录':d.zip?'　含追索':'')+'</h3>'+
           '<p>金弧 '+d.perfect+'　金心 '+d.centre+'　最长 '+d.longest+' 连<br>追索 '+d.zip+' 次　回跳 '+d.retry+' 次<br>鎏金鳞 '+m.scales.length+' / 16　 ·　+'+d.gain+' 金币</p>'+
           '<p>'+(m.scales.length===16?d.unlock?'集齐十六鳞，解锁机巧伙伴「追日」。另得 1230 金币。':'在江面低飞蓄潮，追日就会带你跃上云头。':d.gold?'越过八道金弧，云里的风正在等你。':'回程的左右会对调，继续往同一侧摆能收齐鳞片。')+'</p>'+
           call('cross:exit',upper?'走进云海里':'回到申城','right')+button(upper?'cross:down':'cross:up','跟着鱼灯返航','yPlain')+mount+end
      }
      let guide=hand?'按住 A，金弧内松开。左摇杆选边拿鳞片。LB 追索，← 自动游览，Y 离开。':phone?'按住飞索，金弧内松开。摇杆选边拾鳞片。追索可直达下一站，点观光自动走完。':'按住空格，进金弧松手。按 A 或 D 收一侧的鳞片。Q 追索，T 自动游览，E 离开。';
      return begin+title('08 跳　/　'+m.scales.length+' 枚鎏金鳞','一路荡上云端')+
          '<div class="yNet">'+Array.from({length:8},(_,i)=>'<i title="第 '+(i+1)+' 跳"><em class="'+(m.scales.includes(i*2)?'found':'')+'">◆</em><em class="'+(m.scales.includes(i*2+1)?'found':'')+'">◆</em></i>').join('')+'</div>'+
          '<p>'+guide+'八连金弧且无回跳可得金鳞。用过追索就不记最快时间。集齐十六鳞，解锁坐骑「追日」。</p>'+
          '<div class="yResults">'+['上行','下行'].map((a,i)=>'<span>'+a+'　'+(m.best[i]?skyClock(m.best[i]):'—')+'<br>金鳞 '+m.gold[i]+'　'+m.perfect[i]+'/8 金弧</span>').join('')+'</div>'+
          '<div class="yOptions">'+tideChoices().map(([act,label],i)=>button('cross:'+act,label,'yPlain'+(rideSelect===i?' chosen':''))).join('')+'</div>'+(sky.s?.tide?'':mount)+end
   }
   function cross(dir){
      if(dir==='mount'&&v.tide.scales.length===16){
         api.go(()=>{
            g.d.openWorld('port',{x:-82.122,y:7.166,z:436.274,a:-.037,name:'追日　·　金鳞踏浪'});
            g.birds.change(9);g.birds.summon(true);
            const q=g.birds.s;
            if(q){q.throttle=true;q.speed=28;q.prompt=9}
            g.weather.quick(17.612,.012);
            g.d.refresh(0,true);g.snap();g.d.savePoint();g.book.persist()
         });return
      }
      if(dir==='resume'){g.close();return}
      if(dir==='exit'){sky.dismount();return}
      if(dir==='keep'&&v.tide.slot){let c=v.tide.slot;api.go(()=>sky.beginTide(c.way,c));return}
      api.go(()=>sky.beginTide(dir==='down'?-1:1))
   }
   function cover(){
      let first=firstUnsent(v),done=minutesFor(v);
      return '<section class="yFront">'+plate()+'<div class="yBig"><em>寄往零点零七分</em><h1>云海里</h1><span>第 八 站　/　丢失的七分钟</span></div>'+
         '<div class="yCard"><span class="yPerforation"></span>'+title('NO. 08　/　SHENCHENG','一张没有日期的票')+
         '<p>申城有一条不在地图上的弄堂。<br>雨点往天上落，钟停在零点零七。<br>末班电车里，给你留了两个座位。</p>'+
         '<div class="yReceipt"><b>始发　云海里口</b>'+icon('right')+'<b>明天总站</b></div>'+
         '<div class="yCounter">'+icon('time')+' '+done+' / 7 分钟　 ·　'+v.ends.length+' / 3 结局</div>'+
         call('go',active()?'继续云上漫游':v.active?'回到 '+skyBlocks[v.at].name:done===7&&v.ends.length?'再坐一次电车':v.seen?'前往 '+skyBlocks[first].name:'剪票上车')+
         button('page:stops','选站出发','yPlain')+'</div></section>'
   }
   function routeInfo(){
      return '<section class="yTwin">'+plate()+'<div class="yText">'+title('AIR MAIL　 /　16','十六道风门')+
        '<p>离开大站后，看向内圈的小屋顶。每座屋顶飘着一只金燕，靠近就能收进手册。</p>'+
        '<div class="yCounter">'+v.stamps.length+' / 16 邮戳　 ·　'+v.clears+' 次完赛</div>'+
        '<p>'+(g.controls().pad?'↑ 对准，LB 收索。进金区按 RB 乘风，→ 回门加 2.77 秒。':g.book.save.settings.touch?'点对准、收索。进金区点乘风，回门加 2.77 秒。':'G 对准，Q 收索。进金区按 B 乘风，R 回门加 2.77 秒。')+'38 秒内乘风至少 9 次就能拿金燕。</p>'+ 
        '<h3>最快一圈　'+(v.bestTime?skyClock(v.bestTime):'未完赛')+'</h3>'+ (v.clears?'<div class="yWinners">最长连击 '+v.bestChain+'　 ·　金燕 '+v.gold+' 枚</div>':'')+
        call('loop','开始计时','flag')+
        (v.stamps.length<16?button('stamp','寻找下一枚邮戳','yPlain'):button('ticket','查看纪念车票','yPlain'))+'</div></section>'
   }
   function chooseStop(album){
      let i=index,b=skyBlocks[i],a=minutes[i],open=i!==7||minutesFor(v)===7,seen=i===7?v.ends.length>0:choice(v,i);
      let art=seen||v.finds[i]===2?still(i,'yHeroArt'):plate();
      let picked=seen?i===7?endings[v.last]:v.decisions[i]?a.later:a.home:null;
      let stations=skyBlocks.map((stop,n)=>{
         let lit=n===7?v.ends.length?'到站':minutesFor(v)<7?'待开启':'终章':choice(v,n)||((v.finds[n]||0)+' / 2');
         return button('stop:'+n,'<i>'+pad(n+1)+'</i><div><strong>'+stop.name+'</strong><small>'+minutes[n].title+'</small></div><b>'+lit+'</b>',
             'yStopRow'+(n===index?' active':'')+(choice(v,n)||n===7&&v.ends.length?' punched':''),'aria-pressed="'+(n===i)+'"')
      }).join('');
      let scenes=album&&i===7?'<div class="yResults">'+endings.map(([title],k)=>button('end:'+k,v.ends.includes(k)?title:'未收录','yPlain',v.ends.includes(k)?'':'disabled')).join('')+'</div>':'';
      let about=album&&seen?'<h3>'+picked[0]+'</h3><p>'+picked[1]+'</p>':open?'<p>'+a.brief+'</p>':'<p>把七张车票交给它们的收件人，明天总站的失物柜就会打开。</p>';
      let prime=album&&seen?call('look','翻开回忆','tape'):call('enter',open?(active()?'追踪本章':seen?'再访本站':'去这一站'):'寻找剩下的失物');
      let extra=album&&seen?(i<7?button('again','重寄这一分钟','yPlain'):call('fast','去总站','wing','yGold')):active()&&open?button('fast','直达站台','yPlain'):'';
      let last=seen&&i<7&&!album?button('redo','重玩谜题','yPlain'):'';
      if(album)last+=button('chat',icon('radio')+' 车厢闲话','yPlain');
      return '<section class="ySelect"><div class="yRack">'+stations+'</div><article class="yBoard">'+art+
           '<div class="yFilmTitle">'+title('STOP '+pad(b.i+1)+'　 /　'+b.en,album?a.title:b.name)+'</div>'+
           '<div class="yExplain">'+about+scenes+'<div class="yBottom">'+prime+extra+last+'</div></div></article></section>'
   }
   function instructions(){
      const gamepad=g.controls().pad;
      let tips=[
        ['W A S D','左摇杆','移动与转向','踏进发光的金环。按 F 读地面的线索，空中的线索飞近就能收取。'],
        ['左键  /  Q','A  /  LB','飞索与定点收索','按住飞索自动摆荡，松开保留惯性。看准移动电车的车顶，用收索追上它。'],
        ['T  /  G','←  /  ↑','领航与对准','找不到路就按 T 展翼，飞向当前目标。再按 T 接管。G 会转向目标。'],
        ['X  /  F','→  /  X','叫车与下车铃','X 叫车，F 拉铃。V 换镜头，B 重听车厢闲话。按 Q 登上车顶，按 E 起跳。'],
        ['R  /  M','查看键','回站与选站','按 R 回到最近的站。M 打开手册，选择直达或重新追踪。所有线索和选择都能保存。'],
        ['P  /  H','↓','拍照与隐藏界面','从车顶、桥上或钟楼拍一张云海里的明信片。在这里还能切换光线。']
      ];
      return '<section class="yGuide"><article>'+title('FIELD GUIDE　 /　07','沿着雨滴，往上飞')+
        '<div class="yNotes">'+tips.map(([key,pad,hint,desc])=>'<div><b>'+hint+'</b><em>'+(gamepad?pad:key)+'</em><p>'+desc+'</p></div>').join('')+'</div>'+
        '<div class="yBottom">'+call('go',active()?'回到游戏':'剪票上车')+(!g.book.save.settings.soften?button('opening','重看进站','yPlain'):'')+button('clock','光线　'+['跟随故事','清晨','晴天','夕照','入夜'][v.scheme],'yPlain')+'</div></article>'+
        '<aside>'+still(6)+still(7)+'</aside></section>'
   }
   function chatSheet(){
      let i=index,b=skyBlocks[i],next=skyBlocks[(i+1)%8],seen=v.chats.includes(i);
      let art=v.ends.length?still(7,'yCine'):plate();
      return '<section class="yTale yReadChat">'+art+
        '<article>'+title('CLOUD RADIO　 /　'+v.chats.length+' / 8','车厢闲话')+
        '<h3>'+b.name+' '+icon('right')+' '+next.name+'</h3>'+
        (seen?carriage[i].map(([n,text])=>'<div class="yBubble">'+face(n)+'<p><b>'+cast[n].name+'</b>'+text+'</p></div>').join(''):
         '<p>乘上从本站出发的电车，听完这段闲话就能收进手册。上车按 B 可以随时重新听。</p>')+
        '<div class="yBottom">'+(seen?call('page:album','回到回忆册'):call('listen','从这里乘车'))+
        button('chatStep:less',icon('left'),'yPlain','aria-label="上一段"')+button('chatStep:more',icon('right'),'yPlain','aria-label="下一段"')+'</div></article></section>'
   }
   function storySheet(){
      const i=index,a=minutes[i],reply=a.voices[j];
      let content='';
      if(page==='tale'){
         let before=j<0,n=before?1:reply?.[0],src=before?'云海线':cast[n]?.name;
         content='<span class="yVoice">'+(before?icon('radio'):face(n))+'<strong>'+src+'</strong><em>'+pad(j+2)+' / '+pad(a.voices.length+1)+'</em></span>'+
             '<p class="yLine">'+(before?a.intro:reply[1])+'</p>'+
             '<div class="yBottom">'+(j>=0?button('prior','上一句','yPlain'):'')+call('later',j===a.voices.length-1?i===7?'抵达终点':'寄出这一分钟':'继续')+'</div>'
      }else if(page==='pick'){
         content='<h3>这一分钟，交给谁？</h3><p>选择会改变总站的灯与故事结局。之后可以在回忆里重寄。</p>'+
            '<div class="yOptions">'+[a.home,a.later].map(([name],n)=>button('send:'+n,'<small>'+(n?'转寄  ·  明天':'归还  ·  原主')+'</small><b>'+name+' '+icon('right')+'</b>',(n?'amber ':'')+(slot===n?'active':''))).join('')+'</div>'
      }else{
         let terminus=i===7,ending=terminus?endings[last??v.last]:v.decisions[i]?a.later:a.home;
         content='<h3>'+ending[0]+'</h3><p class="yLine">'+ending[1]+'</p>';
         if(result)content+='<small class="yLoot">'+result+'</small>';
         if(terminus&&(!read||endingFor(v)===(last??v.last)))content+='<div class="ySplit">归还 '+(7-tomorrow(v))+' 分　 ·　转寄 '+tomorrow(v)+' 分　 ·　结局 '+v.ends.length+' / 3</div>';
         if(terminus&&v.ends.length){
            let on=g.book.save.theme===30,tip=g.controls().pad?'LS  ':g.book.save.settings.touch?'':'V  ';
            content+=button('putOn',icon('wing')+(on?'已装备':tip+'装备')+'「七分晴」<span>'+v.decisions.map(k=>'<i'+(k?' class="gold"':'')+'></i>').join('')+'</span>','yPlain yPlume',on?'disabled':'')
         }
         content+='<div class="yBottom">'+(read?call('page:album','回到回忆册'):terminus?
            call('rideEnd','坐上返程电车')+button('drop','飞回地面','yPlain'):
            call('ride','乘车去 '+skyBlocks[firstUnsent(v)].name)+button('next','自行飞过去','yPlain'))+'</div>'
      }
      return '<section class="yTale">'+still(i,'yCine')+'<article>'+title('0'+(i+1)+'　 /　'+skyBlocks[i].name,a.title)+content+'</article></section>'
   }
   function keyhole(){
      let i=index,[brief,turn,hit]=puzzleInfo[i],a=minutes[i];
      const padOn=g.controls().pad,grid=[0,1,3,5].includes(i);
      return '<section class="yLock"><canvas aria-label="'+a.play+'"></canvas>'+
         '<article>'+title('0'+(i+1)+'　/　'+a.thing,a.play)+'<p>'+brief+'</p>'+
         '<div class="yHands">'+
          button('left',icon('left'),'yTurn','aria-label="左"')+
          '<b>'+turn+'<small>'+(padOn?'十字键':'A　D')+'</small></b>'+
          button('right',icon('right'),'yTurn','aria-label="右"')+
          (grid?button('up',icon('up'),'yTurn','aria-label="上"')+
           '<b>'+(i===0?'换位':i===3?'换圈':'换行')+'<small>'+(padOn?'上 / 下':'W　S')+'</small></b>'+
           button('down',icon('down'),'yTurn','aria-label="下"'):'')+
          '</div>'+button('pick',hit+'<span>'+(padOn?'A':'F')+'</span>','yPrime yStrike')+
          '<div class="yBottom">'+button('tip','提示  ·  '+(padOn?'Y':'T'),'yPlain')+
             button('assist','帮我解开','yPlain','hidden')+
             button('reset','重新开始','yPlain')+'</div>'+
         '</article></section>'
   }
   function resultSheet(){
      return '<section class="yTwin yAward">'+still(6)+
        '<div class="yText">'+title('WIND TOUR　 /　16'+(data.best?'　 ·　新纪录':''),data.rank||'风门全亮')+
        '<div class="yCounter">'+skyClock(data.time)+'</div>'+
        '<p>乘风 '+(data.perfect||0)+' 次　·　最高 '+(data.chain||0)+' 连击<br>回门 '+data.retry+' 次，已计入用时。<br>共收集 '+v.stamps.length+' / 16 枚云邮戳</p>'+
        call('loop','再飞一圈','wing')+button('ticket','查看纪念车票','yPlain')+
        button('resume','回到云海里','yPlain')+'</div></section>'
   }
   function souvenir(){
       return '<section class="ySouvenir"><canvas aria-label="云海线全程车票"></canvas>'+
        '<div class="yBottom">'+call('print','保存纪念票','download')+button('page:route','回到风门','yPlain')+
         (active()?button('resume','继续漫游','yPlain'):'')+'</div></section>'
   }
   function nav(){
      const desk=pages.includes(page)&&!sky.s?.tide;
      return '<header class="yHead"><div class="yMark">'+icon('wing')+'<b>云海线</b><em>07　/　08</em></div>'+
         (desk?'<nav>'+pages.map((key,k)=>button('page:'+key,names[k],key===page?'active':'','aria-pressed="'+(key===page)+'"')).join('')+'</nav>':
          '<div class="yStripes"></div>')+
         button('close',icon('close'),'yClose','aria-label="返回"')+'</header>'
   }
   function footer(){
      let desk=pages.includes(page)&&!sky.s?.tide,padOn=g.controls().pad;
      let tips=page==='tide'?padOn?'方向键上下选择　A 确定':'W S 选择　回车确定　Shift + J 打开灯鲤渡':page==='lock'?'点击图案也能操作':page==='tale'||page==='pick'||page==='letter'?padOn?'方向键选择　 A 确认':'A D 选择　F 继续':
           desk?padOn?'LB RB 翻页　方向键选择　A 确认':'A D 翻页　W S 选站　回车确定':'申城飞索 07　 /　午夜电台';
      return '<footer class="yFoot"><span>'+tips+'</span>'+
         (active()&&desk?button('drop',icon('down')+' 飞回地面')+button('leave','返回天台'):'')+
         button('close',page==='lock'?'稍后再解':page==='tale'||page==='pick'?'离开回忆':active()?'回到游戏':'返回','yExit')+'</footer>'
   }
   function clear(){paint?.clear();paint=null}
   function render(){
      clear();
      let saved=one('.yRack',host)?.scrollTop??0;
      if(page!=='lock')game=null;
      let content=page==='tide'?river():page==='crossed'?river(true):page==='cover'?cover():page==='how'?instructions():page==='route'?routeInfo():
           page==='stops'||page==='album'?chooseStop(page==='album'):page==='lock'?keyhole():
           page==='ticket'?souvenir():page==='result'?resultSheet():page==='carNotes'?chatSheet():storySheet();
      host.innerHTML='<div class="yScroll"><div class="yDesk yPage-'+page+'">'+nav()+content+footer()+'</div></div>';
      for(let e of host.querySelectorAll('[data-yart]'))e.src=window.LANEART[+e.dataset.yart];
      let rack=one('.yRack',host);
      if(rack){
         rack.scrollTop=saved;
         let row=one('.active',rack);
         if(row){
            let a=row.getBoundingClientRect(),b=rack.getBoundingClientRect();
            if(a.top<b.top)rack.scrollTop+=a.top-b.top;
            if(a.bottom>b.bottom)rack.scrollTop+=a.bottom-b.bottom;
            if(a.left<b.left)rack.scrollLeft+=a.left-b.left;
            if(a.right>b.right)rack.scrollLeft+=a.right-b.right
         }
      }
      if(page==='lock'){
         game=winding(index,(fx,vol)=>g.sound.fx(fx,vol),()=>{
            page='tale';j=-1;render()
         });
         paint=drawLocks(one('canvas',host),game,()=>paint?.draw());
         paint.draw()
      }else if(page==='ticket'){
         paint=punchTicket(one('canvas',host),v)
      }
   }
   function switchTo(to){
      if(pages.includes(to)){read=false;result='';last=undefined;returnTo=to}
      if(to==='tale')j=-1;
      if(to==='pick')slot=Math.max(0,v.decisions[index]);
      page=to;render()
   }
   function mount(i,free=false,opening=false){
      if(i===7&&minutesFor(v)<7&&!free)i=firstUnsent(v);
      api.go(()=>{sky.start(i,free);if(opening)sky.revealStation()})
   }
   function close(){
      if(page==='crossed'){sky.dismount();return}
      if(read||page==='ticket'||returnTo==='album'&&!pages.includes(page)){
         switchTo(page==='ticket'?'route':'album');return
      }
      if(!active()&&!pages.includes(page)&&page!=='result'){switchTo('stops');return}
      api.back()
   }
   function advance(){
      if(++j<minutes[index].voices.length){render();return}
      if(read){switchTo('letter');return}
      if(index!==7){switchTo('pick');return}
      let r=sky.complete();
      if(!r){index=firstUnsent(v);switchTo('stops');return}
      result=r.fresh?'新结局　·　+1680 金币　 +680 经验':'结局已收录';
      last=r.j;switchTo('letter')
   }
   function lockAct(k){
      if(k==='tip'){
         game.tip();
         let on=game.o.help;
         one('[data-act="sky07:assist"]',host).hidden=!on;
         one('[data-act="sky07:reset"]',host).hidden=on;
         one('[data-act="sky07:tip"]',host).textContent=(on?'收起':'提示')+'  ·  '+(g.controls().pad?'Y':'T')
      }else if(k==='assist'&&game.o.help)game.assist();
      else if(k==='pick')game.pick();
      else if(k==='left'||k==='right')game.turn(k==='left'?-1:1);
      else if(k==='up'||k==='down')game.turn(k==='up'?-1:1,true);
      else if(k==='reset'){render();return}
      paint?.draw()
   }
   function act(k,arg){
      if(k==='close'){close();return}
      if(k==='cross'){cross(arg);return}
      if(page==='lock'){lockAct(k);return}
      if(k==='page'){switchTo(pages.includes(arg)?arg:'cover');return}
      if(k==='chat'){read=true;switchTo('carNotes');return}
      if(k==='chatStep'){index=(index+(arg==='less'?7:1))%8;render();return}
      if(k==='listen'){
          api.go(()=>{
             sky.start(index,true);sky.board(index,false);
             sky.key('b')
          });
          return
      }
      if(k==='putOn'&&v.ends.length&&page==='letter'&&index===7){
         let b=g.book;
         if(b.save.theme===30)return;
         b.add('themes',30);b.save.theme=30;g.fly.pickTheme(30);g.tweaked();
         b.persist();g.sound.fx('wings',.686);
         render();return
      }
      if(k==='resume'){api.close();return}
      if(k==='opening'){mount(0,v.decisions[0]>=0,true);return}
      if(k==='go'){
         if(active()){api.close();return}
         mount(v.active?v.target:firstUnsent(v),v.active?v.free:v.ends.length>0&&firstUnsent(v)===7,!v.seen);
         return
      }
      if(k==='stop'){index=+arg;render();return}
      if(k==='fast'||k==='enter'){
         let i=index===7&&minutesFor(v)<7?firstUnsent(v):index;
         if(k==='enter'&&active()&&!(v.decisions[i]>=0)){sky.next(i,false);return}
         mount(i,v.decisions[i]>=0);return
      }
      if(k==='look'||k==='end'){
         read=true;last=k==='end'?+arg:v.last;
         result='';switchTo('tale');return
      }
      if(k==='again'||k==='redo'){
         returnTo=page;read=false;result='';switchTo(k==='again'?'pick':'lock');return
      }
      if(k==='later'){advance();return}
      if(k==='prior'){j=Math.max(-1,j-1);render();return}
      if(k==='send'){
         let first=sky.choose(index,+arg);
         result=first?'分钟已送达　·　+'+(320+40*index)+' 金币　 +128 经验':'车票已改寄';
         read=returnTo==='album';
         switchTo('letter');return
      }
      if(k==='ride'||k==='next'){
         let i=firstUnsent(v);
         if(!active()){mount(i);return}
         sky.next(i,k==='ride');return
      }
      if(k==='rideEnd'){api.go(()=>{sky.start(7,true);sky.board(7,false)});return}
      if(k==='leave'||k==='drop'){sky.leave(k==='drop');return}
      if(k==='loop'){api.go(()=>sky.beginLoop());return}
      if(k==='stamp'){api.go(()=>{if(!active())sky.start(0,true);sky.stampRoute()});return}
      if(k==='ticket'){switchTo('ticket');return}
      if(k==='print'){paint?.save();return}
      if(k==='clock'){
         v.scheme=(v.scheme+1)%5;g.book.persist();
         if(active())sky.lighting();
         render()
      }
   }
   function key(k,repeat=false){
      if(k==='esc'||k==='tab'||k==='m'){if(!repeat)close();return true}
      let ok=k==='enter'||k==='f'||k===' ',side=k==='a'||k==='prev'?-1:k==='d'||k==='next'?1:0,
          vert=k==='w'?-1:k==='s'?1:0;
      if(repeat&&!(vert||side))return true;
      if(page==='lock'){
         if(ok)act('pick');
         else if(k==='t'||k==='e')act('tip');
         else if(k==='r')act('reset');
         else if(k==='v'&&game.o.help)act('assist');
         else if(side)act(side<0?'left':'right');
         else if(vert)act(vert<0?'up':'down')
      }else if(page==='crossed'){
         if(ok)cross('exit');
         else if(k==='v')cross('mount');
         else if(k==='e')cross(data.cross?.way>0?'down':'up')
      }else if(page==='tide'&&(!side||sky.s?.tide)){
         const rows=tideChoices(),n=rows.length;
         if(k==='v'&&!sky.s?.tide)cross('mount');
         else if(vert){rideSelect=(rideSelect+vert+n)%n;render()}
         else if(ok)cross(rows[rideSelect][0]);
         else if(k==='e')close()
      }else if(page==='carNotes'){
         if(side||vert)act('chatStep',(side||vert)<0?'less':'more');
         else if(ok){if(v.chats.includes(index))act('page','album');else act('listen')}
      }else if(page==='tale'){
         if(ok||side>0&&!repeat)act('later');
         else if(side<0&&!repeat)act('prior')
      }else if(page==='pick'){
         if(side||vert){slot=1-slot;render()}
         else if(ok)act('send',slot)
      }else if(page==='letter'){
         if(k==='v'){act('putOn');return true}
         if(ok||k==='e'){
            if(read)act('page','album');
            else if(index===7)act(k==='e'?'drop':'rideEnd');
            else act(k==='e'?'next':'ride')
         }
      }else if(page==='result'){
         if(ok)act('loop');else if(k==='e')act('ticket')
      }else if(page==='ticket'){
         if(ok)act('print')
      }else if(side){
         switchTo(pages[(pages.indexOf(page)+side+pages.length)%pages.length])
      }else if(page==='stops'||page==='album'){
         let seen=index===7?v.ends.length:v.decisions[index]>=0;
         if(vert)act('stop',(index+vert+8)%8);
         else if(ok)act(page==='album'&&seen?'look':'enter');
         else if(k==='e')act(page==='album'&&seen&&index<7?'again':'fast');
         else if(k==='v'&&page==='album')act('chat');
         else if(k==='v'&&seen&&index<7)act('redo')
      }else if(page==='route'){
         if(ok)act('loop');else if(k==='e')act(v.stamps.length===16?'ticket':'stamp')
      }else if(ok)act('go');
      else if(k==='e'&&page==='how')act('clock');
      else if(k==='e'&&page==='cover')switchTo('stops');
      if(pages.includes(page)&&active()&&k==='minus')act('leave');
      if(pages.includes(page)&&active()&&k==='plus')act('drop');
      return true
   }
   function tick(dt){
      if(game&&!document.hidden&&!api.alert){game.tick(dt);if(game)paint?.draw()}
      return true
   }
   render();
   return {act,key,tick,get page(){return page},get lock(){return game},get index(){return index},hide:clear}
}
