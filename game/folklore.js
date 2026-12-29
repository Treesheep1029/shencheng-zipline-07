import {icon,pad,action} from './design';
import {neighbours,storyCount,victoryCount,visitCount,sectionNames} from './meetbook';
import {kicks} from './featherball';

export const click=(v,copy,cls='',attr='')=>action('neighbour:'+v,copy,cls,attr);
export const awards=['待挑战','铜牌','银牌','金牌'];
export const styles=['招招手','击掌','一起跳','并肩','背靠背','金鸡独立'];
export const angles=['正面','偏左','偏右','低机位','俯拍'];
export const colour=['#53f3dd','#ffce55','#ff7294'];
export const aids=['手动','帮跑','示范'];
const {floor}=Math;
const portrait=i=>'<span class="vicFace" style="background-position:'+i%6*20+'% '+floor(i/6)*50+'%"></span>';
const brand=(label,n)=>'<h2 class="vicBrand"><i>申<br>城</i>'+label+(n?'<b>'+n+'</b>':'')+'</h2>';
const count=n=>'<strong>'+pad(n)+'</strong> / 18';
const token=(n,key)=>'<em>'+icon(key)+count(n)+'</em>';
export function letterhead(mode,q,local=false){
   let full=mode==='journal',name=full?'街坊簿':mode==='print'?'合影留念':mode==='guide'||mode==='result'?'弄堂花毽':q.title;
   return '<div class="vicStrip">'+click('back',icon('left')+'<span>'+(full?'返回':local?'离开':'返回')+'</span>','vicBack')+
    brand(name,full?'SHANGHAI  /  07':'')+'<div class="vicEnd">'+(!full?click('journal',icon('book')+' 街坊簿','vicBack'):click('random',icon('repeat')+' 换一位','vicBack'))+'</div></div>'
}
export function places(s,i){
   const v=s.village,start=floor(i/6)*6;
   let rate=v.games[i];
   const actionRow=click('story',icon('letter')+(v.answers[i]?'再聊聊':'聊聊天'),'vicFt')+
     click('route',icon('map')+'问路','vicFt')+
     click('print',icon('camera')+(v.photos[i]?'看合影':'合影'),'vicFt');
   const turn=(d,a)=>click('group:'+d,icon(a),'vicCircle','aria-label="'+(d<0?'上一组':'下一组')+'"');
   return '<div class="vicSummary">'+token(storyCount(s),'letter')+token(visitCount(s),'camera')+token(victoryCount(s),'trophy')+'</div>'+
     '<div class="vicSub"><strong>约谁出来？</strong><div>'+turn(-1,'left')+'<span>'+pad(start+1)+' — '+pad(start+6)+'</span>'+turn(1,'right')+'</div></div>'+
     '<section class="vicIndex">'+neighbours.slice(start,start+6).map(o=>{
       const j=o.i,mark=v.games[j]?.grade||0;
       return click('select:'+j,portrait(j)+'<span>'+o.name+'</span><span class="vicMini"><i class="'+(v.answers[j]?'said':'')+'">'+icon('letter')+'</i>'+
        '<i class="'+(v.photos[j]?'snapped':'')+'">'+icon('camera')+'</i><i class="rank'+mark+'">'+icon('trophy')+'</i></span>','vicChoose'+(j===i?' picked':''),'aria-pressed="'+(i===j)+'"')
     }).join('')+'</section>'+
     '<div class="vicAct">'+actionRow+'</div>'+
     click('guide',icon('game')+'<strong>约着踢毽子</strong><em>'+(rate?awards[rate.grade]+' · '+rate.score+' 分':sectionNames[floor(i/6)])+'</em>'+icon('right'),'vicPrimary')
}
export function introductions(q,mode,answer,local,cursor,cash){
   const first=mode==='story',reply=mode==='reply';
   const pinned=local?'街头偶遇':'街坊记事  ·  '+pad(q.i+1);
   let keys='',line=first?q.line:reply?q.answers[answer-1][1]:q.hint;
   if(first)keys=q.answers.map(([ask],i)=>click('answer:'+(i+1),'<em>'+(i+1)+'</em>'+ask+icon('right'),'vicResponse'+(i===cursor?' picked':''))).join('');
   else if(reply)keys='<p class="vicOutro">'+q.outro+'</p><div class="vicAct">'+click('story',icon('repeat')+'换个回答','vicFt')+
     click('route',icon('map')+'问路','vicFt')+click('print',icon('camera')+'合影','vicFt')+'</div>'+
     click('guide','约着踢毽子'+icon('right'),'vicPrimary');
   else keys='<div class="vicRoute">'+icon('pin')+'<strong>'+q.place+'</strong><span>花毽场 '+pad(q.i+1)+'</span></div>'+
     '<div class="vicAct">'+click('pin',icon('compass')+'设导航','vicFt')+click('port',icon('location')+'直接赴约','vicFt')+'</div>'+
     click('guide',icon('game')+'就在这里开局'+icon('right'),'vicPrimary');
   return '<div class="vicTag">'+pinned+'<span>'+(cash?'初识  +'+cash+' 金币':reply?'你说「'+q.answers[answer-1][0]+'」':'')+'</span></div>'+
      '<div class="vicQuote"><strong>'+q.name+'</strong><p>'+line+'</p></div><div class="vicAnswers">'+keys+'</div>'
}
export function nameplate(q,local){
    return '<div id="vicWindow"></div><article class="vicWho"><em>'+pad(q.i+1)+'</em><span><strong>'+q.name+'</strong><i>'+q.job+'</i></span><span>'+icon('location')+(local?'偶遇':q.place)+'</span></article>'
}
export function rallyGuide(q,record,aid,symbols){
   const i=q.i,high=i>=6,all=i>=12,step=symbols.move;
   const footName=k=>symbols.kick[k]===kicks[k]?'点「'+kicks[k]+'」':'按 '+symbols.kick[k]+' '+kicks[k];
   const left=click('change:-1',icon('left'),'vicCircle','aria-label="上一场"'),right=click('change:1',icon('right'),'vicCircle','aria-label="下一场"');
   const row=(n,v)=>'<div><em>'+pad(n)+'</em>'+v+'</div>';
   let auto=aid>0||i<2;
   return '<div class="vicTag"><span>'+sectionNames[floor(i/6)]+'　 '+pad(i+1)+' / 18</span><div>'+left+right+'</div></div>'+
      '<h2 class="vicTitle">'+q.place+'</h2>'+
      '<div class="vicSub">'+(record?'<strong class="rank'+record.grade+'">'+awards[record.grade]+' · '+record.score+' 分</strong>':'<strong>和'+q.name+'接力</strong>')+'<span>接满 '+(6+floor(i/3))+' 球 · 3 次机会</span></div>'+
      '<div class="vicRules">'+row(1,auto?i<2?'开头两场自动跑位，留意青色落点。':'自动跑到光圈内，等毽子落下来。':'用 '+step+' 左右跑进地上的光圈。')+
      row(2,'圆环收紧，看到「踢」就'+footName(0)+'。')+
      row(3,all?'青环平踢，金环'+footName(1)+'，红环'+footName(2)+'。':high?'青环平踢，金环'+footName(1)+'。穿环有额外分。':'橙色指针落在亮区内，踢得越准分数越高。')+
      '</div><div class="vicAids">'+aids.map((v,k)=>click('aid:'+k,v,'vicFt'+(aid===k?' picked':''))).join('')+'</div>'+
      '<div class="vicFine">'+['可获金牌 · 90 分金牌，73 分银牌','帮你跑到落点 · 最高银牌','全程演示接力 · 最高铜牌'][aid]+'</div>'+
      click('start',icon('play')+(aid===2?'看示范':'开球')+'<em>'+symbols.ok+'</em>','vicPrimary')
}
export function rallyReport(q,v,prize,record,save){
   const total=victoryCount(save);
   const wing=total<6?'完成 '+total+' / 6 场解锁「锦羽」':save.theme!==24?
     click('wear',icon('wing')+' 装备「锦羽」','vicWear'):'已装备「锦羽」';
   const code=v.won?awards[v.rank]:'再试一次';
   const msg=v.won?q.outro:v.wide?'往箭头那边跑。站进光圈再踢。':'先等圆环收紧，看到「踢」就按一下。';
   const item=(a,t)=>'<span><b>'+t+'</b>'+a+'</span>';
   return '<div class="vicTag">'+q.place+' · '+pad(q.i+1)+' / 18<span>'+(prize?'+'+prize+' 金币':'')+'</span></div>'+
      '<h2 class="vicTitle">'+code+(v.used?' <i>'+aids[v.used]+'</i>':'')+'<strong>'+v.tally+' 分</strong></h2>'+
      '<div class="vicStats">'+item('接住',v.hits+'/'+v.all)+item('精准',v.precise)+(q.i>=6?item('穿环',v.hoops):'')+item('最长连击',v.best)+'</div>'+
      '<div class="vicQuote"><strong>'+q.name+'</strong><p>'+msg+'</p></div>'+
      '<div class="vicFine">'+(record?'最佳 '+record.score+' 分　　 ':'')+wing+'</div>'+
      '<div class="vicAct">'+click('print',icon('camera')+'合影','vicFt')+click('guide',icon('gear')+'调整','vicFt')+
      click('again',icon('repeat')+'重来','vicFt')+'</div>'+
      (v.won?click('forward',q.i===17?'回街坊簿':'下一场 · '+neighbours[q.i+1].place+icon('right'),'vicPrimary'):click('again','再来一场'+icon('right'),'vicPrimary'))
}
export function photoDesk(q,pic,angle,stored,snap){
   return '<div id="vicPrint" class="'+(snap?'printed':'')+'"><i></i><i></i><i></i><i></i><b id="vicSign">'+icon('camera')+q.place+'　 '+q.name+'</b></div>'+
     '<section class="vicPhotoDesk"><div class="vicDials">'+click('pose:-1',icon('left'),'vicRound','aria-label="上一个动作"')+
     '<div><small>动作　'+pad(pic+1)+' / 06</small><strong>'+styles[pic]+'</strong></div>'+
     click('pose:1',icon('right'),'vicRound','aria-label="下一个动作"')+click('angle:1',icon('eye')+angles[angle],'vicBack')+'</div>'+
     '<div class="vicPrintActions">'+click('shutter',icon('camera')+(snap?'已收录':stored?'重拍':'拍合影'),'vicPrimary')+
     click('download',icon('download')+'保存图片','vicBack')+'</div></section>'
}
export function courtPanel(q,v,sym){
   let auto=v.level<2||v.aid>0;
   const marker=' aria-label="';
   const move=(dir,i)=>'<button type="button" data-step="'+i+'"'+marker+(i<0?'向左跑':'向右跑')+'">'+icon(dir)+'</button>';
   const foot=(s,k)=>'<button data-hit="'+k+'" style="--tip:'+colour[k]+'"'+marker+kicks[k]+'"><b>'+s+'</b><em>'+(s===kicks[k]?icon(['right','up','down'][k]):kicks[k])+'</em></button>';
   return '<header class="vicMarquee"><div>'+portrait(q.i)+'<span><strong>'+q.place+'</strong><em>'+pad(q.i+1)+'　'+q.name+'</em></span></div>'+
     '<section><span><b id="vicTotal">0</b> / '+v.all+'</span><em id="vicTip">接力</em></section>'+
     '<div class="vicTries"><div><strong id="vicPoints">0 分</strong><span id="vicFails">'+icon('bloom').repeat(3)+'</span></div>'+
     click('hold',icon('pause'),'vicRound','aria-label="暂停"')+'</div></header>'+
     '<canvas id="vicWatch"></canvas>'+
     '<footer class="vicFoot"><div id="vicStep" class="'+(auto?'auto':'')+'">'+(auto?icon('check')+'<b>'+(v.aid===2?'示范中':'自动跑位')+'</b>':move('left',-1)+move('right',1))+'</div>'+
     '<div id="vicTiming"><strong id="vicSignal">准备接球</strong><div class="vicGauge"><span></span><i></i></div><em id="vicHint">'+(auto?'等待来球':'跑进光圈')+'</em></div>'+
     '<div id="vicToes">'+sym.kick.slice(0,v.level<6?1:v.level<12?2:3).map(foot).join('')+'</div></footer><div id="vicModal" hidden></div>'
}
export function intermission(){
   return '<article class="vicPaper"><div class="vicTag">弄堂花毽</div>'+
     '<h2 class="vicTitle">歇一歇</h2>'+click('resume',icon('play')+'继续接力','vicPrimary')+
     '<div class="vicAct">'+click('again',icon('repeat')+'重开','vicFt')+click('guide',icon('gear')+'调整','vicFt')+click('journal',icon('book')+'街坊簿','vicFt')+'</div></article>'
}
