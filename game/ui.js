import {windDesk} from './winddesk';
import {postshow} from './postshow';
import {editor07} from './editor07';
import {wharfDesk} from './wharfDesk';
import {takeFerry} from './wharfRun';
import {silverDesk,premiereTrip} from './silverdesk';
import {wingStart} from './currentLine';
import {streetAlbum} from './streetalbum';
import {tramDesk} from './dingdesk';
import {listeningRoom} from './listenroom';
import {cabDesk} from './cabdesk';
import {folks} from './folks';
import {screening} from './cinemalight';
import {cineClub} from './cineclub';
import {basketDesk} from './basketdesk';
import {morningDesk,earlyBird,packOrder} from './mornmenu';
import {yunDesk} from './yunDesk';
import {minuteDesk} from './minutedesk';
import {petalClub} from './petalclub';
import {flightClub} from './flightclub';
import {muralAlbum} from './muralalbum';
import {ringFilm} from './lastbell';
import {stereo} from './stereo';
import {retail} from './retail';
import {closet} from './closet';
import {crew} from './crew';
import {school} from './school';
import {program} from './program';
import {bazaar} from './bazaar';
import {stallGame} from './stallgame';
import {hangar} from './hangar';
import {depot} from './depot';
import {airDesk} from './airpostdesk';
import {celestial} from './orbitdesk';
import {clubhouse} from './driverclub';
import {brochure} from './brochure';
import {takeTrip} from './daytrip';
import {editline} from './editline';
import {opera} from './opera';
import {courseBook} from './windbook';
import {reel} from './reel';
import {apartment} from './flat';
import {lounge} from './lounge';
import {logbook,nightActions} from './nightlist';
import {fieldRecorder} from './locationAudio';
import {events,byId,dispatch} from './events';
import {stages} from './story';
import {hud} from './hud';
import {$,one,all,cls,html,set,key,bars,style,face,pad,len,cap,number,icon,swatch,timer,meter,ext,cost,action as button,btn,ibtn} from './design';
import {broadcast} from './broadcast';
import {consoleUI} from './desk';
import {observations} from './starlight';
import {darkroom} from './darkroom';
import {photography} from './photography';
import {showtime} from './showtime';
const tabs=['quests','events','map','archive','garage','radio','settings','help'];
const fixed=['fail','result','dialog','dial','choice','ending','caught','augment'];
const wide=()=>innerWidth>820;
const opts=(node=document)=>all('button:not([hidden]):not(:disabled),[tabindex="0"],select,input[type=range]',node).filter(n=>!!n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden');
function aim(key,panel){
    const list=opts(panel);
    if(!list.length)return;
    let f=document.activeElement;
    const mov=key==='w'||key==='s'?1:0,dir=key==='w'||key==='a'?-1:1;
    let best=null,cost=1e7;
    if(list.includes(f)){
       let a=f.getBoundingClientRect();
       let x=a.left+a.width/2,y=a.top+a.height/2;
       for(let t of list){
          if(t===f)continue;
          const b=t.getBoundingClientRect(),vx=b.left+b.width/2-x,vy=b.top+b.height/2-y,dx=mov?vy:vx,dy=mov?vx:vy;
          if(dir*dx<5)continue;
          let score=Math.abs(dx)+1.73*Math.abs(dy)+1.36*dy*dy/(20+Math.abs(dx));
          if(score<cost){cost=score;best=t}
       }
       if(!best)best=list[(list.indexOf(f)+dir+list.length)%list.length]
    }else best=list.find(n=>n.classList.contains('main')||n.classList.contains('primary')||n.hasAttribute('autofocus'))||list[0];
    best.focus({preventScroll:true});best.scrollIntoView({block:'nearest',inline:'nearest'})
}
export function screens(g){
  const h=hud(g),d=g.d,save=g.book.save;
  let inner=null;
  let state={},panels=[],alert=null,ttl=0,fresh=0,collection=false,rest=0,started=0;
  const layer=$('layer'),popup=$('popup');
  function toast(t,sec=2.21){
     if(g.active&&!g.panel)return h.tell(t,sec);
     set('message',t);$('message').hidden=false;ttl=sec
  }
  function title(){
     $('menu').hidden=false;h.clear();
     $('cityShows').style.setProperty('--pic','url('+window.MART[1]+')');
     $('journeys').style.setProperty('--cover','url('+window.TRIPS[5]+')');
     set('startText',save.clear.length===7?'重温故事':save.started&&save.job+save.chapter>0?'继续故事':'开始故事');
     set('chapterHome','CH. '+pad(save.clear.length===7?1:save.chapter+1));
     html('stationBars',bars(16));
     set('activityHome',Object.keys(save.records).length+' / '+events.length);
     $('backWorld').hidden=!save.started;
     document.body.classList.remove('withPanel');
     if(g.book.blocked)toast('浏览器未开放存储，请从设置导出存档。',7);
     if(g.book.source==='backup')toast('已从最近的备份恢复进度。',4)
  }
  function activate(){
     $('menu').hidden=true;h.clear()
  }
  function hideAlert(){alert=null;popup.hidden=true;popup.replaceChildren()}
  function ask(name,text,yes,positive='确定',negative='取消'){
     alert={name,text,yes};
     popup.hidden=false;
     popup.innerHTML='<div class="ask"><h2>'+name+'</h2><p>'+text+'</p><div>'+button('no',negative,'btn')+button('yes',positive,'btn main')+'</div></div>';
     g.clear()
  }
  function replace(){
     g.sound.stopVoice('panel');g.sound.stopVoice('station');
     if(state.type==='dialog'){g.sound.stopVoice('dialog');air.end()}
     if(state.type==='photo')lens.release();
     if(state.type==='ending')finale.hide();
     if(inner){inner.hide?.();inner=null}
     night.reset();table.dispose?.();
     layer.replaceChildren();layer._s='';
     document.body.classList.remove('inPhoto','inEnding','onDesk');
     $('message').hidden=true;hideAlert();ttl=0
  }
  function close(){
     if(!state.type&&!g.panel)return;
     replace();panels=[];state={};g.freeze('');layer.hidden=true;
     document.body.classList.remove('withPanel');h.sync();
     if(!g.active)title()
  }
  function refresh(){
     fresh++;let type=state.type;
     if(tabs.includes(type))table.draw(type,state.data);
     else if(type==='cab')inner=cabDesk(g,api,state.data);
     else if(type==='folks')inner=folks(g,api,state.data);
     else if(type==='tram')inner=tramDesk(g,api,state.data);
     else if(type==='listenroom')inner=listeningRoom(g,api,state.data);
     else if(type==='screening')inner=screening(g,api,state.data);
     else if(type==='editor07')inner=editor07(g,api,state.data);
     else if(type==='wharf')inner=wharfDesk(g,api,state.data);
     else if(type==='silver')inner=silverDesk(g,api,state.data);
     else if(type==='streetAlbum')inner=streetAlbum(g,api,state.data);
     else if(type==='basket')inner=basketDesk(g,api,state.data);
     else if(type==='market')inner=morningDesk(g,api,state.data);
     else if(type==='yun')inner=yunDesk(g,api,state.data);
     else if(type==='minute')inner=minuteDesk(g,api,state.data);
     else if(type==='petal')inner=petalClub(g,api,state.data);
     else if(type==='movies')inner=cineClub(g,api,state.data);
     else if(type==='flightclub')inner=flightClub(g,api,state.data);
     else if(type==='paint')inner=muralAlbum(g,api,state.data);
     else if(type==='stereo')inner=stereo(g,api,state.data);
     else if(type==='retail')inner=retail(g,api,state.data);
     else if(type==='closet')inner=closet(g,api,state.data);
     else if(type==='crew')inner=crew(g,api,state.data);
     else if(type==='school')inner=school(g,api,state.data);
     else if(type==='program')inner=program(g,api,state.data);
     else if(type==='lastbell')inner=ringFilm(g,api);
     else if(type==='bazaar')inner=bazaar(g,api,state.data);
     else if(type==='seagame')inner=stallGame(g,api,state.data);
     else if(type==='hangar')inner=hangar(g,api,state.data);
     else if(type==='bill')inner=opera(g,api,state.data);
     else if(type==='depot')inner=depot(g,api,state.data);
     else if(type==='airdesk')inner=airDesk(g,api,state.data);
     else if(type==='rings')inner=celestial(g,api,state.data);
     else if(type==='club')inner=clubhouse(g,api,state.data);
     else if(type==='journeys')inner=brochure(g,api,state.data);
     else if(type==='flat')inner=apartment(g,api,state.data);
     else if(type==='lounge')inner=lounge(g,api,state.data);
     else if(type==='address')layer.innerHTML=logbook(g,state.data.index||0);
     else if(type==='windpost')inner=windDesk(g,api,state.data);
     else if(type==='postshow')inner=postshow(g,api,state.data);
     else if(type==='lines')inner=courseBook(g,api,state.data);
     else if(type==='editline')inner=editline(g,api,state.data);
     else if(type==='scope')inner=observations(g,api,state.data);
     else if(type==='finder')inner=darkroom(g,api,state.data);
     else if(type==='reel')inner=reel(g,api,state.data);
     else if(type==='ear')inner=fieldRecorder(g,api,state.data);
     else if(type==='photo')lens.draw();
     else if(type==='ending')finale.draw();
     else air.draw(type,state.data)
  }
  function show(type,data={},push=false){
     if(!type){close();return}
     if(type==='pause'&&g.active){d.savePoint();g.book.flush()}
     if(push&&state.type)panels.push(state);
     else if(!push)panels=[];
     replace();
     state={type,data};
     g.freeze(type);layer.hidden=false;
     document.body.classList.add('withPanel');cls(document.body,'onDesk',tabs.includes(type));
     layer.className=type==='hangar'?'yunfan':type;
     started=performance.now();refresh()
  }
  function push(type,data={}){show(type,data,true)}
  function back(){
     if(alert){hideAlert();return}
     if(!state.type){if(g.active)show('pause');return}
     if(fixed.includes(state.type)&&!state.data.rewatch){air.cancel(state.type,state.data);return}
     if(panels.length){
        const v=panels.pop(),rest=panels;
        show(v.type,v.data);panels=rest
     }else close()
  }
  function go(fn){
     if(g.d.run&&!d.run.pending&&(tabs.includes(g.panel)||['tram','windpost','lines','editline','event','scope','journeys','club','rings','airdesk','depot','bill','hangar','bazaar','movies','program','yun','school','paint','folks','cab','retail','market','basket','streetAlbum','silver','wharf'].includes(g.panel)||g.panel==='minute'&&!d.step?.minute||g.panel==='petal'&&!d.step?.petal||g.panel==='flightclub'&&!d.step?.swift)){
       ask('切换任务','主线会保存到当前小节。这一趟挑战的计时和分数会重置。',()=>{close();fn()},'切换任务')
     }else{close();fn()}
  }
  function photo(){
     if(!g.active)return;
     if(g.panel==='photo'){back();return}
     show('photo')
  }
  function finish(k,fn){
     show('ending',{k,fn})
  }
  function action(line,el,event){
     let [a,b,c,...args]=line.split(':');
     if(alert){
       if(a==='yes'){let fun=alert.yes;hideAlert();fun()}
       else if(a==='no')hideAlert();return
     }
     if(a!=='mute'&&a!=='tune'&&a!=='capture')g.sound.unlock();
     if(['pause','continue','radio','map','settings','page','switch','back','archive','help'].includes(a))g.sound.fx('ui',.85);
     if(a==='mute'){
        let o=save.settings;o.muted=!o.muted;g.sound.enable(!o.muted);g.book.persist(false);
        if(['settings','radio'].includes(g.panel))refresh();return
     }
     if(a==='full'){
        try{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()?.catch(()=>toast('请使用浏览器全屏功能'))}catch{toast('请使用浏览器全屏功能')}
        return
     }
     if(a==='yun'){if(g.panel==='yun')back();else push('yun',{page:g.yun?.s?.tide?'tide':b});return}
     if(a==='sky07'){if(g.panel==='yun')inner?.act(b,c,el);return}
     if(a==='cloud07'){if(g.yun?.s&&!g.panel)g.yun.key(b);return}
     if(g.yun?.s&&!g.panel&&a==='map'){show('yun',{page:g.yun.s.tide?'tide':'stops'});return}
     if(night.act(a,b,c,el))return;
     if(a==='station'){
        const q=g.transit.platforms[+b];
        if(q)push('depot',{i:q.line,stop:q.id});
        return
     }
     if(a==='tram'){if(g.panel==='tram')back();else push('tram',{i:b==null?undefined:+b,page:c});return}
     if(a==='d17'){if(g.panel==='tram')inner?.act(b,c);return}
     if(a==='tramFlight'){go(()=>g.tram.depart(Number(b)||0,true));return}
     if(a==='t17'){
        if(!g.panel&&g.tram.s)g.tram.key(b);
        return
     }
     if(a==='listenroom'){push('listenroom',{index:b===undefined?undefined:+b,end:c===undefined?undefined:+c});return}
     if(a==='tape07'){if(g.panel==='listenroom')inner?.act(b,c);return}
     if(a==='screenCredits'){push('screening',{mode:+b||0});return}
     if(a==='projection'){if(g.panel==='screening')inner?.act(b,c);return}
     if(a==='rewindFilm'&&g.active&&!g.d.run){
        const tape=g.rewindFilm.take();
        if(!tape){toast('自由探索时按住飞索飞一秒，回风镜就会记住刚才的身影。',3);return}
        push('reel',{name:'刚才的飞行',tape,quick:true,event:{kind:'rewind'}});return
     }
     if(a==='editor07'){push('editor07',{});return}
     if(a==='cut07'&&g.panel==='editor07'){inner?.act(b,c,args[0]);return}
     if(a==='wharf'){push('wharf',{i:b==null?undefined:+b});return}
     if(a==='pier'&&g.panel==='wharf'){inner?.act(b,c);return}
     if(a==='sailPost'||a==='ferryRide'){go(()=>takeFerry(g,+b,a==='sailPost'));return}
     if(a==='silver'){push('silver',{i:b==null?undefined:+b});return}
     if(a==='screenVisit'){go(()=>premiereTrip(g,+b||0));return}
     if(a==='silver07'&&g.panel==='silver'){inner?.act(b,c);return}
     if(a==='streetAlbum'){push('streetAlbum',{index:b==null?undefined:+b});return}
     if(a==='street07'){if(g.panel==='streetAlbum')inner?.act(b,c,event);return}
     if(a==='basket'){if(g.panel==='basket')back();else push('basket',{index:b==null?d.step?.basket?.v.index:+b,page:c});return}
     if(a==='windbag'){if(g.panel==='basket')inner?.act(b,c,el);return}
     if(a==='send07'){go(()=>d.play('basket'+(+b+1),c));return}
     if(a==='pack07'){go(()=>packOrder(g,+b));return}
     if(a==='market'){if(g.panel==='market')back();else push('market',{index:b==null?undefined:+b});return}
     if(a==='morning'){go(()=>earlyBird(g));return}
     if(a==='ya07'){if(g.panel==='market')inner?.act(b,c,el,event);return}
     if(a==='wingtow'){go(()=>g.birds.launchClock());return}
     if(a==='minute'){if(g.panel==='minute')back();else push('minute',{index:b==null?d.step?.minute?.v.index:+b,page:c});return}
     if(a==='minuteJump'&&d.step?.minute&&['fail','result'].includes(g.panel)){
        const s=d.step.minute;
        if(s.tape.length&&s.tape.length<2700){
           const note=s.v.legs.flatMap(q=>q.notes)[+b];
           const instant={input:s.tape.slice(),pos:note?Math.max(0,note.beat-1.216):0,slow:!!note,role:s.role};
           go(()=>d.play(s.v.id,{instant}))
        }
        return
     }
     if(a==='minuteTab'){if(g.panel==='minute')inner?.act(b,c);return}
     if(a==='expressRun'){go(()=>d.play('minute'+(Number(b)+1),c));return}
     if(a==='petal'){if(g.panel==='petal')back();else push('petal',{index:b==null?d.step?.petal?.v?.index:+b,page:c});return}
     if(a==='garden'){if(g.panel==='petal')inner?.act(b,c);return}
     if(a==='movies'){if(g.panel==='movies')back();else push('movies',{i:b==null?undefined:+b});return}
     if(a==='slate'){if(g.panel==='movies')inner?.act(b,c);return}
     if(a==='beginCut'){go(()=>d.play('clapper'+(1+Number(b)),c));return}
     if(a==='flightclub'){if(g.panel==='flightclub')back();else push('flightclub',{i:b?+b:undefined});return}
     if(a==='plume'){if(g.panel==='flightclub')inner?.act(b,c);return}
     if(a==='wakeRide'){
        const way=b==='south'?1:-1;
        go(()=>{
           d.openWorld('port',wingStart(way));
           g.fly.surfStart(way);d.refresh(0,true);g.snap();d.savePoint();g.book.persist()
        });return
     }
     if(a==='swiftFree'){
        go(()=>{save.settings.longCable=true;g.book.persist(false);d.openWorld('roof');g.snap()});return
     }
     if(a==='paint'){if(g.panel==='paint')back();else push('paint',{i:b?+b:undefined});return}
     if(a==='leaf'){if(g.panel==='paint')inner?.act(b,c);return}
     if(a==='cableStyle'){if(!g.panel&&g.active){g.controls().press('prev','dial');g.controls().release('prev','dial')}return}
     if(a==='cab'){if(g.panel==='cab')back();else push('cab',{i:b?+b:undefined});return}
     if(a==='cabNext'){go(()=>{d.play('cab'+(+b+1));if(d.pilot!==!!+c)d.toggleGuide(true)});return}
     if(a==='dispatch'){if(g.panel==='cab')inner?.act(b,c);return}
     if(a==='folks'){if(g.panel==='folks')back();else push('folks',{i:b?+b:undefined,instant:c==='1'});return}
     if(a==='neighbour'){if(g.panel==='folks')inner?.act(b,c);return}
     if(a==='stereo'){if(g.panel==='stereo')back();else push('stereo',{i:b?+b:undefined,instant:c==='1'});return}
     if(a==='mixer'){if(g.panel==='stereo')inner?.act(b,c);return}
     if(a==='shops'){if(g.panel==='retail')back();else push('retail',{i:b?+b:undefined});return}
     if(a==='tryshop'){push('retail',{instant:true});return}
     if(a==='counter'){if(g.panel==='retail')inner?.act(b,c,el,event);return}
     if(a==='closet'){if(g.panel==='closet')back();else push('closet');return}
     if(a==='fit'){if(g.panel==='closet')inner?.act(b,c);return}
     if(a==='crew'){if(g.panel==='crew')back();else push('crew');return}
     if(a==='changehost'){g.duo.swap();h.sync();return}
     if(a==='twin'){if(g.panel==='crew')inner?.act(b,c);return}
     if(a==='school'){if(g.panel==='school')inner?.act('exit');else push('school');return}
     if(a==='class07'){if(g.panel==='school')inner?.act(b,c);return}
     if(a==='program'){if(g.panel==='program')back();else push('program',{selection:b});return}
     if(a==='radio07'){if(g.panel==='program')inner?.act(b,c);return}
     if(a==='skyboard'){go(()=>g.rose.reel());return}
     if(a==='fieldphoto'){go(()=>{if(!g.active||g.d.run)g.d.openWorld('roof');photo()});return}
     if(a==='deckNow'){go(()=>g.rose.board());return}
     if(a==='bazaar'){if(g.panel==='bazaar')back();else push('bazaar',{i:b==null?undefined:+b,mode:c==null?undefined:+c,point:args[0]==null?undefined:+args[0]});return}
     if(a==='ringht'){if(g.panel==='lastbell')inner?.act(b,c);return}
     if(a==='htp'||a==='ht'){if(g.panel==='seagame'||g.panel==='bazaar')inner?.act(b,c,el,event);return}
     if(a==='hangar'){if(g.panel==='hangar')back();else push('hangar',{i:b==null?undefined:+b,mode:c==null?undefined:+c});return}
     if(a==='yf'){if(g.panel==='hangar')inner?.act(b,c);return}
     if(a==='bill'){if(g.panel==='bill')back();else push('bill',{i:b==null?undefined:+b,mode:c==null?undefined:+c});return}
     if(a==='curtain'){if(g.panel==='bill')inner?.act(b,c);return}
     if(a==='flashplay'){go(()=>d.liveStage(+b));return}
     if(a==='depot'){if(g.panel==='depot')back();else push('depot',{i:b==null?undefined:+b,mode:c==null?undefined:+c});return}
     if(a==='fare'){if(g.panel==='depot')inner?.act(b,c);return}
     if(a==='airdesk'){if(g.panel==='airdesk')back();else push('airdesk',{i:b==null?undefined:+b});return}
     if(a==='pigeon'){if(g.panel==='airdesk')inner?.act(b,c);return}
     if(a==='rings'){if(g.panel==='rings')back();else push('rings',{i:b==null?null:+b});return}
     if(a==='folio07'){if(g.panel==='rings')inner?.act(b,c);return}
     if(a==='club'){push('club',{index:b==null?undefined:+b,mode:c==null?undefined:+c});return}
     if(a==='meet'){if(g.panel==='club')inner?.act(b,c);return}
     if(a==='cupdrive'){go(()=>d.compete(+b,+c,+args[0]));return}
     if(a==='journeys'){if(g.panel==='journeys')back();else push('journeys',{id:b==null?null:+b});return}
     if(a==='roam'){if(g.panel==='journeys')inner?.act(b,c);return}
     if(a==='astr'){if(g.panel==='scope')inner?.act(b,c,el,event);return}
     if(a==='scope'){if(g.panel==='scope')back();else push('scope',{index:b==null?undefined:+b});return}
     if(a==='home07'){if(g.panel==='flat')back();else push('flat',{guests:b==='cat',invite:b==='cat'?+c:null,photo:b==='pic'?+c:null});return}
     if(a==='trace'){g.lineTrace.toggle();return}
     if(a==='windpost'){push('windpost',{index:b==null?undefined:+b});return}
     if(a==='postshow'){push('postshow',{draft:state.data.draft??(state.data.draft={})});return}
     if(a==='postbag'&&g.panel==='windpost'||a==='cutpost'&&g.panel==='postshow'){inner?.act(b,c,el);return}
     if(a==='lines'){push('lines',{slot:b==null?undefined:+b});return}
     if(a==='petalJump'&&g.panel==='result'){
        let tape=d.step?.film,jump=d.step?.petal?.marks?.[+b],event=d.run?.e;
        if(jump&&tape?.v===1)push('reel',{name:event.name,event,tape,quick:true,instant:jump.t});
        return
     }
     if(a==='cineReview'){
        let tape=d.step?.cineTape;
        if(tape&&g.panel==='result')push('reel',{name:tape.v.name,tape,movie:true});
        return
     }
     if(a==='replay'){
        let quick=b==='now',e=quick?d.run?.e:byId(b);
        let tape=quick?d.step?.film:save.ghosts[b];
        if(e&&tape?.v===1)push('reel',{name:e.name,tape,quick,event:e});
        else toast('这条路线还没有回放记录');
        return
     }
     if(a==='nest'||a==='dark'||a==='room'||a==='ear'||a==='take'||a==='line'||a==='edit'){inner?.act(b,c,el,event);return}
     if(tabs.includes(a)){
        if(g.panel===a){back();return}
        if(g.panel==='pause'||g.panel==='program'||g.panel==='paint'||g.panel==='flightclub'||g.panel==='movies'||g.panel==='minute'||g.panel==='petal'||g.panel==='event'||g.panel==='result')push(a,{page:b});
        else{
           const past=panels;show(a,{page:b});
           if(past.length&&tabs.includes(state.type))panels=past
        }
        return
     }
     switch(a){
       case 'yes':case 'no':return;
       case 'play':go(()=>d.play(b));break;
       case 'daytrip':go(()=>takeTrip(g,+b));break;
       case 'windView':go(()=>d.windView(+b));break;
       case 'launch':go(()=>d.launchSlip(Number(b)));break;
       case 'railFree':go(()=>{
          const id=Number(b),start=g.skyway.net.get(id).at(0);
          d.openWorld('port',{...start,name:'虹轨站台'});
          g.skyway.start(id,false);g.snap()
       });break;
       case 'chapter':go(()=>d.chapter(Number(b),c!=='restart'));break;
       case 'story':go(()=>{if(save.clear.length===7)d.chapter(0,false);else d.resumeStory()});break;
       case 'fly':go(()=>d.openWorld('roof',{brief:true}));break;
       case 'drive':go(()=>d.openWorld('drive',{brief:true}));break;
       case 'resume':close();d.openWorld('resume');break;
       case 'leave':close();d.openWorld('keep');break;
       case 'continue':
         if(d.run?.pending){if(panels.length&&panels[panels.length-1].type==='result')back();else{close();d.openWorld('keep')}}
         else close();
         break;
       case 'main':close();g.menu();break;
       case 'back':back();break;
       case 'pause':show('pause');break;
       case 'photo':if(d.run?.pending){close();d.openWorld('keep')}photo();break;
       case 'retry':close();d.retry(b==='help',b==='full');break;
       case 'repair':close();d.back();break;
       case 'event':push('event',{id:b});break;
       case 'nextchapter':{
          let n=d.run.i+1;close();d.chapter(n,false);break
       }
       case 'peace':close();g.restartCar();break;
       case 'noop':break;
       default:{
          if(g.panel==='photo')lens.act(a,b,c,el,event);
          else if(g.panel==='ending')finale.act(a,b);
          else if(tabs.includes(g.panel))table.act(a,b,c,el,event);
          else air.act(a,b,c,el,event)
       }
     }
  }
  function onkey(k,repeat,ev){
     if(alert){
       if(repeat)return;
       if(k==='esc'||k==='back')hideAlert();
       else if(k==='enter'||k===' ')action('yes');
       else if('wsad'.includes(k))aim(k,popup);
       return
     }
     if(inner?.key(k,repeat))return;
     if(k==='market'&&!repeat&&(!state.type||state.type==='pause'||tabs.includes(state.type))){action('market');return}
     if(k==='minute'&&!repeat&&(!state.type||state.type==='pause'||tabs.includes(state.type))){action('minute');return}
     if(k==='tram'&&!repeat&&(!state.type||state.type==='pause'||tabs.includes(state.type))){action('tram');return}
     if(k==='petal'&&!repeat&&(!state.type||state.type==='pause'||tabs.includes(state.type))){action('petal');return}
     if(k==='movies'&&!repeat&&(!state.type||state.type==='pause'||tabs.includes(state.type))){action('movies');return}
     if(k==='next'&&!repeat&&(!state.type||state.type==='pause')){action('flightclub');return}
     if(k==='cab'&&!repeat&&(!state.type||state.type==='pause'||tabs.includes(state.type))){action('cab');return}
     if(k==='folks'&&!repeat&&(!state.type||state.type==='pause'||tabs.includes(state.type))){action('folks');return}
     if(k==='shops'&&!repeat&&(!state.type||state.type==='pause'||tabs.includes(state.type))){action('shops');return}
     if(k==='closet'&&!repeat&&(!state.type||state.type==='pause'||tabs.includes(state.type))){action('closet');return}
     if(k==='crew'&&!repeat&&(!state.type||state.type==='pause'||tabs.includes(state.type))){action('crew');return}
     if(k==='school'&&!repeat&&(!state.type||state.type==='pause'||tabs.includes(state.type))){action('school');return}
     if(k==='program'&&!repeat&&(!state.type||state.type==='pause'||tabs.includes(state.type))){action('program');return}
     if(k==='plus'&&!repeat&&(!state.type||['address','pause'].includes(state.type)||tabs.includes(state.type))){action('bazaar');return}
     if((k==='minus'||k==='o')&&!repeat&&(!state.type||['address','pause'].includes(state.type)||tabs.includes(state.type))){action('hangar');return}
     if(k==='0'&&!repeat&&(!state.type||['address','pause'].includes(state.type)||tabs.includes(state.type))){action('bill');return}
     if(k==='9'&&!repeat&&(!state.type||['address','pause'].includes(state.type)||tabs.includes(state.type))){action('depot');return}
     if(k==='8'&&!repeat&&(!state.type||['address','pause'].includes(state.type)||tabs.includes(state.type))){action('airdesk');return}
     if(k==='7'&&!repeat&&(!state.type||['address','pause'].includes(state.type)||tabs.includes(state.type))){action('rings');return}
     if(k==='6'&&!repeat&&(!state.type||['address','pause'].includes(state.type)||tabs.includes(state.type))){action('journeys');return}
     if(k==='5'&&!repeat&&(!state.type||['address','pause'].includes(state.type)||tabs.includes(state.type))){action('scope');return}
     if(k==='3'&&!repeat&&(!state.type||['address','pause'].includes(state.type)||tabs.includes(state.type))){action('home07');return}
     if(k==='u'&&!repeat&&(!state.type||['address','pause'].includes(state.type)||tabs.includes(state.type))){action('after');return}
     if(g.panel==='photo'){lens.key(k,repeat);return}
     if(g.panel==='ending'){finale.key(k,repeat);return}
     const active=state.type;
     if(active&&air.key(active,k,repeat,ev))return;
     if(active&&tabs.includes(active)&&table.key(k,repeat))return;
     if(!repeat&&(k==='esc'||k==='back'||k==='m'&&active==='map')){if(active)back();return}
     if(!repeat&&(k==='m'||k==='k'||k==='j'||k==='i')&&g.active&&(!active||tabs.includes(active)||active==='pause')){
        action(({m:'map',k:'garage',j:'events',i:'archive'})[k]);return
     }
     if(['w','s','a','d'].includes(k)){aim(k,active?layer:$('menu'));return}
     if(repeat)return;
     if(['enter',' '].includes(k)){
        const container=active?layer:$('menu'),list=opts(container);
        let b=document.activeElement;
        if(!list.includes(b)||!b.matches('button'))b=one('button.main:not(:disabled),button.primary:not(:disabled),button[autofocus]',container)||list[0];
        b?.click()
     }
  }
  const api={show,push,action,back,close,refresh,ask,go,toast,photo,layer,
   get state(){return state},get data(){return state.data},get alert(){return alert},get age(){return (performance.now()-started)*.001}};
  const night=nightActions(g,api);
  function stepAway(){inner?.game?.pause(true);inner?.onAway?.()}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stepAway()});
  window.addEventListener('blur',stepAway);
  const air=broadcast(g,api),table=consoleUI(g,api),lens=photography(g,api),finale=showtime(g,api);
  document.addEventListener('click',e=>{
     let b=e.target.closest('[data-act]');
     if(!b||b.disabled||b.hidden||e.defaultPrevented)return;
     action(b.dataset.act,b,e)
  });
  document.addEventListener('fullscreenchange',()=>{html('full',icon(document.fullscreenElement?'expand':'full'));g.queueResize()});
  window.addEventListener('resize',()=>{if(g.panel==='map')table.resize?.()});
  function paused(dt,dirty){
     if(inner)return inner.tick(dt);
     if(g.panel==='photo')return lens.update(dt,dirty);
     if(g.panel==='ending')return finale.update(dt,dirty);
     if(g.panel==='garage'||g.panel==='map'||g.panel==='radio')return table.update(g.panel,dt,dirty);
     return air.update?.(g.panel,dt)===true
  }
  function tick(dt){
     if(ttl>0&&(ttl-=dt)<=0)$('message').hidden=true
  }
  return {...api,get room(){return inner},release(k){inner?.release?.(k)},activate,title,tick,draw:h.draw,sync:h.sync,key:onkey,home(dt){},paused,visibility:h.visibility,
    flash:h.flash,zone:h.zone,banner:h.title,say:h.say,finale:finish,
    get state(){return state},get data(){return state.data},get finaleUI(){return finale},get desk(){return table},get lens(){return lens},get air(){return air}}
}
