// Run the actual HUD and all sub-displays against an instrumented DOM.
// A setter invocation is counted even if the browser would coalesce it.
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
const root=new URL(existsSync(new URL('../hud.js',import.meta.url))?'../':'../game/',import.meta.url);
const {outputFiles}=await build({stdin:{resolveDir:fileURLToPath(root),contents:`
 export {hud} from './hud';
 export {vanCast} from './v08post';
 export {PerspectiveCamera} from 'three';
`},platform:'node',bundle:true,write:false,format:'cjs',
 define:{DEBUG:'false',AUDIO:'{}',VOICE_TAKES:'{}',MARSH:'{}'}});
const elements=new Map(),noop=()=>{},no=()=>false;
let writes=0;
const counts=new Map();
const note=(el,key)=>{writes++;let k=el.id+'.'+key;counts.set(k,(counts.get(k)||0)+1)};
function setters(element){
 return new Proxy({},{set(o,k,v){o[k]=typeof v==="function"?v:String(v);note(element,k);return true}})
}
class Node {
 constructor(id=''){
    this.id=id;this.attrs=new Map();this.tokens=new Set();
    this.style=setters(this);this.dataset=setters(this);
    this.style.setProperty=(k,v)=>this.style[k]=v;
    this.style.getPropertyValue=k=>this.style[k]??'';
    this.classList={contains:k=>this.tokens.has(k),
      toggle:(k,v)=>{if(this.tokens.has(k)!==!!v){note(this,k);v?this.tokens.add(k):this.tokens.delete(k)}return v},
      add:(...keys)=>keys.forEach(k=>this.classList.toggle(k,true)),
      remove:(...keys)=>keys.forEach(k=>this.classList.toggle(k,false))};
 }
 addEventListener(){}
 appendChild(x){elements.set(x.id,x);return x}
 append(...a){for(const x of a)this.appendChild(x)}
 prepend(...a){this.append(...a)}
 querySelector(s){return get(this.id+s)}
 querySelectorAll(){return []}
 get firstElementChild(){return this.querySelector(':first-child')}
 get children(){return this._children??=Array.from({length:8},(_,i)=>get(this.id+'#'+i))}
 getContext(){return new Proxy({},{get:()=>noop})}
 setAttribute(k,v){this.attrs.set(k,String(v));note(this,k)}
 getAttribute(k){return this.attrs.get(k)??null}
}
for(const k of ['textContent','innerHTML','className','hidden','title']){
 Object.defineProperty(Node.prototype,k,{get(){return this['_'+k]??(k==='hidden'?false:'')},set(v){this['_'+k]=k==='hidden'?!!v:String(v);note(this,k)}})
}
function get(id){
 if(!elements.has(id))elements.set(id,new Node(id));
 return elements.get(id)
}
const document=Object.assign(get('document'),{
 body:get('body'),getElementById:get,createElement:()=>new Node(),createElementNS:()=>new Node()
});
const module={exports:{}};
new Function('module','document','window','navigator','innerWidth','innerHeight',outputFiles[0].text)(module,document,{}, {},1440,810);
const {hud,PerspectiveCamera}=module.exports;
const cam=new PerspectiveCamera(63,16/9,.09,1120);cam.updateMatrixWorld();
const inputs={desktop:true,pad:false};
const settings={quality:2,captions:true,metric:true,guidance:true};
const p={x:164,z:410,y:0,speed:0,energy:1,combo:0,comboTime:0,snapBurst:0};
const g={active:true,onFoot:true,y:0,heat:0,angleMode:0,cam,p,map:noop,keys:new Set(),
 controls:()=>inputs,sound:{},fly:{hint:{viewYaw:0},focus:null},d:{stage:1,step:{}},
 book:{save:{settings,cash:11,tapes:[],stats:{}}}};
for(const k of 'cycle birds plane theatre tram transit skyway vane pageant storm race rose spring turns'.split(' '))g[k]={s:null,can:no};
g.race.s={};g.skyroll={s:{},lesson:no,can:no};
g.polar={s:{},available:no};
g.wheelie={s:{},can:no};
g.vanCast=module.exports.vanCast(g,noop);
const view=hud(g);
view.sync();
function run(frames=1,hz=60){for(let i=0;i<frames;i++)view.draw(1/hz)}
// Warm beyond the introductory prompts to sample a steady instrument panel.
// The exact same two 600-frame loops on the prior HUD made 13650 and 14850
// setter calls, respectively. This mock measures API calls, not layout time.
function reset(){writes=0;counts.clear()}
function stable(label){
   reset();run(600);
   assert.equal(writes,0,label+' '+JSON.stringify([...counts]));
   console.log(label+' · 600 帧 HUD 写入 '+writes)
}
run(720);
stable('自由步行');
g.d.goal={x:0,y:0,z:-24,name:'测试屋顶'};
run(60);assert.equal(get('way').hidden,false);
stable('静止导航标记');
const dot=get('aimDot07'),locked=()=>dot.classList.contains('focused');
assert.equal(dot.hidden,false);
assert(!locked());
g.fly.focus={x:0,y:0,z:-22};
run();assert(locked());
stable('锁点');
g.fly.focus.x=4.2;
run();assert(locked(),'retain near acquisition boundary');
g.fly.focus.x=8;
run();assert(!locked());
g.fly.focus.x=4.2;
run();assert(!locked(),'avoid relocking at boundary');
g.fly.focus={x:0,y:0,z:20};
run();assert(!locked(),'behind the camera');
g.fly.focus.z=-20;
p.air=true;run();assert(locked());
g.fly.busy=true;run();assert(!locked(),'a line is already attached');g.fly.busy=false;
run();assert(locked());
// When a panel opens the engine calls sync() and stops drawing normal HUD frames.
for(const panel of ['pause','dialog','photo','map','settings','ending']){
   g.panel=panel;view.sync();assert(dot.hidden&&!locked(),panel);
   g.panel='';view.sync();assert(!dot.hidden&&locked(),panel+' resume')
}
for(const [object,key,value] of [[g,'active',false],[g,'angleMode',4],[g,'angleMode',3],
    [g,'onFoot',false],[settings,'touch',true],[inputs,'pad',true],[g.d,'pilot',true],
    [g.d.step,'take',{}],[p,'marquee',{}],[p,'board',{}],[p,'fork',{}],[g.fly.hint,'trial',{}]]){
   const prior=object[key];object[key]=value;view.sync();assert(dot.hidden&&!locked(),key);
   object[key]=prior;view.sync();assert(!dot.hidden&&locked(),'resume '+key)
}
view.visibility();assert(dot.hidden);view.visibility();assert(!dot.hidden);
reset();
p.speed=10;p.energy=.45612;g.d.goal.x=1.4;g.fly.longMode=true;
run(12);
assert.equal(get('speed').textContent,'36');
assert.equal(get('dialPod').style.getPropertyValue('--fill'),'45.6%');
assert.equal(counts.get('dialPod.--fill'),1);
assert.equal(counts.get('way.transform'),1);
assert.equal(get('cableStyle').getAttribute('aria-pressed'),'true');
p.energy=.45614;run(12);
assert.equal(counts.get('dialPod.--fill'),1);
run(720);stable('稳定读数');
const html=readFileSync(new URL('index.html',root),'utf8');
assert.match(html,/id="aimDot07" aria-hidden="true" hidden/);
const css=readFileSync(new URL('hud.css',root),'utf8');
assert.match(css,/#aimDot07\{[^}]*pointer-events:none/);
assert.match(css,/#aimDot07\.focused\{[^}]*scale\(/);
console.log('HUD 脏检查、目标更新与准星状态切换通过');
