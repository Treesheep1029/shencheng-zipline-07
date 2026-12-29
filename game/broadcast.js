import {postbag,posted,nextPost,comparePost} from './windletters';
import {dialogueOf,changesTo,hasDub} from './edition';
import {cinematics,filmBar} from './serialoverlay';
import {readings} from './actorcuts';
import {findTake} from './castAudio';
import {basketBill} from './basketbill';
import {basketTrips,docks07} from './basketlane';
import {minuteBill} from './minutebill';
import {scorePetal} from './petalcard';
import {petals} from './petalbook';
import {cineBill,cineRetry} from './cinebill';
import {cinema} from './cinebook';
import {fares} from './nightcab';
import {formatCabTime} from './cabcards';
import {flyingClub,featherCount,nextSwift} from './swiftbook';
import {firstTip} from './swifthud';
import {printCount,muralPrints} from './muralbook';
import {crests,watches} from './nightplay';
import {responses} from './airpostdesk';
import {volumes,skins} from './skyexpress';
import {cupList,levels} from './cupbook';
import {wraps} from './wraps';
import {racePlan,splitSheet} from './racepanel';
import {rallyMap} from './rallymap';
import {birds} from './birds';
import {modCard} from './stormhud';
import {waveNames} from './belltrip';
import {hintFor} from './instructions';
import {cast,stages,letters,finales} from './story';
import {events,byId,dispatch,formatValue,medalFor,medalNames,categories,tags,point} from './events';
import {district,districtTable,districtNo} from './topo';
import {rankOf,ranks,nextXP,honors} from './atlas';
import {clockText} from './sky';
import {catalog} from './motors';
import {$,one,all,cls,html,set,key,bars,style,face,pad,len,cap,number,icon,swatch,timer,meter,ext,cost,action,btn,ibtn} from './design';
const menuItems=[
 ['map','map','城市地图','M'],['quests','story','电台故事','L'],['events','flag','城市挑战','J'],['garage','garage','车库工坊','K'],
 ['archive','tape','收藏记录','I'],['radio','radio','午夜电台','Z'],['help','book','操作指南',''],['settings','gear','设置存档','']
];
const labels=['城市环道','航线','左岸','东岸'];
const intro=(t,extra='')=>'<div class="kicker">'+t+'<i></i>'+extra+'</div>';
const group=b=>'<div class="row">'+b+'</div>';
const head=(tag,title,desc='')=>intro(tag)+'<h1>'+title+'</h1>'+(desc?'<p>'+desc+'</p>':'');
const chip=(ic,k,v)=>'<div class="detail-item">'+icon(ic)+'<label>'+k+'</label><b>'+v+'</b></div>';
const modeName=j=>({float:'车顶飞索',bike:'老式单车',storm:'飞索空战',rail:'虹轨滑板',car:'驾驶',air:'飞索',glide:'滑翔',any:'自由路线'})[j.move]||({mail:'人物委托',evade:'追踪',circuit:'环道竞速'})[j.kind]||'城市探索';
const summary=g=>g.d.run?(g.d.run.story?'第 '+pad(g.d.run.i+1)+' 章':'城市挑战')+'   /   '+g.d.run.e.name:'申城  /  自由探索';
export function broadcast(g,api){
 const layer=api.layer,save=g.book.save,d=g.d;
 let film=null;
 let speakingTime=0,hang=0,said=false,lastBar=-2;
 let txt='',n=0,lines=null,typed=0,elapsed=0,dial=930,mark=980,signal=0,auto=false,counter=0,pressed=false,desired=0,wait=0,status='',focus=0;
 const present=(s,c='',extra='')=>{layer.innerHTML='<section class="window '+c+'">'+s+'</section>'+extra};
 function pause(){
   let r=d.run,j=d.job,q=d.goal,lv=rankOf(save.xp);
   let subtitle=r?summary(g):district(g.p)+'　/　自由探索';
   let prompt=r?j.title:g.plane.s?'朱鹮 07　/　'+(g.plane.s.target?.name||'自由飞行'):q?'前往'+q.name:'下一站，去哪儿？';
   let val=(save.xp-nextXP(lv-1))/(nextXP(lv)-nextXP(lv-1));
   let actions=btn('continue','继续游戏','main')+(r?btn('retry','重试这一段')+btn('leave','回到自由探索'):(g.plane.s?btn('hangar','云帆机库'):btn('repair','呼叫座驾'))+'<section class="rewindPair">'+action('photo',icon('camera')+'相机','btn')+action('rewindFilm',icon('repeat')+'回风镜','btn'+(g.rewindFilm.available?' caught':''),'title="回看最近 24 秒的自由飞行 · 退格键"')+'</section>')+action('main',icon('back')+'返回标题','dimBtn');
   let s='<header>'+intro('07  /  PAUSE')+'<h1>暂停</h1>'+action('after',icon('checkin')+'夜班手记'+key('u'),'pauseAfter')+action('home07',icon('cat')+'回家'+key('3'),'pauseAfter hometag')+action('scope',icon('star')+'观星'+key('5'),'pauseAfter starlink')+'</header>';
   s+='<section class="pauseLeft"><div><small>'+subtitle+'</small><h2>'+prompt+'</h2></div>'+actions+'</section>';
   s+='<section class="pauseGrid">';
   let lead=g.ped.userData.role;
   s+='<button class="profile" data-act="crew">'+face(lead)+'<article><h3>'+cast[lead].name+'<b>搭档'+icon('arrow')+'</b><span>LV. '+pad(lv)+'</span></h3><p>'+ranks[lv-1]+'　'+(lv>=10?'满级':number(save.xp)+' / '+number(nextXP(lv))+' XP')+'</p>'+meter(lv>=10?1:val)+'</article><div>'+cost(save.cash)+'</div></button>';
   for(let [id,ic,label,k] of menuItems)s+=action(id,icon(ic)+'<b>'+label+'</b>'+(k?'<span>'+k+'</span>':''),'tile');
   s+='</section><footer><span>'+icon('location')+district(g.p)+'　'+clockText(g.weather.hour)+'</span>'+action('program',icon('radio')+'全城玩法<kbd>/</kbd>','pgPause')+'<span>'+icon('check')+(g.book.blocked?'本地存储不可用':g.book.unsavedPhotos?'部分照片暂存中，请导出存档':'进度自动保存')+'</span></footer>';
   present(s,'pauseMenu',ibtn('continue','close','继续游戏','corner'))
 }
 function canRepeat(){
    if(!lines)return false;
    const [role,t]=lines[n];
    return readings[t]?(!changesTo(t)||hasDub(t)):!!findTake(t,role)
 }
 function listen(){
    if(!lines||g.panel!=='dialog')return;
    let [role,t]=lines[n];
    elapsed=0;hang=0;lastBar=-2;
    film?.reset(t);
    speakingTime=g.sound.speak(t,role,'dialog');
    said=!!speakingTime;
    const again=$('repeatWord');
    again.hidden=!canRepeat();
    again.disabled=!g.sound.hasVoice;
    again.title=again.disabled?'在设置的声音页开启配音':'重听这句对白';
    voiceHead()
 }
 function voiceHead(){
    const bar=Math.floor(g.sound.voiceProgress*300);
    let again=$('repeatWord');
    if(again)again.disabled=!g.sound.hasVoice;
    if(bar===lastBar)return;lastBar=bar;
    const speaker=$('speaker');
    if(!speaker)return;
    cls(speaker,'hasAudio',said&&g.sound.speaking);
    style(speaker,'castTime',bar/300)
 }
 function line(){
    const [idx,t]=lines[n],person=cast[idx],e=api.data.run.e;
    txt=t;typed=0;elapsed=0;
    let el=$('speaker');
    style(el,'accent',person.color);
    el.innerHTML='<div class="portraitCase">'+face(idx)+'<i>'+person.marker+'</i></div>'+
      '<article><div class="speakerTop"><b>'+person.name+'</b><small>'+person.role+'</small>'+bars(18)+'</div><p id="caption"></p></article>'+
      '<div class="lineEnd"><small>'+pad(n+1)+' / '+pad(lines.length)+'</small><div>'+icon('arrow')+'</div></div>';
    type(0);listen();
 }
 function type(dt){
    typed=txt.length;
    set('caption',dialogueOf(txt))
 }
 function dialogue(data){
    lines=data.lines;n=0;
    const {e,i,story}=data.run;
    const badge=story?'CH. '+pad(i+1):e.kind==='shadow'?'影戏夜巡  /  '+pad(e.index+1):e.kind==='storm'?'STORM  /  '+pad(e.index+1):'CITY  /  '+pad(Number(e.id.slice(4))||1);
    if(story)film=cinematics(g,api);
    layer.innerHTML='<div class="letterbox"></div><div class="sceneTitle"><span>'+badge+'</span><h2>'+e.name+'</h2></div>'+
    (film?filmBar():action('skip','跳过对话　'+icon('next'),'skip'))+
    '<div class="speakerWrap"><button id="speaker" data-act="speak"></button><div class="speakerFoot"><span>'+icon('radio')+'  FM 107.7　午夜电台</span>'+
      '<div>'+action('repeatWord',icon('repeat')+'重听 '+key('r'),'again','id="repeatWord"')+action('auto',auto?'自动播放中':'自动播放',auto?'auto on':'auto')+action('speak','继续　'+key(' '),'nextLine')+'</div></div></div>';
    line()
 }
 function speak(allLines=false){
    if(g.panel!=='dialog')return;
    if(allLines||n===lines.length-1){
       const done=api.data.next;lines=null;g.sound.fx('pass',.24);done()
    }else if(typed<txt.length){typed=txt.length;set('caption',txt)}
    else{n++;line()}
 }
 function eventCard(id){
    let e=id==='daily'?dispatch(save.deliveries):byId(id);
    if(!e)return api.back();
    const q=point(e.origin),medals=e.medals,prev=save.records[id];
    const badge=categories[e.group]+'  /  '+district(q);
    let s=head(badge,e.name,e.desc);
    let j=e.jobs[0];
    let line1=e.face!=null?chip('radio','联络人',cast[e.face].name):chip(e.move==='car'?'car':'wing','玩法',modeName(e));
    let line2=e.model!=null?chip('car','提供座驾',catalog[e.model].name):e.move==='car'?chip('car','自选座驾',catalog[save.car].name):chip('time',e.seconds?'时间限制':'任务数量',e.seconds?timer(e.seconds,false):e.jobs.length+' 段');
    if(e.rally){
       line1=chip('flag','江南公路赛',(rallyMap(e).length/1000).toFixed(2)+' km');
       s+=racePlan(e)
    }
    if(e.kind==='shadow'){
       line1=chip('fan',e.condition==='light'?'守灯':'戏台',e.site.name);line2=chip('star',crests[save.crest].name+'扇',e.waves.length+' 幕')
    }
    if(e.kind==='aviation'){
       line1=chip('plane','飞行单',e.no+'　·　'+e.legs.length+' 个目标');line2=chip('time','参考用时',timer(e.par,false))
    }
    if(e.kind==='taxi'){
       line1=chip('time',clockText(e.hour)+' 出发',(e.trip.routeLength/1000).toFixed(2)+' km');
       line2=chip('star',e.trip.topic,save.cabWishes.includes(e.index)?'已达成':'心愿 20 分')
    }
    if(e.kind==='bus'){
       line1=chip('bus','线路',e.tag);line2=chip('pin','停靠站数',e.count+' 站')
    }
    if(e.kind==='basket'){
       const v=basketTrips[e.index];
       line1=chip('bowl',v.shop.name,v.order.target+' g · '+v.order.amount+' 份');
       line2=chip('wing',docks07[v.tier],len(v.length)+' · '+v.legs+' 个风结')
    }
    if(e.kind==='petal'){
       const v=petals[e.index];
       line1=chip('bloom',v.flower,v.count+' 次点跃');
       line2=chip('flag',len(v.total),v.branches.length?v.branches.length+' 条岔路':'单线赛段')
    }
    if(e.kind==='take'){
       const v=cinema[e.index];
       line1=chip('camera','车顶特技',v.size+' 盒 · '+v.maxCues+' 格')
    }
    if(e.kind==='swift'){
       line1=chip('wing',e.place,flyingClub[e.index].goal);
       line2=chip('bolt','起飞按住',firstTip(g,flyingClub[e.index]))
    }
    if(e.kind==='mural'){
       line1=chip('bloom',e.place,'三圈 · 12 个色环');line2=chip('star','金粉','12 个转角')
    }
    if(e.kind==='bellride'){
       line1=chip('bloom',waveNames[e.tier]+' · '+e.place,e.count+' 枚风铃')
    }
    if(e.kind==='airpass'){
       line1=chip('wing',volumes[e.tier].name,e.points.length+' 跳 · '+['自动瞄准','升降','转向','强侧风'][e.tier])
    }
    if(e.kind==='orbit'){
       line1=chip('wing',e.target.name,(e.length/360)+' 圈 · '+(e.points.length-1)+' 盏');
       line2=chip('time','时限',timer(e.seconds,false))
    }
    if(e.kind==='escort')line1=chip('wing','车顶接力',e.fleet.length+' 辆 · '+e.lights+' 盏');
    if(e.kind==='pedal')line1=chip('bike','骑行距离',Math.round(e.length)+' m');
    if(e.marine)line1=chip('sea','试航距离',Math.round(e.length)+' m');
    if(e.kind==='storm'){
       line1=chip('wing','修复伙伴',birds[e.index].name);
       line2=chip('radio','中继信号',e.survival?'无限轮次':e.waves.length+' 轮')
    }
    if(e.kind==='rail'){const course=g.skyway.net.get(e.line);line2=chip('compass','线路长度',(course.len/1000).toFixed(2)+' km')}
    s+='<div class="details">'+line1+line2+chip('coin','基础报酬',number(e.reward))+'</div>';
    if(medals)s+=thresholds(e,prev);
    if(prev)s+='<div class="recordLine">'+icon('trophy')+(prev.assist?'辅助纪录':'个人纪录')+'<b>'+formatValue(e,prev.value)+'</b><em>'+prev.wins+' 次完成</em></div>';
    let hint=e.kind==='petal'?'按 Q 出发，金色起跳。接下来的屋顶会自动挂索。按 T 可随时开启示范。':e.kind==='take'?'按住油门追近，弹射后用钩索登上摄影车。'+e.hint:e.kind==='swift'?'按住 '+firstTip(g,flyingClub[e.index])+' 起飞。亮金时松手，腾空就能接下一根。按 T 看示范。':e.kind==='storm'||e.kind==='shadow'?e.hint:e.intro?e.intro[0][1]:e.hint;
    s+='<div class="tipRow">'+(e.face!=null?face(e.face):icon('game'))+'<p>'+hintFor(g,hint,e.kind==='taxi'?'taxi':e.kind==='mural'?'mural':e.kind==='bellride'?'bellride':e.kind==='bus'?'bus':e.kind==='aviation'?'aviation':e.move)+'</p></div>';
    if(e.packet!=null)s+='<p>'+icon('letter')+' 来信目标　'+postbag[e.packet].time.toFixed(2)+' 秒</p>';
    s+=group(btn('play:'+id,prev?'再来一次':'开始挑战','main')+((e.group==='wind'||e.kind==='orbit'||e.kind==='swift'||e.kind==='petal')&&save.ghosts[id]?.v===1?btn('replay:'+id,'观看最佳','soft'):e.packet!=null?btn('windpost:'+e.packet,'七封风线来信','soft'):e.kind==='basket'?btn('basket:'+e.index,'送货簿','soft'):e.kind==='petal'?btn('petal:'+e.index,'四季选线','soft'):e.kind==='take'?btn('movies:'+e.index,'追光片场','soft'):e.kind==='swift'?btn('flightclub:'+e.index,'实景选线','soft'):e.kind==='aviation'?btn('hangar:'+e.index+':1','飞行队','soft'):e.kind==='shadow'?btn('bill:'+e.index,'夜巡戏单','soft'):e.kind==='bus'?btn('depot:'+e.index+':2','查看线路','soft'):e.kind==='taxi'?btn('cab:'+e.index,'派单簿','soft'):e.kind==='mural'?btn('paint:'+e.index,'画册','soft'):e.kind==='bellride'?btn('bazaar:0:4:'+e.index,'海棠号','soft'):e.kind==='airpass'?btn('airdesk:'+e.index,'纸鸢邮局','soft'):e.kind==='orbit'?btn('rings:'+e.i,'星轨手札','soft'):e.kind==='rail'?btn('railFree:'+e.line,'自由滑行','soft'):e.kind==='storm'?btn('help:storm','空战指南','soft'):'')+action('back','返回','btn'));
    present(s,'eventCard',ibtn('back','close','返回','corner'));
    if(e.kind==='orbit'||e.kind==='aviation')g.sound.cue(e.desc,'narrator')
 }
 function thresholds(e,prev){
    return '<div class="thresholds">'+e.medals.map((v,i)=>'<div class="medal m'+(3-i)+(prev?.medal>=3-i?' won':'')+'"><span>'+icon('trophy')+medalNames[3-i]+'</span><b>'+(e.kind==='aviation'&&i===2?'完成航程':e.kind==='shadow'&&i===2?'演至谢幕':e.kind==='bus'&&i===2?'完成班次':e.kind==='storm'&&i===2?e.survival?'坚持 3 轮':'完成行动':formatValue(e,v))+'</b></div>').join('')+'</div>'
 }
 function result(o){
    if(o.step?.basket){layer.innerHTML=basketBill(g,o);return}
    if(o.step?.minute){layer.innerHTML=minuteBill(g,o);return}
    if(o.step?.petal){layer.innerHTML=scorePetal(g,o);return}
    if(o.step?.take){layer.innerHTML=cineBill(g,o);return}
    const {run,step,first,cash,xp,value,medal,was,better,place,laps,newEnd,clean}=o,e=run.e,n=run.i;
    const story=run.story,title=story?'第 '+pad(n+1)+' 章完成':e.kind==='mail'?'委托完成':medalNames[medal]+'达成';
    const label=story?'午夜电台  /  '+e.name:categories[e.group]+'  /  '+e.name;
    let s=intro(label)+'<h1>'+title+'</h1>';
    if(run.assist&&!story)s+='<p>本局已使用辅助　·　最高铜牌</p>';
    if(n===6)s+='<p>本次播出　<b>'+finales[save.lastEnd].name+'</b>　'+save.endings.length+' / 3</p>';
    if(!story&&e.medals){
       s+='<div class="best"><big>'+formatValue(e,value)+'</big><b>'+(better&&!e.dynamic?(was!=null?'刷新个人纪录':first?'首次完成':'首次独立完成'):e.street?'巡演完成':e.dynamic?'送达成功':'挑战完成')+'</b>';
       if(was!=null)s+='<small>上次最佳　'+formatValue(e,was)+'</small>';
       s+='</div>';
       if(e.rally)s+=splitSheet(e,step,place,laps);
       else if(laps.length)s+='<div class="lapTimes"><b>第 '+place+' 名</b>'+laps.map((v,i)=>'<span>第 '+(i+1)+' 圈　'+v.toFixed(2)+' s</span>').join('')+'</div>';
       else if(e.kind==='escort'){
          s+='<p>收灯 '+step.lamps+'　金心 '+step.centers+'　闪避 '+step.dodges+'　最高连中 '+step.chain+'</p>';
          s+='<div class="feature">'+icon('star')+' 巡游印章 '+save.stamps.length+' / 4　·　可在巡游菜单选择随行纸灯</div>'
       }
       else if(e.kind==='pedal'){
          s+='<p>按铃 '+step.chimes+'　提车 '+step.jumps+'　回旋 '+step.spins+'　减时 '+step.credits.toFixed(2)+' 秒'+(step.centers?'　额外奖励 +'+step.centers*32:'')+'</p>';
          if(e.order)s+='<article class="letterPeek"><b>'+icon('letter')+' '+e.dest+'的回单</b><p>'+e.signature+'</p><span>—— '+e.customer+'</span></article>'
       }
       else if(e.marine)s+='<p>'+(e.racers?'第 '+step.place+' / '+(e.racers.length+1)+' 名　':'')+'金羽 '+step.feather+'　鸣笛 '+step.toot+'　抵扣 '+step.credits.toFixed(1)+' 秒'+(step.centers||e.racers&&step.place===1?'　额外奖励 +'+(step.centers*55+(e.racers&&step.place===1?210:0)):'')+'</p>';
       else if(e.kind==='taxi'){
          const r=step.taxi,a=r.trip;
          s+='<div class="ctSlip"><div><b>'+a.rider.name+'</b><span>'+(r.happy?a.thanks:a.arrive)+'</span></div>'+
            '<footer>'+Math.round(r.meters)+' m　'+formatCabTime(r.duration)+'　舒适度 '+Math.round(r.comfort)+'　停车 '+step.centers+'/10　'+(r.happy?'心愿达成':'下次再圆梦')+'</footer></div>';
          if(r.unlock)s+='<div class="feature">'+icon('car')+' 三单送达，梧桐 07 已入库</div>';
          if(r.vinyl)s+='<div class="feature">'+icon('star')+' 解锁车贴「十八盏灯」</div>'
       }
       else if(e.kind==='swift'){
          const f=step.swift,n=featherCount(save),k=f.detail+(f.v.set===3?'':'　·　'+(f.peak?'松手精准':'完成摆荡'));
          s+='<p>'+k+'　·　用时 '+f.t.toFixed(2)+' 秒</p>';
          s+='<article class="letterPeek"><b>'+icon('wing')+' '+f.v.place+'　·　飞行社 '+n+' / 16</b><p>峰值离索速度 '+Math.round(f.velocity*3.6)+' km/h'+(f.stunt?'　翻身 '+f.stunt+' 次':'')+(f.kicks?'　蹬墙回摆 '+f.kicks+' 次':'')+'</p></article>';
          if(first&&n===8)s+='<div class="feature">'+icon('wing')+' 已解锁「归燕」飞翼　·　可在飞行社穿戴</div>'
       }
       else if(e.kind==='mural'){
          const v=step.paint,n=printCount(save);
          s+='<p>着色 '+v.hits+'/12　金粉 '+v.gold+'/12　正中 '+v.perfect+'　最高连中 '+v.best+'</p>';
          s+='<article class="letterPeek"><b>'+icon('bloom')+' '+e.place+'　·　画展 '+n+' / 12</b><p>“'+v.record.quote+'”</p></article>';
          if(first&&n===4)s+='<div class="feature">'+icon('wing')+' 已解锁「一笔江山」飞翼　·　可在车库更换</div>'
       }
       else if(e.kind==='bellride'){
          const f=step.bell;
          s+='<p>金弧 '+f.perfect+' / '+e.count+'　最长连中 '+f.maxCombo+'　花印 '+f.petals+'　空翻 '+f.spinCount+'　回收 '+f.missed+' 次</p>';
          s+='<article class="letterPeek"><b>'+icon('bloom')+' '+e.place+'　／　海棠号已靠站</b><p>'+(f.perfect===e.count?'每一声都响在拍子上。钟楼师傅说，你从跳台寄来的这段旋律，他收到了。':f.petals===e.count?'一朵也没丢。回头一看，船走过的地方，全是亮晶晶的花。':'夜航归来，花店的晴子给你留了一朵海棠。到甲板上歇一会儿吧。')+'</p></article>'
       }
       else if(e.kind==='airpass'){
          const m=step.cloud,v=volumes[e.tier],reply=responses[e.index];
          s+='<p>正中风铃 '+step.centers+' / '+step.points.length+'　金弦落印 '+m.pure+'　最长连中 '+m.best+'　回收 '+m.errors+' 次</p>';
          s+='<article class="letterPeek"><b>'+icon('letter')+' '+reply[0]+'的回信</b><p>'+reply[1]+'</p></article>';
          if(skins[e.tier]&&save.themes.includes(v.skin))s+='<div class="feature">'+icon('wing')+' 已解锁「'+skins[e.tier][0]+'」　·　可在纸鸢邮局穿戴</div>'
       }
       else if(e.kind==='orbit'){
          let m=step.orbit;
          s+='<p>精准点灯 '+step.centers+' / '+step.points.length+'　·　'+(m.peak?'金弧弹射':'弧线弹射')+' '+Math.round(m.launch*3.6)+' km/h'+(step.centers?'　·　额外奖励 +'+step.centers*35:'')+'</p>';
          s+='<div class="feature">'+icon('star')+' 环楼印记　'+save.crowns.length+' / 16　·　'+(save.themes.includes(14)?'织星飞翼已解锁':save.crowns.length>=8?'弦月飞翼已解锁':'集齐 8 枚解锁弦月')+'</div>'
       }
       else if(e.kind==='aviation'){
          let v=step.flightResult;
          g.sound.cue(e.ending,'aqi');
          s+='<p>用时 '+timer(v.time)+'　·　精准完成 '+v.precision+' / '+v.actions.length+(v.gates?'　·　穿门 '+v.gates:'')+(v.need?'　·　翻滚 '+v.rolls+'/'+v.need:'')+(v.delivered?'　·　吊运 '+v.delivered:'')+(v.shots?'　·　取景 '+v.shots:'')+'</p>';
          s+='<div class="feature">'+icon('plane')+(v.fine?'擦碰扣分　−'+v.fine:'平稳飞行　·　未碰撞')+'　　　底片 '+save.aerialShots.length+' / 12　·　着陆 '+save.airports.length+' / 14</div>';
          s+='<p>「'+e.ending+'」</p>'
       }
       else if(e.kind==='shadow'){
          const v=step.stageSummary,c=crests.find(q=>q.act===e.index);
          s+='<p>'+v.kills+' 只戏偶　·　最高 '+v.best+' 连击　·　抛掷 '+v.throws+'　·　完美闪避 '+v.slips+'</p>';
          s+='<p>空中追击 '+v.juggles+'　·　金扇重击 '+v.perfection+(v.light==null?'':'　·　剩余灯火 '+Math.ceil(v.light)+'%')+(clean?'　·　无伤谢幕':'')+'</p>';
          if(e.street)s+='<div class="feature">'+icon('fan')+' 街头巡演　'+save.watchSites.length+' / 20 处　'+(step.debut?'首演奖励 +265':'再度开演')+'</div>';
          else{
             if(first&&c)s+='<div class="feature">'+icon('fan')+' 已解锁「'+c.name+'」　·　可去夜巡戏单换扇</div>';
             if(first&&e.index<8&&save.themes.includes(19))s+='<div class="feature">'+icon('wing')+' 八幕谢礼　·　解锁百戏开屏飞翼</div>'
          }
       }
       else if(e.kind==='bus'){
          let v=step.service;
          s+='<p>精准停靠 '+step.centers+' / '+e.count+'　·　准时报站 '+v.trip.filter(o=>o.radio).length+' 次　·　车票 '+save.tickets.length+' / 42</p>'+
             '<div class="shiftReport">'+v.trip.map(o=>'<div><b>'+v.line.stops[o.id].name+'</b><span>误差 '+Math.abs(o.error).toFixed(1)+' m</span><strong>+'+o.sum+'</strong></div>').join('')+'</div>'
       }
       else if(e.group==='wind')s+='<p>正中光门　'+step.centers+' / '+step.points.length+(step.centers?'　额外奖励  +'+step.centers*35:'　精准通过可获额外金币。')+'</p>';
       else if(e.kind==='storm')s+='<p>完成 '+step.round+' 轮　修复 '+step.kills+' 架　反击 '+step.parries+' 次　最长 '+step.chain+' 连</p>';
       else if(e.kind==='rail')s+='<p>命中 '+step.centers+' / '+step.railGates+'　最长 '+step.railBest+' 连　翻板 '+step.railFlips+' 次</p>';
       else if(e.kind==='cargo')s+='<p>'+ (clean?'完好送达，已加发 125 金币。':'剩余完好度 '+Math.floor(step.integrity/e.integrity*100)+'%')+'</p>';
       s+=thresholds(e,{medal})
    }
    if(story&&n>0&&first){
       let l=letters[n-1];g.sound.cue(l[2]);
       s+='<article class="letterPeek"><b>'+icon('letter')+' 新来信　'+l[0]+'</b><p>'+l[2]+'</p><span>—— '+l[1]+'</span></article>'
    }
    if(step.cup){
       const c=step.cup;
       s+='<div class="resultCup"><b>'+icon('trophy')+' '+cupList[c.index].title+' · '+levels[c.k].name+'组</b><span>'+(c.trophy?'最终':'暂列')+'第 '+c.place+' 名　'+c.total+' 分</span>'+
         (c.won?'<small>首夺冠军　+'+c.award+' 金币'+(c.livery>0?'　解锁「'+wraps[c.livery].name+'」车贴':'')+'</small>':'')+'</div>'
    }
    if(e.kind==='storm'&&first)s+='<div class="feature">'+icon('wing')+' 解锁伙伴　'+birds[e.index].name+(save.buddy===e.index?'　·　已同行':'　·　前往工坊同行')+'</div>';
    if(story&&n===4&&first)s+='<div class="feature">'+icon('car')+' 获得座驾　潮汐拉力</div>';
    if(story&&n===1&&first||story&&n===6&&first)s+='<div class="feature">'+icon('wing')+' 解锁新外观　'+(n===1?'栀子白':'月蚀')+'</div>';
    s+='<div class="rewards"><span>'+icon('coin')+' +'+number(cash)+'</span><span>+ '+number(xp)+' XP</span><em>'+icon('check')+(g.book.blocked?'进度在本次游戏中保存':g.book.unsavedPhotos?'照片暂存中，请导出存档':'已保存')+'</em></div>';
    let primary=story?(n<6?btn('nextchapter','下一章　'+stages[n+1].name,'main'):btn('leave','回到自由探索','main')):e.dynamic?btn('play:daily','接下一单','main'):btn('events','选择挑战','main');
    if(e.kind==='pedal'){
       let p=save.evenings[2],missed=[0,1,2].find(i=>(p.field&(1<<i))===0);
       primary=e.order&&missed==null&&p.story.length<3?btn('visit:2:'+(p.story.length===2?'chat2':'notes'),p.story.length===2?'回去找小满':'拜访小满','main'):e.order&&missed!=null?btn('play:cycle'+(missed+1),'送下一袋早餐','main'):e.index<7?btn('play:cycle'+(e.index+2),'下一场　'+byId('cycle'+(e.index+2)).name,'main'):btn('after:2','回弄堂吃生煎','main')
    }
    if(e.marine){
       const p=save.evenings[1],key=[0,1,2].findIndex(i=>(p.field&(1<<i))===0);
       primary=p.story.length===2&&key<0?btn('visit:1:chat2','回车库交钥匙','main'):p.story.length===2?btn('play:tide'+(key+1),'下一次试航','main'):e.index<5?btn('play:tide'+(e.index+2),'下一场　'+byId('tide'+(e.index+2)).name,'main'):btn('after:1','拜访修叔','main')
    }
    if(e.rally)primary=byId('rally'+(e.order+2))?btn('play:rally'+(e.order+2),'下一站　'+byId('rally'+(e.order+2)).name,'main'):btn('events:road','选择车赛','main');
    if(e.kind==='escort')primary=e.index<9?btn('play:glow'+(e.index+2),'下一回　'+byId('glow'+(e.index+2)).name,'main'):btn('events:parade','选择随行纸灯','main');
    if(e.kind==='storm'&&e.index<6)primary=btn('play:storm'+(e.index+2),'下一回　'+byId('storm'+(e.index+2)).name,'main');
    let others=story?(n===6?action('chapter:6:restart','重玩终章','btn'):action('leave','自由探索','btn')):action('retry:full','重新挑战','btn')+action('leave','自由探索','btn');
    if(step.cup){
       let c=step.cup;
       primary=btn('club:'+c.index+':'+c.k,c.trophy?'查看积分榜':'回到杯赛','main');
       if(!c.trophy)others=btn('cupdrive:'+c.index+':'+c.k+':'+c.next,'下一站','soft')+action('retry:full','重跑','btn')+action('leave','离开','btn')
    }
    if(e.kind==='aviation'){
       const next=byId('pilot'+(e.index+2));
       primary=next?btn('play:'+next.id,'下一单　'+next.name,'main'):btn('hangar:0:3','打开摄影册','main');
       others=(step.flightResult.shots&&next?btn('hangar:'+e.legs.find(o=>o.type==='shot').i+':3','看底片','soft'):'')+action('hangar:'+e.index+':1','机库','btn')+action('retry:full','再飞一次','btn')+action('leave','自由探索','btn')
    }
    if(e.kind==='bus'){
        primary=e.tier<2?btn('play:bus'+(e.index+1)+(e.tier+2),'下一班　'+(e.tier===0?'雨班':'全程当班'),'main'):btn('depot:'+e.index+':2','换一条线','main');
        others=action('depot:'+e.index+':1','翻开票夹','btn')+action('retry:full','再来一次','btn')+action('leave','下车','btn')
    }
    if(e.kind==='shadow'){
        const next=watches[e.index+1];
        primary=e.street?btn('bill:'+(g.calls.pins.find(o=>!o.done)?.index??(e.site.index+1)%20)+':2','去下一处巡演','main'):next?btn('play:'+next.id,(e.index===7?'接着看':'下一场')+'　'+next.name,'main'):btn('bill:9','翻开戏单','main');
        others=(!e.street&&next?action('bill:'+e.index,'换扇','btn'):'')+action('retry','再演一次','btn')+action('leave','自由探索','btn')
    }
    if(e.kind==='taxi'){
       const queue=[...fares.slice(e.index+1),...fares.slice(0,e.index)];
       const next=queue.find(v=>!save.records[v.id])||queue.find(v=>!save.cabWishes.includes(v.index));
       primary=next?btn('cabNext:'+next.index+':'+Number(!!d.pilot),'接下一单　'+next.trip.rider.name,'main'):btn('cab:'+e.index,'收车 · 翻看派单簿','main');
       others=(next?action('cab:'+e.index,'派单簿','btn'):'')+action('retry:full','再接一次','btn')+action('leave','自由探索','btn')
    }
    if(step.film)primary=btn('replay:now','回放本次飞行','main');
    if(e.kind==='swift'){
       let v=nextSwift(save,e.index);
       primary=run.assist?btn('retry:full','自己飞一次','main'):featherCount(save)<16?btn('play:'+v.id,'下一站　'+v.name,'main'):btn('flightclub:'+e.index,'回飞行社','main');
       others=(featherCount(save)<16||run.assist?action('flightclub:'+e.index,'选线','btn'):'')+action('replay:now','回放','btn')+(!run.assist?action('retry:full','重飞','btn'):'')+action('leave','自由探索','btn')
    }
    if(e.kind==='mural'){
       const next=[...muralPrints.slice(e.index+1),...muralPrints.slice(0,e.index)].find(v=>!save.records[v.id]);
       primary=next?btn('play:'+next.id,'下一幅　'+next.name,'main'):btn('paint:'+e.index,'欣赏全展','main');
       others=(next?action('paint:'+e.index,'实景画册','btn'):'')+action('retry:full','再画一次','btn')+action('leave','自由探索','btn')
    }
    if(e.kind==='bellride'){
       primary=e.index<9?btn('play:bell'+(e.index+2),'下一站　'+byId('bell'+(e.index+2)).name,'main'):btn('leave','回到甲板','main');
       others=action('bazaar:0:4:'+e.index,'选航段','btn')+action('retry:full','再飞一次','btn')+(e.index<9?action('leave','回到甲板','btn'):action('bazaar:0:1','逛夜市','btn'))
    }
    if(e.kind==='airpass'){
       primary=e.index<9?btn('play:kite'+(e.index+2),'下一封　'+byId('kite'+(e.index+2)).name,'main'):btn('airdesk:'+e.index,'纸鸢邮局','main');
       others=(e.index<9?action('airdesk:'+e.index,'邮局','btn'):'')+action('replay:now','回放','btn')+action('retry:full','重飞','btn')+action('leave','自由探索','btn')
    }
    if(e.kind==='orbit'){
       primary=e.i<15?btn('play:turn'+(e.i+2),'下一景　'+byId('turn'+(e.i+2)).name,'main'):btn('rings','星轨手札','main');
       others=action('replay:now','回放','btn')+action('retry:full','重飞','btn')+action('leave','自由探索','btn')
    }
    if(e.packet!=null){
       const p=postbag[e.packet],count=posted(save),next=postbag[nextPost(save)];
       let result='比来信'+comparePost(value,p.time);
       if(result==='比来信同时抵达')result='和来信同时抵达';
       s+='<article class="letterPeek mailReply"><b>'+icon('letter')+' '+p.from+'　·　'+count+' / 7</b><p>'+p.reply+'</p><span>'+result+'</span></article>';
       primary=count===7?btn('postshow','放映你的片尾','main'):btn('windpost:'+next.index,'下一封　'+next.name,'main');
       others=action('windpost:'+p.index,'看信','btn')+(step.film?action('replay:now','回放','btn'):'')+action('retry:full','重飞','btn')+action('leave','回城','dimBtn')
    }
    if(e.custom){
       let opp=step.versus?.span;
       if(opp)s+='<p>'+(step.mirror?'回风纪录':e.other?'来信纪录':'自己此前的最佳')+'　'+opp.toFixed(2)+' 秒　·　'+(Math.abs(value-opp)<.005?'并列抵达':(value>opp?'慢':'快')+' '+Math.abs(opp-value).toFixed(2)+' 秒')+'</p>';
       others=btn('retry:full','再次试飞')+btn('lines:'+e.slot,'风线工坊')+action('leave','回到城市','dimBtn')
    }
    s+=group(primary+others);
    present(s,'results')
 }
 function failure(data){
    if(data.step?.minute){layer.innerHTML=minuteBill(g,data,true);return}
    if(data.step?.take){layer.innerHTML=cineRetry(g,data.reason);return}
    const j=d.job;
    let s=head(summary(g),'再试一次',data.reason);
    s+='<div class="tipRow">'+face(2)+'<p>'+hintFor(g,j.hint,j.kind==='mural'?'mural':j.kind==='bellride'?'bellride':j.move)+'</p></div>';
    s+=btn('retry','从本段重来','main');
    if(j.kind==='escort')s+=btn('retry:help','辅助对位和收灯');
    if(j.kind==='shadow')s+=btn('retry:help','开启连击辅助重试')+btn('bill:'+(j.street?j.site.index+':2':j.index),'换扇或查看戏偶');
    if(j.kind==='storm')s+=btn('retry:help','开启反击辅助重试');
    if(j.kind==='petal')s+=btn('retry:help','看自动点跃示范')+btn('petal:'+j.index,'换条路线');
    if(j.kind==='swift')s+=btn('retry:help','看完整示范')+btn('flightclub:'+j.index,'回飞行社');
    else if(j.kind==='mural')s+=btn('retry:help','看辅助示范')+btn('paint:'+j.index,'回画册');
    else if(j.kind==='bellride')s+=btn('retry:help','跟随领航示范');
    else if(j.kind==='airpass')s+=btn('retry:help','辅助瞄准和连飞');
    else if(j.kind==='orbit')s+=btn('retry:help','辅助收放与弹射');
    else if(j.kind!=='escort'&&(j.seconds||j.kind==='route'))s+=btn('retry:help','加时与方向辅助');
    s+=action('leave','先去自由探索','dimBtn');
    present(s,'retryPanel')
 }
 function caught(){
    let s=head('申城交通  /  07','暂时靠边','追踪结束。车辆已检修完毕，可以继续上路。')+btn('peace','重新出发','main');
    present(s,'retryPanel')
 }
 function choice(){
    let s=intro('FM 107.7  /  最后一段直播')+'<h1>想把哪段声音留给明天？</h1><p>回到终章可以重新选择，每一次播出都会留在收藏里。</p><div class="choices">'+finales.map((v,i)=>action('choose:'+i,'<label style="--tone:'+swatch(v.hue)+'">'+(save.endings.includes(i)?icon('check'):pad(i+1))+'</label><div><strong>'+v.name+'</strong><p>'+v.text+'</p></div>'+icon('arrow'))).join('')+'</div>';
    present(s,'choicePanel')
 }
 function tune(o){
    mark=o.job.freq;dial=mark>969?903:1043;elapsed=0;counter=0;pressed=false;desired=0;wait=0;
    let s=intro('SH-07   /   ANALOG TUNER',icon('radio')+'  FM')+'<h2>'+o.job.title+'</h2><p>'+o.job.brief+'</p>';
    s+='<div class="receiver"><div class="readout">'+
      '<div><span>FM</span><b id="freq">90.4</b><span>MHz</span></div>'+
      '<div id="strength"><small>接收强度</small><b>0%</b></div></div>'+
      '<canvas id="scope" width="1080" height="240" aria-label="调频波形和刻度"></canvas>'+
      '<div class="needle"><input aria-label="调节收音机频率" id="knob" type="range" min="875" max="1080" step="1" value="'+dial+'"></div></div>';
    s+='<div class="stations">'+action('less',icon('minus'),'round','aria-label="降低频率"')+
       '<div><strong id="listen">找到信号峰值</strong><small>'+(save.settings.touch?'拖动刻度，用两侧按钮微调':'拖动刻度或按 A / D 微调频率')+'</small></div>'+
       action('more',icon('plus'),'round','aria-label="提高频率"')+'</div>';
    s+=group(btn('tune','确认接收','main')+action('find','自动寻台','btn')+action('quitDial','退出','dimBtn'));
    present(s,'dialPanel');
    const el=$('knob'),scope=$('scope');
    el.addEventListener('input',e=>change(Number(el.value)));
    const seek=e=>{let r=scope.getBoundingClientRect(),f=(e.clientX-r.left)/r.width;change(Math.round(875+205*cap(f)))};
    scope.onpointerdown=e=>{e.stopPropagation();scope.setPointerCapture(e.pointerId);seek(e);pressed=true};
    scope.onpointermove=e=>{if(pressed)seek(e)};
    scope.onpointerup=scope.onlostpointercapture=()=>{pressed=false};
    change(dial,true);wave()
 }
 function change(next,follow=false){
   if(!follow)desired=0;
   let old=dial,prior=signal;
   dial=cap(Math.round(next),875,1080);
   let off=Math.abs(dial-mark);
   signal=cap(.04+.95*Math.exp(-off*.048)+.016*Math.sin(dial*.28)+.076*Math.cos(dial*.03),0,.94);
   if(off<=2)signal=1;
   if(prior<1&&signal>=1)g.sound.fx('ding',.55);
   else if(!follow&&old!==dial&&counter<=0){g.sound.fx('tune',.13);counter=.28}
   $('knob').value=dial;
   set('freq',(dial/10).toFixed(1));set(one('#strength b'),Math.round(signal*100)+'%');
   set('listen',signal===1?'已锁定频率，确认接收':off<10?'接近了，再微调一点':off<38?'听见了，再找一找':'移动指针，寻找波峰');
   cls(one('.receiver'),'locked',signal===1)
 }
 function wave(){
   const c=$('scope');if(!c)return;
   const b=c.getContext('2d'),w=c.width,h=c.height,
     x=v=>(v-875)/205*w,freq=x=>875+205*x/w;
   b.clearRect(0,0,w,h);
   for(let i=875;i<=1080;i++){
      let major=i%25===0||i===1080;
      b.fillStyle=major?'#d3edeb':'#5b8398';
      let u=x(i);b.fillRect(u,181,major?3:1,major?24:i%5===0?15:8);
      if(major&&i!==1075){
         b.textAlign=i===875?'left':i===1080?'right':'center';
         b.font='700 20px Helvetica, Arial';b.fillStyle='#b5cbd5';b.fillText((i/10).toFixed(1),u,229)
      }
   }
   let tt=elapsed;
   b.strokeStyle='#9ad1da26';b.lineWidth=1;
   for(let j=0;j<=4;j++){b.beginPath();b.moveTo(0,21+j*34);b.lineTo(w,21+j*34);b.stroke()}
   let gx=x(mark),u=x(dial),hot=signal===1;
   for(let i=0;i<=w;i+=6){
     let delta=Math.abs(freq(i)-mark);
     let q=Math.exp(-Math.pow(delta/13,1.42));
     let y=13*(1+.47*Math.sin(i*.076+tt*3))+(11+6*Math.sin(i*.25+tt*7.46))*Math.abs(Math.cos(i*.04+tt))+(108+18*Math.cos(i*.16+tt*5.1))*q;
     b.fillStyle=delta<2.89?'#ffe562':hot?'#5df8cd':Math.abs(i-u)<48?'#fffac0':'#45bfc6';
     b.globalAlpha=.43+.55*q;
     b.fillRect(i,169-y,3,y)
   }
   b.globalAlpha=1;let col=hot?'#e6ff78':'#ff7956';
   b.fillStyle=col;b.shadowColor=col;b.shadowBlur=15;
   b.fillRect(u-2,7,4,184);b.beginPath();b.moveTo(u-13,1);b.lineTo(u,22);b.lineTo(u+13,1);b.fill();b.shadowBlur=0
 }
 function submit(){
    if(signal===1){
       g.sound.fx('tune',.79);g.controls().vibrate(.16,.38);api.data.submit()
    }else api.toast(dial>mark?'频率偏高，往左调。':'频率偏低，往右调。',1.52)
 }
 function draw(t,data){
    switch(t){
       case 'dialog':dialogue(data);break;
       case 'dial':tune(data);break;
       case 'choice':choice();break;
       case 'augment':modCard(g,layer);break;
       case 'event':eventCard(data.id);break;
       case 'pause':pause();break;
       case 'fail':failure(data);break;
       case 'caught':caught();break;
       case 'result':result(data);break
    }
 }
 function cancel(t,o){
    if(t==='augment')api.ask('离开行动','现在离开会结束本局。已累计的成就进度会保留。',()=>api.action('leave'),'离开');
    else if(t==='dialog')speak(true);
    else if(t==='choice'||t==='dial')api.ask('回到城市','当前主线小节已记录。之后可以从故事页回到这里。',()=>api.action('leave'),'回到城市');
    else if(t==='ending')api.action('cut');
    else if(t==='caught')api.action('peace');
    else if(t==='fail'||t==='result')api.action('leave')
 }
 function act(a,b){
   if(film?.act(a))return;
   switch(a){
      case 'repeatWord':listen();break;
      case 'speak':speak();break;
      case 'auto':auto=!auto;
         let b0=one('.auto');b0.textContent=auto?'自动播放中':'自动播放';cls(b0,'on',auto);break;
      case 'skip':speak(true);break;
      case 'tune':submit();break;
      case 'less':change(dial-1);break;
      case 'more':change(dial+1);break;
      case 'quitDial':cancel('dial');break;
      case 'find':desired=mark;break;
      case 'augment':g.storm.choose(Number(b));break;
      case 'choose':api.data.select(+b);break
   }
 }
 function keyboard(t,k,repeat,ev){
    if(api.alert)return true;
    if(t==='result'&&d.step?.basket&&!repeat){
       if(k==='f'){api.action('basket:'+d.step.basket.v.index);return true}
       if(k==='r'){api.action('retry:full');return true}
    }
    if((t==='result'||t==='fail')&&d.step?.minute&&!repeat){
       if(k==='minute'||k==='f'){api.action('minute:'+d.step.minute.v.index);return true}
       if(k==='g'){api.action('minute:'+d.step.minute.v.index+':notes');return true}
       if(k==='r'){api.action('retry:full');return true}
       if(k==='p'){api.action('minuteJump:start');return true}
    }
    if(t==='result'&&d.step?.petal&&!repeat){
       if(k==='petal'||k==='f'){api.action('petal:'+d.step.petal.v.index);return true}
       if(k==='g'){api.action('petal:'+d.step.petal.v.index+':mail');return true}
       if(k==='r'){api.action('retry:full');return true}
       if(k==='p'&&d.step.film){api.action('replay:now');return true}
    }
    if(t==='result'&&d.step?.take&&!repeat){
       if(k==='movies'){api.action('movies:'+d.step.take.v.index);return true}
       if(k==='r'){api.action('retry:full');return true}
       if(k==='p'&&d.step.cineTape){api.action('cineReview');return true}
    }
    if(t==='dialog'&&!repeat){
       if(film?.key(k))return true;
       if(k==='esc'||k==='back')speak(true);
       else if(k==='r'&&canRepeat()&&g.sound.hasVoice)listen();
       else if([' ','enter','f','e'].includes(k))speak();
       else return false;return true
    }
    if(t==='dial'){
       if(k==='a'||k==='d'){change(dial+(k==='a'?-1:1)*(repeat?2:1));return true}
       if(k==='w'||k==='s'){change(dial+(k==='w'?5:-5));return true}
       if(!repeat&&(k==='enter'||k===' ')){submit();return true}
       if(k==='f'){desired=mark;return true}
    }
    if(t==='augment'&&['1','2','3'].includes(k)&&!repeat){act('augment',Number(k)-1);return true}
    if(t==='choice'&&['1','2','3'].includes(k)&&!repeat){act('choose',Number(k)-1);return true}
    return false
 }
 function update(t,dt){
   elapsed+=dt;
   if(t==='dialog'){
      voiceHead();
      if(said&&g.sound.speaking)hang=0;
      else hang+=dt;
      const duration=1.65+dialogueOf(txt).length*.136;
      const time=said&&g.sound.hasVoice?Math.min(duration,speakingTime-.13):duration;
      const staged=film?.update(dt,elapsed,said&&g.sound.hasVoice,time);
      if(auto&&elapsed>time&&hang>.36&&!api.alert&&!document.hidden)speak();
      return staged
   }else if(t==='dial'){
      counter=Math.max(0,counter-dt);
      if(desired){
         let dir=Math.sign(desired-dial);
         const next=dial+dir*Math.min(Math.abs(mark-dial),Math.ceil(86*dt));
         change(next,true);
         if(next===mark)desired=0
      }
      wave()
   }
 }
 function end(){film?.end();film=null;lines=null}
 return {draw,act,cancel,key:keyboard,update,end,get film(){return film},get dial(){return dial},get mark(){return mark},get signal(){return signal}}
}
