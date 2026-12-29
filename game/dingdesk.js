import {action,icon,cls,one,all,pad,len} from './design';
import {map17} from './dingchart';
import {settle17,end17,endings17,got17,objects17,stories17} from './dingstories';
import {routeStops as stops,gap17,loop17,route17} from './dingline';
import {bellIcon} from './dinghud';
import {portrait17} from './dingfilm';
import {issueTicket} from './dingprint';
import {publicSeats,passengers17} from './dingcast';
const button=(k,text,c='',attrs='')=>action('d17:'+k,text,c,attrs);
const mini=(k,id,label,c='')=>button(k,icon(id),'d17little '+c,'title="'+label+'" aria-label="'+label+'"');
const {floor,max}=Math;
const wrap=(k,n=17)=>((k%n)+n)%n;
const clock=time=>pad(floor(time/60))+':'+pad(floor(time%60));
const section=['环线图','车中人','车票夹','怎么玩'];
const channel=['line','talk','album','how'];
const glyph=['map','pair','checkin','book'];
const seatNames=['后门对面','左侧靠窗','车身右侧','右侧靠窗','末排左窗','末排正中','末排右窗'];
const dial=(v,n,c)=>'<div class="d17dial '+c+'"><b>'+v+'</b><small>'+n+'</small></div>';
const tip=(n,title,text)=>'<div class="d17tip"><b>'+n+'</b><div><strong>'+title+'</strong><p>'+text+'</p></div></div>';
const roundNum=i=>i>16?i===17?'售':'驾':pad(i+1);
const stationFor=i=>i===17?'售票员':i===18?'驾驶员':stops[i].name;
const sum=(v,i)=>+got17(v,i,0)+ +got17(v,i,1);
export function tramDesk(g,api,data={}){
   const host=api.layer,t=g.tram,p=t.p,{save}=g.book,v=save.coach17;
   const film=portrait17(g);
   const on=()=>!!t.s;
   let pos=Number.isInteger(data.i)?wrap(data.i):t.aboard?p.next.i:g.active?t.closest().i:v.first?v.number:1;
   let who=Number.isInteger(data.person)?wrap(data.person,19):on()?p.prev.i:pos;
   let page=data.page||'line',path=-1,option=0,chapter=data.chapter||0,tabMode=false;
   const sound=(kind='ding',volume=.24)=>g.sound.fx(kind,volume);
   const riders=()=>t.people.map(o=>o.i).concat(17,18);
   const closeEnough=i=>!!t.s&&riders().includes(i);
   const featured=()=>stories17[who];
   const h=(k,txt)=>'<kbd>'+(g.controls().pad?txt:k)+'</kbd>';
   const m=()=>save.settings.touch;
   const head=()=>'<header class="d17head">'+mini('back','left','返回','d17back')+
      '<div class="d17mark"><b>17</b></div><div class="d17logo"><strong>十七路电车</strong><span>申 城 交 通　 /　玉 兰 号</span></div>'+
      '<nav>'+section.map((n,i)=>button('tab:'+i,icon(glyph[i])+n,activePanel()===i?'on':'','aria-pressed="'+(activePanel()===i)+'"')).join('')+'</nav>'+
      mini('leave','close','关闭手册','d17exit')+'</header>';
   const activePanel=()=>page==='answer'?1:page==='end'?2:max(0,channel.indexOf(page));
   function footer(){
      let left=on()?'车门已关闭，翻手册时电车会等你。':t.roof?'车顶停驻中　·　合上手册可直接起飞':'玉兰号　·　'+len(route17.length)+'　/　全程 '+clock(loop17);
      if(on())left='阅览中暂停行车　·　'+(t.s.exit>=0?'预约 '+stops[t.s.exit].name+' 下车':'全程循环');
      const spin=h('A D','← →')+'选择',enter=h('Enter','A')+'确认',back=h('Esc','B')+'返回',change=h('[ ]','LB RB')+'翻页';
      let keys=page==='line'?spin+change+h('F','X')+'车顶'+enter:page==='how'?change+back:spin+change+enter;
      if(page==='album')keys=h('W S','↑ ↓')+'选票'+spin+h('P','RS')+'出票'+enter;
      return '<footer class="d17foot"><span>'+icon('time')+left+'</span><div>'+(m()?'触碰站牌和票根查看详情':keys)+'</div></footer>'
   }
   function slab(i){
      const q=stops[i],next=stops[(i+1)%17],same=p.dock?.i===i;
      const wait=same?0:gap17(t.time,q.at,loop17);
      const arrived=v.stops.includes(i),bell=v.bells.includes(i);
      const no=pad(i+1);
      const status=on()?same?'正在停靠':clock(wait)+' 后抵达':g.active&&t.active?same?'请上车':clock(wait)+' 后到站':q.place;
      const first=on()?same?'立即下车':t.s.exit===i?'取消预约':'预约下车':'从本站上车';
      let buttons=button('start',icon('bus')+first,'d17main')+button('roof',icon('wing')+(on()?'上车顶':'车顶出发'),'d17wing');
      let quick=on()?button('seat',icon('pair')+seatNames[publicSeats.indexOf(t.s.seat)],'d17small'):button('visit',icon('pin')+'到站台','d17small');
      if(i===2)quick+=button('market',icon('bowl')+'逛菜场','d17small');
      let rider=passengers17[i].name;
      return '<article class="d17slab"><div class="d17art"><img alt="" draggable="false" id="d17art"><i></i>'+
          '<small>玉兰号　/　复驶纪念</small><strong>到站请响铃</strong>'+
          '<aside><b>17</b><em>夜 班 环 线</em></aside></div>'+
          '<div class="d17fare"><div class="d17index"><b>第 '+no+' 站</b><i></i><strong>'+status+'</strong></div>'+
          '<div class="d17stop">'+mini('prev','left','上一站')+'<h2>'+q.name+'</h2>'+mini('next','right','下一站')+'</div>'+
          '<div class="d17listing"><span>'+icon('right')+next.name+'　'+len(q.line.dist)+'</span><div>'+
          '<em class="'+(arrived?'got':'')+'">'+icon('checkin')+'站章</em><em class="'+(bell?'got':'')+'">'+bellIcon+'铃票</em></div></div>'+
          '<p>'+q.quote+'</p></div>'+
          '<div class="d17stub"><div class="d17perforation"></div><div class="d17row">'+buttons+'</div>'+
          '<div class="d17row d17quick">'+quick+button('story:'+i,'与'+rider+'交谈 '+icon('right'),'d17small')+'</div></div></article>'
   }
   function plan(){
      return '<div class="d17inside d17route">'+slab(pos)+'<article class="d17plan"><header><div>'+icon('map')+'玉兰号行车图</div>'+
        button('minute',icon('time')+'快车 · 慢三分钟','d17run')+'</header><div class="d17mat">'+map17(g,pos,v)+'</div>'+
        '<footer><span><b></b>已到 '+v.stops.length+'</span><span><b></b>铃票 '+v.bells.length+'</span><span><b></b>已选</span>'+
        '<strong>'+icon('bus')+(p.dock?p.prev.name+' 停靠中':p.prev.name+' → '+p.next.name)+'</strong></footer></article></div>'
   }
   function passengers(){
      const story=featured();
      let current=on()?riders():[];
      let row=(o)=>{
         const n=sum(v,o.i),inside=current.includes(o.i);
         return button('pick:'+o.i,'<b>'+roundNum(o.i)+'</b><div><strong>'+o.name+'</strong><small>'+stationFor(o.i)+'</small></div>'+
           (inside?icon('bus'):n===2?icon('check'):'<em>'+n+'/2</em>'),'d17guest'+(o.i===who?' on':'')+(inside?' here':''),'aria-pressed="'+(o.i===who)+'"')
      };
      let list=stories17.filter(o=>!current.includes(o.i));
      if(!on())list.unshift(...list.splice(17));
      return '<div class="d17inside d17travelers"><article class="d17list"><header><h2>同车的人</h2><span>已交谈　'+v.heard.length+' / 19</span></header>'+
       '<div class="d17scroll">'+(on()?'<h3>'+icon('bus')+'本段同车</h3><div>'+current.map(i=>row(stories17[i])).join('')+'</div><h3>其他站台上车</h3>':'')+'<div>'+list.map(row).join('')+'</div></div></article>'+
       '<aside class="d17front"><div class="d17art"><img alt="" draggable="false" id="d17art"><i></i><small>十七路　/　'+stationFor(who)+'</small><strong>'+story.name+'</strong></div>'+
       '<div class="d17fare"><div class="d17index"><b>乘客故事　'+pad(who+1)+'</b><i></i><strong>'+sum(v,who)+' / 2</strong></div>'+
       '<h2>'+story.title+'</h2><p>'+story.line+'</p>'+
       '<div class="d17objects">'+story.paths.map((p,j)=>'<span>'+icon(got17(v,who,j)?'checkin':'lock')+(got17(v,who,j)?p.object:'未收录')+'</span>').join('')+'</div></div>'+
       '<div class="d17stub"><div class="d17perforation"></div>'+
       '<div class="d17row">'+button('speak',icon('story')+(closeEnough(who)?'坐下来聊聊':on()?'换乘去找'+story.name:'上车交谈'),'d17main')+
       button('file',icon('checkin')+'车票夹','d17wing')+'</div></div></aside></div>'
   }
   function album(){
      const st=featured(),have=got17(v,who,option),part=st.paths[option],last=end17(v);
      const slugs=stories17.map(o=>{
          const taken=sum(v,o.i);
          return button('file:'+o.i,'<strong>'+roundNum(o.i)+'</strong><span>'+o.name+'</span><i class="d17dots"><u class="'+(got17(v,o.i,0)?'p':'')+'"></u><u class="'+(got17(v,o.i,1)?'p':'')+'"></u></i>',
             'd17chit'+(who===o.i?' on':'')+(taken===2?' full':''),'aria-pressed="'+(who===o.i)+'"')
      }).join('');
      return '<div class="d17inside d17album"><div class="d17book"><header>'+dial(objects17(v)+'/38','纪念物','')+
        dial(v.stops.length+'/17','到站章','')+dial(v.bells.length+'/17','准点铃票','')+dial((v.metres*.001).toFixed(1),'乘车公里','')+'</header>'+
        '<div class="d17chits">'+slugs+button('end',icon(last?'bloom':'lock')+(last===2?'终页':'尾声'),'d17chit d17coda')+'</div>'+
        '<p>'+icon('bloom')+(last===2?'两篇尾声已装订。可以翻到最后，给自己留一张全程票。':last?'补齐 38 件纪念物，翻阅终页。':'集齐全线站章、铃票，和 19 个人聊过后解锁尾声。')+'</p></div>'+
        '<article class="d17sheet"><div class="d17prints"><div class="d17stamp">'+(have?'<b>17</b><span>申 城 复 驶</span>':icon('lock'))+'</div>'+
        '<label>十七路　/　纪念票　No. '+pad(who+1)+(option?' B':' A')+'</label>'+
        '<div class="d17issue">'+mini('prev','left','前一位')+'<h2>'+st.name+'　·　'+stationFor(who)+'</h2>'+mini('next','right','后一位')+'</div>'+
        '<div class="d17tabs">'+[0,1].map(n=>button('side:'+n,(n?'乙联':'甲联')+' '+icon(got17(v,who,n)?'check':'lock'),option===n?'on':'')).join('')+'</div>'+
        '<article><small>'+st.title+'</small><strong>'+ (have?part.object:'等你去收集')+'</strong><p>'+ (have?'「'+part.question+'」':'跟'+st.name+'坐一段车，试试下面这句。')+'</p>'+
        '<blockquote>'+(have?part.answer:'「'+part.question+'」')+'</blockquote></article></div>'+
        '<div class="d17stub"><div class="d17perforation"></div><div class="d17row">'+
        (have?button('issue',icon('download')+'保存纪念票','d17main'):'')+button('speak',icon('story')+(have?'再见面':'上车交谈'),have?'d17wing':'d17main')+'</div></div></article></div>'
   }
   function answer(){
      const st=featured(),piece=path<0?null:st.paths[path];
      const reply=st.paths.map((p,j)=>button('reply:'+j,'<b>'+(j?'乙':'甲')+'</b><span>'+p.question+'</span>'+icon(got17(v,who,j)?'check':'arrow'),'d17reply'+(option===j?' on':''))).join('');
      return '<div class="d17cinema"><header>'+button('talk',icon('left')+'同车的人','d17veil')+'<span>第 '+pad(who+1)+' 话　/　'+st.title+'</span>'+
         button('leave','回到车厢'+icon('close'),'d17veil')+'</header>'+
         '<div class="d17script"><nav>'+mini('prev','left','上一位')+
         '<span>'+st.name+'</span>'+mini('next','right','下一位')+
         '<small>'+stationFor(who)+(who<17?' 上车':'')+'</small>'+(piece?'<strong>'+icon('checkin')+'收到 '+piece.object+'</strong>':'')+
         '</nav><article><p>'+(piece?piece.answer:st.line)+'</p><div class="d17choices">'+
          (piece?button('issue',icon('download')+'保存纪念票','d17reply')+
          button('again',icon('undo')+'换个回答','d17reply')+button('next','下一位'+icon('right'),'d17reply on'):reply)+'</div></article></div></div>'
   }
   function guide(){
      return '<div class="d17inside d17how"><aside class="d17guideart"><img alt="" draggable="false" id="d17art"><article><small>玉 兰 号 复 驶 纪 念</small><h2>给自己留一班车</h2>'+
          '<p>那晚，我们把听众寄来的花笺送回了花店。<br>今天，旧车场里多出了一盏熟悉的灯。</p>'+
          button('petal',icon('letter')+'读前传 · 花信赛','d17veil')+'</article></aside>'+
       '<article class="d17teach"><h2>十七路乘车指南</h2>'+
       tip('01','坐上一班车','在环线图选站，点「从本站上车」。行车时点站名卡，就能预约到站下车。阅览时不计时。')+
       tip('02','听报站，看指针','指针进入金色区域时拉铃，带回下一站的铃票。坐到站就会自动盖章。错过了可以再坐一圈。')+
       tip('03','和邻座聊几句','每站上来一位乘客，四站后下车。选「交谈」听他们讲话。两种回答各有一件纪念物，都能收藏。')+
       tip('04','从屋顶跃上电车','在附近朝电车飞，看见「飞索追车」就交互。车顶上可进车厢，也能借速度弹射。车内可直接起飞。')+
       '<p>'+(m()?'触碰下方按钮操控，拖动画面环顾车厢。':g.controls().pad?'X 交互　RB 拉铃　LB 车顶　Y 弹射　RS 换视角　↑ 交谈':'F 交互　B 拉铃　Q 车顶　E 弹射　V 视角　G 交谈　W / S 换座　P 留影')+'</p>'+
       button('line','查看环线图'+icon('right'),'d17main')+'</article></div>'
   }
   function ending(){
      const e=endings17[chapter];
      return '<div class="d17inside d17end"><img alt="" id="d17art"><article><label>'+icon('bloom')+'十七路 · '+(chapter?'终页':'尾声')+'</label><h2>'+e[0]+'</h2>'+
        '<p>'+e[1]+'</p><div>'+button('issue',icon('download')+'保存全程票','d17main')+(end17(v)>1?button('flip',chapter?'翻到尾声':'翻到终页','d17veil'):'')+button('file','回到票夹','d17veil')+'</div></article></div>'
   }
   function render(){
      if(page==='answer'&&!closeEnough(who))page='talk';
      if(page==='end'&&!end17(v))page='album';
      if(page==='answer')film.cut(who,path<0?3:4.5);
      else film.close();
      Object.assign(data,{i:pos,person:who,page,chapter});
      host.className='tram d17-'+page;
      const markup=page==='line'?plan():page==='album'?album():page==='talk'?passengers():page==='how'?guide():page==='end'?ending():answer();
      host.innerHTML=page==='answer'?markup:'<div class="d17shell">'+head()+markup+footer()+'</div>';
      const art=one('#d17art',host);
      if(art)art.src=window.LANEART[page==='talk'||page==='how'||page==='end'&&!chapter?11:13];
      if(page==='talk'){
          const sc=one('.d17scroll',host),q=one('.d17guest.on',host);
          const r=sc.getBoundingClientRect(),a=q.getBoundingClientRect();
          if(a.bottom>r.bottom-1)sc.scrollTop+=a.bottom-r.bottom+6
      }
      if(page==='answer')film.paint()
   }
   function show(n){
      tabMode=false;page=n;path=-1;
      if(page==='album')option=got17(v,who,0)||!got17(v,who,1)?0:1;
      if(page==='answer')option=+(got17(v,who,0)&&!got17(v,who,1));
      render()
   }
   function readGuest(){
      if(closeEnough(who)){show('answer');return}
      const start=who<17?who:pos;
      api.go(()=>{
         t.depart(start);
         api.show('tram',{i:start,page:'answer',person:who})
      })
   }
   function reply(k){
      if(page!=='answer'||path>=0||k!==0&&k!==1)return;
      path=option=k;
      const reward=!got17(v,who,k);
      if(!v.heard.includes(who))v.heard.push(who);
      if(reward){
         (path?v.pages:v.kind).push(who);
         g.book.reward(122,47);
         if(settle17(g.book))api.toast('「写给这座城的清晨」已装入车票夹　+ 870',3.3)
         sound('farebox',.592);g.book.persist()
      }
      render()
   }
   function moveTo(n){
      if(page==='line')pos=wrap(pos+n);
      else if(page==='answer'||page==='talk'){
         const a=page==='answer'?riders():[...all('.d17guest',host)].map(b=>+b.dataset.act.split(':').at(-1));
         who=a[wrap(a.indexOf(who)+n,a.length)];show(page);return
      }else if(page==='album'){
         who=wrap(who+n,19);
         if(!got17(v,who,option)&&got17(v,who,1-option))option=1-option
      }else if(page==='end'){if(end17(v)===2)chapter=1-chapter}
      render()
   }
   function leave(){if(g.active)api.close();else api.back()}
   function act(k,val){
       if(k==='leave')return leave();
       if(k==='back'){
          if(page==='answer')return show('talk');
          if(page==='end')return show('album');
          api.back();return
       }
       if(k==='line')return show('line');
       if(k==='market')return api.action('market');
       if(k==='minute')return api.action('minute');
       if(k==='petal')return api.action('petal');
       if(k==='tab')return show(channel[wrap(+val,4)]);
       if(k==='stop'){pos=wrap(+val);sound('farebox',.269);render();return}
       if(k==='prev'||k==='next'){moveTo(k==='prev'?-1:1);return}
       if(k==='start'||k==='roof'){
           v.first=true;v.number=pos;
           if(on()){
               api.close();
               if(k==='roof')t.onTop();else t.bookStop(pos)
           }else api.go(()=>t.depart(pos,k==='roof'));
           return
       }
       if(k==='visit')return api.go(()=>t.visit(pos));
       if(k==='seat'&&on()){api.close();t.seat(1);return}
       if(k==='talk'||k==='story'||k==='pick'){
          if(val!=null)who=wrap(+val,19);
          if(k==='pick'&&page==='talk'&&who===data.person)return readGuest();
          if(k==='story')return readGuest();
          return show('talk')
       }
       if(k==='speak')return readGuest();
       if(k==='again')return show('answer');
       if(k==='reply')return reply(+val);
       if(k==='file'){if(val!=null)who=wrap(+val,19);return show('album')}
       if(k==='side'){option=+val;render();return}
       if(k==='flip'){chapter=1-chapter;render();return}
       if(k==='issue'){
           if(page==='answer'&&path<0||page!=='end'&&!got17(v,who,option))return api.toast('先和这位乘客聊聊吧');
           return issueTicket(g,api,featured(),option,page==='answer'?film:null,page==='end'?chapter:-1)
       }
       if(k==='end'){
          if(!end17(v))return api.toast('还差 '+(17-v.stops.length)+' 枚站章、'+(17-v.bells.length)+' 张铃票、'+(19-v.heard.length)+' 位朋友。',3);
          chapter=end17(v)-1;return show('end')
       }
   }
   function key(k,repeat=false){
      if((k==='minute'||k==='t'&&page==='line')&&!repeat){act('minute');return true}
      if(k==='esc'||k==='back'||k==='tram'){
         if(!repeat)act(k==='tram'?'leave':'back');return true
      }
      if(!repeat&&tabMode&&(k==='enter'||k===' ')&&host.contains(document.activeElement)&&document.activeElement.matches('button')){
         document.activeElement.click();return true
      }
      const dir=k==='s'||k==='d'||k==='next'?1:-1;
      if(k==='prev'||k==='next'){
         if(page==='answer')moveTo(dir);else act('tab',activePanel()+dir);
         return true
      }
      if(k==='a'||k==='d'||k==='w'||k==='s'){
         if(page==='answer'&&path<0){option=1-option;all('.d17reply',host).forEach((el,i)=>cls(el,'on',i===option));return true}
         if(page==='album'&&(k==='a'||k==='d')){option=1-option;render();return true}
         if(page==='how'){one('.d17teach',host).scrollBy(0,dir*85);return true}
         moveTo(dir);return true
      }
      if(repeat)return true;
      if(k==='p'&&(page==='answer'||page==='album'||page==='end')){act('issue');return true}
      if(k==='g'){show('talk');return true}
      if(k==='f'&&page==='line'){act('roof');return true}
      if(k==='v'){act(page==='answer'?'again':'file');return true}
      if(k==='e'&&page==='line'){act('visit');return true}
      if(k==='t'||k==='m'){show('line');return true}
      if(k==='enter'||k===' '){
          if(page==='line')act('start');
          else if(page==='talk')readGuest();
          else if(page==='album')act(got17(v,who,option)?'issue':'speak');
          else if(page==='answer'){if(path<0)reply(option);else act('next')}
          else if(page==='end')act('issue');else show('line')
      }
      return true
   }
   function onTab(e){if(e.key==='Tab')tabMode=true}
   function blur(){tabMode=false}
   host.addEventListener('keydown',onTab,true);host.addEventListener('pointerdown',blur);
   function hide(){
      host.removeEventListener('keydown',onTab,true);host.removeEventListener('pointerdown',blur);film.close()
   }
   show(page);
   return {act,key,tick(dt){if(page==='answer')film.tick(dt);return true},hide,
      get station(){return pos},get person(){return who},get page(){return page},get path(){return path}}
}
