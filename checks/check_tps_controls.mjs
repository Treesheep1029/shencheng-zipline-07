// Run from the development tree or the standalone source package.
// Exercise production controls, engine functions, Three camera and flight
// substeps. No renderer, saved game, sound device or browser required.
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
const root=new URL(existsSync(new URL('../engine.js',import.meta.url))?'../':'../game/',import.meta.url);
const engine=readFileSync(new URL('engine.js',root),'utf8');
const methods=['freeView','flightView','viewPitch','glance','resetLook','move','settleLook','driveView'];
const functions=methods.map(name=>{
   const part=engine.match(new RegExp('^function '+name+'\\([^]*?^}', 'm'));
   assert(part,name+' missing');return part[0]
}).join('\n');
const {outputFiles}=await build({
   stdin:{resolveDir:fileURLToPath(root),contents:[
      "export {Group,PerspectiveCamera,Vector3} from 'three';",
      "export {controls,freeFoot} from './controls';",
      "export {cameraMotion} from './cameraMotion';",
      "export {swings} from './flight';",
      "export {surface,intersect} from './topo';",
      "export {clamp,lerp} from './scenery';",
      "export {catalog} from './motors';"
   ].join('\n')},
   bundle:true,write:false,platform:'node',format:'cjs',
   define:{DEBUG:'false',AUDIO:'{}',VOICE_TAKES:'{}',MARSH:'{}'}
});
class Element extends EventTarget{
   style={cursor:''};hidden=false;
   classList={toggle:(name,on)=>{this[name]=on}};
   querySelectorAll(){return []}
   appendChild(item){return this.child=item}
   setPointerCapture(id){this.capture=id}
   hasPointerCapture(id){return id===this.capture}
   releasePointerCapture(){this.capture=null}
}
const document=new Element(),window=new EventTarget(),world=new Element(),phone=new Element();
window.innerWidth=1440;
let hitTarget=world;
document.elementFromPoint=()=>hitTarget;
const lock=el=>{document.pointerLockElement=el;document.dispatchEvent(new Event('pointerlockchange'))};
Object.assign(document,{
   body:new Element(),documentElement:new Element(),getElementById:id=>({world,phone})[id],
   createElement:()=>new Element(),exitPointerLock:()=>lock(null)
});
const mod={exports:{}};
new Function('module','document','window','navigator','HTMLElement',outputFiles[0].text)(
   mod,document,window,{},Element);
const api=mod.exports,{controls,swings,Group,Vector3,PerspectiveCamera}=api;
const wall={x:164,z:360,w:24,d:18,h:16,bottom:0};
const east={x:212,z:407,w:12,d:12,h:9,bottom:0};
const p={mesh:new Group()},keys=new Set(),cam=new PerspectiveCamera(63,16/9,.09,1120);
p.mesh.userData={walk(){},fly(){}};
const save={settings:{autoLook:true,sensitivity:1},parts:{}},events=[];
const idle={s:null,view(){},camera(){},key(){},drive(){},steer:s=>s,release:0};
const g={active:true,panel:'',p,onFoot:true,keys,cam,down:k=>keys.has(k),book:{save,flush(){}},
   sound:{unlock(){},fx(){},latch(){}},d:{step:{},heading(){},steer:(_,s)=>s,savePoint(){}},
   polar:{...idle,s:{}},spring:{vault:0,landing:0},duo:{},analog(){}};
