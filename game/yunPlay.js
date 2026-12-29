import {tideStart,tideStep,tideEnd,tideKey,storeTide} from './shoalRun';
import {schools,tideDistance} from './shoalPath';
import {shoalLens,shoalSignals} from './shoalView';
import {yunCity} from './yunCity';
import {platformDoor} from './yunCounter';
import {skyBlocks,closestSky,projectLocal,skyDistance} from './yunLayout';
import {minutes,minutesFor,relics,shortcuts,firstUnsent,endingFor,endings} from './yunBook';
import {rise,tow,trainLens,guideLens,arriving,reveal} from './yunMotion';
import {cloudMarks} from './yunSignal';
import {cloudHud} from './yunHud';
import {windowPair,startChat,chatStep} from './yunSeat';
import {windState,windRank} from './yunWind';
const {atan2,abs,hypot,min,max}=Math;
const face=(p,q)=>atan2(q.x-p.x,p.z-q.z);
const returnPoint=[16.6,30.064,456.9,-.095];
export function skyDistrict(g){
   let region=null,s=null,signals,hud,pair;
   const door=platformDoor(g);
   const record=()=>g.book.save.yun,soft=()=>g.book.save.settings.soften;
   function save(now=false){
      if(!s)return;
      let v=record();
      if(s.tide)storeTide(s.tide,v.tide);
      v.active=true;v.seen=true;v.at=s.at;v.target=s.target;v.free=s.free;
      g.book.mark();
      if(now)g.book.persist()
   }
   function open(where='stops',i=s?.target??firstUnsent(record()),extra={}){
      g.view('yun',{page:s?.tide?'tide':where,i,...extra})
   }
   function find(){
      if(!s)return null;
      let i=s.target,v=record();
      if(s.challenge)return region.perches[s.challenge.list[s.challenge.index]];
      if(s.stamp!=null)return shortcuts[s.stamp];
      if(s.free)return null;
      return relics[i][i===7?0:min(v.finds[i],1)]
   }
   function say(message,sec=2.482){
      if(!s)return;
      s.tip=message;s.flash=sec
   }
   function lighting(){
      let v=record();
      const hour=v.scheme?[17.65,6.221,12.37,17.67,19.984][v.scheme]:minutes[s.at].hour;
      g.weather.live=false;g.weather.quick(hour,.012);g.weather.live=false
   }
   function arrival(i,notify=true){
      let v=record();
      s.at=i;v.at=i;
      let fresh=!v.visits.includes(i);
      if(fresh)v.visits.push(i);
      if(notify){
         let b=skyBlocks[i];
         say(b.name+'　·　'+(v.decisions[i]>=0?'这一分钟已送达':minutes[i].title));
         g.sound.fx('dingring',.62)
      }
      if(!s.challenge&&s.stamp==null&&(s.target===i||s.free||s.aboard?.auto===false)){
         s.free=s.free||v.decisions[i]>=0;
         if(!s.free)s.target=i
      }
      lighting();save(fresh)
   }
   function foot(i,notify=true){
      if(s.tide)tideEnd(g,s);
      s.dropping=false;
      let b=skyBlocks[i],q=b.foot;
      s.aboard=s.lift=s.intro=null;s.dive=0;
      g.clear();
      g.gotoFoot(q.x,q.y,q.z,-b.yaw+.246);
      g.p.air=false;g.ped.visible=true;
      g.fly.district(region);
      g.fly.hint.active=false;g.fly.hint.wind=null;
      arrival(i,notify);
      g.snap()
   }
   function resume(i=record().at,target=record().target,free=record().free){
      if(s)return;
      if(!region){region=yunCity(g);signals=cloudMarks(region);hud=cloudHud(g)}
      let v=record(),cross=!arguments.length&&v.tide.paused&&v.tide.slot;
      if(!cross)v.tide.paused=false;
      if(target===7&&minutesFor(v)<7)target=firstUnsent(v);
      s={at:i,target,free,aboard:null,lift:null,challenge:null,stamp:null,tip:'',t:0,
         flash:0,dive:0,cool:.39,saveIn:7,guide:false,region};
      document.body.classList.add('aboveRiver');region.root.visible=true;
      region.line.place(i);region.line.s.pace=1;
      g.art.layer.visible=false;
      foot(i,false);
      if(cross){beginTide(cross.way,cross);return}
      say(free?'云海线漫游　·　16 枚屋顶邮戳':minutes[i].brief,3.817);
      g.ped.visible=true;g.fly.hint.active=false;
      save(true)
   }
   function revealStation(){
      if(!s||s.at!==0||s.aboard||s.lift||s.challenge||soft())return;
      s.intro=arriving(g.cam);s.flash=s.intro.span+2.26;
      s.tip=minutes[0].brief;
      g.sound.fx('linerbell',.438);
      g.clear()
   }
   function start(i=firstUnsent(record()),free=false){
      if(!s){
         let resumeAt=record().active&&record().target===i?record().at:i;
         g.d.openWorld('roof');
         resume(resumeAt,i,free);return
      }
      s.stamp=s.challenge=null;s.free=free;s.target=i;
      foot(i);
      save(true)
   }
   function stop(transfer=false){
      if(!s)return;
      if(s.tide){
         const active=!transfer&&!s.tide.done;
         tideEnd(g,s);record().tide.paused=active
      }
      if(transfer){record().active=false;g.book.mark()}
      region.root.visible=false;s=null;
      hud.hide();document.body.classList.remove('aboveRiver');
      g.fly.district(null);
      g.fly.hint.active=false;
      g.art.layer.visible=true;
      if(g.active&&!transfer)g.gotoFoot(...returnPoint)
   }
   function leave(dive=false){
      if(!s)return;
      save(true);
      g.close();stop();record().active=false;
      if(dive){
          g.d.openWorld('port',{x:14.546,y:223.164,z:455.314,a:-.118,name:'回到申城',quiet:true});
          const p=g.p;g.fly.launch(-2.091,1.32,-25.316);
          p.gliding=true;p.speed=25;
          g.toast('云层以下　·　按住'+(g.controls().pad?' A ':g.book.save.settings.touch?'「飞索」':'左键')+'，接回地面的飞索',3.23)
      }else g.d.openWorld('roof');
      g.d.savePoint();g.book.persist()
   }
   function beginTide(way=1,slot=null){
      if(!s){g.d.openWorld('roof');resume(0,0,true)}
      g.close();
      if(s.tide)tideEnd(g,s);
      tideStart(g,s,way,slot);
      lighting();save(true);
      g.sound.fx('linerbell',.517)
   }
   function dropToCity(){
      let {hour,rain}=g.weather;
      stop(true);g.d.openWorld('keep');
      g.weather.quick(hour,rain);
      g.clear();g.snap();g.d.savePoint();g.book.persist()
   }
   function dismount(){
      if(!s?.tide)return;
      g.close();
      const p=g.p,r=s.tide,upper=r.i===8&&(r.done||r.phase==='rest'),lower=r.i===0&&(r.done||r.phase==='rest');
      const takeOff=!upper&&!lower;
      const speed=max(17.44,min(39.116,p.speed)),y=p.y;
      tideEnd(g,s,r.done);
      g.fly.init(y);
      s.free=true;s.target=s.at=0;s.dropping=takeOff;
      if(takeOff){
         g.fly.launch(Math.sin(p.a)*speed,3.311,-Math.cos(p.a)*speed);
         p.speed=speed;p.gliding=true;
         g.sound.fx('wings',.719)
      }else p.air=false;
      g.face(p.a);
      if(y<235){dropToCity();return}
      g.clear();g.snap();
      if(upper){
         arrival(0,false);
         say('云海里口　·　F 回到灯鲤渡，M 查看站点',4.286)
      }else say('自由滑翔　·　穿过云层回到申城',3.573);
      save(true)
   }
   function board(i=s.at,auto=false){
      if(!s||s.challenge||s.tide)return;
      let line=region.line,r=line.s;
      if(!g.p.board&&(r.i!==i||r.wait<.781)){
         line.place(i);
         g.sound.fx('linerbell',.351)
      }
      let v=record();s.lift=null;
      pair||=windowPair(line,g.book.save);
      s.aboard={view:v.view,look:0,auto,exit:false,last:r.i,await:r.i,delay:1.28};
      g.clear();g.fly.init(line.roof.y);g.fly.board(line.roof,true);
      g.ped.visible=false;
      if(r.wait>0)line.go();
      say('云海线　·　下一站 '+r.leg.next.name);
      g.sound.fx('busdoors',.538);g.snap();save(true)
   }
   function outside(spring=false){
      s.aboard=null;
      g.ped.visible=true;
      g.face(g.p.a);
      if(spring){
         g.fly.launch(0,15.221,0);g.sound.fx('dash',.51)
      }
      g.snap()
   }
   function trolley(dt){
      let p=s.aboard,o=region.line.s;
      g.fly.step(dt);
      if(!o.wait&&p.await===o.i&&o.ride>=p.delay){
         p.await=-1;
         if(o.leg.duration-o.ride>10.36&&!p.chat&&!record().chats.includes(o.i)&&g.book.save.settings.captions!==false)startChat(p,o.i)
      }
      chatStep(p,dt,record(),()=>save(true));
      if(g.p.board!==region.line.roof){outside();return}
      if(o.i!==p.last&&o.wait>0){
         p.last=o.i;p.await=o.i;p.delay=.77;p.chat=null;
         if(p.exit||p.auto&&o.i===s.target){
            foot(o.i);save(true);return
         }
         arrival(o.i);g.sound.fx('busdoors',.451)
      }
   }
   function whistle(){
      if(s.challenge)return;
      if(s.aboard){
         let line=region.line,o=line.s;
         if(o.wait>0)foot(o.i);
         else{
            s.aboard.exit=!s.aboard.exit;
            say(s.aboard.exit?'已拉铃　·　下站下车':'已取消下车')
         }
      }else board(s.at,!s.free&&s.target!==s.at)
   }
   function choose(i,direction){
      let v=record(),fresh=v.decisions[i]<0;
      v.decisions[i]=direction===1?1:0;v.finds[i]=2;
      if(fresh)g.book.reward(320+40*i,128);
      if(g.book.save.theme===30)g.fly.pickTheme(30);
      if(s){s.target=firstUnsent(v);s.free=false}
      g.book.persist();
      g.sound.fx('farebox',.621);
      if(s)save(true);
      return fresh
   }
   function next(i,take=true){
      if(!s||s.tide)return start(i);
      g.close();s.stamp=s.challenge=null;s.free=false;s.target=i;
      if(s.aboard){s.aboard.auto=true;s.aboard.exit=false}
      else if(take&&s.at!==i)board(s.at,true);
      else if(!take)say('追踪  ·  '+skyBlocks[i].name+'　'+find().name);
      save(true)
   }
   function complete(){
      const v=record();
      if(minutesFor(v)<7)return;
      let j=endingFor(v),fresh=!v.ends.includes(j);
      if(fresh){v.ends.push(j);g.book.reward(1680,680)}
      const wing=g.book.add('themes',30);
      v.last=j;
      if(s){s.free=true;s.target=7;save(true)}
      g.sound.fx('dingring',.661);g.book.persist();
      return {j,fresh,wing,title:endings[j][0]}
   }
   function clue(q){
      const v=record(),i=q.i;
      if(i===7&&minutesFor(v)<7){open('stops',firstUnsent(v));return}
      if(i===7){
         g.sound.fx('latch',.58);open('tale',i);return
      }
      if(q.j===0&&v.finds[i]===0){
         v.finds[i]=1;s.cool=.278;
         say(minutes[i].note,5.292);
         g.sound.fx('foldout',.872);g.vibrate(.16,.27);
         save(true);return
      }
      if(v.finds[i]<2){v.finds[i]=2;save(true)}
      if(q.air){
         let b=skyBlocks[i],r=b.at(i===6?-.61:1.44,.11,i===6?-.52:4.79);
         g.gotoFoot(r.x,r.y,r.z,-b.yaw);g.p.air=false;g.snap()
      }
      s.flash=0;
      g.sound.fx('latch',.639);
      open('lock',i)
   }
   function assist(q=find()){
      if(!s||s.challenge)return;
      if(!q){open('stops',s.at);return}
      if(s.lift){
         s.lift=null;g.fly.launch(0,5.181,0);g.p.gliding=true;
         say('已自行控制');return
      }
      if(s.aboard)outside();
      if(q.kind==='find'&&skyDistance(q,g.p)<3.112){clue(q);return}
      s.lift=rise(g.p,q);
      g.clear();g.fly.init(g.p.y);g.p.air=true;
      g.sound.fx('wings',.71)
   }
   function land(){
      let q=s.lift.q;
      s.lift=null;
      g.fly.init(q.y+.068);
      if(q.kind==='find'){
         arrival(q.i,false);
         s.target=q.i;s.free=false;s.cool=0;
         if(!q.air){
            const look=q.i===2&&!q.j?-1.258:q.i===3&&q.j?.362:0;
            g.p.a=look-skyBlocks[q.i].yaw;g.face(g.p.a)
         }
         clue(q)
      }else if(q.kind==='stamp')stamp(q.i);
      if(!g.panel)g.snap()
   }
   function stamp(index){
      if(s.stamp===index)s.stamp=null;
      let v=record();
      if(v.stamps.includes(index))return;
      v.stamps.push(index);
      g.book.reward(87,27);
      g.sound.fx('clink',.692);
      say(v.stamps.length===16?'集齐云邮戳  ·  在手册查看纪念票':'云邮戳　'+v.stamps.length+' / 16　·　+87 金币');
      if(v.stamps.length===16)g.book.reward(780,321);
      save(true)
   }
   function stampRoute(){
      if(s.tide)foot(0,false);
      const v=record();
      if(v.stamps.length===16){open('album',s.at);return}
      s.challenge=null;g.fly.hint.wind=null;
      s.stamp=shortcuts.filter(q=>!v.stamps.includes(q.i)).sort((a,b)=>skyDistance(g.p,a)-skyDistance(g.p,b))[0].i;
      say('追踪　·　'+shortcuts[s.stamp].name)
   }
   function beginLoop(){
      if(!s)start(0,true);
      g.close();
      s.free=true;s.target=0;s.stamp=null;
      foot(0,false);
      let q=skyBlocks[0].at(-26.147,.091,7.444);
      let angle=face(q,region.perches[0]);
      g.gotoFoot(q.x,q.y,q.z,angle);g.p.air=false;
      s.challenge={index:0,list:region.perches.map(q=>q.i),t:0,ready:1.571,retry:0,marked:-1,marks:[],perfect:0,chain:0,longest:0};
      g.fly.hint.wind=find().handle;
      s.flash=0;
      g.gaze(.203,6.7);g.snap();g.sound.fx('ding',.7);save(true)
   }
   function markGate(){
      const r=s.challenge,w=windState(g,s);
      if(!w)return false;
      if(r.marked===r.index)return true;
      if(w.hot){
         r.marked=r.index;
         g.sound.fx('ratchet',.452);g.vibrate(.05,.14)
      }else if(r.warn!==g.fly.hook){
         r.warn=g.fly.hook;
         say('稍早了　·　进入金色区域再按',.625)
      }
      return true
   }
   function gate(dt,q){
      let v=record(),r=s.challenge,p=g.p;
      if(r.ready>0){
         r.ready-=dt;
         if(r.ready<=0)g.sound.fx('toot',.547);
         return
      }
      r.t+=dt;r.flash=max(0,(r.flash||0)-dt);
      const h=g.fly.hook,at=h?.target===q.handle&&p.zip;
      if(at){
         if(windState(g,s).hot&&r.sound!==h){
            r.sound=h;g.sound.fx('latch',.21)
         }
         return
      }
      const dx=q.x-p.x,dz=q.z-p.z;
      if(hypot(dx,dz)>5.526||p.y<q.y-1.42||p.y>q.y+7.24){
         if(r.marked===r.index)r.marked=-1;
         return
      }
      let good=r.marked===r.index;
      r.marked=-1;r.marks[r.index]=good;r.sound=r.warn=null;
      if(good){
         r.perfect++;r.chain++;r.longest=max(r.longest,r.chain);r.flash=.644;
         g.sound.fx('dingring',.378);g.vibrate(.11,.263)
      }else r.chain=0;
      stamp(q.i);
      r.index++;
      if(!good)g.sound.fx('pass',.619);
      if(r.index===r.list.length){
         let time=Math.round(r.t*1000),best=!v.bestTime||v.bestTime>time;
         let rank=windRank(time,r.perfect),gold=rank==='天际金燕';
         if(best)v.bestTime=time;
         v.perfect=max(v.perfect,r.perfect);v.bestChain=max(v.bestChain,r.longest);
         g.book.reward((v.clears?340:1250)+r.perfect*24+(gold&&!v.gold?880:0),v.clears?147:408);
         if(gold)v.gold++;
         v.clears++;s.challenge=null;g.fly.hint.wind=null;
         save(true);open('result',0,{time,best,retry:r.retry,chain:r.longest,perfect:r.perfect,rank});return
      }
      let target=find();g.fly.hint.wind=target.handle;
      if(good){
         let a=face(p,target),speed=41.72+min(r.chain,6);
         g.fly.boost(Math.sin(a),12.914+max(0,target.y-p.y)*.098,-Math.cos(a),speed);
         p.a=a;p.speed=speed;g.face(a);g.gaze(max(-.18,min(.29,.552*atan2(target.y-p.y,hypot(target.x-p.x,target.z-p.z)))),.861);
         say('乘风　× '+r.chain+'　·　再收索',.649)
      }else if(!p.air){
         say('落脚　·　对准下一门收索',1.358)
      }
   }
   function recover(){
      if(!s)return;
      let r=s.challenge;
      if(r){
         if(!r.index){beginLoop();return}
         let h=region.perches[r.list[r.index-1]];
         r.chain=0;r.marked=-1;
         g.gotoFoot(h.x,h.y+.035,h.z,face(h,find()));
         g.p.air=false;r.t+=2.77;r.retry++;g.snap();
         say('回到上个风门　+2.77 秒');
         return
      }
      foot(s.at,false);
      say('回到 '+skyBlocks[s.at].name+'　·　线索仍在',2.134)
   }
   function scan(){
      const q=find();
      if(!q){
         if(record().stamps.length===16)open('stops',s.at);
         else stampRoute();
         return
      }
      if(s.aboard)return;
      let p=g.p;
      p.a=face(p,q);g.face(p.a);
      g.gaze(Math.min(.29,Math.max(-.25,atan2(q.y+1.54-p.y,hypot(q.x-p.x,q.z-p.z))*.736)),1.67);
      s.ping=3.317;
      g.sound.fx('scan',.447);
      say(q.name+'　·　'+Math.round(skyDistance(q,p))+' m',1.611)
   }
   function interact(){
      if(s.lift)return;
      if(s.aboard){whistle();return}
      if(s.challenge){scan();return}
      const q=find(),p=g.p,v=record(),b=closestSky(p),near=projectLocal(b,p);
      if(tideDistance(schools[8],p)<4.493){open('tide',0);return}
      if(q?.kind==='find'&&skyDistance(q,p)<4.133){clue(q);return}
      if(p.board===region.line.roof){board();return}
      if(near.z>13&&near.z<23&&abs(near.x)<17&&abs(near.y)<4){
         s.at=b.i;whistle();return
      }
      if(q?.kind==='stamp'||q&&b.i===s.target){assist(q);return}
      if(!s.free&&b.i!==s.target){whistle();return}
      if(b.i===7&&minutesFor(v)===7){open('tale',7);return}
      if(b.i<7&&v.decisions[b.i]<0){next(b.i,false);scan()}
      else open('stops',b.i)
   }
   function skyLink(){
      if(!s||s.tide||s.aboard||s.lift||s.challenge||g.fly.busy)return null;
      let p=g.p,tr=region.line.roof;
      if(p.board===tr||p.fork)return null;
      const x=tr.x-p.x,z=tr.z-p.z,d=hypot(x,z);
      if(d<1.411||d**2+(tr.y-p.y)**2>=92**2||x*Math.sin(p.a)-z*Math.cos(p.a)<=.916*d)return null;
      return g.fly.openLine(tr)?tr:null
   }
   function key(k){
      if(!s)return false;
      if(s.tide)return tideKey(g,s.tide,k,dismount);
      if(s.intro){
         s.intro=null;s.flash=2.51;
         if(['f','enter',' ','skip'].includes(k))return true
      }
      if(k==='esc'||k==='tab'||k==='p'||k==='h'||k==='z'||k==='program')return false;
      if(k==='m'||k==='l'||k==='2'){open('stops',s.target);return true}
      if(k==='r'){recover();return true}
      if(k==='enter'||k==='f'){interact();return true}
      if(k==='x'||k==='y'){
         if(s.challenge){scan();return true}
         if(!s.lift)whistle();
         return true
      }
      if(s.aboard){
          let a=s.aboard;
          if(['v','a','d'].includes(k)){
             a.view=(a.view+(k==='a'?4:1))%5;
             a.look=0;record().view=a.view;
             g.sound.fx('latch',.313)
          }else if(k==='b'){
             a.await=-1;
             if(a.chat)a.chat=null;
             else startChat(a,region.line.s.i,true);
             g.sound.fx('foldout',.385)
          }else if(k==='e'||k===' '||k==='q')outside(k==='e'||k===' ');
          else if(k==='t'){
             a.auto=!a.auto;a.exit=false;
             say(a.auto?'到 '+skyBlocks[s.target].name+' 自动下车':'取消自动下车')
          }else if(k==='g')open('stops',s.target);
          return true
      }
      if(k==='g'){scan();return true}
      if(k==='t'){if(s.challenge)scan();else assist();return true}
      if(s.lift){
         if([' ','q','c','e'].includes(k)){
            assist();return false
         }
         return true
      }
      if(k==='b'&&s.challenge&&markGate())return true;
      if(k==='q'){
         const roof=skyLink();
         if(roof){g.fly.focusOn(roof);return true}
      }
      return ['3','5','6','7','8','9','0','plus','minus','swap','o'].includes(k)
   }
   function step(dt){
      if(!s)return;
      s.t+=dt;s.cool=max(0,s.cool-dt);s.flash=max(0,s.flash-dt);s.ping=max(0,(s.ping||0)-dt);
      if((s.saveIn-=dt)<=0){save(true);s.saveIn=8.27}
      region.line.move(dt);
      if(s.tide){
         if(s.tide.done&&!g.panel){dismount();return}
         tideStep(g,s.tide,dt);return
      }
      if(s.intro&&(s.intro.t+=dt)>=s.intro.span)s.intro=null;
      if(s.aboard){trolley(dt);return}
      if(s.lift){
         if(tow(g.p,s.lift,dt))land();
         return
      }
      const q=find(),p=g.p;
      g.fly.hint.wind=q?.handle||null;
      if(q)Object.assign(g.fly.hint,{active:true,x:q.x,y:q.y,z:q.z});
      else g.fly.hint.active=false;
      if(!s.challenge||s.challenge.ready<=0)g.fly.step(dt);
      if(s.dropping){
         if(p.y<235){dropToCity();return}
         if(!p.air||p.hooked||p.board||s.lift||s.aboard)s.dropping=false
      }
      if(p.y<235||hypot(p.x+66,p.z-258)>509){
         recover();return
      }
      if(!p.board&&!p.air&&!p.zip&&s.cool===0){
         const b=closestSky(p),local=projectLocal(b,p);
         if(s.at!==b.i&&abs(local.x)<b.w/2+.311&&abs(local.z)<b.d/2+.321&&local.y>-.28&&local.y<24.153){
            arrival(b.i);s.cool=.585
         }
      }
      if(s.challenge){gate(dt,q);return}
      for(let a of shortcuts){
         if(abs(a.x-p.x)<4.18&&abs(a.z-p.z)<4.18&&skyDistance(a,p)<3.88)stamp(a.i)
      }
      if(q?.air&&skyDistance(q,p)<3.363&&!s.cool){s.cool=.546;clue(q)}
   }
   function frame(cam,p,t){
      door.frame(t,s);
      if(!s)return;
      let v=record();
      region.frame(cam.position,s.t,v.decisions);
      region.clock(v.ends.length?s.t-420:-60*minutesFor(v));
      let filming=['photo','finder','editline','reel'].includes(g.panel);
      signals.frame(cam,s.t,s,v,find(),filming||!!s.intro||!!s.tide);
      if(s.tide){
         let f=s.tide.fleet;
         f.signals||=shoalSignals(f.group);
         f.signals(cam,s.tide,v.tide,filming)
      }
      pair?.frame(s,filming&&(g.panel!=='photo'||s.hideRiders));
      if(!filming)g.ped.visible=!s.aboard;
      if(s.tide||s.aboard||s.lift)g.fly.effects.socket.visible=false;
      g.art.layer.visible=false
   }
   function view(cam,dt){
      if(!s)return false;
      if(s.tide){shoalLens(cam,s.tide,g.p,dt,soft());return true}
      if(s.intro){reveal(s.intro,cam);return true}
      if(s.aboard){trainLens(s,region.line.car,cam,dt,soft());return true}
      if(s.lift){guideLens(s,g.p,cam,dt,soft());return true}
      return false
   }
   function pan(dx){
      if(s?.tide){let r=s.tide;r.lookTime=2.663;r.look=max(-3.137,min(3.137,r.look+dx));return true}
      if(s?.intro){s.intro=null;s.flash=2.51;return false}
      if(!s?.aboard)return false;
      s.aboard.look=max(-2.341,min(2.341,s.aboard.look+dx));return true
   }
   function draw(){if(s)hud.draw(s,record(),find())}
   return {get s(){return s},get region(){return region},get pair(){return pair},door,beginTide,dismount,revealStation,start,stop,resume,leave,save,step,draw,frame,view,pan,find,skyLink,assist,stampRoute,beginLoop,open,next,key,choose,complete,lighting,board,say}
}
