import {minuteTours,minuteWins,minuteGold,nextMinute,movements} from './minutechart';
import {workshopNotes,epilogue17,sealNames} from './minutenotes';
import {action,icon,pad,one,cls,len} from './design';
import {photoBooth} from './preview';
import {postChronicle} from './minuteprint';

const room=new WeakMap();
const turn=(n,k=17)=>((n%k)+k)%k;
const act=(verb,word,c='',attrs='')=>action('minuteTab:'+verb,word,c,attrs);
const button=(verb,name,symbol,c='')=>act(verb,icon(symbol),c,'aria-label="'+name+'" title="'+name+'"');
const nav=[['list','发车单','bus'],['notes','修理簿','letter'],['wing','钟表铺','wing'],['guide','玩法','book']];
const time=v=>pad(Math.floor(v.hour))+':'+pad(Math.floor(v.hour*60)%60);
const runLength=v=>pad(Math.floor((v.duration+.001)/60))+':'+pad(Math.floor((v.duration+.001)%60));
const h=(k,s)=>'<kbd>'+k+'</kbd>'+s;
const marks=(v,s)=>v.map(q=>s.records[q.id]).filter(Boolean).length;
const getRec=(s,i)=>s.records[minuteTours[i].id];

function header(page,save){
   return '<header class="mtTop">'+button('back','返回','left','mtCircle')+
      '<div class="mtIdentity"><b>17</b><div><strong>十七路快车</strong><span>玉 兰 号　/　EXPRESS</span></div></div>'+
      '<nav>'+nav.map(([key,name,sym])=>act('page:'+key,icon(sym)+name,page===key?'mtActive':'','aria-pressed="'+(page===key)+'"')).join('')+'</nav>'+
      '<div class="mtRanks"><span>'+icon('flag')+pad(minuteWins(save))+'<i>/ 17</i></span><span>'+icon('trophy')+pad(minuteGold(save))+'</span></div>'+
      button('leave','合起手册','close','mtCircle')+'</header>'
}
function emblem(mark){
   return '<span class="mtSign"><i></i>'+mark+'<i></i></span>'
}
function tape(n){
   const v=n.dir<0?'←':n.dir>0?'→':'●';
   return '<i class="'+(n.dir?'':'mtDot')+'">'+v+(n.spin?'<sup>★</sup>':'')+'</i>'
}
function coupon(save,v){
   const rec=save.records[v.id],m=rec?.medal||0;
   return act('choose:'+v.index,
      '<em>'+pad(v.index+1)+'</em><div><strong>'+v.name+'</strong><small>'+v.place+'</small></div>'+
      '<span class="mtMeters">'+runLength(v)+'<small>'+v.stamps+' 票</small></span>'+
      '<span class="mtCoin mtMedal'+m+'">'+(rec?icon('trophy')+'<b>'+rec.value+'</b>':icon('right'))+'</span>',
      'mtRow','data-id="'+v.index+'"')
}
function board(save,v){
   const group=minuteTours.filter(q=>q.m===v.m),section=movements[v.m];
   return '<article class="mtBoard"><div class="mtChapters">'+movements.map(([name],i)=>act('chapter:'+i,
      '<em>'+['I','II','III','IV'][i]+'</em>'+name,i===v.m?'mtActive':'')).join('')+'</div>'+
       '<div class="mtHeading"><h2>'+section[1]+'</h2><span>'+section[2]+'</span><b>'+marks(group,save)+' / '+group.length+'</b></div>'+
       '<div class="mtChoices">'+group.map(q=>coupon(save,q)).join('')+'</div>'+
       '<div class="mtNext">'+button('move:-1','上一班','left','mtMove')+'<span>十七路 · '+time(v)+' 发车</span>'+
          button('move:1','下一班','right','mtMove')+'</div></article>'
}
function poster(save,v){
   const record=save.records[v.id],sample=v.legs[0];
   return '<section class="mtPoster">'+
      '<figure><img id="mtArt" alt=""><div class="mtTitle">'+emblem('十七站的约定')+'<h1>慢三分钟</h1>'+
         '<div>飞索接力　/　十七路特别班次</div></div></figure>'+
      '<div class="mtItinerary"><div class="mtRoute"><span>Nº '+pad(v.index+1)+'</span><h2>'+v.name+'</h2>'+
          (record?'<mark class="mtMedal'+record.medal+'">'+icon('trophy')+(record.assist?'领航 · ':'')+sealNames[record.medal]+' '+record.value+'</mark>':'')+
      '</div><p>'+v.desc+'</p><div class="mtFacts"><b>'+icon('bus')+v.legs.length+' 站</b><b>'+len(v.meters)+'</b><b>'+v.stamps+' 票</b><b>★ '+v.flips+'</b>'+
       '<span>首段</span>'+sample.notes.map(tape).join('')+'</div></div></section>'
}
const seal=(v,tick)=>{
   const angle=360*turn(v.index)/17;
   const text=pad(v.index+1);
   return '<svg viewBox="-145 -166 290 313" aria-hidden="true" class="mtClock">'+
     '<g fill="none" stroke="currentColor"><circle cy="-143" r="16" stroke-width="6"/><path d="M-13 -127H13" stroke-width="12"/>'+
     '<circle r="121" stroke-width="5"/><circle r="110" stroke-width="1"/><circle r="77" stroke-width="3"/><circle r="71"/>'+
     '<path d="M0 -75L-4 0L0 16L4 0Z" fill="currentColor" transform="rotate('+angle+')"/>'+
     Array.from({length:60},(_,j)=>'<path d="M0-107V-'+(j%5?102:94)+'" stroke-width="'+(j%5?1:3)+'" transform="rotate('+(j*6)+')"/>').join('')+
     '<circle r="44" fill="#07272c" stroke-width="2"/><circle r="39" stroke-dasharray=".7 4"/></g>'+
     '<text y="11" text-anchor="middle" font-size="37" font-family="Georgia" font-weight="bold" fill="currentColor">'+text+'</text></svg>'
};
function notes(save,v,end){
   const [receipt,who,content]=workshopNotes[v.index],rec=save.records[v.id];
   const all=minuteWins(save)===17;
   const body=rec?(end?epilogue17[1]:content):'这张修理单还在报时燕的翅膀下面。完成「'+v.name+'」，等它从下一站捎来。';
   return '<section class="mtLedger"><aside>'+seal(v)+
     '<div class="mtLeaves">'+minuteTours.map(q=>{
        const m=getRec(save,q.index);
        return act('choose:'+q.index,pad(q.index+1),(v===q?'mtActive ':'')+(m?'mtOpen':''),'title="'+workshopNotes[q.index][0]+'"')
     }).join('')+'</div></aside>'+
     '<article class="mtLeaf"><header><b>外滩钟表修理铺</b><span>玉兰号 · '+pad(v.index+1)+' / 17</span></header>'+
      '<div class="mtLetter">'+emblem(end?'全线回执':rec?'修理单　/　'+who:'修理单　/　未送达')+
      '<h2>'+(end?epilogue17[0]:receipt)+'</h2><p>'+body+'</p></div>'+
      '<div class="mtSealbar">'+(rec?'<span class="mtStamp">'+(end?'回 执':'收 讫')+'</span>':'')+
      '<div><b>'+v.name+'</b><span>'+v.place+'</span></div>'+
      (all?act('post',icon('camera')+'纪念票','mtInk'):act('start',icon('play')+(rec?'再跑一次':'出发'),'mtInk'))+'</div>'+
      '<footer>'+button('move:-1','上一张','left','mtMove')+
      (all?act('end',end?'返回修理单':'看最后的回执','mtPaperLink'):'<span>收齐 17 张解锁全线回执</span>')+
      button('move:1','下一张','right','mtMove')+'</footer></article></section>'
}
function machine(save,bird,glide,detail){
   const angles='<div class="mtLens">'+['全貌','藤椅','机芯'].map((text,i)=>act('lens:'+i,text,i===detail?'mtOn':'','aria-pressed="'+(i===detail)+'"')).join('')+'</div>';
   const owned=save.themes.includes(29),on=save.theme===29,repaired=!!save.records.minute17?.wins;
   const colors=Array.from({length:bird?1:4},(_,i)=>'<i class="'+((bird?repaired:minuteWins(save)>i)?'mtHit':'')+'"></i>').join('');
   const gift=on?'已装备':owned?'装备报时燕':'完成 '+Math.min(4,minuteWins(save))+' / 4 条路线';
   return '<section class="mtSalon"><div class="mtShow"><div id="mtBooth"></div>'+
    '<div class="mtTurn">'+button('rotate:-1','向左转','left','mtCircle')+(bird?angles:'<span>拖动旋转　·　双指或滚轮缩放</span>')+
       button('rotate:1','向右转','right','mtCircle')+'</div></div>'+
       '<article class="mtCounter">'+emblem('修叔 · 机芯陈列柜')+
       '<div class="mtModes">'+act('model:0','试穿飞翼',!bird?'mtActive':'')+act('model:1','骑报时燕',bird?'mtActive':'')+'</div>'+
       '<h2>'+(bird?'报时燕':'报时燕飞翼')+'</h2><p>'+(bird?'藤椅是夜校同学编的，靠背上缝了半张车票。长按飞索挂住燕腹下的铜环，在金格松手弹射，也能收索回座。':'钟表铺的黄铜指针，夜校裁缝的金线。展开机翼，试试沿着江面，和水里的影子比一比。')+'</p>'+
       '<div class="mtHits">'+colors+'</div><small>'+(bird?repaired?'已经修好。自由探索中随时召唤。':'跑完第 17 班就能带走，也可以先试飞。':'完成四条不同的快车路线，在城市自由装备。')+'</small>'+
       '<div class="mtGroup">'+(bird?act('repair','第 17 班','mtFlat')+act('ride',icon('wing')+(repaired?'乘燕游江':'江上试飞'),'mtInk'):
       act('glide',glide?'收起飞翼':'展开飞翼','mtFlat')+
       act('wear',icon(owned?'wing':'lock')+gift,'mtInk',on?'disabled':''))+'</div></article></section>'
}
const guides=[
  ['挂索','按住空格','挂在纸燕下，每张票都要重新挂一次。'],
  ['换手','A / D','左票点 A，右票点 D。中票不用管方向。'],
  ['盖印','松开空格','下方指针进金格时松手。接到星票，再按 B 空翻。'],
  ['回到车顶','Q','每站最后一张票过后，再等一次金格。按 Q 拉回车顶。'],
  ['借时','按住 Shift','怀表能放慢时间。准点接票、摘星和回车都能给它上弦。'],
  ['领航','T','可以中途接手。辅助场最高铜牌，重开就能自己争金牌。']
];
function guide(g){
   const padMode=g.controls().pad,touch=g.book.save.settings.touch&&!padMode;
   const names=padMode?['按住 A','← / →','松开 A · RB','LB','按住 LT','↑']:touch?
      ['按住挂索','左 / 右','松手 · 摘星','收索','按住借时','领航']:null;
   return '<article class="mtRules"><header><div>'+emblem('十七路快车 · 乘车须知')+'<h2>先接票，再追车</h2></div>'+
      '<div class="mtMock"><span><b></b><i></i></span><strong>金格亮起时行动</strong></div></header>'+
      '<div class="mtGuide">'+guides.map(([label,key,desc],i)=>{
         let text=names?desc.replace('点 A','按左').replace('点 D','按右').replace('按 B','按'+(padMode?' RB ':'摘星键')).replace('按 Q','按'+(padMode?' LB ':'收索键')):desc;
         return '<div><em>'+pad(i+1)+'</em><h3>'+label+'</h3><b>'+(names?.[i]||key)+'</b><p>'+text+'</p></div>'
      }).join('')+'</div><footer><b>金牌 90　/　银牌 68　/　铜牌 32</b><p>接到至少一张票才能完赛。错过一张也可以接着跑。回放里可以逐票前进、后退、慢放。</p></footer></article>'
}

