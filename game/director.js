import {postbag} from './windletters';
import {edition,menuHour} from './edition';
import {takeFerry,voyageSave,postAction,pierAction,postMove} from './wharfRun';
import {firstNote} from './firstnote';
import {premiereNear} from './silverbook';
import {gullSave,saveTow} from './currentLine';
import {aisleRoute,aisle07} from './mornbook';
import {counterAt} from './mornorder';
import {openShift,closeShift,cabPrompt,cabTarget,cabAction,cabImpact,finishShift,cabTick,cabMotion,cabBrake} from './nightshift';
import {directions,cabSteer,resetCabLane} from './cabline';
import {localFriend} from './salute';
import {beginTake,endTake,takeAssist,takeFrame,takeTick,pickup,finishTake} from './cineplay';
import {speedGuide} from './cinedrive';
import {beginBasket,endBasket,basketReady,basketBefore,basketTick,basketAssist} from './basketplay';
import {beginMinute,endMinute,minuteReady,minuteFrame,minuteTick,minuteAssist} from './minuteplay';
import {finishPetal} from './petalvault';
import {beginPetal,endPetal,petalEvent,petalReady,petalFrame,petalTick,petalAssist} from './petalplay';
import {beginSwift,endSwift,swiftEvent,readySwift,swiftFrame,swiftTick} from './swiftplay';
import {beginPainting,endPainting,paintFrame} from './muralmove';
import {drillJob} from './lessons';
import {beginDrill,drillFrame,drillTick,lessonEvent,restartLesson} from './trainer';
import {beginBell,endBell,bellFrame} from './bellrace';
import {skyStart,drawing,mailTick} from './airpost';
import {makeTrial,stepTrial} from './goldcoil';
import {cornerAction} from './streetnotes';
import {cityStops} from './daytrip';
import {followLoop} from './twinloop';
import {receiveLetter} from './lanternair';
import {podiums} from './turbine';
import {domePin} from './observatory';
import {chimes} from './peal';
import {raceFor,isSame} from './tracery';
import {recordFlight} from './silver';
import {initTrial,trialTick,horn} from './regatta';
import {pierOpen} from './foil';
import {landings} from './quays';
import {passage} from './passage';
import {addressPins} from './afterdark';
import {birds,birdCount} from './birds';
import {entry,scoreCup} from './cupbook';
import {through} from './gates';
import {roadPilot} from './roadpilot';
import {stages,cast,letters,finales} from './story';
import {events,byId,point,medalFor,eventPins,dispatch,formatValue,medalNames,categories} from './events';
import {cities,thermals,tapes,cats,photos,ports,stores,riding,legends,foundKey,ranks,rankOf} from './atlas';
import {recover} from './estuary';
import {districtNo,districtTable,minmax,wet,surface,terrace,MINX,MAXX,MINZ,MAXZ} from './topo';
import {weather} from './sky';
import {U} from './look';
import {themes} from './wings';
import {spotArt} from './shopprint';
import {sampleTrack,laneDistance,trackLength,roadNear} from './raceway';
import {street,path,routeRoad,lengthOf,along,navigation} from './routing';
const {PI,abs,hypot,sin,cos,atan2}=Math,clamp=minmax;
const d=(a,b)=>hypot(a.x-b.x,a.z-b.z),turn=(p,q)=>atan2(q.x-p.x,p.z-q.z);
const deg=(a,b)=>atan2(sin(b-a),cos(b-a));
const wrap=a=>atan2(sin(a),cos(a));
const noStory=[null,null,null,null,null,null,null];
const fallback=[
 [null,[-8,.2,165,-.3],[-9,.18,162,0]],
 [null,[161,.15,151,-1.57],[161,.13,151,-3.13],[-205,.15,738,0]],
 [null,[344,.5,-106,1.57],[336,.2,-136,-1.36]],
 [null,[241,16.84,82,1.57],[661,.19,-82,1.57]],
 [null,[574,.1,820,-PI*.5],null],
 [null,null,[-134,136,307,-1.45],[-198.14,116.245,298,1.54]],
 [null,null,[653,47,186,1.87],[686,39.94,212,-2.18]]
];
const requiresCar=j=>j&&(j.move==='car'||['evade','cargo','circuit','leap','drift'].includes(j.kind));
const airborn=j=>j&&(j.move==='air'||j.move==='glide');
const toPoint=v=>({x:v.x,y:v.y||.18,z:v.z});
const isRace=j=>j&&['drift','leap','circuit','evade'].includes(j.kind);
const startView=[16.6,30.064,456.9,-.095],driveStart=[3,.12,459,0];
const nearestTo=(p,items,range=Infinity,fn=()=>true)=>{
   let near=null,r=range;
   for(let o of items)if(fn(o)){
      const l=d(o,p);if(l<r){near=o;r=l}
   }
   return near
};
const short=t=>String(t).padStart(2,'0');
export function director(g){
 const {book,world,race,fly,sound}=g,s=book.save,carGuide=roadPilot(g);let rec=s.stats;
 const visitors=localFriend(g);
 const mills=podiums();
 const base=g.locations||cities(world),pins=[...base,...eventPins,...addressPins,...landings,...chimes,domePin,...mills,...cityStops,...g.transit.pins,...g.tram.pins,...g.calls.pins,...g.plane.pins,...g.rose.pins];
 let run=null,mark=null,step=null,job=null,goal=null,arcs=[],route=[],nav=null,tickRoute=-1,stamp=-1,scan=null,cooldown=0;
 let elapsed=0,updateTimer=0,tapeTimer=0,checkTimer=0,refreshTime=0,assist=0,markersDirty=true,session=0;
 let nudge=0,rush=0,regional=-1,autopilot=null,wind=null,cold=0,windTime=0,rollOut=0,follow=null,lastKick=0;
 let lastSave=0,lastLevel=rankOf(s.xp),lastDrift=0,slideScore=0,slideTime=0,slideWindow=0,slideBoost=1,styleLabel='';
 let lastGate=0,scanTargets=[],stateIndex=0,prior=0,counter=0,serial=0,context=null;
 const note=(msg,dur=2.2)=>g.toast(msg,dur);
 const tone=(name,gain=.76)=>sound.fx(name,gain);
 const pose=()=>({x:g.p.x,z:g.p.z,y:g.y,a:wrap(g.p.a),car:!g.onFoot,model:g.car.style});
 const heroStart=()=>g.gotoFoot(...startView);
 const award=(cash,xp)=>{book.reward(cash,xp);markersDirty=true};
 function syncMarkers(){
   markersDirty=false;
   for(let o of pins){
     const key=foundKey[o.kind];
     o.done=!!(o.kind==='day'&&o.corner!=null&&s.magnolias.includes(o.corner)||o.kind==='liner'&&!o.ship&&s.deckShots.includes(o.i)||o.kind==='hangar'&&s.airports.includes(o.i)||o.kind==='show'&&s.watchSites.includes(o.index)||o.kind==='tram'&&s.coach17.stops.includes(o.index)||o.kind==='bus'&&s.tickets.includes(o.index)||o.kind==='mill'&&s.mills.includes(o.index)||o.kind==='scope'&&s.stars.every(Boolean)||o.kind==='slip'&&s.landings.includes(o.index)||o.kind==='guest'&&s.evenings[o.index].story.length>=3||key&&s[key].includes(o.index)||o.activity&&s.records[o.activity]);
   }
   g.pinUpdate?.(pins)
 }
 function ping(kind,name,body='',detail){
   g.flash({kind,name,body,detail})
 }
 function unlock(){
   let list=book.unlock();
   for(let a of list){
      const th=a.kind==='theme';ping(a.kind,th?themes[a.id][0]:a.name,th?'飞翼与服装已解锁':'成就达成   +130 金币',a.id)
   }
   let lv=rankOf(s.xp);
   if(lv>lastLevel){
      let bonus=150*lv;book.reward(bonus,0);ping('rank',ranks[lv-1],'信使等级 '+lv+'   +'+bonus+' 金币')
   }
   lastLevel=lv;
   if(list.length)book.persist()
 }
 function travelDay(){
    weather.live=false;weather.preset(s.settings.clock,true);
    if(!s.settings.clock){
        if(edition.inherit)weather.quick(menuHour(edition),edition.weather/100);
        else weather.quick(s.clear.length===7?6.17:18.69,s.clear.length===7?.08:.03);
        weather.live=true
    }
 }
 function resetStage(){
    g.firstNote=g.riverPost=null;
    g.yun?.stop();g.streetVisit=null;
    g.sound.stopVoice?.('job');
    g.turns?.reset();g.spring?.reset();
    if(step?.basket)endBasket(g,step.basket);
    if(step?.minute)endMinute(g,step.minute);
    if(step?.petal)endPetal(g,step.petal);
    if(step?.take)endTake(g,step.take);
    if(step?.taxi)closeShift(g,step.taxi);
    visitors.clear();
    g.duo?.reset();
    if(step?.drill){fly.hint.hands=null;g.timeScale=1}
    if(step?.swift)endSwift(g,step.swift);
    if(step?.paint)endPainting(g,step.paint);
    if(step?.bell)endBell(g,step.bell);
    g.calls.reset();g.theatre.stop();g.transit.stop();g.tram.stop();g.plane.stop();
    if(g.pageant.s)g.pageant.stop();
    g.birds.stop();g.storm.hide();g.skyway.stop();g.cycle.stop();carGuide.reset();
    g.lineTrace.reset();g.pace.stop();
    g.resetCops();g.cityLife.signal();race.reset();wind=null;cold=windTime=rollOut=0;
    if(run)run.pending=false;
    step=job=goal=null;follow=null;mark=null;arcs=[];nav=null;route=[];scan=null;scanTargets=[];context=null;
    nudge=0;autopilot=null;lastKick=0;lastGate=0;
    slideWindow=slideTime=slideScore=0;slideBoost=1;
    U.fScan.value.w=-1;U.fEnergy.value=0;U.fEvent.value=0;
    tickRoute=-1;fly.hint.active=false;fly.hint.mail=fly.hint.lookout=fly.hint.spire=fly.hint.trial=null;serial++
 }
 function savePoint(){
    if(step?.drill)return;
    if(!g.active||!g.p)return;
    if(g.yun?.s){g.yun.save();return}
    s.yun.active=false;
    s.gull.at=!run&&g.onFoot?gullSave(g.p.surf,g.p):null;
    s.flyTrip=!run?g.plane.saveFlight():null;
    s.busTrip=!run?g.transit.saveTrip():null;
    s.ride17=!run?g.tram.saveTrip():null;
    s.free=!run;s.mounted=!!g.birds.s&&!g.birds.guest;s.cycling=!!(!run&&g.cycle.s);s.sailing=!!(!run&&!g.onFoot&&g.p.foil&&s.owned.includes(9));
    s.excursion=!run&&g.onFoot&&g.p.board?.ride?{id:g.p.board.id,t:g.time}:null;
    if(!run&&!s.excursion)s.excursion=voyageSave(g);
    if(s.excursion&&g.p.board?.kind==='airmail')s.excursion.y=g.p.board.y;
    s.freeLight=!run&&weather.targetHour<0?[weather.hour,weather.rain,s.settings.clock]:null;
    s.loopPilot=!run&&!g.onFoot&&g.p.deck?.loop?guideOn():null;
    s.floatLine=!run&&g.onFoot&&g.p.board?.vane?g.p.board.index:-1;
    s.floatMetres=s.floatLine>=0?(g.p.board.distance%g.p.board.lane.length+g.p.board.lane.length)%g.p.board.lane.length:0;
    if(!run){
       let p=pose(),x=p.x,z=p.z,y=p.y;
       if(p.car&&!s.sailing){
          let q=street(x,z);
          if(g.p.deck?.loop)y=g.p.deck.y;
          else if(x>=-399&&x< -309&&abs(z+403)<7.134&&y<.827)y=surface(p);
          else if(!g.p.deck||g.p.deck.y<.65){x=q.x;z=q.z;y=z<MINZ?surface(q):.12}
          else if(g.p.deck){x=574;z=820;y=.125;p.a=cos(p.a-g.p.deck.a)>0?-PI/2:PI/2}
       }else if(!p.car&&!s.flyTrip&&wet(x,z)&&y<6&&!s.mounted&&!s.excursion){
          if(z<MINZ){let v=recover(x,z);x=v.x;y=v.y;z=v.z}
          else{x=x<-82?-149:-16;y=.17}
       }
       if([x,y,z,p.a].every(Number.isFinite))s.last=[x,y,z,p.a,+p.car]
    }
    book.mark()
 }
 function init(){
   rec=s.stats;syncMarkers();lastLevel=rankOf(s.xp);
   g.duo?.sync();fly.pickTheme(s.theme)
 }
 function openWorld(style='keep',target){
    const resumeCloud=style==='resume'&&s.yun.active;
    const aboard=style==='keep'&&g.plane.s;
    resetStage();run=null;g.activate();g.close();g.duo?.sync();
    g.timeScale=1;travelDay();let start=style!=='keep';
    if(start){g.homeCars();g.personal()}
    if(style==='drive')g.gotoCar(...driveStart,s.car);
    else if(style==='roof')heroStart();
    else if(style==='resume'){
      let [x,y,z,a,car]=s.last;
      if(s.freeLight&&s.freeLight[2]===s.settings.clock)weather.quick(s.freeLight[0],s.freeLight[1]);
      if(car){
        g.gotoCar(x,y,z,a,s.sailing?9:s.car,undefined,false,s.sailing);
        if(g.p.deck?.loop&&typeof s.loopPilot==='boolean')autopilot=s.loopPilot
      }
      else{g.gotoFoot(x,y,z,a);if(s.gull.at)fly.surfStart(s.gull.at.way,s.gull.at);else if(s.flyTrip)g.plane.resume(s.flyTrip);else if(s.busTrip)g.transit.resume(s.busTrip);else if(s.ride17)g.tram.resume(s.ride17);else if(s.mounted)g.birds.summon(true);else if(s.cycling)g.cycle.summon(true);else if(s.floatLine>=0)g.pageant.resume(s.floatLine,s.floatMetres);else if(s.excursion)hopOn(s.excursion.id,s.excursion.t,s.excursion.y)}
    }else if(style==='port'&&target){
       g.gotoFoot(target.x,target.y,target.z,target.a||0);
       if(!target.quiet)ping('travel',target.name,'已抵达  ·  '+districtTable[districtNo(target)][1])
    }else if(!g.onFoot&&g.car.style!==s.car&&g.car===g.hero)g.personal();
    if(style==='keep'){g.clear();if(aboard)g.plane.keepFlying(aboard)}
    s.started=true;s.free=true;
    const brief=target?.brief&&firstNote(g,style);
    if(!brief&&!s.seen.includes('map')&&style!=='port'){
      g.say(1,'来听听这座城市吧。按 M 选地点，按 G 扫描身边的磁带和小猫。',6.2);
      book.add('seen','map')
    }
    session++;regional=-1;markersDirty=true;
    if(resumeCloud)g.yun.resume();
    refresh(0,true);g.snap();savePoint();book.persist()
 }
 function nextWind(i){
    for(let j=1;j<=mills.length;j++){
       let k=(i+j)%mills.length;
       if(!s.mills.includes(k))return mills[k]
    }
    return null
 }
 function hoverTower(id){
    let e=byId(id);if(e?.kind!=='orbit')return;
    const [x,y,z,a]=e.origin;
    openWorld('port',{x,y,z,a,name:e.target.name});
    weather.live=false;weather.quick(e.hour,e.rain);
    fly.hint.spire=e.index;fly.hint.lookout=e;refresh(0,true);
    savePoint();book.persist()
 }
 function windView(i){
    let m=mills[i],n=mills[(i+1)%mills.length];if(!m)return;
    openWorld('port',{...m,a:turn(m,n)});
    way(m,false);note('按互动键借风飞起，按住飞索追着风轮走。',3.21)
 }
 function hopOn(id,at,height){
    if(/^ferry10[0-9]$/.test(id)){takeFerry(g,+id.slice(-1),!!s.excursion?.mail,at,s.last);return}
    if(id==='haitang'){g.rose.restore(at,s.last);return}
    const m=world.movers.find(o=>o.ride&&o.id===id);
    if(!m)return;
    let base=m.hub||{x:212,z:-823};
    g.gotoFoot(base.x,6,base.z,1.57);
    if(Number.isFinite(at))g.rewind(at);else world.motion(g.time,base.x,base.z);
    if(m.kind==='airmail'&&Number.isFinite(height))m.y=Math.max(m.line.minY,Math.min(m.line.maxY,height));
    g.gotoFoot(m.x,m.y,m.z,m.a);fly.board(m,true);g.face(m.a);
    if(at==null){
       regional=-1;refresh(0,true);g.snap();savePoint();book.persist();
       ping('travel',m.name,'正在搭乘  ·  '+districtTable[districtNo(m)][1]);
       note(m.kind==='gantry'?'站上吊臂货箱，趁上升时按互动键弹射':m.kind==='airmail'?s.skyMail.includes(m.index)?'已收到明信片，调节高度欣赏沿途风景':'调节升降，到达目标高度时松手，稳住气球':m.kind==='lift'?'云间索道  ·  终点可换乘，乘坐 10 秒盖章':m.kind==='sloop'?'湖上观光  ·  乘坐 15 秒收集帆船票，按互动键乘风起跳':m.kind==='skiff'?'随船观景  ·  乘坐 15 秒收集船票':'骑乘鱼灯  ·  按互动键借风飞起',2.48)
    }
 }
 function launchSlip(i){
    const site=landings[i];
    if(!site||!s.owned.includes(9))return;
    s.car=9;openWorld('port',site);g.gotoCar(site.x,.15,site.z,site.a,9);
    refresh(0,true);g.snap();savePoint();book.persist();
    note('沿蓝色灯柱之间的坡道下水',2.3)
 }
 function setCourse(e,i=-1,k=0,cameraMode=''){ 
    if(!e)return;

    resetStage();g.activate();g.close();g.homeCars();g.personal();regional=-1;session++;
    run={e,story:i>=0,i,k,cameraMode,assist:cameraMode==='demo'?1:0,money:0,earned:0,total:0,choice:null,replay:i>=0&&s.clear.includes(i),pending:false,status:'go'};
    g.duo?.sync();
    if(e.jobs[0].kind!=='drill'){s.started=true;s.free=false}
    if(i<0&&!e.dynamic&&!e.custom)s.history=[e.id,...s.history.filter(q=>q!==e.id)].slice(0,8);
    if(e.hour!=null||e.rain!=null||i>=0){
       weather.live=false;weather.quick(e.hour??18.71,e.rain||0)
    }else travelDay();
    enter(true,false);
    if(k===0&&e.intro)g.view('dialog',{run,lines:e.intro,phase:'start',next:()=>g.close()});
    else if(i<0&&k===0&&!e.intro&&!['circuit','drill','swift','take','petal','minute','basket'].includes(e.jobs[0].kind))g.banner(e.name,categories[e.group]);
    book.persist()
 }
 function resumeStory(){
    if(s.clear.length===stages.length)return setCourse(stages[6],6,0);
    const i=clamp(s.chapter,0,6);setCourse(stages[i],i,s.job)
 }
 function chapter(i,continueAt=true){
    i=clamp(i,0,6);
    if(i>0&&!s.clear.includes(i-1)){note('完成上一章后解锁');return}
    let k=continueAt&&i===s.chapter&&!s.clear.includes(i)?s.job:0;
    setCourse(stages[i],i,k)
 }
 function playLine(slot=0,versus=false){
    let e=raceFor(s.lines[slot],slot,versus);
    if(e)setCourse(e)
 }
 function compete(index,k,stage){
    const e=entry(index,k,stage);if(!e)return;
    s.league.index=index;s.league.mode=k;
    setCourse(e)
 }
 function liveStage(i){
   let e=g.calls.at(i);
   if(g.active&&!run){e.hour=weather.hour;e.rain=weather.rain}
   else{e.hour=18.92+.253*(i%11);e.rain=.044+.119*(i%4)}
   setCourse(e)
 }
 function play(id,cameraMode=''){
   let e=id==='daily'?dispatch(s.deliveries):byId(id);
   if(e)setCourse(e,-1,0,e.kind==='take'||e.kind==='petal'||e.kind==='minute'||e.kind==='basket'?cameraMode:'')
 }
 function study(i,demo=false){setCourse(drillJob(i,demo))}
 function retry(help=false,full=false){
   if(step?.drill){g.close();restartLesson(g,help);return}
   if(!run){openWorld('roof');return}
   if(full||!help&&(step?.bell||step?.paint||step?.swift||step?.petal||step?.minute||step?.basket))return setCourse(run.e,run.i);
   run.pending=false;run.status='go';if(help)run.assist=1;
   if(step)run.total=Math.max(0,run.total-step.t);
   g.close();enter(true,true)
 }
 function setSpawn(pos,carMode,model){
   let a=Array.isArray(pos)?pos:[pos.x,pos.y,pos.z,pos.a];
   if(!a||a.some(Number.isNaN))return;
   if(carMode)g.gotoCar(...a,model??s.car);
   else g.gotoFoot(...a)
 }
 function enter(jump=false,again=false){
   const prev=step?.start;
   resetStage();
   const {e,i,k,story}=run;
   job=e.jobs[k];if(!job)return;
   const j=job,kind=j.kind,first=k===0;
   const model=j.model??s.car;
   const seconds=(j.seconds||0)*(run.assist?1.7:1);
   const toCar=requiresCar(j)||j.move==='any';
   let pos=j.origin||null;
   if(kind==='circuit'&&!j.rally)pos=[574,.128,820,-PI/2*(j.dir||1)];
   if(!pos&&jump){
      if(again&&prev)pos=[prev.x,prev.y,prev.z,prev.a];
      else pos=story?fallback[i]?.[k]:null;
   }
   if(pos&&again&&kind==='cargo'&&prev&&!j.origin){
      const parked=street(prev.x,prev.z),next=along(routeRoad(parked,j),21);
      pos=[parked.x,.12,parked.z,turn(parked,next)]
   }
   if(pos)setSpawn(pos,toCar,model);
   else if(jump&&first)setSpawn(e.origin||startView,toCar,model);
   if(!pos&&!jump&&g.onFoot&&g.p.air&&(kind==='signal'||kind==='perch'||kind==='visit'))fly.settle();
   if(kind==='cargo'&&!g.onFoot&&pos){
      const next=along(routeRoad(g.p,j),24);
      if(Math.abs(deg(g.p.a,turn(g.p,next)))>1.29){g.p.a=turn(g.p,next);g.snap()}
   }
   if(kind==='swap')g.park(j.x,j.z,-PI*.5,model,0x228bea);
   if(kind==='ride'&&j.ride==='train')world.rail.sync(g.time,j.x,j.z);
   const wait=!!(j.origin||jump||kind==='circuit'||kind==='cargo'||kind==='evade');
   step={
     id:++stateIndex,t:0,left:seconds,seconds,ready:wait,started:!wait,index:0,success:false,score:0,centers:0,scoreMult:1,
     integrity:j.integrity||0,parkBrake:!g.onFoot&&kind==='visit'&&d(g.p,j)<35,hit:0,heat:0,value:0,ride:0,heard:0,plane:0,ok:false,delay:0,start:pose(),mark:null,
     points:j.points?.map(point)||[],taken:[],elapsed:0,origin:pos||[],startedAt:g.time,delta:0,banner:0,cool:0,pending:false
   };
   if(kind==='take'){beginTake(g,j,step,run.assist,run.cameraMode==='resume');run.cameraMode=''}
   if(kind==='taxi')openShift(g,j,step);
   if(j.marine)initTrial(step,j);
   if(kind==='aviation')g.plane.begin(e,run.assist);
   if(kind==='bus')g.transit.begin(j,step,run.assist);
   if(kind==='drill')beginDrill(g,j,step,j.demo);
   if(kind==='basket')beginBasket(g,j,step,run);
   if(kind==='minute')beginMinute(g,j,step,run);
   if(kind==='petal'){beginPetal(g,j,step,run.assist);step.camera=recordFlight(g)}
   if(kind==='swift'){beginSwift(g,j,step,run.assist);step.camera=recordFlight(g)}
   if(kind==='mural')beginPainting(g,j,step,run.assist);
   if(kind==='bellride')beginBell(g,j,step,run.assist);
   if(kind==='airpass')skyStart(g,j,step,run.assist);
   if(kind==='orbit'){
      fly.hint.spire=j.index;
      fly.hint.trial=makeTrial(j,step,run.assist)
   }
   if((e.group==='wind'||kind==='orbit')&&!story){
      step.camera=recordFlight(g);
      let line=e.custom?s.lines[e.slot]:null;
      let ghost=e.packet!=null?postbag[e.packet].clip:line?e.other?line.rival?.ghost:line.best?.ghost:s.ghosts[e.id];
      if(ghost)step.versus=ghost;
      if(e.other){step.challenger=true;step.mirror=!!line?.rival?.mirror}
   }
   if(story&&j.kind==='evade')g.cityLife.signal(g.p);
   if(kind==='escort')g.pageant.begin(j,step);
   if(kind==='shadow')g.theatre.begin(e);
   if(kind==='storm')g.storm.begin(e);
   if(kind==='rail')g.skyway.start(j.line,true);
   if(kind==='pedal'){
      g.cycle.summon(true,true);
      if(j.index===7)weather.quick(5.28,.06);
   }
   if(kind==='circuit'){
      race.setup(j,s.settings.ghost?s.ghosts[e.id]:null,story);
      g.banner(e.name,j.rally?(race.s.trackDist/1000).toFixed(2)+' km  /  江南公路赛':(j.laps||1)+' 圈  /  东岸速环')
   }
   if(kind==='follow'){
     const trail=j.trail.map(point);
     const len=lengthOf(trail);
     follow={trail,len,x:trail[0].x,y:trail[0].y,z:trail[0].z,a:1.57,offset:0,dir:1}
   }
   if(story&&!run.replay){s.chapter=i;s.job=k;book.persist()}
   if(!story||!first||jump)g.clear();
   if(!again&&j.say)g.say(j.say[0],j.say[1],4.86);
   else if(first&&story)g.banner(short(i+1)+'   '+e.name,e.label);
   if(jump||pos)g.snap();
   refresh(0,true);
   if(kind==='dial')g.view('dial',{job:j,submit:()=>advance()});
   if(kind==='choice')g.view('choice',{select:i=>choose(i)});
   if(again)note(run.assist?'已开启本段辅助':'从本段起点重试',1.51)
 }
 function choose(k){
    if(!run||job?.kind!=='choice')return;
    run.choice=clamp(k,0,2);
    g.finale(run.choice,()=>advance())
 }
 function advance(){
    if(!run||run.pending||step.success)return;
    step.success=true;
    g.clear();g.close();
    if(run.k<run.e.jobs.length-1){
       run.k++;tone('ding',.73);enter();
    }else finish()
 }
 function result(lines,info){
    let finished=()=>g.view('result',{...info,run,step});
    if(lines?.length)g.view('dialog',{run,lines,phase:'end',next:finished});
    else finished()
 }
 function finish(){
   if(!run||run.pending)return;
   const {e,i,story}=run;
   run.pending=true;run.status='win';
   const custom=e.custom?s.lines[e.slot]:null;
   let prev=e.custom?custom?.best:s.records[e.id];
   const first=story?!s.clear.includes(i):!prev;
   let value=e.metric==='time'?Math.max(.001,step.t-(step.credits||0)):e.metric==='points'?Math.floor(step.score):e.metric==='meters'?step.value:0;
   let medal=story?0:medalFor(e,value);
   if(run.assist&&medal>1)medal=1;
   let score=story?0:medal*.145;
   let better=first||!prev||e.metric==='time'&&value<prev.value||e.metric!=='time'&&value>prev.value;
   let newEnd=false,clean=step.basket?step.basket.casts===1&&!step.basket.mistakes:step.take?!step.take.miss&&!step.take.blocks&&!step.take.retries:step.hit===0;
   if(story){
      book.add('clear',i);
      if(i>0)book.add('letters',i-1);
      if(i===4)book.add('owned',8);
      if(i===6){
        s.lastEnd=run.choice??0;newEnd=book.add('endings',s.lastEnd)
      }
      const next=stages.findIndex((_,k)=>!s.clear.includes(k));
      if(next<0){s.chapter=6;s.job=0}
      else if(!run.replay){s.chapter=next;s.job=0}
   }else{
      if(e.order)s.evenings[2].field|=1<<e.index;
      if(e.marine&&e.index<3)s.evenings[1].field|=1<<e.index;
      if(e.kind==='cargo')rec.delivery++;
      if(e.dynamic){if(!e.street)s.deliveries++}
      else if(e.custom){
        step.film=step.camera?.stop(step.t,g.p);
        let keep=!prev||prev.assist&&!run.assist||!!prev.assist===!!run.assist&&better;
        let original=custom&&isSame(custom,{points:[e.origin.slice(0,3),...e.points],width:[28,22,16].indexOf(e.r),fixed:!e.openY});
        if(original){
           custom.best={medal:Math.max(prev?.medal||0,medal),value:keep?value:prev.value,assist:keep?!!run.assist:!!prev.assist,wins:(prev?.wins||0)+1};
           let clip=keep?step.film:prev?.ghost;if(clip)custom.best.ghost=clip;
           rec.lineWins++;
           if(!run.assist&&e.other&&custom.rival?.value>value)rec.challenge++;
           better=keep
        }else better=false
      }else{
        let keep=!prev||prev.assist&&!run.assist||!!prev.assist===!!run.assist&&better;
        if(step.camera){
            step.film=step.camera.stop(step.swift?.t||step.t,g.p);
            if(step.film&&(keep||!s.ghosts[e.id]&&Math.abs((['swift','petal'].includes(e.kind)?value:step.film.span)-prev.value)<.01))s.ghosts[e.id]=step.film
        }
        if(keep&&job.kind==='circuit')s.ghosts[e.id]=race.replay();
        if(e.kind==='storm'&&birdCount(s)===0)s.buddy=e.index;
        s.records[e.id]={medal:Math.max(prev?.medal||0,medal),value:keep?value:prev.value,assist:keep?!!run.assist:!!prev.assist,wins:(prev?.wins||0)+1,elapsed:keep?run.total:prev.elapsed,clean:clean||!!prev?.clean};
        if(step.basket)step.basket.newGold=medal===3&&prev?.medal!==3;
        if(step.minute){
           if(keep&&step.minute.tape.length<2700)s.records[e.id].tape={version:1,role:step.minute.role,input:step.minute.tape.slice()};
           else if(!keep&&prev?.tape)s.records[e.id].tape=prev.tape
        }
        better=keep
      }
   }
   let cash=Math.round(e.reward*(first||newEnd||e.dynamic?1:.44)*(1+score));
   if(e.kind==='cargo'&&clean)cash+=125;
   if(e.marine)cash+=step.centers*55+(e.racers&&step.place===1?210:0);
   if(e.kind==='shadow'&&g.theatre.s){
      const {best,slips,throws,hooks,kills,saved,juggles,uses,perfection,light}=g.theatre.s;
      step.stageSummary={best,slips,throws,hooks,kills,saved,juggles,uses,perfection,light};
      rec.watchKOs+=kills;rec.watchThrows+=throws;rec.watchSlips+=slips;rec.watchFolds+=uses;
      rec.watchHooks+=hooks;rec.watchSaves+=saved;rec.watchAir+=juggles;
      if(e.street){
         rec.watchFlash++;
         step.debut=book.add('watchSites',e.site.index);
         if(step.debut)cash+=265
      }
      cash+=Math.min(380,28*slips+24*throws+22*saved)
   }
   if(e.kind==='aviation'&&g.plane.s?.log){
      let o=g.plane.s.log;
      step.flightResult={time:o.t,par:e.par,gates:o.passed,rolls:o.rolls,need:o.needed,delivered:o.sent,shots:o.shots,precision:o.perfect,
          fine:o.fine,actions:o.flags};
      cash+=o.perfect*42+o.sent*82+o.shots*45
   }
   if(e.kind==='mural')cash+=step.paint.perfect*18+step.paint.best*5;
   if(e.kind==='bellride'){
      let b=step.bell;s.rose.dispatches[e.index]=s.records[e.id]?.value??value;
      s.rose.rings+=b.perfect;cash+=b.petals*23
   }
   if(step.take)cash+=finishTake(g,step,book);
   if(step.petal)cash+=finishPetal(g,step,book,first);
   if(step.taxi)cash+=finishShift(s,step,book);
   if(e.kind==='bus')cash+=step.centers*51;
   if(e.kind==='escort')cash+=step.centers*16;
   if(e.kind==='pedal')cash+=step.centers*32;
   if(e.group==='wind'||e.kind==='orbit')cash+=step.centers*35;
   if(step.cloud){
      rec.relays+=step.points.length;rec.kiteStars+=step.cloud.pure;
      rec.kiteChain=Math.max(rec.kiteChain,step.cloud.best);
      cash+=step.cloud.pure*22
   }
   if(job.kind==='circuit'&&race.s.place===1)cash+=210;
   if(job.rally){
      rec.sprints++;
      if(e.cup){
          step.cup=scoreCup(s,e,value);
          cash+=step.cup.award
      }
      if(race.s.place===1)rec.firsts++;
      rec.tows+=race.s.pulses;
      step.streams=race.s.pulses;step.previous=race.s.previous;step.penalties=race.s.penalties;step.splits=race.s.splits.slice();
      step.bonus=Math.min(step.streams,5)*28;
      cash+=step.bonus
   }
   let xp=Math.round(e.xp*(first?1:.44)*(1+.15*medal));
   award(cash,xp);unlock();book.persist();syncMarkers();g.resetCops();
   tone('ding',1.15);
   let lines=e.end;
   if(i===6)lines=[[1,finales[s.lastEnd].reply],...e.end];
   result(lines,{first,cash,xp,better,medal,value,was:prev&&!!prev.assist===!!run.assist?prev.value:undefined,newEnd,clean,place:race.s.place,laps:job.kind==='circuit'?race.s.lapsTime.slice():[]})
 }
 function fail(reason){
    if(!run||run.pending)return;
    run.pending=true;run.status='lost';g.resetCops();g.clear();
    g.view('fail',{run,step,job,reason})
 }
 function driverAction(type,data=0){
    const stats=rec;
    if(!stats)return;
    switch(type){
      case 'strip':g.vibrate?.(.09,.28);break;
      case 'launch':if(job?.kind==='leap')step.ok=true;break;
      case 'land':
         stats.jump=Math.max(stats.jump,data);
         if(job?.kind==='leap'&&step.ok){
           step.value=Math.max(step.value,data);
           if(step.value>=job.target){step.pending=true}
           else{note('飞出 '+data.toFixed(1)+' 米  ·  按 R 再来一次',2.7);step.ok=false}
         }
         break;
      case 'impact':
        if(!job||step.ready||data<4.42||g.time-step.cool<.8&&step.hit)return;
        step.hit++;step.cool=g.time;
        if(step.taxi)cabImpact(step.taxi,data);
        if(job.kind==='cargo'){
           let damage=Math.min(43,Math.round((4+data*.87)*(g.car.style===5?.67:.99)*(run.assist?.5:1)));
           step.integrity=Math.max(0,step.integrity-damage);
           note('货件受损  −'+damage,1.26)
        }
        if(job.kind==='drift')slideWindow=0;
        break;
      case 'escape':
        stats.escape++;
        if(job?.kind==='evade')step.pending=true;
        else{award(67,23);note('已甩开追踪  +67',1.67)}
        break;
      case 'caught':
        if(run)fail('追踪车包围了你。试试提前加速，在路口换方向。');
        else g.view('caught',{});
        break
    }
 }
 function airAction(kind,value,p){
    if(step?.petal){
       petalEvent(g,step,kind,value);
       if(step.petal.assist||run?.assist)return
    }
    if(step?.swift){
       if(kind==='castOff'&&!step.swift.done)step.camera?.pass(step.t);
       swiftEvent(g,step.swift,kind,value);if(step.swift.assist)return
    }
    if(step?.drill){lessonEvent(g,step.drill,kind,value,p);return}
    if(['swing','zip','dash','slam','trick','wall'].includes(kind))rec[kind]++;
    if(kind==='zip'&&value?.liner&&!run){s.rose.rescues++;sound.fx('linerbell',.68)}
    if(kind==='bow'){
       rec.bow++;if(value.anchor===2)rec.twin++;if(value.peak)rec.goldFork++;
       g.vibrate?.(.127,value.peak?.766:.46)
    }
    if(kind==='coil')g.vibrate?.(value.perfect?.063:.041,value.perfect?.24:.129);
    if(kind==='pointLaunch'){
       rec.plume++;if(value.perfect)rec.plumeGold++;
       rec.plumeRun=Math.max(rec.plumeRun,value.series);
       rec.plumeStreak=Math.max(rec.plumeStreak,value.streak);
       g.vibrate?.(value.perfect?.125:.081,value.perfect?.48:.262);
       unlock()
    }
    if(kind==='wallOn')g.vibrate?.(.042,.126);
    if(kind==='wallTurn'){rec.wallBanks++;g.vibrate?.(.067,.193)}
    if(kind==='wallOut'){
       rec.wallMetres+=value.m;rec.wallArc=Math.max(rec.wallArc,value.m);
       if(value.perfect){
          rec.wallGold++;g.vibrate?.(.118,.527);
          g.burst(p.x,p.y+1.043,p.z,'story')
       }
       if(value.kick)rec.kick++;
       unlock()
    }
    if(kind==='arcPeak')g.vibrate?.(.046,.247);
    if(kind==='arcFoot'){
       if(value>7)rec.lineKick++;
       g.vibrate?.(.083,.29)
    }
    if(kind==='corner')g.vibrate?.(.059,.21);
    if(kind==='castOff'){
       rec.longShots++;rec.longDist+=value.m;
       rec.longRecord=Math.max(rec.longRecord,value.m);
       rec.swish=Math.max(rec.swish,value.passes);
       if(value.wrap)rec.lineWrap++;
       rec.skim+=value.water;
       if(value.peak){
          rec.lineGold++;
          g.burst(p.x,p.y+1.04,p.z,'story');g.vibrate?.(.113,.613)
       }
       unlock()
    }
    if(kind==='surfGate'){
       rec.surfGates++;
       if(value.gold){rec.surfGold++;g.vibrate?.(.094,.576)}
       if(value.tag)rec.surfTags++
    }
    if(kind==='surfFinish'){
       saveTow(s.gull,value);
       if(value.total===4){
          award(120+44*value.perfect,44+24*value.perfect);
          unlock()
       }
       savePoint();book.persist()
    }
    if(kind==='surfExit'){s.gull.at=null;book.persist()}
    if(kind==='underpass'){
       rec.underpass++;
       let first=book.add('underArches',value.i);
       if(first){
          award(191,83);tone('ding',.79);
          note('桥下听潮　·　'+['北浦','江湾','十六铺','南浦'][value.i]+'　'+s.underArches.length+' / 4',1.82);
          g.burst(p.x,p.y+.89,p.z,'story');
          unlock();book.persist()
       }
       g.vibrate?.(.086,first?.547:.318)
    }
    if(kind==='windTick')g.vibrate?.(.056,.197);
    if(kind==='windOn'){
       if(!step?.orbit)fly.hint.spire=null;
       rec.wheels++;g.vibrate?.(.066,.316)
    }
    if(kind==='windLap'){
       rec.turns++;
       if(value.mark>=0&&book.add('crowns',value.mark)){
          award(182,76);tone('ding',.89);
          g.burst(p.x,p.y+1.04,p.z,'story');g.vibrate?.(.114,.516);
          note('环楼印记  ·  '+p.swivel.target.name+'　'+s.crowns.length+' / 16',1.8);
          unlock();book.persist()
       }else if(value.lap<=2)tone('pass',.607)
    }
    if(kind==='turnOut'){
       rec.arcs++;
       if(value.peak){
          rec.archGold++;
          g.burst(p.x,p.y+1.04,p.z,'story');g.vibrate?.(.087,.674)
       }
    }
    if(kind==='tension')g.vibrate?.(.057,.35);
    if(kind==='kick'){rec.kick++;g.vibrate?.(.063,.32)}
    if(kind==='rotor'){
       rec.rotor++;if(value.hot)rec.goldwind++;
       if(book.add('mills',value.index)){
          award(65,28);
          note('风场印记  ·  '+s.mills.length+' / 20'+(value.hot?'　金风弹射':''),1.81)
       }
       if(!run&&mark?.kind==='mill'&&mark.index===value.index)way(nextWind(value.index),false);
       if(value.hot){g.burst(p.x,p.y+1.04,p.z,'story');g.vibrate?.(.129,.574)}
    }
    if(kind==='ride'&&value.kind==='airmail'){
       value.stage=s.skyMail.includes(value.index)?2:s.airMarks.includes(value.index)?1:0
    }
    if(kind==='ride'&&riding[value.kind])book.add('rides',value.kind);
    if(kind==='ride'&&value.kind==='koi'&&book.add('lanterns',value.index))award(60,21);
    if(kind==='trick')book.add('flips',value);
    if(kind==='float')rec.float+=value;
    if(kind==='bank'&&value.score>=620){
       let n=Math.min(90,Math.floor(value.score/64));
       award(n,Math.ceil(n*.49));
       if(!job&&value.score>1230)note('连招入账  +'+n,1.31)
    }
    if(kind==='style'){
       rec.combo=Math.max(rec.combo,value.score);
       if(job?.kind==='combo'&&step&&!step.ready)step.score+=value.amount
    }
    if(kind==='whip'){g.burst(p.x,p.y+1.1,p.z,'story');g.vibrate?.(.136,.48)}
    if(kind==='slam')g.vibrate?.(.13,.51)
 }
 function collect(p,quiet=false){
    if(!p||!foundKey[p.kind])return false;
    let k=foundKey[p.kind];
    if(!book.add(k,p.index))return false;
    let coins=p.kind==='cat'?165:p.kind==='photo'?198:120;
    award(coins,72);syncMarkers();book.persist();
    if(mark?.id===p.id)way(null);
    if(!quiet){
       tone('ding');g.burst(p.x,p.y+.5,p.z,p.kind);
       let label=p.kind==='tape'?'城市磁带':p.kind==='photo'?'明信片':'新朋友';
       ping(p.kind,p.name,label+'   '+short(s[k].length)+' / '+(p.kind==='tape'?28:14)+'    +'+coins,p.index)
    }
    return true
 }
 function closestPhoto(){
    if(job?.kind==='photo'&&d(job,g.p)<=(job.r||29)){
       return photos.find(p=>p.spot===job.spot)||job
    }
    return nearestTo(g.p,photos,29,o=>abs(g.y-o.y)<46)
 }
 function shot(p,good){
   rec.shots++;book.mark();
   if(!p||!good)return false;
   if(p.kind==='magnolia'){
      const first=book.add('magnolias',p.index);
      const headline=p.gold&&book.add('frontPage',p.index);
      if(first||headline){award((first?168:0)+(headline?107:0),first?60:18);syncMarkers();unlock()}
      return first||headline
   }
   collect(p);
   if(job?.kind==='photo'&&p.spot===job.spot){advance();return true}
   return false
 }
 function cat(o){
   tone('meow',.57);
   if(!collect(o))note(o.name+'  ·  '+o.text,3.2);
   else if(!job)g.say(0,o.text,4);
 }
 function emitScan(){
    if(g.p.foil){if(job?.marine)return horn(step,g.p,sound,note);if((g.p.foil.horn||-88)+.659<g.time){g.p.foil.horn=g.time;tone('toot',.739)}return}
    if(g.skyway.s){g.skyway.transfer();return}
    if(cooldown>.06){note('扫描器充能中',.74);return}
    cooldown=!run&&s.breakfast>0&&s.tea===2?.76:1.9;
    scan={...pose(),age:0};
    U.fScan.value.set(scan.x,scan.y+1,scan.z,0);
    tone('scan',.77);g.vibrate?.(.08,.22);rec.scan++;
    const p=g.p,j=job;
    if(j?.kind==='signal'&&d(p,j)<=j.r){
       if(run?.story&&run.i===0)tone('bell',.4);
       g.burst(j.x,j.y||2,j.z,'story');advance();return
    }
    if(j?.kind==='perch'&&g.onFoot&&d(p,j)<=j.r&&abs(g.y-j.y)<10.1){
       g.burst(j.x,j.y+1,j.z,'story');advance();return
    }
    let arr=[];
    if(!run&&g.calls.live)arr.push({...g.calls.live,name:'夜巡 · '+g.calls.current.name,done:false});
    if((j?.kind==='signal'||j?.kind==='perch')&&goal)arr.push({...goal,kind:'story',name:j.title});
    if(j?.kind==='hunt'){
       for(let i=0;i<step.points.length;i++)if(!step.taken.includes(i))arr.push({...step.points[i],name:'未知信号 '+(i+1),kind:'story'})
    }
    for(let o of [...tapes,...cats,...photos,...thermals])if(!o.done&&d(p,o)<(!run&&s.breakfast>0&&s.tea===2?416:208))arr.push(o);
    arr.sort((a,b)=>(a.kind==='story'?0:1)-(b.kind==='story'?0:1)||d(p,a)-d(p,b));
    scanTargets=arr.slice(0,8);
    if(!run&&!mark&&g.pageant.guide())return;
    if(arr.length)note('已扫描到 '+arr.length+' 处回响',1.53);
    else note('这一带很安静  ·  试试另一个街区',1.94);
    if(j?.kind==='perch'||j?.kind==='signal')note(j.kind==='perch'?'靠近顶部光标，再次扫描':'靠近信号源扫描')
 }
 function mover(){
   let p=g.p,j=job,q=null,best=Infinity;
   if(!j||j.kind!=='ride')return null;
   for(let o of world.movers){
      if(o.kind!==j.ride||!Number.isFinite(o.x)||!Number.isFinite(o.y))continue;
      const r=hypot(o.x-p.x,o.z-p.z,(o.y-g.y)*.66)+(o.kind==='wheel'&&o.y<12?31:0);
      if(r<best){q=o;best=r}
   }
   return q
 }
 function snapTarget(t){
   launch();let p=g.p;
   let target={...t};
   if(t.kind==='tape')target.y-=1.44;
   if(t.kind==='cat')target.y-=.034;
   let o={x:t.x,y:target.y+.24,z:t.z,i:0,j:0,block:{x:t.x,z:t.z,w:1.12,d:1.12,h:target.y-.027}};
   p.a=turn(p,t);g.face(p.a);
   fly.focusOn(o);wind=null;cold=1.56
 }
 function arrived(o,r,dy=6.4){return o&&d(o,g.p)<=r&&abs((o.y||0)-g.y)<dy}
 function determine(){
    if(step?.basket||step?.take||step?.minute||step?.petal)return null;
    if(step?.taxi)return cabPrompt(g,step.taxi);
    if(g.spring.active&&g.p.air){
       if(g.spring.active.auto||g.spring.active.age<.267)return null;
       const ride=g.spring.prompt();
       if(ride)return ride
    }
    if(g.plane.s||g.transit.s||g.tram.s||g.theatre.s)return null;
    if(fly.hint.lookout||g.p.swivel||step?.orbit||step?.cloud||step?.bell||step?.paint||step?.swift)return null;
    if(g.pageant.s)return g.pageant.context();
    if(g.cycle.s)return g.cycle.context();
    if(g.birds.s)return null;
    if(g.storm.s)return null;
    if(g.skyway.s)return g.skyway.s.transfer?{fn:'track',label:'换乘 · '+g.skyway.s.transfer.line.data.name}:null;
    const p=g.p,j=job,foot=g.onFoot;
    let tram=null;
    if(!j&&foot&&!run){
       if(g.riverPost||p.board?.kind==='ferry')return pierAction(g);
       const screen=premiereNear(p);
       if(screen!==-1)return {fn:'silver',i:screen,label:'换海报'};
       tram=g.tram.context(p);if(tram&&tram.fn!=='tramzip')return tram;
       if(tram&&p.air&&!p.board&&(!mark||mark.kind==='tram'))return tram
    }
    if(j){
      if(j.marine){
        const q=step.points[step.index];
        if(q?.mark===2&&d(p,q)<38.2&&step.chimed!==step.index)return {fn:'horn',label:'鸣笛应答'};
        if(q?.mark===1&&d(p,q)<Math.max(21.5,p.speed*.57+10)&&!p.foil?.cool&&p.foil)return {fn:'leapWave',key:'e',label:'跃浪收金羽'};
        return null
      }
      if(j.kind==='swap'&&arrived(j,6.38))return {fn:'swap',label:j.action};
      if(j.kind==='visit'&&arrived(j,j.r)&&(!j.foot||foot))return {fn:'visit',label:j.action};
      if(j.kind==='ride'&&foot&&p.board?.kind!==j.ride){
        let m=mover();
        if(m&&d(m,p)<(j.ride==='train'?181:173))return {fn:'ride',label:j.action}
      }
      if(j.kind==='perch'&&foot&&d(p,j)<156){
        if(arrived(j,j.r,10.1))return {fn:'scan',key:'g',label:'接通信号'};
        return {fn:'perch',label:j.action}
      }
      if(j.kind==='signal'&&d(p,j)<j.r)return {fn:'scan',key:'g',label:'扫描信号'};
      if(j.kind==='photo'&&d(p,j)<j.r)return {fn:'photo',key:'p',label:'打开相机'};
      if(!foot&&j.kind==='visit'&&d(p,j)<31)return {fn:'swap',label:'下车取件'};
      if(foot&&j.kind==='cargo')return {fn:'reset',key:'r',label:'回到座驾'};
      if(j.kind==='circuit'&&race.s.off>.38)return {fn:'reset',key:'r',label:'回到赛道'};
      if(j.kind==='ride'&&foot&&p.board?.kind===j.ride)return null
    }
    if(!foot&&(!job||!requiresCar(job)))return {fn:'swap',label:p.foil?'弹射起飞':'下车'};
    if(foot&&!job&&p.board?.liner)return g.rose.point();
    if(foot&&!job&&p.board?.kind==='lift'){
       let lift=p.board;
       let next=lift.line+(lift.progress>.84?1:lift.progress<.16?-1:0);
       if(next!==lift.line){
          let m=nearestTo(p,world.movers,266,o=>o.kind==='lift'&&o.line===next);
          if(m)return {fn:'board',label:'换乘'+m.name,o:m}
       }
       return {fn:'tramjump',label:'离开缆车 · 借风起飞'}
    }
    if(foot&&!job&&p.board?.kind==='airmail')return {fn:'cloudjump',label:'跳出吊篮 · 飞向云海'};
    if(foot&&!job&&p.board?.kind==='gantry')return {fn:'dockjump',label:p.board.vy>1.5?'向上弹射 · 借力加速':'跳离吊臂'};
    if(foot&&!job&&p.board?.kind==='sloop')return {fn:'sailjump',label:'乘风 · 离船起飞'};
    if(foot&&!job&&p.board?.glideHook)return {fn:'fishjump',label:'鱼跃 · 借风起飞'};
    if(foot&&!job&&p.board?.vane&&!s.stamps.includes(p.board.index))return g.pageant.prompt();
    if(foot&&!job&&!p.board){
       if(!g.heat&&g.yun?.door.near(p))return {fn:'cloudpass',label:'剪票 · 云海里'};
       if(mark?.kind==='folks'&&d(mark,p)<6.22&&abs(g.y-mark.y)<3.28&&!p.air)return {fn:'meet',i:mark.index,label:'赴约 · '+mark.name.split(' · ')[1]};
       if(!mark&&g.calls.live&&d(g.calls.live,p)<6.15){
          let offer=g.calls.prompt();if(offer)return offer
       }
       if(mark?.kind==='show'&&d(mark,p)<154){
          let offer=g.calls.prompt();
          if(offer)return offer;
          if(hypot(d(mark,p),g.y-mark.y)>6.63&&!p.zip)return {fn:'item',label:'收索至戏台',o:mark}
       }
       if(!p.zip&&p.z< -510&&p.x<110){
          let k=mark?.kind==='mill'&&d(mark,p)<140?mark:nearestTo(p,mills,26);
          if(k){
              let blade=nearestTo(p,world.movers,182,o=>o.kind==='rotor'&&o.index===k.index&&o.hot);
              if(blade)return {fn:'turbine',label:'借风弹射 · '+k.name,o:blade}
          }
       }
       if(!p.air&&!p.zip&&!g.cycle.s&&!g.birds.s&&!g.plane.s&&!g.transit.s&&!g.skyway.s&&!g.rose.angle){
           const basket=!g.heat&&counterAt(p,mark);
           if(basket)return basket;
           const shop=world.high.entrance(p,mark);
           if(shop&&(!mark||mark.kind==='shop'||d(mark,p)>6.59)&&!g.heat){
              const seat=g.nearest();
              if(!seat||d(p,seat)>3.14||mark?.kind==='shop')return {fn:'shop',o:shop,label:'进店 · '+spotArt[shop.id].title}
           }
           const q=visitors.find();
           if(q){
              const vehicle=g.nearest();
              if(!vehicle||d(p,vehicle)>d(p,q.o)+1.04)return q
           }
       }
       let airfield=g.plane.nearest(p);if(airfield)return airfield;
       if(tram&&!p.board)return tram;
       let bus=g.transit.near(p);if(bus)return bus;
       let bell=nearestTo(p,chimes,6.413,o=>abs(g.y-o.y)<2.66);
       if(bell)return {fn:'chime',label:'敲响'+bell.name+' · '+(s.bells.includes(bell.index)?'重听':'听山手记'),o:bell};
       if(mark?.kind==='record'&&d(mark,p)<14.88&&abs(g.y-mark.y)<3.847)return {fn:'record',label:'举起录音器',o:mark};
       let m=nearestTo(p,addressPins,5.83,o=>abs(g.y-o.y)<3.66);
       if(m)return {fn:'guest',label:'进入'+m.name,o:m};
       if(!job&&foot&&!p.air&&abs(g.y-domePin.y)<3.51&&d(domePin,p)<10.56)return {fn:'scope',label:'进入星河天文台'};
       if(!job&&foot&&!p.air&&abs(g.y-30)<2.41&&hypot(p.x-27.12,p.z-467.632)<3.52)return {fn:'home07',label:'回到江畔公寓'};
       let slip=nearestTo(p,landings,6.85,o=>abs(g.y-o.y)<3.8);
       if(slip)return {fn:'ship',label:s.owned.includes(9)?'驾驶海燕 77':'查看船台',o:slip};
       if(['guest','home07','scope'].includes(mark?.kind)&&d(mark,p)<144)return {fn:'item',label:'收索至'+mark.name,o:mark}
    }
    if(foot){
       let c=nearestTo(p,cats,4.65,o=>abs(g.y-o.y)<3.1);
       if(c)return {fn:'cat',label:'摸摸'+c.name,o:c};
       let v=g.nearest();
       if(v)return {fn:'swap',label:'上车',o:v};
       if(mark&&['cat','tape'].includes(mark.kind)&&d(mark,p)<154&&hypot(d(mark,p),g.y-mark.y)>4.4){
          return {fn:'item',label:'收索至'+(mark.kind==='tape'?'磁带':'小猫'),o:mark}
       }
    }
    if(!job){
       let prompt=g.pageant.prompt()||g.calls.prompt();if(prompt)return prompt;
       let e=nearestTo(p,eventPins,7.4,o=>(!o.theatre||mark?.id===o.id)&&(abs(g.y-o.y)<8||o.y>30&&g.y<4));
       if(e)return {fn:'event',label:e.name,o:e};
       let garage=nearestTo(p,stores,10,o=>abs(g.y-o.y)<8);
       if(garage)return {fn:'garage',label:'走进修车铺'};
       const street=cornerAction(g);
       if(street&&!g.streetVisit&&!closestPhoto())return street;
       let photo=closestPhoto();
       if(photo&&!photo.done)return {fn:'photo',key:'p',label:photo.name};
       if(foot&&!p.board){let ship=g.rose.nearby(p);if(ship)return ship}
       if(foot&&!p.air){
          let n=null,best=55;
          for(let o of world.movers){
             if(o===p.board||!Number.isFinite(o.y))continue;
             let r=hypot(p.x-o.x,p.z-o.z,(g.y-o.y)*.5);
             if(r<best){best=r;n=o}
          }
          if(n?.kind==='rotor')return {fn:'board',label:'借力弹射 · '+n.name.slice(0,5),o:n};
          if(n)return {fn:'board',label:'搭乘'+(riding[n.kind]||legends[n.kind]||n.name),o:n}
       }
    }
    return null
 }
 function interact(){
    if(g.spring.active?.auto||g.spring.active&&g.p.air&&g.spring.active.age<.267)return;
    if(step?.basket||step?.take||step?.minute||step?.petal)return;
    if(step?.taxi)return cabAction(g,step.taxi);
    if(g.pageant.s)return g.pageant.dock();
    if(g.cycle.s)return g.cycle.horn();
    if(g.birds.s)return g.birds.eject();
    if(g.plane.s)return g.plane.key('f');
    if(g.tram.s)return g.tram.key('f');
    if(g.theatre.s)return g.theatre.key('f');
    if(g.storm.s)return g.storm.key('f');
    if(g.skyway.s){g.skyway.transfer();return}
    if(!g.active)return;
    let q=determine(),p=g.p,j=job;
    if(j?.marine)return horn(step,p,sound,note);
    if(!q&&g.birds.available)return g.birds.toggle();
    switch(q?.fn){
       case 'rooftop':g.spring.intercept();break;
       case 'wharf':savePoint();book.persist();g.view('wharf',{i:q.i});break;
       case 'crossPier':postAction(g);break;
       case 'silver':savePoint();book.persist();g.view('silver',{i:q.i});break;
       case 'scale07':
          if(mark?.kind==='market')way(null,false);
          savePoint();book.persist();g.view('market',{stall:q.o.id});break;
       case 'fair07':g.view('market',{field:true});break;
       case 'shop':if(mark?.kind==='shop'&&mark.shop===q.o.key)way(null,false);savePoint();book.persist();g.view('retail',{s:q.o});break;
       case 'chat':g.view('folks',{i:q.i,who:q.o,local:true});break;
       case 'meet':way(null,false);g.view('folks',{i:q.i,court:true});break;
       case 'street':liveStage(q.o.index);break;
       case 'climbHT':g.rose.zip();break;
       case 'seeHT':g.rose.use(q);break;
       case 'fly07':g.plane.start(q.o.i);break;
       case 'trolley':g.tram.enter();break;
       case 'tramzip':g.tram.intercept();break;
       case 'tramstop':g.view('tram',{i:q.o.i});break;
       case 'bus':g.view('depot',{i:q.o.line,stop:q.o.id,local:true});break;
       case 'chime':{
          const o=q.o;
          if(g.time>=o.since&&g.time-o.since<1.42)break;
          o.since=g.time;o.pulse++;
          let first=collect(o,true);
          tone('temple',.934);g.vibrate?.(.211,.509);
          g.burst(o.x,o.y+2.24,o.z,'story');
          const n=s.bells.length;
          if(first)ping('travel',o.name,'听山五记  ·  '+n+' / 5　  +120');
          g.say(1,o.text,8.66);
          if(n===5&&first){unlock();note('已解锁「鹤归」  ·  前往工坊装备飞翼',4.13)}
          else if(first&&!mark)way(chimes.find(a=>!s.bells.includes(a.index)),false);
          break
       }
       case 'ship':if(s.owned.includes(9))launchSlip(q.o.index);else g.view('map',{pin:q.o.id});break;
       case 'scope':if(mark?.id===domePin.id)way(null,false);savePoint();book.persist();g.view('scope');break;
       case 'cloudpass':savePoint();book.persist();g.view('yun');break;
       case 'home07':if(mark?.id==='home07')way(null,false);savePoint();book.persist();g.view('flat');break;
       case 'guest':if(mark?.id===q.o.id)way(null,false);savePoint();book.persist();g.view('lounge',{index:q.o.index});break;
       case 'record':savePoint();book.persist();g.view('ear',{pin:q.o});break;
       case 'visit':
          if(j.cat)cat(nearestTo(j,cats,12));
          advance();break;
       case 'tramjump':if(p.board?.kind==='lift'){fly.boost(sin(p.a),22.3,-cos(p.a),46);fly.score('乘云而起',170)}break;
       case 'turbine':{
          let v=q.o,k=mills[v.index],n=mills[(v.index+1)%mills.length];
          launch();
          if(d(k,p)<35||mark?.kind==='mill'){p.a=turn(k,n);g.face(p.a)}
          fly.focusOn(v);
          break
       }
       case 'cloudjump':if(p.board?.kind==='airmail'){fly.boost(sin(p.a),8.047,-cos(p.a),53.17);fly.score('云端跃出',196)}break;
       case 'dockjump':if(p.board?.kind==='gantry'){
          const lift=p.board.vy>1.5,crane=p.board;
          if(lift&&book.add('winches',crane.index)){
             sound.fx('dingring',.64);award(116,72);
             note(crane.name+'  ·  借力弹射　'+s.winches.length+'/3',2.3);
             g.burst(p.x,p.y+.41,p.z,'story');book.persist()
          }
          fly.boost(sin(p.a),lift?25.36:17.2,-cos(p.a),lift?48.24:41);
          fly.score(lift?'起重弹射':'跃下货箱',lift?201:116)
       }break;
       case 'sailjump':if(p.board?.kind==='sloop'){fly.boost(sin(p.a),25.481,-cos(p.a),45);fly.score('帆影破浪',164)}break;
       case 'fishjump':if(p.board?.glideHook){rec.lanternJump++;fly.boost(sin(p.a),23.53,-cos(p.a),51);fly.score('鱼跃龙门',180)}break;
       case 'salute':g.pageant.celebrate(q.o);break;
       case 'ride':case 'board':{
          let m=q.o||mover();if(m){launch();p.a=turn(p,m);g.face(p.a);fly.focusOn(m)}
          break
       }
       case 'garage':g.view('garage');break;
       case 'event':g.view('event',{id:q.o.activity});break;
       case 'perch':snapTarget(j);break;
       case 'item':snapTarget(q.o);break;
       case 'cat':cat(q.o);break;
       case 'scan':emitScan();break;
       case 'photo':g.photo();break;
       case 'reset':return back();
       default:
        if(j&&requiresCar(j)&&!g.onFoot&&!['cargo'].includes(j.kind)){note('当前挑战需要驾驶车辆');return}
        if(j&&airborn(j)&&g.onFoot){note('这一段需要使用飞索');return}
        if(j?.kind==='swap'&&q?.fn==='swap'&&d(p,j)<7){
           g.gotoCar(j.x,.13,j.z,-PI/2,j.model);advance()
        }else g.swap()
    }
 }
 function back(){
    if(g.plane.s)return g.plane.key('r');
    if(g.pageant.s)return g.pageant.rewind();
    if(g.cycle.s)return g.cycle.rewind();
    if(g.theatre.s||g.storm.s)return retry();
    if(g.skyway.s)return job?.kind==='rail'?retry():g.skyway.toggle();
    let j=job;
    if(step?.take)return pickup(g,step.take,true);
    if(step?.taxi){if(!step.taxi.turning)resetCabLane(g,step.taxi);return}
    if(j?.kind==='minute'||j?.kind==='petal'||j?.kind==='swift'||j?.kind==='mural'||j?.kind==='bellride'||j?.kind==='bus'||j?.kind==='airpass'||j?.kind==='orbit')return retry();
    if(j?.marine){
       let now=step.index;
       if(!now)return retry();
       let s=step.points[now-1],q=step.points[now];
       g.gotoCar(s.x,-.9,s.z,q?turn(s,q):s.a,9,undefined,false,true);
       step.t+=1.5;step.left=Math.max(0,step.left-1.5);
       tickRoute=-1;refresh(0,true);g.snap();
       note('返回上个航标  +1.5 秒',1.461);return
    }
    if(j?.kind==='circuit'){
       if(step.ready)return;
       const v=race.recall(1.5);g.gotoCar(v.x,v.y,v.z,v.a,g.car.style,g.car.color,!j.rally);
       step.t+=1.5;step.left=Math.max(0,step.left-1.5);
       note('回到赛道   +1.5 秒',1.39);return
    }
    if(j?.kind==='leap'||j?.kind==='ride'||j?.kind==='perch'||j?.kind==='lift'||j?.kind==='follow'||j?.kind==='swap'||j?.kind==='hunt'||j?.kind==='visit'||j?.kind==='photo'||airborn(j)){return retry()}
    if(j?.kind==='evade'||j?.kind==='drift')return retry();
    if(j?.kind==='cargo'&&g.onFoot){
       carGuide.reset();const v=g.car;g.gotoCar(v.x,v.groundY??.15,v.z,v.a,v.style,v.color);
       if(!step.ready&&step.hit>=2)note('已回到座驾');return
    }
    if(j?.kind==='route'&&j.move==='car'){
       carGuide.reset();
       const k=step.index,at=k===0?point(j.origin||step.start):step.points[k-1],q=step.points[k]||at;
       const a=turn(at,q);g.gotoCar(at.x,.15,at.z,a,g.car.style,g.car.color);
       note('回到上个光门',1.4);return
    }
    g.restartCar();
    note('回到座驾  ·  按 F 下车',1.61)
 }
 function way(o,announce=true){
   if(run){if(o)note('先退出当前任务，再设置自由导航');return}
   mark=o?{...o,name:o.name||'自定义标记',kind:o.kind||'target'}:null;
   if(g.plane.s&&(!mark||mark.hangar))g.plane.aim(mark);
   if(mark&&announce)note('正在导航  ·  '+mark.name);
   if(!mark)autopilot=null;
   refresh(0,true)
 }
 function rideLegend(k){
    if(!s.endings.includes(k))return;
    openWorld('roof');
    let o=g.festival.jumps[k];if(!o||!Number.isFinite(o.y))return;
    g.gotoFoot(o.x,o.y+.04,o.z,o.a);fly.board(o,true);g.weather.live=false;
    g.weather.quick(k===2?5.78:k===1?21.23:18.97,0);
    g.snap();refresh(0,true);
    tone(k===0?'whale':k===1?'bell':'rail',.65);
    g.say(1,'准备好就起跳吧。也可以按 P 拍一张特别的照片。',4.52)
 }
 function usePort(o){
   if(!o)return;
   openWorld('port',o)
 }
 function drone(dt){
    const f=follow,p=g.p,dist=d(f,p);
    f.offset+=dt*f.dir*clamp(26.6-(dist-21)*.159,6,29);
    if(f.offset>f.len){f.dir=-1;f.offset=f.len}
    if(f.offset<0){f.offset=0;f.dir=1}
    let rem=f.offset;
    for(let i=1;i<f.trail.length;i++){
       let a=f.trail[i-1],b=f.trail[i],len=d(a,b);
       if(rem>len&&i<f.trail.length-1){rem-=len;continue}
       let v=clamp(rem/len,0,1);
       f.x=a.x+(b.x-a.x)*v;f.y=a.y+(b.y-a.y)*v+sin(g.time*3.52)*1.24;
       f.z=a.z+(b.z-a.z)*v;f.a=turn(a,b)+(f.dir===-1?PI:0);break
    }
    const inside=g.onFoot&&hypot(dist,(g.y-f.y)*.52)<job.r*(run.assist?1.65:1);
    step.ok=inside;if(inside)step.heard+=dt;
    if(step.heard>=job.need)advance()
 }
 function ringSound(p){
    lastGate=g.time;
    if(p)g.burst(p.x,p.y,p.z,'story');
    tone('pass',.95);g.vibrate?.(.072,.21)
 }
 function processJob(dt){
   const p=g.p,j=job,o=step;
   if(!j||!o||run.pending)return;
   o.elapsed+=dt;
   if(o.ready){
      let start=motion();
      if(j.kind==='cargo'&&g.onFoot)return;
      if(start)launch();else return
   }
   if(o.pending){advance();return}
   if(g.cycle.s?.delivery)return;
   if(j.kind==='pedal'&&j.index===7)weather.hour=5.28+Math.min(2.45,o.t*.0111);
   if(j.kind==='escort'&&g.pageant.s){
      let a=g.pageant.s;
      o.credits=a.credit-a.timeFine;
      if(a.phase==='finale'){
         if(a.done)advance();
         return
      }
   }
   o.t+=dt;run.total+=dt;
   if(o.take){
      const res=takeTick(g,o,dt);
      if(res==='lost')fail(o.take.fail);else if(res==='done')advance();
      return
   }
   if(o.basket){
      if(basketTick(g,o,dt)==='done')advance();
      return
   }
   if(o.minute){
      const res=minuteTick(g,o);
      if(res==='lost')fail('还差几张铃票。按住空格，金色亮起时松手。');
      else if(res==='done')advance();
      return
   }
   if(o.petal){
      const res=petalTick(g,o,dt);
      if(res==='lost')fail('比赛超时。按 T 开启辅助，或等光圈变金时按空格。');else if(res==='done')advance();
      return
   }
   if(o.swift){
      if(!o.swift.done)o.camera.tick(o.t,p);
      const outcome=swiftTick(g,o,dt);
      if(outcome==='lost')fail(o.swift.error);else if(outcome==='done')advance();
      return
   }
   if(o.taxi){if(cabTick(g,o,dt,guideOn()))advance();return}
   if(o.camera)o.camera.tick(o.t,p);
   if(o.seconds){
       o.left=Math.max(0,o.seconds-o.t+(o.credits||0));
       if(o.left===0){
         if((j.kind==='combo'||j.kind==='drift')&&o.score>=j.target*(run.assist?.6:1))advance();
         else if(j.kind==='bellride')fail('夜航船到了。腾空就可以再次按住飞索，最后用收索落上甲板。');
         else if(j.kind==='airpass')fail('末班纸鸢已经返航。按住双索，等指针进金区再松手。试试辅助连飞。');
         else fail(j.kind==='combo'||j.kind==='drift'?'差一点就够了。再试一次，把动作连起来。':'时间到了。看一眼地图，试试更短的路线。');
         return
       }
   }
   switch(j.kind){
      case 'aviation':{
          let log=g.plane.s?.log;
          if(log){
             o.score=log.score;o.hit=log.deduction;o.centers=log.perfect;o.index=log.k;
             if(log.done){advance();return}
          }
          break
      }
      case 'shadow':{
         const v=g.theatre.s;
         if(!v?.done)break;
         if(!v.won){fail(v.finish==='dark'?'台心的提灯熄灭了。金线出现时，立刻用收索攻击偷火的戏偶。':'灯火耗尽。红线将要合拢时按闪避，或者试试开启辅助。');return}
         advance();return
      }
      case 'mural':{
         const v=o.paint;
         if(v.finished){
            if(v.blocked)fail('画架暂时收起了，重新出发试试。');
            else if(o.score>=j.medals[2])advance();
            else fail('还差 '+(j.medals[2]-o.score)+' 分。跟着色环上下移动，转角金星放大时，点一下飞索。')
         }
         break
      }
      case 'bellride':
         if(o.bell.finished){
            if(o.score>=j.medals[2]||o.bell.assist)advance();
            else fail('还差 '+(j.medals[2]-o.score)+' 分。等指针进金色区再松手，向左右移动收集花印。')
         }
         break;
      case 'airpass':
         if(o.cloud.done)advance();
         break;
      case 'orbit':{
         let verdict=stepTrial(g,j,o,dt,ringSound);
         if(verdict===true)advance();
         else if(verdict)fail(verdict);
         break
      }
      case 'escort':{
        let a=g.pageant.s;
        if(!a){fail('花车离开了路线。请重新起飞。');return}
        o.hit=a.bumps;o.centers=a.perfect;o.lamps=a.caught;o.index=a.index;
        o.dodges=a.dodges;o.chain=a.best;o.reelMiss=a.miss;
        break
      }
      case 'storm':{
        let s=g.storm.s;
        if(!s){fail('中继信号断开。请重新接入。');return}
        o.score=s.points;o.hit=s.taken||0;o.kills=s.kills;o.parries=s.parries;o.chain=s.best;o.round=s.cleared;
        if(s.lost)fail('护甲耗尽。看到警报圈收紧，按 F 反击，或用 Shift 闪避。');
        else if(s.ended)advance();
        break
      }
      case 'rail':{
        let board=g.skyway.s;
        if(!board){fail('已经离开轨道，请重新发车。');return}
        o.score=board.points;o.hit=board.hits;o.centers=board.cleared;o.index=board.cleared+board.hits+board.missed;
        o.railBest=board.best;o.railFlips=board.flips;o.railGates=board.line.phrases.length;
        if(board.done){
           if(o.score>=j.target)advance();
           else fail('还差 '+(j.target-o.score)+' 分。按 T 自动换道，注意红栏跳跃和紫门俯身。')
        }
        break
      }
      case 'pedal':{
        if(!g.cycle.s){fail('老单车已回到出发点，试试重新骑一趟。');return}
        g.cycle.trial(o,q=>{ringSound(q);tickRoute=-1},advance);break
      }
      case 'regatta':{
        trialTick(j,o,p,dt,run.assist,(q,hit)=>{
           ringSound(q);tickRoute=-1;
           if(hit){
              g.art.flare?.(q,g.p,g.time);
              tone(q.mark===1?'bell':'fireworks',q.mark===1?.59:.488)
           }
        },advance,note);
        break
      }
      case 'route':case 'lift':{
        let q=o.points[o.index];if(!q)return;
        if(j.move==='car'&&g.onFoot||airborn(j)&&!g.onFoot)return;
        let r=j.r*(run.assist?1.48:1),dy=abs(g.y-q.y);
        const flyGate=j.kind==='route'&&airborn(j);
        const crossed=flyGate?through(p,j,o,run.assist):d(p,q)<=r&&(j.openY||dy<(j.yBand||r)*(run.assist?1.52:1))?1:0;
        if(crossed){
          if(crossed===2){o.centers++;fly.score('正中光门',106)}
          if(o.camera){
            o.camera.pass(o.t);
            if(o.versus&&s.settings.ghost){
              let last=o.versus.marks[o.index];
              if(last!=null){o.split=o.t-last;o.splitAt=o.t;o.splitId=o.index+1}
            }
          }
          o.index++;ringSound({x:q.x,y:j.openY?g.y+1.3:q.y,z:q.z});tickRoute=-1;
          if(j.relay){U.fEvent.value=o.index*.17;note('桥头信号   '+o.index+' / 4',1.51)}
          if(o.index>=o.points.length){advance();return}
        }
        break
      }
      case 'visit':case 'swap':case 'signal':case 'photo':case 'perch':break;
      case 'hunt':
        for(let a=0;a<o.points.length;a++){
           let q=o.points[a];if(o.taken.includes(a))continue;
           if(d(p,q)<=j.r*(run.assist?1.48:1)&&abs(g.y-q.y)<j.yBand*(run.assist?2:1)){
               o.taken.push(a);ringSound(q);tickRoute=-1;
               scanTargets=scanTargets.filter(pt=>d(pt,q)>1.5);
               note('收集信号   '+o.taken.length+' / '+o.points.length,1.54);
               if(o.taken.length>=o.points.length){advance();return}
           }
        }
        break;
      case 'cargo':
         if(o.integrity<=0){fail('货件损坏了。转弯前稍微减速，给车流留出空间。');return}
         if(!g.onFoot&&arrived(j,j.r,4)){advance();return}
         break;
      case 'ride':
         if(g.onFoot&&p.board?.kind===j.ride){
           let v=p.board;
           o.ride+=dt*hypot(v.vx||0,v.vy||0,v.vz||0);
           if(o.ride>=j.distance){advance();return}
         }
         break;
      case 'follow':drone(dt);break;
      case 'evade':
         if(!o.heat){g.wanted(j.heat);o.heat=j.heat}
         else if(!g.heat&&o.t>.2){advance();return}
         break;
      case 'circuit':
         if(!g.onFoot&&race.step(p,dt,(r,t)=>{
            ringSound();
            if(!j.rally)rec.laps++;
            let gap=r.advantage;
            note('第 '+r.laps+(j.rally?' 段':' 圈')+'   '+r.lapsTime.at(-1).toFixed(2)+' 秒'+(gap==null?'':'   '+(gap>0?'+':'')+gap.toFixed(2)+' s'),1.94)
         })){advance();return}
         if(race.s.off>2.86){back();return}
         break;
      case 'combo':case 'drift':case 'leap':break
   }
 }
 function launch(){
    if(!step?.ready)return;
    step.ready=false;step.started=true;
    if(job?.kind==='circuit'||job?.kind==='evade')g.banner('GO !','起跑')
 }
 function motion(){
    if(g.plane.s)return !!g.plane.s.log?.started;
    if(g.theatre.s)return !g.theatre.s.ready;
    if(g.transit.s)return g.transit.s.started;
    if(step?.take)return step.take.rolling||step.take.assist&&step.take.guide>.49||g.down('w')||g.down('shift');
    if(step?.basket)return basketReady(step.basket);
    if(step?.minute)return minuteReady(step.minute);
    if(step?.petal)return petalReady(step.petal);
    if(step?.swift)return readySwift(g,step.swift);
    if(step?.paint)return step.paint.assist||g.down(' ')||fly.courier.hit(' ')||fly.courier.hit('f')||fly.courier.hit('enter');
    if(step?.bell)return step.bell.assist||g.down(' ')||fly.courier.hit(' ');
    if(job?.kind==='airpass')return drawing(g);
    if(job?.kind==='orbit')return g.down('4')||fly.tappedTurn;
    if(g.storm.s)return g.down(' ')||!g.storm.s.ready;
    return ['1','4','w','s',' ','line','e','q','c','shift','b'].some(k=>g.down(k))||g.onFoot&&fly.tapped||g.p.zip||g.p.hooked||g.p.aim||!!g.p.board||g.onFoot&&g.p.gliding
 }
 function before(dt){
   if(step?.drill)return drillFrame(g,step,dt)
   if(g.plane.s){g.plane.tick(dt);return false}
   if(g.theatre.s){g.theatre.tick(dt);return false}
   if(g.transit.s){g.transit.before(dt);return false}
   if(g.tram.s){g.tram.before(dt);return false}
   const p=g.p,j=job;
   if(fly.hint.lookout){
      if(!g.onFoot||g.birds.s||g.cycle.s||g.skyway.s||motion()){
         fly.hint.lookout=null;
         if(!g.down('4')&&!fly.tappedTurn)fly.hint.spire=null
      }else{
         p.mesh.userData.walk(0,0,g.time);return false
      }
   }
   if(step?.basket){
      wind=null;if(step.ready&&motion())launch();
      return basketBefore(g,step,dt)
   }
   if(step?.minute){
      wind=null;if(step.ready&&motion())launch();
      return minuteFrame(g,step,dt)
   }
   if(step?.petal){
      wind=null;if(step.ready&&motion())launch();
      return petalFrame(g,step,dt)
   }
   if(step?.take){
      wind=null;if(step.ready&&motion())launch();
      return takeFrame(g,step,dt)
   }
   if(step?.swift){
      wind=null;
      if(step.ready&&motion())launch();
      return swiftFrame(g,step,dt)
   }
   if(step?.paint){
      wind=null;
      if(step.ready&&!motion()){fly.courier.show(dt);return false}
      if(step.ready){launch();if(step.paint.assist)run.assist=1;fly.courier.clear()}
      paintFrame(g,step,dt);return false
   }
   if(step?.bell){
      wind=null;
      if(step.ready&&!motion()){p.mesh.userData.walk(0,0,g.time);fly.courier.clear();return false}
      if(step.ready){launch();if(step.bell.assist)run.assist=1}
      bellFrame(g,step,dt);return false
   }
   if(j?.kind==='airpass'){
      wind=null;
      if(step.ready&&!motion()){
         p.mesh.userData.walk(0,0,g.time);return false
      }
      if(step.ready){launch();if(step.cloud.assist)run.assist=1}
      mailTick(g,j,step,dt,ringSound);
      return false
   }
   if(j?.kind==='orbit'){
      wind=null;
      if(step.ready&&!motion()){
         p.mesh.userData.walk(0,0,g.time);return false
      }
      if(step.ready){launch();if(step.orbit.assist)run.assist=1}
      return true
   }
   if(g.pageant.s){
      wind=null;
      if(step?.ready&&motion())launch();
      if(!g.pageant.step(dt))return false
   }
   if(g.cycle.s){
      wind=null;
      if(step?.ready&&motion())launch();
      g.cycle.step(dt);return false
   }
   if(g.birds.s){wind=null;g.birds.step(dt);return false}
   if(g.storm.s){
      wind=null;
      if(step?.ready&&motion())launch();
      g.storm.tick(dt);return false
   }
   if(g.skyway.s){
      wind=null;
      if(step?.ready&&(g.skyway.s.force||motion()))launch();
      g.skyway.step(dt);return false
   }
   if(step?.taxi&&!cabMotion(g,step.taxi))return false;
   if(step?.parkBrake&&(g.onFoot||g.down('s')||g.down('w')||abs(g.p.speed)<.15))step.parkBrake=false;
   if(step?.ready&&motion()&&!(j.kind==='cargo'&&g.onFoot))launch();
   if(g.onFoot){
      if(cold>0)cold-=dt;
      if(!wind&&!p.wallGrip&&cold<=0&&p.shot<=0&&p.hurdle<=0&&!p.zip&&!p.hooked&&!g.down('c')&&(j?.kind==='lift'||p.air&&p.y<(p.z< -341?201:66))){
         let w=nearestTo(p,thermals,7.93,t=>p.y<t.h-9&&p.y<t.y+66);
         if(w&&(j?.kind==='lift'||g.down('e')||p.gliding||p.vy>3&&p.y<w.y+18.7)){
             if(!p.air)fly.launch(0,18,0);
             fly.boost(0,29.2,0,0);
             wind=w;windTime=0;launch();note('上升气流  ·  按空格离开',1.31)
         }
      }
      if(wind){
         let w=wind;windTime+=dt;
         if(p.hooked||p.zip||g.down('c')||g.down(' ')&&windTime>.32||d(p,w)>17||p.y>=w.h-2){
            wind=null;cold=1.61;
            if(!p.hooked&&!p.zip&&!g.down('c')){
               p.vy=11.91;p.vx=sin(p.a)*10;p.vz=-cos(p.a)*10
            }
         }else{
            p.vy=38.6;p.vx=(wind.x-p.x)*2;p.vz=(wind.z-p.z)*2;
            p.x+=(wind.x-p.x)*dt;p.z+=(wind.z-p.z)*dt;
            p.air=true;p.gliding=false
         }
      }
   }else wind=null;
   if(j?.kind==='cargo'&&g.onFoot)return true;
   if(step?.ready&&g.onFoot&&p.y>3){
      if(!motion()){
         p.a+=(+g.down('d')- +g.down('a'))*dt*2.69;
         p.mesh.userData.walk(0,0,g.time);return false
      }
   }
   return true
 }
 // Manual steering takes priority, guided road corners ease the throttle.
 const guideOn=()=>autopilot??(s.settings.assist===2||!!run?.assist);
 function steer(dt,human,speed){
    let assist=s.settings.assist;
    const p=g.p,hard=guideOn();
    if(step?.take)return speedGuide(g,step.take,dt,human);
    if(step?.taxi)return cabSteer(g,step.taxi,dt,human,hard);
    if(job?.kind==='escort'&&g.pageant.s){
       let a=g.pageant.s,b=a.target;
       if(a.phase==='chase'&&!p.zip&&!human&&!p.aim&&!p.fork&&(g.down(' ')||g.down('w'))&&d(p,b)>6){
          let t=turn(p,b),da=deg(p.a,t);
          if(abs(da)<1.81)p.a+=clamp(da,-1.96*dt,1.96*dt)
       }
       return human
    }
    if(job?.marine)return human;
    if(!g.onFoot&&p.deck?.loop){
       p.ringBrake=0;
       if(hard&&!g.down('s')&&!g.down(' '))return followLoop(p,human);
       return human
    }
    if(!g.onFoot&&job?.rally){
       p.ringBrake=0;
       if(!job.spiral&&!g.down('s')&&!g.down(' ')&&(hard||assist&&g.down('w'))&&race.s.off<.17)return race.steer(p,human,hard,s.parts.grip);
       return human
    }
    if(!g.onFoot&&p.style===9&&!job&&pierOpen(p.x,p.z,.12)&&sin(p.a)*(p.x>-82?1:-1)<-.55)return human;
    if(!g.onFoot&&hard&&goal&&job?.kind!=='circuit')return carGuide.steer(dt,human,job,goal,step);
    if(!goal||human||!assist&&!hard||g.down('s')||g.onFoot&&g.p.aim)return human;
    if(g.onFoot){
       const cable=g.down('line')||g.down(' ');
       if(!p.air&&!cable&&!hard)return human;
       if(!hard&&(!job||job.kind!=='route'&&job.kind!=='follow'))return human;
       if(!cable&&!g.down('w')&&!p.gliding)return human;
       let da=deg(p.a,turn(p,goal)),range=d(p,goal);
       if(goal.kind==='market'&&hard&&!p.air&&!p.board&&!cable&&p.y<1.667&&aisle07(p)>=0){
          const head=range<.894?goal.a:turn(p,aisleRoute(p,goal)[1]);
          let turnBy=deg(p.a,head);
          p.a+=clamp(turnBy,-5.627*dt,5.627*dt);
          p.errandPace=clamp((range-.832)*.741,0,1)*clamp(1.17-abs(turnBy)*1.468,0,1);
          return human
       }
       if(job?.kind==='route'&&p.air&&step&&range<86){
          const predicted=Math.min(.305,range/(p.speed+1)*.52);
          let aim=turn({x:p.x+p.vx*predicted,z:p.z+p.vz*predicted},goal);
          let n=step.points[step.index+1];
          if(n){
             let near=clamp((22-range)/16,0,1);
             if(near>0)aim+=deg(aim,turn(p,n))*near*near
          }
          if(Math.abs(da)<1.45)da=deg(p.a,aim)
       }
       if(!hard&&abs(da)>1.24||range<3.52)return human;
       let size=hard?1.73:(job?.guide?1.32:.72);
       p.a+=clamp(da,-size*dt,size*dt);
       return human
    }
    if(speed<1||!g.down('w'))return human;
    if(job?.kind==='circuit'){
       let r=roadNear(p.x,p.z,15);if(!r)return human;
       let sign=race.s.dir;
       let target=sampleTrack(r.s+(9.56+speed*.205)*sign,sign*1.23);
       let da=deg(p.a,turn(p,target));
       if(abs(da)>1.81)return human;
       return clamp(da*(hard?4.5:2.81),hard?-1:-.67,hard?1:.67)
    }
    return human
 }
 function heading(dt){
    if(g.onFoot&&g.p.errandPace!=null)g.p.errandPace=null;
    if(step?.drill||step?.paint||step?.swift||step?.minute||step?.petal||g.transit.s||g.tram.s)return;
    if(job?.kind==='airpass'||job?.kind==='orbit'||g.onFoot&&(g.p.fork||g.p.swivel||g.p.wallGrip))return;
    if(g.onFoot)steer(dt,+g.down('d')- +g.down('a'),g.p.speed)
 }
 function toggleGuide(silent=false){
    if(g.plane.s)return g.plane.pilot();
    if(g.theatre.s)return g.theatre.key('t');
    if(g.transit.s)return g.transit.pilot();
    if(step?.basket)return basketAssist(g,step.basket);
    if(step?.minute)return minuteAssist(g,step.minute);
    if(step?.petal)return petalAssist(g,step.petal);
    if(step?.take)return takeAssist(g,step.take);
    if(step?.swift){retry(!step.swift.assist);return}
    if(step?.paint){
       const v=step.paint;
       v.assist=!v.assist;
       if(v.assist)run.assist=1;
       note(v.assist?'辅助作画　·　最高铜牌':'手动作画　·　上下移动接颜料',1.66);return
    }
    if(step?.bell){
       const b=step.bell;
       b.assist=!b.assist;
       if(b.assist)run.assist=1;
       note(b.assist?'辅助追航　·　最高铜牌':'手动追航　·　进金色区再松手',1.762);return
    }
    if(step?.cloud){
       const s=step.cloud;
       s.assist=!s.assist;
       if(s.assist){s.blocked=false;if(!step.ready)run.assist=1}
       note(s.assist?'已辅助瞄准  ·  按住双索连续起飞，最高铜牌':'已切回手动放索',2.01);return
    }
    if(step?.orbit){
       const s=step.orbit;
       s.assist=!s.assist;
       if(!step.ready&&s.assist)run.assist=1;
       note(s.assist?'辅助开启  ·  只需按住环绕，最高铜牌':'手动环楼',1.94);
       return
    }
    if(g.pageant.s)return g.pageant.toggle();
    if(g.birds.s)return g.birds.input('t');
    if(g.storm.s){g.storm.key('t');return}
    if(g.skyway.s){g.skyway.guide();return}
    if(step?.taxi){
       autopilot=!guideOn();
       if(!silent)note(autopilot?'领航已开  ·  按住 W 自动转向、停车、上下客':'手动驾驶  ·  低速按 F 上下客',2.51);return
    }
    if(!goal&&!g.p.deck?.loop&&!g.cycle.s?.loop){note('先选择一个地图目标');return}
    autopilot=!guideOn();carGuide.reset();
    note(autopilot?(g.onFoot?'领航开启  ·  可随时手动转向':'领航开启  ·  按住油门，入弯辅助减速'):'已关闭领航',2.41)
 }
 function drift(dt){
    let p=g.p,sl=abs(p.slip||0),v=abs(p.speed);
    if(!g.onFoot&&v>5.6&&sl>.177&&!p.jump&&(g.sliding||slideWindow>.91)){
       let meters=dt*v;
       rec.drift+=meters;slideTime+=dt;
       slideBoost=1+Math.min(3,Math.floor(slideTime*1.1))*.55;
       const amount=meters*(1.28+sl*3.42)*slideBoost;
       slideScore+=amount;slideWindow=1.54;
       if(job?.kind==='drift')step.score+=amount;
    }else{
       slideWindow=Math.max(0,slideWindow-dt);
       if(!slideWindow){
          if(slideScore>110){
             let m=Math.min(81,Math.floor(slideScore/16));award(m,Math.round(m*.52))
          }
          slideScore=slideTime=0;slideBoost=1
       }
    }
 }
 function objective(){
    let p=g.p,o=step,j=job,q=null;
    arcs=[];
    if(o?.basket)return o.basket.mode==='free'?{...o.basket.goal,kind:'basket',name:o.basket.v.name}:null;
    if(o?.petal||o?.minute||o?.take)return null;
    if(o?.taxi)return cabTarget(o.taxi);
    if(g.plane.s)return g.plane.s.target||mark;
    if(g.theatre.s||g.skyway.s||g.storm.s)return null;
    if(!j)return mark;
    switch(j.kind){
      case 'escort':q=g.pageant.goal();if(!q)return null;break;
      case 'pedal':case 'regatta':case 'route':case 'lift':
         arcs=o.points.slice(o.index,o.index+4);q=arcs[0];break;
      case 'hunt':
         arcs=o.points.filter((v,i)=>!o.taken.includes(i));q=nearestTo(p,arcs);break;
      case 'minute':case 'petal':case 'swift':case 'drill':case 'bus':case 'mural':case 'bellride':case 'airpass':case 'orbit':case 'drift':case 'combo':case 'evade':case 'dial':case 'choice':return null;
      case 'circuit':q=race.marker();break;
      case 'follow':q=follow;break;
      case 'ride':{
          if(p.board?.kind===j.ride)return null;
          let m=mover();
          q=m&&d(m,p)<260?toPoint(m):j;
          break
      }
      case 'leap':{
         let v=step.start;
         let w=nearestTo(v,world.ramps,150,t=>cos(t.a-v.a)>.9);
         if(w)q={x:w.x,z:w.z,y:w.h*.55};
         break
      }
      default:q=j
    }
    if(!q)return null;
    return {...q,kind:'story',area:j.kind,name:j.title,type:j.kind,r:j.r||q.r||9,isCar:requiresCar(j)}
 }
 function refresh(dt,force=false){
    if(!g.active||g.yun?.s)return;
    if(markersDirty)syncMarkers();
    let old=goal;
    goal=objective();
    if(goal){
       Object.assign(fly.hint,{active:true,x:goal.x,z:goal.z,y:goal.y||4});
       if(force||tickRoute<=0||!old||d(old,goal)>4){
         route=goal.kind==='market'&&g.onFoot?aisleRoute(g.p,goal):step?.taxi?directions(step.taxi,g.p):g.plane.s||job?.kind==='escort'?[g.p,goal]:(job?.marine||job?.kind==='pedal')?[g.p,...arcs]:g.cycle.s?routeRoad(g.p,goal):g.p.foil?passage(g.p,goal):job?.kind==='circuit'?race.route(g.p):job?.kind==='leap'?[g.p,goal]:path(g.p,goal);
         nav=navigation(g.p,goal,route);
         tickRoute=g.onFoot?.062:.108
       }
    }else{nav=null;route=[];fly.hint.active=false}
    if(g.skyway.s){route=g.skyway.s.line.nodes}
    if(!run)g.calls.update(dt,mark,force);
    context=determine();
    visitors.update(mark,context,dt);
    if(scan){
       scan.age+=dt;U.fScan.value.w=scan.age<1.77?scan.age*105:-1;
       if(scan.age>7){scan=null;scanTargets=[]}
    }
 }
 function tick(dt){
    if(step?.drill){drillTick(g,step,dt);return}
    const p=g.p;
    if(g.riverPost)postMove(g,dt);
    tickRoute-=dt;tapeTimer-=dt;cooldown=Math.max(0,cooldown-dt);
    elapsed+=dt;rec.seconds+=dt;
    if(!run&&s.breakfast>0){
       s.breakfast=Math.max(0,s.breakfast-dt);
       if(!s.breakfast)note('早点的效果结束啦',1.56)
       else if(s.tea===0&&g.onFoot&&!g.birds.s&&!g.cycle.s&&!g.skyway.s)p.energy=Math.min(1,p.energy+.60*dt*(p.air?(p.hooked?.244:.18):.41)*(1+.18*s.parts.dash))
    }
    if(p.board?.kind==='lift'){
       rec.cable+=p.board.speed*dt;
       if(p.boardTime>=10&&book.add('lifts',p.board.line)){
          award(111,54);note('云间索道  ·  '+p.board.name+'纪念章　'+s.lifts.length+'/3',2.82);
          book.persist()
       }
    }
    if(p.board?.kind==='airmail'&&!run){
       const balloon=p.board;
       rec.balloon+=balloon.speed*dt;
       if(receiveLetter(balloon,dt)){
          if(balloon.stage===1&&book.add('airMarks',balloon.index)){
             sound.fx('dingring',.62);
             note('收到半封信  ·  再到 '+balloon.line.levels[1]+' 米停稳',2.31)
          }
          if(balloon.stage===2&&book.add('skyMail',balloon.index)){
             award(247,87);
             sound.fx('dingring',.792);
             g.burst(p.x,p.y+.51,p.z,'story');
             ping('photo',balloon.name+' · 云中来信','收藏 → 足迹  /  '+s.skyMail.length+' 张空中明信片');
             note('已收到明信片，按互动键跳出吊篮',2.91)
          }
          savePoint();book.persist()
       }
    }
    if(p.board?.kind==='sloop'){
       rec.lake+=p.board.speed*dt;
       if(p.boardTime>=15&&book.add('yachts',p.board.line)){
          award(115,51);note('湖上来信  ·  '+p.board.name+'帆船票　'+s.yachts.length+'/4',2.95);
          sound.fx('dingring',.764);book.persist()
       }
    }
    if(p.board?.kind==='skiff'){
       rec.canals+=p.board.speed*dt;
       if(p.boardTime>=15&&book.add('canalLines',p.board.line)){
          award(105,51);note('留作纪念  ·  '+p.board.name+'船票　'+s.canalLines.length+'/4',2.81);
          sound.fx('dingring',.764)
       }
    }
    if(p.board?.kind==='koi')rec.incense+=p.board.speed*dt;
    let l=abs(p.speed)*dt;
    if(g.plane.s)rec.airMiles+=l;
    else if(g.tram.aboard)rec.busDistance+=g.tram.p.speed*dt;
    else if(g.transit.s)rec[g.transit.s.manual?'busDrive':'busDistance']+=l;
    else if(g.cycle.s)rec.pedal+=l;
    else if(g.onFoot){if(p.air)rec.air+=l;else rec.foot+=l}
    else{if(p.foil)rec.sail+=l;else rec.drive+=l;rec.fast=Math.max(rec.fast,Math.round(abs(p.speed)*3.6))}
    if(!p.foil&&!g.plane.s&&!g.transit.s&&!g.tram.s)drift(dt);
    if(tapeTimer<=0){
       tapeTimer=.095;
       let r=districtNo(p);if(r!==regional){
          regional=r;
          let fresh=book.add('places',r);
          if(fresh){award(95,35);g.onceDistrict?.(r)}
          if(!job)g.zone?.(r,fresh)
       }
       for(let o of tapes)if(!o.done&&d(p,o)<5.35&&abs(g.y+1.04-o.y)<5.22)collect(o);
       if(mark&&!g.plane.s&&!(g.p.foil&&mark.kind==='slip')&&!['cat','tape','photo','guest','record','home07','scope','mill','show','folks','shop','market'].includes(mark.kind)&&d(p,mark)<7.2){
          note('已抵达  ·  '+mark.name);way(null)
       }
    }
    processJob(dt);
    if((checkTimer-=dt)<=0){
       checkTimer=1.92;let m=sound.song;
       if(m&&sound.enabled&&s.settings.music>0&&s.settings.master>0)book.add('channels',m.id);
       if(!run?.pending)unlock()
    }
    if(elapsed-lastSave>8.1){
       lastSave=elapsed;savePoint();book.persist()
    }
 }
 function exit(){
    if(g.active){savePoint();book.persist()}
    run=null;resetStage();g.duo?.sync()
 }
 function pauseLimits(){
    if(!job)return '';
    return job.kind==='basket'||job.kind==='minute'||job.kind==='petal'||job.kind==='take'||job.kind==='swift'||job.kind==='mural'||job.kind==='bellride'||job.kind==='aviation'||job.kind==='shadow'||job.kind==='bus'||job.kind==='airpass'||job.kind==='orbit'||job.kind==='pedal'||job.kind==='storm'||job.kind==='rail'||job.kind==='combo'||job.kind==='drift'||job.kind==='leap'||job.kind==='circuit'?'score':requiresCar(job)?'drive':''
 }
 function cashout(){
   if(job&&['drift','combo'].includes(job.kind)&&step.score>=job.target*(run.assist?.6:1)){advance();return true}
   return false
 }
 return {visitors,init,openWorld,study,liveStage,hoverTower,windView,playLine,hopOn,launchSlip,resumeStory,chapter,play,compete,advance,retry,exit,interact,way,usePort,rideLegend,savePoint,emitScan,closestPhoto,shot,heading,before,steer,tick,refresh,
    airAction,driverAction,unlock,fail,back,launch,toggleGuide,cashout,resetStage,collect,syncMarkers,choose,
    get run(){return run},get job(){return job},get step(){return step},get goal(){return goal},get arcs(){return arcs},get stage(){return stateIndex},
    get mode(){return run?(run.story?'story':'event'):'free'},get nav(){return nav},get path(){return route},get mark(){return mark},
    get scan(){return scan},get scanItems(){return scanTargets},get scanCool(){return cooldown},get track(){return g.yun?.s?'skymins':g.p?.board?.liner?'rosebay':g.plane.s?(run?.e.music||'aeroplay'):g.transit.s?.line.music||(g.p.board?.kind==='airmail'?'cloudride':g.p.board?.vane?'redwheel':g.cycle.s&&!run?'claypot':g.p.foil?'bluewake':g.birds.s||g.skyway.s&&!g.skyway.s.race?'cloudride':run?.e.music)},get pins(){return pins},
    get drone(){return follow},get context(){return context},get lift(){return wind},get gateTime(){return lastGate},
    get pilot(){return g.plane.s?g.plane.s.auto:g.theatre.s?g.theatre.s.assist:g.transit.s?g.transit.s.assist:step?.basket?step.basket.assist:step?.minute?step.minute.assist:step?.petal?step.petal.assist:step?.take?step.take.assist:step?.swift?step.swift.assist:step?.paint?step.paint.assist:step?.bell?step.bell.assist:step?.cloud?step.cloud.assist:step?.orbit?step.orbit.assist:g.pageant.s?g.pageant.s.assist:g.birds.s?g.birds.s.pilot:g.storm.s?g.storm.s.assist:g.skyway.s?g.skyway.s.assist:guideOn()},get carGuide(){return carGuide},get braking(){return step?.taxi?cabBrake(g,step.taxi):job?.marine||g.p.foil?0:step?.parkBrake?28:g.p.deck?.loop||job?.rally?g.p.ringBrake||0:goal&&guideOn()&&job?.kind!=='circuit'?carGuide.slowing:0},get drift(){return {score:Math.floor(slideScore),factor:slideBoost,wait:slideWindow}}
 }
}
