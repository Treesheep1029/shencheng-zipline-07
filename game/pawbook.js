import {streetNotes} from './streetnotes';
import {cats,photos} from './atlas';
import {coatTone} from './whiskers';
import {pad,swatch,icon,action,number} from './design';
import {homeLight,floorTitle,swatches,bondLevel,bondSteps,palNames} from './homedata';
import {frames} from './airlog';
import {printSource} from './bayside';
import {plates} from './almanac';
import {songs} from './audio';
export const neighbors=[...cats,{name:'七喜',index:14,text:'沿着雨水管爬上来的三花。听见门锁转动，总是先到玄关。'}];
export const notes=[
 ['纸袋留了一角','楼下那家小笼店换了印花纸袋。它在旧袋子里睡了三天。我把袋子的提手剪掉，铺在了暖气旁。'],
 ['会晾干的爪印','雨后有人把湿袜子落在露台。窗花用爪子拨了一整晚，第二天早上，袜子和它的爪子都干了。'],
 ['绿灯','趴在斑马线边等一只灰鸽子。绿灯亮了，鸽子走过去。黑芝麻看了我一眼，也迈出很郑重的一步。'],
 ['箱子的正面','有人在纸箱上画了一只朝上的箭头。花螺从侧面开了一扇自己的窗，刚好可以看见我的书桌。'],
 ['晚起的太阳','冬天早上的太阳挪得很慢。它在一小块光里把尾巴也收好，空出了长椅的一半。'],
 ['最后一个结','它学会了拉开我的鞋带。我练习过几次，开始把回家以后的第一分钟留给它。'],
 ['铃铛保管员','周一摘下来的铃铛在周五才找到。团子把它推进了录音机，给副歌加了一声很准的叮。'],
 ['轨道偏移','整扇窗上只有一点光在动。月球看着那个点，沿着地毯走了好大一圈，又靠到我的鞋边。'],
 ['录音棚第六轨','白露说节目里混进了很低的振动。把耳机戴好，听见它是在每一句晚安后面响起来的。'],
 ['下一圈','木马停了五个月。泡泡每天换一张椅子等。开园那天，它先看完了所有马，再选了最小的那匹。'],
 ['小修理工','修叔拆车门，扳手盯着螺丝。一共七颗。装回第六颗的时候，它把爪子底下那颗推给了我。'],
 ['收工以后','空场的座位都是暗的，只有第七排亮着一点绿。场记蹲在那儿，等字幕播完才起身。'],
 ['纸飞机航班','我把旧航图折成纸飞机。每一次有飞机飞出窗外，小翼就从阳台另一头送回来一片叶子。'],
 ['潮水退到哪里','月亮从桥洞里挪了出去。满月把前爪搭在栏杆上，江里那一个碎掉的月亮也慢慢拼好了。'],
 ['门替我响了一下','那天我拎着两只大纸袋，没有手敲门。门背后先响了一声小铃，接着是一声短短的喵。原来我已经到家了。']
];
export const tap=(a,name,ic='',cl='',attrs='')=>action('nest:'+a,(ic?icon(ic):'')+'<span>'+name+'</span>',cl,attrs);
export const item=(a,ic,title,cl='')=>action('nest:'+a,icon(ic),cl,'title="'+title+'" aria-label="'+title+'"');
export const chip=(id,c)=>'<i class="flChip" style="--c:'+swatch(c)+'">'+pad(id+1)+'</i>';
export const top=(text,tag,back='leave')=>'<div class="flCaption">'+item(back,'left','返回')+'<div><small>'+tag+'</small><b>'+text+'</b></div></div>';
export const picTitle=i=>i<0?'画集 · '+pad(-i):i>=50?streetNotes[i-50].title:i>=38?frames[i-38].name:i>=14?plates[i-14].term+' · '+plates[i-14].name:photos[i].name;
function head(id){
 const [fur,bib,mark,iris,ear,form]=coatTone(id).map((c,i)=>i<5?swatch(c):c);
 return '<svg class="flIconCat" aria-hidden="true" viewBox="0 0 80 70">'+
 '<path d="M9 38 L9 8 Q10 5 14 8 L30 21 L53 20 L67 6 Q71 4 71 11 L71 42Z" fill="'+ear+'" stroke="#452739" stroke-width="2"/>'+
 '<path d="M13 29L13 12L26 23ZM55 23L67 12L67 31Z" fill="#ff8f93"/><ellipse cx="40" cy="40" rx="34" ry="25" fill="'+fur+'" stroke="#482f39" stroke-width="2"/>'+
 (form==='calico'?'<path fill="'+mark+'" d="M8 37Q10 16 39 16Q34 32 8 37Z"/><path fill="'+ear+'" d="M41 16Q67 17 72 34Q54 34 41 16Z"/>':
  form==='tabby'?'<path d="M22 20L30 30L28 18ZM37 16L40 29L44 16ZM53 18L49 30L59 20Z" fill="'+mark+'"/>':'')+
 '<ellipse cx="40" cy="51" rx="15" ry="9" fill="'+bib+'"/>'+
 [24,56].map(x=>'<ellipse cx="'+x+'" cy="41" rx="5.2" ry="6.1" fill="#2e2137"/><circle cx="'+x+'" cy="44" r="2.3" fill="'+iris+'"/><circle cx="'+(x-1.2)+'" cy="39" r="1.7" fill="#fff"/>').join('')+
 '<path d="M37 46L43 46L40 49Z" fill="#dd665d"/><path d="M34 51Q37 54 40 49Q43 54 46 51" fill="none" stroke="#442332" stroke-width="1.8" stroke-linecap="round"/></svg>'
}
export function catsList(s,scrollTo=-1){
 let h=s.home;
 return '<header class="flTop">'+top('小猫来做客','GUEST BOOK　 /　屋里最多三只')+'<div>'+tap('walk','回到客厅','checkin')+'</div></header>'+
 '<div id="flGuests"><section class="flVisitor"><div><strong>窗边的常客</strong><span>'+icon('cat')+' '+h.mates.length+' / 3</span></div>'+
 '<p>在街头摸过的猫就能受邀来玩。猫咪出门散步时，亲密度和纪录都会保留。</p>'+
 '<div class="flPetsHere">'+h.mates.map(i=>tap('pet:'+i,head(i)+'<b>'+neighbors[i].name+'</b>','','flSeat')).join('')+'</div>'+
 '</section><section class="flRoster">'+[14,...cats.map(o=>o.index)].map(i=>{
    let o=neighbors[i],on=h.mates.includes(i),seen=i===14||s.cats.includes(i),buddy=h.bonds[i];
    return '<article class="'+(on?'hosted':seen?'':'sleepy')+'" data-paw="'+i+'">'+head(i)+'<section><b>'+o.name+'<small>'+(seen?palNames[bondLevel(buddy)]+'　'+buddy:'在街头等你')+'</small></b><p>'+o.text+'</p></section>'+
     '<div class="flGuestActions">'+(on?tap('pet:'+i,'陪玩','','flGo')+tap('remove:'+i,'出门','','',h.mates.length===1?'disabled':''):seen?
       tap('invite:'+i,h.mates.length===3?'换客':'邀请','','flGo'):tap('locate:'+i,'去找','location','',s.free!==undefined?'':''))+'</div></article>'
 }).join('')+'</section></div>'
}
export function petCard(s,id){
   let h=s.home,b=h.bonds[id],l=bondLevel(b);
   return '<header class="flTop">'+top(neighbors[id].name,'07　 /　窗边的朋友')+'<div>'+item('shoot','camera','拍张照 P')+tap('guests','换一只','cat')+'</div></header>'+
   '<div id="flPet"><section id="flPetTime"><span>'+icon('star')+' '+palNames[l]+'</span><strong>'+b+' <em>/ 100</em></strong><div><i style="width:'+b+'%"></i></div></section>'+
   '<small id="flPetTip">'+(b<60?'来回抚摸猫咪或按住空格。知心时会收到手记。':'按住空格或划过猫咪。它认得你的脚步声。')+'</small>'+
   '<div class="flChoices">'+tap('rub','摸摸','cat','flGo')+tap('feed','加餐','bowl')+tap('moth','追蝶','game')+tap('collar','项圈','star')+tap('note','手记',b>=60?'book':'lock','',b<60?'disabled':'')+'</div>'+
   '<p class="flPetHi">追蝶最佳　'+number(h.chase[id])+'　 /　'+(l===4?'像家人一样':'距'+palNames[l+1]+'还有 '+(bondSteps[l+1]-b))+'</p></div>'+
   '<div id="flBonds"></div>'
}
export function storyCard(id){
   return '<div class="flNote">'+item('leave','close','合上手记')+'<small>在家的一天　 /　'+pad(id+1)+'</small>'+head(id)+
      '<h2>'+notes[id][0]+'</h2><p>'+notes[id][1]+'</p><strong>阿七　与　'+neighbors[id].name+'</strong></div>'
}
export function collarCard(s,id){
   let b=s.home.bonds[id],u=[0,0,12,12,30,30,60,60,100,100];
   return '<header class="flTop">'+top('选一条项圈',neighbors[id].name+'　 /　'+palNames[bondLevel(b)])+'</header>'+
      '<div id="flCollar">'+swatches.map((c,i)=>action('nest:dye:'+i,
        '<i style="--chip:'+swatch(c)+'">'+(s.home.collars[id]===i?icon('check'):b<u[i]?icon('lock'):'')+'</i><small>'+(b<u[i]?u[i]+' 点':'')+'</small>','',b<u[i]?'disabled':'')).join('')+'</div>'
}
export function artCard(g,slot,first=null){
   let s=g.book.save,h=s.home;
   let prints=s.photos.filter(i=>g.book.poster(i));
   let street=s.magnolias.filter(i=>g.book.poster(36+i)).map(i=>50+i);
   let air=s.aerialShots.filter(i=>g.book.poster(14+i)).map(i=>38+i);
   let season=s.folio.map((v,i)=>v?14+i:-1).filter(i=>i!==-1);
   let choices=[...prints,...street,...air,...season,-1,-2,-3,-4,-5,-6,-7,-8].sort((a,b)=>+(b===first)-+(a===first));
   return '<header class="flTop">'+top('三联画廊','CONTACT SHEET　 /　选择画框，点作品挂起')+'<div>'+tap('shoot','拍照','camera')+'</div></header>'+
   '<aside class="flGallery"><nav>'+[0,1,2].map(i=>tap('frame:'+i,'画框 '+pad(i+1),'',i===slot?'flGo':'')).join('')+'</nav>'+
    '<section>'+choices.map(i=>action('nest:hang:'+i,'<img alt="" src="'+printSource(g,i)+'"><span>'+picTitle(i)+'</span>',h.prints[slot]===i?'sel':'')).join('')+'</section>'+
    '<p>地标留影 '+prints.length+' / 14　·　航拍 '+air.length+' / 12　·　街拍 '+street.length+' / 9　·　节气 '+season.length+' / 24</p></aside>'
}
export function weatherCard(room){
   return '<header class="flTop">'+top('借过一段天色','07　 /　阁楼时间与任务独立')+'<div>'+tap('shoot','拍照','camera')+tap('clean','净屏','eye')+'</div></header>'+
   '<aside id="flLight"><div>'+floorTitle.map((name,i)=>tap('season:'+i,name,'',room.season===i?'flGo':'')).join('')+'</div>'+
   '<div>'+homeLight.map((str,i)=>tap('hour:'+i,str,['sun','moon','sun','sun','sun','sun','moon','rain'][i],room.hour===i?'flGo':'')).join('')+'</div></aside>'
}
export function tuneCard(song){
   return '<header class="flTop">'+top('唱片架','FM　/　选择后全城同步换台')+'</header>'+
    '<aside class="flJukebox"><nav>'+tap('tune:auto','自动选曲','radio',song==='auto'?'flGo':'')+tap('tune:off','停播','mute',song==='off'?'flGo':'')+'</nav>'+
    '<section>'+songs.map(({station,title,id,tone})=>action('nest:tune:'+id,'<i style="--chip:'+tone+'"></i><span><small>'+station+'</small><b>'+title+'</b></span>'+icon(id===song?'wave':'play'),id===song?'sel':'')).join('')+'</section></aside>'
}
export function mothCard(id,h,auto){
    return '<div id="flMothWork"></div><header class="flTop">'+top('扑蝶夜游',neighbors[id].name+'　 /　最佳 '+number(h.chase[id]))+'<div>'+tap('assist',auto?'追踪开':'追踪关','aim',auto?'flGo':'')+item('pause','pause','暂停')+'</div></header>'+
    '<aside id="flMothHud"><span><small>得分</small><strong id="flPts">0</strong></span><i></i><span><small>连击</small><strong id="flHits">0</strong></span><i></i><span><small>秒</small><strong id="flTimer">30</strong></span></aside>'+
    '<div id="flTarget">'+icon('aim')+'</div><div id="flGain"></div>'+
    '<footer id="flRun"><div><b id="flCue">跟着蝴蝶</b><span id="flTeaching">点目标寻路 · 金圈时空格扑击</span></div>'+
    tap('pounce','扑击','cat','flCatch')+'</footer><div id="flStopped" hidden></div>'
}
export function mothIntro(id,h){
   return '<section class="flNote flLaunch">'+item('leave','close','返回')+head(id)+'<small>30 秒　/　最佳 '+number(h.chase[id])+'</small><h2>扑蝶夜游</h2>'+
   '<p>带'+neighbors[id].name+'去追纸蝴蝶。用方向键移动，也可以点地面寻路。靠近后按空格或「扑击」，等目标闪金光时出手得分更高。</p>'+
   '<p>连续抓到加分，飞走后连击清零。得分达到 1500，能带走一把月亮秋千。</p>'+
   '<div>'+tap('begin:1','自动追踪','aim')+tap('begin:0','开始追蝶','play','flGo')+'</div></section>'
}
export function mothResult(name,r,record,gain){
  return '<section class="flNote flLaunch"><small>'+name+' 的阁楼夜游　 /　'+(record?'新纪录':'本次成绩')+'</small>'+
     '<h2>'+number(r.score)+' <small>分</small></h2><p>抓到 '+r.hits+' 只　 ·　妙扑 '+r.perfect+' 次　 ·　最高 '+r.maxStreak+' 连击</p>'+
     '<p>'+(gain?'亲密度 +'+gain+'　':'')+(r.score>=1500?'月亮秋千已解锁':'分数达到 1500 可解锁月亮秋千')+'</p>'+
     '<div>'+tap('leave','回到小猫','cat')+tap('begin:'+(+r.auto),'再来一局','repeat','flGo')+'</div></section>'
}
