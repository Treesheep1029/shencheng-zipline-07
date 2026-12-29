// Deterministic full flight steps. DOM/camera/keyboard dispatch is tested
// separately by check_tps_controls.mjs with the same physics module.
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
const root=new URL(existsSync(new URL('../flight.js',import.meta.url))?'../':'../game/',import.meta.url);
const {outputFiles}=await build({stdin:{resolveDir:fileURLToPath(root),contents:`
  export {Group} from 'three';
  export {surface} from './topo';
  export {swings} from './flight';
`},platform:'node',format:'cjs',bundle:true,write:false});
const mod={exports:{}};
new Function('module',outputFiles[0].text)(mod);
const {Group,swings}=mod.exports;

function rig(wall,long=false,floor=()=>0,auto=true){
   const p={mesh:new Group(),a:0},keys=new Set(),events=[],sounds=[];
   p.mesh.userData={walk(){},fly(){}};
   const sound={fx(k){sounds.push(k)},latch(){sounds.push('latch')}};
   const fly=swings(new Group(),p,Array.isArray(wall)?wall:[wall],k=>keys.has(k),sound,floor,()=>{},
       {movers:[]},k=>events.push(k),()=>({}),()=>auto,()=>long);
   function start(z,y=0,vy=0,speed=0,pitch=0){
      fly.init(y);keys.clear();events.length=sounds.length=0;
      Object.assign(p,{x:164,z,a:0,air:y>0,vz:-speed,vy,speed});
      fly.hint.viewYaw=0;fly.look(pitch)
   }
   return {fly,p,keys,events,sounds,start}
}
const scenarios=[
   ['地面',30,0,0,0],['低楼',8.6,0,0,0],['下坠',32,14,-12,21],
   ['楼顶',18,12,0,14],['低空',8.6,1,-21,18],['高楼',56,18,-12,27],['低挂点',22,30,-12,21]
];
const rates=[20,30,60,120];
let total=0;
function cast(rig,scenario,hz,boost,mode){
   const {p,keys,fly,events,start,sounds}=rig,[name,h,y,vy,v]=scenario;
   const label=[name,hz,boost,mode].join('/');
   start(410,y,vy,v,boost?.48:0);
   keys.add('line');fly.input('line');if(boost)keys.add('w');
   const dt=1/(hz*Math.ceil(87/hz));
   let h0,first,low=Infinity,peak=-Infinity,peakV=-Infinity,up=0;
   let coast=false,apex=0,fork,behind=0;
   for(let i=0;i<8/dt;i++){
      const was=p.y;
      fly.step(dt);
      if(!i){
         h0=fly.hook;first=h0?.len;
         assert(h0?.arc&&p.hooked&&p.air&&!p.doubleUsed,label+' failed catch');
         assert(p.vy> -3&&p.speed>18,label+' failed falling arrest')
      }
      assert(Number.isFinite(p.y+p.vy+p.x+p.z+p.speed)&&p.air&&p.y>.12,label+' ground contact');
      assert(Math.abs(p.y-was)<.15+dt*45,label+' discontinuity');
      if(coast){
         assert(!p.hooked&&!fly.busy,label+' uncommanded recast');
         if(!apex){
            assert(p.vy>fork.vy+1,label+' no exit impulse');
            if(mode==='launch'){
               assert(p.swingLaunch>0&&p.burst>0&&!p.doubleUsed&&sounds.includes('dash'));
               assert(events.includes('swingLaunch')&&keys.has('line'))
            }
         }
         apex=Math.max(apex,p.y);
         if(p.vy<=0){
            assert(apex>fork.y+4,label+' low apex');
            if(mode==='launch'){
               fly.input('jump');fly.step(dt);
               assert(!fly.busy&&p.doubleUsed&&p.airKick>0&&p.vy>12);
               keys.delete('line');fly.step(dt);fly.hint.viewYaw=Math.atan2(183-p.x,p.z-360);
               keys.add('line');fly.input('line');fly.step(dt);
               assert(fly.busy&&p.hooked&&!p.doubleUsed,label+' next cast')
            }
            total++;return {apex,fork}
         }
      }else if(!fly.busy){
         assert.equal(mode,'hold',label+' released before manual input');
         assert(events.includes('swing')&&!events.includes('land'));
         assert(behind>.4&&peakV>8&&peak-low>8&&up>.32,
            label+' incomplete arc '+[behind,peakV,peak-low,up]);
         assert(peak>y+5,label+' below initial height '+[peak,y]);
         total++;return {low,peak,peakV}
      }else{
         assert.equal(fly.hook,h0,label+' changed anchor');
         const a=h0.arc;
         assert(h0.len>0&&Number.isFinite(h0.spool));
         // Measure the valley around the actual pass, excluding the
         // initial push from the ground and any post-release boost.
         if(a.ahead<13&&a.behind<.32)low=Math.min(low,p.y);
         if(a.behind>0){
            behind=a.behind;
            assert(h0.len<first*.88||behind>.4,label+' no take-up');
            peakV=Math.max(peakV,p.vy);peak=Math.max(peak,p.y);
            if(p.vy>8)up+=dt;
            if(mode!=='hold'&&behind>=.30){
               coast=true;fork={y:p.y,vy:p.vy};
               if(mode==='release')keys.delete('line');else fly.input('jump')
            }
         }
      }
   }
   assert.fail(label+' no apex')
}
console.log('夜航 60 Hz，单位 m、m/s，松手和弹射均在越过挂点 0.30 秒后操作');
for(const scenario of scenarios){
   const [name,h]=scenario;
   const scene=rig({x:183,z:360,w:12,d:12,h});
   for(const hz of rates){
      const arc=cast(scene,scenario,hz,false,'hold');
      const fast=cast(scene,scenario,hz,true,'hold');
      const drop=cast(scene,scenario,hz,false,'release');
      const leap=cast(scene,scenario,hz,false,'launch');
      assert.deepEqual(drop.fork,leap.fork);
      assert(leap.apex>drop.apex+2,name+' launch gain');
      assert(fast.peakV>=arc.peakV-.5,name+' W + pitch');
      if(hz===60)console.log(name+'（起点 / 弧底 / 挂索高度 / 上摆峰速 / W+仰视峰速 / 松手顶点 / 弹射顶点）',
        [scenario[2],arc.low,arc.peak,arc.peakV,fast.peakV,drop.apex,leap.apex].map(v=>v.toFixed(2)).join(' / '))
   }
}
for(const hz of rates){
   const dt=1/(hz*Math.ceil(87/hz));
   const {start,keys,fly,p}=rig({x:164,z:360,w:24,d:18,h:65});
   for(const raised of [false,true]){
      start(370.42,0,0,0,raised?.55:0);
      fly.input('jump');fly.step(dt);
      assert(p.wallGrip&&p.air&&!p.doubleUsed);
      if(!raised)keys.add('w');
      for(let n=0;n<3;n++){
         const y=p.y;
         fly.input('jump');fly.step(dt);
         assert(!p.wallGrip&&p.vy>15&&p.vz>7&&!p.doubleUsed);
         for(let i=0;i<.8/dt&&!p.wallGrip;i++)fly.step(dt);
         assert(p.wallGrip&&p.y>y+4,'wall chain '+[raised,hz,n,p.y,y])
      }
      const y=p.y;
      keys.add('w');keys.add('shift');
      for(let i=0;i<.6/dt;i++)fly.step(dt);
      assert(p.wallGrip&&!p.wallRun&&p.y-y>7&&p.vy>13,'sprint');
      keys.clear();fly.hint.viewYaw=Math.PI/4;
      keys.add('line');fly.input('line');fly.step(dt);
      assert(!p.wallGrip&&p.hooked&&fly.busy,'cast from wall')
   }
   const manual=rig({x:164,z:360,w:24,d:18,h:65},false,()=>0,false);
   manual.start(370.1);manual.fly.input('jump');manual.fly.step(dt);
   assert(manual.p.wallGrip,'explicit wall jump without automatic assist');
   const long=rig({x:183,z:360,w:12,d:12,h:32},true);
   long.start(410);long.keys.add('line');long.fly.input('line');
   for(let i=0;i<.43/dt;i++)long.fly.step(dt);
   assert(long.fly.hook?.long);long.fly.input('jump');long.fly.step(dt);
   assert(!long.fly.busy&&long.p.vy>20&&!long.p.doubleUsed)
}
console.log(total+' 组手动摆荡通过，含抓索缓冲、完整过底、持续上摆、松手和弹射对照及再抓索。三连蹬墙、快爬、贴墙射索和长索弹射通过。');

