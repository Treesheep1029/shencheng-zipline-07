import {rallyMap} from './rallymap';
import {printSky,saveSky} from './pigeon';
import {envelopes} from './lanternair';
import {regattaLines,sloops} from './regattaline';
import {chimes} from './peal';
import {liftLines} from './cableway';
import {riverLights} from './dragonpond';
import {cruises,skiffs} from './waterloop';
import {negatives,openNegative} from './negatives';
import {mascots} from './lanecourse';
import {paperRoute} from './paradebook';
import {hintFor} from './instructions';
import {legends} from './atlas';
import {stages,cast,letters,finales} from './story';
import {groups,events,categories,tags,point,formatValue,medalNames,byId,dispatch} from './events';
import {tapes,cats,photos,ports,honors,rankOf,nextXP,ranks,riding} from './atlas';
import {district,districtTable} from './topo';
import {clockText} from './sky';
import {$,one,all,cls,html,set,pad,len,cap,number,icon,action,btn,ibtn,ext,face,meter,swatch,cost,secTime,bars,saveFile} from './design';
import {chips,scrollState,count,strip,columns,lineLabel,blank,notice,shot} from './drawer';
const colors={basket:'#8be9c4',minute:'#ffda79',petal:'#ffa9bb',cinema:'#ffbc55',swift:'#ffc560',cab:'#64f8d4',paint:'#ffcc56',liner:'#ff9998',airways:'#7eeaff',watch:'#ff8473',bus:'#ffb368',orbit:'#92cffa',parade:'#ff945c',bike:'#ffba6e',tide:'#5edffc',storm:'#ff8782',skyline:'#98baff',wind:'#6bf3dd',road:'#ff865c',skill:'#c9a0ff',cargo:'#79ceff',mail:'#ffdc69'};
const pictos={basket:'bowl',minute:'time',petal:'bloom',cinema:'camera',swift:'wing',cab:'car',paint:'bloom',liner:'bloom',airways:'plane',watch:'fan',bus:'bus',orbit:'star',parade:'star',bike:'bike',tide:'sea',storm:'aim',skyline:'compass',wind:'wing',road:'flag',skill:'bolt',cargo:'delivery',mail:'letter'};
const archiveTabs=[['shelf','总览','book'],['tapes','磁带','tape'],['cats','猫咪','cat'],['photos','明信片','camera'],['folio','岁时','sun'],['letters','来信','letter'],['badges','成就','trophy'],['stats','足迹','compass']];
const extraTabs=[['series','章节','story'],['talk','对话','radio'],['last','结局','moon']];
const rolls=Object.fromEntries(archiveTabs.map(a=>[a[0],a[1]]));
const episodeLabels=e=>clockText(e.hour)+'　 ⁄ 　'+e.label;
const actionFor={swap:'car',visit:'location',hunt:'scan',photo:'camera',signal:'scan',dial:'radio',follow:'aim',ride:'compass',circuit:'flag',evade:'car',lift:'up',perch:'pin',choice:'radio',cargo:'delivery'};
const awardCell=(ic,n,label,sub='')=>'<div class="awardCell">'+icon(ic)+'<b>'+n+'</b><span>'+label+'</span>'+sub+'</div>';
const mark=(a,b,on=true)=>'<span class="noteMark'+(on?' yes':'')+'">'+icon(a)+b+'</span>';
const money=v=>'<span class="rowCost">'+cost(v)+'</span>';
export function journal(g,api){
 const {d,book}=g,s=book.save;
 let page,v;
 function draw(type,data,root){
   v=data;
   if(type==='quests')episodes(root);
   else if(type==='events')challenges(root);
   else cabinet(root);
   scrollState(one('.roll',root),v);
   scrollState(one('.detailScroll',root),v,'aside');
   if(!v.pos&&type==='quests')one('.roll .chosen',root)?.scrollIntoView({block:'nearest'});
   one('.chips .chosen',root)?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function episodes(root){
   page=v.page||'series';
   let k=v.n??(d.run?.story?d.run.i:s.chapter),e=stages[k];
   const locked=i=>i>0&&!s.clear.includes(i-1);
   const intro=strip('午夜电台',count(s.clear.length,7,'故事'),chips(extraTabs,page));
   if(page==='last'){
     root.innerHTML=intro+'<div class="roll lastRecords"><div class="scenes">'+finales.map((f,i)=>{
       const have=s.endings.includes(i);
       return '<section style="--spot:'+swatch(f.hue)+'" class="recordCard '+(have?'got':'')+'"><div>'+shot([0,2,3][i])+'<div class="recordIcon">'+icon(have?'radio':'lock')+'</div></div><section><small>FM 107.7　 /　 0'+(i+1)+'</small><h3>'+(have?f.name:'未播出的声音')+'</h3><p>'+(have?f.reply:'在第七章的特别直播里，选择一段声音播给申城。')+'</p>'+(have?'<div class="encoreActions">'+action('rewatch:'+i,icon('play')+'回看','btn soft')+action('listenroom:6:'+i,icon('tape')+'对白','btn soft')+btn('legend:'+i,'搭乘'+Object.values(legends)[i],'main')+'</div>':mark('lock','等待直播',false))+'</section></section>'
     }).join('')+'</div></div>';return
   }
   const talk=page==='talk';
   let list='<div class="roll episodes">'+stages.map((e,i)=>action('episode:'+i,'<i>'+pad(i+1)+'</i><div><strong>'+e.name+'</strong><small>'+episodeLabels(e)+'</small></div>'+icon(locked(i)?'lock':s.clear.includes(i)?'check':i===k?'play':'arrow'),'epRow'+(i===k?' chosen':'')+(locked(i)?' closed':'')+(s.clear.includes(i)?' done':''))).join('')+'</div>';
   let closed=locked(k),finished=s.clear.includes(k),active=d.run?.story&&d.run.i===k&&!d.run.pending;
   let job=active?d.run.k:!finished&&k===s.chapter?s.job:0;
   let banner='<section class="episodeScene">'+shot(k)+'<div><div class="sceneryLabel">CH. '+pad(k+1)+'<i></i>'+episodeLabels(e)+'</div><h1>'+e.name+'</h1><p>'+e.sub+'</p></div></section>';
   let body='';
   if(closed){
      body='<div class="storyLock">'+notice('完成第 '+(k)+' 章「'+stages[k-1].name+'」后解锁。','lock')+'</div>'
   }else if(talk){
      const quote=(a,text)=>'<div class="quote">'+face(a)+'<div><b style="color:'+cast[a].color+'">'+cast[a].name+'</b><p>'+text+'</p></div></div>';
      body='<div class="lines">'+e.intro.map(a=>quote(...a)).join('')+e.jobs.slice(0,finished?e.jobs.length:job+1).filter(j=>j.say).map(j=>quote(...j.say)).join('')+(finished?lineLabel('收播')+e.end.map(a=>quote(...a)).join(''):notice('完成本章后解锁更多对话。','lock'))+'</div>'
   }else{
      body='<div class="todo">'+e.jobs.map((j,i)=>{
         const past=finished&&!active||i<job,now=!past&&i===job;
         return '<section class="stop '+(past?'done':now?'next':'')+'"><i>'+icon(past?'check':actionFor[j.kind]||(j.move==='car'?'car':'wing'))+'</i><div><strong>'+j.title+'</strong>'+(now?'<p>'+hintFor(g,j.hint,j.move)+'</p>':'')+'</div></section>'
      }).join('')+'</div>';
      body+='<div class="chapterLoot">'+(finished?mark('check','首通奖励已领取'):'<span>首次完成</span>'+money(e.reward)+'<span>'+e.xp+' XP</span>')+([1,4,6].includes(k)?'<em>'+icon(k===4?'car':'wing')+(['','栀子白','','','潮汐拉力','','月蚀'][k])+'</em>':'')+'</div>'
   }
   let bottom='';
   if(!closed){
      bottom='<div class="ptBtns">'+action('listenroom:'+k,icon('tape')+'声画回放','btn goTape')+(talk?'':(job&&!finished?action('chapter:'+k+':restart','重新开始本章','btn'):'')+(active?btn('continue','返回任务','main'):btn('chapter:'+k,finished?'重温本章':job?'继续本章':'开始本章','main')))+'</div>'
   }
   const view='<div class="storyPage"><div class="detailScroll">'+banner+'<div class="chapterBody">'+body+'</div></div>'+bottom+'</div>';
   root.innerHTML=intro+columns(list,view,'chapterGrid')
 }
 function challenges(root){
    page=v.page||'all';
    let entries=events.filter(e=>(page==='all'||e.group===page)&&(!v.unplayed||!s.records[e.id]));
    let title=strip('城市挑战',count(Object.keys(s.records).length,events.length,'完成'),chips(groups.map(([k,t])=>[k,t,null,k==='all'?events.length:events.filter(o=>o.group===k).length]),page));
    if(v.best)entries=entries.slice().sort((a,b)=>(s.records[b.id]?.medal??-1)-(s.records[a.id]?.medal??-1));
    const filter=action('newOnly',icon(v.unplayed?'check':'flag')+(v.unplayed?'仅未完成':'所有进度'),v.unplayed?'tinyToggle chosen':'tinyToggle');
    const dispatches=dispatch(s.deliveries);
    let rows='';
    let lead='<div class="dayCard">'+shot(page==='all'?3:page==='tide'?14:page==='cargo'?11:page==='skill'?9:page==='mail'?10:page==='wind'?7:4)+'<div><small>'+icon('delivery')+'飞燕速递　 /　 第 '+pad(s.deliveries+1,4)+' 单</small><h3>'+dispatches.name+'</h3><p>'+district(point(dispatches.origin))+'　'+icon('right')+'　'+district(dispatches)+'</p></div><div>'+money(dispatches.reward)+btn('event:daily','即时派送','main')+'</div></div>';
    if(page==='cab')lead='<div class="dayCard windCrest"><img class="scenePic" src="'+window.LANEART[2]+'" alt=""><div><small>'+icon('car')+' 梧桐 07　/　心愿 '+s.cabWishes.length+' / 18</small><h3>梧桐夜班车</h3><p>从黄昏到清晨，听十八位乘客的故事。</p></div><div>'+btn('cab','翻开派单簿','main')+'</div></div>';
    if(page==='basket')lead='<div class="dayCard windCrest"><img class="scenePic" src="'+window.LANEART[17]+'" alt=""><div><small>'+icon('bowl')+' 永安菜场　/　空中送货</small><h3>一篮江风</h3>'+btn('basket','挑选送货单','main')+'</div></div>';
    if(page==='minute')lead='<div class="dayCard windCrest"><img class="scenePic" src="'+window.LANEART[14]+'" alt=""><div><small>'+icon('time')+' 十七路快车　/　飞索接力</small><h3>慢三分钟</h3>'+btn('minute','翻开发车单','main')+'</div></div>';
    if(page==='petal')lead='<div class="dayCard windCrest"><img class="scenePic" src="'+window.LANEART[10]+'" alt=""><div><small>'+icon('bloom')+' 屋脊点跃　/　二十四站</small><h3>花信赛</h3>'+btn('petal','四季选线','main')+'</div></div>';
    if(page==='cinema')lead='<div class="dayCard windCrest"><img class="scenePic" src="'+window.LANEART[8]+'" alt=""><div><small>'+icon('camera')+' 车顶特技　/　三十二场</small><h3>追光片场</h3>'+btn('movies','去选片','main')+'</div></div>';
    if(page==='swift')lead='<div class="dayCard windCrest"><img class="scenePic" src="'+window.LANEART[3]+'" alt=""><div><small>'+icon('wing')+' 长索训练　/　十六站</small><h3>金燕飞行社</h3>'+btn('flightclub','实景选线','main')+'</div></div>';
    if(page==='paint')lead='<div class="dayCard windCrest"><img class="scenePic" src="'+window.PRINTS[3]+'" alt=""><div><small>'+icon('bloom')+' 申城壁画社　/　十二幅画</small><h3>飞檐绘卷</h3><p>沿墙跑过三圈，把图案留给整座城。</p></div><div>'+btn('paint','翻开画册','main')+'</div></div>';
    if(page==='liner')lead='<div class="dayCard windCrest"><img class="scenePic" src="'+window.MART[1]+'" alt=""><div><small>'+icon('bloom')+' 海棠号　/　留影 '+s.deckShots.length+' / 10</small><h3>黄浦江上的夜班船</h3><p>六家小铺　·　十景留影　·　报时钟楼</p></div><div>'+btn('bazaar','登船','main')+'</div></div>';
    if(page==='orbit')lead='<div class="dayCard windCrest"><img class="scenePic" src="'+(window.CROWNS?.[0]||window.TRIPS[2])+'" alt=""><div><small>'+icon('star')+' 环楼印记　/　'+s.crowns.length+' 枚</small><h3>星轨十六景</h3><p>收集印记，解锁弦月与织星</p></div><div>'+btn('rings','翻开手札','main')+'</div></div>';
    if(page==='road')lead='<div class="dayCard windCrest">'+
        '<img class="scenePic" src="'+window.TRIPS[1]+'" alt=""><div><small>'+icon('flag')+' 13 站　 /　 30.5 公里</small><h3>江南公路赛</h3><p>四座奖杯，四套冠军车贴</p></div><div>'+btn('club','进入杯赛','main')+'</div></div>';
    if(page==='airways')lead='<div class="dayCard windCrest"><img class="scenePic" src="'+window.IBIS[s.livery]+'" alt=""><div><small>'+icon('plane')+' 朱鹮 07　/　已抵达 '+s.airports.length+' 个起降点</small><h3>云帆飞行队</h3><p>手动驾驶、空中观光、改换六套涂装</p></div><div>'+btn('hangar','打开机库','main')+'</div></div>';
    if(page==='watch')lead='<div class="dayCard windCrest"><img class="scenePic" src="'+window.STAGES[0]+'" alt=""><div><small>'+icon('fan')+' 影戏夜巡　/　'+s.watchSites.length+' 处巡演</small><h3>借灯</h3><p>八幕正戏、两场加演、四把折扇</p></div><div>'+btn('bill','翻开戏单','main')+'</div></div>';
    if(page==='bus')lead='<div class="dayCard windCrest"><img class="scenePic" src="'+window.COACHES[0]+'" alt=""><div><small>'+icon('bus')+' 七条环线　/　'+s.tickets.length+' 枚车票</small><h3>申城公交</h3><p>去上层看江景，读窗外的故事</p></div><div>'+btn('depot','选线搭乘','main')+'</div></div>';
    if(page==='bike')lead='<div class="dayCard windCrest">'+shot(17)+'<div><small>'+icon('bowl')+' 小满生煎　 /　 康乐里</small><h3>多出来的一两</h3><p>三趟早点，九款生煎</p></div><div>'+btn(g.cycle.ready?'pedal:home':'after:2',g.cycle.ready?'自由骑行':'进店看看','main')+'</div></div>';
    if(page==='wind')lead='<div class="dayCard windCrest">'+shot(7)+'<div><small>'+icon('wing')+' 自制航线　 /　 '+s.lines.filter(Boolean).length+' 份</small><h3>风线工坊</h3><p>画一条自己的飞行路线</p></div><div>'+btn('lines','进入工坊','main')+'</div></div>';
    let suggestions='<div class="liveJob">'+(d.run&&!d.run.story&&!d.run.pending?'<div>'+mark('radio','进行中')+'<strong>'+d.run.e.name+'</strong><p>'+hintFor(g,d.job.hint,d.job.move)+'</p></div>'+btn('continue','返回挑战','soft'):s.history.length?'<div>'+mark('repeat','最近挑战')+'<strong>'+byId(s.history[0]).name+'</strong><p>'+byId(s.history[0]).desc+'</p></div>'+btn('event:'+s.history[0],'再试一次','soft'):'<div>'+mark('trophy','首推')+'<strong>沿江第一飞</strong><p>试试只用飞索到达乐园。</p></div>'+btn('event:sky1','预览赛道','soft'))+'</div>';
    if(page==='wind')suggestions='<div class="liveJob makerLink postalLink"><div>'+mark('letter','纸鸢接力')+'<strong>纸鸢邮局</strong><p>十封来信　·　四套典藏飞翼</p></div>'+btn('airdesk','打开邮局','soft')+'</div>';
    if(page==='cab')suggestions='<div class="liveJob"><div>'+mark('star','第一次出车')+'<strong>跟着灯框走</strong><p>开启领航，按住油门就能自动停靠。</p></div>'+btn('help:cab','看驾驶指南','soft')+'</div>';
    if(page==='minute')suggestions='<div class="liveJob"><div>'+mark('wing','报时燕')+'<strong>来自钟表铺的礼物</strong><p>完成任意四条路线，带走机芯飞翼。</p></div>'+btn('minute:0:wing','去试穿','soft')+'</div>';
    if(page==='petal')suggestions='<div class="liveJob"><div>'+mark('letter','到站请响铃')+'<strong>十七路的花笺</strong><p>飞过粉色岔路，给老车站送一封信。</p></div>'+btn('petal:0:toc','花笺册','soft')+'</div>';
    if(page==='cinema')suggestions='<div class="liveJob"><div>'+mark('car','特技座驾')+'<strong>追光 84</strong><p>任选 4 场杀青，解锁片场座驾。</p></div>'+btn('help:movies','看指南','soft')+'</div>';
    if(page==='swift')suggestions='<div class="liveJob"><div>'+mark('wing','自由长索')+'<strong>桥下听潮　'+s.underArches.length+' / 4</strong><p>放长绳索，飞过大桥下的灯带。</p></div>'+btn('swiftFree','从外滩起跳','soft')+'</div>';
    if(page==='paint')suggestions='<div class="liveJob"><div>'+mark('wing','飞檐走壁')+'<strong>借金角腾空</strong><p>按住冲刺贴墙跑，直墙松手停住，金角松手飞出。</p></div>'+btn('help:paint','学一招','soft')+'</div>';
    if(page==='liner')suggestions='<div class="liveJob"><div>'+mark('wing','沿航迹追船')+'<strong>听见第一声风铃</strong><p>按住挂索，金色松手，穿过花印</p></div>'+btn('bazaar:0:4:0','选一段追航','soft')+'</div>';
    if(page==='orbit')suggestions='<div class="liveJob"><div>'+mark('wing','飞行指引')+'<strong>第一次环楼</strong><p>点亮星灯，金色时松手</p></div>'+btn('event:turn1','从明珠出发','soft')+'</div>';
    if(page==='airways')suggestions='<div class="liveJob"><div>'+mark('camera','云上摄影社')+'<strong>黄浦江上空的十二封信</strong><p>底片 '+s.aerialShots.length+' / 12　·　冲印照片和整版印样</p></div>'+btn('hangar:10:3','翻看底片','soft')+'</div>';
    if(page==='watch')suggestions='<div class="liveJob"><div>'+mark('fan','街头巡演')+'<strong>这次去哪儿？</strong><p>寻找红灯笼，和戏偶过招</p></div>'+btn('bill:0:2','挑一处戏台','soft')+'</div>';
    if(page==='all')suggestions='<div class="liveJob makerLink"><div>'+mark('wing','创作工具')+'<strong>风线工坊</strong><p>自制光门、回放与好友竞速</p></div>'+btn('lines','画航线','soft')+'</div>';
    for(let e of entries){
       let r=s.records[e.id],tgt=e.kind==='basket'?e.place:e.kind==='minute'?e.place+' · '+e.count+' 票':e.kind==='petal'?e.place+' · '+e.count+' 跃':e.kind==='take'?(e.index>=16?'导演剪辑':'正片')+' · '+pad(e.index%16+1):e.kind==='swift'?e.place:e.kind==='taxi'?e.trip.rider.name+' · '+e.trip.topic:e.kind==='mural'?e.place+' · 三圈':e.kind==='bellride'?e.place+' · '+e.count+' 枚铃':e.kind==='aviation'?e.no+' · '+e.legs.length+' 航点':e.kind==='shadow'?(e.condition==='light'?'守灯 · ':'')+e.waves.length+' 幕':e.kind==='bus'?e.tag+' · '+e.count+' 站':e.kind==='airpass'?e.place+' · '+e.points.length+' 跳':e.kind==='orbit'?e.target.name+' · '+(e.points.length-1)+' 盏':e.kind==='escort'?e.fleet.length+' 辆 · '+e.lights+' 盏':e.kind==='pedal'?Math.round(e.length)+' m · '+e.points.length+' 站':e.kind==='storm'?(e.survival?'持久战':e.waves.length+' 轮'):e.kind==='rail'?(g.skyway.net.get(e.line).len/1000).toFixed(2)+' km · '+g.skyway.net.get(e.line).phrases.length+' 道门':e.kind==='mail'?e.jobs.length+' 阶段':e.rally?(rallyMap(e).length/1000).toFixed(2)+' km · '+rallyMap(e).cuts.length+' 段':e.kind==='circuit'?e.laps+' 圈':e.points?e.points.length+' 道门':e.seconds+' 秒';
       let medal=r?'<span class="record m'+r.medal+'">'+icon(r.medal?'trophy':'check')+' '+formatValue(e,r.value)+(r.assist?' · 辅':'')+'</span>':money(e.reward);
       rows+=action(e.kind==='basket'?'basket:'+e.index:e.kind==='minute'?'minute:'+e.index:'event:'+e.id,'<i>'+icon(pictos[e.group])+'</i><div class="eName"><strong>'+e.name+'</strong><small>'+(e.rally?'公路赛':tags[e.kind])+'　·　'+tgt+'</small></div><div class="eVal">'+medal+'</div>'+icon('arrow'),'eRow','style="--spot:'+colors[e.group]+'"')
    }
    let toolbar='<div class="eTools"><span>'+categories[page]?.replace('城市','')+'</span></div>';
    toolbar='<div class="eTools"><strong>'+(page==='all'?'挑战清单':categories[page])+' <span>'+entries.length+'</span></strong><div>'+filter+action('sortBest',icon('trophy')+(v.best?'奖牌优先':'默认排序'),v.best?'tinyToggle chosen':'tinyToggle')+'</div></div>';
    let header='<section class="promos">'+lead+suggestions+'</section>';
    if(page==='parade'){
       header='<div class="floatsIntro"><b>花灯巡游　'+s.stamps.length+' / 4</b><span>'+hintFor(g,'搭车后按 F 放烟花，集齐印章。选一盏灯跟随，自由探索时按 G 请它带路。')+'</span></div>';
       header+='<section class="floatsJ">'+mascots.map((o,i)=>{
           let ok=s.stamps.includes(i),on=s.wisp===i;
           return '<div class="fcard" style="--spot:'+o.css+'">'+
             action('tour:'+i,shot(19+i)+'<div><span>'+o.line+'</span><b>'+o.name+'</b>'+icon(ok?'check':'arrow')+'</div>','lineTour','title="搭乘'+o.name+'灯车"')+
             '<section>'+action('tour:'+i,'搭乘'+icon('right'),'goTour')+(ok?action('wisp:'+i,icon(on?'check':'wing')+(on?'跟随中':'寻'+paperRoute[i]),'goTour'+(on?' selected':''),'title="'+(on?'取消跟随':'带上'+o.name+'寻找'+paperRoute[i])+'"'):'<span>'+icon('lock')+'寻'+paperRoute[i]+'</span>')+'</section></div>'
       }).join('')+'</section>'
    }
    root.innerHTML=title+'<div class="roll cityBoard">'+header+toolbar+'<div class="eRows">'+(rows||blank('这一组已经全部完成。'))+'</div></div>'
 }
 function trophyList(){
   const icons=['star','star','star','wing','trophy','wing','pin','wing','bolt','star','down','compass','car','flag','up','aim','scan','radio','camera','tape','cat','camera','map','garage','gear','trophy','flag','letter','delivery','story','moon','compass','up','star','flag'];
   return '<div class="roll tileGrid badges">'+honors.map((a,i)=>{
     const done=s.medals.includes(a.id);
     return '<div class="earnt'+(done?' done':'')+'"><div>'+icon(icons[i]||'trophy')+'</div><section><strong>'+a.name+'</strong><p>'+a.desc+'</p><small>'+(done?icon('check')+' 已达成':money(130)+' +51 XP')+'</small></section></div>'
   }).join('')+'</div>'
 }
 function eveningBoat(){
    const fleet=riverLights.map((r,i)=>['fish'+i,r.name,'wing',s.lanterns.includes(i)]);
    const cranes=['海鸥吊臂','海风吊臂','海星吊臂'].map((name,i)=>['gantry'+i,name,'up',s.winches.includes(i)]);
    const chairs=liftLines.map((r,i)=>['lift'+i*2,r.name+' · '+r.to,'up',s.lifts.includes(i)]);
    const sky='<div class="skyShelf">'+envelopes.map(l=>{
       const ok=s.skyMail.includes(l.index),half=s.airMarks.includes(l.index);
       const part=ok?'已收信':half?'半封信':'待收信';
       let thumb='<img src="'+window.SKYMAIL[l.index]+'" alt=""/><div class="sBadge">'+icon(ok?'check':'letter')+part+'</div>';
       return '<div class="parcel'+(ok?' delivered':'')+'">'+
          action((ok?'skyView:'+l.index:'rih:'+l.id),thumb,'postWindow','aria-label="'+(ok?'读信 · ':'搭乘 · ')+l.name+'"')+
          '<section><div><small>'+l.place+'</small><b>'+l.name+'</b></div>'+
          action('rih:'+l.id,icon('wing')+'搭乘','airSeat','aria-label="搭乘'+l.name+'"')+'</section></div>'
    }).join('')+'</div>';
    const sailing=regattaLines.map(r=>['sloop'+sloops.findIndex(o=>o.lane===r.index),r.name,'sea',s.yachts.includes(r.index)]);
    const boats=cruises.map((r,i)=>['skiff'+skiffs.findIndex(o=>o.lane===i),r.name,'sea',s.canalLines.includes(i)]);
    function options(rows){return '<div class="visited canalSeat">'+rows.map(([id,name,ic,done])=>action('rih:'+id,icon(done?'check':ic)+name,done?'on':'','aria-label="搭乘'+name+'"')).join('')+'</div>'}
    return lineLabel('朱家角鱼灯　/　选一盏搭乘，按互动键借风起飞　'+ext(s.lanterns.length,7))+options(fleet)+lineLabel('摇橹船　/　乘满 15 秒留下船票　'+ext(s.canalLines.length,4))+options(boats)+lineLabel('淀山湖帆船　/　乘满 15 秒收集帆船票　'+ext(s.yachts.length,4))+options(sailing)+lineLabel('云中来信　/　乘热气球，在两个指定高度停稳　'+ext(s.skyMail.length,6))+sky+lineLabel('云间索道　/　每段乘坐 10 秒盖章　'+ext(s.lifts.length,3))+options(chairs)+lineLabel('码头飞人　/　货箱上升时按互动键弹射　'+ext(s.winches.length,3))+options(cranes)+lineLabel('听山五记　/　敲响铜钟，解锁鹤归飞翼　'+ext(s.bells.length,5))+'<div class="visited canalSeat bellNotes">'+chimes.map(o=>action('locate:'+o.id,icon(s.bells.includes(o.index)?'check':'wave')+o.name+' · '+o.place,s.bells.includes(o.index)?'on':'')).join('')+'</div>'
 }
 function totals(){
    const o=s.stats;
    const duration=secTime(o.seconds);
    const metrics=[['time','在申城度过',duration],['map','行程',len(o.foot+o.air+o.drive+o.sail+o.pedal+o.busDistance+o.busDrive)],['wing','空中距离',len(o.air)],['car','行驶距离',len(o.drive)],
      ['wing','长索距离',len(o.longDist)],['bolt','最长单摆',len(o.longRecord)],['star','长索弹射',number(o.lineGold)],['compass','绕角摆荡',number(o.lineWrap)],
      ['wing','蹬墙回摆',number(o.lineKick)],['star','水面滑行',len(o.skim)],['compass','穿过桥洞',number(o.underpass)],['pin','桥下听潮',s.underArches.length+' / 4'],
      ['wing','屋脊点跃',number(o.plume)],['star','金弧点跃',number(o.plumeGold)],['compass','最长连续点跃',number(o.plumeRun)],['bolt','金弧连跳',number(o.plumeStreak)],
      ['wing','贴墙飞驰',len(o.wallMetres)],['compass','飞檐转角',number(o.wallBanks)],['star','金角飞跃',number(o.wallGold)],['bolt','最长墙跑',len(o.wallArc)],
      ['wing','搭档同行',len(o.duet)],['wing','结伴飞行',len(o.duetAir)],['radio','空中换班',number(o.duetSwaps)],
      ['plane','飞行航程',len(o.airMiles)],['plane','起降点',ext(s.airports.length,14)],['plane','成功着陆',number(o.touchdowns)],['plane','轻柔着陆',number(o.softLandings)],['plane','翻滚表演',number(o.aeroRolls)],['plane','空中离机',number(o.airJumps)],['plane','最高航速',number(o.flyTop)+' km/h'],['plane','飞行高度纪录',number(o.flyAlt)+' m'],['plane','吊运送达',number(o.slingLoads)],['plane','穿过航门',number(o.planGates)],['camera','航拍胶片',ext(s.aerialShots.length,12)],
      ['fan','戏台首演',ext(s.watchSites.length,20)],['fan','街头巡演',number(o.watchFlash)],['fan','戏偶退场',number(o.watchKOs)],['fan','飞索抛掷',number(o.watchThrows)],['fan','完美闪避',number(o.watchSlips)],['fan','空中追击',number(o.watchAir)],['fan','飞索连击纪录',number(o.watchChain)],
      ['bus','公交车票',ext(s.tickets.length,42)],['bus','乘坐公交',len(o.busDistance)],['bus','公交当班',len(o.busDrive)],['pin','精准靠站',number(o.docks)],['bus','接待乘客',number(o.passengers)],['bolt','风场印记',ext(s.mills.length,20)],['wing','金风弹射',number(o.goldwind)],['sea','帆船里程',len(o.lake)],['up','索道里程',len(o.cable)],['sea','水乡船程',len(o.canals)],['wing','鱼灯里程',len(o.incense)],['up','鱼跃次数',number(o.lanternJump)],['wing','巡游里程',len(o.floating)],['star','巡游印章',ext(s.stamps.length,4)],['bolt','车顶收灯',number(o.reels)],['trophy','命中金心',number(o.perfectReels)],
      ['bike','骑行里程',len(o.pedal)],['star','单车回旋',number(o.pedalSpin)],['bowl','出餐数',number(o.served)+' 份'],['bowl','九味谱',ext(s.evenings[2].collection.toString(2).split('1').length-1,9)],
      ['wing','热气球里程',len(o.balloon)],['sea','江上里程',len(o.sail)],['sea','跃浪次数',number(o.splash)],['sea','发现船台',ext(s.landings.length,20)],['bolt','最高车速',number(o.fast)+' km/h'],['flag','赛道里程',o.laps+' 圈'],['flag','公路赛完赛',number(o.sprints)],['trophy','公路赛夺冠',number(o.firsts)],['bolt','尾流爆发',number(o.tows)],['car','漂移里程',len(o.drift)],['up','飞跃纪录',len(o.jump)],
      ['letter','纸鸢接力',number(o.relays)],['wing','最长连中',number(o.kiteChain)],['star','金弦落印',number(o.kiteStars)],
      ['star','环楼印记',ext(s.crowns.length,16)],['compass','绕楼圈数',number(o.turns)],['wing','弧线变向',number(o.arcs)],['bolt','金弧弹射',number(o.archGold)],
      ['wing','累计摆荡',number(o.swing)],['pin','定点收索',number(o.zip)],['star','连招纪录',number(o.combo)],['delivery','累计交货',number(o.delivery)],['trophy','挑战金牌',Object.values(s.records).filter(r=>r.medal===3).length],['camera','按下快门',number(o.shots)],['coin','赚取金币',number(o.earned)],['gear','收集座驾',ext(s.owned.length,11)],
      ['wing','伙伴飞行',len(o.soar)],['up','飞行高度',Math.round(o.summit)+' m'],['star','空中滚转',number(o.rolls)],['bolt','机巧伙伴',ext(Object.keys(s.records).filter(k=>k.startsWith('storm')).length,8)],
      ['compass','虹轨滑行',len(o.rail)],['star','虹轨连击',number(o.railChain)],['up','空中翻板',number(o.railFlip)],['flag','虹轨通关',ext(Object.keys(s.records).filter(k=>k.startsWith('rail')).length,6)],
      ['bolt','飞索打击',number(o.strikes)],['back','反击成功',number(o.blocks)],['wave','释放脉冲',number(o.nova)],['radio','修复中继机',number(o.units)],
      ['aim','重启主机',number(o.titans)],['star','空战连击',number(o.rush)],['check','清理波次',number(o.waves)],['trophy','持久战纪录',number(o.storm)+' 轮']];
    return '<div class="roll cityStats">'+lineLabel('21 个区域　/　选择站点打开地图')+'<div class="visited">'+ports.map((p,i)=>action('locate:'+p.id,icon(s.places.includes(i)?'check':'compass')+districtTable[i][1],s.places.includes(i)?'on':'')).join('')+'</div>'+lineLabel('环楼印记　/　'+s.crowns.length+' 枚')+'<div class="visited canalSeat">'+events.filter(e=>e.kind==='orbit').map(e=>action('rings:'+e.i,icon(s.crowns.includes(e.index)?'check':'star')+e.target.name,s.crowns.includes(e.index)?'on':'')).join('')+'</div>'+lineLabel('公交票夹　/　'+s.tickets.length+' 枚')+'<div class="visited canalSeat">'+g.transit.lines.map(l=>action('depot:'+l.index+':1',icon('bus')+l.number+' '+l.name,l.stops.every(q=>s.tickets.includes(q.key))?'on':'')).join('')+'</div>'+eveningBoat()+lineLabel('搭乘记录')+'<div class="visited ridesSeen">'+Object.entries(riding).map(([k,t])=>'<div class="'+(s.rides.includes(k)?'on':'')+'">'+icon(s.rides.includes(k)?'check':'compass')+t+'</div>').join('')+'</div>'+lineLabel('我的纪录')+'<div class="numbers">'+metrics.map(([ic,label,n])=>awardCell(ic,n,label)).join('')+'</div></div>'
 }
 const sets={tapes,cats,photos,letters,badges:honors};
 const fallbacks=['在街边、屋顶和桥上寻找，会有粉色光点提示。','接近猫咪时，停下来与它互动。','到取景点附近打开相机，对准地标。','完成对应章节后，邮差会把信送来。'];
 function shelf(){
    const level=rankOf(s.xp),low=nextXP(level-1),dx=level===10?1:(s.xp-low)/(nextXP(level)-low);
    let totals=[['tapes',s.tapes.length,28,'tape','#fb83ac'],['photos',s.photos.length,14,'camera','#89eaff'],['cats',s.cats.length,14,'cat','#ffb677'],['letters',s.letters.length,6,'letter','#b8acff'],['badges',s.medals.length,honors.length,'trophy','#f8ce6d'],['stats',s.places.length,ports.length,'compass','#78ecd9']];
    let last=s.photos.map(i=>[i,book.poster(i)]).filter(o=>!!o[1]).slice(-1)[0];
    let hero='<div class="meCard">'+face(0)+'<div class="myName"><small>飞燕速递　 /　 07 号</small><h1>阿七</h1><div><span>LV. '+pad(level)+'</span> '+ranks[level-1]+'</div>'+meter(dx)+'<em>'+number(s.xp)+(level<10?' / '+number(nextXP(level)):'')+' XP</em></div></div>';
    let prize=action('page:photos','<div class="pasted">'+(last?'<img alt="" src="'+last[1]+'">':shot(0))+'</div><div><strong>'+icon('camera')+' '+(last?photos[last[0]].name:'我的明信片')+'</strong><span>'+(last?'查看照片':'探索取景地')+'　'+icon('right')+'</span></div>','scrap');
    const entries=totals.map(([k,n,m,ic,h])=>action('page:'+k,icon(ic)+'<div><b>'+rolls[k]+'</b><span>'+ext(n,m)+'</span>'+meter(n/m)+'</div>'+icon('arrow'),'shelfRow','style="--spot:'+h+'"')).join('');
    return '<div class="roll shelves"><div class="identity">'+hero+'<section class="shelfList">'+entries+'</section></div><div class="myPics">'+prize+'<div class="myStats">'+[awardCell('trophy',ext(Object.keys(s.records).length,events.length),'城市挑战'),awardCell('story',ext(s.clear.length,7),'午夜电台'),awardCell('moon',ext(s.endings.length,3),'播出结局')].join('')+'</div></div></div>'
 }
 function album(){
    let objs=sets[page],pics=page==='photos',cat=page==='cats',mail=page==='letters',own=s[page],id=['tapes','cats','photos','letters'].indexOf(page);
    let html='',i=Math.min(objs.length-1,v.choice??own.at(-1)??0);
    const label=o=>mail?o[0]:o.name;
    let asset=(index,o,have)=>{
       if(pics){
          let img=have&&book.poster(index);
          return img?'<img class="postImg" alt="'+o.name+'" src="'+img+'">':'<div class="postEmpty"><span>'+icon('camera')+'</span><i>NO. '+pad(index+1)+'</i></div>'
       }
       if(cat)return catHead(o,index,have);
       if(mail)return '<div class="env artItem">'+icon('letter')+'</div>';
       return cassette(index)
    };
    for(let [index,o] of objs.entries()){
       let have=own.includes(index);
       let name=cat&&!have?'谁家的猫':label(o);
       html+=action('album:'+index,'<div class="art">'+asset(index,o,have)+'</div><div class="sTitle"><small>'+pad(index+1)+'</small><strong>'+name+'</strong>'+icon(have?'check':mail?'lock':'pin')+'</div>','spec '+(have?'found ':'')+(i===index?'chosen':''),'aria-label="'+pad(index+1)+' '+name+'"')
    }
    let o=objs[i],have=own.includes(i),title=cat&&!have?'新朋友':label(o),confirm=mail?btn('quests','前往故事','soft'):btn('locate:'+o.id,'在地图上查看','main');
    if(cat&&have)confirm=btn('home07:cat:'+i,s.home.mates.includes(i)?'回家陪它玩':'邀请来做客','main');
    if(pics&&have&&book.poster(i))confirm=btn('home07:pic:'+i,'挂到家里的照片墙','main')+confirm;
    let footer=mail?have?'寄信人　'+o[1]:'完成第 '+(i+2)+' 章':(district(o)+(o.y>6?'　·　屋顶':''));
    let text=have?(mail?o[2]:o.text):fallbacks[id];
    g.sound.cue(have?text:'');
    let enlarge=pics&&have&&book.poster(i);
    let card='<div class="popArt">'+asset(i,o,have)+(enlarge?ibtn('enlarge:'+i,'full','预览大图'):'')+'</div><div class="metaBox"><small>'+icon(have?'check':'pin')+' '+footer+'</small><h3>'+title+'</h3><p>'+text+'</p><div class="ptBtns">'+confirm+'</div></div>';
    return '<div class="album '+page+'"><div class="roll specimens">'+html+'</div><div class="detailScroll albumInfo '+(have?'found':'')+'">'+card+'</div></div>'
 }
 function cabinet(root){
    page=v.page||'shelf';
    if(!sets[page]||page==='badges')g.sound.stopVoice('panel');
    if(v.airmail!=null){
       let l=envelopes[v.airmail];
       if(!l||!s.skyMail.includes(l.index)){v.airmail=null;return cabinet(root)}
       let arrows=s.skyMail.length>1;
       root.innerHTML='<div class="postLight skyView'+(v.magnify?' isZoom':'')+'"><div class="postHead">'+ibtn('skyClose','left','返回足迹')+'<h2>'+l.name+'</h2>'+
         action('skyDownload',icon('download')+'保存明信片','btn')+'</div>'+
         '<div class="postShow skyStamp'+(v.magnify?' big':'')+'"><button data-act="skyZoom" type="button" aria-label="放大或缩小明信片"><canvas></canvas></button></div>'+ 
         '<div class="skyRoute"><b>'+l.place+'</b>　'+l.levels.join(' → ')+' 米　·　点图'+(v.magnify?'缩小':'放大')+'</div>'+ 
         '<div class="postTail">'+(arrows?ibtn('skyNext:-1','left','上一张'):'')+'<p>'+l.words+'</p>'+(arrows?ibtn('skyNext:1','right','下一张'):'')+'</div></div>';
       printSky(root.querySelector('canvas'),l.index);return
    }
    if(v.large!=null){
       let i=v.large,url=book.poster(i);g.sound.cue(photos[i].text);if(!url){v.large=null;return cabinet(root)}
       root.innerHTML='<div class="postLight"><div class="postHead">'+ibtn('unzoom','left','返回相册')+'<h2>'+photos[i].name+'</h2>'+action('saveCard:'+i,icon('download')+'保存明信片','btn')+'</div><div class="postShow"><img alt="收藏的明信片" src="'+url+'"></div><div class="postTail">'+ibtn('picmove:-1','left','上一张')+'<p>'+photos[i].text+'</p>'+ibtn('picmove:1','right','下一张')+'</div></div>';
       return
    }
    let figures=page==='folio'?count(s.folio.filter(Boolean).length,24,'节气'):sets[page]?count(s[page==='badges'?'medals':page].length,sets[page].length,page==='badges'?'成就':'收录'):'';
    let header=strip('我的收藏',figures,chips(archiveTabs,page));
    root.innerHTML=header+(page==='shelf'?shelf():page==='folio'?negatives(s,v):page==='badges'?trophyList():page==='stats'?totals():album())
 }
 function key(k,repeat){
    if(v?.airmail!=null){
       if(k==='esc'||k==='back'){act(v.magnify?'skyZoom':'skyClose');return true}
       if(k==='a'||k==='d'){if(!repeat)act('skyNext',k==='a'?-1:1);return true}
       if(k==='p'){if(!repeat)act('skyDownload');return true}
    }
    if(v?.large!=null){
       if(k==='esc'||k==='back'){act('unzoom');return true}
       if(k==='a'||k==='d'){if(!repeat)act('picmove',k==='a'?-1:1);return true}
    }
    return false
 }
 function act(a,b){
    switch(a){
       case 'glassCard':v.plate=+b;v.aside=0;break;
       case 'glassPlay':case 'glassView':openNegative(api,v,+b,a==='glassView');return;
       case 'quarter':{
          let begin=(+b)*6;let first=s.folio.slice(begin,begin+6).findIndex(n=>!n);
          v.plate=begin+Math.max(0,first);v.pos=v.aside=0;break
       }
       case 'episode':v.n=+b;v.aside=0;break;
       case 'newOnly':v.unplayed=!v.unplayed;v.pos=0;break;
       case 'sortBest':v.best=!v.best;break;
       case 'rih':api.go(()=>{d.openWorld('port');d.hopOn(b)});return;
       case 'tour':if(mascots[+b])api.go(()=>{d.openWorld('roof');g.pageant.tour(+b)});return;
       case 'wisp':g.pageant.wisp(+b);break;
       case 'legend':if(s.endings.includes(+b))api.go(()=>d.rideLegend(+b));return;
       case 'rewatch':if(s.endings.includes(+b))api.push('ending',{k:+b,rewatch:true,fn:api.back});return;
       case 'album':v.choice=+b;v.aside=0;break;
       case 'skyView':v.airmail=+b;v.magnify=false;break;
       case 'skyZoom':v.magnify=!v.magnify;break;
       case 'skyDownload':saveSky(v.airmail);return;
       case 'skyClose':v.airmail=null;v.magnify=false;break;
       case 'skyNext':{
          const ids=s.skyMail.slice().sort((a,b)=>a-b);
          if(!ids.length)return;
          v.airmail=ids[(ids.indexOf(v.airmail)+Number(b)+ids.length)%ids.length];v.magnify=false;break
       }
       case 'enlarge':v.large=+b;break;
       case 'unzoom':v.choice=v.large;v.large=null;break;
       case 'saveCard':{
          const url=book.poster(+b);if(url)saveFile(url,'申城飞索·'+photos[+b].name+'.jpg');return
       }
       case 'picmove':{
          let ids=s.photos.filter(i=>book.poster(i));if(!ids.length)return;
          v.large=ids[(ids.indexOf(v.large)+Number(b)+ids.length)%ids.length];break
       }
       default:return
    }
    api.refresh()
 }
 return {draw,key,act}
}
function cassette(i){
   let hue=['#ff7852','#8adeec','#ffc253','#9be3ad','#bba4fa','#fc88b4'][i%6];
   return '<div class="artItem reelTape" style="--spot:'+hue+'"><header><em>A</em><b>FM.107.7</b><strong>'+pad(i+1)+'</strong></header><div><i></i><span></span><i></i></div><footer><i></i><i></i></footer></div>'
}
function catHead(o,i,done){
   let c=done?o.color:'#65708b';
   const nose=i%2?'#ee9085':'#9d5560',eye=i===2||i===8?'#fee187':'#252238';
   return '<svg class="artItem catStamp" viewBox="0 0 160 124" aria-hidden="true"><path d="M28,59L26,18Q28,6 40,13L60,31Q77,26 100,31L121,13Q133,6 134,20L132,57C158,140 3,137 28,59Z" fill="'+c+'" stroke="#161932" stroke-width="5" stroke-linejoin="round"/><path d="M37 43L35 24L51 36ZM109 36L125 24L123 43Z" fill="#fc9d89"/><path d="M52 57Q60 51 68 57M92 57Q100 51 108 57" fill="none" stroke="'+eye+'" stroke-width="4" stroke-linecap="round"/><g fill="'+eye+'"><ellipse cx="60" cy="69" rx="5" ry="6"/><ellipse cx="100" cy="69" rx="5" ry="6"/></g><path d="M74 77 L86 77 L80 83 Z" fill="'+nose+'"/><g stroke="'+eye+'" stroke-width="3" stroke-linecap="round" fill="none"><path d="M80 83Q74 92 68 84M80 83Q86 92 92 84"/><path d="M46 76L20 72M42 82L17 86M114 76L140 72M118 82L143 86"/></g>'+(i%3?'<path d="M75 32L80 47L85 32" fill="#32254152"/>':'')+'</svg>'
}