for(const k of 'birds cycle plane theatre storm pageant tram transit skyway rose turns skyroll'.split(' '))g[k]=idle;
const fly=g.fly=swings(new Group(),p,[wall,east],g.down,g.sound,()=>0,()=>{},{movers:[]},e=>events.push(e));
const ui={key(k){if(k==='esc'){g.panel='';ctl.syncCursor()}},show(panel){g.panel=panel;ctl.reset()}};
const ctl=controls(g,ui),hint=document.body.child;
// Use the engine functions verbatim. Only external city services are stubbed.
const rig=new Function('api','g','ctl',`
   const {freeFoot,clamp,lerp,intersect,surface,catalog}=api;
   const actionLens=api.cameraMotion();
   const {cam,keys,fly,d,down,book:{save},p:walker}=g;
   let player=walker,onFoot=true,angleMode=0,wrists=null,orbit=false,camYaw=0,lookUp=0,lookHold=0,drag=null,followSide=0;
   let shake=0,castLean=0,castWeight=0,castDip=0,castFlow=0,radiusCam=0,shoulder=0,kiteZoom=0,kitePitch=0,aimDir=0,drivePan=false;
   let sliding=false,boosted=false,turbo=1,analog=0;
   const {cos,sin,PI:pi}=Math,innerWidth=1440,deltaAngle=(x,y)=>Math.atan2(sin(y-x),cos(y-x));
   const GATE=0,rnd=Math.random,passenger=()=>{},height=()=>0,near=fly.localWalls;
   const world={ramps:[]},stepSuspension=()=>{},stamp=()=>{},meshShow=()=>{},collide=()=>{},waterGate=()=>false,edition={motor:100};
   ${functions}
   g.glance=glance;g.drag=v=>{drag=v};
   return {actionLens,get yaw(){return camYaw},framePhysics:move,frame(dt){
      ctl.poll(dt);move(dt/2);move(dt/2);settleLook(dt);driveView(dt)
   },start(a,vehicle){
      player=g.p=vehicle||walker;g.onFoot=onFoot=!vehicle;resetLook(a)
   }}
`)(api,g,ctl);
let requests=0;
const grant=world.requestPointerLock=()=>{requests++;lock(world)};
const mouse={pointerType:'mouse',pointerId:1,button:0,clientX:440,clientY:235,preventDefault(){}};
const click=()=>{world.onpointerdown(mouse);world.onpointerup(mouse)};
const key=(code,on=true)=>document.dispatchEvent(Object.assign(new Event(on?'keydown':'keyup'),{code}));
const tap=code=>{key(code);key(code,false)};
const mouseMove=(dx,dy=0)=>world.onpointermove({...mouse,type:'pointermove',buttons:0,movementX:dx,movementY:dy});
const near=(x,y,e=1e-7)=>assert(Math.abs(x-y)<e,x+' != '+y);
const frame=(n=1)=>{for(let i=0;i<n;i++)rig.frame(1/60)};
const angle=(a,b)=>near(Math.atan2(Math.sin(a-b),Math.cos(a-b)),0);
function spawn(a=0,x=164,z=407){
   keys.clear();fly.init();Object.assign(p,{x,z,a});rig.start(a);events.length=0;
}
spawn();
ctl.syncCursor();assert(!hint.hidden&&hint.textContent.includes('点击画面'));
const mouseDown=()=>world.dispatchEvent(Object.assign(new Event('mousedown'),{button:0,buttons:1}));
world.onpointerdown(mouse);mouseDown();frame();
assert(requests===1&&ctl.locked&&hint.hidden&&!keys.has(' ')&&fly.busy&&p.air);
assert(keys.has('line')&&fly.hook.target.block===wall);
world.onpointerup(mouse);assert(ctl.locked&&!keys.has('line'));frame(14);assert(!fly.busy);
spawn();mouseDown();frame();assert(fly.busy);
document.dispatchEvent(new Event('mouseup'));assert(!keys.has('line')&&ctl.locked);
spawn();
const px=Math.PI*1.31/910;
for(let i=1;i<=120;i++){
   mouseMove(15,-.4);frame();
   angle(-cam.rotation.y,i*15*px)
}
const before=cam.rotation.clone();
frame(240);near(cam.rotation.x,before.x);angle(cam.rotation.y,before.y);near(p.a,0);
save.settings.sensitivity=.5;
const delta=rig.yaw;
const pointer=Object.assign(new Event('pointermove'),{movementX:13,movementY:0});
document.dispatchEvent(pointer);
const duplicate=Object.assign(new Event('mousemove'),{movementX:13,movementY:0});
Object.defineProperty(duplicate,'timeStamp',{value:pointer.timeStamp});
document.dispatchEvent(duplicate);angle(rig.yaw,delta+13*px*.5);
document.dispatchEvent(Object.assign(new Event('mousemove'),{movementX:9,movementY:0}));
angle(rig.yaw,delta+22*px*.5);save.settings.sensitivity=1;
mouseMove(0,-4000);frame();near(cam.rotation.x,1.05);assert(cam.position.y>.3);
mouseMove(0,4000);frame();near(cam.rotation.x,-1.15);
console.log('首次点击即射索，松键保持锁定，连续旋转、俯仰、灵敏度、事件去重及静置 4 秒通过。');
function released(){
   assert(!ctl.locked&&world.style.cursor===''&&!document.documentElement.playCursorHidden&&!document.body.playCursorHidden&&hint.hidden);
}
tap('Escape');released();assert.equal(g.panel,'pause');tap('Escape');
for(const panel of ['map','photo','retail','garage','pause','radio','dialog','home07']){
   click();assert(ctl.locked);ui.show(panel);released();tap('Escape');assert(!hint.hidden)
}
click();lock(null);released();assert.equal(g.panel,'pause');tap('Escape');
click();window.dispatchEvent(new Event('blur'));released();tap('Escape');
click();g.d.step.paint={};ctl.syncCursor();released();
const old=requests;click();assert.equal(requests,old);delete g.d.step.paint;
world.requestPointerLock=()=>{};click();ui.show('map');lock(world);released();tap('Escape');
// Simulate DOM capture, target menu action, then window bubbling within a
// single user gesture. No synthetic canvas clicks are used to enable look.
function enterGame(pointerType='mouse',panel=''){
   g.active=false;ctl.syncCursor();
   const button=new Element(),e=Object.assign(new Event('click'),{button:0,pointerType});
   document.closest=()=>button;document.dispatchEvent(e);
   delete document.closest;
   g.active=true;g.panel=panel;ctl.reset();window.dispatchEvent(e)
}
world.requestPointerLock=grant;
enterGame('mouse','dialog');released();ctl.poll(.1);released();
g.panel='';ctl.syncCursor();ctl.poll(1/60);assert(ctl.locked);ui.show('pause');tap('Escape');
enterGame('mouse','dialog');released();tap('Escape');ctl.poll(1/60);assert(!ctl.locked);
world.requestPointerLock=()=>{};
enterGame('mouse','dialog');g.panel='';ctl.poll(1/60);
ui.show('photo');lock(world);released();tap('Escape');
world.requestPointerLock=grant;
enterGame('touch');assert(!ctl.locked);
enterGame();assert(ctl.locked);ui.show('pause');tap('Escape');
const hover=(clientX,clientY=235)=>world.onpointermove({...mouse,clientX,clientY,buttons:0,type:'pointermove'});
const hudButton=new Element();
for(const request of [undefined,()=>{},()=>{throw Error('no lock')},()=>Promise.reject(Error('denied'))]){
   let tries=0;
   spawn();world.requestPointerLock=request&&(()=>{tries++;return request()});
   enterGame();await Promise.resolve();
   assert(!ctl.locked&&!hint.hidden&&hint.textContent.includes('晃动'));
   hover(440);hover(470,220);frame();
   assert(ctl.desktop&&!keys.size&&!p.air);
   angle(rig.yaw,30*px);angle(-cam.rotation.y,rig.yaw);
   const pitch=cam.rotation.x;
   world.dispatchEvent(Object.assign(new Event('mousemove'),{clientX:500,clientY:222,buttons:0}));
   frame();angle(rig.yaw,60*px);assert(cam.rotation.x<pitch);
   // The same screen position a second time contributes no extra delta.
   hover(500,222);angle(rig.yaw,60*px);
   hover(1439);let total=0;
   for(let i=0;i<300;i++){
      const prev=rig.yaw;frame();
      const d=rig.yaw-prev,turn=Math.atan2(Math.sin(d),Math.cos(d));
      assert(turn>0&&turn<.05);total+=turn;angle(-cam.rotation.y,rig.yaw)
   }
   assert(total>2*Math.PI&&!keys.size&&!p.air);
   hitTarget=hudButton;
   const saved=rig.yaw;frame(80);angle(rig.yaw,saved);
   hitTarget=world;hover(2);angle(rig.yaw,saved);frame();
   const left=rig.yaw;assert(Math.sin(left-saved)<0);
   world.dispatchEvent(new Event('pointerleave'));frame(8);angle(rig.yaw,left);
   hover(4);document.dispatchEvent(Object.assign(new Event('pointermove'),{clientX:5,clientY:10,buttons:0}));
   frame(10);angle(rig.yaw,left);
   hover(1439);tap('Escape');released();hover(0);frame(3);angle(rig.yaw,left);
   tap('Escape');frame(8);angle(rig.yaw,left);
   spawn();world.onpointerdown(mouse);await Promise.resolve();frame();
   assert(fly.busy&&keys.has('line')&&!keys.has(' ')&&!ctl.locked);
   assert.equal(tries,request?2:0,'lock attempts on menu entry and first canvas click');
   document.dispatchEvent(Object.assign(new Event('pointerup'),{pointerId:1}));
   frame(13);assert(!fly.busy&&!keys.has('line'))
}
console.log('菜单与对白后自动锁鼠、拒锁／不支持时无键悬浮、左右边缘续转超过 360°、按钮避让与首击射索通过。');
world.requestPointerLock=grant;
const touch={...mouse,pointerType:'touch'};
world.onpointerdown(touch);world.onpointermove({...touch,clientX:455});world.onpointerup(touch);
assert(!ctl.desktop&&!ctl.locked&&hint.hidden);
console.log('Esc、浏览器解锁、面板、画板、失焦、迟到授权、拒绝和触屏回退通过。');
let checks=0;
const directions={W:[0,-1],D:[1,0],S:[0,1],A:[-1,0],WA:[-1,-1],WD:[1,-1],SA:[-1,1],SD:[1,1]};
for(const locked of [false,true]){
   if(locked)click();
   for(const mode of ['walk','run','jump','double'])for(let i=0;i<4;i++){
      const yaw=i*Math.PI/2;
      let stride;
      for(const [combo,[dx,dz]] of Object.entries(directions)){
         spawn(yaw);p.a=yaw+.83;
         for(const k of combo)key('Key'+k);
         if(mode==='run')key('ShiftLeft');
         if(mode==='jump'||mode==='double')tap('Space');
         frame();if(mode==='double')tap('Space');frame(23);
         assert.equal(p.air,mode==='jump'||mode==='double');
         assert.equal(p.doubleUsed,mode==='double');
         const x=p.x-164,z=p.z-407,len=Math.hypot(x,z),mag=Math.hypot(dx,dz);
         assert(len>.4);near(len,stride??=len);
         near(x/len,(dx*Math.cos(yaw)-dz*Math.sin(yaw))/mag);
         near(z/len,(dx*Math.sin(yaw)+dz*Math.cos(yaw))/mag);
         const dir=cam.getWorldDirection(new Vector3());
         angle(Math.atan2(dir.x,-dir.z),yaw);
         assert(Math.cos(p.a-Math.atan2(x,-z))>.99);
         for(const k of combo)key('Key'+k,false);
         key('ShiftLeft',false);checks++
      }
   }
}
console.log(checks+' 组实际位移通过，四个朝向、八个方向、步行、跑步、跳跃与二段跳，锁定前后均无斜向加速。');
spawn(0,164,371);key('KeyW');frame(65);key('KeyW',false);frame(14);
assert(p.wallGrip&&p.y>2);
const wallY=p.y;
mouseMove(Math.PI/px);frame(12);angle(-cam.rotation.y,Math.PI);assert(cam.position.z>369);
key('KeyD');frame(25);key('KeyD',false);assert(p.wallGrip&&p.x>165);near(p.z,369.734);
key('KeyS');frame(18);key('KeyS',false);assert(p.y<wallY);
mouseMove(-Math.PI/2/px);tap('Space');frame();assert(!p.wallGrip&&p.vz>12&&p.vx>9&&p.vy>10);
assert(rig.actionLens.rise<0&&rig.actionLens.rise>-.07,'wall kick damped before camera clipping');
tap('Space');frame();assert(p.doubleUsed);
spawn();mouseMove(Math.PI/2/px);frame();fly.display(cam);
const preview=fly.focus;
world.onpointerdown(mouse);frame();
assert.equal(fly.hook.target,preview);assert.equal(fly.hook.target.block,east);assert(p.vx>0);
for(let i=0;i<37;i++){frame();assert(p.y>.12&&fly.busy)}
world.onpointerup(mouse);frame(14);
spawn();mouseMove(Math.PI/2/px);key('Space');frame(6);assert(p.air&&!fly.busy);frame(30);
assert(p.air&&!fly.busy&&!keys.has(' ')&&!keys.has('line'));key('Space',false);
world.onpointerdown(mouse);frame();assert(fly.busy&&fly.hook.target.block===east);
tap('Space');frame();assert(!fly.busy&&p.vy>12&&!p.doubleUsed&&keys.has('line'));
assert(rig.actionLens.degrees>4&&rig.actionLens.degrees<=6.4,'launch speed lens');
frame(10);assert(!fly.busy);world.onpointerup(mouse);tap('Space');frame();assert(p.doubleUsed);
spawn();world.onpointerdown({...mouse,button:2});frame();assert(p.aim&&keys.has('q'));
world.onpointerup({...mouse,button:2});frame();assert(p.zip);
spawn();world.onpointerdown(mouse);frame();
world.dispatchEvent(Object.assign(new Event('mousedown'),{button:2,buttons:3}));frame();
assert(p.aim&&keys.has('q')&&keys.has('line'));
document.dispatchEvent(Object.assign(new Event('mouseup'),{button:2,buttons:1}));frame();
assert(p.zip&&!keys.has('q')&&keys.has('line'));world.onpointerup(mouse);
spawn();click();frame();assert(p.air&&!keys.has('line'),'sub-frame click still fires');
spawn();tap('Space');frame(8);mouseMove(Math.PI/2/px);tap('KeyE');frame(9);
assert(p.gliding&&p.vx>10);near(p.vz,0);
spawn();tap('KeyQ');frame();assert(p.zip);
spawn();g.yun={s:{free:true},key(){},pan(){},view(){}};
key('KeyD');frame(9);assert(p.x>164&&fly.hint.viewYaw===0);
g.yun.s.challenge={};rig.framePhysics(1/60);assert.equal(fly.hint.viewYaw,null);
const facing=p.a;mouseMove(50);near(p.a,facing);
key('KeyD',false);delete g.yun;
spawn();g.d.pilot=true;g.d.goal={};frame();assert.equal(fly.hint.viewYaw,null);
key('Space');frame(31);key('Space',false);assert(p.air&&!fly.busy);
world.onpointerdown(mouse);frame();assert(fly.busy&&keys.has('line'));world.onpointerup(mouse);
g.d.pilot=false;g.d.goal=null;spawn();
for(const mode of ['drill','swift','take','cloud','orbit','minute','petal','basket','bell']){
   g.d.step[mode]={};rig.framePhysics(1/60);assert.equal(fly.hint.viewYaw,null);delete g.d.step[mode]
}
console.log('墙面局部移动、反蹬、低空飞索、长按空格不射索、荡索弹射、右键和 Q 收索、展翼与辅助模式隔离通过。');
function swingLens(soften){
   save.settings.soften=soften;
   spawn();frame(150);
   const trail=[];
   world.onpointerdown(mouse);
   let peak=0;
   for(let i=0;i<66;i++){
      if(i===36)tap('Space');
      frame();
      if(soften)assert(rig.actionLens.rise===0&&rig.actionLens.degrees===0);
      assert(cam.fov<=83.4);
      trail.push([p.x,p.y,p.z,p.vx,p.vy,p.vz]);
      peak=Math.max(peak,cam.fov)
   }
   world.onpointerup(mouse);
   return {trail,peak}
}
const vivid=swingLens(false),calm=swingLens(true);
save.settings.soften=false;
assert.deepEqual(vivid.trail,calm.trail);
assert(vivid.peak>calm.peak+4&&calm.peak<=66.36);
console.log('摆荡与弹射，普通 / 减晕 FOV 峰值',vivid.peak.toFixed(2),calm.peak.toFixed(2),'度，66 帧位置与速度完全一致。');
for(const s of [-1,1]){
   const car={x:164,z:407,a:0,speed:0,style:0,steer:0,slip:0,tilt:0,pitch:0};
   rig.start(0,car);mouseMove(1.5*Math.PI/px,-40);frame(140);angle(-cam.rotation.y,1.5*Math.PI);
   mouseMove(0,-4000);frame();near(cam.rotation.x,.35);
   assert(Math.hypot(cam.position.x-car.x,cam.position.z-car.z)>4&&cam.position.y>.3);
   const turn=s>0?'KeyD':'KeyA';
   key('KeyW');key(turn);frame(24);key(turn,false);
   assert(car.a*s>.01&&car.x*s>164*s&&car.speed>0);
   frame(180);key('KeyW',false);assert(Math.cos(car.a+cam.rotation.y)>.99);
   const speed=car.speed;key('KeyS');frame(8);key('KeyS',false);assert(car.speed<speed);
}
console.log('车辆油门、制动、两侧转向、停车环顾和行驶后跟车通过。');
