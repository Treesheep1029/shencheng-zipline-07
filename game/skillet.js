import {panService,finishService,books,shifts,flavors,finishes,clients,heatRange,bestRange} from './pantry';
import {$,one,all,set,cls,action,btn,ibtn,icon,html,cap,style,pad,saveFile,key,meter,number,timer,cost} from './design';
const {PI,min,max,abs,ceil,floor,round,sin,cos,atan,tan}=Math;
const digits=['1','2','3'],letters=['a','s','d'],palette=['#ffb461','#ff7259','#99cc65'];
const percent=q=>(q*.1).toFixed(q%10?1:0)+'%';
const bar=(title,sub,back='cancel')=>'<header class="panTitle"><div><span>'+icon('bowl')+' 小满生煎　 / 　'+sub+'</span><h2>'+title+'</h2></div>'+ibtn('room:'+back,'close','返回')+'</header>';
const keyName=(k,title)=>key(String(k))+'<span>'+title+'</span>';
export function kitchen(g,box,p,{close,progress},studio,album=false){
  let phase='',session=null,pay=null,paused=false,t=0,since=0,id=0,pending=false,dirty=false,offset=0;
  let size=0,delay=0,modeAge=0,drag=0,seed=0,switches=[],stage=null,board=null;
  const {book,sound}=g,stats=book.save.stats;
  const washed=()=>Array.from({length:9},(_,i)=>+(!!(p.collection&(1<<i)))).reduce((n,q)=>n+q,0);
  let sizzle=sound.pickup('fry',true);
  let lastAdded=0,slot=0,memo=0;
  const root=(name,body)=>{
     box.className='supper '+name;
     box.innerHTML=body;phase=name;modeAge=0;
     if(name!=='frying'){studio.assign(null);paused=false}
  };
  const effect=(k,v=.59,pan=0)=>sound.fx(k,v,pan);
  function list(){
    session=null;pending=false;pay=null;
    let top=bar('开锅咯','选择班次');
    let grid=shifts.map(({name,line,label,pan,count,delay},i)=>{
       let record=i===3?stats.serviceHigh: p.best[i];
       let note=record?i===3?'最佳 '+record+' 份':'好评 '+percent(record):'首次上灶';
       return action('room:stove:'+i,'<div><b>'+keyName(i+1,name)+'</b><i>'+label+'</i></div>'+
        '<p>'+line+'</p><footer><span>'+(count?count+' 份':'不限份数')+' · '+(delay?delay+' 秒':'不限时')+'</span><strong>'+note+'</strong></footer>','shiftBlock')
    }).join('');
    const intro='<div class="orderHelp">'+[['1','下锅','点锅号接下一单'],['2','点水、开盖','指针进入金色区各按一次'],['3','配味','按单子选调料送出']].map(([num,title,hint])=>'<div><em>'+num+'</em><span><b>'+title+'</b>'+hint+'</span></div>').join('')+'</div>';
    root('stoveMenu','<div class="cookVeil"><section class="panCard roll">'+top+intro+'<div class="shiftGrid">'+grid+'</div><footer class="panFoot">'+action('room:recipe',icon('book')+' 九味谱　'+washed()+' / 9','cookQuiet')+'<span>任意常规班次好评达到 60% 即可继续故事</span></footer></section></div>')
  }
  function feeding(){
    const b=session?.s;
    return b?.pans?.filter(v=>v&&['sear','lid'].includes(v.mode)).length||0
  }
  function share(type,a){
    const p=(a.slot-1)*.49;dirty=true;
    switch(type){
       case 'sear':effect('spatula',.59,p);break;
       case 'lid':effect('hiss',.86,p);break;
       case 'gold':effect('clink',.94,p);break;
       case 'side':effect('spatula',.88,p);break;
       case 'plate':effect(a.perfect?'ding':'clink',.832,p);g.vibrate(.34);break;
       case 'burn':case 'wrong':effect('shortout',.181,p);break;
       case 'early':effect('clink',.49,p);break;
       case 'end':pending=true;since=0;break;
    }
  }
  function stove(n){
     session=panService(n,p.rounds,share);pay=null;switches=[];pending=false;dirty=true;paused=false;slot=n;
     let s=session.s,{pan}=s.shift;
     studio.assign(s);
     const title='<header class="shiftTop"><div class="shiftLabel"><i>'+icon('bowl')+'</i><div><b>'+s.shift.name+'</b><small>小满生煎</small></div></div><div class="cookHud">'+
       '<div><small>已送</small><b id="servedCount"></b></div><div><small>'+(n===3?'余量':'好评')+'</small><b id="serviceRate"></b></div><div><small>连单</small><b id="serviceRun"></b></div></div>'+
       '<div class="panRight"><b id="panClock"></b>'+ibtn('room:holdmeal','pause','暂停　Esc')+'</div></header>';
     let pans=s.pans.map((p,i)=>action('room:burn:'+i,
        '<div class="mealTile"><b><em>'+pad(i+1)+'</em><small class="ticketPerson"></small></b><strong class="flavor"></strong><span class="sideReq"></span></div>'+
        '<div class="mealAction"><span class="puff"></span><div class="heatBar"><i></i><b></b><span></span></div><label>'+key(digits[i])+'<span></span></label></div>',
        'stationTap','aria-label="'+(i+1)+' 号锅"')).join('');
     const finish=action('room:season:0',keyName('a','香醋'),'mealSeason')+
        action('room:season:1',keyName('s','葱花'),'mealSeason')+action('room:season:2',keyName('d','芝麻'),'mealSeason');
     const foot='<div class="finishBox"><div id="seasonHelp"></div><div class="choiceTray">'+finish+'</div></div>';
     root('frying','<section id="kitchenRun" data-n="'+pan+'">'+title+'<div id="panSlots" style="--lanes:'+pan+'">'+pans+'</div>'+foot+'</section><div id="kitchenPause" hidden></div>');
     stage=$('kitchenRun');board=$('panSlots');
     switches=all('.stationTap',box).map(o=>({o,puff:one('.puff',o),name:one('.ticketPerson',o),dish:one('.flavor',o),want:one('.sideReq',o),meter:one('.heatBar',o),pin:one('.heatBar>span',o),word:one('label span:not(.pair)',o)}));
     for(let e of switches)e.word=one('label>span:last-child',e.o);
     draw();size=0
  }
  function draw(){
     if(!session||phase!=='frying')return;
     const s=session.s,ch=session.target(),tier=s.tier;
     let suffix=s.shift.count?' / '+s.shift.count:' 份';
     set('servedCount',s.served+suffix);set('serviceRun','×'+s.streak);
     set('serviceRate',tier===3?'♥'.repeat(s.heart)||'0':percent(s.finished?round(s.earned/s.finished):0));
     cls($('serviceRate'),'orange',tier===3);
     let seconds=s.shift.delay?s.time:s.age;
     set('panClock',timer(s.shift.delay?ceil(seconds):floor(seconds),false)+(s.shift.delay?' s':s.age<60?' s':''));
     cls($('panClock'),'rush',s.shift.delay&&seconds<12);
     let active=s.pans.find(q=>q?.mode==='sear'||q?.mode==='lid');
     for(let i=0;i<switches.length;i++){
        let q=s.pans[i],v=switches[i],el=v.o;
        cls(el,'empty',!q);
        el.disabled=!q||s.done||q?.mode==='done';
        if(!q)continue;
        const hot=q.mode==='sear'||q.mode==='lid',ok=hot&&q.seen&&!q.late;
        cls(el,'inTime',ok);cls(el,'justRight',ok&&q.value>=bestRange[0]&&q.value<=bestRange[1]);
        cls(el,'pLate',q.late);cls(el,'readyDish',q===ch);cls(el,'sideWait',q.mode==='side');
        cls(el,'onJob',hot);cls(el,'delivered',q.mode==='done');cls(el,'ruined',q.settled&&!q.quality);
        set(v.name,'#'+pad(q.number)+'　'+clients[q.customer]);set(v.dish,flavors[q.food]+'生煎');set(v.want,'配 '+finishes[q.side]);
        let msg=q.mode==='wait'?'下锅':q.mode==='sear'?q.seen?'点水':'煎制中':q.mode==='lid'?q.seen?'开盖':'焖制中':q.mode==='side'?q===ch?'等调料':'选这锅':q.quality?'已送出':'重来';
        v.meter.hidden=!hot;
        v.pin.style.left=round(1000*cap(q.value/1.142))*.1+'%';
        set(v.word,msg);set(v.puff,q.feedback>0||q.settled?q.toast:ok?(q.mode==='lid'?'快开盖':'快点水'):q.late?(hot?'快一点':'放凉了'):q.mode==='side'&&q===ch?'选 '+finishes[q.side]:'');
        style(el,'foodHue',palette[q.food])
     }
     const open=!!ch;
     cls(stage,'condiments',open);
     for(let el of all('.mealSeason',stage))el.disabled=!open||s.done;
     let line=ch?'给 '+(ch.slot+1)+' 号锅配'+finishes[ch.side]:pending?'准备收摊':!s.started?'点锅号下锅，指针进金色区再点一次':active?'每口锅各点两次金色区，点水、开盖':'点击空锅接下一单';
     set('seasonHelp',line);dirty=false
  }
  function hold(stop=true){
     if(phase!=='frying'||!session||session.s.done||paused===stop)return;
     paused=stop;let a=$('kitchenPause');a.hidden=!stop;
     if(stop){
        const infinite=session.s.tier===3;
        a.innerHTML='<section class="panCard cookMsg">'+bar('歇一会儿','已暂停','resume')+'<p>点 1、2、3 号锅开工。两次进入金色区时，分别点水和开盖。最后按 A、S、D 或点调料送给客人。</p><footer>'+btn('room:resume','继续营业','main')+btn('room:fireagain','重新开始')+(infinite?btn('room:closepan','收摊结算'):'')+action('room:stovelog','放弃本班','cookQuiet')+'</footer></section>';
        sizzle.set(0)
     }else a.innerHTML=''
  }
  function result(){
     const s=session.s;
     if(!pay){
        pay=finishService(p,s,stats);progress(pay.cash,pay.xp);
        effect(s.served?'ding':'clink',.89)
     }
     const infinite=s.tier===3,tip=infinite?'多谢关照':s.total>=950?'满堂喝彩':s.total>=800?'熟客盈门':s.total>=600?'顺利收摊':'明天再来';
     const next=p.story.length===1&&max(...p.best)>=600?'room:chat:1':p.story.length===0?'room:chat:0':p.story.length===2?'room:notes':s.tier<2?'room:stove:'+(s.tier+1):'room:recipe';
     const label=next.includes('chat')?'找小满聊聊':next.includes('notes')?'看送餐单':s.tier<2?'下一班':'九味谱';
     let body='<div class="orderTotal"><span>'+(infinite?'共送出':'好评率')+'</span><b>'+(infinite?s.served+' 份':percent(s.total))+'</b><em>'+cost(pay.cash)+'　＋'+pay.xp+' XP</em></div>'+
        '<div class="mealStats">'+[['出锅',s.served],['完美',s.perfect],['连单',s.combo],[s.tier===3?'未送到':'煎焦',s.burnt]].map(([name,x])=>'<span>'+name+' <b>'+x+'</b></span>').join('')+'</div>';
     if(next!=='room:recipe')body+=action('room:recipe',icon('book')+' 九味谱'+(pay.bonus?'新增 '+pay.bonus+' 道':'　食客留言')+'　('+washed()+' / 9)'+icon('right'),'newMeal');
     root('bill','<div class="cookVeil"><section class="panCard cookMsg roll">'+bar(tip,s.shift.name+' · '+s.reason)+body+
        '<footer>'+btn(next,label,'main')+btn('room:fireagain','再来一次')+action('room:stovelog','换班','cookQuiet')+'</footer></section></div>')
  }
  function recipe(which=-1){
     if(which<0)which=max(0,Array.from({length:9},(_,n)=>n).findIndex(i=>p.collection&(1<<i)));
     id=(which+9)%9;let got=!!(p.collection&(1<<id)),[name,letter]=books[id];
     let title=flavors[floor(id/3)]+'生煎 · '+finishes[id%3];
     let marks=Array.from({length:9},(_,n)=>action('room:taste:'+n,(p.collection&(1<<n)?icon('check'):pad(n+1)),(n===id?'picked ':'')+((p.collection&(1<<n))?'ready':''),'aria-label="'+flavors[floor(n/3)]+finishes[n%3]+'"')).join('');
     root('taster','<div class="recipeShelf"><div class="recipeHead">'+bar('九味谱','收录 '+washed()+' / 9',album?'cancel':'stovelog')+'<nav>'+marks+'</nav></div>'+
         '<div class="traySpin"><div class="tasteTouch"></div>'+ibtn('room:scrollmeal:-1','left','上一份')+ibtn('room:scrollmeal:1','right','下一份')+'</div>'+
         '<div class="noteDish"><article><label>'+pad(id+1)+' / '+title+'</label>'+
         '<h3>'+(got?name:'等待第一位客人')+'</h3><p>'+(got?letter:'在灶台做出这份口味，单份好评达到 71%，就能读到食客留言。客满班包含全部九种组合。')+'</p></article><div>'+btn('room:stovelog','去开锅','main')+'</div></div></div>');
     studio.exhibit(id);
     const pan=one('.tasteTouch',box);
     pan.onpointerdown=e=>{drag=e.clientX;pan.setPointerCapture(e.pointerId)};
     pan.onpointermove=e=>{if(pan.hasPointerCapture(e.pointerId)){studio.spin((e.clientX-drag)*.0138);drag=e.clientX}}
  }
  function act(k,a){
    switch(k){
       case 'fireagain':stove(slot);return;
       case 'stove':stove(Number(a));return;
       case 'stovelog':list();return;
       case 'holdmeal':hold();return;
       case 'resume':hold(false);return;
       case 'closepan':if(session?.s.tier===3){session.end('收摊');result()}return;
       case 'recipe':recipe();return;
       case 'scrollmeal':recipe(id+Number(a));return;
       case 'taste':recipe(Number(a));return
    }
    if(phase!=='frying'||paused)return;
    if(k==='burn')session.tap(Number(a));else if(k==='season')session.serve(Number(a));draw()
  }
  function input(k,repeat){
    if(repeat)return true;
    let back=k==='esc'||k==='back';
    if(phase==='frying'){
       if(back||k==='p'||k==='enter'&&paused)hold(!paused);
       else if(!paused){
          if(g.controls()?.pad&&['prev','enter','next'].includes(k))act('burn',['prev','enter','next'].indexOf(k));
          else if(digits.includes(k))act('burn',digits.indexOf(k));
          else if(letters.includes(k))act('season',letters.indexOf(k));
          else if((k===' '||k==='f')&&session.s.shift.pan===1)act('burn','0')
       }
       return true
    }
    if(back){
       if(phase==='bill'||phase==='taster'&&!album)list();else close();return true
    }
    if(phase==='taster'){
       if(['a','prev','d','next'].includes(k))recipe(id+(k==='d'||k==='next'?1:-1));
       if('123456789'.includes(k))recipe(+k-1);
       if(k==='enter'||k===' ')list()
    }else if(phase==='stoveMenu'){
       if('1234'.includes(k))stove(Number(k)-1);
       else if(k==='f'||k==='enter'||k===' ')stove(0);
       else if(k==='b')recipe()
    }else if(phase==='bill'&&k==='r')stove(slot);
    return true
  }
  function camera(aspect){
     let pos=studio.X,ground=studio.Y+.266,z=studio.Z;
     if(phase==='frying'){
        const n=session.s.shift.pan;
        pos-=.789*(3-n)*.5;
        const extent=max(2.04,.789*n*1.094/aspect);
        let distance=extent/(2*tan(19.86*PI/180));
        const pitch=1.015,dx=cos(pitch)*distance;
        let w=innerWidth*.96;
        if(size!==innerWidth+innerHeight*1771){
           size=innerWidth+innerHeight*1771;
           let width=.789/extent*innerHeight*n;
           board.style.width=width+'px';style(stage,'panFrac',min(.348,.789/extent)+'');
           style(stage,'panSpan',min(22.3,.789/extent*52)+'%')
        }
        return [[pos,ground+sin(pitch)*distance,z+dx],[pos,ground,z],39.72,0]
     }
     if(phase==='taster'){
        let v=max(2.157,1.428/aspect),pitch=.774;
        return [[pos,ground+sin(pitch)*v,z+cos(pitch)*v],[pos,ground+.074,z],40,.13]
     }
     return [[-.249,2.411,.844],[1.322,1.184,-1.184],41,.32]
  }
  function tick(dt){
     t+=dt;modeAge+=dt;
     const active=phase==='frying'&&!paused;
     sizzle.set(!active?.053:min(.516,.018+feeding()*.198));
     if(active){
         if(pending){since+=dt;if(since>.973){result();return}}
         else session.step(dt);
         if(dirty||session.s.started)draw()
     }
  }
  function hide(){studio.assign(null);sizzle.stop();session=null;pending=false}
  if(album)recipe();else list();
  return {tick,act,key:input,release(){},pause:hold,hide,camera,
     get phase(){return phase},get session(){return session},get paused(){return paused},get id(){return id}}
}
