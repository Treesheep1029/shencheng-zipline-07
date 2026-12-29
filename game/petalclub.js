import {petals,chapters,nextPetal,petalWins,petalGold,blossomName} from './petalbook';
import {inBloom,countBits,postCount,seasonsDone,lettersAll,petalCrowns,sweepCount} from './petalvault';
import {pageOf,autograph,finaleText} from './petalletters';
import {drawRidge} from './petalridge';
import {stamp,printPage} from './petalprint';
import {action,cls,html,pad,len,one,style,icon,timer} from './design';

const press=(k,v,c='',attrs='')=>action('garden:'+k,v,c,attrs);
const little=(k,s,label,c='')=>press(k,icon(s),'pgIcon07 '+c,'title="'+label+'" aria-label="'+label+'"');
const medal=['出发','铜牌','银牌','金牌'];
const wrap=(k,m=24)=>((k%m)+m)%m;
const bloom=(v,cl='')=>'<img class="pfFlower '+cl+'" alt="" draggable="false" src="'+stamp(v.index)+'">';
const datum=(s,q)=>'<span><b>'+q+'</b>'+s+'</span>';
const when=v=>pad(Math.floor(v.hour))+':'+pad(Math.floor(60*v.hour)%60);
const panelName=['鸟瞰','高度','花型'];
const badge=['玉兰初绽','花信风'];
const lookup=v=>v.rain>.39?'rain':v.hour<5.8||v.hour>19.38?'moon':'sun';
const movement={o:'•',h:'↑',l:'↓',b:'✧'};
function explanation(g,v){
   const pad=g.controls().pad,hand=g.book.save.settings.touch;
   if(!pad&&!hand)return v.desc;
   return v.desc.replace('按 Q 出发',pad?'按 LB 出发':'点出发').replace('点一下空格',pad?'按一下 A':'点一下高跃')
     .replace('按住 W 再点跃',pad?'按住 RT 再按 A':'点低跃').replace('只按空格',pad?'只按 A':'点高跃').replace('按 W 和空格',pad?'RT 加 A':'点低跃')
     .replace('起跳后就可以松开 W。',pad?'起跳后松开 RT。':'起跳后不用按住。').replace('按 B',pad?'按 RB':'点翻身')
     .replace('就点 Q',pad?'按 LB':'点抢索').replace('用 A 或 D',pad?'用摇杆左右':'点左或右')
}
function entry(save,v,index){
   let r=save.records[v.id],a=save.bouquet[v.index],n=v.branches.length;
   let bits=n?icon('letter')+countBits(a.bits)+'/'+n:'';
   let stamp=r?'<i class="pfMedal pfM'+r.medal+'">'+icon(r.assist?'eye':'star')+medal[r.medal]+'</i>':'<i>'+v.count+' 跃</i>';
   return press('line:'+v.index,'<b>'+pad(v.index+1)+'</b>'+bloom(v)+
    '<div><strong>'+v.name+'</strong><small>'+v.flower+'　'+len(v.total)+'</small></div><aside>'+stamp+'<small>'+bits+'</small></aside>',
    'pfItem'+(v.index===index?' on':''),'aria-pressed="'+(v.index===index)+'"')
}
function chain(v){
   const forks=v.branches.map(q=>q[0]);
   return '<div class="pfRow" aria-label="花序　'+Array.from(v.pattern).map(blossomName).join('、')+'">'+
      Array.from(v.pattern).map((z,i)=>'<span title="第 '+(i+1)+' 跃 · '+blossomName(z)+'" class="pfMode'+z+(forks.includes(i)?' pfPink':'')+'">'+movement[z]+'</span>').join('')+'</div>'
}
function chart(save,v){
   const r=save.bouquet[v.index],top=save.records[v.id],clip=save.ghosts[v.id]?.v===1;
   return '<div class="pfStats">'+datum('花心',r.hits+' / '+v.count)+datum('连金',r.combo)+datum('夺魁',r.firsts)+datum('最快',r.best?timer(r.best):'—')+
      (top?datum('最高',top.value+' 分'):'')+(clip?press('replay',icon('play')+' 回放','pfLight'):'')+'</div>'
}
function postal(v,save){
   const q=pageOf(save,v);
   const title=q.open?q.title:'留给下一站的信';
   const intro=q.open?q.caption:'飞完「'+v.name+'」领取本页。';
   let rows=q.letters.map(o=>{
      const tag='第 '+o.k+' 跃　'+(o.sign===1?'右岔':'左岔');
      return '<section class="pfScript'+(o.read?'':' pfAway')+'"><div>'+icon('letter')+'<b>'+(o.read?o.from:'尚未收到')+'</b><small>'+tag+'</small></div><p>'+
       (o.read?o.line:'在上一座楼收索时选粉色方向。')+'</p></section>'
   }).join('');
   if(!rows)rows='<div class="pfTicket"><b>申城电车</b><span>'+pad(v.index+1)+'　/　十七路</span><strong>'+v.place+'</strong><em>末班车</em></div>';
   return '<div class="pfPost"><div class="pfPostInfo"><div>'+bloom(v)+'<div><small>第 '+pad(v.index+1)+' 站　/　'+chapters[v.chapter][0]+'</small><b>'+v.flower+'</b></div></div>'+
        '<canvas class="pfMailMap" width="910" height="528"></canvas>'+chain(v)+chart(save,v)+'</div>'+
        '<article class="pfNote"><div><small>到站请响铃　 ·　'+v.name+'</small><h2>'+title+'</h2><p>'+intro+'</p>'+rows+'</div></article></div>'
}
export function petalClub(g,api,data){
 const host=api.layer,save=g.book.save;
 const q=k=>one(k,host),clears=petalWins(save),posts=postCount(save),done=inBloom(save);
 let at=wrap(Number.isInteger(data.index)?data.index:nextPetal(save).index);
 let mode=data.page||'',angle=data.angle??-1,navigating=false;
 let phase=0,acc=0,map=null;
 const current=()=>petals[at];
 const ratio=n=>Math.floor(n/6);
 const touches=save.settings.touch;
 if(mode==='final'&&!done)mode='mail';
 const countNote='<span class="pfStatNum">'+posts+'<i> / '+lettersAll+'</i></span>';
 host.innerHTML='<div class="pfShell"><header class="pfHead"><div class="pfName">'+
 '<div class="pfSeal">'+icon('bloom')+'</div><h1>花信赛</h1><div class="pfNameTag"><b>屋脊点跃</b><small>申城四季巡回赛</small></div></div>'+
 '<div class="pfTotal">'+icon('flag')+'<span>'+clears+' / 24</span>'+icon('trophy')+'<span>'+petalGold(save)+'</span></div>'+
 '<nav>'+press('mail',icon('letter')+'花笺册'+countNote,'pfBook')+press('gifts',icon('wing')+'飞翼','pfGiftTop')+
 little('help','book','玩法指南')+little('back','close','返回')+'</nav></header>'+
 '<div class="pfMain"><section class="pfTree"><div class="pfSeasons"></div><div class="pfList"></div></section>'+
 '<section class="pfCover"><div class="pfPicture"><div class="pfPoster"></div><canvas class="pfMap" hidden></canvas><div class="pfLabel"></div><div class="pfChange"></div></div>'+
 '<div class="pfCaption"></div><div class="pfControls"></div></section></div><footer class="pfFeet"></footer></div><div class="pfModal" hidden></div>';
 const shell=q('.pfShell'),sheet=q('.pfModal');
 q('.pfPoster').style.backgroundImage='url('+window.LANEART[10]+')';
 const tab=e=>{if(e.code==='Tab')navigating=true};
 const untab=()=>{navigating=false};
 host.addEventListener('keydown',tab);host.addEventListener('pointerdown',untab);
 const sound=()=>g.sound.fx('paper',.316);
 function seasons(){
    let v=current();
    html(q('.pfSeasons'),chapters.map(([name],i)=>press('season:'+i,'<b>'+name+'</b><small>'+seasonsDone(save,i)+'/6</small>',v.chapter===i?'on':'','aria-label="'+name+'季赛" aria-pressed="'+(v.chapter===i)+'"')).join(''));
    html(q('.pfList'),petals.slice(v.chapter*6,v.chapter*6+6).map(t=>entry(save,t,at)).join(''));
    const active=q('.pfItem.on'),scroll=q('.pfList');
    if(active&&scroll&&scroll.scrollHeight>scroll.clientHeight){
       let a=active.getBoundingClientRect(),b=scroll.getBoundingClientRect();
       if(a.top<=b.top||a.bottom>=b.bottom)scroll.scrollTop+=a.top-b.top-(b.height-a.height)*.5
    }
 }
 function paint(){
    if(!map||angle<0||map.hidden||mode)return;
    const w=map.clientWidth,h=map.clientHeight;
    if(!w||!h)return;
    const scale=Math.min(2,Math.max(1.42,devicePixelRatio));
    if(map.width!==Math.round(w*scale)||map.height!==Math.round(h*scale)){
       map.width=Math.round(w*scale);map.height=Math.round(h*scale)
    }
    drawRidge(map,current(),angle,save.bouquet[at].bits,phase)
 }
 function picture(){
    const v=current(),base=angle===-1;
    map=q('.pfMap');map.hidden=base;q('.pfPoster').hidden=!base;
    const label=q('.pfLabel');label.hidden=!base;
    html(label,'<div><small>'+chapters[v.chapter][0]+'季赛　/　'+chapters[v.chapter][1]+'</small><span>'+icon(lookup(v))+when(v)+'</span></div>');
    html(q('.pfChange'),base?press('map',icon('map')+'看路线','pfFlip'):
      panelName.map((s,i)=>press('angle:'+i,s,'pfFlip'+(angle===i?' on':''))).join('')+press('cover',icon('camera')+'海报','pfFlip'));
    cls(q('.pfPicture'),'pfChart',!base);phase=.001;paint()
 }
 function detail(){
    const v=current(),rec=save.records[v.id];
    const controls=q('.pfControls'),item=q('.pfCaption');
    const word=explanation(g,v);
    html(item,'<div class="pfSub"><span>'+icon('location')+v.place+'</span><span>'+len(v.total)+'　'+v.count+' 跃'+(v.branches.length?'　'+v.branches.length+' 笺':'')+'</span></div>'+
        '<div class="pfHeadline"><h2>'+v.name+'</h2>'+chain(v)+'</div><p>'+word+'</p>');
    html(controls,press('start',icon('play')+(rec?'再跑一场':'开始比赛')+'<span>Enter</span>','pfRide main')+
        press('demo',icon('eye')+'示范','pfTry','title="自动点跃 · T"')+
        (save.ghosts[v.id]?.v===1?press('replay',icon('tape')+'回放','pfTry'):'')+
        press('mail',icon('letter')+(rec?'读花笺':'花笺册'),'pfTry pfMailRead')+
        '<div class="pfRecord">'+(rec?'<b>'+medal[rec.medal]+'　'+rec.value+' 分</b>':'<b>金牌　90 分</b>')+
        (save.bouquet[at].best?'<small>最快　'+timer(save.bouquet[at].best)+'</small>':'')+'</div>');
    const words=g.controls().pad?'方向键选站　LB / RB 换季　X 路线　Y 花笺　A 出发':touches?'点选赛段，再次轻触可查看路线':'↑ ↓ 选站　← → 换季　F 路线　G 花笺　T 示范';
    html(q('.pfFeet'),'<span>'+words+'</span><div>'+icon('radio')+'FM 100.4　花期未晚</div>')
 }
 function postIndex(){
    return '<div class="pfGrid">'+petals.map(v=>{
       let top=save.records[v.id],r=save.bouquet[v.index];
       let count=v.branches.length,detail=count?countBits(r.bits)+' / '+count+' 笺':top?'已收录':'待收录';
       return press('read:'+v.index,bloom(v)+'<div><small>'+pad(v.index+1)+'</small><b>'+v.flower+'</b><span>'+detail+'</span></div>',
          'pfSpot'+(top?' arrived':'')+(at===v.index?' on':''),'title="'+v.name+'"')
    }).join('')+'</div>'
 }
 function gifts(){
    return '<section class="pfGifts"><div class="pfTally">'+datum('跑完',clears+' / 24')+datum('花笺',posts+' / '+lettersAll)+
         datum('夺魁',petalCrowns(save))+datum('全中',sweepCount(save))+'</div><div class="pfWings">'+badge.map((name,i)=>{
          const own=save.themes.includes(27+i),wear=save.theme===27+i;
          const progress=i?(posts+clears)/73:Math.min(1,clears/6);
          return '<article class="pfCard'+i+'">'+bloom(petals[i?23:0])+'<div><small>限定飞翼　/　0'+(i+1)+'</small><h2>'+name+'</h2>'+
             '<p>'+(i?'跑完全部 24 站，收齐 49 张花笺。':'完成任意 6 条不同的屋脊路线。')+'</p></div>'+
             '<div class="pfRibbon"><i style="width:'+Math.round(progress*100)+'%"></i></div>'+
             (own?press('wear:'+(27+i),icon('wing')+(wear?'已穿戴':'换上飞翼'),'pfRide',wear?'disabled':''):
              '<div class="pfLocked">'+icon('lock')+(i?clears+' / 24　·　'+posts+' / 49 笺':clears+' / 6 站')+'</div>')+'</article>'
         }).join('')+'</div></section>'
 }
 function overlay(){
    data.page=mode;sheet.hidden=!mode;shell.inert=!!mode;
    if(!mode){sheet.replaceChildren();sheet._s='';paint();return}
    const v=current(),open=!!save.records[v.id],final=mode==='final',full=mode==='mail'||final;
    const badge=final?'终章　/　24 + 49':mode==='mail'?pad(at+1)+' / 24':mode==='gifts'?'飞翼收藏':'四季来信';
    const title=mode==='gifts'?'花信飞翼':'花笺册';
    const image=final?'<div class="pfFarewell"><div class="pfLast"></div><article><h2>'+autograph+'</h2><p>'+finaleText+'</p></article></div>':'';
    let center=mode==='mail'?postal(v,save):mode==='toc'?postIndex():mode==='gifts'?gifts():image;
    let a=full?little('earlier','left','上一站')+press('index',icon('book')+'目录','pfSmall')+little('later','right','下一站'):'';
    let b=mode==='mail'?press('start',icon('flag')+(open?'重跑':'去收信'),'pfSmall pfFast'):final?press('tram',icon('bus')+'登上十七路','pfSmall pfFast'):'';
    let c=full&&(open||final)?press('print',icon('download')+'导出纪念笺','pfSmall'):'';
    let d=mode!=='gifts'&&!final?press('final',icon(done?'bus':'lock')+'终章','pfSmall pfToEnd'+(done?' unlocked':'')):'';
    let extra=mode==='gifts'?press('index',icon('letter')+'翻花笺','pfSmall'):
       mode==='toc'?press('selected',icon('right')+'当前页','pfSmall'):'';
    sheet.innerHTML='<section class="pfPaper pfSheet'+mode+'" role="dialog" aria-modal="true" aria-label="'+title+'"><header><h2>'+title+'</h2><span>'+badge+'</span><div>'+icon('letter')+' '+posts+' / 49</div>'+little('dismiss','close','收起')+'</header>'+
      center+'<footer><nav>'+a+extra+d+'</nav><nav>'+c+b+'</nav></footer></section>';
    if(final)q('.pfLast').style.backgroundImage='url('+window.LANEART[11]+')';
    if(mode==='mail')drawRidge(q('.pfMailMap'),v,0,save.bouquet[at].bits,0,true)
 }
 function select(n,first=false){
    if(!first)sound();
    at=data.index=wrap(n);
    style(host,'pfSeason',chapters[current().chapter][3]);
    seasons();picture();detail();overlay()
 }
 function page(next){
    mode=next;sound();overlay()
 }
 function turn(dir){
    if(!mode)return select(at+dir);
    if(mode==='final'){mode='mail';select(dir<0?23:0);return}
    if(done&&(at===23&&dir>0||at===0&&dir<0))return page('final');
    mode='mail';select(at+dir)
 }
 function season(index){
    const begin=wrap(index,4)*6;
    select(petals.slice(begin,begin+6).find(v=>!save.records[v.id])?.index??begin)
 }
 function change(n){
    angle=data.angle=n;sound();picture()
 }
 function play(demo=false){
    const id=current().id;
    api.go(()=>g.d.play(id,demo?'demo':''))
 }
 function act(k,val){
    if(k==='back'||k==='dismiss'){
       if(mode)return page('');
       api.back();return
    }
    if(k==='season'){season(+val);return}
    if(k==='line'){if(at===+val)change(angle<0?0:-1);else select(+val);return}
    if(k==='read'){mode='mail';select(+val);return}
    if(k==='cover')return change(-1);
    if(k==='angle')return change(+val);
    if(k==='map')return change(wrap(angle+2,4)-1);
    if(k==='start'||k==='demo')return play(k==='demo');
    if(k==='help')return api.action('help:petal');
    if(k==='gifts')return page('gifts');
    if(k==='index')return page('toc');
    if(k==='mail'||k==='selected')return page('mail');
    if(k==='final'){
        if(done)return page('final');
        return api.toast('跑完 24 站，带回 49 张花笺，翻开十七路的最后一页。',3.06)
    }
    if(k==='earlier'||k==='later')return turn(k==='earlier'?-1:1);
    if(k==='replay')return api.action('replay:'+current().id);
    if(k==='tram')return api.action('tram:15');
    if(k==='print')return printPage(g,api,current(),mode==='final');
    if(k==='wear'&&[27,28].includes(+val)&&save.themes.includes(+val)){
       save.theme=+val;g.fly.pickTheme(+val);g.tweaked();g.book.persist();
       g.sound.fx('wings',.73);overlay();api.toast('已换上「'+badge[+val-27]+'」')
    }
 }
 function key(k,repeat){
    const pad=g.controls().pad,f=document.activeElement;
    if(k!=='enter'&&k!==' ')navigating=false;
    if(k==='esc'||k==='back'||k==='petal'){if(!repeat)act('back');return true}
    if(!pad&&navigating&&['enter',' '].includes(k)&&f?.matches('button:focus-visible')&&host.contains(f)){
       if(!repeat)f.click();return true
    }
    if(mode){
       if(mode==='toc'){
          const cols=parseInt(getComputedStyle(q('.pfGrid')).getPropertyValue('--pfCols'))||6;
          if('wasd'.includes(k)&&k.length===1){
             select(at+({a:-1,d:1,w:-cols,s:cols}[k]));q('.pfSpot.on')?.scrollIntoView({block:'nearest'});return true
          }
          if(!repeat&&(k==='enter'||k===' '))page('mail')
       }else if(mode==='gifts'){
          if(!repeat&&(k==='enter'||k===' '))act('wear',save.themes.includes(28)&&save.theme!==28?28:27)
       }else{
          if(k==='a'||k==='prev'||k==='q')turn(-1);
          if(k==='d'||k==='next'||k==='e'&&!pad)turn(1);
          if(k==='w'||k==='s')q('.pfNote')?.scrollBy({top:k==='w'?-140:140});
          if(!repeat&&(k==='enter'||k===' ')){if(mode==='final')page('');else play()}
          if(!repeat&&k==='f')act('print');
          if(!repeat&&(k==='g'||pad&&k==='e'))page('toc')
       }
       return true
    }
    if(k==='w'||k==='s')select(at+(k==='w'?-1:1));
    else if(k==='a'||k==='prev'||k==='q')season(ratio(at)-1);
    else if(k==='d'||k==='next'||k==='e'&&!pad)season(ratio(at)+1);
    else if(!repeat){
       if(k==='f')act('map');
       else if(k==='g'||pad&&k==='e')act('mail');
       else if(k==='v')act('help');
       else if(k==='p'&&save.ghosts[current().id]?.v===1)act('replay');
       else if(k==='t'||pad&&k==='plus')act('demo');
       else if(k==='enter'||k===' ')act('start');
       else if(+k>0&&+k<=6)select(ratio(at)*6+(+k-1))
    }
    return true
 }
 function tick(dt){
    if(!mode&&angle!==-1){
       acc+=dt;
       if(acc>1/24){
          if(!save.settings.soften)phase+=acc*1.557;
          acc=0;paint()
       }
    }
    return false
 }
 function hide(){
    host.removeEventListener('keydown',tab);host.removeEventListener('pointerdown',untab);
    host.style.removeProperty('--pfSeason')
 }
 select(at,true);
 return {act,key,tick,hide,get index(){return at},get page(){return mode},get map(){return angle}}
}
