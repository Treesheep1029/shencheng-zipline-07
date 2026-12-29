import {$,one,all,cls,html,set,icon,action,ibtn,btn,number,meter,pad,bars,timer,cap,ext} from './design';
import {strip,lineLabel,notice,chips,shot,count,scrollState} from './drawer';
import {vault} from './vault';
import {manualPage} from './manual';
import {seasons,skiesTitles,skiesHours,clockText} from './sky';
import {filmNames} from './photography';
import {songs,sleeve} from './playlist';
import {preferences} from './memory';
const tools=[['graphics','画面','eye'],['control','操控','game'],['a11y','辅助','aim'],['sound','声音','audio'],['save','存档','download']];
const opts={
 graphics:[
  ['quality','画质','流畅减少特效，均衡开启抗锯齿。高清适合 1080p 和 1440p，极致最高支持原生 4K。',['流畅','均衡','高清（推荐）','极致 4K']],
  ['season','申城四季','切换树色、日照和街景。冬天的夜雨会变成大雪。',seasons],
  ['dynamic','自动调节分辨率','持续掉帧时降低分辨率，帧率稳定后逐步恢复。'],
  ['shafts','光束与镜头光晕','高清和极致画质下，逆光穿过楼宇的光会随视角变化。'],
  ['reflection','实时倒影','均衡和高清按需更新江面与雨后街道的倒影，极致逐帧更新。'],
  ['outlines','漫画描边','强化建筑与人物的轮廓线。'],
  ['bloom','灯光辉光','为霓虹和高亮处添加柔光。'],
  ['streaks','速度线','摆荡与高速驾驶时出现。'],
  ['filter','色彩风格','也可在相机中单独调色。',filmNames],
  ['brightness','画面亮度','',[.72,1.38,.01]],
  ['showFPS','显示帧率','在屏幕角落显示性能信息。']
 ],
 control:[
  ['sensitivity','视角灵敏度','调整移动鼠标或拖动画面时镜头的转速。',[.3,2,.05]],
  ['autoLook','自动回正镜头','驾车环顾后，视角逐渐回到前方。步行时晃动鼠标就能环顾四周。'],
  ['showPrints','城市壁画','在城市里展示你点亮的飞檐绘卷。'],
  ['longCable','自由探索 · 长索','按住左键挂住一个锚点，松开甩出。W 收短，S 放长。关闭后可连续换索。'],
  ['wallAssist','自动贴墙','靠近外墙可贴住。WASD 沿墙走，Shift + W 冲刺上爬，空格蹬墙，C 离墙。'],
  ['touch','屏幕按键','为触屏设备显示摇杆和动作按钮。'],
  ['southpaw','左手操作','对调屏幕摇杆和动作区的位置。'],
  ['rumble','手柄振动','仅适用于支持振动的手柄。'],
  ['metric','公制车速','关闭时，速度表显示英里每小时。']
 ],
 a11y:[
  ['assist','方向辅助','手动输入优先。领航入弯时会辅助减速，需自己加速、避让和停车。',['关闭','轻度','领航']],
  ['crowd','车流量','漫游时早晚高峰车多，深夜车少。调低可减轻驾驶难度。',[0,1,.05]],
  ['ghost','个人纪录对手','在飞索挑战和临港环道显示自己的最快记录。关闭后仍会录下新的个人最佳。'],
  ['guidance','导航指引','显示路面箭头、目标距离和长索落点预览。'],
  ['captions','提示与电台字幕','关闭后仍会显示剧情对白和任务目标。'],
  ['subtitles','字幕大小','',[.8,1.4,.05]],
  ['large','加大界面文字','增大行驶和飞行时的主要提示。'],
  ['soften','减少动态效果','关掉镜头倾斜、振动和速度线，减少菜单动画。'],
  ['shake','镜头震动','碰撞、落地时轻微抖动。']
 ],
 sound:[
  ['muted','静音','快捷键 N'],
  ['master','总音量','',[0,1,.01]],
  ['voice','主线配音','普通话合成配音试播版。调到零可以只看字幕。',[0,1,.01]],
  ['music','电台音乐',songs.length+' 个原创频道，随时切换。',[0,1,.01]],
  ['fx','动作与车辆','飞索、引擎、提示和互动。',[0,1,.01]],
  ['env','城市环境','雨声、江水和道路环境。',[0,1,.01]]
 ]
};
const optsById=Object.fromEntries(Object.values(opts).flat().map(e=>[e[0],e]));
const jacket=i=>'<img alt="" class="scenePic" draggable="false" src="'+sleeve(i)+'">';
const pct=v=>Math.round(v*100)+'%';
function slider(id,a,b,step,v,title){
 return '<div class="fader"><input type="range" aria-label="'+title+'" min="'+a+'" max="'+b+'" step="'+step+'" value="'+v+'" data-var="'+id+'" style="--pct:'+pct((v-a)/(b-a))+'"><output id="val-'+id+'">'+pct(v)+'</output></div>'
}
export function tuning(g,api){
 const {book,sound}=g,s=book.save,files=vault(g,api);
 let data,scope,bins=[],counter=0,delay=0,track='',t=0,spectrum=[],pos=0;
 function control([id,title,desc,vals]){
    let v=s.settings[id],ctl='';
    if(!vals)ctl=action('switch:'+id,'<span>'+(v?'开':'关')+'</span><i></i>','switchKey '+(v?'on':''),'role="switch" aria-checked="'+v+'" aria-label="'+title+'"');
    else if(typeof vals[0]==='number')ctl=slider(id,...vals,v,title);
    else ctl=chips(vals.map((x,i)=>[i,x]),v,'set:'+id,'buttons');
    return '<section class="option'+(id==='quality'?' qualityRow':'')+'"><div class="optName"><strong>'+title+'</strong>'+(desc?'<p>'+desc+'</p>':'')+'</div>'+ctl+'</section>'
 }
 function bind(root){
    for(let r of all('input[data-var]',root)){
       r.oninput=()=>{
          let k=r.dataset.var,v=Number(r.value);
          s.settings[k]=v;
          r.style.setProperty('--pct',pct((v-Number(r.min))/(Number(r.max)-Number(r.min))));
          set('val-'+k,pct(v));g.apply();book.persist(false)
       };
       r.onchange=()=>book.persist()
    }
 }
 function settings(root){
    let page=data.page||'graphics';
    const isSave=page==='save';
    let head=strip('设置',!isSave?action('defaults',icon('repeat')+'恢复本页默认','tinyToggle resetPrefs'):'',chips(tools,page));
    if(isSave){root.innerHTML=head+files.draw();files.slots();scrollState(one('.roll',root),data);return}
    if(!opts[page])page='graphics';
    const pic={graphics:2,control:4,a11y:7,sound:6}[page],title={graphics:'自由探索的天空',control:'选择操作方式',a11y:'按自己的节奏来',sound:'午夜电台'}[page];
    let text={
      graphics:'主线有独立的时间和天气。更换天空会在自由探索中生效。',control:'可以用键鼠、触屏或手柄。'+(g.controls()?.connected?'检测到手柄。':'连接手柄后，按一次按键即可激活。'),
      a11y:'按 T 临时加强方向辅助。重试挑战时可以开启加时辅助。',sound:'在电台里选一个喜欢的频道，或让音乐跟着街区自动切换。'
    }[page];
    let art=shot(pic);
    let extra=page==='graphics'?'<div class="skySelect">'+skiesTitles.map((v,i)=>action('sky:'+i,icon(['time','sun','sun','sun','moon','moon',s.settings.season===3?'snow':'rain'][i])+(i===6&&s.settings.season===3?'夜雪':v),i===s.settings.clock?'chosen':'')).join('')+'</div>':page==='sound'?btn('radio','选台','soft'):btn('help:'+(page==='control'?'pad':'start'),'操作指南','soft');
    root.innerHTML=head+'<div class="preferences"><div class="roll prefList">'+opts[page].map(control).join('')+'</div><aside class="detailScroll prefsAside"><div class="settingArt">'+art+'</div><div class="detailsPad"><h3>'+title+'</h3><p>'+text+'</p>'+extra+'</div></aside></div>';
    bind(root);scrollState(one('.roll',root),data);scrollState(one('.detailScroll',root),data,'aside')
 }
 function station(root){
    let q=s.settings,song=sound.song,live=q.channel!=='off',auto=q.channel==='auto',ch=auto?song?.id:q.channel,idx=Math.max(0,songs.findIndex(o=>o.id===ch));
    let next=songs[idx],spot=live?next.tone:'#aab6d3';
    let f='<div class="freqOptions">'+action('listenroom',icon('tape')+'声画回放','radioBtn goTape')+action('channel:auto',icon('repeat')+'随街区换台','radioBtn'+(auto?' active':''))+action('channel:off',icon('mute')+'关闭电台','radioBtn'+(!live?' active':''))+'</div>';
    let records=songs.map((u,i)=>action('channel:'+u.id,'<div class="waveCover">'+jacket(i)+'</div><div><em>'+u.station+'</em><strong>'+u.title+'</strong></div><span>'+u.genre+'</span>'+(live&&ch===u.id&&!q.muted?bars(8):icon('play')),'stationLine '+(!auto&&ch===u.id?'selected ':ch===u.id?'tuned':''),'style="--spot:'+u.tone+'"')).join('');
    let screen='<div class="trackPic">'+jacket(idx)+'<div class="recordMode">'+icon(live?'radio':'mute')+(q.muted?'静音':!live?'电台休息中':auto?'自动换台':'循环收听')+'</div><div class="recordDisc"><i></i></div><div class="onAir"><small>'+(live?next.station:'FM　—')+'</small><strong>'+(live?next.title:'夜深，风起')+'</strong><span>'+(live?next.genre:'选一个频道开始收听')+'</span></div></div>';
    let panel='<div class="musicKnobs"><div class="elapsedTrack"><small id="nowAt">00:00</small><div class="eq">'+Array.from({length:48},()=>'<i></i>').join('')+'</div><small id="duration">00:00</small></div><div class="turnDial">'+ibtn('change:-1','next','上一台','before')+ibtn('mute',q.muted?'mute':'audio',q.muted?'打开声音':'静音','bright')+ibtn('change:1','next','下一台')+'</div><div class="volumeLine">'+icon('wave')+slider('music',0,1,.01,q.music,'音乐音量')+'</div></div>';
    root.innerHTML=strip('午夜电台',count(s.channels.length,songs.length,'听过'),f)+'<div class="mixerPanel"><div class="deckRadio" style="--spot:'+spot+'">'+screen+panel+'</div><div class="roll stationList">'+records+'</div></div>';
    bins=all('.eq i');spectrum=Array(bins.length).fill(0);counter=0;track=sound.song?.id;bind(root);
    scrollState(one('.roll',root),data);
    one('.stationLine.selected')?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function draw(type,v,root){
   data=v;scope=type;
   if(type==='help')manualPage(root,v,g);
   else if(type==='settings')settings(root);
   else if(type==='radio')station(root);
   one('.chips .chosen',root)?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function apply(){
    g.apply();book.persist();api.refresh()
 }
 function act(a,b,c){
    let cfg=s.settings;
    if(a==='defaults'){
       const page=data.page||'graphics';
       api.ask('恢复这一页的设置？','不会更改其他设置或游戏进度。',()=>{
         const def=preferences(navigator.maxTouchPoints>0);
         for(let [key] of opts[page])cfg[key]=def[key];
         if(page==='graphics')g.preset(0);
         apply()
       },'恢复');return
    }
    if(a==='set'&&optsById[b]){
       cfg[b]=+c;apply();return
    }
    if(a==='switch'&&optsById[b]){
       cfg[b]=!cfg[b];apply();return
    }
    if(a==='sky'){
       g.preset(+b);api.refresh();
       if(g.d.run?.story)api.toast('天气会在回到自由探索时生效');
       return
    }
    if(a==='channel'||a==='change'){
       let id=a==='channel'?b:songs[((sound.song?songs.findIndex(v=>v.id===sound.song.id):+b>0?-1:0)+Number(b)+songs.length)%songs.length].id;
       cfg.channel=id;
       sound.select(id);book.persist();
       api.refresh();
       if(cfg.muted&&id!=='off')api.toast('当前为静音，按 N 或点击扬声器即可收听。');
       return
    }
    if(scope==='settings')files.act(a,b)
 }
 const mm=v=>pad(Math.floor((v||0)/60))+':'+pad(Math.floor((v||0)%60));
 function update(type,dt,dirty){
    if(type!=='radio')return false;
    if(sound.song?.id!==track){api.refresh();return false}
    counter+=dt;if(counter<.042)return false;
    const now=sound.status(),clip=now.tracks.find(q=>q[0]===track&&q[4]>.01);
    set('nowAt',mm(clip?.[1]));set('duration',mm(clip?.[3]));
    const y=clip&&sound.enabled&&s.settings.music>0&&s.settings.master>0&&!clip[2]?sound.spectrum():null;
    if(y&&clip[1]>.55&&book.add('channels',track)){
       html(one('#deskBody .counter'),'<span>听过</span>'+ext(s.channels.length,songs.length));book.persist(false)
    }
    for(let i=0;i<bins.length;i++){
       let v=y?.[Math.round(Math.pow(i/bins.length,1.35)*43)]||0;
       spectrum[i]=v*.61+.39*spectrum[i];bins[i].style.height=(5+Math.min(95,spectrum[i]*.53))+'%'
    }
    counter=0;return false
 }
 function key(k,repeat){
    if(scope==='radio'&&k==='z'){if(!repeat)act('change','1');return true}
    if(scope==='settings'||scope==='radio'){
       let el=document.activeElement;
       if(el.matches('input[type="range"]')&&(k==='a'||k==='d')){
          if(k==='a')el.stepDown();else el.stepUp();
          el.oninput();return true
       }
    }
    return false
 }
 return {draw,act,key,update,dispose(){bins=[];spectrum=[];data=null}}
}