// Optional development survey. The game and exported checks need no map dump.
const map=new URL('testing/eave-map.json',root);
if(existsSync(map)){
   const {solids}=JSON.parse(readFileSync(map,'utf8'));
   const {p,fly,keys,events,start}=rig(solids,false,mod.exports.surface);
   let count=0,clear=0;
   for(let x=0;x<=656;x+=82)for(let z=82;z<=656;z+=82)for(let j=0;j<8;j++){
      const a=Math.PI/4*j;
      start(z);p.x=x;p.a=fly.hint.viewYaw=a;p.y=mod.exports.surface(p);fly.look(-.19);
      if(!fly.lock(false)){clear++;continue}
      keys.add('line');fly.input('line');
      let passed=false,peak=-Infinity,peakV=-Infinity,bottom=Infinity;
      for(let i=0;i<720;i++){
         fly.step(1/120);
         assert(p.air&&!events.includes('land')&&!events.includes('water'));
         if(!fly.busy)break;
         bottom=Math.min(bottom,p.y);
         if(fly.hook.arc.behind>0){
            passed=true;peakV=Math.max(peakV,p.vy);peak=Math.max(peak,p.y)
         }
      }
      assert(!fly.busy&&passed&&peakV>8&&peak-bottom>6,[x,z,j,peakV,peak-bottom].join('/'));
      count++
   }
   assert(count>=575&&count+clear===576);
   console.log('城区 72 路口 × 8 朝向，'+count+' 次有挂点均过底上摆，'+clear+' 个方向无可见挂点。')
}
