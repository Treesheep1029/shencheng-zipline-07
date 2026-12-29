import {advanceArc,catchArc,exitArc} from './swingArc';
import {gripFace,walkFace,leapToWall} from './wallwalk';
import {drumGap,roundPost} from './columnskin';
import {spotLaunch,openSide,cueLaunch,stepLaunch,springOff,pressTime} from './pointlaunch';
import {arcPosition} from './springpath';
import * as T from 'three';
import {chartReel,reelPoint,projectReel} from './zipClear';
import {makeTow,runTow,canTow} from './currentLine';
import {wakeShow} from './wakeShow';
import {channelScan,skim,lineFloor} from './riverskim';
import {guardSwing} from './swingGap';
import {swiftInRange,wardens} from './swift';
import {castLong,slipClutch,longSocket,advanceLong,guideCable,catchLedge,releaseLong,clearCast} from './silkline';
import {clamp,lerp} from './scenery';
import {MINX,MAXX,BANK,QUAY,RIM as MINZ,MAXZ,wet,indexSolids,intersect} from './topo';
import {findWall,joinWall,advanceWall,leaveWall} from './wallride';
import {spires,windOn,windAdvance,castOff} from './orbit';
import {flyBasket} from './lanternair';
import {skyBumper} from './twinloop';
import {crest} from './eaves';
import {boatHeight} from './fairway';
import {GATE,basin} from './county';
import {recover} from './estuary';
import {holdFork,chargeFork,impulse,highTime} from './kite';
import {tether,themes} from './wings';
const {sin,cos,hypot,abs,PI}=Math;
const damp=(a,b,v,dt)=>lerp(a,b,1-Math.exp(-v*dt));
import {widthAt,walkOn,floorOn,joinDeck,reelTo} from './skydeck';
import {relative,positionAt} from './sailplan';
import {tetherPath} from './lanecourse';
const names={whale:'潮汐鲸',dragon:'灯火游龙',express:'星河夜班车',wheel:'星轮座舱',train:'环线列车',ferry:'浦江游船',comet:'彗星飞车'};
const aimLead=(v,s)=>v?clamp(s,.08,.86):0;
// +yaw turns clockwise from -Z. Normalize before applying speed, independent
// of the visual rotation of the runner. No view means authored flight input.
function viewInput(yaw,right,forward,out){
   if(yaw==null)return null;
   const n=hypot(right,forward),s=sin(yaw),c=cos(yaw);
   out.yaw=yaw;out.moving=n>0;
   out.x=n?(s*forward+c*right)/n:0;out.z=n?(s*right-c*forward)/n:0;
   return out
}
function sockets(obstacles){
 const city=obstacles.filter(o=>!o.pole&&o.h>.365&&!o.anchorOnly),points=[];
 for(let o of obstacles){
   if(o.pole||o.h<7.41&&!o.ridge||o.detail&&!o.rail||o.h-(o.bottom||0)<.35&&!o.anchorOnly)continue;
   let small=o.w+o.d<5||o.anchorOnly;
   for(let i of small||o.ridge?.twist?[0]:[-1,1])for(let j of small||o.ridge&&!o.ridge.twist?[0]:[-1,1]){
      let u=i*(o.w*.5+.16),v=j*(o.d*.5+.16);
      if(o.roundWall){let r=roundPost(o);u=i*r;v=j*r}
      points.push({x:o.x+u,z:o.z+v,y:o.h+.256,w:0,d:0,block:o,i,j})
   }
 }
 return {near:indexSolids(city),find:indexSolids(points,()=>true,198,57),scan:indexSolids(city,o=>o.h>3.6,88,57),points}
}
export function swings(scene,p,obstacles,getKey,mixer,floor,toast,world,emit=()=>{},gear=()=>({}),enableWall=()=>true,enableLong=()=>false,enableLaunch=()=>false,postmarks=()=>null,enableTow=()=>false,custom=()=>null,enableGrip=()=>true){
 const tuned=k=>(custom()?.[k]??100)/100;
 const reach07=()=>(158+11*(gear().reach||0))*tuned('reach');
 const street=sockets(obstacles),decks=new WeakMap();
 let {near,find,scan,points}=street,movers=world.movers;
 const streetScan=channelScan(scan);
 let silkScan=streetScan,ceiling=237;
 let longHeld=false,longDelay=0,rescan=0,chosen=null;
 let hook=null,focus=null,aimPoint=null,lastHook=null,grab=0,ready=0,timer=0,first=0,delay=0,updateTarget=0,lastAim=0,lookPitch=.061;
 let afterglow=null;
 let pullDelta=0,blocked=false,comboBow=false,carried=false;
 let tilt=0,spare=0,lastDash=0,previous={},taps=new Set(),wheel=0,bufferQ=false,requested=null,dtView=.016;
 let jumpBuffer=0,coyote=0,waitLine=false;
 function cancelJump(){jumpBuffer=0;taps.delete('jump')}
 function cancelInput(){
    cancelJump();taps.delete('line');waitLine=false
 }
 function refreshJump(resetAir=true){
    coyote=0;cancelJump();
    p.wallGrip=null;p.airKick=p.jumpRise=p.climbReturn=p.swingLaunch=0;
    if(resetAir)p.doubleUsed=false
 }
 let boardX=0,boardZ=0,boardAngle=0,boardY=0,wallHold=0,wallWait=false;
 const visual=tether(scene,p),citySpire=spires(obstacles,scan),birds=wardens(visual.group);
 let pivots=citySpire;
 // Separate socket indices mean an unopened floating district cannot catch
 // a cable from the city, interfere with a mission or add to its scan cost.
 function district(upper){
    hint.wind=null;
    if(!upper){
       ({near,find,scan,points}=street);movers=world.movers;
       silkScan=streetScan;pivots=citySpire;ceiling=237;return
    }
    let entry=decks.get(upper);
    if(!entry){
       entry=sockets(upper.solids);
       entry.silk=channelScan(entry.scan);
       entry.spire=spires(upper.solids,entry.scan);decks.set(upper,entry)
    }
    ({near,find,scan,points}=entry);movers=upper.movers;
    silkScan=entry.silk;pivots=entry.spire;ceiling=upper.ceiling
 }
 const hint={x:0,z:0,y:0,active:false,spire:null,viewYaw:null};
 const viewYaw=()=>Number.isFinite(hint.viewYaw)&&!hint.hands&&!hint.trial&&!hint.long&&
    !hint.lookout&&!p.surf&&!p.board?hint.viewYaw:null;
 function faceVelocity(dt){
    if(hypot(p.vx,p.vz)<.04)return;
    const turn=Math.atan2(p.vx,-p.vz)-p.a;
    p.a+=Math.atan2(sin(turn),cos(turn))*(1-Math.exp(-dt*18))
 }
 let gullArt=null,towBlock=0;
 const boats=world.movers.filter(o=>o.kind==='ferry');
 function surfStart(way=-1,at=null,auto=false){
    hide();
    ready=grab=first=delay=0;
    const r=makeTow(way,p,at,auto);
    runTow(p,r,.0001,{steer:0,grip:auto},boats,surfFX);
    p.mesh.position.set(p.x,p.y,p.z);p.mesh.rotation.y=-p.a;
    p.mesh.userData.fly(0,0,0,true,timer);
    if(!gullArt)gullArt=wakeShow(scene);
    if(auto)surfFX('start');
    return r
 }
 function surfFX(k,v){
    const s=p.surf;
    if(k==='start'||k==='catch')mixer.latch();
    if(k==='ready')mixer.fx?.('clink',.514);
    if(k==='boost'||k==='hop')mixer.fx?.('dash',.516);
    if(k==='tag')mixer.fx?.('baton',.424);
    if(k==='land')mixer.fx?.('pass',.49);
    if(k==='pass'){
       score(v.gold?v.tag?'逐浪穿金':'出桥腾跃':v.tag?'银鸥穿环':'贴水穿桥',v.gold?v.tag?495:278:v.tag?235:109);
       mixer.fx?.(v.gold?'wings':'pass',.624);
       event('surfGate',v)
    }
    if(k==='finish'){
       s.combo=p.combo;
       mixer.fx?.('ding',.76);event('surfFinish',s);bankScore()
    }
 }
 function leaveSurf(key,steer){
    const r=p.surf;
    const side=steer||Math.sign(r.x)||1;
    // Turn towards a bank even at the end of the river. Give the next
    // cast a moment above the water to select a visible anchor.
    let a=Math.atan2(-side*r.way,p.z>785?.317:p.z< -165?-.271:-.079*r.way);
    hide();towBlock=.738;delay=.173;
    p.a=a;p.air=true;p.speed=34.25;p.vx=sin(a)*p.speed;p.vz=-cos(a)*p.speed;
    p.vy=25.81;p.y=Math.max(.07,p.y);p.snapBurst=.42;p.arcAir=1.61;
    p.energy=Math.max(p.energy,.49);p.bank=0;p.gliding=key==='e';
    if(key==='q'){
       lookPitch=.495;
       // The return key promises a bank. Ignore ferries and the suspension
       // towers that would otherwise win an ordinary reticle cast.
       let skip=new Set();
       for(let i=0;i<8;i++){
          const target=lock(true,skip,-side*r.way);
          if(!target)break;
          if(sling(target,true)){p.a=Math.atan2(target.x-p.x,p.z-target.z);break}
          skip.add(target)
       }
       if(!p.zip)p.gliding=true
    }
    event('surfExit',r);mixer.fx?.('dash',.482)
 }
 function surfStep(dt,k){
    const r=p.surf;
    if(k.leave)r.leave=k.leave;
    if(r.leave){
       if(!p.underBridge&&!(r.dist>0&&r.dist<21)&&Math.abs(r.dist)>12.7){
          leaveSurf(r.leave,k.steer);return
       }
       k.grip=true
    }
    const action=runTow(p,r,dt,k,boats,surfFX);
    if(action==='again')surfStart(-r.way).assist=r.assist;
    if(p.comboTime>0){p.comboTime=Math.max(0,p.comboTime-dt*.47);if(p.comboTime<=0)bankScore()}
    p.mesh.userData.fly(p.vx,p.vy,p.vz,p.hooked,timer)
 }
 let recentStyles=[],launchRun=0,launchPeak=0,fromRoof=null,lastLaunch=-99;
 function event(type,data=0){emit(type,data,p)}
 function pickTheme(i){visual.setLook(i,i===30?postmarks():null);p.mesh.userData.paint?.(themes[i]||themes[0])}
 function unboard(impulse=false){
    let b=p.board;if(!b)return;
    if(impulse){
      p.vx+=b.vx||0;p.vz+=b.vz||0;p.vy+=Math.max(0,b.vy||0);
      if(b.liner||b.kind==='cloudtram'){p.vx-=(p.z-b.z)*b.turn;p.vz+=(p.x-b.x)*b.turn}
    }
    if(b.kind==='airmail'){b.pilot=false;b.thrust=0;b.vSpeed=0;b.held=0}
    p.board=null
 }
 function hide(){
    hint.viewYaw=null;
    refreshJump();first=0;waitLine=false;
    longHeld=false;longDelay=rescan=0;chosen=afterglow=null;
    p.swingExit=p.slackHeld=p.castSide=p.arcAir=0;
    p.underBridge=null;hint.long=null;p.surf=null;gullArt?.hide();
    p.pounce=null;p.wallRun=null;p.wallCD=wallHold=0;wallWait=false;
    p.swivel=null;hint.paint=hint.bell=null;hint.mail=hint.lookout=hint.spire=hint.trial=null;
    p.fork=null;p.shot=p.forkCD=p.kickWindow=p.hurdle=0;blocked=comboBow=false;pullDelta=0;
    hook=focus=aimPoint=lastHook=null;requested=null;bufferQ=false;
    p.handTarget=null;p.hooked=p.zip=p.gliding=p.aim=p.sweet=false;p.snapBurst=0;
    unboard();visual.reset();birds.hide();previous={};carried=false;taps.clear()
 }
 function resetScore(){
    launchRun=launchPeak=0;fromRoof=null;lastLaunch=-99;recentStyles=[];p.chain=0;p.combo=0;p.comboFactor=1;p.repeatMove=false;p.comboTime=0;p.comboName='';p.comboSerial=(p.comboSerial||0)+1
 }
 function init(y=0){
    hide();towBlock=0;timer=first=delay=ready=lastAim=grab=wheel=updateTarget=tilt=lastDash=0;lookPitch=.055;
    Object.assign(p,{seaExit:0,wallX:0,wallZ:0,launchFlash:0,forkPeak:false,rotorBurst:0,rotorGold:false,wallStill:0,y,vx:0,vz:0,vy:0,air:false,speed:0,bank:0,dive:false,climbing:false,jumpCD:0,landing:0,smash:0,gliding:false,
       burst:0,energy:1,dashCD:0,airTime:0,foldL:1,foldR:1,wallKick:0,vaultCD:0,trigger:0,aimTime:0,trick:null,trickCD:0,board:null,boardTime:0,flightStyle:0,wallTime:0,lastLand:0});
    resetScore()
 }
 init();
 function score(name,pts){
   const move=name.endsWith('摆荡')?'摆荡':name;
   recentStyles=recentStyles.filter(t=>timer-t.t<7.15);
   const repeats=recentStyles.filter(t=>t.id===move).length;
   const variety=new Set(recentStyles.map(t=>t.id)).size;
   let weight=[1,.69,.41,.24,.17,.125][Math.min(repeats,5)];
   if(variety>=3&&repeats<2)weight*=1.19;
   if(move==='借势弹射'||move==='绕檐弹射'||move==='贴地掠影')weight=Math.max(.63,weight);
   p.repeatMove=repeats>2&&weight<.63;
   p.chain=Math.min(99,p.chain+1);
   p.comboFactor=Math.round(Math.min(4,1+(p.chain-1)*.147+Math.max(0,variety-2)*.143)*10)/10;
   let amount=Math.round(pts*p.comboFactor*weight);
   p.combo+=amount;p.comboName=name;p.comboTime=3.36;p.comboSerial++;
   recentStyles.push({id:move,t:timer});
   if(recentStyles.length>12)recentStyles.shift();
   event('style',{name,amount,chain:p.chain,score:p.combo,variety:variety+(!repeats?1:0)})
 }
 function bankScore(){
   if(p.combo>0)event('bank',{chain:p.chain,score:p.combo});
   resetScore()
 }
 function onDeck(o){
    if(o.liner){let a=relative(o,p.x,p.z);return widthAt(a.x,a.z)}
    let dx=p.x-o.x,dz=p.z-o.z,sa=sin(o.a),ca=cos(o.a);
    let u=dx*ca+dz*sa,v=dx*sa-dz*ca;
    return abs(u)<=o.w*.5+.22&&abs(v)<=o.d*.5+.21
 }
 function deckLevel(o){
    if(o.liner)return floorOn(p,o);
    if(o.deckTilt)return o.y+o.deckTilt*((p.x-o.x)*sin(o.a)-(p.z-o.z)*cos(o.a));
    return o.y
 }
 function board(o,snap=false,quiet=false){
    if(!o)return;
    refreshJump();p.pounce=null;p.wallRun=null;
    if(snap){let at=o.liner?positionAt(o,0,15.96):o;p.x=at.x;p.z=at.z;p.y=at.y+.04;p.air=false;p.vx=p.vy=p.vz=p.speed=0}
    if(o.liner)p.air=false;
    if(o!==p.board){
       unboard();
       if(o.ride||o.electric)p.a=o.a;
       if(o.kind==='airmail'){o.pilot=true;o.vSpeed=0;o.held=0}
       p.board=o;p.boardTime=0;if(!quiet)score(o.name||names[o.kind],170);event('ride',o);
       if(o.kind==='train')toast('搭上环线列车  ·  下一站 '+o.next,1.92);
       else if(!quiet&&!o.drive&&!o.electric)toast('搭乘  ·  '+(o.name||names[o.kind]),1.62)
    }
    boardX=o.x;boardZ=o.z;boardY=o.y;boardAngle=o.a;
    p.y=deckLevel(o)+.032
 }
 function carry(dt){
    if(!p.board)return;
    const o=p.board;let dx=p.x-boardX,dz=p.z-boardZ,angle=o.a-boardAngle;
    if(abs(o.x-boardX)>18||abs(o.z-boardZ)>18){unboard();return}
    p.x=o.x+cos(angle)*dx-sin(angle)*dz;
    p.z=o.z+cos(angle)*dz+sin(angle)*dx;
    p.y=deckLevel(o)+.032;
    if(o.ride||o.electric||o.vane||o.festival||o.kind==='train'||o.kind==='comet'||o.kind==='ferry')p.a+=Math.atan2(sin(angle),cos(angle));
    boardX=o.x;boardZ=o.z;boardY=o.y;boardAngle=o.a;p.boardTime+=dt
 }
 // Favor a useful forward arc, alternating the side of the cable. The precise
 // mode instead ranks actual ledges by the player's reticle and sightline.
 function lock(precise=false,skip=null,shore=0){
   const view=shore?null:viewYaw(),yaw=view??p.a;
   const ux=sin(yaw),uz=-cos(yaw),height=p.y+1.43,range=reach07();
   let best=1e5,choice=null;
   const eye={x:p.x,y:height,z:p.z};
   // The brass centre of a wind gate is a selectable hook, even when
   // small ledges at its feet are closer. Obstructed casts use normal ledges.
   if(precise&&!shore&&hint.wind){
      const q=hint.wind,x=q.x-p.x,z=q.z-p.z,d=hypot(x,z);
      if(d>1.23&&d<=range&&(x*ux+z*uz)/d>.902&&abs(q.y-height)<109&&clearCast(silkScan,eye,q))return q
   }
   const lateral=lastHook?Math.sign((lastHook.x-p.x)*(-uz)+(lastHook.z-p.z)*ux):0;
   function consider(o,moving=false){
     if(shore&&(moving||o.block.rail||o.block.anchorOnly||(shore<0?o.x>BANK-1.2:o.x<QUAY+1.2)))return;
     if(skip?.has(o)||o.kind==='wheel'&&o.rideTheta==null||o.kind==='comet'&&o.railTime==null||o===p.board||o===lastHook&&!precise||!Number.isFinite(o.x)||!Number.isFinite(o.y))return;
     const x=o.x-p.x,z=o.z-p.z,dy=o.y-height,fd=x*ux+z*uz;
     if(abs(x)>range||abs(z)>range||dy>133||dy< -98||fd< -2&&precise)return;
     const d=Math.sqrt(x*x+z*z);if(d<(precise?1.6:7)||d>range)return;
     const side=x*(-uz)+z*ux,lat=abs(side),dir=fd/d;
     let value;
     if(view!=null){
       // Both reticle and quick line rank visible sockets by the same ray.
       // Preserve the quick line's eligibility rules for moving supports.
       if(fd<=0)return;
       // All remaining TPS penalties are non-negative. Skip trigonometry
       // for candidates whose bearing already loses to a visible socket.
       if((1-dir)*190>=best)return;
       const angle=Math.atan2(dy,d),dist=hypot(d,dy);
       value=(1-dir)*190+abs(angle-lookPitch)*59+dist*.056;
       if(!precise){
          // A shallow camera angle must not bias every shot towards a
          // distant, low socket behind the next two intersections.
          value+=Math.max(0,d-64)*.34;
          if(dy<2.3)value+=9+Math.max(0,-dy)*.38
       }
     }else if(precise){
       const ang=Math.atan2(dy,d),dist=Math.sqrt(x*x+z*z+dy*dy);
       const pitchError=abs(ang-lookPitch);
       value=(1-dir)*177+pitchError*31+dist*.081+Math.max(0,dist-104)*.16;
       if(dir<.13&&d>7)value+=49;
       if(!moving){
         if(o.block.anchorOnly)value+=27;
         if(o.block.rail)value+=4.4;
         if(o.block.pole)value+=33;
         if((o.x-o.block.x)*x>0&&(o.z-o.block.z)*z>0)value+=4.9
       }else{
         if(o===p.board)return;
         value-=9.1+4*(o.kind==='train');
         if(o.liner&&pitchError<.523&&dir>.793)value-=28.2;
         if(o.kind==='rotor')value-=16+(o.hot?12:0);
         if(o.kind==='wheel'&&o.y<8)value+=7
       }
       if(!shore&&hint.active){
          const gap=hypot(o.x-hint.x,o.z-hint.z,(o.y-hint.y)*.66);
          if(gap<17&&dir>.43)value-=Math.max(0,18-gap*.67)
       }
     }else{
       let rangeGoal=clamp(36+p.speed*.56,33,69),targetY=p.y>77?5:p.air?19:24;
       value=70*(1-dir)+abs(d-rangeGoal)*.248+abs(dy-targetY)*.327+abs(lat-12)*.122;
       if(fd<7)value+=58;
       if(dy<2.3)value+=14+Math.max(0,-dy)*.34;
       if(d<18)value+=12;
       if(lat<3.6)value+=3.26;
       if(lateral&&lateral===Math.sign(side))value+=3.25;
       if(moving)value+=o.kind==='rotor'?(o.hot?-17:-8):5;
       else{
         if(o.block.rail)value+=7.1;
         if(o.block===lastHook?.block)value+=9;
         if((o.x-o.block.x)*x>0&&(o.z-o.block.z)*z>0)value+=23
       }
     }
     if(value<best&&clearCast(silkScan,eye,o)){choice=o;best=value}
   }
   for(let o of find(p.x,p.z))consider(o);
   if(precise&&movers===world.movers&&world.liner?.active)consider(world.liner,true);
   for(let o of movers)if(precise||o.glideHook&&p.board!==o)consider(o,true);
   return choice
 }
 function whip(h,around){
    afterglow=null;
    const blast=11.24+(gear().dash||0)*1.28;
    p.vx+=sin(p.a)*blast;p.vz-=cos(p.a)*blast;
    p.vy=Math.min(h.arc?36:25.3,p.vy+7.8);p.snapBurst=.657;p.burst=.41;
    p.energy=Math.min(1,p.energy+(around?.288:.211));
    score(around?'绕檐弹射':'借势弹射',around?331:253);
    event('whip',h.travel);mixer.fx?.('dash',.91)
 }
 function release(launch=false,manual=false,leap=false){
    if(!hook)return;
    let h=hook;
    if(p.pounce?.state===0)p.pounce=null;
    lastHook=h.target;
    if(h.long){
       if(leap){exitArc(p,h,true)}
       else if(launch&&p.air){
          p.slackHeld=getKey('s')?.61:0;
          let v=releaseLong(p,h,hint.long?0:gear().dash||0);
          p.swingExit=.776;p.arcAir=1.63;p.castSide=h.side;
          if(h.duration>.157&&h.travel>4.81){
             score(v.peak?'长索弹射':v.water>4?'踏浪摆荡':v.wrap?'绕角摆荡':'长索摆荡',v.peak?289:v.water>4||v.wrap?172:92);
             event('swing',{length:h.travel,low:h.low,manual});
             if(v.peak){event('whip',h.travel);mixer.fx?.('dash',.91)}
             event('castOff',v)
          }
       }
       longHeld=true;chosen=null;rescan=0
    }else if(h.swivel){
       p.swivel=null;
       if(launch&&p.air){
          let v=castOff(p,h,gear());
          if(h.duration>.23){
             let pts=(v.peak?331:105)+Math.min(2,v.laps)*194;
             score(v.peak?'金弧弹射':v.laps?'环楼飞跃':'弧线变向',pts);
             event('turnOut',v);
             mixer.fx?.('dash',v.peak?.968:.55)
          }
       }
    }else if(launch&&p.air&&!h.zip){
       if(h.arc||leap)exitArc(p,h,leap);
       else{
          let snap=clamp(1.5*h.duration,.12,1);
          p.vy=clamp(Math.max(p.vy*.69,1.1)+4.4+snap*3.32,4.8,p.y>90?10:19.1);
          p.vx+=sin(p.a)*(2.51+snap*2.44);p.vz-=cos(p.a)*(2.51+snap*2.44);
       }
       const gold=!leap&&timer-h.litAt<.102;
       if(manual&&gold)p.sweet=true;
       if(h.duration>.27&&h.travel>7.6||p.sweet||gold){
         const around=h.wrapped&&h.turn>.025;
         score(around?'绕檐摆荡':h.low&&p.speed>23?'贴地掠影':p.speed>39?'破风摆荡':'飞索摆荡',around?159:h.low?117:74);
         event('swing',{length:h.travel,low:h.low,manual});
         if(h.target.kind==='rotor')turbineLeap(h.target,false);
         if(manual&&p.sweet&&!leap)whip(h,around);
         else if(!manual&&gold&&h.quick)afterglow={h,around}
       }
    }
    hook=null;p.handTarget=null;p.hooked=p.zip=p.sweet=false;ready=.146;focus=null
 }
 const manualLine=()=>!!hint.long||enableLong();
 function previewLong(steer=0){
    const yaw=viewYaw(),pilot=yaw==null?p:{x:p.x,y:p.y,z:p.z,vx:p.vx,vz:p.vz,a:yaw,air:p.air,speed:p.speed};
    const aim=hint.long?hint.long.target:swiftInRange(pilot,lastHook,steer);
    return longSocket(pilot,find,silkScan,lastHook,steer,reach07(),aim,yaw==null?null:lookPitch)
 }
 function dropLine(o){
    if(!o)return false;
    if(hook)release(false);
    unboard(true);
    p.a=viewYaw()??p.a;
    refreshJump();hook=castLong(p,o,reach07());
    p.swingExit=p.slackHeld=0;
    p.kickWindow=p.shot=0;
    longHeld=false;rescan=0;chosen=null;focus=hook;
    event('hook',o);event('cast',hook);
    mixer.latch();return true
 }
 function stepLong(dt,steer,gas,brake,shift,view){
    let h=hook,passes=h.passes,roll=h.wrapped,sweet=p.sweet;
    if(shift&&p.dashCD<=0&&p.energy>=.237){
       p.energy-=.237;p.dashCD=.747;
       p.burst=.386;h.pump=.448;mixer.fx?.('dash',.574)
    }
    h.pump=Math.max(0,h.pump-dt);
    guideCable(h,p,silkScan);
    // The flying club's authored gates include an intentional street skim.
    advanceLong(p,h,dt,{steer,reel:+brake- +gas,thrust:h.pump>0,course:!!hint.long?.v,view},lineFloor);
    if(hint.long?.v?.style==='pay')h.signal=p.y<2.192&&p.vy>-.6&&h.duration>.38;
    p.bank=damp(p.bank,steer*.442-h.roll*.427,7.8,dt);
    p.climbing=p.dive=false;
    if(h.passes>passes)event('arcLow',h);
    if(h.wrapped>roll){event('corner',h);mixer.fx?.('snag',.19)}
    if(p.sweet&&!sweet){event('arcPeak',h);mixer.fx?.('baton',.24)}
 }
 function attachOrbit(side){
    p.a=viewYaw()??p.a;
    let m=pivots.pick(p,hook?.target,side,hint.spire);
    if(!m){
       toast('靠近塔楼，朝向楼身再试一次',1.41);return false
    }
    if(hook)release(false);
    p.aim=false;bufferQ=false;aimPoint=requested=null;
    unboard(true);refreshJump();hook=windOn(p,m,hint.trial?.dir||side);
    first=0;delay=0;p.kickWindow=0;
    focus=hook;mixer.latch();event('windOn',m);
    return true
 }
 function climbOut(o){
    // Choose a usable point just inside the rim on the visible side of the roof.
    if(o.windGate)return {x:o.x,y:o.block.h+.036,z:o.z};
    if(!o.block)return {x:o.x,y:o.y+.053,z:o.z,launch:o.kind==='rotor'};
    let b=o.block;
    const headroom=enableLaunch()?3.71:1.74;
    let x=b.x+o.i*Math.max(0,b.w*.5-1.4),z=b.z+o.j*Math.max(0,b.d*.5-1.4),y=crest(b,x,z)+.053;
    if(b.roundWall){
       // Plant on the flat of a facet. Move along its tangent when a
       // long rooftop air handler would block the next jump.
       const r=roundPost(b)-.33;
       const unit=near(b.x,b.z).find(c=>abs(b.x-c.x)+abs(b.z-c.z)<.05&&c.bottom>b.h-.01&&c.bottom<b.h+.74);
       const narrow=unit&&r-Math.min(unit.w,unit.d)*.5<1.562;
       const tangent=unit&&(narrow||Math.max(unit.w,unit.d)>Math.min(unit.w,unit.d)*1.15)?
           (unit.w>unit.d?-.84:.84):0;
       x=b.x+o.i*(r+tangent);z=b.z+o.j*(r-tangent)
    }
    for(let s of near(x,z)){
       if(s===b||s.pole||s.h<=y||s.bottom>y+headroom||abs(x-s.x)>s.w*.5+.459||abs(z-s.z)>s.d*.5+.459)continue;
       if(s.h-y<4.12)y=s.h+.058;
       else{
          if(enableLaunch()&&!b.anchorOnly&&!b.ridge&&o.i&&o.j){
             // Tiers of a clock tower can be too narrow for the normal
             // 1.4 m inset. Search along the near edge, keeping the head clear.
             for(const [i,j] of [[.735,.735],[.397,.397],[.394,.94],[.94,.394],[.338,.338]]){
                const u=b.x+o.i*(b.w*.5-i),v=b.z+o.j*(b.d*.5-j);
                if(!near(u,v).some(k=>k!==b&&!k.pole&&!k.anchorOnly&&k.h>b.h+.038&&
                   !(k.bottom>b.h+headroom+.065)&&abs(u-k.x)<k.w*.5+.495&&abs(v-k.z)<k.d*.5+.495)){
                     return {x:u,y:b.h+.048,z:v}
                }
             }
          }
          return {x:o.x+o.i*.62,y:o.y+.48,z:o.z+o.j*.62,launch:true}
       }
    }
    return {x,y,z,launch:o.block.anchorOnly}
 }
 function sling(o,zip=false){
   if(!o)return false;
   let dx=o.x-p.x,dz=o.z-p.z,dy=o.y-p.y-1.62,d=hypot(dx,dz);
   if(hook)release(false);
   if(d<.86&&!zip)return false;
   p.a=viewYaw()??p.a;
   const speed=Math.max(0,p.speed);
   p.pounce=null;
   hook={x:o.x,z:o.z,y:o.y,len:hypot(d,dy),target:o,zip,side:dx*cos(p.a)+dz*sin(p.a)<0?-1:1,duration:0,travel:0,low:false,apex:Math.max(p.y,o.y)};
   if(zip){
     hook.rising=o.kind==='rotor'&&o.hot;hook.to=climbOut(o);hook.from={x:p.x,y:p.y,z:p.z};
     hook.span=clamp(hypot(d,dy)/92+.135,.27,1.61);
     if(o.liner){hook.liner=joinDeck(p,o);hook.span=hook.liner.span}
     hook.peak=o.kind==='lift'?clamp(2.1+d*.12,3.246,26.7):clamp(2.1+d*.05,2.3,8.77);
     if(o.electric){hook.span=clamp(.287+d/78,.347,1.947);hook.peak=clamp(2.03+d*.088,3.37,11.375)}
     if(o.drive&&o.path){hook.span=o.path.span;hook.peak=o.path.h}
     if(enableLaunch()&&ceiling===237&&!o.drive&&!o.liner&&!hint.shot&&!o.windGate){
        if(!chartReel(hook,near)){
           hook=null;return false
        }
        Object.assign(hook,{chain:[o],paid:0,wrapped:0,corner:0,spool:hook.len});
     }
     p.trick=null;p.zip=true;p.vy=0;p.vx=p.vz=0;
     if(o.windGate){hook.span=clamp(hypot(d,dy)/(86+Math.min(44,speed)*.82)+.118,.243,1.92);hook.peak=clamp(3.12+d*.075,3.12,13.524)}
     if(enableLaunch()&&!o.drive&&o.block&&!hint.shot&&!o.windGate){
        p.pounce=spotLaunch(p,hook);openSide(p.pounce,near,p.a)
     }
     p.burst=.35;
     mixer.fx?.('dash',.45)
   }else{
     Object.assign(hook,{quick:true,chain:[o],paid:0,wrapped:0,corner:0,spool:hook.len,force:0});
     let grounded=!p.air;
     // Keep authored inputs on their original timetable. Manual touch
     // and pad controls can use the same arc as a mouse cast.
     if(!hint.hands&&!hint.trial&&!hint.long&&!hint.lookout&&!hint.shot&&!hint.bell&&
        !hint.mail&&!hint.paint&&!hint.tide&&(enableGrip()||getKey('line')||taps.has('line'))){
        // A rooftop spawn can be flagged airborne while the soles are
        // still within the landing tolerance. Clear that ledge on catch.
        if(p.air&&abs(p.vy)<.5&&p.airTime<.09)p.vy=11;
        catchArc(p,hook,1.58,p.a)
     }
     else if(grounded){
       p.vy=clamp(14.45+dy*.262,12.2,27.2);
       p.vx=sin(p.a)*Math.max(15,speed);p.vz=-cos(p.a)*Math.max(15,speed);
       p.y+=.13
     }else{
       p.vy=clamp(p.vy*.54+3.51+Math.max(0,dy)*.149,-4.2,17.8);
       p.vx+=sin(p.a)*2.53;p.vz-=cos(p.a)*2.53
     }
   }
   refreshJump();unboard(!zip);
   p.gliding=p.aim=p.dive=false;p.air=p.hooked=true;
   p.handTarget=hook;p.landing=0;p.sweet=false;ready=0;
   mixer.latch();event('hook',o);return true
 }
 function endFork(){
    p.fork=null;p.hooked=false;p.speed=hypot(p.vx,p.vz);
    p.aim=false;p.handTarget=null;bufferQ=false;lastAim=0;pullDelta=0;comboBow=false
 }
 function drawFork(){
    if(p.forkCD>0||p.energy<.31){
       if(p.forkCD<.77)toast('双索正在回收',.81);return
    }
    let was=!!hook;
    release(false);unboard(true);p.trick=null;
    p.gliding=p.dive=p.climbing=p.aim=false;p.kickWindow=0;first=0;
    bufferQ=false;aimPoint=requested=null;pullDelta=0;
    p.a=viewYaw()??p.a;
    refreshJump();p.fork=holdFork(p,scan,find,gear(),was);p.hooked=true;
    p.vx*=.254;p.vz*=.254;p.vy=clamp(p.vy*.27,-3,6);p.speed=hypot(p.vx,p.vz);
    p.shot=p.burst=p.snapBurst=0;
    mixer.fx?.('drawbow',.64);event('nock')
 }
 function shootFork(){
    const h=p.fork,v=impulse(h,gear());
    endFork();p.vx=v.x;p.vz=v.z;p.vy=v.y;p.speed=v.speed;
    p.y+=.083;p.air=true;p.landing=0;delay=.287;ready=.16;
    p.shot=highTime;p.burst=v.peak?.764:.564;p.launchFlash=.455;
    p.forkPeak=v.peak;p.forkCD=v.peak?1.12:1.52;p.dashCD=.284;p.jumpCD=.16;
    p.energy=Math.max(0,p.energy-(v.peak?.18:.314));
    score(v.peak?'金弦穿云':h.from?'摆荡换双索':'双索弹射',v.peak?327:h.from?198:148);
    event('bow',{peak:v.peak,speed:v.speed,anchor:h.anchors.filter(q=>!q.kite).length,swing:h.from});
    mixer.fx?.('unspool',v.peak?.8:.59)
 }
 function bounce(steer,climb=false){
    refreshJump();p.wallCD=.38;p.jumpRise=.38;
    let wx=p.wallX,wz=p.wallZ;
    let mag=hypot(wx,wz)||1;wx/=mag;wz/=mag;
    const along=(p.vx*wz-p.vz*wx),up=Math.max(13.14,Math.min(24,p.vy*.72+11.8));
    const dir=steer?(steer===1?-1:1):Math.sign(along||sin(p.a)*wz+cos(p.a)*wx);
    const yaw=viewYaw();
    const back=climb&&!steer&&(yaw==null||sin(yaw)*wx-cos(yaw)*wz<-.52);
    const cross=back?14.2:steer?16:22.4;
    // Keep an outward component even when the camera points into the wall.
    const lateral=yaw==null?dir*clamp(Math.abs(along)*1.14+5.7,steer?20.9:9,42):
       steer?steer*20.9:(sin(yaw)*wz+cos(yaw)*wx)*17;
    release(false);p.vx=cross*wx+wz*lateral;p.vz=cross*wz-wx*lateral;
    p.a=Math.atan2(p.vx,-p.vz);p.vy=up;p.speed=hypot(p.vx,p.vz);p.air=true;
    p.y+=.081;p.trick=null;p.bank=0;p.landing=p.wallTime=p.kickWindow=p.wallKick=0;
    p.hurdle=.38;p.climbing=p.gliding=false;ready=.21;delay=.219;p.burst=.247;p.jumpCD=.18;
    if(back){
       p.vy=Math.max(19.6,up);p.hurdle=p.wallCD=.28;p.climbReturn=.69
    }
    p.energy=Math.min(1,p.energy+.147);score('反蹬折返',167);event('kick');mixer.fx?.('dash',.47)
 }
 function launch(u=0,v=12.21,w=0){
    refreshJump();p.wallRun=null;
    if(p.fork)endFork();
    release(false);unboard(true);
    p.air=true;p.vy=Math.max(v,p.vy);p.vx+=u;p.vz+=w;p.y+=.15;
    p.landing=0;p.jumpCD=.186
 }
 function footJump(view){
    if(!p.air||coyote>0){
       // Keep current horizontal momentum once, including a running start.
       launch(0,12.28,0);p.jumpRise=.49;
       mixer.fx?.('dash',.25);event('jump')
    }else if(!p.doubleUsed){
       cancelJump();p.doubleUsed=true;
       p.pounce=p.trick=null;p.gliding=p.dive=p.climbing=false;
       p.shot=p.hurdle=p.wallKick=p.kickWindow=p.landing=p.swingExit=0;
       p.vy=Math.max(p.vy,13.76);p.jumpRise=.53;p.airKick=.44;
       p.vx+=(view?.moving?view.x:sin(p.a))*1.9;p.vz+=(view?.moving?view.z:-cos(p.a))*1.9;
       mixer.fx?.('dash',.41);event('doubleJump')
    }
 }
 function glide(on){
   if(p.gliding===on)return;
   if(on){
      release(false);
      p.a=viewYaw()??p.a;
      let velocity=Math.max(21,hypot(p.vx,p.vz));
      p.vx=sin(p.a)*velocity;p.vz=-cos(p.a)*velocity;
      p.vy=clamp(p.vy*.53+1.41,-5.6,8.6);
      p.trick=null;
      mixer.fx?.('wings',.8);event('glide');score('飞燕展翼',p.airTime>1.38?72:21)
   }
   p.gliding=on
 }
 function trick(steer,brake){
    if(p.trick||p.trickCD>0||p.zip||p.dive||!p.air)return;
    if(p.gliding)glide(false);
    if(hook)release(true);
    const axis=steer?1:brake?2:0;
    const dir=steer?-steer:axis===2?1:-1;
    p.trick={axis,dir,t:0,duration:axis===0?.57:axis===1?.51:.65};
    p.trickCD=.71;p.vy=Math.max(p.vy*.72,2.94);
    p.vx+=sin(p.a)*3.1;p.vz-=cos(p.a)*3.1;
    mixer.fx?.('dash',.44)
 }
 function dash(ux,uz){
    if(p.dashCD>0||p.zip||p.energy<.31)return;
    p.energy=Math.max(0,p.energy-.319);p.dashCD=.617;p.burst=.354;
    let move=Math.max(0,p.vx*ux+p.vz*uz),sp=clamp(move+20,32,58+(gear().dash||0)*3);
    p.vx=ux*sp;p.vz=uz*sp;p.vy=Math.max(p.vy,p.gliding?3.1:8.8);
    if(timer-lastDash>.79)score('脉冲加速',52);
    lastDash=timer;mixer.fx?.('dash',.77);event('dash')
 }
 function flight(dt,steer,gas,brake,dive,shift,view){
   if(p.slackHeld>0){
      p.slackHeld=brake?Math.max(0,p.slackHeld-dt):0;
      brake=false
   }
   if(hook?.swivel){
      let previous=hook.laps,tension=hook.sweet;
      windAdvance(p,hook,dt,gas,brake,steer,shift);
      const stage=hint.trial;
      if(stage)hook.sweet=p.sweet=stage.out&&Math.abs(stage.ring.q+stage.skips*360-hook.accum*180/PI)<16.38;
      if(hook.laps!==previous){
         event('windLap',{mark:hook.target.i,lap:hook.laps,dir:hook.dir});
         if(hook.laps<=2)score(hook.laps===1?'一圈环楼':'双圈环楼',206)
      }
      if(hook.sweet&&!tension)event('windTick',hook.phase);
      return
   }
   if(view&&p.gliding)p.a=view.yaw+steer*.58;
   const ux=sin(p.a),uz=-cos(p.a),max=(p.shot>0?87:52)+(gear().dash||0)*2;
   let control=1.4,gravity=23.86;
   p.climbing=false;p.dive=dive;
   if(dive){
     if(hook)release(false);
     p.gliding=false;p.trick=null;p.shot=0;
     p.vy=Math.max(-69,p.vy-99*dt);
     p.vx*=Math.exp(-dt*5.19);p.vz*=Math.exp(-dt*5.19);control=4.7
   }else if(shift&&p.burst<=0&&p.shot<=0){
      if(view&&!p.gliding)dash(view.moving?view.x:sin(view.yaw),view.moving?view.z:-cos(view.yaw));
      else dash(ux,uz)
   }
   if(hook){
     let h=hook;
     if(h.target.glideHook&&h.chain.length===1){h.x=h.target.x;h.y=h.target.y;h.z=h.target.z}
     let dx=h.x-p.x,dy=h.y-p.y-1.58,dz=h.z-p.z;
     let l=Math.max(1,hypot(dx,dy,dz)),d=hypot(dx,dz),dot=dx*ux+dz*uz;
     let nx=dx/l,ny=dy/l,nz=dz/l;
     if(!h.arc){
        // Timed lessons and scripted routes keep their authored transfer.
        const thrust=(20.7+Math.max(0,dy)*.25)*clamp(d/9,.43,1)*tuned('pull');
        p.vx+=nx*thrust*dt;p.vz+=nz*thrust*dt;
        p.vy+=Math.max(-.09,ny)*thrust*dt;
        // Keep a small margin for lateral movement. Once taut, project off
        // outward radial velocity; preserve the tangent for release.
        h.len=Math.max(5.1,Math.min(h.len-dt*7.26,l+clamp(d*.13,1.4,3.27)));
        h.force=clamp((l-h.len+2.31)*.295,0,1);
        let radial=p.vx*nx+p.vy*ny+p.vz*nz;
        if(h.target.glideHook&&h.chain.length===1)radial-=h.target.vx*nx+h.target.vy*ny+h.target.vz*nz;
        if(l>=h.len&&radial<0&&dy>0){
          const tension=Math.min(-radial+(l-h.len)*5.13,dt*117);
          p.vx+=nx*tension;p.vy+=ny*tension;p.vz+=nz*tension
        }
        let surge=clamp((30-l)*.28,0,6.73);
        p.vx+=ux*(5.2+surge)*dt;p.vz+=uz*(5.2+surge)*dt;
     }else dot=dx*h.arc.fx+dz*h.arc.fz;
     if(p.y<7&&h.duration>.42)h.low=true;
     h.travel+=p.speed*dt;h.duration+=dt;
     const strike=Math.min(25,p.speed*.42+4.1);
     p.sweet=h.arc?h.arc.behind>0&&p.vy>9&&h.arc.behind<.62:
        p.speed>23&&h.duration>.259&&dot>-.8&&dot<strike&&dy>-11.6;
     // The short line cue is sampled from the same tangent as the release
     // test. It never grants a boost or changes when a hook lets go.
     h.entryDot=Math.max(h.entryDot||0,dot);
     h.meter=p.sweet?.088+.361*clamp(1-dot/strike,0,1):
        dot<=-.8?.714:-.718*clamp(Math.max((dot-strike)/Math.max(1,h.entryDot-strike),1-h.duration/.26),.012,1);
     if(p.sweet)h.litAt=timer;
     if(!h.arc&&h.duration>.21&&(d<4.6||dot< -3.25||h.duration>1.76||ny<-.68&&h.duration>.69)){
        release(true)
     }
   }
   let speed=hypot(p.vx,p.vz);
   if(p.gliding){
      // Fold individual feathers before a facade can intersect them. A head-on
      // approach transfers momentum into a short automatic wall run.
      let reach=Math.max(3.05,speed*.134),left=1,right=1,bumper=1;
      let along={x:p.x,y:p.y+1.23,z:p.z};
      // The broadest model sweeps 5.3 metres when rolling. Cast from
      // both ends of the shoulder line, so a receding corner can fold it.
      const span=5.34,cx=span*cos(p.a),cz=span*sin(p.a);
      const aft={x:p.x-ux*.957,y:p.y+1.494,z:p.z-uz*.957};
      let ahead={x:p.x+ux*1.04,y:p.y+1.21,z:p.z+uz*1.04};
      for(let wall of near(p.x,p.z)){
        if(wall.h<p.y+.36||wall.bottom>p.y+2.13)continue;
        let dl=Math.min(intersect(wall,ahead,-cx,.44,-cz,.51),intersect(wall,aft,-cx,.914,-cz,.51));
        let dr=Math.min(intersect(wall,ahead,cx,.44,cz,.51),intersect(wall,aft,cx,.914,cz,.51));
        left=Math.min(left,dl);right=Math.min(right,dr);
        bumper=Math.min(bumper,intersect(wall,along,ux*reach,-.37,uz*reach,.67))
      }
      p.foldL=Math.max(.01,Math.min(left,p.foldL+dt*5));
      p.foldR=Math.max(.01,Math.min(right,p.foldR+dt*5));
      if(bumper<1){p.gliding=false;p.wallKick=.61;p.vy=Math.max(13,p.vy);p.vx*=.67;p.vz*=.67}
   }else{
      p.foldL=Math.min(1,p.foldL+dt*2.6);p.foldR=Math.min(1,p.foldR+dt*2.6)
   }
   if(p.gliding){
      const glide=gear().glide||0;
      const v=brake?10.34:(gas?36.94+glide*1.55:28.9+glide*1.24)*tuned('glide');
      let target=p.burst>0?Math.max(speed,v):v;
      let forward=damp(speed,target,brake?3.72:.78,dt);
      let down=-(brake?1.55:gas?3.87:3.05)+glide*.28-abs(steer)*.81;
      if(view)down=clamp(down+sin(lookPitch)*forward*.48,-21,-.82);
      p.vx=ux*forward;p.vz=uz*forward;
      p.vy=damp(p.vy,down,p.burst>0?1.61:3.66,dt);
      p.glideDist=(p.glideDist||0)+forward*dt;event('float',forward*dt)
   }else if(view&&!dive){
      // Air input bends momentum, including while tethered. Looking around
      // alone must neither redirect a jump nor end a swing. Briefly preserve
      // the outward impulse of a wall kick while W is still held.
      if(p.climbReturn>0&&p.hurdle<=.14&&!steer&&!brake){
         p.vx=damp(p.vx,-p.wallX*14,12,dt);p.vz=damp(p.vz,-p.wallZ*14,12,dt)
      }else if(view.moving&&p.hurdle<=(p.climbReturn>0?.14:.24)){
         const target=Math.min(max,Math.max(speed,hook?30:23.13));
         const pull=hook?2.68:3.74;
         p.vx=damp(p.vx,view.x*target,pull,dt);p.vz=damp(p.vz,view.z*target,pull,dt)
      }
      p.vy=clamp(p.vy-dt*gravity,-69,p.shot>0?57:39)
   }else{
      let pull=brake&&!hook?.arc?5.13:steer?4.58:hook?1.93:gas?1.43:.687;
      let aim=dive||brake&&!hook?.arc?0:Math.min(max,Math.max(speed,hook?30:gas?23.13:0));
      p.vx=damp(p.vx,ux*aim,pull,dt);p.vz=damp(p.vz,uz*aim,pull,dt);
      if(brake&&!hook&&p.jumpRise<=0)p.vy=Math.min(p.vy,0);
      p.vy=clamp(p.vy-dt*gravity,-69,p.shot>0?57:39)
   }
   if(hook?.arc&&advanceArc(p,hook,1.58,dt,gas,lookPitch,gravity,tuned('pull')))release(true);
   if(hook?.quick&&!p.underBridge){
      if(!wet(p.x,p.z))guardSwing(p,hook,floor(p),1.58,dt);
      else if(hook.arc)guardSwing(p,hook,0,1.58,dt)
   }
   let limit=p.burst>0?max+11:max,v=hypot(p.vx,p.vz);
   if(v>limit){let f=damp(v,limit,6.3,dt)/v;p.vx*=f;p.vz*=f}
   p.speed=hypot(p.vx,p.vz)
 }

 function turbineLeap(o,zip,rising=false){
    const hot=o.hot||rising,ux=sin(p.a),uz=-cos(p.a);
    let stride=zip?hot?56:47:Math.max(p.speed+8,hot?42:33);
    // Capture the tangential velocity of the moving tip without allowing a
    // downstroke to throw the pilot into the ground or steer them backwards.
    let tangent=clamp(o.vx*(-uz)+o.vz*ux,-11.74,11.74);
    p.vx=ux*stride-uz*tangent;p.vz=uz*stride+ux*tangent;
    let up=zip?23.844:14.62;
    p.vy=Math.max(zip?0:p.vy,up+Math.max(0,o.vy)*.743+(hot?3.67:0));
    p.speed=hypot(p.vx,p.vz);
    p.air=true;p.gliding=false;p.bank=0;p.climbing=false;p.kickWindow=0;
    p.aimTime=0;p.hurdle=0;p.rotorBurst=.921;p.rotorGold=hot;
    p.energy=Math.min(1,p.energy+(hot?.73:.312));p.burst=hot?.437:.332;
    score(hot?'金风弹射':'风轮借力',hot?342:171);
    event('rotor',{hot,index:o.index,zip});
    mixer.fx?.(hot?'wings':'dash',hot?.75:.51)
 }
 function windCable(h,dt){
    const chain=h.chain,o=h.target;
    h.corner=Math.max(0,h.corner-dt);
    const tip=chain.at(-1),count=h.wrapped;
    h.x=tip.x;h.y=tip.y;h.z=tip.z;
    h.pinched=guideCable(h,p,silkScan,true)===false;
    if(h.pinched){
       chain.length=1;h.x=o.x;h.y=o.y;h.z=o.z;h.paid=0;
       h.pinched=guideCable(h,p,silkScan,true)===false;
       if(h.pinched)return
    }
    if(!count&&h.wrapped)mixer.fx?.('snag',.123);
    h.len=hypot(h.x-p.x,h.y-p.y-1.43,h.z-p.z)+.067;
    h.spool=h.len+h.paid
 }
 function zipTo(dt){
    const h=hook,o=h.target;
    h.duration+=dt;
    const pad=p.pounce;
    if(pad&&pad.state===0){
       pad.remaining=Math.max(0,h.span-h.duration);
       if(!pad.ready&&pad.remaining<=pad.window){
          pad.ready=true;mixer.fx?.('ratchet',.295)
       }
    }
    let f=clamp(h.duration/h.span,0,1),e=f*f*(3-2*f),u=lerp(f,e,.38);
    let from=h.from,to=h.to;
    if(!o.block){
        projectReel(o,Math.max(0,h.span-h.duration),to,.72);
        h.x=o.x;h.z=o.z;h.y=o.y
    }
    let x=lerp(from.x,to.x,u),z=lerp(from.z,to.z,u),y;
    let high=to.y-from.y;
    if(high>1.7)y=from.y+high*(1-(1-u)**1.56)+sin(u*PI)*h.peak;
    else y=lerp(from.y,to.y,u)+sin(u*PI)*h.peak;
    if(h.linePath){
        const point=reelPoint(h,u,p,h.probe||(h.probe={}),near);
        if(!point){
           release(false);p.pounce=null;p.vx=clamp(p.vx*.38,-37,37);p.vz=clamp(p.vz*.38,-37,37);p.vy=clamp(p.vy,-4,7);
           toast('目标驶离，松索滑行',1.08);
           p.speed=hypot(p.vx,p.vz);p.air=true;return
        }
        x=point.x;y=point.y;z=point.z
    }
    if(o.liner&&h.liner){
       const q=reelTo(o,h.liner,f);
       x=q.x;y=q.y;z=q.z;h.x=q.grip.x;h.y=q.grip.y;h.z=q.grip.z;
       if(f>.62){let m=f>.921?1:.038;p.a+=Math.atan2(sin(o.a-p.a),cos(o.a-p.a))*m}
    }
    if(o.drive&&o.path){
       const arc=arcPosition(h.foot||(h.foot={}),from,to,o.path,u);
       x=arc.x;y=arc.y;z=arc.z
    }
    if(o.vane&&!h.linePath){
       let q=tetherPath(h,o,u,Math.max(0,h.span-h.duration)*.72);
       if(q){x=q.x;y=q.y;z=q.z}
    }
    let dx=x-p.x,dz=z-p.z;
    let vel=hypot(dx,dz)/dt;
    p.vx=dx/dt;p.vz=dz/dt;p.vy=(y-p.y)/dt;
    p.x=x;p.z=z;p.y=y;p.speed=Math.min(61,vel);
    if(h.chain&&f<1)windCable(h,dt);
    if(f>=1){
       let moving=!o.block;
       if(pad&&pad.state===0){pad.state=1;pad.t=0;pad.remaining=0}
       release(false);score(h.clearance?'绕梁收索':h.wrapped?'绕檐收索':moving?'跃上移动目标':'定点收索',(moving?182:94)+(h.clearance?111:h.wrapped?72:0));event('zip',o);
       if(o.kind==='rotor'){
          turbineLeap(o,true,h.rising)
       }else if(to.launch){
          p.vx=sin(p.a)*14;p.vz=-cos(p.a)*14;p.vy=12.24;p.speed=14;p.air=true
       }else{
          p.vx=p.vy=p.vz=p.speed=0;p.air=false;p.landing=.23;p.aimTime=0;
          if(moving)board(o,!o.liner)
       }
       ready=.196
    }
 }
 function solidLand(dt,was,held,gas,brake,dive,steer){
   skyBumper(p,was,held);
   let bob=hook?.long?hook:null,incX=p.vx,incZ=p.vz;
   if(bob)bob.kick=Math.max(0,(bob.kick||0)-dt);
   const through=skim(p,was,!!bob);
   if(through){
      if(!bob&&!dive)p.vy=Math.max(p.vy,10.1);
      score('穿桥掠水',358);event('underpass',through);
      mixer.fx?.('pass',.723)
   }
   let ground=p.underBridge||wet(p.x,p.z)?-10:floor(p);
   if(p.z<GATE&&p.y<8&&basin(p.x,-p.z)>.1){
       let cap=boatHeight(p.x,p.z,.028);
       let under=p.board?.kind==='skiff'||cap<24&&was.y<cap-.593;
       if(under){
           ground=-10;
           if(p.vy>0&&p.y>cap-1.868){p.y=cap-1.868;p.vy=0}
       }
   }
   let wall=false,wx=0,wz=0,top=-1,deck=null,face=null;
   let grounded=!p.air;
   const approach=!hook&&!held&&!dive&&!p.aim&&!p.fork&&!p.board&&!p.trick&&!p.gliding&&
      !p.pounce&&p.shot<=0&&p.hurdle<=0&&p.wallCD<=0&&p.burst<=0&&
      (p.air||gas&&!brake)&&p.speed<28&&p.vy>-37;
   // Reach out just before contact. Waiting for the narrower walking
   // collision radius would shove a ground approach back by 28 cm.
   let closeFace=null;
   for(let o of near(p.x,p.z)){
     let radius=p.air?(p.pounce?.state===2?clamp(.446+p.pounce.t*1.96,.446,.691):.691):.446,rx=o.w*.5+radius,rz=o.d*.5+radius;
     if(o.bottom>=p.y+1.781&&o.bottom>was.y+1.776)continue;
     let gap=0;
     if(o.roundWall){
        if(abs(o.x-p.x)>=o.w/1.68+radius||abs(o.z-p.z)>=o.d/1.68+radius)continue;
        gap=drumGap(o,p.x,p.y,p.z);
        if(gap>=radius)continue
     }else if(abs(o.x-p.x)>=rx||abs(o.z-p.z)>=rz){
        if(approach&&p.y<o.h-.39){
           const dx=p.x-o.x,dz=p.z-o.z,d=abs(dx)-o.w*.5,r=abs(dz)-o.d*.5;
           if(d<.74&&r<-.47)closeFace={b:o,nx:Math.sign(dx),nz:0};
           else if(r<.74&&d<-.47)closeFace={b:o,nx:0,nz:Math.sign(dz)}
        }
        continue
     }
     const h=o.ridge?crest(o,p.x,p.z):o.h;
     if(was.y>=h-(grounded?.566:.397)||p.y>=h+.067&&was.y>=h-1.21){
        // Landing and walking use the same sole width, even though the arms
        // need more clearance when swinging past a wall.
        if(o.roundWall?gap<.446:abs(o.x-p.x)<o.w*.5+.446&&abs(o.z-p.z)<o.d*.5+.446)ground=Math.max(ground,h+.031);
        continue
     }
     if(p.y>h+.011)continue;
     if(bob&&o.bottom>1.94&&was.y+1.779<=o.bottom+.064&&p.vy>=0){
        p.y=o.bottom-1.788;
        if(p.vy>2.1)p.vy=-Math.min(9,p.vy*.296);else p.vy=0;
        continue
     }
     if(o.rail&&!bob&&p.vy>0&&held&&was.y<o.h+.67)continue;
     if(o.roundWall){
        // A continuous normal avoids changing velocity abruptly when one
        // arm crosses the seam between two glazed facets.
        const dx=p.x-o.x,dz=p.z-o.z,d=hypot(dx,dz);
        wx=d>.0001?dx/d:-sin(p.a);wz=d>.0001?dz/d:cos(p.a);
        const excess=radius+.007-gap;
        p.x+=wx*excess;p.z+=wz*excess;
        const into=Math.min(0,wx*p.vx+wz*p.vz);
        p.vx-=into*wx;p.vz-=into*wz;
        top=Math.max(top,h);wall=true;continue
     }
     if(was.y+1.72<=(o.bottom||0)+.092&&p.vy>0){
        const lx=rx-abs(o.x-p.x),lz=rz-abs(o.z-p.z);
        if((held||gas&&!brake||p.wallKick>0)&&Math.min(lx,lz)<5.2){
          // Swing out around the lip of a projecting roof instead of
          // repeatedly climbing into its underside.
          if(lx<lz){
            wx=Math.sign(p.x-o.x)||1;p.x=o.x+wx*(rx+.024);p.vx=wx*3.73
          }else{
            wz=Math.sign(p.z-o.z)||1;p.z=o.z+wz*(rz+.024);p.vz=wz*3.73
          }
          top=Math.max(top,h);wall=true;continue
        }
        if(held&&o.bottom>2){p.vy=4.12;continue}
        p.y=o.bottom-1.785;p.vy=Math.min(0,p.vy);continue
     }
     if(abs(o.x-was.x)>=rx||abs(o.z-was.z)<rz&&rx-abs(p.x-o.x)<rz-abs(p.z-o.z)){
         wx=Math.sign(was.x-o.x)||Math.sign(p.x-o.x)||1;
         p.x=o.x+wx*(rx+.007);p.vx=0;
     }else{
         wz=Math.sign(was.z-o.z)||Math.sign(p.z-o.z)||1;
         p.z=o.z+wz*(rz+.007);p.vz=0
     }
     top=Math.max(top,h);wall=true;face=o
   }
   let liner=world.liner;
   if(liner?.active&&abs(p.x-liner.x)<47&&abs(p.z-liner.z)<47){
      let y=floorOn(p,liner);
      const stay=p.board===liner;
      if(stay||p.seaExit<=0&&p.air&&p.vy<=.07&&was.y>=y-.586&&p.y<=y+.127){
         let surface=walkOn(p,liner,stay);
         if(surface!==false&&surface>ground){
            if(stay)p.y=surface;
            if(stay||p.y<=surface+.058){deck=liner;ground=surface}
         }
      }
   }
   if(p.board&&p.board!==deck&&!onDeck(p.board)){
      if(p.board===liner)p.seaExit=.238;
      unboard(p.board===liner||p.board.kind==='cloudtram')
   }
   for(let m of movers){
     if(m.kind==='rotor'||!Number.isFinite(m.y)||abs(p.x-m.x)>10||abs(p.z-m.z)>10)continue;
     let level=m.deckTilt?deckLevel(m):m.y;
     if(level<ground-.13)continue;
     if(p.board!==m&&(p.vy>1.7||was.y<level-.497||p.y>level+.29))continue;
     if(onDeck(m)){
        deck=m;ground=level+.032;
        if(m.deckTilt&&p.board===m)p.y=ground
     }
   }
   if(approach&&!deck&&(face||closeFace)&&(enableWall()||p.climbReturn>0)&&enableGrip()&&
      !hint.trial&&!hint.bell&&!hint.mail&&!hint.lookout&&!hint.hands&&
      (face&&gripFace(p,face,wx,wz,near)||closeFace&&gripFace(p,closeFace.b,closeFace.nx,closeFace.nz,near))){
      coyote=0;cancelJump();p.airKick=p.jumpRise=p.climbReturn=0;
      focus=null;updateTarget=0;mixer.fx?.('snag',.22);return
   }
   if(wall){
      if(p.gliding){p.gliding=false;p.wallKick=.4}
      let side=wx*cos(p.a)+wz*sin(p.a);
      if(p.air&&!dive&&!p.fork&&(wx||wz)&&p.hurdle<=0){p.wallX=wx;p.wallZ=wz;p.kickWindow=.216}
      if(bob&&p.air){
         // A taut long line rolls the rider back away from a facade instead
         // of invoking the short-line automatic wall climb.
         const impact=-(incX*wx+incZ*wz);
         p.climbing=false;p.wallTime=0;
         if(impact>2.6&&bob.kick<=0){
            let kick=Math.min(20.2,Math.max(6.28,impact*.687));
            p.vx+=wx*kick;p.vz+=wz*kick;
            p.vy=Math.max(p.vy*.61,4.8);p.speed=hypot(p.vx,p.vz);
            bob.kick=.48;bob.kicks=(bob.kicks||0)+1;
            if(impact>7&&bob.kicks<=2)score('蹬墙回摆',98);
            mixer.fx?.('snag',.316);event('arcFoot',impact)
         }
      }else if(p.air&&!dive&&!p.fork&&(held||p.wallKick>0||p.shot>0||gas&&!brake)){
         p.wallTime+=dt;p.climbing=true;p.gliding=false;
         const run=hypot(p.vx,p.vz);
         p.vy=Math.max(p.vy,p.shot>0?28:held?21.73:run>6.6?12.8:9.81);
         if(p.wallTime>=.244&&p.wallTime-dt<.244){
            score(run>8?'越墙疾走':'垂直攀升',89);event('wall')
         }
         p.bank=side*.52;
         if(top-p.y<1.09){
            p.vy=Math.max(p.vy,11.54);
            p.vx+=sin(p.a)*2.18;p.vz-=cos(p.a)*2.18
         }
      }else if(!p.air&&gas&&top<p.y+1.55){
         p.vy=6.64;p.y+=.06;p.air=true
      }
   }else{p.climbing=false;p.wallTime=0}
   // Raised pavements and short awnings can enter the contact footprint
   // from the side. Redirect a descending arc before a landing consumes it.
   if(hook?.arc&&held&&!dive&&p.y<=ground+.09&&p.vy<=0&&!deck){
      p.y=Math.max(p.y,ground+.065);p.vy=7.6
   }
   if(p.y<=ground+(!p.air&&p.z<GATE?.318:.059)&&p.vy<=0){
      p.y=ground;
      if(p.air){
        let fall=-p.vy;
        if(!bob&&!dive&&deck?.kind==='ferry'&&p.trick&&p.arcAir>0&&p.speed>12&&p.vaultCD<=0){
           p.vaultCD=.719;p.vy=8.41;p.y+=.108;
           score('点船腾跃',179);mixer.fx?.('pass',.31);return
        }
        // Preserve a press just before touchdown. The first step off
        // this ledge belongs to the same swing, even at a low frame rate.
        if(bob&&held&&!dive&&!deck&&!bob.ground&&bob.duration<.134&&bob.y>ground+3.7){
           bob.ground=true;bob.launchStep=true;bob.start=ground;
           p.vy=clamp(10.271+.211*(bob.y-ground),11.26,21.61);
           p.y+=.135;p.airTime=0;p.landing=.13;
           p.vx=sin(p.a)*Math.max(15.35,p.speed);p.vz=-cos(p.a)*Math.max(15.35,p.speed);
           p.speed=hypot(p.vx,p.vz);slipClutch(p,bob);return
        }
        if(!bob&&held&&!dive&&!brake&&!deck&&ground>2.3&&p.speed>16&&p.vaultCD<=0){
           release(false);p.vaultCD=.66;p.vy=11.4;p.y+=.13;p.trick=null;p.gliding=false;
           p.vx*=.931;p.vz*=.931;p.speed=hypot(p.vx,p.vz);p.landing=.134;ready=.083;
           p.airTime=0;score('点檐借力',115);mixer.fx?.('dash',.34);return
        }
        if(fall>12||p.airTime>.44)p.landing=.31;
        if(dive&&fall>28){
          p.smash=.48;score('流星落地',128);event('slam',fall);
          mixer.fx?.('hit',.53)
        }else if(fall>21)mixer.fx?.('hit',.18);
        if(p.gliding&&p.glideDist>35)score('长风滑翔',Math.min(260,Math.round(p.glideDist*.69)));
        event('land',{fall,distance:p.glideDist||0});
        release(false);p.trick=null;p.speed=gas?Math.min(9.48,p.speed):0;
        p.lastLand=timer;p.airTime=0;
        if(held)ready=.023
      }
      if(deck)board(deck);
      p.doubleUsed=false;p.airKick=p.jumpRise=0;
      p.kickWindow=p.shot=0;p.air=p.dive=p.gliding=false;p.vy=0;p.glideDist=0;
   }else if(!p.air){coyote=.11;p.air=true;unboard(true)}
   if(!bob&&!dive&&p.arcAir>0&&p.y<.18&&p.air&&p.vy<0&&p.speed>9.61&&wet(p.x,p.z)){
       p.y=.18;p.vy=7.361;p.arcAir=Math.max(0,p.arcAir-.731);
       mixer.fx?.('pass',.32);score('踏浪借力',127)
   }
   if(p.y<-.29&&(wet(p.x,p.z)||p.z<GATE&&ground<=-9)){
      if(p.z<GATE){
         const spot=recover(p.x,p.z,1.38,(x,z)=>!near(x,z).some(o=>!o.pole&&abs(o.x-x)<o.w*.5+.62&&abs(o.z-z)<o.d*.5+.62));
         p.x=spot.x;p.z=spot.z;init(spot.y);toast('已回到最近的岸边',1.23);event('water');return
      }
      let side=p.x<-80;p.x=side?-146:-18;p.y=.32;
      init(floor(p));p.a=side?-PI/2:PI/2;toast('渡船送你回到滨江步道',1.51);
      event('water')
   }
 }
 function breakRun(reason,steer=0){
    const data=leaveWall(p,reason,steer);
    if(data.m>2.9){
       if(data.perfect){
          score('金角飞跃',271+minmaxTurns(data.turns)*19);
          p.energy=Math.min(1,p.energy+.161);
          mixer.fx?.('dash',.82)
       }else if(data.kick){score('走壁反蹬',107);mixer.fx?.('dash',.42)}
       else if(reason==='top'){score('翻身上檐',122);mixer.fx?.('foldout',.37)}
       event('wallOut',data)
    }
 }
 function minmaxTurns(n){return Math.min(6,Math.max(0,n))}
 // Per-runner scratch space. No reference survives a physics substep.
 const was={x:0,y:0,z:0},inputDirection={yaw:0,moving:false,x:0,z:0};
 const trackedKeys=['e','b','q',' ','line','shift','1','4'];
 const cooldowns=['swingLaunch','climbReturn','swingExit','arcAir','wallCD','seaExit','snapBurst','vaultCD','burst','dashCD','trickCD','landing','jumpCD','smash','trigger','wallKick','forkCD','shot','kickWindow','hurdle','launchFlash'];
 let trial;
 const valid=k=>!trial||(!trial.cut&&k==='4')||!trial.assist&&('ad'.includes(k)||!trial.cut&&(k==='w'||k==='s'||k==='shift'));
 const key=k=>{
    if(k==='b'&&carried)return false;
    if(!valid(k))return !!(trial?.assist&&!trial.cut&&(k==='s'&&trial.reel===1||k==='w'&&trial.reel===-1));
    return (hint.hands?hint.hands.has(k):!!getKey(k))&&!(k==='4'&&trial?.release)
 },hit=k=>valid(k)&&(taps.has(k)||key(k)&&!previous[k]);
 function step(dt){
   p.rotorBurst=Math.max(0,p.rotorBurst-dt);
   coyote=Math.max(0,coyote-dt);jumpBuffer=Math.max(0,jumpBuffer-dt);
   p.airKick=Math.max(0,p.airKick-dt);p.jumpRise=Math.max(0,p.jumpRise-dt);
   if(!p.air||p.hooked||p.wallRun||p.wallGrip)p.doubleUsed=false;
   was.x=p.x;was.z=p.z;was.y=p.y;timer+=dt;
   for(let k of cooldowns)p[k]=Math.max(0,p[k]-dt);
   ready=Math.max(0,ready-dt);first=Math.max(0,first-dt);delay=Math.max(0,delay-dt);
   updateTarget-=dt;
   longDelay=Math.max(0,longDelay-dt);rescan-=dt;
   trial=hint.trial;
   if(carried&&!getKey('b'))carried=false;
   // A mouse tap survives until the next substep, even if both browser
   // events arrived between frames. A launch consumes this hold only.
   const newLine=hit('line');
   if(newLine||!key('line')&&!key(' '))waitLine=false;
   if(newLine&&!hook)ready=delay=longDelay=0;
   const activeSpace=key(' ');
   let held=!waitLine&&(activeSpace||first>0||key('line')||newLine);
   const steer=+key('d')- +key('a'),
     gas=key('w'),brake=key('s'),shift=key('shift'),dive=key('c')||!!p.wallGrip&&hit('c'),q=key('q');
   const view=viewInput(viewYaw(),steer,+gas- +brake,inputDirection);
   const longMode=manualLine();
   towBlock=Math.max(0,towBlock-dt);
   if(!p.surf&&brake&&held&&!longMode&&!dive&&!p.pounce&&!q&&!requested&&ceiling===237&&towBlock<=0&&enableTow()){
      let dir=canTow(p);
      if(dir)surfStart(dir,null,true)
   }
   if(p.surf){
      let go=p.surf;
      surfStep(dt,{grip:go.ready?held:activeSpace||key('line'),steer,gas,brake,shift,hop:hit('b'),leave:hit('q')?'q':hit('e')||dive?'e':''});
      for(let k of trackedKeys)previous[k]=key(k);
      bufferQ=false;taps.clear();return
   }
   // A release can arrive a few frames after the automatic transfer.
   // Grant the same impulse once, without scoring another swing.
   if(afterglow){
      if(hook||!p.air||longMode||q||dive||p.board||p.trick||p.fork||p.gliding||p.wallRun||
         hit('4')||hit('1')||hit('e')||hit('b')||timer-afterglow.h.litAt>=.102)afterglow=null;
      else if(!held){
         if(previous[' '])whip(afterglow.h,afterglow.around);
         afterglow=null
      }
   }
   const pad=p.pounce;
   let sprung=false;
   if(pad){
      const over=pad.state===2;
      const stop=dive||hit('e')||hit('1')||hit('4')||!enableLaunch()||
          over&&(p.trick||p.hooked||!p.air||p.gliding||p.wallRun||p.fork||p.climbing||p.aim||hit('b'))||
          pad.state===1&&(p.air||p.board||p.fork||q||bufferQ||requested);
      if(stop)p.pounce=null;
      else{
          if(!over&&(hit(' ')||hit('jump'))&&(pad.loaded||cueLaunch(pad,steer,gas))){
              first=0;sprung=true;
              mixer.fx?.(pad.perfect?'clink':'paper',pad.perfect?.592:.479);
              event('coil',pad)
          }
          if(!stepLaunch(pad,dt))p.pounce=null;
          else if(pad.state===1&&pad.loaded){
              p.mesh.userData.walk(0,0,timer);
              if(pad.t>=pressTime){
                 springOff(pad,p,near,gear().dash||0,steer);
                 const chain=timer-lastLaunch<4.27&&fromRoof!==pad.b;
                 launchRun=chain?launchRun+1:1;
                 launchPeak=pad.perfect?(chain?launchPeak+1:1):0;
                 pad.series=launchRun;pad.streak=launchPeak;lastLaunch=timer;fromRoof=pad.b;
                 score(pad.perfect?'金弧点跃':'屋脊点跃',(pad.perfect?347:159)+Math.min(5,launchRun-1)*52);
                 mixer.fx?.(pad.perfect?'wings':'dash',pad.perfect?.79:.558);
                 event('pointLaunch',pad);
                 p.mesh.userData.fly(p.vx,p.vy,p.vz,false,timer);
                 ready=.264;delay=.132
              }
              for(let k of trackedKeys)previous[k]=key(k);
              taps.clear();return
          }
      }
   }
   if(!held)longHeld=false;
   if(hook?.long&&(dive||!longMode)){release(!dive);longHeld=true}
   let press=hit('e');
   const forkChord=q&&key('b'),bowKey=key('1')||forkChord;
   wallHold=shift?wallHold+dt:0;
   if(!shift)wallWait=false;
   if(hit('jump')&&!sprung)jumpBuffer=.135;
   const ordinary=!hint.trial&&!hint.bell&&!hint.mail&&!hint.lookout&&!hint.hands;
   const walls=ordinary&&enableWall();
   // Auto-grip is optional. A deliberate jump towards a flat wall is
   // still available with the walking assist disabled.
   const gripAllowed=ordinary&&!!(p.wallGrip||p.wallRun||jumpBuffer>0)&&enableGrip();
   if(jumpBuffer>0&&hook&&!hook.zip&&!hook.swivel&&!dive&&!q){
      release(true,true,true);refreshJump();
      held=false;first=0;waitLine=true;afterglow=null;
      p.swingLaunch=.55;p.burst=.43;p.snapBurst=.54;p.launchFlash=.36;
      p.jumpRise=.55;p.jumpCD=.16;p.kickWindow=0;
      mixer.fx?.('dash',.86);event('swingLaunch')
   }
   if(jumpBuffer>0&&gripAllowed&&!p.wallGrip&&!p.wallRun&&!hook&&!held&&
      !q&&!dive&&!p.aim&&!p.zip&&!p.board&&!p.fork&&p.wallCD<=0&&p.hurdle<=0&&
      leapToWall(p,view?.yaw??p.a,near)){
      coyote=0;cancelJump();p.airKick=p.jumpRise=p.climbReturn=0;
      focus=null;updateTarget=0;mixer.fx?.('snag',.32)
   }
   const swap=dive?'dive':held||q||bufferQ||requested||bowKey||hit('4')?'rope':
      press||jumpBuffer>0?'kick':hit('b')?'flip':!shift||!walls?'release':'';
   if(p.wallRun&&swap){
      const w=p.wallRun,r=w.pose;
      const stop=swap==='release'&&gripAllowed&&r.straight&&!(w.corner&&w.age>.237&&w.m>3.17);
      if(!stop||!gripFace(p,w.b,r.nx,r.nz,near,true))breakRun(swap,steer);
      if(swap==='kick'){press=false;cancelJump();p.jumpRise=.38}
   }
   if(p.wallGrip){
      const w=p.wallGrip;
      if(swap==='kick'&&!w.over){
         bounce(steer,gas||lookPitch>.24);press=false
      }else if(!gripAllowed||swap==='rope'||dive||swap==='flip'){
         p.wallGrip=null;p.climbing=false;p.wallCD=.37;
         if(swap==='rope'){
            // Start an unobstructed cast along the outside of the facade.
            const side=steer||Math.sign(w.du)||1;
            p.a=Math.atan2(w.nz*side+w.nx*.32,-w.nz*.32+w.nx*side);
            p.vx=sin(p.a)*9;p.vz=-cos(p.a)*9;p.vy=4;
            ready=delay=0;focus=aimPoint=null;updateTarget=0
         }else{
            p.vx=w.nx*3.24;p.vz=w.nz*3.24;p.vy=-2.4
         }
      }
   }
   if(!bowKey)blocked=false;
   if(!blocked&&(hit('1')||forkChord&&!comboBow)&&!dive&&!p.fork){
      comboBow=forkChord;blocked=bowKey&&true;drawFork()
   }
   if(!forkChord)comboBow=false;
   if(p.board?.kind==='airmail')flyBasket(p.board,dt,+gas- +brake);
   if(p.board)carry(dt);
   if(p.comboTime>0&&!p.aim){
     p.comboTime=Math.max(0,p.comboTime-dt*(p.air?.64:1.29));
     if(p.comboTime<=0)bankScore()
   }
   p.energy=Math.min(1,p.energy+dt*(p.air?(hook?.244:.18):.41)*(1+.18*(gear().dash||0)));
   if(p.air)p.airTime+=dt;
   if(!p.wallRun&&!p.wallGrip?.over&&!(p.wallGrip&&gas&&!brake)&&walls&&!swap&&wallHold>=.098&&!wallWait&&p.wallCD<=0&&!hook&&!p.aim&&!p.zip&&!p.board&&!p.fork&&!p.trick&&p.hurdle<=0&&!p.swivel&&!bufferQ&&
     (p.air&&p.y>.181&&p.vy>-42||!p.air&&(view?view.moving:gas)&&p.speed>2.37)){
      const target=findWall(p,near,steer);
      if(target){
         refreshJump();joinWall(p,target);focus=aimPoint=null;updateTarget=0;
         mixer.fx?.('snag',.381);event('wallOn',p.wallRun)
      }
   }
   if(p.wallGrip){
      const result=walkFace(p,dt,steer,+gas- +brake,near,floor,ceiling,shift);
      if(result==='drop'){p.wallGrip=null;p.climbing=false;p.wallCD=.34}
      if(result==='top'){mixer.fx?.('foldout',.29);event('wallTop')}
      if(result==='floor'||result==='top')event('land',{fall:0,distance:0});
      for(let k of trackedKeys)previous[k]=key(k);
      taps.clear();
      if(p.air)p.mesh.userData.fly(p.vx,p.vy,p.vz,false,timer);
      else p.mesh.userData.walk(0,0,timer);
      return
   }
   if(p.wallRun){
      let w=p.wallRun,old=w.m;
      let at=advanceWall(p,dt,gas===brake?0:gas?1:-1,near,floor);
      if(old<3.93&&w.m>=3.93){score('踏墙飞驰',102);event('wall')}
      if(at==='corner'){
         if(w.turns<=6)score('飞檐转角',124+8*w.turns);
         mixer.fx?.('baton',.286);event('wallTurn',w)
      }else if(at){
         wallWait=true;
         if(at!=='tired'||!gripAllowed||!w.pose.straight||!gripFace(p,w.b,w.pose.nx,w.pose.nz,near,true))breakRun(at);
      }
      if(p.wallRun||p.wallGrip){
         for(let k of trackedKeys)previous[k]=key(k);
         taps.clear();p.mesh.userData.fly(p.vx,p.vy,p.vz,false,timer);return
      }
   }
   if(view){
      if(p.fork)p.a=view.yaw
   }else if(hook?.long)p.a+=steer*dt*.937;
   else if(!hook?.swivel)p.a+=steer*dt*(p.fork?2.78:p.aim?2.59:p.air?p.gliding?1.67:1.96:abs(p.speed)<1.6?3.11:2.54);
   if(!hook?.long&&!hook?.swivel)p.bank=damp(p.bank,steer*(p.gliding?.79:p.air?.548:.09),6.5,dt);
   let ux=sin(view?.yaw??p.a),uz=-cos(view?.yaw??p.a);
   if(p.fork){
      if(dive){endFork();delay=.18;ready=.16}
      else{
         let prior=p.fork.sweet;
         let full=chargeFork(p,dt,gas,brake,pullDelta,scan,find,gear());
         pullDelta=0;
         if(!prior&&p.fork.sweet)event('tension');
         for(let k of trackedKeys)previous[k]=key(k);taps.clear();
         if((!bowKey||full)&&p.fork.age>=.061){
            shootFork()
         }else{
            let damp=Math.exp(-dt*10.25);
            p.vx*=damp;p.vz*=damp;p.vy*=damp;p.speed=hypot(p.vx,p.vz);
            if(p.air){
              p.x=clamp(p.x+p.vx*dt,MINX,MAXX);p.z=clamp(p.z+p.vz*dt,MINZ,MAXZ);
              p.y=clamp(p.y+p.vy*dt,.11,ceiling);
              solidLand(dt,was,false,false,false,false,0);
              if(p.fork)p.hooked=true
            }
            if(p.air)p.mesh.userData.fly(p.vx,p.vy,p.vz,true,timer);
            else p.mesh.userData.walk(0,0,timer);
            return
         }
      }
   }
   if(hook?.swivel&&(dive||q||requested||!key('4')&&hook.duration>.071)){
      release(!dive&&!q&&!requested,true)
   }
   if(hit('4')&&!dive&&!q&&!p.fork&&!p.swivel&&!requested)attachOrbit(steer);
   if(q&&!p.zip&&!forkChord&&!dive&&!blocked){
      if(!p.aim){p.aim=true;p.aimTime=0;updateTarget=0;release(false)}
      p.aimTime+=dt;
      if(updateTarget<=0){aimPoint=lock(true);updateTarget=.037}
   }
   if((!q&&(p.aim||bufferQ)||requested)&&!p.zip){
      const explicit=!!requested;
      let target=requested||(!view||updateTarget>0?aimPoint:null)||lock(true);requested=null;bufferQ=false;p.aim=false;aimPoint=null;
      if(!target)toast('朝向屋顶或列车，再按 Q 收索',1.46);
      else if(!sling(target,true)){
          const tried=new Set([target]);
          let attached=false;
          if(!explicit)for(let n=0;n<5;n++){
             const next=lock(true,tried);
             if(!next)break;
             if(sling(next,true)){attached=true;break}
             tried.add(next)
          }
          if(!attached)toast('这里太窄，侧移再收索',1.17)
      }
   }
   if(p.zip&&(dive||press||!hook?.target?.drive&&!hook?.target?.vane&&!sprung&&hit(' '))){
      release(false);
      p.vx=ux*32;p.vz=uz*32;p.vy=clamp(p.vy,-8,16);
      p.air=true
   }
   if(held||q||dive||p.zip||hook||p.aim||p.board||p.pounce&&p.pounce.state!==2)cancelJump();
   if(jumpBuffer>0){
      if(p.air&&p.kickWindow>0&&p.hurdle<=0)bounce(steer);
      else footJump(view);
      press=false
   }
   if(press&&!p.aim){
      if(p.air&&p.kickWindow>0&&!dive&&p.hurdle<=0&&!p.zip)bounce(steer);
      else if(!p.air&&p.jumpCD===0){
         launch(ux*p.speed,11.85,uz*p.speed);mixer.fx?.('dash',.27);
      }else if(p.air){
         glide(!p.gliding);delay=p.gliding?.37:.12
      }
   }
   if(hit('b')&&!p.aim&&!forkChord)trick(steer,brake);
   for(let k of trackedKeys)previous[k]=key(k);taps.clear();
   if(p.trick){
      let a=p.trick;
      if((a.t+=dt)>=a.duration){
        score(['凌空前翻','侧身滚转','回旋燕返'][a.axis],134+a.axis*17);
        event('trick',a.axis);
        p.energy=Math.min(1,p.energy+.118);p.trick=null
      }
   }
   if(!p.zip){
      if(!held&&hook&&!hook.swivel){release(true,true);longHeld=false}
      if(held&&!hook&&ready<=0&&!p.aim&&!dive&&!p.trick&&delay<=0){
        if(longMode){
          if(!longHeld&&longDelay<=0&&!dropLine(previewLong(steer))){
             longDelay=.112;
             if(!p.air){launch(ux*11,15,uz*11)}
             else if(!p.gliding&&p.vy<-9.1){glide(true);delay=.17}
          }
        }else if(!sling(lock(false))){
          ready=.112;
          if(p.air&&p.y>4&&!p.gliding&&p.vy<-13){glide(true);delay=.34}
          else if(!p.air)launch(ux*9,15,uz*9)
        }
      }
      if(hook?.long)stepLong(dt,steer,gas,brake,shift,view);
      else if(p.air)flight(dt,steer,gas,brake,dive,shift,view);
      else if(view){
         const pace=(shift?10.68:5.61)*(p.errandPace??1);
         const speed=damp(abs(p.speed),view.moving?pace:0,13.1,dt);
         // Coast in the previous direction on key-up, even mid-turn.
         const scale=speed/(hypot(p.vx,p.vz)||1);
         p.speed=speed;p.vy=0;
         p.vx=view.moving?view.x*speed:p.vx*scale;
         p.vz=view.moving?view.z*speed:p.vz*scale
      }
      else{
         p.speed=damp(p.speed,p.board?.kind==='airmail'?0:(+gas- +brake)*(shift?10.68:5.61)*(p.errandPace??1),13.1,dt);
         p.vx=ux*p.speed;p.vz=uz*p.speed;p.vy=0;
      }
      let travel=hook?.long?0:dt;
      p.x=clamp(p.x+travel*p.vx,MINX,MAXX);p.z=clamp(p.z+travel*p.vz,MINZ,MAXZ);
      p.y=Math.min(ceiling,p.y+travel*p.vy);
      // The line measures its release plane in the launch heading. Turning
      // the camera or kicking sideways must not rotate that plane mid-swing.
      if(view&&!hook&&!p.gliding)faceVelocity(dt);
      solidLand(dt,was,held||!!p.swivel,view?view.moving:gas,view?false:brake,dive,steer);
      if(hook?.quick){
         const h=hook,count=h.wrapped;
         h.corner=Math.max(0,h.corner-dt);
         h.spool=h.len+h.paid;
         if(guideCable(h,p,silkScan)===false){
            if(h.arc)catchLedge(h,p,silkScan);
            else{h.pinched=true;release(false);ready=.057}
         }else if(h.chain.length>1){
            const z=h.chain.at(-2),dx=h.x-p.x,dy=h.y-p.y-1.43,dz=h.z-p.z,
              u=z.x-h.x,v=z.y-h.y,w=z.z-h.z;
            h.turn=Math.max(h.turn||0,1-(dx*u+dy*v+dz*w)/Math.max(.001,hypot(dx,dy,dz)*hypot(u,v,w)))
         }
         if(!h.pinched&&count<h.wrapped){
            event('corner',h);mixer.fx?.('snag',.139)
         }
      }
      if(hook?.long&&p.underBridge)slipClutch(p,hook);
      if(hook?.swivel&&p.climbing&&p.wallTime>.042){release(false);ready=.088;p.wallKick=.19}
   }else zipTo(dt);
   if((p.x<=MINX+.04||p.z<=MINZ+.04||p.x>=MAXX-.04||p.z>=MAXZ-.04)&&p.air&&p.trigger<=0){
      p.a+=PI;release(false);p.vx=sin(p.a)*17.2;p.vz=-cos(p.a)*17.2;p.trigger=1.24;
      toast('到达海岸，已转向市区',1.4)
   }
   if(p.pounce?.state===2&&(!p.air||p.board||p.wallRun||p.trick||p.gliding||p.fork||p.climbing||p.aim||p.hooked||p.dive||p.vy< -7))p.pounce=null;
   if(p.air)p.mesh.userData.fly(p.vx,p.vy,p.vz,!!hook,timer);
   else p.mesh.userData.walk(p.speed*dt,abs(p.speed),timer)
 }
 function display(cam,dt=.016){
   if(p.surf){
      gullArt.draw(p,cam,timer,dt);focus=null;
      visual.pose(p.handTarget,null,cam,timer,dt);return
   }
   if(hint.tide){
      focus=null;visual.pose(p.handTarget,null,cam,hint.tide.time,dt);return
   }
   if(hint.basket){
      let s=hint.basket;s.art?.frame(cam,dt);
      if(s.mode!=='free'){
          focus=null;visual.pose(s.tow,null,cam,timer,dt);return
      }
   }
   if(hint.minute){
      focus=null;
      hint.minute.art.draw(cam,timer,dt);
      visual.pose(p.handTarget,null,cam,hint.minute.t+hint.minute.guide,dt);return
   }
   if(hint.shot){focus=null;visual.pose(hook,null,cam,timer,dt);return}
   if(hint.paint){focus=null;visual.pose(hint.paint.cable,null,cam,timer,dt);return}
   if(hint.bell){
      const b=hint.bell,line=hook||b.cable;
      focus=line||(b.phase==='home'?world.liner:b.phase==='recover'?null:b.aim);
      visual.pose(line,focus,cam,timer,dt);return
   }
   if(p.wallGrip&&viewYaw()==null||hint.petal||p.pounce&&p.pounce.state!==2||p.wallRun||p.fork||hint.mail||hint.lookout||hint.trial&&!hook)focus=null;
   else if(hook)focus=hook;
   else if(p.aim)focus=aimPoint;
   else if(manualLine()){
      if(rescan<=0){chosen=previewLong(+getKey('d')- +getKey('a'));rescan=.076}
      focus=chosen
   }
   else if(updateTarget<=0||!focus){
      focus=lock(viewYaw()==null);updateTarget=.072
   }
   birds.draw(p,manualLine(),hint.long,focus,timer);
   hint.long?.art?.draw();
   hint.petal?.art?.draw(cam,timer,dt);
   visual.pose(hook?.zip&&hook.pinched?null:hook,focus,cam,timer,dt)
 }
 function input(k){
    if(k==='b')carried=false;
    taps.add(k);
    if(k===' ')first=.165;
    if(k==='q')bufferQ=true
 }
 function boost(px,py,pz,speed=42){
    refreshJump(!p.air||!!p.wallGrip);p.pounce=null;p.wallRun=null;
    p.air=true;p.vx=px*speed;p.vz=pz*speed;p.vy=py;
    p.energy=Math.min(1,p.energy+.43);
    p.burst=.38;p.landing=0;p.y+=.072;
    unboard();score('穿风而行',152);
    mixer.fx?.('dash',.74)
 }
 function settle(){
    refreshJump(!p.air||!!p.wallGrip);p.pounce=null;p.wallRun=null;
    if(p.fork)endFork();release(false);p.gliding=false;p.aim=false;
    p.vx*=.146;p.vz*=.146;p.vy=clamp(p.vy,-6,3.2);
    p.speed=hypot(p.vx,p.vz);p.trick=null;first=0;delay=.25
 }
 // The air-post courses use the same socket search, hand anchors, spring
 // and energy effects. The landing net steers the final fraction of the jump.
 const courier={
    hit(k){return taps.has(k)},
    launch(o){sling(o,true)},
    clear(){first=0;bufferQ=false;taps.clear()},
    finish(dt){if(hook?.zip)zipTo(dt);courier.show(dt)},
    start(){p.forkCD=0;p.energy=1;drawFork();return p.fork},
    fire(){if(p.fork)shootFork()},
    get tap(){return taps.has('1')},
    show(dt){
       timer+=dt;
       for(let k of ['shot','burst','landing','launchFlash','forkCD','dashCD','jumpCD'])p[k]=Math.max(0,(p[k]||0)-dt);
       if(p.air)p.mesh.userData.fly(p.vx,p.vy,p.vz,p.hooked,timer);
       else p.mesh.userData.walk(0,0,timer);
       taps.clear()
    }
 };
 function focusOn(o){if(o)requested=o}
 function openLine(o){
    return clearCast(silkScan,{x:p.x,y:p.y+1.43,z:p.z},o)
 }
 function look(pitch,dPitch=0){if(p.fork)pullDelta+=dPitch;lookPitch=clamp(pitch,-1.17,1.28);updateTarget=rescan=0}
 function cancelFork(){if(p.fork){endFork();taps.clear();first=0}}
 // A held lift button is not a fresh aerial trick after leaving the bike.
 function inheritLift(){carried=!!getKey('b')}
 return {init,district,step,display,hide,cancelJump,cancelInput,settle,surfStart,inheritLift,cancelFork,buffer:()=>input(' '),input,lock,focusOn,openLine,endpoint:climbOut,boost,look,launch,board,score,pickTheme,bankScore,hint,
         courier,get towReady(){return !p.surf&&!manualLine()&&!p.pounce&&towBlock<=0&&ceiling===237&&enableTow()&&canTow(p)},get tappedTurn(){return taps.has('4')},get localWalls(){return near},get towers(){return pivots},get tapped(){return taps.size>0},get focus(){return focus},get busy(){return !!hook},get hook(){return hook},get longMode(){return manualLine()},previewLong,get sockets(){return points},get effects(){return visual}}
}
