// No browser, storage or network required. Only the DOM and the engine's
// side of the controls interface are fakes. Run with node qa/check_cursor.mjs.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {runInNewContext} from 'node:vm';
import {build} from 'esbuild';

const {outputFiles}=await build({
   absWorkingDir:fileURLToPath(new URL(existsSync(new URL('../controls.js',import.meta.url))?'../':'../game/',import.meta.url)),entryPoints:['controls.js'],
   bundle:true,write:false,platform:'node',format:'cjs',
   define:{DEBUG:'false',AUDIO:'{}',VOICE_TAKES:'[]',MARSH:'{}'}
});
class ClassList extends Set {
   toggle(name,force){
      const on=force===undefined?!this.has(name):!!force;
      if(on)this.add(name);else this.delete(name);
      return on
   }
}
class Element extends EventTarget {
   style={cursor:''};
   classList=new ClassList();
   querySelectorAll(){return []}
   setPointerCapture(id){this.capture=id}
   hasPointerCapture(id){return this.capture===id}
   releasePointerCapture(){this.capture=null}
}
const world=new Element(),button=new Element(),phone=new Element();
const documentElement=new Element(),body=new Element();
button.style.cursor='pointer';
const document=Object.assign(new Element(),{
   documentElement,body,
   getElementById:id=>({world,phone})[id]||null,
   exitPointerLock(){this.pointerLockElement=null;this.dispatchEvent(new Event('pointerlockchange'))}
});
const window=new EventTarget(),module={exports:{}};
const navigator={};
runInNewContext(outputFiles[0].text,{document,window,module,navigator,HTMLElement:Element});
const settings={touch:false},idle={s:null};
let motion=null,drag=null;
const g={
   active:false,panel:'',onFoot:true,p:{},angleMode:0,keys:new Set(),analog(){},
   book:{save:{settings},flush(){}},d:{step:{},savePoint(){}},sound:{unlock(){}},
   birds:idle,cycle:idle,plane:idle,theatre:idle,storm:idle,pageant:idle,tram:idle,transit:idle,skyway:idle,
   fly:{input(){}},glance(x,y){motion=[x,y]},drag(v){drag=v}
};
const ctl=module.exports.controls(g,{
   toast(){},show(name){g.panel=name;ctl.reset()},key(k){if(k==='esc'){g.panel='';ctl.syncCursor()}}
});
const frame=()=>ctl.poll(1/60);
const check=value=>{
   const hidden=value==='none';
   if(hidden){
      assert(world.style.cursor.includes('none')&&world.style.cursor.includes('data:image/svg+xml'),world.style.cursor);
      assert(documentElement.classList.has('playCursorHidden')&&body.classList.has('playCursorHidden'))
   }else{
      assert.equal(world.style.cursor,'');
      assert(!documentElement.classList.has('playCursorHidden')&&!body.classList.has('playCursorHidden'))
   }
};
const click={pointerId:1,pointerType:'mouse',clientX:80,clientY:10,button:0,preventDefault(){}};
const esc=()=>document.dispatchEvent(Object.assign(new Event('keydown'),{code:'Escape'}));
const grant=()=>{
   document.pointerLockElement=world;
   document.dispatchEvent(new Event('pointerlockchange'))
};

check('');
g.active=true;ctl.reset();check('none');
g.onFoot=false;frame();check('none');g.onFoot=true;
for(const id of ['pause','map','paint','garage','retail','photo','dialog','choice','editor07','custom']){
   g.panel=id;frame();check('');
   g.panel='';frame();check('none')
}
settings.touch=true;frame();check('none');
settings.touch=false;g.d.step.paint={};frame();check('');
g.d.step.paint=null;frame();check('none');
world.onpointerdown(click);assert(drag&&g.keys.has("line")&&!world.capture);
esc();check('');assert.equal(g.panel,'pause');assert(!drag);assert(!world.capture);
esc();check('none');

// First-person input on unsupported, refused, delayed and working browsers.
g.angleMode=4;
for(const request of [undefined,()=>{throw Error('blocked')},()=>Promise.reject(Error('refused'))]){
   world.requestPointerLock=request;
   world.onpointerdown(click);frame();check('none');
   assert(g.keys.has('line')&&!g.keys.has(' ')&&!world.capture);
   document.dispatchEvent(Object.assign(new Event('pointerup'),{pointerId:1}));
   assert(!drag&&!g.keys.has('line'));
   world.onpointermove({...click,clientX:83,clientY:15,buttons:0});
   assert.deepEqual(motion,[3,5]);check('none');
   await Promise.resolve()
}
world.requestPointerLock=()=>{};
world.onpointerdown(click);ctl.press('m');grant();
assert(!document.pointerLockElement);assert.equal(g.panel,'map');check('');esc();
world.requestPointerLock=grant;
world.onpointerdown(click);assert.equal(document.pointerLockElement,world);
world.onpointermove({...click,movementX:7,movementY:12});
assert.deepEqual(motion,[7,12]);
document.dispatchEvent(new Event('mouseup'));
assert(!drag);assert(ctl.locked);check('none');
world.onpointerdown(click);
assert(g.keys.has('line'));world.onpointerup(click);
assert(!g.keys.has('line')&&ctl.locked);
ctl.press('m');
assert(!drag);assert(!document.pointerLockElement);assert(!world.capture);
assert.equal(button.style.cursor,'pointer');esc();
world.onpointerdown(click);document.exitPointerLock();check('');
assert.equal(g.panel,'pause');esc();check('none');
world.onpointerdown(click);window.dispatchEvent(new Event('blur'));
assert(!document.pointerLockElement);assert(!world.capture);check('');
esc();g.active=false;frame();check('');
let polls=0,slot=null;
navigator.getGamepads=()=>{polls++;return [slot]};
for(let i=0;i<600;i++)frame();
assert(polls<=41&&polls>=37);
const idlePolls=polls;
g.active=true;
slot={index:0,connected:true,buttons:[],axes:[0,-1,0,0]};
window.dispatchEvent(Object.assign(new Event('gamepadconnected'),{gamepad:slot}));
frame();assert(g.keys.has('w'));
slot.axes[1]=0;frame();assert(!g.keys.has('w'));
slot.axes[0]=.93;frame();assert(g.keys.has('d'));
slot.axes[0]=0;frame();assert(!g.keys.has('d'));
window.dispatchEvent(Object.assign(new Event('gamepaddisconnected'),{gamepad:slot}));
assert(!ctl.connected&&g.panel==='pause');
console.log('600 帧未连接手柄时探测 '+idlePolls+' 次，连接事件当帧响应，摇杆方向、松键和断开暂停通过。');
console.log('光标检查通过：游玩与驾驶、10 种面板、触屏、画板、Esc、失焦、无键悬浮、画布外松键和指针锁兼容性。');