export function minuteDesk(g,api,data={}){
   const host=api.layer,save=g.book.save;
   let i=Number.isInteger(data.index)?turn(data.index):nextMinute(save).index;
   let page=nav.some(q=>q[0]===data.page)?data.page:'list';
   let bird=!!data.bird,glide=data.glide!==false,detail=0,end=false,tabbed=false,locked=false,booth=null;
   function draw(){
      const v=minuteTours[i],tape=save.records[v.id]?.tape;
      Object.assign(data,{index:i,page,bird,glide});
      const magazine=page==='wing',guidebook=page==='guide',line=page==='list',letters=page==='notes';
      host.className='minute mtd-'+page;
      const pageContent=line?'<main class="mtPlatform">'+poster(save,v)+board(save,v)+'</main>':
           letters?notes(save,v,end):magazine?machine(save,bird,glide,detail):guide(g);
      const mask=g.controls().pad;
      let hints=mask?h('↑ ↓','选线')+h('← →','换章')+h('LB RB','翻页')+h('Y','演示')+h('A','出发'):
        h('W S','选线')+h('A D','换章')+h('[ ]','翻页')+h('T','演示')+h('Enter','发车');
      if(letters)hints=h(mask?'← →':'A D','翻单')+h(mask?'LB RB':'[ ]','翻页');
      if(magazine)hints=h(mask?'← →':'A D','切换模型')+h(mask?'↑ ↓':'W S','旋转')+h(mask?'X':'F',bird?'第 17 班':'收展');
      if(guidebook)hints=h(mask?'LB RB':'[ ]','翻页')+h(mask?'A':'Enter','下一班');
      const plan=letters||line?'第 '+pad(i+1)+' 班':'回到发车单';
      const footprint=save.settings.touch&&!mask?'<span>'+icon('flag')+' 选好一张发车单，随时出发</span>':hints;
      let buttons=line||letters?
         (tape?act('replay',icon('play')+'回放','mtOutline'):'')+
         act('demo',icon('compass')+'领航','mtOutline')+act('start',plan+'　出发 '+icon('right'),'mtPrime'):
         act('page:list','回到发车单 '+icon('right'),'mtPrime');
      host.innerHTML='<div class="mtShell" style="--mtaccent:'+v.tone+'">'+header(page,save)+pageContent+
         '<footer class="mtFooter"><div>'+footprint+'</div><div>'+buttons+'</div></footer></div>';
      const art=one('#mtArt',host);
      if(art)art.src=window.LANEART[14];
      if(line){
         const selected=one('.mtRow[data-id="'+v.index+'"]',host);cls(selected,'mtChosen',true);
         selected.setAttribute('aria-pressed','true');
         const q=selected.parentElement;
         if(selected.offsetTop+selected.offsetHeight>q.clientHeight)q.scrollTop=selected.offsetTop+selected.offsetHeight-q.clientHeight
      }
      if(magazine){
         if(!room.has(g))room.set(g,photoBooth(g));
         booth=room.get(g);
         let ok=booth.mount(one('#mtBooth',host),
            bird?{bird:{kind:'clockwork',view:1},id:0,col:0x8bd0de,accent:0xffc152,spin:!detail,detail}:
               {avatar:true,id:29,col:0xd32d32,accent:0xffc152,glide,spin:true});
         if(!ok){
            const box=one('#mtBooth',host);box.innerHTML='<img alt="报时燕">';box.firstChild.src=window.LANEART[14]
         }
      }else if(booth){booth.detach();booth=null}
   }
   function change(q){i=turn(q);end=false;g.sound.fx('ratchet',.205);draw()}
   function next(j){page=nav[turn(j,nav.length)][0];end=false;g.sound.fx('farebox',.312);draw()}
   function actHere(k,v){
      if(k==='back'){if(page!=='list')next(0);else api.back();return}
      if(k==='leave'){api.back();return}
      if(k==='choose'){change(+v);return}
      if(k==='move'){change(i+(+v));return}
      if(k==='page'){next(nav.findIndex(q=>q[0]===v));return}
      if(k==='chapter'){
         const group=minuteTours.filter(q=>q.m===turn(+v,4));
         change((group.find(q=>!save.records[q.id])||group[0]).index);
         return
      }
      if(k==='end'&&minuteWins(save)===17){end=!end;draw();return}
      if(k==='post'&&!locked&&minuteWins(save)===17){
         locked=true;postChronicle(g,api,i,end).finally(()=>locked=false);return
      }
      if(k==='model'){bird=!!+v;detail=0;draw();return}
      if(k==='lens'){detail=turn(+v,3);g.sound.fx('ratchet',.29);draw();return}
      if(k==='rotate'){booth?.rotate(+v*.43);return}
      if(k==='glide'&&!bird){glide=!glide;draw();return}
      if(k==='ride'){api.action('wingtow');return}
      if(k==='repair'){i=16;next(0);return}
      if(k==='wear'){
         if(!save.themes.includes(29)){next(0);return}
         save.theme=29;g.fly.pickTheme(29);g.tweaked();g.book.persist();draw();api.toast('已装备　·　报时燕');return
      }
      if(k==='replay'&&!getRec(save,i)?.tape){api.toast('先跑完这条线，再回来看录像。');return}
      if(['start','replay','demo'].includes(k))api.action('expressRun:'+i+':'+(k==='start'?'':k==='demo'?'demo':'reel'))
   }
   function key(k,repeat=false){
      let dir=k==='a'||k==='w'||k==='prev'?-1:1;
      if(k==='esc'||k==='back'||k==='minute'){if(!repeat)actHere(k==='minute'?'leave':'back');return true}
      if(!repeat&&tabbed&&['enter',' '].includes(k)&&host.contains(document.activeElement)&&document.activeElement.matches('button')){
          document.activeElement.click();return true
      }
      if(k==='prev'||k==='next'){next(nav.findIndex(q=>q[0]===page)+dir);return true}
      if(['w','s','a','d'].includes(k)){
         if(page==='wing')actHere(k==='a'||k==='d'?'model':'rotate',k==='a'||k==='d'?Number(!bird):dir);
         else if(page==='guide')one('.mtRules',host).scrollBy(0,dir*117);
         else if(page==='notes'||k==='w'||k==='s')change(i+dir);
         else actHere('chapter',minuteTours[i].m+dir);
         return true
      }
      if(repeat)return true;
      if(k==='v')actHere('replay');
      else if(k==='f')page==='wing'?actHere(bird?'repair':'glide'):next(page==='guide'?0:3);
      else if(k==='p'&&page==='notes')actHere('post');
      else if(k==='t'||k==='e')actHere('demo');
      else if(k===' '||k==='enter'){
         if(page==='wing')actHere(bird?'ride':'wear');
         else if(page==='guide')next(0);
         else actHere('start')
      }else return false;
      return true
   }
   const tab=e=>{tabbed=tabbed||e.key==='Tab'},pointer=()=>tabbed=false;
   window.addEventListener('keydown',tab);window.addEventListener('pointerdown',pointer);
   draw();
   return {act:actHere,key,tick(dt){booth?.frame(dt);return true},get index(){return i},get page(){return page},hide(){
      window.removeEventListener('keydown',tab);window.removeEventListener('pointerdown',pointer);
      booth?.detach();booth=null
   }}
}
