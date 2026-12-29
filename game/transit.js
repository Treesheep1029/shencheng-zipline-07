import {lines,platforms,sampleCoach,spot,ahead} from './coachline';
import {themes} from './wings';
import {buildCoach} from './trolley';
import {stations} from './station';
import {newService,reserveCoach,ringStop,leaveDock,enterDock,operate,restoreService} from './conductor';
import {coachView,angleName} from './coachcam';
const {cos,sin,min,max,abs,hypot,exp,PI}=Math;
const clamp=(x,a,b)=>min(b,max(a,x));
export function transit(g){
 const save=g.book.save,stands=stations(g),camera=coachView(g);
 const pins=platforms.map(q=>({id:'stop'+q.key,kind:'bus',index:q.key,x:q.door.x,y:.134,z:q.door.z,line:q.line,stop:q.id,
   onlyMap:true,detail:true,name:lines[q.line].number+'  ·  '+q.name,tone:lines[q.line].color,tag:lines[q.line].name}));
 let fleet=lines.map(line=>newService(line,line.index%6));
 let s=null,cabin=null,hide=false,priority=new Map(),cars=[],first=0;
 function draw(v,show,near,seat=0){
    if(!show&&!v.body)return;
    if(!v.body){v.body=buildCoach(v.line);g.scene.add(v.body.root)}
    v.body.root.visible=show;
    if(show)v.body.draw(v,g.time,v.player,near,seat,themes[save.theme]||themes[0],v.player&&hide,save.lead,save.wardrobe.worn[save.lead])
 }
 function stop(place=true){
    if(!s)return;
    let v=s;
    if(v.manual&&place){
       let q=v.dock||v.line.stops[v.last];
       g.p.x=q.door.x;g.p.z=q.door.z;g.p.y=.126;g.p.a=q.a;
       g.p.air=false;g.p.speed=0;g.p.vx=g.p.vz=g.p.vy=0;g.face(q.a)
    }
    cabin?.stop();cabin=null;
    v.player=false;v.assist=false;v.manual=false;v.started=true;
    if(!v.dock&&v.left<-.001)enterDock(v);
    g.ped.visible=g.onFoot;
    s=null;hide=false;first=0;g.visual.cabin=0
 }
 function change(i,id,manual=false,tier=0,opt={}){
   if(s)stop(false);
   let old=fleet[i],v=newService(lines[i],id,true,manual,tier);
   old.body?.root&&(old.body.root.visible=false);
   v.body=old.body;fleet[i]=v;s=v;
   Object.assign(v,{look:0,elev:0,holdLook:0,angle:opt?.angle??(manual?1:0),viewReset:true,exit:opt?.exit??-1,
       intro:manual?4.6:2.819,peek:0,assist:!!opt?.assist,open:0,departure:0,tag:null,cut:0,shout:0});
   if(opt?.progress>0){restoreService(v,opt);v.speed=clamp(opt.speed||0,0,15.49)}
   g.ped.visible=false;
   cabin=g.sound.pickup('coachair',true);
   g.sound.fx('farebox',.89);
   ridePose();g.d?.refresh(0,true)
 }
 const reserve=v=>reserveCoach(priority,v);
 function city(dt,p,t,menu,show){
    priority.clear();priority.aboard=!!s;cars.length=0;
    let player=s,free=!menu&&(!g.d?.job||player),live=!!free;
    for(let v of fleet){
       if(v===player){reserve(v);continue}
       const d=hypot(v.x-p.x,v.z-p.z);
       let visible=live&&d<176;
       if(visible||v.body)draw(v,visible,d<34);
       if(!live)continue;
       let front=0,blocked=false;
       v.tramWait=g.tram.hold(v);
       if(!player&&!g.tram.aboard&&d<34&&g.y-v.y<3.88){
          const dx=p.x-v.x,dz=p.z-v.z;
          front=sin(v.a)*dx-cos(v.a)*dz;
          const side=abs(cos(v.a)*dx+sin(v.a)*dz);
          blocked=front>0&&side<(g.onFoot?1.694:2.461)&&front<max(0,v.speed*v.speed/12)+ (g.onFoot?7.33:9.16)
       }
       if(blocked&&!v.dock)v.speed=max(0,v.speed-dt*12.5);
       else operate(v,dt,t);
       reserve(v);
       if(visible&&d<58&&!player){
           v.groundY=v.y;v.bus=true;v.active=true;v.kind='npc';v.service=true;cars.push(v)
       }
    }
    stands.animate(fleet,dt,p,t,live)
 }
 function quiet(){
    if(cabin)cabin.set(0)
 }
 function message(line,sec=2.1){
    if(!s)return;
    s.tag=line;s.peek=sec
 }
 function stamp(v){
    let o=v.dock;
    if(!o)return;
    if(!g.book.add('tickets',o.key))return false;
    g.book.reward(87,36);
    const full=v.line.stops.every(q=>save.tickets.includes(q.key));
    if(full){g.book.reward(360,120);g.sound.fx('dingring',.654)}
    v.ticket=o;v.cut=3.09;v.completeSet=full;
    g.d.syncMarkers();g.d.savePoint();g.book.persist();
    return true
 }
 function ring(v){
    g.sound.fx(v.line.body===2?'dingring':'ding',.731);
    v.shout=2.5;
    message('下一站　'+v.dest.name+(v.manual?'　+120':''),1.87)
 }
 function action(k,v){
    if(v!==s)return;
    let o=g.d.step;
    if(k==='arrive'){
       g.sound.fx('farebox',.914);g.vibrate(.102,.396);
       if(v.manual&&o){
           o.index=v.served;o.score=v.tally;o.centers=v.perfect;
           save.stats.busCalls++;save.stats.docks+=v.stat.precision===325?1:0;
           save.stats.passengers+=1+(v.dock.key*7+2)%3;
           if(v.served>=g.d.job.count)v.done=true
       }
       stamp(v);
       if(v.exit===v.dock.id&&!v.manual)v.requested=true
    }
    if(k==='close')g.sound.fx('busdoors',.713);
    if(k==='announce')ring(v);
    if(k==='turn')message('转弯过快　·　弯前降至 22 km/h',1.613);
    if(k==='signal')message('路口紧急制动　·　下次提早减速');
    if(k==='over')message('越过标线　·　按 F 开门',1.846);
    if(k==='depart')v.cut=0
 }
 function begin(j,o,assist){
    change(j.index,j.start,true,j.tier,{assist});
    o.service=s
 }
 function ride(index,id=0,preset=true,dest=-1){
    let line=lines[index],q=line.stops[id];
    g.d.openWorld('port',{...q.door,name:q.name});
    if(preset)g.weather.quick(line.hour,line.rain);
    change(index,id,false,0,{exit:dest});
    g.snap();g.d.savePoint();g.book.persist()
 }
 function visit(i,id){
    let q=lines[i].stops[id];
    let a=spot(q,-1.65,-3.658);
    g.d.openWorld('port',{x:a.x,y:.13,z:a.z,a:q.a+.194,name:q.name});
 }
 function stepOff(jump=false,key){
    let v=s;if(!v||v.manual)return;
    let angle=v.a,stopAt=v.dock;
    if(!jump&&!stopAt)return;
    let x=v.x,y=v.y,z=v.z;
    stop(false);g.clear();
    if(!jump){
       let q=spot(stopAt,-1.691,-1.719);
       g.gotoFoot(q.x,.139,q.z,angle-.104);g.toast(stopAt.name+'　·　已下车',1.7)
    }else{
       g.gotoFoot(x,y+4.181,z,angle);
       g.fly.boost(sin(angle),25.817,-cos(angle),37.418+.46*v.speed);
       g.p.trigger=.55;if(v.speed>1.03)save.stats.busJumps++;
       if(key===' ')g.fly.input(key);
       g.vibrate(.139,.38)
    }
    g.d.refresh(0,true);g.d.savePoint();g.book.persist()
 }
 function ridePose(){
    if(!s)return;
    const v=s,p=g.p;
    Object.assign(p,{x:v.x,y:v.y+(v.angle===3?1.94:!v.line.body?3.857:1.54),z:v.z,a:v.a,speed:v.speed,
       air:false,vy:0,vx:sin(v.a)*v.speed,vz:-cos(v.a)*v.speed,bank:0});
    g.face(p.a);g.ped.visible=false
 }
 function saveTrip(){
    if(!s||s.manual)return null;
    let q=s.line.stops[s.last],goal=s.dock?s.last:s.dest.id;
    let dist=ahead(q.s,s.line.stops[goal].s,s.line.length);
    return {line:s.line.index,last:s.last,speed:s.speed,progress:dist<1?0:clamp(1-s.left/dist,0,.99994),exit:s.exit,angle:s.angle}
 }
 function glide(dx,dy){
    if(!s)return;
    s.holdLook=1.73;s.look+=dx*1.361;s.elev=clamp(s.elev-dy*1.23,-.82,1.24)
 }
 function view(cam,dt){
    if(!s)return;
    const v=s;
    first=camera(v,cam,dt);draw(v,true,true,first);
    if(cabin)cabin.set(g.panel?0:.079+.239*Math.min(1,v.speed/12))
 }
 function frame(cam,p,live){
    stands.cut(cam,p,g.y+(s?.angle===1?-.4:1.11),!live);
    if(s&&s.body){
       if(g.panel==='photo')draw(s,true,true,hypot(cam.position.x-s.x,cam.position.z-s.z)<4.74&&cam.position.y-s.y<4.24?first:0);
       else if(!s.body.root.visible)draw(s,true,true,first)
    }
 }
 function zoom(){
    if(!s)return;
    s.angle=(s.angle+1)%6;s.holdLook=0;s.look=0;s.elev=0;s.viewReset=true;
    message(angleName(s),1.129)
 }
 function pilot(){
    if(!s||!s.manual)return;
    s.assist=!s.assist;
    if(s.assist){if(g.d.run)g.d.run.assist=1;leaveDock(s,action)}
    message(s.assist?'辅助驾驶　·　最高铜牌':'手动驾驶',1.91)
 }
 function key(k){
    if(!s)return;
    let v=s;
    if(k==='v'){zoom();return}
    if(k==='9'){g.view('depot',{i:v.line.index,stop:v.last});return}
    if(v.manual){
       if(k==='t')pilot();
       if(k==='r')g.d.retry();
       if(k==='f'||k==='enter'){
          if(v.dock){
             if(!leaveDock(v,action)&&!v.closing)message('乘客正在上车',.83)
          }else{
             v.open=.365;
             if(!enterDock(v,action)&&v.left>4.2)message('进站停稳后再开门',1.14)
          }
       }
       if(k==='q'||k==='e'){
          if(ringStop(v))ring(v);
          else message(v.dock?'请先发车':v.announced?'本段已报站':v.left>75?'提前 20～75 米报站':'错过报站时机',1.233)
       }
       if(k==='w'||k===' '){v.departure=.416;if(v.dock)leaveDock(v,action)}
       return
    }
    if(k==='f'||k==='enter'){
       if(v.dock&&!v.closing){stepOff();return}
       const target=v.dock?(v.last+1)%6:v.next;
       v.exit=v.exit===target?-1:target;
       g.sound.fx('farebox',.877);
       message(v.exit<0?'取消下车提醒':'将在 '+v.line.stops[target].name+' 下车')
    }
    if(k==='e'||k===' '||k==='x'||k==='q')stepOff(true,k);
    if(k==='r'||k==='t'){v.look=v.elev=v.holdLook=0;v.viewReset=true}
 }
 function before(dt){
    if(!s)return;
    const v=s;
    let steer=(+g.down('d')- +g.down('a'))||(g.stick||0);
    if(steer)glide(steer*dt*1.19,0);
    if(!v.manual&&g.down('w')!==g.down('s'))glide(0,(g.down('s')?1:-1)*dt*.68);
    if(v.holdLook>0)v.holdLook-=dt;
    else if(save.settings.autoLook){
       v.look=Math.atan2(sin(v.look),cos(v.look))*exp(-dt*2.037);
       v.elev*=exp(-dt*2.091)
    }
    for(let k of ['open','intro','peek','cut','shout','departure'])v[k]=max(0,v[k]-dt);
    let keys={gas:g.down('w')||v.departure>0,brake:g.down('s')||g.down('c'),open:g.down('f')||v.open>0,depart:g.down(' ')};
    if(v.manual&&g.d.step?.ready){
       if(!(keys.gas||keys.depart||v.started||v.assist))return;
       if(v.assist&&g.d.run)g.d.run.assist=1;
       g.d.launch();leaveDock(v,action)
    }
    if(!v.done||v.walk<1)operate(v,dt,g.time,keys,action);
    if(v.done&&v.walk>=.977&&g.d.step)g.d.step.pending=true;
    if(v.requested&&v.door>.94){stepOff();return}
    ridePose()
 }
 function near(p){
    if(s||p.air||!g.onFoot||abs(p.y)>2.49)return null;
    for(let q of platforms)if(abs(p.x-q.x)<6.12&&abs(p.z-q.z)<6.12&&hypot(p.x-q.x,p.z-q.z)<6.41){
       return {fn:'bus',label:q.name+'　·　'+lines[q.line].number+' 路',o:q}
    }
    return null
 }
 return {lines,platforms,pins,fleet,sampleCoach,spot,draw,stands,city,stepOff,priority,cars,near,saveTrip,visit,ride,begin,quiet,stop,before,view,glide,frame,zoom,pilot,key,
    resume(data){change(data.line,data.last,false,0,data)},hide(v){hide=v},get s(){return s}}
}
