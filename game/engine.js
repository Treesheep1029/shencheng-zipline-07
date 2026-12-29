import {freeFoot} from './controls';
import {cameraClock} from './framePace';
import {cameraMotion} from './cameraMotion';
import {hasTakes} from './castAudio';
import {titleShot} from './cover07';
import {edition,menuHour} from './edition';
import {ferryFrame} from './wharfRun';
import {period as walkPeriod,walkClock} from './walkclock';
import {rush} from './townflow';
import {blockCurtain} from './screenwalls';
import {trolleyService} from './tram17';
import {morningLife} from './mornlife';
import {lined17} from './dingline';
import {serial} from './serial';
import {sceneCuts} from './inserts';
import {basketView} from './basketlens';
import {minuteView} from './minutelens';
import {petalView} from './petallens';
import {launchRate,pointLens,cameraSide} from './pointlaunch';
import {exposeAction} from './cinenegative';
import {takeLens} from './cineview';
import {towTurn} from './towturn';
import {springLens} from './springlens';
import {leapDrive} from './leapdrive';
import {silverWall,showMarquee} from './silverwall';
import {gullCam} from './gullCam';
import {riverBoom,trailFor} from './riverskim';
import {cabLights} from './cabline';
import {cabView} from './cabscene';
import {paintView} from './muralmove';
import {gallery} from './muralshow';
import {duet} from './duo';
import {sailingCamera} from './skydeck';
import {haitang} from './haitang';
import {cloudport} from './cloudport';
import {watchCalls} from './watchcalls';
import {theatre} from './theatre';
import {transit} from './transit';
import {onBusLane} from './coachline';
import {flyover,underClear,skySample} from './twinloop';
import {northParking,millWalks} from './bays';
import {coachTour} from './passenger';
import {boatHeight} from './fairway';
import {GATE} from './county';
import {laneAt} from './backroad';
import {countyBumper,footway,contour} from './estuary';
import {loadingPaint} from './firstcoat';
import {wetPrints} from './wetprints';
import {imprint} from './imprint';
import {pushbike} from './cycle';
import {crown} from './topo';
import {drumGap} from './columnskin';
import {liftOff,advanceFoil,jumpFoil,pierOpen} from './foil';
import {helmsman} from './passage';
import {nearestSlip,waterDepth} from './quays';
import {windMemory} from './retake';
import {skywrite} from './skywrite';
import {rival} from './pace';
import {pull as aimDelivery} from './airpost';
import {forkRate} from './kite';
import {wakePainter} from './foam';
import {aviary} from './aviary';
import {storm} from './storm';
import {skyway} from './skyway';
import {crest} from './eaves';
import * as T from 'three';
import {roadBody} from './roadbody';
import {relay01} from './relay01';
import {skyRoll} from './skyroll';
import {vanCast} from './v08post';
import {wheelStand} from './wheelstand';
import {interior} from './driver';
import {sampleTrack,trackLength,laneDistance,roadNear} from './raceway';
import {bellView} from './bellrace';
import {stepSuspension,vehicleFloor,resetSuspension,pedestrianFloor} from './chassis';
import {metropolis} from './metropolis';
import {MINX,MAXX,RIM as MINZ,MAXZ,span,surface,gridX,gridZ,wet} from './topo';
import {traffic} from './traffic';
import {catalog,paints,burner} from './motors';
import {makeCar,roadContact} from './vehicles';
import {S,L,atmosphere,lerp,clamp,random} from './scenery';
import {swings} from './flight';
import {wristView} from './bracelet';
import {ink,visual} from './ink';
import {renderRatio,filterTextures} from './renderQuality';
import {furniture} from './parallax';
import {U} from './look';
import {detector,planetarium} from './optics';
import {buildRoom} from './soundstage';
import {weather,clockText} from './sky';
import {person} from './people';
import {mapState,path,maps,grid,street,district,fromMap} from './navigation';
import {audio,songs} from './audio';
import {memory} from './memory';
import {events} from './events';
import {cities} from './atlas';
import {meets} from './rally';
import {signals} from './signals';
import {march} from './carnival';
import {director} from './director';
import {skyDistrict} from './yunPlay';
import {parade} from './spirits';
import {intersect,terrace,districtNo} from './topo';

