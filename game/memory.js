import {slot,trial,newProfile,transientStore} from './edition';
import {pierBook} from './tidePost';
import {collected,programNotes} from './silverbook';
import {gullRecord} from './currentLine';
import {cloudData} from './yunBook';
import {ticketBasket} from './mornorder';
import {ticketBook,journey} from './dinglog';
import {recoverCues,restoreBouquet} from './petalvault';
import {restoreMovie} from './cinevault';
import {honours} from './countergames';
import {dresser} from './fashion';
import {visitSave} from './meetbook';
import {courseSave} from './lessons';
import {roseData} from './rosebook';
import {canPaint} from './airlog';
import {hasCrest} from './nightplay';
import {cupData} from './cupbook';
import {basin,GATE} from './county';
import {homeSave} from './homedata';
import {shelvesFrom,shelves} from './tracery';
import {safeReel} from './silver';
import {restoreEvening} from './afterdark';
import {readyBird} from './birds';
import {available,wraps} from './wraps';
import {parts,honors,colors,riding,rankOf} from './atlas';
import {stages} from './story';
const key='shencheng.07.midnight.2'+slot,backup=key+'.bak',flag='ShenchengFM.2',film=key+'.roll.';
import {showbook} from './stereobook';
import {channels} from './playlist';
import {smallTouch} from './renderQuality';
export const preferences=(phone=false)=>({
   quality:smallTouch(phone)?1:2,season:0,shafts:true,reflection:!phone,outlines:true,bloom:true,streaks:true,shake:true,dynamic:true,crowd:phone?.75:1,
   captions:true,guidance:true,assist:1,clock:0,subtitles:1,ghost:true,music:.61,fx:.77,env:.63,voice:.96,master:.76,channel:'auto',muted:false,
   sensitivity:1,autoLook:true,longCable:false,wallAssist:true,showPrints:true,touch:phone,rumble:true,metric:true,filter:0,brightness:1,showFPS:false,soften:false,large:false,southpaw:false
});
const v0=phone=>({
  version:2,created:Date.now(),saved:0,started:false,cash:380,xp:0,chapter:0,job:0,clear:[],endings:[],lastEnd:0,
  tapes:[],cats:[],photos:[],stars:Array(12).fill(0),moments:Array(12).fill(0),planet:-1,folio:Array(24).fill(0),exposures:Array(24).fill(5000),places:[],rides:[],flips:[],medals:[],channels:[],letters:[],
  yun:cloudData(),early:ticketBasket(),coach17:ticketBook(),ride17:null,bouquet:restoreBouquet(),movie:restoreMovie(),bookmarks:[],tuned:[],lessons:courseSave(),stereo:showbook(),village:visitSave(),wardrobe:dresser(),shops:honours(),guideSlow:true,lead:0,paired:false,rose:roseData(),deckShots:[],league:cupData(),records:{},ghosts:{},lines:Array(shelves).fill(null),history:[],seen:[],deliveries:0,parts:Object.fromEntries(parts.map(p=>[p.id,0])),
  home:homeSave(),evenings:restoreEvening(),buddy:-1,mounted:false,cycling:false,tea:0,breakfast:0,sailing:false,wisp:-1,floatLine:-1,floatMetres:0,stamps:[],landings:[],cabLog:Array(18).fill(null),cabWishes:[],magnolias:[],frontPage:[],owned:[0],theme:0,themes:[0],car:0,paints:Array(12).fill(-1),wraps:[1,0,0,0,0,0,0,0,0,0,0,0],settings:preferences(phone),
  airports:[],aerialShots:[],flyTrip:null,livery:0,crest:0,watchSites:[],tickets:[],busTrip:null,underArches:[],crowns:[],airMarks:[],skyMail:[],mills:[],lanterns:[],yachts:[],canalLines:[],winches:[],lifts:[],bells:[],excursion:null,freeLight:null,loopPilot:null,last:[16.6,30.065,456.9,-.095,0],free:false,
  pier:pierBook(),gull:gullRecord(),silver:programNotes(),sunrun:[0,0,0],tideMarks:[0,0,0],stats:{surfGates:0,surfGold:0,surfTags:0,roll16:0,gold16:0,crest16:0,vanLetters:0,kick77:0,chain77:0,wingSkim:0,wingLift:0,wingCatch:0,wingPerfect:0,flowerWins:0,flowerHits:0,quickLines:0,flowerStreak:0,plume:0,plumeGold:0,plumeRun:0,plumeStreak:0,shotSeconds:0,shotDistance:0,shotBoxes:0,shotCues:0,shotSwap:0,shotBest:0,shotClean:0,cornerBends:0,cornerGold:0,cornerBest:0,liftsOff:0,reseats:0,movingSeat:0,relaySeat:0,carPeak:0,longShots:0,lineGold:0,longDist:0,longRecord:0,swish:0,skim:0,underpass:0,lineWrap:0,lineKick:0,cabDistance:0,cabGuests:0,wallMetres:0,wallBanks:0,wallGold:0,wallArc:0,duet:0,duetAir:0,duetSwaps:0,airMiles:0,touchdowns:0,softLandings:0,aeroRolls:0,airJumps:0,flyTop:0,flyAlt:0,slingLoads:0,planGates:0,filmFrames:0,watchChain:0,watchKOs:0,watchFlash:0,watchThrows:0,watchSlips:0,watchFolds:0,watchHooks:0,watchSaves:0,watchAir:0,busDistance:0,busDrive:0,busCalls:0,passengers:0,docks:0,busJumps:0,relays:0,kiteStars:0,kiteChain:0,arcs:0,archGold:0,turns:0,wheels:0,sprints:0,firsts:0,tows:0,balloon:0,rotor:0,goldwind:0,lake:0,cable:0,canals:0,incense:0,lanternJump:0,floating:0,floats:0,reels:0,perfectReels:0,meals:0,pedal:0,pedalLift:0,pedalSpin:0,served:0,skillet:0,serviceHigh:0,favorites:0,crafted:0,lineWins:0,challenge:0,bow:0,kick:0,goldFork:0,twin:0,sail:0,splash:0,launch:0,soar:0,summit:0,rolls:0,strikes:0,blocks:0,nova:0,units:0,titans:0,waves:0,rush:0,storm:0,rail:0,railChain:0,railFlip:0,seconds:0,drive:0,foot:0,air:0,swing:0,zip:0,float:0,dash:0,wall:0,slam:0,trick:0,combo:0,escape:0,fast:0,drift:0,jump:0,scan:0,shots:0,laps:0,delivery:0,earned:0}
});
const number=(v,a=0,b=999999999,fallback=a)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):fallback;
const integer=(v,a,b,f)=>Math.floor(number(v,a,b,f));
const list=(a,b,allow=x=>true)=>!Array.isArray(a)?[]:[...new Set(a.slice(0,300).filter(x=>Number.isInteger(x)&&x>=0&&x<b&&allow(x)))];
const ids=(a,allowed)=>!Array.isArray(a)?[]:[...new Set(a.slice(0,200).filter(id=>allowed.includes(id)))];
export function cleanProfile(o,phone,activities){
  let p=v0(phone);
  if(!o||o.version!==2||!Array.isArray(o.tapes)||typeof o.settings!=='object'||!o.settings)return null;
  p.yun=cloudData(o.yun);p.pier=pierBook(o.pier);p.gull=gullRecord(o.gull);p.silver=programNotes(o.silver);
  p.early=ticketBasket(o.early);
  p.coach17=ticketBook(o.coach17);
  p.bouquet=restoreBouquet(o.bouquet);p.movie=restoreMovie(o.movie);p.lessons=courseSave(o.lessons);p.guideSlow=o.guideSlow!==false;
  p.wardrobe=dresser(o.wardrobe);p.shops=honours(o.shops);
  p.village=visitSave(o.village);p.stereo=showbook(o.stereo);p.lead=o.lead===1?1:0;p.paired=o.paired===true;
  p.league=cupData(o.league);p.rose=roseData(o.rose);p.deckShots=list(o.deckShots,10);
  p.created=number(o.created,0,9e15,p.created);p.saved=number(o.saved,0,9e15);
  for(let k of ['cash','xp','deliveries'])p[k]=integer(o[k],0,9e8);
  p.started=!!o.started;p.free=!!o.free;
  p.chapter=integer(o.chapter,0,stages.length-1);
  p.job=integer(o.job,0,stages[p.chapter].jobs.length-1);
  for(let [k,n] of Object.entries({cabWishes:18,magnolias:9,frontPage:9,clear:7,airports:14,aerialShots:12,watchSites:20,tickets:42,underArches:4,crowns:16,skyMail:6,airMarks:6,lanterns:7,lifts:3,bells:5,yachts:4,winches:3,mills:20,canalLines:4,stamps:4,landings:20,endings:3,photos:14,places:21,cats:14,tapes:28,flips:3,letters:6,themes:colors.length}))p[k]=list(o[k],n);
  p.frontPage=p.frontPage.filter(i=>p.magnolias.includes(i));
  p.livery=integer(o.livery,0,5,0);
  p.cabLog=p.cabLog.map((_,i)=>{
     const v=o.cabLog?.[i];
     if(!v||!Number.isFinite(v.score)||v.score<40)return null;
     return {meters:integer(v.meters,0,9999999),seconds:number(v.seconds,0,9e6),comfort:integer(v.comfort,0,100),stops:integer(v.stops,0,10),score:integer(v.score,40,100),happy:!!v.happy}
  });
  if(o.flyTrip&&p.free&&!p.last[4]&&Number.isInteger(o.flyTrip.launch)){
      let u=o.flyTrip;p.flyTrip={launch:integer(u.launch,0,14,13),angle:integer(u.angle,0,5,0),landed:!!u.landed,destination:integer(u.destination,-1,14,-1),auto:!!u.auto,clock:number(u.clock,0,5e8,null),cast:number(u.cast,0,1.581),chase:!!u.chase}
  }
  if(o.busTrip&&!p.flyTrip&&p.free){
    const v=o.busTrip;
    if(Number.isInteger(v.line)&&v.line>=0&&v.line<7&&Number.isInteger(v.last)&&v.last>=0&&v.last<6)
      p.busTrip={line:v.line,last:v.last,speed:number(v.speed,0,15.49),progress:number(v.progress,0,.99994),exit:integer(v.exit,-1,5,-1),angle:integer(v.angle,0,5)}
  }
  p.ride17=p.free&&!p.flyTrip&&!p.busTrip?journey(o.ride17):null;
  p.airMarks=[...new Set([...p.airMarks,...p.skyMail])];
  p.stars=p.stars.map((_,i)=>integer(o.stars?.[i],0,100,0));
  p.moments=p.moments.map((_,i)=>p.stars[i]?number(o.moments?.[i],0,9e6,0):0);
  p.planet=Number.isInteger(o.planet)&&p.stars[o.planet]?o.planet:-1;
  p.folio=p.folio.map((_,i)=>integer(o.folio?.[i],0,100,0));
  p.exposures=p.exposures.map((_,i)=>p.folio[i]?integer(o.exposures?.[i],3600,6400,5000):5000);
  p.home=homeSave(p,o.home);
  p.wisp=p.stamps.includes(o.wisp)?o.wisp:-1;
  p.evenings=restoreEvening(o.evenings);
  p.lines=shelvesFrom(o.lines);
  p.lastEnd=integer(o.lastEnd,0,2);
  p.owned=[...new Set([0,...list(o.owned,12,x=>x!==3)])];if(!p.themes.includes(0))p.themes.unshift(0);
  if(p.owned.includes(o.car))p.car=o.car;
  if(p.themes.includes(o.theme))p.theme=o.theme;
  p.paints=p.paints.map((_,i)=>integer(o.paints?.[i],-1,11));
  for(let part of parts)p.parts[part.id]=integer(o.parts?.[part.id],0,3);
  for(let k of Object.keys(p.stats))p.stats[k]=number(o.stats?.[k]);
  p.rides=ids(o.rides,Object.keys(riding));p.channels=ids(o.channels,channels.slice(1,-1));
  p.medals=ids(o.medals,honors.map(h=>h.id));
  for(let [k,v] of Object.entries(p.settings))if(typeof o.settings[k]===typeof v&&typeof v==='boolean')p.settings[k]=o.settings[k];
  for(let [k,a,b,i] of [['master',0,1],['fx',0,1],['music',0,1],['env',0,1],['voice',0,1],['quality',0,3,1],['season',0,3,1],['filter',0,6,1],['crowd',0,1],['brightness',.72,1.38],['sensitivity',.3,2],['assist',0,2,1],['clock',0,6,1],['subtitles',.8,1.4]]){
      p.settings[k]=(i?integer:number)(o.settings[k],a,b,p.settings[k])
  }
  if(channels.includes(o.settings.channel))p.settings.channel=o.settings.channel;
  if(Array.isArray(o.last)&&o.last.length===5&&o.last.every(Number.isFinite))p.last=[number(o.last[0],-502,910),number(o.last[1],-1.6,237),number(o.last[2],-1667,910),number(o.last[3],-500,500),+!!o.last[4]];
  if(p.free&&Array.isArray(o.freeLight)&&o.freeLight.length===3&&o.freeLight.every(Number.isFinite)){
      const [hour,rain,fixed]=o.freeLight;
      if(hour>=0&&hour<24&&rain>=0&&rain<=1&&fixed===p.settings.clock)p.freeLight=[hour,rain,fixed]
  }
  if(p.free&&p.last[4]&&typeof o.loopPilot==='boolean')p.loopPilot=o.loopPilot;
  let tasks=activities.map(q=>q.id);
  p.seen=ids(o.seen,['air','switch','ride','map','tune','talk','gps','motion','rain','focus','light','shop','scan','drift','chase']);
  p.history=ids(o.history,tasks).slice(0,8);
  const entries=group=>Array.isArray(group)?[...new Set(group.slice(0,128).filter(id=>typeof id==='string'&&/^[a-z][a-z0-9]{0,21}$/.test(id)))]:[];
  p.bookmarks=entries(o.bookmarks);p.tuned=entries(o.tuned).slice(0,16);
  for(let act of activities){
     let k=act.id,e=o.records?.[k];if(!e||typeof e!=='object')continue;
     p.records[k]={assist:!!e.assist,value:number(e.value),medal:integer(e.medal,0,3),wins:integer(e.wins,0,99999),elapsed:number(e.elapsed),clean:!!e.clean};
     if(act.kind==='minute'&&e.tape?.version===1){
        const {input,role}=e.tape;
        if(Array.isArray(input)&&input.length&&input.length<=2700&&input.every((q,i)=>Number.isSafeInteger(q)&&q>=0&&q<1658880&&(!i||q>>6>input[i-1]>>6)))
           p.records[k].tape={version:1,role:role===1?1:0,input:input.slice()}
     }
     let g=o.ghosts?.[k];
     if(act.kind==='petal'&&g){
        const clip=safeReel(g,act.count);
        if(clip&&clip.span<179){recoverCues(clip,g.beats);p.ghosts[k]=clip}
     }
     if(act.kind==='swift'&&g){
        const clip=safeReel(g,act.count);
        if(clip&&clip.span<50)p.ghosts[k]=clip
     }
     if((act.group==='wind'||act.group==='orbit')&&g){
        let clip=safeReel(g,act.points.length);
        if(clip&&Math.abs(clip.span-p.records[k].value)<.11)p.ghosts[k]=clip
     }
     if(act.kind==='circuit'&&g&&Array.isArray(g.trace)&&g.trace.length>=8&&g.trace.length<=4300&&g.trace.length%2===0&&g.trace.every(v=>Number.isInteger(v)&&v>=-30000&&v<=100000)){
        let span=number(g.span,1,830);
        p.ghosts[k]={trace:g.trace,dt:number(g.dt,.1,.5,.155),span};
        if(act.rally&&Array.isArray(g.splits)&&g.splits.length>=3&&g.splits.length<=8&&g.splits.every((v,i,a)=>Number.isFinite(v)&&v>0&&v<=span+.05&&(!i||v>a[i-1])))p.ghosts[k].splits=g.splits.slice()
     }
  }
  if(!canPaint(p,p.livery))p.livery=0;
  if(Number.isInteger(o.crest)&&hasCrest(p,o.crest))p.crest=o.crest;
  p.sunrun=p.sunrun.map((_,j)=>integer(o.sunrun?.[j],0,[12,16,21][j],0));
  p.tideMarks=p.tideMarks.map((_,j)=>integer(o.tideMarks?.[j],0,2,0));
  p.stats.vanLetters=integer(o.stats?.vanLetters,0,7,0);
  p.stats.watchFlash=Math.floor(p.stats.watchFlash);
  if(Number.isInteger(o.buddy)&&readyBird(p,o.buddy))p.buddy=o.buddy;
  p.sailing=!!(o.sailing&&p.owned.includes(9)&&p.free&&p.last[4]&&(p.last[2]<GATE?basin(p.last[0],-p.last[2])>=-3.021:p.last[0]>=-145&&p.last[0]<=-19.5));
  p.tea=integer(o.tea,0,2);p.breakfast=number(o.breakfast,0,420);
  p.cycling=!!(p.evenings[2].story.length===3&&p.free&&!p.last[4]&&o.cycling);
  if(!p.cycling&&!p.sailing&&p.free&&!p.last[4]&&!o.mounted&&Number.isInteger(o.floatLine)&&o.floatLine>=0&&o.floatLine<4){
      p.floatLine=o.floatLine;p.floatMetres=number(o.floatMetres,0,2500)
  }
  p.mounted=!!(!p.cycling&&p.buddy>=0&&p.free&&!p.last[4]&&o.mounted);
  let trip=o.excursion;
  if(p.free&&p.floatLine<0&&!p.mounted&&!p.cycling&&!p.last[4]&&trip&&typeof trip.id==='string'&&/^(haitang|ferry10[0-9]|airmail[0-5]|gantry[0-2]|lift[0-5]|fish[0-6]|sloop[0-8]|skiff([0-9]|1[0-4]))$/.test(trip.id)){
      p.excursion={id:trip.id,t:number(trip.t,0,3600000)};
      if(trip.id.startsWith('ferry'))p.excursion.mail=trip.mail===true;
      if(trip.id.startsWith('airmail')&&Number.isFinite(trip.y))p.excursion.y=number(trip.y,55,229)
  }
  p.wraps=p.wraps.map((def,i)=>{let id=integer(o.wraps?.[i],0,wraps.length-1,def);return available(p,id)?id:def});
  return p
}
export function memory(phone,activities,storage){
  let trimmed=false,blocked=false,saving=0,source='none',changed=false,checkTime=0;
  if(storage===undefined&&trial)storage=transientStore();
  if(storage===undefined)try{storage=localStorage}catch{blocked=true}
  const parse=txt=>{try{return cleanProfile(JSON.parse(txt),phone,activities)}catch{return null}};
  let book;
  try{
    book=parse(storage.getItem(key));if(book)source='main';
    else{book=parse(storage.getItem(backup));if(book)source='backup'}
  }catch{blocked=true}
  const save=book||newProfile(v0(phone));
  function persist(force=true){
    changed=true;
    const now=Date.now();if(!force&&now-saving<3000)return true;
    const previous=save.saved;save.saved=now;
    for(let i=0;i<3;i++)try{
       if(i===1)storage.removeItem(backup);
       if(i===2){
           let small={...save,ghosts:{},lines:save.lines.map(l=>l?{...l,rival:undefined,best:l.best?{...l.best,ghost:undefined}:undefined}:null)};
           storage.setItem(key,JSON.stringify(small));saving=now;source='main';changed=false;blocked=false;
           trimmed=true;return true
       }
       if(i===0&&previous&&now-checkTime>15000){
          const txt=storage.getItem(key);if(txt&&parse(txt))storage.setItem(backup,txt);
          checkTime=now
       }
       storage.setItem(key,JSON.stringify(save));trimmed=false;saving=now;source='main';changed=false;blocked=false;return true
    }catch{}
    save.saved=previous;blocked=true;return false
  }
  function mark(){changed=true}
  function add(k,value){
     if(save[k].includes(value))return false;
     save[k].push(value);mark();return true
  }
  function reward(cash=0,xp=0){
     let lv=rankOf(save.xp);
     save.cash+=cash;save.stats.earned+=cash;save.xp+=xp;
     mark();return rankOf(save.xp)>lv
  }
  function unlock(){
    let items=[];
    for(let t of honors)if(!save.medals.includes(t.id)&&t.test(save)){
       add('medals',t.id);reward(130,51);items.push({kind:'medal',id:t.i,name:t.name})
    }
    for(let i=0;i<colors.length;i++){
       let [,price,rule]=colors[i];
       if(!price&&rule?.(save)&&add('themes',i))items.push({kind:'theme',id:i})
    }
    return items
  }
  const localFrames=new Map();
  function poster(i,data){
     if(!Number.isInteger(i)||i<0||i>=49)return null;
     let k=film+i;
     if(data===null&&i>=45){
        localFrames.delete(i);try{storage.removeItem(k);return true}catch{return false}
     }
     if(data){
        if(typeof data!=='string'||data.length>=230000||!/^data:image\/jpeg;base64,[a-z0-9+\/=]+$/i.test(data))return false;
        try{
           storage.setItem(k,data);localFrames.delete(i);return true
        }catch{
           // A player can still print an image or transfer it with a save
           // even in a private window or when the browser quota is full.
           localFrames.set(i,data);return false
        }
     }
     if(localFrames.has(i))return localFrames.get(i);
     try{
        let value=storage.getItem(k);return value&&/^data:image\/jpeg;base64,[a-z0-9+\/=]+$/i.test(value)?value:null
     }catch{return null}
  }
  function dump(){
     const profile={...save},shots={};
     for(let id of [...save.photos,...save.aerialShots.map(i=>i+14),...save.deckShots.map(i=>i+26),...save.magnolias.map(i=>i+36),...collected(save)]){let v=poster(id);if(v)shots[id]=v}
     return JSON.stringify({format:flag,profile,shots})
  }
  function read(text){
     if(!text||text.length>13700000)return null;
     let pack;try{pack=JSON.parse(text)}catch{return null}
     if(pack?.format!==flag)return null;
     const p=cleanProfile(pack.profile,phone,activities);
     if(!p)return null;
     let shots={};
     for(let i of [...p.photos,...p.aerialShots.map(i=>i+14),...p.deckShots.map(i=>i+26),...p.magnolias.map(i=>i+36),...collected(p)]){let v=pack.shots?.[i];if(typeof v==='string'&&v.length<230000&&/^data:image\/jpeg;base64,[a-z0-9+\/=]+$/i.test(v))shots[i]=v}
     return {profile:p,shots}
  }
  function load(pack){
     if(!pack?.profile)return false;
     let old=JSON.stringify(save);try{storage.setItem(backup,old);checkTime=Date.now()}catch{}
     Object.assign(save,pack.profile);
     const success=persist();
     localFrames.clear();
     for(let i=0;i<49;i++){
        try{storage.removeItem(film+i)}catch{}
        if(pack.shots?.[i])poster(i,pack.shots[i])
     }
     return success
  }
  return {save,get unsavedPhotos(){return localFrames.size},get trimmed(){return trimmed},add,reward,unlock,persist,mark,poster,dump,read,load,flush(){if(changed)persist()},
    get dirty(){return changed},get blocked(){return blocked},get source(){return source}}
}
