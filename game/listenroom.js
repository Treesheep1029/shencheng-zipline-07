import {one,all,action,ibtn,icon,pad,cap,style,cls,set,html,saveFile} from './design';
import {stages,cast,finales} from './story';
import {serial} from './serial';
import {location,still} from './serialoverlay';
import {tapeshelf,sequence,envelope} from './tapeshelf';

const time=x=>pad(Math.floor(x/60))+':'+pad(Math.floor(x)%60);
const tap=(a,t,c='',args='')=>action('tape07:'+a,t,c,args);
const round=(a,i,t,c='')=>ibtn('tape07:'+a,i,t,c);
const post='午夜电台 07 · 四人合影.webp';
const poster=()=>window.LANEART[12];

export function listeningRoom(g,api,data){
 const {layer}=api,{sound,book,d}=g,s=book.save;
 const q=sel=>one(sel,layer),many=sel=>all(sel,layer);
 let rack=tapeshelf(s,d.run,data.end),{cuts}=rack;
 const last=cuts.reduce((j,a,k)=>a.length?k:j,0),initial=d.run?.story?d.run.i:s.chapter;
 let i=cap(data.index??initial,0,last);
 if(!cuts[i]?.length)i=0;
 let film=null,seq=null,line=null,clock=0,paused=false,done=false,voiced=false,muted=!sound.hasVoice;
 let bare=false,chooser=false,focus=0,held=false,savedPause=false,picking=false,mark=-1,dirty=false;
 let angle=0,full=false,cursor=0;
 const samples=()=>s.settings.muted?'全局静音':s.settings.voice&&s.settings.master?'普通话配音 · 试播版':'配音已关闭';
 const inList=()=>cuts.reduce((n,v)=>n+(v.length>0),0);
 function shelf(){
    closePlayer();
    const n=inList();
    layer.className='listenroom';
    layer.innerHTML='<div class="earCover"></div><div class="earVignette"></div>'+
      '<header class="earHeader">'+tap('exit',icon('left')+'返回','ebt')+'<strong>声画回放</strong><b>FM　107.7</b><div>'+
      tap('art',icon('download')+'<span>保存封面</span>','ebt','aria-label="保存封面"')+
      round('mute',muted?'mute':'audio','静音　N','earMute')+'</div></header>'+
      '<div class="earColumn"><div class="earName"><small>SHENCHENG　/　07</small><h1>午夜电台</h1></div>'+
      '<div class="earCount"><b>章节录音</b><span>'+pad(n)+'　/　07</span></div>'+
      '<div class="earRoll">'+stages.map((stage,k)=>{
         const v=cuts[k],ok=v.length,whole=s.clear.includes(k);
         return tap('track:'+k,'<b>'+pad(k+1)+'</b><span>'+(ok?stage.name:'尚未播出')+'</span>'+
           (ok?whole?'':'<small>片段</small>':'')+'<em>'+(ok?time(Math.ceil(sequence(cuts,k).seconds)):icon('lock'))+'</em>','earSong',ok?'':'disabled')
      }).join('')+'</div></div>'+
      '<section class="earNote"><div class="earGuide"></div><div class="earActions">'+
        tap('run',icon('play')+'播放本章','earStart')+tap('all',icon('next')+'连续播放','ebt earAll',n>1?'':'hidden')+
        tap('list',icon('book')+'<span>对白本</span>','ebt earRead','aria-label="对白本　T"')+'</div>'+
        '<div class="earFine"><span class="earSignal">'+samples()+'</span><i></i>只播放已解锁的对白</div></section><div class="earSheet" hidden></div>';
    q('.earCover').style.backgroundImage='url('+poster()+')';
    pick(i)
 }
 function pick(index){
    if(!cuts[index]?.length)return;
    i=index;data.index=index;
    for(let [n,b] of many('.earSong').entries()){
       cls(b,'playing',i===n);b.setAttribute('aria-pressed',String(i===n));
       if(n===i)b.scrollIntoView({block:'nearest'})
    }
    let voices=Array.from(new Set(cuts[i].map(v=>v.role)));
    let branches='';
    if(i===6&&rack.routes.length){
       branches='<div class="earChoice">'+rack.routes.map(k=>tap('end:'+k,icon(k===rack.end?'check':'radio')+finales[k].name,'ebt'+(rack.end===k?' here':''))).join('')+'</div>'
    }
    q('.earGuide').innerHTML=branches+'<small><i></i> CH. '+pad(i+1)+'　/　'+stages[i].label+'</small>'+
      '<h2>'+stages[i].name+'</h2><p>'+stages[i].sub+'</p><div class="earCast">'+voices.map(r=>'<span style="--tint:'+cast[r].color+'">'+cast[r].name+'</span>').join('')+'</div>';
    q('.earStart').innerHTML=icon('play')+(s.clear.includes(i)?'播放本章':'播放片段')
 }
 function switchEnd(k){
    if(!rack.routes.includes(k)||k===rack.end)return;
    data.end=k;rack=tapeshelf(s,d.run,k);cuts=rack.cuts;
    pick(i);
    const b=many('.earSong')[6];if(b)set(one('em',b),time(Math.ceil(sequence(cuts,6).seconds)))
 }
 function closePlayer(){
    sound.stopVoice('archive');
    film?.close();film=null;
    seq=null;line=null;chooser=bare=held=picking=dirty=false;mark=-1;
    layer.style.removeProperty('--filmHue')
 }
 function play(through=false,start=0){
    full=through;seq=sequence(cuts,i,full);
    film=serial(g);film.angle=angle;
    bare=chooser=held=picking=done=false;
    layer.className='listenroom serialShot';
    layer.innerHTML='<div class="letterbox"></div><div class="filmEdge"></div><div class="oldGlow"></div>'+
       '<div class="sceneTitle"><span></span><h2></h2></div><div class="captionSlate"></div>'+
       '<div class="matteActions">'+round('eye','eye','切换机位　V',angle?'on':'')+round('snap','camera','保存剧照　P')+
       round('blank','hide','隐藏界面　H')+tap('shelf',icon('left')+' 选集','cutAway')+'</div>'+
       '<div class="earShow"><div class="earCaption"><section><em></em><span></span></section><p></p></div>'+
       '<div class="earControl"><div class="earCounter">'+round('list','book','对白本　T')+'<em></em></div>'+
       '<nav>'+round('prev','next','上一句　←','earPrev')+round('pause','pause','暂停　空格','earPause')+round('next','next','下一句　→')+'</nav>'+
       '<div class="earRight">'+round('print','letter','保存对白笺　C','earPrint')+round('again','repeat','重听　R')+round('mute',muted?'mute':'audio','静音　N','earMute')+'</div></div>'+
       '<div class="earLine"><time>00:00</time><div class="earWave"><canvas width="1600" height="50"></canvas><div></div><i></i>'+
       '<input aria-label="调整回放进度" type="range" min="0" max="'+seq.seconds+'" step="0.01" value="0"></div><time>'+time(Math.ceil(seq.seconds))+'</time></div></div>'+
       tap('blank','<span>'+icon('eye')+'</span>','filmOver','hidden title="恢复界面　H" aria-label="恢复界面"')+
       '<div class="earSheet" hidden></div>';
    envelope(q('.earWave canvas'),seq,cast);
    bind();load(seq.list[start]?.start||0,false)
 }
 function load(t,hold=paused,force=false){
    sound.stopVoice('archive');
    clock=cap(t,0,seq.seconds);paused=hold;done=clock>=seq.seconds;
    if(done)paused=true;
    const next=seq.at(clock);
    if(line!==next||force){
       const {v}=next;line=next;
       i=v.chapter-1;data.index=i;
       style(layer,'filmHue',cast[v.role].color);
       cls(layer,'fromTape',v.role===3);
       set(q('.sceneTitle span'),'CH. '+pad(v.chapter));set(q('.sceneTitle h2'),v.stage.name);
       html(q('.captionSlate'),location(v));
       set(q('.earCaption em'),cast[v.role].name);set(q('.earCaption span'),cast[v.role].role);
       set(q('.earCaption p'),v.text);
       set(q('.earCounter em'),pad(line.k+1)+' / '+pad(seq.list.length));
       q('[data-act="tape07:next"]').disabled=line.k===seq.list.length-1;
       if(!paused&&!s.settings.soften)q('.filmEdge').animate([{opacity:.26},{opacity:0}],{duration:149});
    }
    mark=-1;render();roll();updatePause()
 }
 function roll(){
    const {v,start}=line;
    muted=!sound.hasVoice;
    voiced=!paused&&!muted&&clock-start<v.duration-.014&&!!sound.speak(v.original,v.role,'archive',clock-start)
 }
 function updatePause(){
    let b=q('.earPause'),label=done?'再播一次':paused?'继续':'暂停';
    html(b,icon(done?'repeat':paused?'play':'pause'));
    b.title=label+'　空格';b.setAttribute('aria-label',label);
    cls(layer,'earStopped',paused);cls(layer,'earDone',done)
 }
 function pause(value=!paused){
    if(!line||held||chooser||value===paused)return;
    if(done&&!value){load(0,false);return}
    paused=value;
    if(paused){
       if(voiced)clock=line.start+line.v.duration*sound.archiveProgress;
       voiced=false;sound.stopVoice('archive');render()
    }else roll();
    updatePause()
 }
 function jump(back){
    if(!line||held)return;
    const next=seq.list[cap(line.k+back,0,seq.list.length-1)];
    load(next.start,false)
 }
 function hideHud(yes){
    bare=yes;cls(layer,'blankFilm',bare);
    q('.filmOver').hidden=!bare
 }
 function render(){
    const age=clock-line.start;
    if(clock!==mark||film.changed){
       film.draw(line.v.id,Math.min(age,line.v.duration),age);
       mark=clock
    }
    if(!held)q('.earWave input').value=clock;
    style(q('.earWave'),'where',(100*clock/seq.seconds)+'%');
    set(q('.earLine time'),time(done?Math.ceil(seq.seconds):clock))
 }
 function bind(){
    const r=q('.earWave input');
    r.onpointerdown=e=>{
       if(held)return;
       savedPause=paused;pause(true);held=true;
       try{r.setPointerCapture(e.pointerId)}catch{}
    };
    r.oninput=()=>{
       cursor=Number(r.value);dirty=true;
       if(!held){load(cursor,paused);dirty=false}
    };
    r.onpointerup=r.onlostpointercapture=r.onpointercancel=()=>{
       if(!held)return;
       held=dirty=false;load(Number(r.value),savedPause);
       r.blur()
    };
    r.onchange=()=>{if(!held&&Math.abs(clock-Number(r.value))>.026)load(Number(r.value),paused)}
 }

 function choose(u){
    const list=many('.earEntry');
    focus=cap(u,0,list.length-1);
    for(let [k,b] of list.entries())cls(b,'here',focus===k);
    list[focus]?.scrollIntoView({block:'nearest'})
 }
 function notes(show){
    if(held)return;
    const sheet=q('.earSheet');
    if(!show){
       chooser=false;sheet.hidden=true;sheet.replaceChildren();
       if(film&&!picking)pause(false);
       return
    }
    if(film){picking=paused;pause(true)}
    const rows=seq||sequence(cuts,i);
    sheet.innerHTML=tap('dismiss','','earCurtain','aria-label="收起对白本"')+
       '<section><header><h2>对白本</h2><small>'+pad(rows.list.length)+' 句</small>'+round('dismiss','close','收起对白本')+'</header>'+
       '<div class="earPool">'+rows.list.map(({k,v,start})=>{
          let prev=rows.list[k-1]?.v;
          return (!prev||prev.chapter!==v.chapter?'<h3>CH. '+pad(v.chapter)+'　'+v.stage.name+'</h3>':'')+
             tap('select:'+k,'<b>'+cast[v.role].name+'</b><time>'+time(start)+'</time><span>'+v.text+'</span>',
             'earEntry','style="--tint:'+cast[v.role].color+'"')
       }).join('')+'</div><footer>选择一句，从这里播放。信封按钮可保存对白笺。</footer></section>';
    chooser=true;sheet.hidden=false;choose(line?.k||0)
 }
 function select(k){
    if(!chooser)return;
    if(!film){play(false,k);return}
    picking=true;notes(false);load(seq.list[k].start,false)
 }
 function act(a,b){
    if(chooser){if(a==='dismiss')notes(false);else if(a==='select')select(+b);return}
    if(a==='exit'){api.back();return}
    if(a==='art'){saveFile(poster(),post);return}
    if(a==='list'){notes(true);return}
    if(a==='mute'){
       api.action('mute');checkSound();return
    }
    if(!film){
       if(a==='track')pick(+b);
       if(a==='end')switchEnd(+b);
       if(a==='run'||a==='all')play(a==='all');
       return
    }
    if(held)return;
    if(a==='shelf'){shelf();return}
    if(a==='pause')pause();
    if(a==='prev'||a==='next'||a==='again')jump(a==='prev'?-1:a==='next'?1:0);
    if(a==='eye'){
       film.angle=angle=1-angle;cls(q('[data-act="tape07:eye"]'),'on',angle);mark=-1;render()
    }
    if(a==='blank')hideHud(!bare);
    if(a==='snap'||a==='print'){
       const age=clock-line.start;
       still(g,film,line.v.id,Math.min(age,line.v.duration),age,a==='print')
    }
 }
 function key(k,repeat){
    const prev=k==='esc'||k==='back',enter=k==='enter'||k===' ';
    if(chooser){
       if(!repeat&&(prev||k==='t'||k==='f'))notes(false);
       else if(enter&&!repeat)select(focus);
       else if(k==='w'||k==='s'||k==='a'||k==='d')choose(focus+(k==='w'||k==='a'?-1:1));
       return true
    }
    if(!film){
       if(!repeat&&prev){act('exit');return true}
       if(k==='w'||k==='s'){document.activeElement?.blur?.();pick((i+(k==='w'?last:1))%(last+1));return true}
       if((k==='a'||k==='d')&&i===6&&rack.routes.length>1){
          let a=rack.routes,n=a.length;switchEnd(a[(a.indexOf(rack.end)+(k==='a'?n-1:1))%n]);return true
       }
       if(!repeat){
          if(k==='f'||k==='t')act('list');
          else if(k==='e'||k==='next')act('all');
          else if(enter){
             let b=document.activeElement;
             if(k==='enter'&&b?.matches('button:focus-visible')&&layer.contains(b)&&!b.classList.contains('playing'))b.click();else act('run')
          }
       }
       return true
    }
    if(held)return true;
    if(bare&&k!=='h'&&k!=='p'&&k!=='v'){hideHud(false);return true}
    if(!repeat){
       const command=prev?'shelf':enter?'pause':({a:'prev',d:'next',prev:'prev',next:'next',v:'eye',p:'snap',c:'print',h:'blank',t:'list',f:'list',e:'blank',r:'again'})[k];
       if(command)act(command)
    }
    if(k==='w'||k==='s'||k==='plus'||k==='minus'){
       load(clock+(k==='w'||k==='plus'?1:-1),paused)
    }
    return true
 }
 function checkSound(){
    const silent=!sound.hasVoice;
    if(silent===muted)return;
    muted=silent;
    html(q('.earMute'),icon(silent?'mute':'audio'));
    if(!film)set(q('.earSignal'),samples());
    if(!film||paused)return;
    if(muted){voiced=false;sound.stopVoice('archive')}else roll()
 }
 function tick(dt){
    checkSound();
    if(!film)return true;
    if(held&&dirty){dirty=false;load(cursor,true)}
    if(!paused){
       const {v,start,stop,k}=line;
       if(voiced){
          clock=start+v.duration*sound.archiveProgress;
          if(!sound.archivePlaying)voiced=false
       }else clock+=dt;
       if(clock>=stop){
          if(k+1===seq.list.length){
             load(seq.seconds,true);if(bare)hideHud(false)
          }else load(stop,false)
       }
    }
    if(film.changed||mark<0||Math.abs(clock-mark)>.965/(s.settings.soften?24:44))render();
    return true
 }
 function onAway(){
    if(!film)return;
    if(held){held=false;dirty=false;load(Number(q('.earWave input').value),true)}
    if(chooser)picking=true;
    pause(true);
    if(bare)hideHud(false)
 }
 shelf();
 return {key,act,tick,hide:closePlayer,onAway,
   get track(){return line?.v.stage.music||'moon'},
   get state(){return {i,clock,paused,done,held,angle,full,chooser,bare,k:line?.k,id:line?.v.id,
      total:seq?.seconds,n:seq?.list.length,end:rack.end,frame:film?.frame}}
 }
}
