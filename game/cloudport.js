import {helideck,connect,placePad,anchor,depart} from './rendezvous';
import {ibis} from './ibis';
import {airMarks,lensView,takeFrame} from './airmarks';
import {planTick,schedule,follow,callAction,arch} from './flightplan';
import {airEffects} from './airtrail';
import {flightView,pan,angles} from './aerocam';
import {fields as airports,runway,nearPort,flightPins} from './vertiport';
import {clip,span,airspace,airframe,controlsAir,filePlan,stopPilot,rollCraft,soar} from './aerodynamics';
const {sin,cos,atan2,abs,max,min,hypot,round}=Math;
export function cloudport(g){
 const book=g.book,save=book.save,sound=g.sound,space=airspace(g.world.near);
 const berth=space.deck=helideck(),fields=[...airports,berth];
 let s=null,craft=null,paint=-1,hidden=false,trail=null,returning=null,park=runway,slot=null,sync=0,markers=null;
 let stats=()=>book.save.stats;
 const fx=(name,n=1)=>sound.fx(name,n),notice=(msg,d=2.23)=>g.toast(msg,d);
 function build(){
    if(!craft||paint!==save.livery){
       craft?.dispose();paint=save.livery||0;craft=ibis(paint);g.scene.add(craft.root)
    }
    return craft
 }
 function underwing(v){
    Object.assign(g.p,{x:v.x,y:v.y,z:v.z,a:v.a,vx:v.vx,vz:v.vz,vy:v.vy,air:!v.wow,speed:v.speed,energy:1});
    g.face(v.a);g.ped.visible=false
 }
 function hangar(i=s?.first?.i??runway.i){
    g.view('hangar',s?.mission?{mode:1,i:s.log.e.index}:{i})
 }
 function stop(){
    if(!s)return;
    let v=s;s=null;park=v.first||runway;slot=null;
    hidden=false;trail?.reset();if(markers)markers.root.visible=false;g.ped.visible=g.onFoot;
    if(craft)craft.root.visible=false;
    Object.assign(g.p,{air:!v.wow,vx:0,vz:0,vy:0,speed:0})
 }
 function board(field=runway,opt={}){
    if(s)stop();
    returning=slot=null;
    let {x,y,z,a}=field;
    g.gotoFoot(x,y,z,opt.heading??a);
    g.fly.hide();
    let v=airframe(field,opt.heading??a);
    v.reframe=true;v.newTrail=true;v.free=!opt.mission;v.mission=!!opt.mission;
    v.angle=opt.angle||0;v.target=opt.target??null;v.muted=0;v.tip=v.free?8.68:5.42;
    if(field===berth)connect(v,berth);
    s=v;hidden=false;
    build();craft.root.visible=true;
    if(!trail)trail=airEffects(g);if(!markers)markers=airMarks(g);
    park=field;
    underwing(v);
    g.clear();
    if(!opt.quiet)fx('latch',.86);
    return v
 }
 function start(i=13,dest=-1,angle=0,tour=false){
    let f=fields[i]||runway;
    g.rose.motion(g.time);
    if(!g.active||g.d.run||g.pageant.s||g.transit.s||g.cycle.s||g.birds.s||g.skyway.s||g.storm.s){
       g.d.openWorld('port',f)
    }else{
       g.close();g.d.way(null,false);g.resetCops()
    }
    g.rose.motion(g.time);
    let goal=fields[dest];
    let a=goal&&goal!==f&&i!==13?atan2(goal.x-f.x,f.z-goal.z):f.a;
    board(f,{target:goal,angle,heading:a});
    if(!goal)s.target=fields[[2,4,1,4,6,3,5,8,9,10,12,12,11,8,2][f.i]];
    if(tour)pilot(true);
    save.started=true;save.free=true;
    if(!tour&&i===13&&!save.stats.airMiles)notice(save.settings.touch?'按住前进滑跑起飞，或轻触起飞垂直升空':'按住 W 滑跑起飞，也可按 E 垂直起飞',2.318);
    g.snap();g.d.savePoint();book.persist()
 }
 function deckLift(){
    start(14);
    if(!s||!depart(s))return;
    fx('wings',.548);notice('垂直起飞   ·   选 HT7 可追船返航',2.714);
    g.snap();g.d.savePoint();book.persist()
 }
 function atSea(v=s){
    if(!v||v.mission||!berth.ship?.active)return false;
    const d=span(v,berth);
    if(d>108.716)return false;
    if(v.target?.marine)return true;
    const next=nearPort(v,97);
    const range=f=>hypot(span(v,f),v.y-f.y);
    return !next||range(berth)+5<range(next)
 }
 function begin(e,help){
    let v=board(fields[e.home],{mission:true,heading:e.a,quiet:true});
    schedule(v,e,space,!!help);v.help=e.hint;
    v.advice='W 起飞　E 爬升　T 辅助飞行';
    v.justAngle=true;
    return v
 }
 function keepFlying(v){
    if(!v)return;
    s=v;
    stopPilot(s);
    Object.assign(v,{free:true,mission:false,log:null,readyCargo:null,cargo:null,leftGoods:null,hoisting:null,
       cameraPass:null,tagTime:0,callout:null,hold:0,actionTime:0,target:null,reframe:true,newTrail:true,tip:5});
    underwing(v);build().root.visible=true;
    notice(v.wow?'自由飞行   ·   F 下机   /   W 再次起飞':'自由飞行   ·   G 选择航线   /   空格离机接飞索',3.828)
 }
 function saveFlight(){
    if(!s||s.mission)return null;
    return {launch:s.first.i,angle:s.angle,landed:s.wow,destination:s.target?.i??-1,auto:s.auto,clock:g.time,cast:s.cast||0,
       chase:!!s.plan?.q?.marine}
 }
 function resume(opt){
    let [x,y,z,a]=save.last;
    if(Number.isFinite(opt.clock)&&(opt.launch===14||opt.destination===14))g.rewind(opt.clock);
    g.rose.motion(g.time);
    let field=fields[opt.launch]||runway;
    let v=board(field,{angle:opt.angle,heading:a,target:fields[opt.destination],quiet:true});
    if(!opt.landed&&x> -497&&x<906&&z> -1661&&z<906){
       let floor=space.clearance(x,z);
       Object.assign(v,{x,z,y:clip(y,floor+.26,231),wow:false,airborne:true,floor,agl:max(.26,y-floor),rpm:.734,gear:y-floor<6?1:0,landing:null,pad:nearPort({x,z},29)});
       if(opt.cast>0&&field===berth){
          connect(v,berth);depart(v);v.cast=opt.cast;
          controlsAir(v,{},space,.00001)
       }
       underwing(v)
    }
    if(opt.auto&&v.target)pilot(true);
    else if(opt.chase&&!opt.landed&&v.target===berth)filePlan(v,v.target,space)
 }
 function nearest(p){
   if(s)return;
   let q=nearPort(p,8.48,4.21);
   if(q)return {fn:'fly07',o:q,label:'驾驶朱鹮 07  ·  '+q.name}
 }
 function landed(f,land){
    if(!s)return;
    const soft=land.error<=2.54&&land.speed<=4.14&&land.sink<2.78;
    stats().touchdowns++;if(soft)stats().softLandings++;
    if(s.auto||s.plan?.mode==='land')stopPilot(s);
    if(f.marine){
        let r=save.rose;r.landings++;
        if(r.landings===1)book.reward(360,131);
        g.d.unlock();g.vibrate(.296,.573);fx('linerbell',.82);
        notice('机轮锁定   ·   海棠号   /   F 下机逛夜市',2.677);
        s.target=null;book.mark();return
    }
    let first=book.add('airports',f.i);
    if(first){
       book.reward(164,66);g.flash({kind:'travel',name:f.code+'  ·  '+f.name,body:'航路印章　'+save.airports.length+' / 14     +164 金币'});
       g.burst(f.x,f.y+1.778,f.z,'story')
    }
    if(s.free)notice((soft?'轻柔着陆':'着陆成功')+'  ·  '+f.name+'  /  F 下机',2.64);
    g.vibrate(.26,.51);fx('latch',.62);if(soft)fx('ding',.93);
    if(s.target===f)s.target=null
 }
 function action(kind,value){
    if(!s)return;
    if(kind==='far')notice('靠近目标再按 F  ·  '+(value.type==='shot'?'82 m':'95 m')+' 以内',1.55);
    if(kind==='manual')notice('已接管  ·  手动飞行',1.292);
    if(kind==='approach')notice(value.type==='shot'?'进入取景位置':'自动进场  ·  松开方向键',1.628);
    if(kind==='help')notice('按 W 起飞  ·  E 向上  C 向下  Q 悬停',2.27);
    if(kind==='shot'||kind==='spinStart')fx('dash',.67);
    if(kind==='winch'){fx('hoist',.528);g.vibrate(.22,.42)}
    if(kind==='delivered'){stats().slingLoads++;fx('latch',.849)}
    if(kind==='photo'){
       fx('camera',.934);g.vibrate(.19,.26);stats().filmFrames++;
       book.add('aerialShots',value.i);book.mark()
    }
    if(kind==='slingHit'){fx('hit',.68);notice('货箱擦碰　−36',1.4)}
    if(kind==='clear'){
       let {q,quality,pure}=value;
       if(arch(q)){
          stats().planGates++;fx(pure?'ding':'pass',pure?.863:.746);
          g.burst(q.x,q.y,q.z,pure?'story':'ring');
          s.tagText=q.type==='roll'?quality>.64?'翻滚穿门':'错过翻滚':pure?'精准穿门':'穿过航门'
       }else{
          fx('ding',.88);
          s.tagText=q.type==='load'?'吊钩锁定':q.type==='set'?'货物送达':q.type==='shot'?'底片已收好':'抵达终点'
       }
       s.tagTime=1.282
    }
    if(kind==='lift'){fx('wings',.59);s.tip=min(4.04,s.tip)}
    if(kind==='roll'){fx('pass',.73);stats().aeroRolls++;s.doneRoll=s.elapsed}
    if(kind==='hull'||kind==='impact'||kind==='ground'||kind==='edge'){
       fx('hit',.482);g.vibrate(.268,.468);
       if(s.muted<.01)notice(kind==='hull'?(value?'船底气流　·　向侧方飞出':'靠近海棠号　·　对准船尾机坪'):kind==='edge'?'已到航区边界  ·  转向返航':'贴近障碍  ·  按 E 拉升',1.49);
       s.muted=1.692
    }
    if(kind==='landing')landed(value.field,value)
 }
 function leave(how='wing'){
    let v=s;if(!v)return;
    let jump=!v.wow;
    if(jump&&v.mission)return;
    let f=v.first;
    stop();
    if(jump){
       // The craft returns by itself. The pilot retains their horizontal
       // velocity and leaves a fully playable character in the same frame.
       returning=v;stopPilot(v);v.cabin=false;v.rollLife=v.roll=0;v.cargo=null;v.target=f;
       filePlan(v,f,space);v.parked=true;
       let k=clip(23.286-v.speed,.687,23.286);
       g.gotoFoot(v.x+sin(v.a)*2.732,min(234.5,v.y+3.677),v.z-cos(v.a)*2.732,v.a);
       g.fly.launch(v.vx+sin(v.a)*k,max(7.29,v.vy*.663),v.vz-cos(v.a)*k);
       g.p.speed=hypot(g.p.vx,g.p.vz);g.p.energy=1;
       if(how==='swing')g.fly.buffer();else g.fly.input('e');
       fx('wings',.912);g.vibrate(.24,.411);
       stats().airJumps++;
       notice(how==='swing'?'空中离机  ·  松开飞出，按住飞索再接':'空中离机  ·  展翼滑翔',1.631)
    }else if(f.marine){
       park=f;slot={...airframe(f),parked:true};connect(slot,f);
       g.rose.arrive({x:-3.717,z:18.638},-.51);fx('latch',.61);
       notice('欢迎回到海棠号　·　船尾可再起飞',2.65)
    }else{
       park=f;
       g.gotoFoot(f.x+cos(v.a)*2.12+sin(v.a)*2.84,f.y+.05,f.z+sin(v.a)*2.12-cos(v.a)*2.84,v.a);
       slot={...airframe(f,v.a),parked:true};
       fx('latch',.614);notice(f.code+'   /   '+f.name+'   ·   随时可以重新登机',2.51)
    }
    g.ped.visible=true;
    g.snap();g.d.savePoint();book.persist()
 }
 function aim(target,follow=false){
    if(!s||!s.free)return;
    if(!target){s.target=null;stopPilot(s);return}
    let f=target.kind==='hangar'?fields[target.i]:target;
    if(!f)return;
    s.target=f;
    if(follow||s.auto)pilot(true);
    else if(s.plan)stopPilot(s)
 }
 function next(dest){
    if(!s||s.mission)return;
    let id=dest??((s.target?.i??s.first.i)+1)%fields.length;
    aim(fields[id]);fx('tune',.27);
    notice('目的地   '+s.target.code+'  ·  '+s.target.name+'     '+round(span(s,s.target))+' m',1.83)
 }
 function pilot(on){
    if(!s)return;
    let go=on??!s.auto;
    if(s.mission){follow(s,space,go);if(go&&g.d.run)g.d.run.assist=1;notice(go?'辅助飞行  ·  最高铜牌':'手动飞行',1.523);return}
    if(!go){stopPilot(s);notice('手动飞行',1.332);return}
    let q=s.target;
    if(!q||q===s.first&&s.wow){q=fields[(s.first.i+1)%fields.length];s.target=q}
    s.auto=true;filePlan(s,q,space,'land');
    notice('自动驾驶  ·  '+q.code+'  '+q.name+'   /   T 接管',2.227)
 }
 function capture(){
    if(!s)return;
    if(s.mission){callAction(s,space,action);return}
    if(s.wow){leave();return}
    if(s.cast>.03){notice('机轮解锁中　·　升空后再按 F',1.492);return}
    if(s.plan?.q?.marine){stopPilot(s);notice('已接管  ·  手动飞行',1.465);return}
    let f=atSea()?berth:nearPort(s,97);
    if(!f){
       if(s.target)notice('距 '+s.target.code+' 还剩 '+round(span(s,s.target))+' m  ·  飞到 95 m 内再按 F');
       else notice('飞到停机坪 95 m 内按 F 辅助降落');
       return
    }
    if(s.plan&&s.plan.q===f&&!s.auto){stopPilot(s);notice('取消进场');return}
    s.target=f;
    filePlan(s,f,space);
    notice((f.marine?'追上船尾':'自动进场')+'  ·  '+f.name+'  /  按 F 取消',2.24)
 }
 function zoom(){
    if(!s)return;
    s.angle=(s.angle+1)%angles.length;s.justAngle=true;s.reframe=true;
    s.up=s.look=s.focus=0;s.cabin=s.angle===1;
    notice('朱鹮 07   /   '+angles[s.angle],1.125)
 }
 function key(k){
    if(!s)return;
    if(k==='v'){zoom();return}
    if(s.cast>0&&[' ','x','f','enter','b'].includes(k)){notice('机轮解锁中　·　稍后接管',1.133);return}
    if(k==='r'){
       if(s.mission)g.d.retry();
       else start(s.first.i,s.target?.i??-1,s.angle);
       return
    }
    if(k==='t'){pilot();return}
    if(k==='g'){if(s.mission)hangar();else next();return}
    if(k==='f'||k==='enter'){capture();return}
    if(k===' '||k==='x'){
       if(s.mission){notice(s.help,4.07);return}
       if(s.wow&&k===' '){if(soar(s,12.47))action('lift');return}
       leave(k===' '?'swing':'wing');return
    }
    if(k==='b'){
       if(rollCraft(s,g.down('a')?-1:1)){fx('dash',.692);g.vibrate(.111,.272)}
       else if(s.agl<10.6)notice('升到离地 11 m 以上再翻滚',1.29);
       return
    }
    if(k==='o')hangar()
    else if(['w','s','a','d','c','q','e','shift'].includes(k)&&s.plan&&s.free){
       stopPilot(s);notice('已接管  ·  手动飞行',1.331)
    }
    if(k==='e'&&s.wow&&!s.mission&&soar(s,8.71))action('lift')
 }
 function tick(dt){
    const v=s;if(!v)return;
    let steer=g.stick||(+g.down('d')- +g.down('a'));
    let input={turn:steer,climb:+g.down('e')- +g.down('c'),gas:+g.down('w')- +g.down('s'),brake:g.down('q'),boost:g.down('shift')};
    if(v.mission){
       input.action=g.down('f');
       if(!v.log.done&&g.d.run&&!g.d.run.pending)planTick(v,input,space,dt,action);
       v.tagTime=max(0,(v.tagTime||0)-dt);
       let q=v.target;
       if(q){
          let r=span(v,q),j=q.type;
          let near=j==='shot'?82:96;
          let dist=q.y-v.y-(arch(q)?1.94:0);
          let up=abs(dist)>6?(dist>0?'↑ ':'↓ ')+round(abs(dist))+' m':'保持高度';
          let tv=save.settings.touch,h=g.controls().pad;
          let f=tv?v.hintBtn:h?'X':'F',b=tv?'翻滚':h?'RB':'B';
          v.advice=v.log.ready?(tv?'按前进起飞　点领航看示范':h?'RT 起飞　Y 爬升　← 领航':'W 起飞　E 爬升　T 辅助飞行'):
             v.plan&&!v.auto&&v.log.cut<=0?'辅助进场　·　松开方向键':
             v.log.cut>0?'正在操作　·　保持平稳':
             j==='roll'?r<46?'现在按 '+b+' 翻滚':b+' 翻滚  /  '+up:
             j==='gate'?'穿过青色航门  /  '+up:r<near?'按 '+f+'  ·  '+(j==='land'?'进场着陆':j==='load'?'悬停吊货':j==='set'?'悬停放货':'悬停拍摄'):
             '飞至 '+near+' m 内按 '+f
       }
    }else controlsAir(v,input,space,dt,action);
    v.tip=max(0,v.tip-dt);v.muted=max(0,v.muted-dt);
    stats().flyTop=max(stats().flyTop,round(v.speed*3.6));stats().flyAlt=max(stats().flyAlt,round(v.y));
    underwing(v)
 }
 function view(cam,dt){
    if(!s)return;
    g.ped.visible=false;
    let model=build();
    if(s.cameraPass)lensView(s,cam);
    else flightView(g,s,model,cam,dt);
    let omit=hidden||!!s.cameraPass;
    model.root.visible=!omit;trail.draw(s,model,g.time,omit);
    markers.draw(s,g.time,cam);
    if(omit)markers.root.visible=false
 }
 function expose(){if(s?.cameraPass)takeFrame(g,s)}
 function show(hide){
    hidden=hide;
    if(!s)return;
    craft.root.visible=!hide;trail.root.visible=!hide;
    if(markers)markers.root.visible=false;
    if(!hide)s.newTrail=true
 }
 function city(dt,p,t,menu){
    if(s)return;
    if(returning){
       let v=returning;
       let n=max(1,Math.ceil(dt*61));
       for(let i=0;i<n;i++)controlsAir(v,{},space,dt/n);
       if(v.wow||v.plan.age>133){
          park=v.first;slot={...airframe(park,v.a),parked:true};returning=null
       }
    }
    let at=returning||park;
    const closedRunway=!returning&&park.i===13&&(g.skyroll?.lesson()||g.d?.job?.kind==='leap');
    let present=!closedRunway&&!menu&&g.active&&(!at.marine||berth.ship?.active)&&(!g.d?.job||g.d.job.kind!=='shadow')&&span(p,at)<192&&!(park.i===0&&g.calls.live&&span(g.calls.live,park)<15);
    if(!present){if(craft)craft.root.visible=false;if(trail)trail.root.visible=false;return}
    const model=build();model.root.visible=true;
    if(!slot)slot={...airframe(park),parked:true};
    if(!returning&&park.marine)anchor(slot,dt);
    else if(!returning){slot.tilt=.187;slot.spin=sync+=dt*.18;slot.rpm=.051}
    model.update(returning||slot,t);
    if(!returning){
       if(!trail)trail=airEffects(g);
       model.root.updateMatrixWorld(true);trail.draw(slot,model,t,false)
    }
 }
 function followPad(ship){
     placePad(ship,berth);
     ship.occupied=!s&&!returning&&park.marine;
     if(ship.occupied&&slot&&craft&&g.panel&&ship.active&&craft.root.visible){
        anchor(slot,0);craft.update(slot,g.time);
        trail?.draw(slot,craft,g.time,false)
     }
 }
 return {space,followPad,deckLift,berth,atSea,pins:flightPins,fields,keepFlying,begin,expose,start,board,show,saveFlight,resume,stop,leave,view,nearest,hangar,city,key,next,aim,zoom,tick,pilot,
   pan:(dx,dy)=>{if(s)pan(s,dx,dy)},get s(){return s},get craft(){return craft},get effects(){return trail},get returning(){return returning},get parked(){return park}}
}