export function engine(){
const touch=navigator.maxTouchPoints>0,book=memory(touch,events),save=book.save;
const deltaAngle=(x,y)=>Math.atan2(sin(y-x),cos(y-x));
let scale=1,fps=60,accum=0,cooldown=0,measures=0,adjust=0,actual=60;
const cameraTime=cameraClock();
let screenDirty=true,freeze='',running=false,ready=false,playing=false,frameId=0;
let ui=null,ctl=null,d=null;let buttons=0;
let cab=null,angleMode=0,wrists=null;
let castLean=0,castWeight=0,castDip=0,castFlow=0;
const actionLens=cameraMotion();
let radiusCam=0,kiteZoom=0,kitePitch=0,shoulder=0,camYaw=0,orbit=false,followSide=0,drag=null,lookUp=0,lookHold=0,analog=0,aimDir=0;
let drivePan=false;
let turbo=1,heat=0,escape=0,caught=0,lastHit=-10,shake=0,closestCop=200;
let keys=new Set(),statsAir={};
function toast(...a){ui?.toast(...a)}
function airEvent(kind,data,p){
  if(DEBUG)statsAir[kind]=(statsAir[kind]||0)+1;
  if(kind==='slam')shake=Math.max(.136,shake);
  g.d?.airAction(kind,data,p)
}
const mixer=audio(!save.settings.muted,save.settings);
const $=id=>document.getElementById(id);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(59,1,.09,1120);
// Geometry and depth resolve into the offscreen ink target. The browser
// backbuffer only receives a single opaque full-screen pass.
const screenOptions={alpha:false,depth:false,stencil:false,antialias:false,powerPreference:'high-performance'};
if(!$('world').getContext('webgl2',screenOptions)){ $('loading').innerHTML='<b>当前浏览器没有启用 WebGL 2</b><p>请在支持硬件加速的 Chrome、Safari 或 Edge 中打开游戏。</p>';throw new Error('WebGL 2 unavailable') }
const renderer=new T.WebGLRenderer({canvas:$('world'),...screenOptions});
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
const viewport=new T.Vector2();
let resizePending=false;
function resize(){
  resizePending=false;
  if(!innerWidth||!innerHeight)return;
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
  const q=save.settings.quality;
  const ratio=renderRatio(q,touch,innerWidth,innerHeight,devicePixelRatio)*scale;
  screenDirty=true;
  // setPixelRatio also calls setSize. Set the viewport and DPR atomically,
  // including when restoring the game after a high-resolution photo.
  renderer.getSize(viewport);
  if(viewport.x!==innerWidth||viewport.y!==innerHeight||renderer.getPixelRatio()!==ratio)
     renderer.setDrawingBufferSize(innerWidth,innerHeight,ratio);
}
function queueResize(){resizePending=true}
resize();window.addEventListener('resize',queueResize);
const solids=[],env=atmosphere(scene),world=metropolis(scene,solids),near=world.near,props=world.update;
const updatePosters=silverWall(world.tiles,book);
const pi=Math.PI,sin=Math.sin,cos=Math.cos,rnd=random(948),dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
const spawn={x:3.02,z:S*5+49,a:0};
const cars=[];
function make(style,color,x,z,a,kind){
 const mesh=makeCar(style,color);scene.add(mesh);
 const car={x,z,a,mesh,kind,style,color,noseUp:0,jet77:0,speed:0,steer:0,slip:0,tilt:0,brake:false};
 mesh.position.set(x,.01,z);mesh.rotation.y=-a;cars.push(car);return car;
}
const hero=make(0,0xff4025,spawn.x,spawn.z,0,'park');
let time=0;
let player=hero,onFoot=false,vehicle=hero;
const hiddenTrack=new Set(['photo','ending','reel','editline','debug','finder','lastbell']);
const noCab=new Set(['photo','ending','reel','editline']);
const noWrists=new Set(['reel','ending','editline','finder','lastbell']);
const homePosition={x:16.4,z:457.45,y:30};
function render(pos){
  visual.stillFrame=!!freeze;
  updatePosters();
  g.yun?.frame(cam,pos,time);

  const live=running&&pos===player&&!hiddenTrack.has(freeze);
  U.fFilming.value=+(!!g.d?.step?.take);
  g.transit.frame(cam,player,live);g.tram.draw(cam,player,live);
  g.rose.frame(time,pos);g.gallery.refresh();
  // Before departure the camera is framing the messenger and the swallow.
  // Keep both silhouettes clear of blossoms, poles and station canopies.
  const short=g.d?.step,swallow=short?.ready&&short.minute;
  if(live&&(short?.basket?.mode==='throw'||short?.basket?.mode==='arrive')){
     const q=short.basket.net.pos;
     U.fTrack.value.set(q.x,q.y+.081,q.z,.721)
  }else if(live&&swallow?.pivot&&!swallow.view){
     const q=swallow.pivot;
     U.fTrack.value.set((player.x+q.x)*.5,(player.y+.82+q.y)*.5+.369,(player.z+q.z)*.5,2.291);
  }else if(live)U.fTrack.value.set(player.x,(onFoot?player.y:height(player))+(onFoot?1.116:.97),player.z,onFoot?.849:1.332);
  else U.fTrack.value.w=0;
  U.fHead.value.set(vehicle.x,vehicle.z,sin(vehicle.a),-cos(vehicle.a));
  exhaust(vehicle,running&&!onFoot&&(boosted||player.strip>1.23),time);env(cam,pos,time);props(pos.x,pos.z,time,0,cam.position.y);g.morning.frame();
  let seated=cab&&running&&!onFoot&&!g.d?.step?.taxi?.turning&&angleMode===1&&(!noCab.has(freeze)||visual.seatPhoto);
  visual.cabin=seated?(player.style===6?2:1):0;
  if(onFoot&&running&&pos===player&&angleMode===4&&wrists?.active()&&
      (freeze!=='photo'||visual.wristPhoto)&&!noWrists.has(freeze)){
       U.fTrack.value.w=0;
       paintFrame(null,null,null,false,wrists)
  }
  else if(seated)cab.paint(paintFrame,angleMode);
  else if(live&&angleMode===0&&onFoot&&ped.visible&&freeView()&&
          Math.hypot(cam.position.x-player.x,cam.position.z-player.z,cam.position.y-player.y-1.48)<.93){
       // A wall at the player's back can push the camera inside the head.
       ped.visible=false;
       try{paintFrame(null,null,null,g.tram.sheltered())}finally{ped.visible=true}
  }
  else paintFrame(null,null,null,g.tram.sheltered());
  g.plane.expose();g.rose.film.expose();
}
const paintFrame=ink(renderer,cam,scene,(root,level)=>
   filterTextures(renderer,root,level,root===scene?[furniture.value,...world.high.printMaps]:[]));
const preparation=loadingPaint(renderer,scene,paintFrame,()=>visual.quality>1?g.calls.prime():null);
paintFrame.curtain=blockCurtain(world,scene,env.sun);
function homeView(t){titleShot(cam,ped,t,save.settings.soften)}
const palette=[0xf6af37,0x00bda9,0xf9e6b7,0x9787e4,0x3775b8,0xe85769,0xe4ece9,0x333752];
const carNames=catalog.map(o=>o.name),exhaust=burner(scene);
const ped=person(0);scene.add(ped);ped.visible=false;
const walker={x:0,z:0,a:0,speed:0,mesh:ped};
const fly=swings(scene,walker,solids,k=>down(k),mixer,height,toast,world,airEvent,()=>save.parts||{},()=>save.settings.wallAssist&&!g.d?.step?.drill&&!(g.d?.pilot&&(g.d.run||g.d.goal)),
  ()=>save.settings.longCable&&onFoot&&!g.d?.run&&!g.cycle?.s&&!g.birds?.s&&!g.skyway?.s&&!g.theatre?.s&&!g.plane?.s,
  ()=>onFoot&&(!g.d?.run||g.d.job?.kind==='petal'||g.d.job?.kind==='route'&&g.d.job.move==='air'&&!g.d.pilot)&&!g.skyway?.s&&!g.cycle?.s&&!g.theatre?.s&&!g.plane?.s&&!g.birds?.s&&!g.spring?.active,()=>save.yun?.decisions,
  ()=>onFoot&&!g.d?.run&&!g.d?.pilot&&!g.spring?.active&&!g.yun?.s&&!g.birds.s&&!g.transit.s&&!g.tram.s&&!g.plane.s&&!g.skyway.s&&!g.pageant.deck&&!g.storm.s&&!g.cycle.s,
  ()=>!g.d?.run&&!g.d?.pilot&&!g.yun?.s&&!g.birds?.s&&!g.transit?.s&&!g.tram?.s&&!g.plane?.s&&!g.skyway?.s&&!g.cycle?.s&&!g.storm?.s?edition:null,()=>freeFoot(g));
const parking=[hero];
for(let [i,j,d,s,c] of [[0,4,35,1,1],[0,3,44,2,6],[1,3,31,1,0],[2,2,34,0,3],[3,1,46,2,2],[3,3,19,0,1],[4,3,58,4,0],[4,1,22,1,5],[1,1,35,1,7],[2,4,24,0,5],[4,5,39,0,0],[5,6,55,2,1],[6,2,18,0,3],[7,3,32,1,7],[3,6,22,4,0],[5,1,29,0,2],[6,5,36,2,4]]){
  parking.push(make(s,palette[c],i*S+6.5,j*S+d,pi,'park'));
}

for(let [i,j,d,s,c] of [[0,7,24,6,0],[0,9,51,1,6],[1,8,38,4,2],[3,-3,22,6,3],[2,-2,51,4,7],[4,-2,54,5,1],[6,9,26,8,2],[9,3,15,6,1],[8,2,31,1,3],[7,4,50,5,6],[10,9,21,8,5],[-5,-2,56,8,4],[-6,2,41,2,7],[-3,4,25,1,1],[-3,3,21,6,2],[-3,8,62,4,6],[-5,7,57,8,7],[-4,9,61,2,2],[8,-2,34,8,2],[10,-1,27,6,3],[0,-3,37,5,6],[4,6,51,6,0],[0,5,22,6,0]]){
  parking.push(make(s,palette[c],i*S+6.46,j*S+d,pi,'park'))
}
for(let {style,paint,x,z,a} of northParking(world))parking.push(make(style,palette[paint],x,z,a,'park'));
const patrol=[make(3,0xffffff,0,0,0,'cop'),make(3,0xffffff,0,0,0,'cop')];
patrol.forEach(c=>{c.active=c.mesh.visible=false});
for(let c of parking){
   if(c!==hero&&(onBusLane(c.x,c.z)||lined17(c.x,c.z))){c.x-=12.97;c.a=0}
   if(c!==hero&&lined17(c.x,c.z)){
       for(let dx of [-S,S,-2*S]){
          let x=c.x+dx;if(lined17(x,c.z)||onBusLane(x,c.z)||parking.some(o=>Math.hypot(o.x-x,o.z-c.z)<5))continue;
          if(near(x,c.z).some(o=>!o.anchorOnly&&o.h>.15&&(o.bottom||0)<2.04&&Math.abs(o.x-x)<o.w*.5+1.1&&Math.abs(o.z-c.z)<o.d*.5+2.372))continue;
          c.x=x;break
       }
   }
   c.home={x:c.x,z:c.z,a:c.a};c.active=true}
const cityLife=traffic(scene,cars,near,world.garden.trees,millWalks);
const {drivers,walkers}=cityLife;
function meshShow(c,dt=0){
 const dx=c.x-player.x,dz=c.z-player.z;
 c.mesh.visible=!!c.active&&dx*dx+dz*dz<169*169;
 if(!c.mesh.visible)return;
 c.mesh.position.set(c.x,height(c),c.z);
 c.mesh.rotation.set((c.pitch||0)+(c.basePitch||0),-c.a,(c.tilt||0)+(c.baseRoll||0),'YXZ');
 c.mesh.userData.amphibious?.(c.fold||0,time,c.steer);
 roadContact(c);
 if(c.style===3)c.mesh.userData.steady=save.settings.soften;
 if(player===c&&!onFoot&&c.mesh.userData.rider)g.duo.rider(c.mesh.userData.rider);
 c.mesh.userData.update(c.speed*dt,c.steer,c.brake,time,player===c&&!onFoot,c.speed,c.pitch,c.tilt,c.noseUp);
 if(c.style===8)g.skyroll?.pose(c)
}
function height(c){return c===walker?pedestrianFloor(c,world.ramps):vehicleFloor(c)}
function tickCity(dt,home){
 const pos=home?homePosition:player;
 g.plane.city(dt,pos,time,home);
 g.transit.city(dt,pos,time,home);g.tram.city(dt,pos,home);
 cityLife.step(dt,pos,time,home,(g.d?.step?.take||g.skyroll?.lesson()||g.polar?.s.active||g.d?.job?.kind==='circuit'?0:save.settings.crowd*(g.d?.job?.kind==='route'&&!onFoot?.55:g.d?.job?.kind==='taxi'?.56:g.d?.job?.kind==='cargo'?.67:1)),g.turns?g.turns.lights(cabLights(g,g.transit.priority)):g.transit.priority,!!g.d?.job)
}
const drawMap=maps(solids);
mapState.movers=world.movers;
const skidMat=new T.MeshBasicMaterial({color:0x221a2c,transparent:true,opacity:.47,depthWrite:false});
const skidMarks=new T.InstancedMesh(new T.PlaneGeometry(.235,.84),skidMat,170);
const place=new T.Object3D();let skidNum=0,skidPos={x:-100,z:-100};
skidMarks.frustumCulled=false;skidMarks.count=0;scene.add(skidMarks);
function stamp(c){
 if(dist(c,skidPos)<.64)return;
 skidPos={x:c.x,z:c.z};
 for(let s of [-1,1]){
    place.position.set(c.x-1.33*sin(c.a)+s*.86*cos(c.a),height(c)+.014,c.z+1.33*cos(c.a)+s*.86*sin(c.a));
    place.rotation.order='YXZ';place.rotation.set(-pi*.5,-c.a,0);place.updateMatrix();
    skidMarks.setMatrixAt(skidNum%170,place.matrix);skidNum++;
 }
 skidMarks.count=Math.min(170,skidNum);skidMarks.instanceMatrix.needsUpdate=true
}

const rainpath=wetPrints(scene),snowpath=imprint(scene),wake=wakePainter(scene),longWake=trailFor();
const locations=cities(world),race=meets(scene),art=signals(scene),festival=parade(scene,world);
const basis=(x,z,a)=>({x,z,a,foil:null,floating:false,fold:0,noseUp:0,jet77:0,speed:0,steer:0,slip:0,tilt:0,pitch:0,brake:false,active:true});
function updateCar(c,style,color) {
   if(color==null)color=catalog[style].paint;
   if(c.style===style&&c.color===color){
      if(c===hero)c.mesh.userData.dress?.(save.wraps[style]);
      return
   }
   let old=c.mesh;if(g.polar?.s.car===c)g.polar.reset();if(g.skyroll?.s.car===c)g.skyroll.reset();if(old.userData.studio)old.userData.studio(0);old.removeFromParent();
   // The body panels are unique to a colour. Recycle a small number of
   // recently used cars. Shared wheels and character rigs remain in use.
   pool.push({style:c.style,color:c.color,mesh:old});
   let match=pool.findIndex(v=>v.style===style&&v.color===color);
   c.mesh=match>=0?pool.splice(match,1)[0].mesh:makeCar(style,color);
   c.style=style;c.color=color;
   if(c===hero)c.mesh.userData.dress?.(save.wraps[style]);
   if(pool.length>10){
      let v=pool.shift();
      v.mesh.traverse(o=>{if(o.geometry&&!o.isSkinnedMesh)o.geometry.dispose()})
   }
   scene.add(c.mesh);meshShow(c);paintFrame.rebuild()
}
const pool=[];
const tone=id=>paints[save.paints[id]]?.[1]??catalog[id].paint;
function personal(){
   if(hero.foil&&save.car!==9){
      let dock=nearestSlip(hero.x,hero.z);
      if(!onFoot&&vehicle===hero)gotoCar(dock.x,.13,dock.z,dock.a+pi,save.car);
      else park(dock.x,dock.z,dock.a+pi,save.car)
   }else updateCar(hero,save.car,tone(save.car))
}
function homeCars(){
   g.polar?.reset();g.skyroll?.reset();g.vanCast?.reset();g.wheelie?.clear();g.turns?.reset();g.spring?.reset();wake.reset();
   for(let c of parking){
      resetSuspension(c);Object.assign(c,basis(c.home.x,c.home.z,c.home.a));
      if(c.z<GATE)stepSuspension(c,.62,world.ramps,()=>{});
      meshShow(c)
   }
   turbo=1;shake=0;sliding=boosted=false;skidMarks.count=skidNum=0;snowpath.clear();rainpath.clear();
   fly.hide();vehicle=hero;lastHit=time-3
}
function park(x,z,a,id=save.car,color){
   g.polar?.reset();g.skyroll?.reset();g.vanCast?.reset();g.wheelie?.clear();g.turns?.reset();g.spring?.reset();wake.reset();
   updateCar(hero,id,color??tone(id));resetSuspension(hero);
   Object.assign(hero,basis(x,z,a));cityLife.clear(hero,10);meshShow(hero);vehicle=hero
}
function resetLook(a){
    actionLens.reset();
    drivePan=false;fly.hint.viewYaw=null;
    walker.marquee=null;
    cam.userData.wrist=null;wrists?.cut();
    camYaw=a;castLean=castWeight=castDip=castFlow=radiusCam=0;lookHold=lookUp=shake=followSide=aimDir=0;drag=null;orbit=false;angleMode=0;
    if(onFoot)fly.look(.082)
}
function gotoCar(x,y,z,a=0,id=save.car,color,deck=false,afloat=false){
   if(g.yun?.s)g.yun.stop(true);
   g.plane?.stop();g.transit?.stop();g.tram?.stop(false);g.birds.stop();g.storm.hide();g.skyway.stop();g.cycle.stop();fly.hide();ped.visible=onFoot=false;
   park(x,z,a,id,color);player=vehicle=hero;
   hero.groundY=Math.max(y||0,surface(hero),.045);
   if(deck)hero.deck=roadNear(x,z,10.7);
   if(z<GATE&&y>.216)hero.deck=flyover(x,z,y+.477,8.651,null,y-.541);
   if(id===9&&afloat)liftOff(hero,true);
   resetLook(a);turbo=1;boosted=sliding=false;
   cityLife.clear(hero,14);
   for(let c of parking)if(c!==hero&&dist(c,hero)<4.9){c.active=false;c.mesh.visible=false}
   meshShow(hero);ui?.sync()
}
function gotoFoot(x,y,z,a=0){
   if(g.yun?.s&&!(y>=235))g.yun.stop(true);
   g.polar?.reset();g.skyroll?.reset();
   g.tram?.stop(false);
   g.wheelie?.clear();g.turns?.reset();g.spring?.reset();
   g.birds.stop();g.storm.hide();g.skyway.stop();g.cycle.stop();
   player=walker;ped.visible=onFoot=true;walker.x=x;walker.z=z;walker.a=a;
   fly.init(Math.max(.11,y??0,z<GATE?surface(walker):0));walker.air=walker.y>height(walker)+.55;
   for(let o of near(x,z))if(!o.pole&&!o.anchorOnly&&(o.roundWall?drumGap(o,x,o.h,z)<.3:Math.abs(o.x-x)<o.w*.5+.3&&Math.abs(o.z-z)<o.d*.5+.3)&&Math.abs(crest(o,x,z)-walker.y)<.29){walker.air=false;break}
   resetLook(a);ped.position.set(x,walker.y,z);ped.rotation.y=-a;ped.userData.walk(0,0,time);
   cityLife.clear(walker,4);sliding=boosted=false;ui?.sync()
}
function restartCar(){
   const p=player;
   if(p.foil){
      let dock=nearestSlip(p.x,p.z);
      gotoCar(dock.x,.13,dock.z,dock.a,9,vehicle.color);
      return
   }
   if(!g.d?.job){
      let sky=p.deck?.loop?p.deck:flyover(p.x,p.z,g.y+.534,8.096,null,g.y-1.057);
      if(sky){
         const dir=cos(p.a-sky.a)>0?1:-1;
         let q=skySample(sky.s,dir*1.39);
         gotoCar(q.x,q.y,q.z,q.a+(dir===1?0:pi),save.car,tone(save.car));
         return
      }
   }
   let {x,z}=street(p.x,p.z),a=p.a;
   if(z<GATE){
      let turn=laneAt(x,z,true).a;a=cos(a-turn)>0?turn:turn+pi;
   }else if(Math.abs(x-gridX(x))<1&&Math.abs(z-gridZ(z))<1){
      a=Math.round(a/(pi/2))*pi/2
   }else if(Math.abs(x-gridX(x))<1)a=cos(a)>0?0:pi;
   else a=sin(a)>0?pi/2:-pi/2;
   let style=g.d?.job&&vehicle?vehicle.style:save.car;
   gotoCar(x,.1,z,a,style,g.d?.job?vehicle.color:tone(style))
}
function stopChase(){heat=escape=caught=0;for(let c of patrol)c.active=c.mesh.visible=false}
function wanted(n=1){
 heat=Math.min(2,heat+n);escape=0;
 for(let k=0;k<heat;k++){
   let c=patrol[k];if(c.active)continue;
   let v=street(player.x-(34+21*k)*sin(player.a),player.z+(34+21*k)*cos(player.a));
   if(dist(v,player)<25){
     v={x:gridX(player.x),z:clamp(gridZ(player.z)+(player.z>L/2?-1:1)*(k+1)*S,-328,902)}
   }
   Object.assign(c,v,{speed:7,a:Math.atan2(player.x-v.x,v.z-player.z),active:true,routeTimer:0})
 }
}
function tickCops(dt){
 if(!heat)return;
 let closest=1e6;
 for(let c of patrol){
   if(!c.active)continue;
   let d=dist(c,player);closest=Math.min(onFoot?Math.hypot(d,player.y*1.3):d,closest);
   c.routeTimer-=dt;
   if(c.routeTimer<=0){
     c.aim=d<19?player:path(c,player).find((pt,i)=>i>0&&dist(pt,c)>6.2)||player;c.routeTimer=.17;
   }
   let aim=Math.atan2(c.aim.x-c.x,c.z-c.aim.z),turn=deltaAngle(c.a,aim);
   c.steer=lerp(c.steer,clamp(turn*1.9,-1,1),1-Math.exp(-10.6*dt));
   c.a+=clamp(turn,-dt*3.55,dt*3.55);
   const target=d<3.9?0:Math.min(19+2*heat,Math.max(6,d*1.29))/(1+Math.abs(turn)*1.25);
   c.brake=c.speed>target+1.2;
   c.tilt=lerp(c.tilt,-c.steer*Math.min(c.speed*.0031,.058),1-Math.exp(-8*dt));
   c.pitch=lerp(c.pitch,c.brake?-.024:c.speed<target-1.2?.012:0,1-Math.exp(-9*dt));
   c.speed=lerp(c.speed,target,1-Math.exp(-dt*4.5));
   c.x+=c.speed*sin(c.a)*dt;c.z-=c.speed*cos(c.a)*dt;
   collide(c,false,true);meshShow(c,dt);
 }
 closestCop=closest;
 if(closest>49)escape+=dt;else escape=Math.max(0,escape-dt*.52);
 if(closest<6.5&&Math.abs(player.speed)<3.7)caught+=dt;else caught=Math.max(0,caught-dt*2.5);
 if(caught>4){stopChase();d.driverAction('caught');return}
 if(escape>=5){stopChase();d.driverAction('escape')}
}
const hull=roadBody(),offsets=[0,0,0],feet=[0];
const waterGate=c=>c.style===9&&(d?.job?.marine||save.owned.includes(9))&&!c.deck&&!c.jump&&(!d?.job||d.job.marine)&&pierOpen(c.x,c.z,-.39);
function collide(c,foot,cop=false){
 const shape=hull.begin(c,foot),r=shape.radius,y=height(c);
 offsets[0]=shape.rear;offsets[2]=shape.front;
 let strength=0,vx=sin(c.a),vz=-cos(c.a);
 for(let off of foot?feet:offsets){
   let x=c.x+vx*off,z=c.z+vz*off;
   let rx=clamp(x,MINX+r,MAXX-r),rz=clamp(z,MINZ+r,MAXZ-r);
   if(rz<GATE){
      if(!waterGate(c)&&(!c.jump||c.groundY<1)){
         let block=countyBumper(rx,rz,r);
         if(block){rx=block.x;rz=block.z}
      }
   }else if(rx<-21+r&&rx>-143-r&&!waterGate(c)){
      const bridgeZ=span(z);
      if(Math.abs(z-bridgeZ)>8.5-r){
        if(c.x<-22&&c.x>-142){rz=clamp(z,bridgeZ-8.5+r,bridgeZ+8.5-r)}
        else rx=c.x<-100?-143-r:-21+r;
      }
   }
   if(rx!==x||rz!==z){c.x+=rx-x;c.z+=rz-z;strength=1}
 }
 hull.center(c);
 // The district index includes 23 m padding. Use the centre query for the
 // entire vehicle and update its contact point after each displacement.
 for(let s of near(c.x,c.z)){
    if(s.anchorOnly||s.bottom>y+shape.top||s.h<y+.16)continue;
    const hit=hull.wall(s,y);
    if(!hit)continue;
    const d=hit.depth+.003;
    c.x+=hit.x*d;c.z+=hit.z*d;hull.center(c);
    strength=Math.max(strength,hit.front)
 }
 if(!cop){
    const pass=!!g.d?.job&&['circuit','leap'].includes(g.d.job.kind);
    for(let list of [parking,patrol,cityLife.visible,g.transit.cars])for(let o of list){
       if(o.kind==='npc'&&pass||c===o||!o.active)continue;
       const reach=o.service?8.44:o.bus?7.67:6.27;
       if(Math.abs(o.x-c.x)>reach||Math.abs(o.z-c.z)>reach)continue;
       const hit=hull.car(o,height(o)-y);
       if(!hit)continue;
       if(o.kind==='npc'&&foot){o.slow=.8;continue}
       const depth=hit.depth+.012;
       c.x+=depth*hit.x;c.z+=depth*hit.z;hull.center(c);
       if(o.kind==='npc'){
          if(Math.abs(c.speed)>4.2&&(o.slow||0)<=0)o.slow=.62;
          if(!g.d?.job&&!foot&&Math.abs(c.speed)>7.5&&time-lastHit>3.5){
             wanted();lastHit=time;toast('发生碰撞  ·  甩开巡逻车',2.3)
          }
       }
       strength=Math.max(strength,o.kind==='cop'?.23:hit.front)
    }
 }
 if(strength>.13&&!foot){
   if(!cop){
      let force=Math.abs(c.speed)*strength;
      g.d?.driverAction('impact',force);
      if(g.skyroll?.active&&c===g.p&&force>3.21)g.skyroll.s.hit=true;
      if(force>7&&time-(c.sparkAt||-1)>.42){
         c.sparkAt=time;g.burst(c.x+vx*1.88,height(c)+.4,c.z+vz*1.88,'skid');g.vibrate?.(.12,Math.min(.72,force*.028))
      }
   }
   if(Math.abs(c.speed)>6&&!cop)shake=Math.max(shake,Math.min(.31,Math.abs(c.speed)*.009));
   if(Math.abs(c.speed)>5&&!cop)mixer.fx('hit',clamp(Math.abs(c.speed)*strength/21,.24,1));
   c.speed*=strength>.72?-.16:1-strength*(c.style===2?.57:.77);c.slip=0
 }
}

function nearest(){
  if(!onFoot)return null;
  let best=null,l=5.04;
  for(let c of parking){
    if(!c.active||Math.abs(height(c)-player.y)>2.68)continue;
    let len=dist(c,player);if(len<l){l=len;best=c}
  }
  return best
}
function swap(){
   if(g.cycle.s)return g.cycle.horn();
   if(g.birds.s)return g.birds.eject();
   if(g.skyway.s)return g.skyway.transfer();
   if(onFoot){
      let c=nearest();
      if(!c){toast(player.air?'落地后靠近停放的车':'靠近路边车辆，或按 R 呼叫座驾');return}
      g.wheelie?.clear();g.turns?.reset();g.spring?.reset();fly.hide();ped.visible=onFoot=false;player=vehicle=c;resetLook(c.a);turbo=1;
      toast('已上车  ·  '+carNames[c.style],1.41)
   }else{
      let c=vehicle;
      if(c.foil){
         if(Math.abs(span(c.z)-c.z)<11.65||c.z<GATE&&(!wet(c.x,c.z)||footway(c.x,c.z,2.521))){toast('穿过桥洞后再弹射',1.17);return}
         let a=c.a-c.slip,v=clamp(c.speed*.84,-8,28);
         gotoFoot(c.x,Math.max(1.47,c.groundY+1.82),c.z,a);
         walker.air=true;walker.vy=25.76;walker.speed=Math.abs(v);
         walker.vx=v*sin(a);walker.vz=-v*cos(a);walker.trigger=.38;
         c.speed=c.steer=c.tilt=c.slip=c.pitch=c.foil.leap=c.foil.vy=0;c.brake=false;c.groundY=-.915;
         meshShow(c);mixer.fx('wings',.76);
         g.vibrate(.18,.32);toast('弹射起飞  ·  接飞索或展开飞翼',1.72);
         d.refresh(0,true);return
      }
      if(g.skyroll.active){toast('着陆后可以离车',1.12);return}
      if(Math.abs(c.speed)>4.1){if(g.spring.can()&&g.spring.launch())return;toast('减速到 14 km/h 以下再下车',1.62);return}
      c.speed=c.steer=c.tilt=c.slip=c.pitch=0;c.brake=false;
      let x=c.x,z=c.z,ground=height(c),best=1e4;
      // Both doors, then the space just past the bumper. Compare the
      // prospective landing height with the local road, including flyovers.
      const offAir=g.vanCast.live();
      for(let [side,run] of [...(offAir?[[-1.907,-4.18],[1.907,-4.18]]:[]),[-1.94,0],[1.94,0],[-2.968,0],[2.968,0],[0,-3.228],[0,3.228],[-1.927,-2.817],[1.928,-2.817]]){
         let u=c.x+side*cos(c.a)+run*sin(c.a),v=c.z+side*sin(c.a)-run*cos(c.a);
         if(wet(u,v)||u<MINX+.7||u>MAXX-.7||v<MINZ+.7||v>MAXZ-.7)continue;
         const h=pedestrianFloor({x:u,z:v,y:height(c)+.14},world.ramps);
         if(near(u,v).some(s=>!s.pole&&!s.anchorOnly&&s.h>h+.23&&!(s.bottom>h+1.794)&&Math.abs(s.x-u)<s.w*.5+.452&&Math.abs(s.z-v)<s.d*.5+.452))continue;
         let score=Math.abs(h-height(c))+.37*Math.hypot(side,run)-(offAir&&run< -4?1.236:0);
         if(parking.some(o=>o!==c&&o.active&&Math.abs(height(o)-h)<1.97&&(o.x-u)**2+(o.z-v)**2<2.3**2))score+=5;
         if(score<best){best=score;x=u;z=v;ground=h}
         if(best<.811)break
      }
      const q=d?.goal;
      gotoFoot(x,ground+.05,z,offAir?c.a-.152*Math.sign((x-c.x)*cos(c.a)+(z-c.z)*sin(c.a)):q&&dist(q,c)<53?Math.atan2(q.x-x,z-q.z):c.a)
   }
   mixer.fx('door',onFoot?.86:1);
   ui?.sync();g.d?.refresh(0,true)
}
const down=k=>keys.has(k);
let sliding=false,boosted=false;
function foilJump(){
 if(!player.foil)return;
 if(jumpFoil(player)){
    mixer.fx('dash',.37);player.foil.spray=.72;g.vibrate(.16,.28)
 }else if(!player.foil.cool)toast(Math.abs(player.speed)<6?'时速达到 22 公里才能跃浪':'驶离岸边和桥洞后再跃浪',1.45)
}
function seaEffect(type,value){
 if(type==='land'){
    mixer.fx('sponson',.84);
    const fresh=book.add('landings',value.index);
    if(fresh)book.reward(95,38);
    toast(value.name+'  ·  '+(fresh?'首次靠岸  +95 金币':'已切回轮胎'),1.94);
    ui?.sync();d.syncMarkers();d.refresh(0,true);d.savePoint();book.persist()
 }else if(type==='splash'){
    save.stats.splash++;shake=.12;g.vibrate(.29,.35)
 }else{
    mixer.fx('hit',.23);shake=clamp(value*.009,.04,.19);g.vibrate(.21,.22)
 }
}
// Keep a single bearing for the visible camera, locomotion and the cable
// picker. A locked spectator may look around during assisted navigation,
// without supplying that bearing to the route's physics.
function freeView(){
   const h=fly.hint,sky=g.yun?.s;
   return ctl?.desktop&&freeFoot(g,true)&&!h.trial&&!h.long&&!h.hands&&!h.lookout&&
       !sky?.lift&&!sky?.aboard&&!sky?.intro
}
function viewPitch(){
   return clamp(lookUp-(angleMode===4?.05:.19),-1.15,1.05)
}
function flightView(){
   const yaw=freeView()&&freeFoot(g)?camYaw:null;
   if(fly.hint.viewYaw!==yaw){
      fly.hint.viewYaw=yaw;
      fly.look(yaw==null?.082:viewPitch())
   }
   return yaw!=null
}
function move(dt){
 let p=player,steer=+down('d')- +down('a'),gas=down('w'),brake=down('s'),handbrake=down(' '),shift=down('shift');
 sliding=boosted=false;
 if(onFoot){
   if(flightView())p.errandPace=null;
   else d.heading(dt);
   fly.step(dt);
   return;
 }
 if(g.polar.s.active){
    boosted=g.polar.drive(p,dt,gas,brake);
    if(g.polar.s.active){meshShow(p,dt);return}
 }
 if(!p.foil&&waterGate(p)&&waterDepth(p.x,p.z)>-.74){
    liftOff(p);mixer.fx('sponson',.84);save.stats.launch++;
    ui?.sync();d.refresh(0,true);
    if(!d.job)toast('海燕 77  ·  浮筒已展开',1.41)
 }
 if(p.foil){
    let drive=analog||steer;
    boosted=shift&&gas&&turbo>.018&&p.speed>1;
    const pilot=d.pilot&&d.goal&&!handbrake?helmsman(p,d.goal,world.movers,drive,brake,gas,boosted):{steer:drive,gas,burst:boosted};
    boosted=pilot.burst;
    if(boosted)turbo=Math.max(0,turbo-dt*(.299-.023*save.parts.nitro));else if(!shift||!gas)turbo=Math.min(1,turbo+dt*.104);
    advanceFoil(p,dt,time,{...pilot,brake,carve:handbrake,gain:save.parts.engine,grip:save.parts.grip},world.movers,seaEffect);
    meshShow(p,dt);return
 }
 if(g.turns.drive(dt,gas,brake,handbrake)){if(g.skyroll.s.car)g.skyroll.reset();if(g.wheelie.s.bike)g.wheelie.clear();return}
 if(p.style===8&&g.skyroll.prep(p,dt,brake||handbrake,analog||steer))gas=true;
 if(p.style===6){
    g.wheelie.step(dt,p,down('b'),brake||handbrake);
    if(g.wheelie.s.touch)gas=true
 }
 if(d.step?.take?.assist){gas=true;brake=handbrake=false;shift=false}
 steer=d.steer(dt,g.turns.steer(analog||steer),p.speed);
 let v=Math.abs(p.speed),factor=Math.min(v/5,1);
 p.steer=lerp(p.steer,steer,1-Math.exp(-dt*(steer?8:13)));
 if(Math.abs(p.steer)<.005)p.steer=0;
 let data=catalog[p.style],power=save.parts?.engine||0,grip=save.parts?.grip||0;
 let speedLimit=data.max+power*1.52,old=p.speed;
 let contest=d.job?.rally&&race.s.active;
 if(contest&&race.discharge((shift||race.s.request>0)&&gas&&p.speed>2)){
    turbo=Math.min(1,turbo+.231);toast('尾流爆发  ·  额外氮气',1.25);g.vibrate(.084,.35)
 }
 let surge=contest&&race.s.pulse>0&&gas||p.style===6&&g.wheelie.s.pulse>0&&gas;
 boosted=surge||shift&&gas&&turbo>.018&&p.speed>1&&!g.skyroll.active;
 if(boosted&&!surge)turbo=Math.max(0,turbo-dt*(.299-.023*(save.parts?.nitro||0)));
 else if(!shift||!gas)turbo=Math.min(1,turbo+dt*(.104+(contest?race.s.draft*.176:0)));
 if(d.braking&&!brake)p.speed=Math.max(0,p.speed-dt*d.braking);
 else if(brake)p.speed-=dt*(p.speed>0?27:8.4);
 else if(d.step?.taxi?.coast&&!g.down('shift'))p.speed=Math.max(0,p.speed-dt*.25);
 else if(gas)p.speed+=dt*(p.speed<0?25:boosted?(surge?31.93:23)+power:data.acc*(!d.run&&!d.pilot?edition.motor/100:1)+power*1.11-v*.208);
 else p.speed=Math.sign(p.speed)*Math.max(0,v-dt*(2.1+v*.083));
 if(!boosted&&p.speed>speedLimit)p.speed=Math.max(speedLimit,p.speed-18*dt);
 p.speed=clamp(p.speed,-11,boosted?data.boost+power*1.97+(surge&&contest?2.55:0):Math.max(old,speedLimit));
 if(handbrake)p.speed=Math.sign(p.speed)*Math.max(0,Math.abs(p.speed)-dt*17);
 if(p.strip>1.22&&gas)p.speed=Math.min(48,p.speed+dt*17.7);
 if(v>15)p.speed*=Math.exp(-dt*.28*Math.abs(p.steer));
 // With all four wheels clear of the road the suspension jump is ballistic.
 // Throttle cannot add tyre impulse without a contact patch.
 if(g.skyroll.active)p.speed=old;
 let drift=handbrake&&v>7;
 let turn=p.steer*(p.noseUp?1-p.noseUp*.264:1)*(drift?3.21:2.12-.021*Math.max(0,v-11))*factor*Math.sign(p.speed)*data.steer*(1+.029*grip)*(p.jump?.195:1);
 p.a+=turn*dt;p.slip=lerp(p.slip,turn*(drift?.255:.064)*factor*data.slip*(1-.074*grip),1-Math.exp(-dt*(drift?6.7:9.2)));
 p.x+=sin(p.a-p.slip)*p.speed*dt;p.z-=cos(p.a-p.slip)*p.speed*dt;
 p.brake=brake||handbrake||d.braking>0;
 p.tilt=lerp(p.tilt,p.style===6?clamp(turn*-.268,-.52,.52):clamp(turn*-.028,-.073,.073),1-Math.exp(-dt*7));
 p.pitch=lerp(p.pitch,(p.brake&&p.speed>1?-.038:boosted?.037:gas?.016:0),1-Math.exp(-dt*9));
 sliding=drift||v>20&&Math.abs(p.steer)>.78||brake&&v>23;
 const oldJump=p.jump,oldVy=oldJump?.vy||0,oldRamp=p.ramp?.ramp;
 stepSuspension(p,dt,world.ramps,(type,v)=>{
   d.driverAction(type,v);
   if(type==='strip'){turbo=Math.min(1,turbo+.18);boosted=true;toast(p.deck?.loop?'双虹  ·  加速带':'速环  ·  加速带',.78)}
   else if(type==='launch'){
      if(p.style===8)g.skyroll.launch(oldRamp);
      if(!g.skyroll.active)toast('跃上云端',.71)
   }
   else if(g.skyroll.active){shake=.091}
   else{shake=.115;toast('飞跃  '+Math.round(v)+' 米',1.29)}
 });
 if(sliding&&!p.jump)stamp(p);
 collide(p,false);
 if(p.style===8)g.skyroll.step(p,dt,!!oldJump,oldVy);
 meshShow(p,dt)
}
const passenger=coachTour();
function driveView(dt){
 cam.userData.wrist=null;
 const action=onFoot&&!orbit&&angleMode===0&&!g.panel&&!player.aim&&!player.fork&&
    !player.zip&&!player.swivel&&!player.pounce&&!player.marquee&&freeFoot(g);
 if(action)actionLens.step(player,dt,save.settings.soften,save.settings.shake);
 else actionLens.reset();
 if(g.yun?.s&&g.yun.view(cam,dt)){orbit=false;followSide=lookUp=shake=0;camYaw=player.a;return}
 let p=player;
 if(g.riverPost&&ferryFrame(g,cam)){orbit=false;camYaw=p.a;followSide=lookUp=shake=0;return}
 if(p.marquee&&(angleMode!==0||drag||orbit||keys.size||lookHold>0||p.speed>.2||p.air||p.board||p.hooked||time-p.marquee.time>=5.89))p.marquee=null;
 if(g.d.step?.basket&&g.d.step.basket.mode!=='free'){
   orbit=false;camYaw=player.a;followSide=lookUp=0;shake=0;
   return basketView(g,g.d.step.basket,cam,dt)
 }
 if(g.d.step?.minute){
   orbit=false;camYaw=player.a;followSide=lookUp=0;shake=0;
   return minuteView(g,g.d.step.minute,cam,dt)
 }
 if(g.d.step?.petal){
   orbit=false;camYaw=player.a;followSide=lookUp=0;shake=0;
   return petalView(g,g.d.step.petal,cam,dt)
 }
 if(g.d.step?.taxi?.turning)return cabView(g,g.d.step.taxi,cam);
 if(g.d.step?.paint)return paintView(g,g.d.step.paint,cam,dt);
 if(g.d.step?.bell)return bellView(g,g.d.step.bell,cam,dt);
 if(g.plane.s)return g.plane.view(cam,dt);
 if(g.rose.view(cam,dt)){orbit=false;camYaw=player.a;followSide=lookUp=0;return}
 if(player.board?.liner)orbit=false;
 if(g.tram.s)return g.tram.view(cam,dt);
 if(g.transit.s)return g.transit.view(cam,dt);
 if(g.birds.s){
    if(!drag&&save.settings.autoLook){
       if(lookHold>0)lookHold-=dt;else lookUp*=Math.exp(-dt*3.73)
    }
    return g.birds.view(cam,dt,orbit,followSide,lookUp)
 }
 if(g.theatre.s)return g.theatre.view(cam,dt);
 if(g.storm.s)return g.storm.view(cam,dt);
 if(g.pageant.view(cam,dt))return;
 if(g.cycle.camera(cam))return;
 if(g.skyway.s)return g.skyway.view(cam,dt,orbit);
 const manual=onFoot&&freeView();
 if(onFoot&&angleMode===4&&!g.d.step?.take&&!g.d.step?.cloud&&!p.board?.liner){
    if(manual){
       if(!wrists)wrists=wristView(g);
       shake=followSide=0;
       wrists.view(p,dt,viewPitch(),true,0,camYaw);
       return
    }
    if(lookHold>0)lookHold-=dt;else if(!p.aim&&!drag&&save.settings.autoLook){
       lookUp*=Math.exp(-dt*3.19);
       if(Math.abs(lookUp)<.001)lookUp=0
    }
    if(!wrists)wrists=wristView(g);
    camYaw=p.a;shake=0;
    if(!p.swivel)followSide=0;
    else if(!drag&&lookHold<=0&&save.settings.autoLook)followSide*=Math.exp(-4.3*dt);
    wrists.view(p,dt,lookUp,!!drag,followSide);
    camYaw=-cam.rotation.y;
    return
 }
 if(onFoot&&p.surf&&!orbit){
    camYaw=p.a;shake=0;
    if(!drag&&lookHold<=0&&save.settings.autoLook){lookUp*=Math.exp(-dt*3.76);followSide*=Math.exp(-dt*3.76)}
    else if(!drag&&lookHold>0)lookHold-=dt;
    return gullCam(cam,p,dt,save.settings.soften,followSide,lookUp)
 }
 if(onFoot&&!p.fork&&p.board?.festival&&!p.aim&&!orbit&&!drag&&lookHold<=0&&Math.abs(p.speed)<.3){
    const k=p.board.kind,scale=k==='dragon'?24:k==='express'?22:26;
    const turn=p.board.a+Math.PI-.97+(save.settings.soften?0:.292*sin(p.boardTime*.145));
    const d=scale*(cam.aspect<1?Math.min(1.85,1/cam.aspect):1);
    camYaw=turn;
    cam.position.set(p.x-sin(turn)*d,p.y+d*(k==='dragon'?.28:.214)+1,p.z+cos(turn)*d);
    cam.lookAt(p.x-sin(p.board.a)*(k==='whale'?0:4),p.y-(k==='whale'?2.5:.13),p.z+cos(p.board.a)*(k==='whale'?0:4));
    cam.fov=58;cam.updateProjectionMatrix();return
 }
 if(!onFoot&&(angleMode===1||angleMode===2)){
   if(!cab)cab=interior(g);
   camYaw=p.a;shake=0;
   cab.camera(p,dt,angleMode,camYaw,followSide,lookUp,height(p));return
 }
 const line=onFoot&&!orbit&&!p.fork&&!p.swivel&&!p.wallRun&&!p.aim&&!p.board&&p.handTarget?.side&&!p.handTarget.zip?p.handTarget:null;
 const soft=save.settings.soften;
 const showCast=line?(line.long?1:.55):0;
 const response=1-Math.exp(-dt*(line?6.14:4.766));
 const bias=line?(line.long?line.side*.37+(line.roll||0)*.93:line.side):0;
 castWeight=lerp(castWeight,showCast,response);
 castLean=lerp(castLean,bias*showCast*(soft?.18:1),response);
 castDip=lerp(castDip,showCast*clamp((p.vy||0)/23,-1,1)*(soft?.28:1),response);
 castFlow=lerp(castFlow,showCast*clamp((line?.force||0)+(line?.flash||0)*2,0,1)*(soft?.1:1),response);
 let carousel=onFoot&&!orbit&&p.swivel;
 radiusCam=lerp(radiusCam,carousel?carousel.dir:0,1-Math.exp(-dt*(carousel?4.36:6.19)));
 const stars=g.d?.step?.orbit;
 const mail=g.d?.step?.cloud,aiming=!!mail&&(mail.phase==='draw'||mail.phase==='pad');
 const nearExit=stars?.out?clamp((76-stars.gap)/67,0,1):0;
 const framing=stars?lerp(cam.aspect<.86?.924:.923,cam.aspect<.86?.194:.311,nearExit):lerp(.941,1.378,clamp((1.24-cam.aspect)/.81,0,1));
 const wall=onFoot&&!orbit&&p.wallRun,grip=onFoot&&!orbit&&p.wallGrip;
 let offset=wall?-wall.dir*(save.settings.soften?.723:1.062-.119*wall.pose.off):radiusCam*(save.settings.soften?Math.min(framing,.542):framing);
 if(grip)offset=(soft?.14:.32)*(1-Math.min(1,grip.over*1.5));
 // Frame the return path before the hand lets go. The camera responds to
 // the actual turnaround and wall distance, including a mistimed release.
 if(line?.long&&!drag&&save.settings.autoLook){
    const swift=g.d?.step?.swift;
    const k=swift?.v.style;
    const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
    if(k==='back'&&line.passes){
       offset=-2.953*ease((p.vz+9.956)/21.92)
    }else if(k==='wall'){
       offset=swift.kicks?1.57+1.175*ease((p.z-395.4)/2.993):
           1.563*ease((428.8-p.z)/33.388)
    }
 }
 const turn=!onFoot&&!orbit&&g.turns.s;
 if(turn&&!drag)offset+=turn.angle*(soft?.415:.792);
 const roll16=!onFoot&&!orbit&&p.style===8&&g.skyroll.s.take;
 if(roll16&&!drag&&!soft)offset-=roll16.dir*.552*Math.sin(roll16.u*pi)**2;
 if(!manual&&(!drivePan||!drag&&lookHold<=0&&save.settings.autoLook&&Math.abs(p.speed)>.75)){
    camYaw+=deltaAngle(camYaw,p.a+offset)*(1-Math.exp(-dt*(drivePan?3.6:onFoot?p.fork?30:wall?16.81:carousel?19:12:turn?10.2:7.7)));
    if(drivePan&&Math.abs(deltaAngle(camYaw,p.a))<.01&&Math.abs(lookUp)<.005)drivePan=false
 }
 if(manual||drivePan)followSide=0;
 let v=Math.abs(p.speed),a=camYaw+followSide,s=sin(a),c=cos(a),y=onFoot?p.y:height(p);
 let d=orbit?3.41:onFoot?4.3+Math.min(2.73,v*.065):8.02+Math.min(v/22,1.86);
 let h=orbit?20:onFoot?2.26+Math.min(v*.029,1.33):3.38+v*.019;
 const studio=!onFoot&&!orbit&&p.style===5?g.vanCast.value:0;
 if(studio){d=lerp(d,Math.max(5.794,3.2+4.527/cam.aspect)/clamp(1/cam.aspect,1,1.62),studio);h=lerp(h,1.736,studio)}
 const arc16=!onFoot&&!orbit&&p.style===8?g.skyroll.s.view:0;
 if(arc16){
    d+=arc16*1.334;h+=arc16*1.054
 }
 if(g.polar.s.active&&!orbit){
    let narrow=clamp(.981/cam.aspect-1,0,1);
    d=7.316+v*.038+narrow*2.383;h=3.474+v*.022+.985*narrow
 }
 const helmetChase=!onFoot&&!orbit&&p.style===6;
 if(helmetChase){
    const up=p.noseUp||0;
    d=5.043+Math.min(v/27,1.66)+up*.426;
    h=2.366+v*.016+up*.316;
    if(cam.aspect<.82)d*=1.061
 }
 const plant=onFoot&&!orbit&&p.pounce?pointLens(p.pounce,soft):null;
 if(plant){
    d=lerp(d,plant.d,plant.v);h=lerp(h,plant.h,plant.v)
 }
 if(turn){d+=turn.swirl*1.197;h+=turn.swirl*(soft?.84:1.61)}
 const hitched=p.handTarget?.target?.drive?Math.sin(pi*clamp(p.handTarget.duration/p.handTarget.span,0,1)):0;
 const coil=(onFoot?g.spring.vault*.974+hitched:g.spring.landing)*(orbit?0:soft?.437:1);
 const reelFlight=!orbit&&onFoot&&!p.fork&&!p.aim&&!drag&&g.spring.active&&(!g.fly.busy||hitched>.01);
 const pounce=reelFlight?(soft?.339:1)*clamp((1.682-g.spring.active.age)*1.8,0,1)*clamp(g.spring.active.age*2.814,0,1):0;
 if(pounce>0){
    const active=g.spring.active;
    const dist=(p.x-active.car.x)*s-(p.z-active.car.z)*c;
    d+=clamp(4.971+dist*.597,2.687,9.73)*pounce;h+=5.582*pounce
 }
 if(coil>.001){
     h+=hitched*3.433+(onFoot?1.33:.671)*coil;
     d+=coil*2.611
 }
 if(onFoot&&!orbit&&castWeight>.003){
    d+=.43*castWeight+.81*castFlow;h-=.468*castWeight+.263*castFlow+.332*castDip
 }
 if(g.duo.staged&&!orbit&&!p.fork&&!p.aim){d+=.54+1.26*g.duo.spread;h+=.13+.416*g.duo.spread}
 if(g.cycle.s&&!orbit){
   d=4.95+v*.067;h=2.16+v*.038;
 }
 kiteZoom=lerp(kiteZoom,+!!(onFoot&&p.fork&&!orbit),1-Math.exp(-dt*(p.fork?24:14)));
 if(kiteZoom<.002)kiteZoom=0;
 if(p.fork)kitePitch=p.fork.pitch;
 if(onFoot&&!orbit&&kiteZoom){
   d=lerp(d,5.846,kiteZoom);
   h=lerp(h,2.02-clamp(kitePitch,0,.8)*1.19,kiteZoom)
 }
 if(onFoot&&!orbit&&Math.abs(radiusCam)>.002){
   d+=Math.abs(radiusCam)*.944;
   h+=Math.abs(radiusCam)*.876
 }
 if(aiming&&!orbit){
    d=lerp(6.38,6.15,kiteZoom);h=lerp(3.225,2.84,kiteZoom);
 }
 if(grip){d=3.24+1.06*grip.over;h=1.72+.54*grip.over}
 if(wall){d=5.637+.574*wall.pose.off;h=2.077+.496*wall.pose.off}
 if(cam.aspect<1)d*=Math.min(1.62,1/cam.aspect);
 const tps=!orbit&&(manual||drivePan);
 const pitch=onFoot?viewPitch():clamp(lookUp-.17,-1.12,.35);
 const pivot=onFoot?1.48:1.92,side=tps&&onFoot?(p.aim?.71:.48):0;
 if(!tps)h+=actionLens.rise;
 let f=1;
 if(tps){
    // Swing about the shoulders instead of tilting a stationary lens past
    // the player. Shorten the whole boom at the ground or a building.
    const eye={x:p.x,y:y+pivot,z:p.z};
    h=pivot-d*sin(pitch)+actionLens.rise;d*=cos(pitch);
    const floor=onFoot&&p.air?surface(p):y;
    if(y+h<floor+.38&&h<pivot)f=clamp((eye.y-floor-.38)/(pivot-h),.035,1);
    for(const o of (onFoot?fly.localWalls:near)(p.x,p.z)){
       if(o.anchorOnly||o.pole)continue;
       const hit=intersect(o,eye,-s*d+c*side,h-pivot,c*d+s*side,.19);
       if(hit<=1)f=Math.min(f,Math.max(.035,hit-.023))
    }
 }
 // Pull the camera forward when the chase boom would cross a wall.
 else for(let wall of (onFoot?fly.localWalls:near)(p.x,p.z)){
   if(wall.anchorOnly||wall.h<y+1.2||wall.bottom>y+h||wall.pole||Math.abs(p.x-wall.x)>wall.w*.5+d+.55||Math.abs(p.z-wall.z)>wall.d*.5+d+.55)continue;
   let min=0,max=1;
   for(let [px,step,center,r] of [[p.x,-s*d,wall.x,wall.w/2+.19],[p.z,c*d,wall.z,wall.d/2+.19]]){
     if(Math.abs(step)<1e-5){if(Math.abs(px-center)>r)max=-1;continue}
     let first=(center-r-px)/step,second=(center+r-px)/step;
     min=Math.max(min,Math.min(first,second));max=Math.min(max,Math.max(first,second));
   }
   if(min<=max&&min>=0&&wall.h>y+1+min*(h-1))f=Math.min(f,Math.max(.038,min-.04));
 }
 if(p.board?.liner&&!orbit){
    let cut=sailingCamera(p.board,p,{x:p.x-s*d,z:p.z+c*d,y:y+h});
    f=Math.min(f,cut)
 }
 const aa=g.d?.context;
 const lookingAt=onFoot&&!p.air&&(aa?.fn==='cat'||aa?.fn==='visit')&&v<5.9;
 shoulder=lerp(shoulder,lookingAt?1:0,1-Math.exp(-dt*7.5));
 let swingSide=onFoot&&!orbit?lerp(shoulder*.97,.76,kiteZoom):shoulder*.97;
 if(onFoot&&!orbit&&!p.fork&&!wall)swingSide+=castLean*.889;
 if(plant&&!drag)swingSide+=plant.bias*(cam.aspect<.92?.671:1);
 if(coil>.006&&!p.aim)swingSide+=1.19*coil;
 if(aiming&&!orbit)swingSide=(cam.aspect<.79?.741:1)*lerp(1.048,1.316,kiteZoom);
 if(plant&&Math.abs(swingSide)>.016)swingSide=cameraSide(p,near,s,c,h,d*f,swingSide*f)/f;
 if(tps)swingSide=side;
 let x=p.x-s*d*f+c*swingSide*f,z=p.z+c*d*f+s*swingSide*f;
 let camHeight=tps?pivot+(h-pivot)*f:orbit?h:p.board?.liner?1.4+(h-1.4)*f:h+(1-f)*(onFoot?2.1:1.87);
 if(p.z<GATE+16&&!p.foil&&!orbit&&p.board?.kind!=='skiff'){
    let obstruction=contour(x,z);
    if(obstruction+.722>y+camHeight)camHeight=Math.max(camHeight,obstruction+.722-y);
    if(!p.air)camHeight=underClear(x,z,y,underClear((x+p.x)*.5,(z+p.z)*.5,y,camHeight));
 }
 if(onFoot&&!orbit&&p.air&&(p.underBridge||p.handTarget?.long||p.arcAir>0)){
    let q=riverBoom(p,x,z,camHeight);
    if(q){f*=q.f;x=q.x;z=q.z;camHeight=q.rise}
 }
 if((p.foil||p.board?.kind==='skiff')&&!orbit&&p.z<GATE){
    let cap=Math.min(boatHeight(p.x,p.z,4.31),boatHeight(x,z,1.23));
    if(cap<24)camHeight=Math.min(camHeight,Math.max(1.637,cap-y-.42));
    let floor=contour(x,z);
    if(floor<2.56&&floor>0)camHeight=Math.max(camHeight,floor+.36-y)
 }else if(p.foil&&!orbit){
    let dz=Math.min(Math.abs(span(z)-z),Math.abs(span(p.z)-p.z));
    let roof=Math.min(crown(x),crown(p.x));
    let cap=Math.max(1.8,roof-y-1.01)+Math.max(0,dz-11)*.315;
    camHeight=Math.min(camHeight+.21,cap)
 }
 shake=save.settings.shake&&!save.settings.soften?shake*Math.exp(-dt*9):0;
 cam.position.set(x+(rnd()-.5)*shake,y+camHeight+(rnd()-.5)*shake,z);
 let tilt=orbit?1.40:Math.atan2(camHeight-(onFoot?1.13:1.29),d*f+.54)-(onFoot?.017:.076)*f;
 if(!onFoot&&!orbit)tilt-=(p.basePitch||0)*(p.foil?.28:.79);
 if(g.cycle.s&&!orbit)tilt-=.023+.64*clamp(g.cycle.s.pitch,-.14,.14);
 else if(onFoot&&!orbit)tilt+=.063*clamp(y/20,0,1)+.10*clamp(-(p.vy||0)/32,-.78,1);
 if(onFoot&&!orbit){
   if(lookHold>0)lookHold-=dt;else if(!manual&&!player.aim&&!drag&&save.settings.autoLook){lookUp*=Math.exp(-dt*3.3);if(Math.abs(lookUp)<.001)lookUp=0}
   tilt-=lookUp;
   if(!drag)tilt-=.039*castWeight+.022*castDip;
   if(f>.45&&kiteZoom)tilt=lerp(tilt,.174-kitePitch*.502,kiteZoom);
   if(player.aim)tilt-=.146;
 }
 if(g.d?.lift&&onFoot)tilt-=.14;
 if(p.board?.liner&&!p.aim&&!p.fork)tilt-=.136;
 if(onFoot&&!orbit)tilt+=.063*shoulder;
 if(!onFoot&&!orbit)tilt-=lookUp;
 if(helmetChase)tilt+=.019;
 if(arc16)tilt+=arc16*.021;
 if(studio&&f>.538)tilt=lerp(tilt,Math.atan2(camHeight-1.337,Math.max(1.81,d*f-2.21))-lookUp,studio);
 if(!orbit&&f<.16)tilt=Math.min(1.40,tilt);
 if(!orbit&&cam.aspect<.77)tilt+=.052;
 if(aiming&&!orbit&&mail.net){
    const q=mail.net;
    const rise=Math.atan2(q.y-cam.position.y,Math.hypot(q.x-cam.position.x,q.z-cam.position.z));
    let target=clamp((cam.aspect<1?.196:.148)-rise,-.054,.252);
    tilt=lerp(target,tilt,.109);
 }
 if(!orbit&&f>.564&&reelFlight){
    const seat=g.spring.active.point;
    const high=Math.atan2(cam.position.y-seat.y,Math.hypot(cam.position.x-seat.x,cam.position.z-seat.z));
    const low=Math.atan2(cam.position.y-y-1.152,d*f+.583);
    const target=clamp(high*.505+low*.495,low-.081,low+.381);
    tilt=lerp(tilt,target,clamp(pounce+hitched*.834,0,1))
 }
 if(plant&&!drag)tilt+=plant.tilt;
 if(grip&&!drag)tilt-=.097*clamp(p.vy/4.83,-1,1);
 if(wall&&!drag)tilt-=.093*clamp((p.vy||0)/10,-1,1);
 if(stars&&!orbit)tilt-=Math.abs(radiusCam)*(.069+.167*nearExit);
 if(tps)tilt=-pitch;
 cam.rotation.order='YXZ';cam.rotation.set(-tilt,-a,manual||save.settings.soften?0:-(player.tilt||0)*.43+(roll16&&!drag?.086*roll16.dir*Math.sin(roll16.u*2*pi):0)-(onFoot?(player.bank||0)*.092+castLean*.051:0));
 // Blend overlapping launch, cable and dash cues as one bounded accent.
 // Authored camera tracks keep their own framing.
 const accent=soft?0:action?Math.max(actionLens.degrees,4.13*castFlow,6*(p.shot||0)):
    4.13*castFlow+(p.burst>0?4:0)+(p.shot>0?6*p.shot:0);
 const stride=Math.min(v*.28,14)*(soft?.24:1);
 const fov=studio?58-13*studio:orbit?58:aiming?lerp(59,56.5,kiteZoom):
    onFoot?(p.fork?62+Math.max(0,kitePitch-.4)*33:p.aim?56:63+stride*(1-(plant?.v||0))+(plant?.fov||0)+accent):
    58+v*.19+(boosted?5:0)+(soft?0:turn?6.18*turn.swirl:g.turns.release*9+arc16*4.169);
 cam.fov=lerp(cam.fov,fov,1-Math.exp(-dt*5));cam.updateProjectionMatrix();
 if(onFoot&&!orbit&&!drag&&g.spring.active?.auto)springLens(g,cam,near);
 if(p.marquee&&!manual)showMarquee(p,cam,time,save.settings.soften);
 passenger(p,cam,dt,near,onFoot&&!manual&&!p.fork&&!p.aim&&!orbit&&!drag&&lookHold<=0&&!g.down('a')&&!g.down('d'),save.settings.soften)
}

function motion(dt,only=false){
   if(!running)return;
   time+=dt;
   if(weather.tick(dt)&&!only&&!freeze)mixer.peal(player,cam,!!g.tram.s&&g.tram.s.angle<4);
   world.motion(time,player.x,player.z);g.rose.motion(time);
   festival.move(time,save,!d.run,player.x,player.z,0);
   g.pageant.move(time,dt);
   if(g.skyroll.s.car&&(onFoot||g.skyroll.s.car!==player||player.style!==8||d.run||heat))g.skyroll.reset();
   tickCity(dt,false);
   const count=Math.ceil(dt*87);
   let ds=dt/count;
   for(let i=0;i<count&&(!freeze||only);i++){
      // Integrate a moving deck on the same substep as the character. Otherwise
      // an inherited stern velocity can cause a false landing one step later.
      if(count>1&&g.rose.boat.active)g.rose.motion(time-ds*(count-i-1));
      if(g.yun?.s){flightView();g.yun.step(ds);continue}
      g.tram.advance(ds);g.spring.tick(ds);
      if(d.before(ds))move(ds);
      g.tram.after();
      if(g.spring.active)g.spring.land();
      if(heat)tickCops(ds);
      if(!freeze||only)d.tick(ds)
   }
   g.polar.frame();g.vanCast.tick(dt);
   g.rose.tick(dt);
   longWake(wake,player,onFoot,time,dt);
   snowpath.tick(g,time,weather.season);
   rainpath.tick(g,time,weather);
   if(onFoot){
     if(!g.plane.s&&!g.theatre.s&&!g.transit.s&&!g.tram.s&&!player.air&&!player.board){
       for(let car of parking){
         if(!car.active||dist(car,player)>(car.style===5?4.393:3.3)||Math.abs(height(car)-player.y)>1.68)continue;
         if(car.style===5&&g.vanCast.push(car,player))continue;
         const x=player.x-car.x,z=player.z-car.z,dx=sin(car.a),dz=-cos(car.a),along=clamp(dx*x+dz*z,-1.12,1.12);
         let a=x-along*dx,b=z-along*dz,l=Math.hypot(a,b);
         let w=car.style===6?.81:1.32;
         if(l<w){
           if(l<.01){a=cos(car.a);b=sin(car.a);l=1}
           player.x=car.x+dx*along+(w+.001)*a/l;player.z=car.z+dz*along+(w+.001)*b/l
         }
       }
     }
     ped.position.set(player.x,player.y,player.z);ped.rotation.y=-player.a
   }
   for(let c of parking)if(c!==player)meshShow(c);
   settleLook(dt);
   g.duo.update(dt);
   d.refresh(dt);
   if(!freeze){g.lineTrace.tick(dt);g.rewindFilm.tick(dt)}
}
function settleLook(dt){
   if(drivePan&&!ctl?.desktop)drivePan=false;
   if(!drag&&Math.abs(followSide)>.0001&&save.settings.autoLook){
      if(lookHold<=0)followSide*=Math.exp(-dt*3.51);else if(!onFoot)lookHold-=dt
   }
   if(drivePan&&lookHold>0)lookHold-=dt;
   if(!onFoot&&!drag&&save.settings.autoLook&&lookHold<=0&&(!drivePan||Math.abs(player.speed)>.75))lookUp*=Math.exp(-dt*3.53);
}
function snap(){
   screenDirty=true;
   if(!running)return;
   world.motion(time,player.x,player.z);
   festival.move(time,save,!d.run,player.x,player.z,0);
   g.pageant.move(time);g.pageant.draw(time);
   tickCity(.01,false);
   for(let c of parking)meshShow(c);
   d.refresh(0,true);g.duo.update(0);driveView(2.9);g.duo.draw(.16);
   if(g.cycle.s)g.cycle.draw();else if(onFoot&&!g.plane.s&&!g.theatre.s&&!g.transit.s&&!g.tram.s&&!g.skyway.s&&!g.storm.s&&!g.birds.s&&!g.pageant.deck)fly.display(cam,.16);
   g.birds.frame(.042)
}
function camera(dt){
   g.pageant.draw(time);
   g.spring.frame(time);g.turns.frame(time);
   driveView(!freeze&&freeView()?cameraTime(dt):dt);
   if(d.step?.take)takeLens(g,d.step.take,cam,dt);
   if(g.cycle.s)g.cycle.draw();else if(onFoot&&!g.plane.s&&!g.theatre.s&&!g.transit.s&&!g.tram.s&&!g.skyway.s&&!g.storm.s&&!g.birds.s&&!g.pageant.deck)fly.display(cam,dt);
   g.duo.draw(dt);
   g.birds.frame(dt);
   g.pace.draw(dt);
   race.draw(g,d,dt);
   g.d?.step?.take?.art?.draw(g.d.step.take);
   const cruiseView=!!g.yun?.s?.tide||!!g.yun?.s?.aboard||!!g.yun?.s?.lift||!!g.tram.s||!!g.d?.step?.basket&&g.d.step.basket.mode!=='free'||!!g.d?.step?.minute||!!g.d?.step?.petal||!!g.d?.step?.take||player.board?.liner&&(g.rose.angle>0||!!g.rose.film.queue);
   if(cruiseView)fly.effects.socket.visible=false;
   art.frame(g,d,dt,cruiseView||!!g.yun?.s);
   cam.updateMatrixWorld(true);
   if(!freeze&&d.step?.take)exposeAction(g,d.step)
}
function clear(){
   keys.clear();analog=0;drag=null;ctl?.reset();ui?.sync()
}
function apply(){
   const cfg=save.settings;
   planetarium(renderer,save);
   U.fDetail.value=cfg.quality;U.fCalm.value=cfg.soften?1:0;
   weather.season=cfg.season||0;
   let res=visual.quality!==cfg.quality;
   Object.assign(visual,{quality:cfg.quality,shafts:cfg.shafts&&!cfg.soften,reflection:cfg.reflection,outlines:cfg.outlines,bloom:cfg.bloom,grade:Math.min(4,cfg.filter),exp:cfg.brightness,streaks:cfg.streaks&&!cfg.soften});
   renderer.shadowMap.enabled=cfg.quality>0;
   if(weather.season!==3)snowpath.clear();
   if(weather.season===3||!cfg.quality)rainpath.clear();
   if(res||!cfg.dynamic){adjust=cooldown=measures=accum=0;scale=1;resizePending=true}
   mixer.apply(cfg);if(mixer.enabled===cfg.muted)mixer.enable(!cfg.muted);
   document.body.classList.toggle('hand',cfg.touch);
   document.body.classList.toggle('large',cfg.large);
   document.body.classList.toggle('calm',cfg.soften);
   document.body.classList.toggle('lefty',cfg.southpaw);
   document.documentElement.style.setProperty('--caption',cfg.subtitles);
   ui?.sync();screenDirty=true
}
function activate(){
    preparation.tick(false);
    g.timeScale=1;mixer.active(true);running=true;
    ctl?.reset();ui?.activate();clear();screenDirty=true
}
function menu(){
   g.rewindFilm.reset();
   festival.park();d.exit();running=false;freeze='';mixer.active(false);
   clear();homeCars();personal();art.hide();
   weather.live=false;weather.quick(menuHour(edition),edition.weather/100);weather.damp=.42+.52*weather.rain;
   player=hero;onFoot=false;vehicle=hero;
   g.timeScale=1;U.fEvent.value=0;U.fEnergy.value=0;
   ui?.title();screenDirty=true
}
function drawHome(dt){
   tickCity(dt,true);homeView(time);
   render(edition.scene?cam.position:homePosition)
}
function monitor(full){
   if(full<=0||full>.22||freeze)return;
   accum+=full;measures++;
   if(accum>1.3){
      let per=measures/accum;
      actual=per;fps=lerp(fps,per,.61);
      if(save.settings.dynamic&&playing&&running&&time>3.5){
         // Three discrete rungs. Ignore the window after reallocating,
         // require two slow windows to drop or four fast ones to recover.
         if(cooldown>0){cooldown--;adjust=0}
         else if(per<42&&scale>.86)adjust=Math.min(0,adjust)-(per<29?2:1);
         else if(per>56&&scale<1)adjust=Math.max(0,adjust)+1;
         else adjust=0;
         if(adjust<=-2||adjust>=4){
            scale=adjust<0?(scale===1?.93:.86):(scale===.86?.93:1);
            adjust=0;cooldown=1;resizePending=true
         }
      }
      accum=measures=0
   }
}
let last=0,lost=false,coverTimer=0;
function reveal(){
   ready=true;playing=true;
   const loading=$('loading');
   document.body.classList.add('ready');
   if(save.settings.soften||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
      loading.hidden=true;return
   }
   loading.classList.add('presented');
   coverTimer=setTimeout(()=>{
      loading.hidden=true;loading.classList.remove('presented')
   },180)
}
function frame(now){
  let raw=(now-last)*.001;last=now;
  let dt=clamp(raw,.001,.076);
  frameId=requestAnimationFrame(frame);
  if(lost||document.hidden)return;
  monitor(raw);
  if(resizePending)resize();
  ctl?.poll(dt);
  if(freeze){
      const dirty=screenDirty;screenDirty=false;
      if(freeze!=='debug'&&ui?.paused(dt,dirty)!==true&&dirty){
         if(!running)drawHome(.01);else{camera(.01);render(player)}
      }
      if(freeze!=='debug')mixer.tick(false,(freeze==='lounge'||freeze==='flat')?(ui.room?.player.v||0):0,false,false,time,false,{p:player,indoor:(freeze==='lounge'||freeze==='flat'||freeze==='stereo'||freeze==='folks'||freeze==='retail'||freeze==='listenroom'||freeze==='postshow'||freeze==='editor07'),track:freeze==='listenroom'?ui.room?.track:freeze==='folks'?'footbeat':freeze==='stereo'?'duocast':(freeze==='lounge'||freeze==='flat')?ui.room?.track:d.track,rain:weather.season===3?weather.rain*.07:weather.rain,finale:freeze==='ending'},dt)
  }else if(running){
      if(onFoot&&player.fork)dt*=forkRate;
      else if(onFoot&&player.aim)dt*=.322;
      else if(!onFoot&&g.skyroll.active)dt*=g.skyroll.rate();
      else if(onFoot&&player.pounce)dt*=launchRate(player,save.settings.soften);
      motion(dt*g.timeScale);
      if(!freeze||screenDirty){camera(dt);render(player);if(!freeze)ui?.draw(dt);screenDirty=false}
      mixer.tick(!onFoot,player.speed,down('w'),sliding,time,onFoot&&player.air,{p:player,vtol:g.plane.s,transit:g.transit.s||g.tram.s,indoor:!!g.tram.s&&g.tram.s.angle<4,heat,rain:weather.season===3?weather.rain*.07:weather.rain,track:d.track},dt)
  }else{
      time+=dt;weather.tick(dt);world.motion(time,16.4,457.45);
      drawHome(dt);ui?.home(dt)
  }
  if(!ready)reveal();
  ui?.tick(dt);
  preparation.tick(!running&&!freeze&&visual.quality>0&&!(DEBUG&&visual.noWarm))
}
function preset(k){
   save.settings.clock=k;
   if(!d.run?.story||!running)weather.preset(k,false);
   screenDirty=true;book.persist(false)
}
function glance(x,y,hold=false){
   if(d?.step?.drill?.demo||d?.step?.paint)return;
   if(g.skyway.s||g.storm.s||g.pageant.deck)return;
   let c=save.settings.sensitivity;
   let scale=Math.PI/Math.min(910,innerWidth*1.01);
   const bell=g.d.step?.bell;
   if(bell){bell.pan+=x*scale*c;bell.up=clamp(bell.up+y*scale*c,-.937,1.021);bell.hold=1.522;return}
   if(g.p.board?.liner&&g.rose.pan(x*scale*c,y*scale*c))return;
   if(g.yun?.pan(x*scale*c))return;
   if(g.plane.s)return g.plane.pan(x*scale*c,y*scale*c);
   if(g.theatre.s)return g.theatre.glance(x,y,scale*c);
   if(g.tram.s)return g.tram.glide(x*scale*c,y*scale*c);
   if(g.transit.s){g.transit.glide(x*scale*c,y*scale*c);return}
   if(g.d.step?.cloud){aimDelivery(g,x,y,scale*c);return}
   // Both hover and locked mice emit passive motion during assisted trials.
   if(ctl?.desktop&&(fly.hint.hands||fly.hint.trial?.assist||g.d.step?.swift?.assist||
      g.d.step?.take?.assist||g.yun?.s?.challenge||g.yun?.s?.lift))return;
   if(freeView()||!onFoot&&ctl?.desktop&&angleMode===0&&!g.d.step?.take&&!g.d.step?.taxi?.turning){
      const dy=-y*scale*c*1.18;
      camYaw=deltaAngle(0,camYaw+x*scale*c*1.31);
      lookUp=clamp(lookUp+dy,angleMode===4?-1.1:onFoot?-.96:-.95,onFoot?(angleMode===4?1.10:1.24):.52);
      lookHold=1.65;followSide=0;
      if(!onFoot)drivePan=true;
      else if(freeFoot(g)){
         fly.hint.viewYaw=camYaw;
         fly.look(viewPitch(),dy)
      }
      return
   }
   if(onFoot&&walker.wallGrip)followSide=clamp(followSide+x*scale*c,-1.16,.82);
   else if(onFoot&&angleMode===4&&walker.swivel)followSide=clamp(followSide+x*scale*c*1.23,-1.524,1.29);
   else if(onFoot&&!g.birds.s&&!g.cycle.s)walker.a+=x*scale*c*1.31;
   else followSide=deltaAngle(0,followSide+x*scale*c*1.23);
   if(!onFoot||!walker.fork)lookUp=clamp(lookUp-y*scale*c*1.29,-.94,1.16);
   if(onFoot&&!g.birds.s&&!g.cycle.s)fly.look(lookUp+.078,-y*scale*c*1.29);
   lookHold=hold?1.65:.87;
}
function changeView(){
   if(g.yun?.s?.aboard)return g.yun.key('v');
   if(g.plane.s)return g.plane.zoom();
   if(player.board?.liner)return g.rose.zoom();
   if(g.tram.s)return g.tram.zoom();
   if(g.transit.s)return g.transit.zoom();
   if(onFoot){
      const ordinary=!(g.birds.s||g.cycle.s||g.skyway.s||g.theatre.s||g.storm.s||g.pageant.deck||
         g.d.step?.cloud||g.d.step?.take||g.d.step?.paint||g.d.step?.petal||g.d.step?.bell||g.d.step?.minute||
         g.d.step?.basket&&g.d.step.basket.mode!=='free');
      angleMode=orbit?0:angleMode===4?3:ordinary?4:3;
      orbit=angleMode===3;
      wrists?.cut();cam.userData.wrist=null
   }
   else{angleMode=(angleMode+1)%4;orbit=angleMode===3}
   drivePan=false;followSide=0;lookUp=0;
   if(!freeView())camYaw=player.a;
   else fly.look(viewPitch());
   toast(['跟随视角',player.style===6?'头盔视角':'驾驶舱','车头视角','俯视视角','第一人称  ·  飞索手套'][angleMode],1.36)
}
// Some readers can be opened directly from the title screen.
const voiceReader=id=>hasTakes&&['archive','school','windpost','program','garage','hangar','event','rings','tram','market','basket','movies','yun','minute','petal','flightclub','depot','airdesk','streetAlbum','wharf'].includes(id);
function freezeWorld(id){
   mixer.freezeVoice(!!id);
   const line=g.birds?.s?.tow;
   if(id&&line&&line.phase!=='catch')line.paused=true;
   const song=d?.step?.minute;
   if(id&&song?.hold&&!song.assist&&!song.replay)song.suspended=true;
   if(song?.concert)mixer.pauseShow(!!id||song.paused||song.suspended);
   freeze=id||'';ctl?.syncCursor();
   if(freeze){clear();g.transit.quiet();g.tram.quiet();g.cycle.quiet();g.pageant.quiet()}
   else if(onFoot){if(walker.aim)walker.aim=false;if(walker.fork)fly.cancelFork()}
   screenDirty=true;
   if(running)mixer.quiet(!!freeze&&!['radio','settings','ending','lounge','address','flat','seagame','bazaar','lastbell','screening','postshow','stereo','folks','cab','retail','listenroom','yun','editor07'].includes(freeze));
   else if(['radio','settings','address','flat','seagame','bazaar','lastbell','screening','postshow','stereo','folks','cab','retail','listenroom','editor07'].includes(freeze))mixer.active(true);
   else if(voiceReader(freeze))mixer.active(true,true);
   else mixer.active(false)
}
function start(face,device){
    ui=face;ctl=device;apply();d.init();menu();
    $('world').addEventListener('webglcontextlost',e=>{
       e.preventDefault();lost=true;preparation.reset();book.flush();
       clearTimeout(coverTimer);$('loading').classList.remove('presented');
       if(running&&!freeze)g.view('pause');
       $('loading').hidden=false;$('loading').innerHTML='<b>画面暂时中断，正在恢复…</b><p>若长时间未恢复，请重新打开游戏。</p>'
    });
    $('world').addEventListener('webglcontextrestored',()=>{
       lost=false;ready=false;last=performance.now();paintFrame.restore();
       planetarium(renderer,save,true);resizePending=true
    });
    document.addEventListener('visibilitychange',()=>{
       if(document.hidden){mixer.active(false);d.savePoint();book.flush()}
       else if(running||voiceReader(freeze)||['radio','settings','address','flat','seagame','bazaar','lastbell','screening','postshow','stereo','folks','cab','retail','listenroom'].includes(freeze)){mixer.active(true,!!freeze&&!['radio','settings','ending','lounge','address','flat','seagame','bazaar','lastbell','screening','postshow','stereo','folks','cab','retail','listenroom'].includes(freeze));screenDirty=true}
    });
    window.addEventListener('pagehide',()=>{d.savePoint();book.flush()});
    if(DEBUG)debug();
    requestAnimationFrame(frame)
}
const g={
 queueResize,
 start,apply,activate,menu,clear,snap,resize,down,nearest,homeCars,personal,park,gotoCar,gotoFoot,restartCar,foilJump,swap,wanted,resetCops:stopChase,preset,
 roomFrame:paintFrame,wake,keys,locations,drawMap,scene,cam,renderer,art,world,book,fly,hero,ped, walker,patrol,parking,cars,cityLife,race,glance,changeView,weather,visual,U,
 sound:mixer,freeze:freezeWorld,timeScale:1,controls:()=>ctl,
 view:(...a)=>ui?.show(...a),close:()=>ui?.close(),toast,photo:()=>ui?.photo(),
 vibrate:(...a)=>ctl?.vibrate(...a),flash:e=>ui?.flash(e),say:(...a)=>ui?.say(...a),zone:(...a)=>ui?.zone(...a),
 banner:(...a)=>ui?.banner(...a),finale:(...a)=>ui?.finale(...a),burst:(...a)=>art.burst(...a),
 arriveSquare(o){
    // A map jump presents the last few seconds before the crossing opens.
    // Let existing cars clear the junction at their real speed first.
    const start=time+(41.391-walkClock(o.p,time)+walkPeriod)%walkPeriod;
    if(!save.settings.clock){weather.quick(o.hour,o.rain);weather.live=true}
    const far={x:-1538,y:100,z:-1215,a:0,speed:0},dt=.08;
    for(let k=0;k<87;k++){
       const t=start+k*dt;
       g.transit.city(dt,far,t,false);g.tram.city(dt,far,false);
       cityLife.update(dt,far,t,false,save.settings.crowd,g.transit.priority,rush(weather.hour));
       g.tram.advance(dt)
    }
    g.rewind(start+87*dt);snap();g.d.savePoint();book.persist()
 },
 festival,rewind(t){time=t;world.motion(t,player.x,player.z);g.rose.motion(t);festival.move(t,save,running&&!d.run,player.x,player.z,0);g.pageant.move(t);screenDirty=true},
 pinUpdate:pins=>{mapState.markers=pins},
 map(big=false){
    mapState.vehicle=running?vehicle:null;
    mapState.fleet=g.transit.fleet;mapState.aboard=g.transit.s?.line;
    mapState.trolley=g.tram;
    mapState.track=race.s.active?race.s.map?.graph||d.path:null;
    mapState.racers=race.s.active?race.s.rivals:null;
    drawMap(running?player:{x:16.6,z:456.9,a:-.095},camYaw,d.goal,[...parking,...patrol,...(big?[]:cityLife.visible)],[],d.path,big)
 },
 tweaked(){screenDirty=true},reflectors(){paintFrame.rebuild()},get angleMode(){return angleMode},
 renderPhoto(){g.pace.root.visible=false;if(g.theatre.s)g.theatre.hideMarks();if(g.storm.s)g.storm.art.hideMarkers();art.frame(g,d,0,true);render(player)},
 playback(t,target=cam.position,chartRange=0,over=null,subject=null){
   visual.stillFrame=false;
   if(subject)U.fTrack.value.set(subject.x,subject.y+1.072,subject.z,subject.gliding?1.733:1.352);
   else U.fTrack.value.w=0;
   env(cam,target,t);
   if(chartRange){
      let haze=clamp(.254/(scene.fog.density*chartRange),.034,.73);
      scene.fog.density*=haze;U.fChart.value=haze;
   }
   g.gallery.refresh();props(target.x,target.z,t,chartRange);g.morning.frame(t);paintFrame(null,null,over);U.fChart.value=1;U.fTrack.value.w=0
 },
 cinematic(dt){time+=dt;weather.tick(dt);world.motion(time,cam.position.x,cam.position.z);render(cam.position)},
 hidePeople(hide){if(g.yun?.s)g.yun.s.hideRiders=hide;g.duo.mask(hide);ped.visible=onFoot&&!g.yun?.s?.aboard&&!g.plane.s&&!g.transit.s&&!g.tram.s&&!hide;g.plane.show(hide);g.transit.hide(hide);g.tram.hide(hide);g.cycle.hide(hide);g.birds.actor(!hide);g.skyway.art?.actor(!hide);if(!onFoot)vehicle.mesh.visible=!hide},
 refresh(){
   apply();d.init();personal();snap()
 },
 face(a){camYaw=a},gaze(pitch,hold){lookUp=pitch;lookHold=hold},
 analog(v){analog=v},get stick(){return analog},
 drag(v){drag=v},
 get d(){return d},get active(){return running},get panel(){return freeze},get p(){return player},get onFoot(){return onFoot},
 snowpath,get y(){return onFoot?player.y:height(player)},get car(){return vehicle},get sliding(){return sliding},get boosted(){return boosted},
 get heat(){return heat},get escape(){return escape},get caught(){return caught},get distance(){return closestCop},
 get turbo(){return turbo},get time(){return time},get fps(){return actual},get scale(){return scale},get yaw(){return camYaw},get orbit(){return orbit}
};
g.yun=skyDistrict(g);
g.theatre=theatre(g);
g.calls=watchCalls(g);
g.plane=cloudport(g);
g.rose=haitang(g);
g.transit=transit(g);g.tram=trolleyService(g);
g.morning=morningLife(g);
g.cycle=pushbike(g);
g.lineTrace=skywrite(g);
g.rewindFilm=windMemory(g);
g.pace=rival(g);
g.skyway=skyway(g,solids);
g.storm=storm(g);
g.birds=aviary(g);
g.pageant=march(g);
g.duo=duet(g);
g.gallery=gallery(g);
g.polar=relay01(g);
g.skyroll=skyRoll(g,k=>{turbo=Math.min(1,turbo+k)});
g.vanCast=vanCast(g,resetLook);
g.wheelie=wheelStand(g,k=>{turbo=Math.min(1,turbo+k)});
g.spring=leapDrive(g,{
   clip(c){collide(c,false,true)},
   returnTo(c,power){
      fly.hide();ped.visible=onFoot=false;player=vehicle=c;
      resetLook(c.a);turbo=power;sliding=boosted=false;meshShow(c)
   },
   sync(){ui?.sync();d?.refresh(0,true)},
   show(c){meshShow(c,.016)}
});
g.turns=towTurn(g,{
   boost(amount){turbo=Math.min(1,turbo+amount)},
   move(c,dt,drift,pulse){
      if(g.wheelie.s.bike)g.wheelie.clear();
      sliding=drift;boosted=pulse;
      stepSuspension(c,dt,world.ramps,(type,v)=>d.driverAction(type,v));
      if(drift&&!c.jump)stamp(c);
      collide(c,false);meshShow(c,dt)
   }
});
d=director(g);
function debug(){
 window.yun=()=>import('./yunCity');
 window.mirrorTest=async()=>Object.assign({},await import('./portraitlens'),await import('./topo'),await import('./silkline'));
 window.ding17=async()=>Object.assign({},await import('./dingline'),await import('./seventeen'),await import('./dingfilm'));
 window.locals=async()=>Object.assign({},await import('./nightcab'),await import('./cabline'),await import('./topo'),await import('./backroad'),await import('./chassis'),await import('./people'),await import('./gestures'),await import('./meetbook'),await import('./featherball'),await import('./shuttleart'));
 window.filmRig=async()=>Object.assign({},await import('./cinemodel'),await import('./cinebook'),await import('./cinepath'));
 window.walls=async()=>Object.assign({},await import('./wallride'),await import('./muralbook'),await import('./muralpress'),await import('./muralmove'));
 window.twins=async()=>Object.assign({},await import('./stereoview'),await import('./stereobook'),await import('./switchyard'));
 window.springtest=async()=>Object.assign({},await import('./pointlaunch'),await import('./silver'),await import('./tracking'));
 window.ibis=()=>import('./ibis');
 window.theatre=()=>import('./paperfolk');
 window.handcraft=()=>import('./fanpose');
 function state(){
    return {y:g.y,air:player.air,hook:fly.busy,x:player.x,z:player.z,a:player.a,v:player.speed,t:time,panel:freeze,mode:d.mode,onFoot,save,heat,leg:d.run?.k,remaining:d.step?.left,mission:d.run?.i,q:d.goal,fps:actual,counts:visual.stats,ready:d.step?.ready,job:d.job?.kind,coach:d.pilot}
 }
 window.probe={edition,preparation,rainpath,sceneCuts,serial:()=>serial(g),detector:detector(renderer),homeView,drawHome,stage:id=>buildRoom(g,id),
    g,ui,d,world,weather,visual,U,renderer,env,fly,render,mixer,camera,statsAir,press:k=>ctl.press(k),
    cityLife,cars,parking,hero,meshShow,catalog,sampleTrack,roadNear,trackLength,resetSuspension,move,driveView,laneDistance,
    modelTest:(id,color=catalog[id].paint)=>updateCar(hero,id,color),
    sim:dt=>{time+=dt;world.motion(time,player.x,player.z);move(dt)},
    refresh:()=>{snap();camera(.035);render(player);if(!freeze)ui.draw(.062)},
    setTime:t=>{time=t;world.motion(time,player.x,player.z)},
    step:dt=>{time+=dt;move(dt)},pulse:()=>{driveView(.16);render(player)},
    frame:(x,y,z,u,v,w,h=21.34,r=0,t=4.7,f=57)=>{
      freeze='debug';ped.visible=false;time=t;weather.quick(h,r);
      document.querySelectorAll('body>*:not(canvas)').forEach(ele=>ele.hidden=true);
      cam.position.set(x,y,z);cam.lookAt(u,v,w);cam.fov=f;cam.updateProjectionMatrix();
      render({x,y,z});return visual.stats
    },player:()=>player,state,
    teleport:(x,z,a=0)=>{if(!onFoot)resetSuspension(player);Object.assign(player,{x,z,a,speed:0})},car:()=>vehicle,
    arm:()=>wanted(1),chase:()=>patrol,walk:()=>walker,save,cam,scene,solids,keys,advance:()=>d.advance(),retry:()=>d.retry(),drivers,
    simulate:(seconds,fn,n=60,scaled=false)=>{for(let i=0;i<seconds*n&&!freeze;i++){if(fn?.(i/n)===false)break;motion((scaled?g.timeScale:1)/n)}},
    testSeconds:(secs,k='w')=>{keys.add(k);for(let i=0;i<secs*100&&!freeze;i++)motion(.01);keys.delete(k)}
 }
}
return g;
}
