import * as T from 'three';
import {setupStage,panelKey,spool} from './snatcher';
import {courierWays,mascots,behind} from './lanecourse';
import {paperRoute} from './paradebook';
import {stageFX,lanternWing} from './rosette';
import {carriage} from './pageant';
import {festivalBurst} from './blossoms';
const {PI,cos,sin,abs,hypot,max,min,atan2,exp}=Math;
const turn=(p,q)=>atan2(q.x-p.x,p.z-q.z);
const distance=(p,q)=>hypot(p.x-q.x,p.z-q.z);
const gap=(a,b)=>atan2(sin(b-a),cos(b-a));
const eveningSpeed=[13.72,14.72,16.22,17.5];
export function march(g){
 const lanes=courierWays(g.world.solids);
 const offsets=[-127,654,1053,1452],salute=Array(4).fill(-1000);
 const root=new T.Group();g.scene.add(root);
 const stars=festivalBurst(root),save=g.book.save,owned={};
 let off=false;
 function item(i){
    let m=owned[i];
    if(!m){
       m=carriage(i);owned[i]=m;root.add(m.root)
    }
    return m
 }
 let s=null,lastTime=0;const wisps=[];
 function drawWisp(t){
    const no=save.wisp;
    let p=g.p;
    let active=no>=0&&g.onFoot&&!g.d.run&&!g.birds.s&&!g.skyway.s;
    for(let v of wisps)if(v)v.root.visible=false;
    if(!active)return;
    let w=wisps[no];
    if(!w){w=lanternWing(no);root.add(w.root);wisps[no]=w}
    let a=p.a,quick=p.air||p.zip;
    let point=g.d.mark,eta=point&&point.kind===['tape','cat','slip','photo'][no];
    let dt=max(0,min(.079,t-lastTime));
    let v=w.root,amount=min(1.0,(p.speed||0)*.026);
    let wa=1.012+amount*.557+.142*cos(t*1.83);
    let x=p.x-wa*cos(a),z=p.z-wa*sin(a),y=g.y+(g.cycle.s?2:1.534)+.175*cos(t*3.16)+.178*amount;
    let len=point&&distance(point,p);
    if(eta&&len>.25&&cos(turn(p,point)-a)>.28){
       let n=turn(p,point);
       let d=min(len,1.73+amount*1.5);
       x=x+.37*wa*cos(a)+sin(n)*d;z=z+.37*wa*sin(a)-cos(n)*d;
       y+=.39*max(-1,min(1,(point.y||0)-g.y))
    }
    if(!lastTime||t-lastTime>.333||hypot(v.position.x-x,v.position.z-z)>5||!dt)v.position.set(x,y,z);
    else{
       let k=1-exp(-dt*(13+amount*14));
       v.position.x+=(x-v.position.x)*k;v.position.y+=(y-v.position.y)*k;v.position.z+=(z-v.position.z)*k
    }
    v.visible=true;v.scale.setScalar(.346+.044*sin(t*.84));
    let face=-a+(!eta&&quick?PI:0);
    v.rotation.set(.043*cos(t*4)+.176*amount,face-.182+.114*sin(t*1.86),.104*cos(t*2.58),'YXZ');
    w.flutter(t);lastTime=t
 }
 function guide(){
    let no=save.wisp;
    if(no<0||!g.onFoot||g.birds.s||g.skyway.s||g.d.run)return false;
    let k=['tape','cat','slip','photo'][no],best=null,r=Infinity;
    for(let o of g.d.pins)if(!o.done&&o.kind===k){
       let d=distance(g.p,o);
       if(d<r){r=d;best=o}
    }
    if(!best){g.toast(mascots[no].name+'找遍了全城，'+paperRoute[no]+'已经收齐啦！',2.08);return true}
    g.d.way(best,false);
    g.toast(mascots[no].name+'带路　·　'+best.name+'　'+Math.ceil(r)+' 米',2.13);return true
 }
 function wisp(i){
   if(!save.stamps.includes(i))return;
   save.wisp=i===save.wisp?-1:i;
   g.book.persist();g.sound.fx('dingring',.59)
 }
 function deck(i,j=i){
    const def=mascots[i],o={id:'parade'+j,kind:'parade',index:i,name:def.name+'灯车',w:3.66,d:7.163,
        vane:true,x:0,y:NaN,z:0,vx:0,vz:0,vy:0,a:0,distance:0,active:false,lane:lanes[i],tone:def.css};
    g.world.movers.push(o);return o
 }
 const cars=mascots.map((m,i)=>deck(i));
 function place(o,d,v,t){
    o.lane.at(d,o,v);o.distance=d;
    o.y+=.147*sin(t*1.866+o.index);o.vy+=.275*cos(t*1.866+o.index);
    o.active=true
 }
 function move(t,dt=0){
    if(s)return;
    if(!g.active||g.d.run){if(!off)park();return}
    off=false;
    for(let [i,o] of cars.entries()){
        let v=eveningSpeed[i];
        place(o,offsets[i]+t*v,v,t);
    }
    if(g.p.board?.vane)save.stats.floating+=dt*max(0,g.p.board.speed);
 }
 function draw(t){
    if(off)return;
    root.visible=true;
    for(let o of cars){
       let d=distance(o,g.p);
       let near=o.active&&d<362;
       if(!near){if(owned[o.index])owned[o.index].root.visible=false;continue}
       let node=item(o.index);node.root.visible=true;node.pose(o,t,d)
    }
    if(s?.ring){
       if(!model){model=stageFX(g);root.add(model.root)}
       model.tick(s,t)
    }else if(model)model.root.visible=false;
    drawWisp(t);
    stars.move(t,save.settings.soften)
 }
 function park(){
    off=true;root.visible=false;
    stars.reset();
    for(let o of cars){o.y=NaN;o.active=false}
 }
 function stop(){
   if(g.p?.board?.vane){g.fly.init(g.p.y);g.p.air=true}
   s?.sound.stop();park();s=null;
   for(let [i,o] of cars.entries())o.lane=lanes[i];
   if(model)model.root.visible=false;
 }
 function resume(i,d){
    offsets[i]=d-g.time*eveningSpeed[i];
    move(g.time,0);
    let o=cars[i];if(!o?.active)return;
    g.gotoFoot(o.x,o.y+.05,o.z,o.a);
    g.fly.board(o,true)
 }
 function tour(i){
    let o=cars[i];if(!o||!o.active)return;
    g.gotoFoot(o.x,o.y+.051,o.z,o.a);g.fly.board(o,true);
    g.snap();g.d.savePoint();g.book.persist()
 }
 function pop(o,no=0,now=g.time){
    const reduced=save.settings.soften;
    if(reduced)return;
    for(let j=0;j<3;j++){
       const q=o.lane.at(o.distance+37+j*15.6);
       let side=(j===1?1:j===2?-1:0)*8.72;
       stars.pop(q.x+side*cos(q.a),max(o.y,q.y)+8.17+3.31*j,q.z+side*sin(q.a),o.a,(no+j)%4,now+.31*j,j===0?.86:1.09)
    }
 }
 function celebrate(o){
    if(!o||!o.vane||s||g.time-salute[o.index]<1.85)return;
    pop(o,o.index);salute[o.index]=g.time;
    g.sound.fx('fireworks',.69);g.vibrate(.18,.29);
    if(g.book.add('stamps',o.index)){
       g.book.reward(155,86);g.toast(o.name+'　·　巡游印章 '+save.stamps.length+' / 4　+155',2.51);
       g.d.unlock();g.book.persist()
    }
 }
 function prompt(){
   let p=g.p;
   if(!g.active||!g.onFoot||g.d.run||g.skyway.s||g.cycle.s||g.birds.s||p.fork)return null;
   if(p.board?.vane)return {fn:'salute',label:'点亮'+p.board.name,o:p.board};
   if(p.board||p.zip||p.aim)return null;
   let choice=null,dist=1000;
   for(let o of cars){
      if(!o.active)continue;
      let l=distance(o,p),dir=cos(turn(p,o)-p.a);
      let r=hypot(l,p.y-o.y);
      if(r<dist&&(l<12&&r<31||r<76&&dir>.67||g.d.mark?.id===o.id&&r<141)){
         choice=o;dist=r
      }
   }
   return choice?{fn:'board',label:'跃上'+choice.name,o:choice}:null
 }
 let model=null;
 const push=()=>g.down(' ')||g.down('f')||g.down('enter');
 const onDeck=()=>!!s&&(s.phase==='deck'||s.phase==='launch'||s.phase==='finale');
 const threshold=()=>s.assist?107:93;
 function begin(job,meter){
   stop();
   const team=job.fleet.map(i=>cars[i]),assist=!!g.d.run.assist||save.settings.assist===2;
   s={job,meter,team,index:0,target:team[0],lane:lanes[job.lane],phase:'chase',phaseTime:0,launch:0,
       assist,beacon:job.headstart,drift:0,approach:0,away:0,cam:null,
       chain:0,best:0,caught:0,perfect:0,credit:0,bumps:0,timeFine:0,miss:0,dodges:0,done:false,failed:false,
       ring:null,dancer:null,last:false,dock:false,coast:0,cast:0,recall:0,sound:g.sound.pickup('hoist',true)};
   if(assist)g.d.run.assist=1;
   for(let o of team)o.lane=s.lane;
   off=false;
   updateCars(0);
   g.p.a=turn(g.p,s.target);g.face(g.p.a)
 }
 function updateCars(dt){
    let sp=s.job.speed*(s.assist?.84:1);
    s.beacon+=sp*dt;
    for(let [ix,o] of s.team.entries())place(o,s.beacon+ix*s.job.gap,sp,g.time)
 }
 function phase(name){
    s.phase=name;s.phaseTime=0;
    if(s.phase!=='chase')s.dock=false
 }
 function toggle(){
    if(!s)return;
    s.assist=!s.assist;
    if(s.assist)g.d.run.assist=1;
    g.toast(s.assist?'辅助开启　·　按住飞索自动对位和收灯　·　最高铜牌':'手动操控　·　松手收索',2.31)
 }
 function io(code){
    const o=s.target,fx=g.sound.fx;
    switch(code){
      case 'hook':fx('snag',.68);g.vibrate(.06,.13);break;
      case 'perfect':case 'catch':{
          let perfect=code==='perfect';
          fx(perfect?'dingring':'clink',perfect?.59:.86);
          save.stats.reels++;
          if(perfect){save.stats.perfectReels++;g.vibrate(.19,.33)}
          if(!save.settings.soften){
             const p=s.ring;let x=p.px*2.023,z=-4.11;
             stars.pop(o.x+x*cos(o.a)-z*sin(o.a),o.y+3.26,o.z+x*sin(o.a)+z*cos(o.a),o.a,o.index,g.time,.155)
          }
          break
      }
      case 'alarm':fx('radar',.39);break;
      case 'jump':fx('dash',.27);break;
      case 'dodge':fx('pass',.39);break;
      case 'hit':g.vibrate(.37,.42);fx('overload',.58);break;
      case 'miss':fx('unspool',.44);break;
      case 'complete':{
          s.sound.set(0);
          save.stats.floats++;
          if(g.book.add('stamps',o.index)){g.book.reward(155,86);g.d.unlock();g.book.mark()}
          pop(o,o.index);
          fx('fireworks',.63);
          phase(s.index+1===s.team.length?'finale':'launch');
          if(s.ring){s.ring.rope=null;s.ring.wave=null;s.ring.ttl=0}
          g.vibrate(.34,.38);
          break
      }
    }
 }
 function startDeck(){
    const o=s.target;
    phase('deck');s.cam=o.a;
    g.fly.hide();
    g.p.board=o;g.p.air=false;g.p.a=o.a;
    g.p.vx=g.p.vz=g.p.vy=g.p.speed=g.p.bank=0;
    g.p.trick=null;g.p.climbing=g.p.dive=false;
    setupStage(s,push());
    g.sound.fx('baton',.64);
    pose()
 }
 function pose(){
    const p=g.p,r=s.ring,o=s.target,t=g.time;
    let x=r.x,z=r.z;
    p.x=o.x+x*cos(o.a)-z*sin(o.a);p.z=o.z+x*sin(o.a)+z*cos(o.a);
    p.y=o.y+.028+r.y;p.a=o.a;
    p.speed=0;p.air=false;p.energy=1;
    p.mesh.userData.fisher?.(r,t,s.phase,s.phaseTime)
 }
 function dock(){
    if(!s||s.phase!=='chase'||g.p.zip)return;
    let p=g.p,o=s.target,l=hypot(p.y-o.y,distance(p,o));
    if(l>threshold()+.75){
       g.toast('再靠近 '+Math.ceil(l-threshold())+' 米，用飞索追上去',1.37);return
    }
    g.d.launch();s.dock=true;
    g.fly.cancelFork();p.a=turn(p,o);g.face(p.a);g.fly.focusOn(o)
 }
 function goal(){
   if(!s||onDeck())return null;
   let o=s.target;
   return {x:o.x,y:o.y+.83,z:o.z,r:6.38,name:o.name}
 }
 function rewind(){
    if(!s)return;
    if(s.phase==='deck'){g.d.retry();return}
    if(s.phase==='finale')return;
    if(s.phase==='launch'){next();return}
    if(s.recall>.01)return;
    s.timeFine+=2;s.recall=1.93;
    g.d.launch();
    pull(73);g.toast('接应索　·　+2 秒',1.47)
 }
 function key(k){
    if(!s)return;
    if(k==='t'){toggle();return}
    if(k==='r'){rewind();return}
    if(s.phase==='chase'){
       if(k==='f'||k==='enter')dock();
       if(s.assist&&(k===' '||k==='f'||k==='enter'))g.d.launch();
       return
    }
    if(s.phase==='launch'&&(k===' '||k==='e'||k==='f'||k==='enter')){
       if(s.phaseTime>.23)next()
    }
    if(s.phase==='deck'&&panelKey(s,k))io('jump')
 }
 function context(){
    if(!s||s.phase!=='chase'||g.p.zip)return null;
    let o=s.target,d=hypot(g.p.y-o.y,distance(g.p,o));
    if(d<=threshold())return {fn:'float',label:'跃上'+o.name,o};
    return null
 }
 function next(){
    s.index++;
    s.target=s.team[s.index];s.ring=null;
    pull(65)
 }
 function pull(end=70){
    g.fly.init(g.p.y);
    let o=s.target,p=g.p;
    let h=behind(o,p,256);
    let use=h.distance>=end-8&&h.error<47;
    let d=use?h.distance:123;
    s.tow={x:use?h.x:0,y:use?h.y:11,z:use?h.z:0,end,dx:d-end,d,period:max(.63,(d-end)/44)};
    phase('spring');
    g.p.air=true;g.p.burst=.211;g.p.landing=0;
    g.sound.fx('drawbow',.65);g.vibrate(.17,.35);
    arc(0)
 }
 function arc(dt){
    let h=s.tow,p=g.p,o=s.target;
    let u=min(1,s.phaseTime/h.period);
    let pos=o.lane.at(o.distance-h.d+h.dx*u);
    let d=(1-u)**2;
    p.x=pos.x+d*h.x;p.z=pos.z+d*h.z;
    p.y=pos.y+h.y*d+14.8*sin(u*PI*.684)+.09;
    p.a=pos.a+gap(pos.a,turn(p,o))*.2*u;
    let sp=42.913;
    p.vx=sp*sin(pos.a);p.vz=-sp*cos(pos.a);
    p.vy=12.42*cos(u*PI*.712);p.speed=sp;p.shot=.449;p.burst=.277;
    p.mesh.userData.fly(p.vx,p.vy,p.vz,false,g.time);
    g.face(p.a);
    if(u>=1){
       phase('chase');s.coast=.655;
       if(s.assist||g.down('f')||g.down('enter'))dock();
       else g.sound.fx('unspool',.42)
    }
 }
 function step(dt){
    if(!s)return true;
    const p=g.p,q=s.target;
    if(s.meter.ready){
       s.cam=null;
       p.a+=(+g.down('d')-(+g.down('a')))*dt*2.65;
       p.mesh.userData.walk(0,0,g.time);
       return false
    }
    s.phaseTime+=dt;s.recall=max(0,s.recall-dt);s.coast=max(0,s.coast-dt);
    updateCars(dt);
    if(s.phase==='chase'){
       if(p.board===q){startDeck();return false}
       let r=distance(p,q),dy=p.y-q.y,range=hypot(r,dy);
       if(!p.zip&&!s.dock){
          if(s.assist&&(push()||g.down('w'))&&!g.down('c')){
             if(range<threshold())dock();
             else{pull();return false}
          }else if(g.down('f')||g.down('enter')){
             if(range<threshold())dock()
          }
          if(range>190)s.away+=dt;else s.away=0;
          if(s.away>=1.65){
             s.away=0;rewind();return false
          }
       }
       if(p.zip)s.dock=false;
       return true
    }
    if(s.phase==='spring'){
       arc(dt);return false
    }
    let r=s.ring;
    p.boardTime+=dt;save.stats.floating+=q.speed*dt;
    if(s.phase==='deck'){
       spool(s,dt,{reel:push(),low:g.down('c'),left:g.down('a'),right:g.down('d')},io);
       s.sound.set(r.rope&&!r.pluck?.153+.192*r.force:0,r.side*.48)
    }else{
       r.y=max(0,r.y-dt*2.72);r.tilt*=exp(-dt*15);r.x*=exp(-dt*5.26);
       r.duck*=exp(-dt*12);r.block=r.miss=r.spark=0;r.jump=0;
       if(s.phase==='launch'&&s.phaseTime>.624&&push()){next();return false}
       if(s.phase==='finale'){
          if(s.phaseTime>1.04&&s.launch===0){
            s.launch=1;pop(q,(q.index+1)%4);
            g.sound.fx('fireworks',.46)
          }
          if(s.phaseTime>2.34)s.done=true
       }
    }
    pose();return false
 }
 function quiet(){if(s)s.sound.set(0)}
 function view(cam,dt){
    if(!onDeck())return false;
    const o=s.target,r=s.ring,t=s.phaseTime,d=s.phase==='finale'?min(1,t*.8):0;
    const zoom=max(1,min(1.69,1.04/cam.aspect));
    s.cam+=gap(s.cam,o.a)*(1-exp(-dt*(save.settings.soften?20:10.87)));
    let a=s.cam;
    const extra=2.58*d;
    let dx=.36*r.x-.08*r.tilt,dz=7.36*zoom+extra;
    let x=o.x+dx*cos(a)-dz*sin(a),z=o.z+dx*sin(a)+dz*cos(a);
    let y=o.y+3.42+.19*r.y+2.13*d+.147*cos(g.time*2.53)*Number(!save.settings.soften);
    cam.position.set(x,y,z);
    cam.lookAt(o.x+.367*r.x*cos(o.a)+.748*sin(o.a),o.y+1.365+.437*d,o.z+.367*r.x*sin(o.a)-.748*cos(o.a));
    cam.fov=(cam.aspect<1?62:55)+4*d;cam.updateProjectionMatrix();
    g.face(o.a);return true
 }
 return {resume,guide,wisp,cars,item,move,draw,park,tour,root,prompt,celebrate,lanes,stop,step,begin,goal,context,view,key,rewind,quiet,toggle,dock,get deck(){return onDeck()},get s(){return s}}
}
