import {one,action,icon,pad,key,number,swatch,len} from './design';
import {watches,companies,crests,hasCrest} from './nightplay';
import {medalNames} from './events';
const ids=['cat','hare','jak','moth','shell','crab','queen','crow'];
const partNames=['走兽','补纸','腾跃','飞行','铠甲','武生','花旦','青衣'];
const role=id=>window.STAGES[3+ids.indexOf(id)];
const front=e=>window.STAGES[e.index>=7&&!e.street?2:e.waves.flat().includes('crow')?2:e.index>3&&!e.street||e.waves.flat().includes('crab')?1:0];
const names=['八幕正戏','戏偶图鉴','街头巡演'];
const section=(cmd,txt,active,cl='')=>action('curtain:'+cmd,txt,cl+(active?' picked':''),'aria-pressed="'+!!active+'"');
const choice=(cmd,txt,cl='')=>action('curtain:'+cmd,txt,cl);
const dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
const bio=[
 '放映室的看门猫。它胸前的小铃铛，只有在奔跑时才安静下来。',
 '背着小药箱四处跑。箱子里装满过去几百场演出剪剩的纸片。',
 '一看见高楼就要上去比一比。金箍上有外滩老钟楼借来的一颗铜钉。',
 '第一对翅膀原是团扇，飞过幕布时，背后的花纹会变成两朵云。',
 '背上的墨要磨一整个晚上，够小红娘画一百双眉毛。',
 '挥一只钳子响堂鼓，另一只敲板。演水戏的时候，它还要负责涨潮。',
 '一条尾巴藏一个结局。演到最后一折，她总要回头看坐在末排的观众。',
 '散场后把亮过的灯挨个数一遍。少一盏，它就绕着申城再飞一圈。'
];
const nights=[0,1,2,0,1,5,2,7];
const combos=[
 ['初弦','飞索踢击','拉回空中的绢蝶，贴身追打。'],
 ['桃叶','双扇回响','第一次开扇后趁余光未散，再开一次。'],
 ['长潮','碎甲震荡','连用收索或重落破甲，将周围戏偶震开。'],
 ['落雪','雪夜凝时','红光合拢时闪避，定住全台戏偶。']
];
export function opera(g,api,data={}){
 const root=api.layer,save=g.book.save,stats=save.stats;
 let mode=data.mode??0;
 let first=watches.findIndex(e=>!save.records[e.id]),current=watches.indexOf(g.d.run?.e);
 let at=data.at??(mode===0&&watches[data.i]?data.i:current>=0?current:first>=0?first:0);
 let person=data.person??6,held=save.crest;
 const order=g.calls.pins.slice();
 let base=g.active?g.p:{x:save.last[0],z:save.last[2]};
 if(g.active)order.sort((a,b)=>+a.done-+b.done||dist(a,base)-dist(b,base));
 let site=data.site??(mode===2&&g.calls.pins[data.i]?data.i:order[0].index);
 let done=watches.slice(0,8).filter(e=>save.records[e.id]).length,encore=watches.filter(e=>e.index>=8&&save.records[e.id]).length;
 function frontRow(){
     return '<header class="playhouse"><div class="theatreMark">'+icon('fan')+'</div><div class="showName"><small>申城  ·  午夜电台</small><h1>影戏夜巡</h1></div><nav>'+
       names.map((t,i)=>section('mode:'+i,t,mode===i)).join('')+'</nav>'+
       action('back',icon('close')+'<span>返回</span>','exitPlay','aria-label="返回"')+'</header>'
 }
 function storyList(){
    return '<section class="billScroll showList"><h2>借灯<span>正戏 '+done+' / 8　·　加演 '+encore+' / 2</span></h2><div>'+
        watches.map((e,i)=>{
           const r=save.records[e.id],s=i<8?e.name:e.name.replace(/^加演 · /,'');
           return section('play:'+i,'<i>'+pad(i+1)+'</i><div><strong>'+s+'</strong><small>'+(i>=8?'加演 · ':'')+(e.condition==='light'?'守灯':e.condition==='peak'?'塔顶':'对台')+'　'+e.waves.length+' 幕</small></div>'+(r?'<span class="pinMedal level'+r.medal+'" aria-label="'+medalNames[r.medal]+'">'+icon('trophy')+'</span>':''),i===at,'stageChip')
        }).join('')+'</div></section>'
 }
 function roleList(){
    return '<section class="billScroll roleList"><h2>百戏班<span>八名戏偶　·　三位台柱</span></h2><div>'+
       ids.map((k,i)=>{
          let o=companies[k];
          return section('person:'+i,'<img draggable="false" alt="" src="'+role(k)+'"><span>'+o.name+'</span>',i===person,'castChip')
       }).join('')+'</div></section>'
 }
 function streetList(){
    return '<section class="billScroll roadList"><h2>走街串巷<span>足迹 '+save.watchSites.length+' / 20　·　演出 '+stats.watchFlash+' 次</span></h2><div>'+
       order.map(v=>{
          let n=v.index,ok=save.watchSites.includes(n),e=g.calls.at(n);
          return section('site:'+n,'<span>'+(ok?icon('check'):pad(n+1))+'</span><div><strong>'+v.name+'</strong><small>'+e.name+'　·　'+len(dist(v,base))+'</small></div>'+icon('right'),n===site,'venue'+(ok?' played':''))
       }).join('')+'</div></section>'
 }
 function details(e){
    const road=e.street,rec=save.records[e.id];
    const type=e.condition==='light'?'守住灯火':e.condition==='peak'?'云顶连战':'击退戏偶';
    const code=road?'巡演 '+pad(e.site.index+1):e.index>=8?'加演 '+pad(e.index-7):'正戏 '+pad(e.index+1);
    let goal=road?save.watchSites.includes(site)?'此地已演出':'首演 +265':rec?(rec.assist?'辅助 ':'最高 ')+number(rec.value):'金牌 '+number(e.medals[0]);
    return '<article class="billArt"><figure><img alt="" draggable="false" src="'+front(e)+'"><div class="foilline"></div>'+
       '<div class="showStamp">'+code+'</div><figcaption><small>'+icon('pin')+e.site.name+'</small><h2>'+e.name+'</h2></figcaption></figure>'+
       '<div class="eText"><p>'+e.desc+'</p><div class="programLine"><span>'+icon('fan')+type+'　'+e.waves.length+' 幕</span><span>'+icon(road?'star':'trophy')+goal+'</span></div>'+
       '<div class="stageBtns">'+(road?choice('map',icon('map')+' 地图','moreCard'):choice('details',icon('book')+' 详情','moreCard'))+
       choice('start',(road?'前往巡演':rec?'再演一回':'登台开演')+icon('right'),'takeStage main')+'</div></div></article>'
 }
 function portrait(){
    let id=ids[person],o=companies[id],from=nights[person],e=watches[from];
    return '<article class="castProfile" style="--part:'+swatch(o.tone)+'"><div class="figureSide"><img alt="" src="'+role(id)+'"><div class="foilline"></div><span>'+pad(person+1)+'</span></div>'+
       '<section><small>'+(o.title||partNames[person])+'　 /　'+(o.big?'台柱':'班底')+'</small><h2>'+o.name+'</h2><p>'+bio[person]+'</p>'+
       '<div class="guardSlip">'+icon('aim')+'<div><b>拆招</b><p>'+o.note+'</p></div></div><div class="stageBtns">'+choice('appear','初遇 · '+e.name+icon('right'),'takeStage')+'</div></section></article>'
 }
 function folds(){
   const c=crests[held],allowed=hasCrest(save,held);
   let note=allowed?c.desc:'完成第 '+(c.act+1)+' 场《'+watches[c.act].name+'》后解锁。';
   return '<aside class="foldTray"><div class="crestCaption"><small>出场折扇</small><strong>'+crests[save.crest].name+'</strong></div><div class="crestRow">'+
         crests.map((v,i)=>'<div style="--tint:'+swatch(v.tone)+'">'+section('fold:'+i,'<i>'+v.stamp+'</i><b>'+v.name+'</b>'+(hasCrest(save,i)?save.crest===i?icon('check'):'':icon('lock')),i===held,'fanSlot')+'</div>').join('')+
       '</div><div class="foldNote"><b>'+icon(allowed?'fan':'lock')+combos[held][1]+'</b><p>'+note+'</p></div></aside>'
 }
 function foot(){
    let padOn=g.controls().pad,phone=save.settings.touch;
    const hint=padOn?'肩键切页　·　十字键选择　·　X 换扇　·　A 确认':phone?'长按连击追打，点收索可拉近戏偶':key('w')+key('s','选场')+key('e','换页')+key('f','换扇')+key('enter',mode===1?'查看初遇':'开演');
    let link=save.themes.includes(19)?choice('wear',icon('wing')+(save.theme===19?'百戏开屏 · 已装备':'换上百戏开屏'),'billPrize'):'<span>'+icon('wing')+' 正戏演完八场，赠百戏开屏</span>';
    return '<footer class="billBase"><div>'+hint+'</div><div>'+link+choice('guide',icon('book')+' 招式表','billHelp')+'</div></footer>'
 }
 function print(move=true){
    Object.assign(data,{at,person,site,mode});
    let top=one('.billWrap',root)?.scrollTop||0,pos=one('.roadList>div',root)?.scrollTop||0;
    root.innerHTML='<div class="billWrap"><main class="playBill scene'+mode+'">'+frontRow()+'<div class="billBody">'+
       (mode===0?details(watches[at])+storyList():mode===1?portrait()+roleList():details(g.calls.at(site))+streetList())+
       '</div>'+folds()+foot()+'</main></div>';
    const scroll=one('.billWrap',root);scroll.scrollTop=top;
    const list=one('.roadList>div',root);
    if(list){
        list.scrollTop=pos;
        const node=one('.picked',list);
        if(node&&move){
           let y=node.offsetTop;
           if(y<list.scrollTop)list.scrollTop=y;
           if(y+node.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=y+node.offsetHeight-list.clientHeight
        }
    }
 }
 function act(k,v){
    let i=+v;
    switch(k){
       case 'mode':mode=i;held=save.crest;break;
       case 'site':site=i;break;
       case 'person':person=i;break;
       case 'play':at=i;break;
       case 'fold':
         held=i;
         if(hasCrest(save,i)){
            save.crest=i;g.book.persist();
            if(g.theatre.s&&!g.d.run?.pending)api.toast('下次登台时使用「'+crests[i].name+'」')
         }
         break;
       case 'map':api.push('map',{pin:g.calls.pins[site].id});return;
       case 'details':api.push('event',{id:watches[at].id});return;
       case 'appear':mode=0;at=nights[person];break;
       case 'guide':api.push('help',{page:'watch'});return;
       case 'wear':
         if(save.themes.includes(19)){
            save.theme=19;g.fly.pickTheme(19);g.book.persist();api.toast('已装备百戏开屏　·　空中按展翼打开折扇')
         }
         break;
       case 'start':
          if(mode===2)api.go(()=>g.d.liveStage(site));
          else api.go(()=>g.d.play(watches[at].id));
          return
    }
    print(k!=='fold')
 }
 function choose(k,repeat){
    if(k==='0'){if(!repeat)api.back();return true}
    if(k==='enter'||k===' '){if(!repeat)act(mode===1?'appear':'start');return true}
    if(['w','a','s','d'].includes(k)){
       let dir=k==='s'||k==='d'?1:-1;
       if(mode===2)act('site',order[(order.findIndex(v=>v.index===site)+dir+20)%20].index);
       else if(mode===1)act('person',(person+dir*(k==='s'||k==='w'?4:1)+8)%8);
       else act('play',(at+dir+10)%10);
       return true
    }
    if(['prev','next','e'].includes(k)){
       if(!repeat)act('mode',(mode+(k==='prev'?2:1))%3);
       return true
    }
    if(k==='f'){if(!repeat)act('fold',(held+1)%4);return true}
    if(k==='m'&&mode===2){if(!repeat)act('map');return true}
    return false
 }
 print();
 return {act,key:choose,tick(){return false}}
}
