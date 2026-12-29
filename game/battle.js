import {units,augments,waveFor,cardsFor} from './stormbook';
const {PI,sin,cos,exp,min,max,abs,hypot,round,floor,atan2}=Math;
const clamp=(q,a=0,b=1)=>max(a,min(b,q));
const ease=x=>x*x*(3-2*x),lerp=(a,b,w)=>a+(b-a)*w;
const approach=(a,b,t,g)=>lerp(a,b,1-exp(-t*g));
const place=(p,a,b,c)=>{p.x=a;p.y=b;p.z=c};
const placeCopy=(p)=>({x:p.x,y:p.y,z:p.z});
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z);
export const threats={
  shot:{label:'直射',guard:'横移',color:0xff6d44,duration:1.49},
  lock:{label:'追踪弹',guard:'闪避',color:0xff46ae,duration:1.56},
  top:{label:'上段横扫',guard:'下降',color:0xffac47,duration:1.94},
  bottom:{label:'下段横扫',guard:'上升',color:0xffac47,duration:1.89},
  quake:{label:'震荡波',guard:'闪避',color:0xff4b45,duration:1.779},
  nova:{label:'星环',guard:'闪避',color:0xde6dff,duration:1.66}
};
const bossMoves={
  wing:['shot','lock','bottom','shot','lock','top'],
  tide:['top','bottom','shot','lock','bottom','top'],
  quake:['quake','shot','bottom','quake','lock','top'],
  nova:['nova','top','lock','nova','bottom','shot'],
  storm:['shot','top','nova','lock','bottom','quake','lock','nova']
};
export function fight(e,emit=()=>{},boosted=false){
 const [cx,cy,cz,dir]=e.arena;
 const actor={x:0,y:0,z:0};
 const seat={x:0,y:0,z:0};
 const center={x:cx,y:cy,z:cz};
 const s={
    e,actor,seat,center,a:dir,dir,radius:40,alt:0,sway:0,radial:0,climb:0,orbit:0,angle:0,
    hp:100,maxhp:100,energy:42,hits:0,total:0,kills:0,parries:0,bursts:0,evades:0,points:0,assist:boosted,
    t:0,round:0,cleared:0,chain:0,best:0,streakTime:0,score:0,clock:0,ready:true,
    mods:Object.fromEntries(augments.map(c=>[c.id,0])),deck:[],mob:[],shots:[],target:null,hold:0,
    jolt:0,roll:0,flash:0,hitTime:0,shake:0,guard:0,guardCD:0,dashing:0,dashDir:0,dashCD:0,
    inv:0,burst:0,freeze:0,pulse:0,wind:0,attack:null,rest:0,tapped:0,crit:false,window:0,
    id:0,swings:0,manual:0,shotsMade:0,timer:0,damage:0,serial:0,restart:0,
    log:'',tone:0xffdf71,fade:0,stage:'ready',ended:false,nextFire:0,autoGuard:0,lastHit:0,lost:false
 };
 const m=s.mods;
 const multiplier=()=>1+min(15,s.chain)*.044;
 const energy=d=>s.energy=clamp(s.energy+d,0,100);
 const heal=d=>s.hp=clamp(s.hp+d,0,s.maxhp);
 const award=n=>{s.points+=round(n)};
 const mark=(text,c=0xffd554,life=.86)=>{s.log=text;s.tone=c;s.fade=life;s.serial++};
 const reduced=()=>1+min((e.survival?max(s.round-1,0):e.index*.48)*.049,1.32);
 function spawn(kind,idx,count,first=false){
    const type=units[kind],scale=type.large?1:kind==='pin'?1.19:1.14;
    let health=round(type.hp*(e.survival?reduced():1+.024*e.index)*(type.large&&e.index>0?1.18:1));
    let q={kind,type,scale,hp:health,max:health,index:idx,count,id:++s.id,
       life:first?1:0,dead:false,rot:dir,hit:0,birth:s.t,
       shell:type.shell||0,startShell:type.shell||0,locked:false,charge:0,move:0,hue:type.tone,
       timer:.72+idx*.816+(kind==='pin'?.62:0),revive:false,position:idx,oldY:0,sync:0};
    s.mob.push(q);s.total++;
    return q
 }
 function makeWave(i){
    s.mob=[];s.shots=[];s.target=null;s.round=i;s.clock=0;s.timer=0;s.nextFire=0;
    s.attack=null;s.rest=0;s.hitTime=0;s.window=0;s.tapped=0;s.burst=0;s.guard=0;s.guardCD=0;
    s.hero=p0();s.dashing=0;s.dashCD=0;s.inv=0;s.freeze=0;
    s.ready=i===0;s.stage=i===0?'ready':'battle';s.fade=0;s.manual=0;
    let list=waveFor(e,i),g=list.filter(k=>units[k].large),a=0,b=0;
    for(let k of list){
       let big=!!units[k].large;
       let o=spawn(k,big?a++:b++,big?g.length:list.length-g.length,true);
       o.timer+=big?1.18:g.length?.4:0
    }
    s.boss=s.mob.find(q=>q.type.large)||null;
    s.several=g.length>1;
    if(i>0){
       s.a+=.401;s.alt*=.38;s.radius=39.2;
       s.sway=s.radial=s.climb=0;s.hold=0;s.hitTime=0;
       s.chain=0;s.streakTime=0
    }
    seatAt(0);Object.assign(s.actor,s.seat);mobAt(0);retarget();emit('wave',s)
 }
 function p0(){return {x:0,y:0,z:0}}
 function seatAt(dt){
   let r=s.radius;
   place(seat,cx-sin(s.a)*r,cy+s.alt+.48*sin(s.t*2.06),cz+cos(s.a)*r);
 }
 function position(q,dt){
    let a=s.a+PI*.5,phase=s.clock;
    let id=q.index,r=q.count;
    let dx=0,dy=0,dz=0;
    if(q.type.large){
       let pair=r===2;
       dx=pair?(id===0?-11.62:11.62)+1.982*cos(phase):2.259*sin(phase*.519+q.id);
       dy=pair?(id===0?2.98:-2.98)+sin(phase*1.426+id):.26+1.679*sin(phase*.689+q.id*.31);
       dz=pair?4.09*sin(phase+id*PI):2.4*cos(phase*.537+id)-1.563;
       if(q.type.large===1)dz+=4.946*q.charge;
    }else if(s.boss){
       let t=PI*2*id/r+phase*.362+.719;
       let h=q.kind==='pin'?11.2:10.3;
       dx=(r===1?14.1:16.57)*cos(t);dy=sin(t)*h+1.1;
       dz=3.515+3.381*sin(phase*.969+3.64*id);
    }else{
       let v=r===1?0:((id+1)/(r+1)-.5)*2.58;
       let t=id*PI*2/r+.674*phase;
       dx=v*(r>=4?15.23:14.31)+3.28*sin(t);
       dy=(id%2?4.27:-1.93)+2.238*sin(phase*1.13+1.971*id);
       dz=5.128*cos(t)+2.91*cos(phase*.69+id)
    }
    // The relay fleet banks around the mast to face the circling courier.
    let co=cos(s.a),si=sin(s.a);
    place(q,cx+dx*co-dz*si,cy+dy,cz+dx*si+dz*co);
    q.rot=atan2(seat.x-q.x,seat.z-q.z);
    q.life=clamp(q.life+(q.dead?-2.943:2.97)*dt);
    q.hit=max(0,q.hit-dt*5.82);
    q.charge=max(0,...s.shots.filter(v=>v.source===q).map(v=>min(1,v.age/v.duration*1.26)))
 }
 function mobAt(dt){
   let locked=s.mob.some(q=>!q.dead&&q.kind==='pin');
   for(let q of s.mob){
      if(q.dead&&q.life<=0)continue;
      position(q,dt);
      q.locked=!!(locked&&q.type.large)
   }
 }
 const valid=q=>q&&!q.dead&&!q.locked;
 const targets=()=>s.mob.filter(valid);
 function retarget(swap=false){
    let list=targets(),old=s.target;
    if(!list.length){s.target=null;return}
    if(swap){
       s.target=list[(list.indexOf(old)+1)%list.length];s.manual=3.986;
       emit('switch',s.target);return
    }
    if(valid(old))return;
    list.sort((a,b)=>priority(b)-priority(a));s.target=list[0]
 }
 function priority(q){
    return (q.kind==='pin'?78:q.kind==='chime'?47:q.type.large?0:25)+(q.charge*15)-dist(q,s.seat)*.287
 }
 function countKill(q){
    q.dead=true;q.hp=0;s.kills++;
    if(q.type.large)s.boss=s.mob.find(v=>v.type.large&&!v.dead)||null;
    let pts=round((q.type.large?307:97)*multiplier());award(pts);
    if(m.drain)heal(13*m.drain);
    if(q.kind==='pin'&&!s.mob.some(t=>t.kind==='pin'&&!t.dead)){
      for(let v of s.mob)v.locked=false;
      mark('屏障解除',0xffd950)
    }else mark(q.type.name+'  复位  +'+pts,0x74ffda,.97);
    s.shots=s.shots.filter(v=>v.source!==q);
    if(s.shots.length)s.shots.sort((a,b)=>a.left-b.left);
    emit('kill',q);retarget()
 }
 function chain(){
    s.streakTime=2.461+1.2*m.mercy;s.chain++;
    s.best=max(s.chain,s.best)
 }
 function damage(q,n,kind){
    if(!q||q.dead||q.locked)return;
    let down=q.hp,lost=0;
    if(q.shell>0){
       if(kind==='rebound'||kind==='pulse'){lost=q.shell;q.shell=0}
       else{
         let sub=min(n,q.shell);q.shell-=sub;n-=sub;lost=sub
       }
       if(q.shell<=0){emit('shatter',q);mark('破盾',0xffd659)}
    }
    q.hp=max(0,q.hp-round(n));q.hit=1;
    let done=down-q.hp;
    s.damage+=done;award((done+lost)*1.77*multiplier());
    if(kind!=='link')emit('strike',{q,points:round(done+lost),kind});
    if(q.hp<=0)countKill(q);
    else if(q.type.large>=4&&q.hp/q.max<.48&&!q.revive){
       q.revive=true;
       let count=q.kind==='dawn'?3:2;
       q.locked=true;
       for(let i=0;i<count;i++){
          let v=spawn('pin',i,count);
          v.timer+=1.11;position(v,0)
       }
       s.shots=[];retarget();mark('屏障重启  ·  锁定节点',0xffde4e,1.47);
       emit('rebuild',q)
    }
 }
 function hit(){
    let a=s.attack,q=a.target;
    if(!valid(q))return;
    chain();s.hits++;s.swings++;
    let add=(s.radius<33?1.133:1)*(1+.32*m.flash)*(a.crit?1.59+.59*m.focus:1)*(a.final?1.478+.9*m.rush:1);
    let n=round(25*add);
    energy(12+8*m.battery+(a.crit?6:0));
    s.shake=a.final?.151:.072;
    s.freeze=a.crit?.082:a.final?.063:.034;
    if(a.crit){
       s.precise=(s.precise||0)+1;award(33);heal(4*m.focus);
       mark('精准挂索',0xffdb54)
    }else if(a.final)mark('三连回旋',0xffffc8);
    damage(q,n,'line');
    if(m.link>0){
       let others=targets().filter(v=>v!==q&&dist(v,q)<43);
       if(others.length){
          let best=others.sort((a,b)=>dist(a,q)-dist(b,q))[0];
          emit('link',{from:q,to:best});
          damage(best,n*(.44*m.link),'link')
       }
    }
    s.lastHit=s.t
 }
 function hook(){
    if(s.attack||s.rest>0||s.stage!=='battle'||s.dashing>.17)return;
    retarget();let q=s.target;if(!q)return;
    s.attack={target:q,age:0,final:s.chain%3===2,crit:s.crit,hand:{x:q.x,y:q.y,z:q.z,duration:0,len:0,zip:true},side:s.swings%2?1:-1};
    s.crit=false;s.tapped=0;s.window=0;
    emit('hook',q)
 }
 function attackAt(dt){
    let a=s.attack;
    if(!a){Object.assign(s.actor,seat);return}
    a.age+=dt;
    let q=a.target,h=a.hand,t=a.age;
    if(!q.dead){
       let u=seat.x-q.x,v=seat.y+1-q.y,w=seat.z-q.z,r=hypot(u,v,w);
       let l=q.type.reach*q.scale*.953;
       place(h,q.x+u*l/r,q.y+v*l/r,q.z+w*l/r)
    }
    h.duration=t;h.len=dist(h,seat)*.961;
    if(!a.hit&&t>=.332){
      a.hit=true;hit()
    }
    const forward=clamp((t-.045)/.287),back=clamp((t-.392)/.321);
    let travel=1-Math.pow(1-forward,1.51);
    travel*=1-ease(back);
    let m=sin(PI*forward)*1.243+sin(PI*back)*3.849,swing=sin(PI*back)*a.side;
    place(actor,lerp(seat.x,h.x,travel*.965)+cos(s.a)*5.26*swing,
      lerp(seat.y,h.y-.94,travel*.965)+m,
      lerp(seat.z,h.z,travel*.965)+sin(s.a)*5.26*swing);
    a.forward=forward;a.back=back;a.travel=travel;
    if(t>.603&&a.hit)s.window=.19;
    if(t>=.713){
       s.rest=.091;s.attack=null;Object.assign(actor,seat)
    }
 }
 function shield(){
    if(s.guardCD>.003||s.stage!=='battle')return;
    s.guard=.427+.123*m.counter;s.guardCD=.702;
    emit('guard')
 }
 function burst(){
    if(s.stage!=='battle'||s.energy<99.999){if(s.stage==='battle')mark('能量  '+floor(s.energy)+' / 100',0x7beaff);return}
    s.energy=0;s.burst=.76;s.bursts++;s.inv=max(s.inv,.84);s.shake=.26;
    emit('pulse',actor);mark('脉冲全开',0x8cfffb);
    chain();
    for(let t of targets()){
       damage(t,53*(1+.45*m.flux),'pulse');
       if(m.ice)t.timer+=2.3*m.ice
    }
    s.shots=[];retarget()
 }
 function dodge(dir=0){
    if(s.dashCD>0||s.stage!=='battle')return;
    s.dashDir=dir||Math.sign(s.sway)||-1;s.dashing=.387;s.dashCD=1.438/(1+m.dash);
    s.inv=max(s.inv,.48);emit('blink')
 }
 function warning(q){
    let move=q.type.move;
    let using=bossMoves[move];
    let kind=using?using[q.move%using.length]:move;
    if(kind==='mend'){
       let friends=s.mob.filter(v=>v!==q&&!v.dead&&v.hp<v.max&&!v.locked);
       if(friends.length&&q.move%2===0){
          let to=friends.sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
          to.hp=min(to.max,to.hp+21);q.move++;
          emit('link',{from:q,to,heal:true});mark('风铃正在修复同伴',0x8affa6,.82);return
       }
       kind='shot'
    }
    q.move++;
    let setup=threats[kind];
    let duration=setup.duration*(e.index===0?1.14:1)/min(1.25,reduced());
    let shot={kind,source:q,age:0,power:round(q.type.power*min(1.26,reduced())),left:duration,duration,
       origin:placeCopy(q),aim:placeCopy(seat),pos:placeCopy(q),id:++s.shotsMade,color:setup.color};
    s.shots.push(shot);emit('warning',shot)
 }
 function fire(dt){
    s.nextFire-=dt;
    for(let q of s.mob){
       if(q.dead||q.locked)continue;
       q.timer-=dt;
       if(q.timer<=0&&s.nextFire<=0&&s.shots.length<3){
          s.nextFire=e.index===0?1.171:max(.587,.872-.032*e.index);
          q.timer=q.type.interval/min(1.84,reduced())*(q.type.large&&q.hp<.5*q.max?.821:1);
          warning(q)
       }
    }
    s.shots.sort((a,b)=>a.left-b.left);
 }
 function impact(o,block){
    let parry=s.guard>0||s.dashing>0&&m.dash>0;
    let misses=o.kind==='shot'&&dist(o.aim,seat)>8.92||o.kind==='top'&&s.alt< -1.9||o.kind==='bottom'&&s.alt>1.9;
    if(parry){
       chain();s.parries++;energy(25+4*m.counter);award(66);
       s.shake=.106;s.guard=0;s.guardCD=.135;s.inv=max(s.inv,.246);
       emit('parry',o);
       damage(valid(o.source)?o.source:s.target,52*(1+.65*m.counter)*(s.dashing>0?m.dash*.913:1),'rebound');
       mark('精准反击',0x76ffed,.883);return
    }
    if(misses||s.inv>0){
       s.evades++;energy(7);award(29);mark('掠过',0x79e7ff,.64);
       return
    }
    let n=round(o.power*(block?.35:1)*Math.pow(.7,m.mercy)*(s.assist?.49:1));
    heal(-n);s.hitTime=.46;s.shake=.246;s.inv=.452;s.taken=(s.taken||0)+1;
    if(!block){s.chain=0;s.streakTime=0}
    emit('hurt',o);
    mark((block?'格挡  ':'护甲  ')+'−'+n,0xff8161,.838);
    if(s.hp<=0){
       if(e.survival&&s.cleared>=3)finish();
       else{s.stage='lost';s.lost=true;emit('lost')}
    }
 }
 function advanceShots(dt,block){
    for(let o of s.shots.slice()){
       if(!s.shots.includes(o)||s.ended||s.stage!=='battle')continue;
       o.age+=dt;o.left=o.duration-o.age;
       let t=o.age/o.duration;
       if(o.source.dead||o.source.locked){s.shots.splice(s.shots.indexOf(o),1);continue}
       if(o.left>.617||o.kind!=='shot')Object.assign(o.aim,s.seat);
       if(t<.395)place(o.origin,o.source.x,o.source.y,o.source.z);
       let v=ease(clamp((t-.381)/.619)),k=sin(PI*v);
       place(o.pos,lerp(o.origin.x,o.aim.x,v)+k*(o.kind==='lock'?5.9:0),lerp(o.origin.y,o.aim.y+1,v)+k*(o.kind==='lock'?4.4:0),lerp(o.origin.z,o.aim.z,v));
       if(o.left<.57&&!o.red){o.red=true;emit('warn',o)}
       if(s.assist&&o.left<.165&&s.guardCD<=0)shield();
       if(o.left<=0){s.shots.splice(s.shots.indexOf(o),1);impact(o,block)}
    }
 }
 function done(){
    s.stage='settle';s.timer=1.29;s.cleared++;
    let quick=max(0,18-s.clock)*5.982;
    let bonus=round((81+quick)+s.hp*1.06);
    award(bonus);s.shots=[];
    emit('clear',{points:bonus,round:s.cleared});mark('频道恢复  +'+bonus,0x92ffce,1.271)
 }
 function finish(){
    if(s.ended)return;
    s.stage='won';s.ended=true;emit('win')
 }
 function proceed(){
    if(s.cleared===e.waves.length&&!e.survival){finish();return}
    s.stage='choose';s.deck=cardsFor(s);emit('choose')
 }
 function choose(index){
    if(s.stage!=='choose')return false;
    const card=s.deck[index];if(!card)return false;
    m[card.id]++;
    if(card.id==='armor'){s.maxhp+=30;heal(45)}
    heal(9);energy(8);
    makeWave(s.round+1);return true
 }
 function settle(){
   if(e.survival&&s.cleared>=3){finish();return true}
   return false
 }
 function toggle(){
    s.assist=!s.assist;
    return s.assist
 }
 function launch(){
    if(s.stage==='ready'){s.ready=false;s.stage='battle';emit('start')}
 }
 function input(k,side=0){
    if(s.stage==='ready')launch();
    if(s.stage!=='battle')return;
    switch(k){
       case ' ':s.tapped=.241;s.crit=s.window>0;hook();break;
       case 'q':retarget(true);break;
       case 'shift':dodge(side);break;
       case 'g':case 'f':shield();break;
       case 'b':burst();break
    }
 }
 function step(dt,down){
    if(s.stage==='choose'||s.ended||s.stage==='lost'||s.ready)return;
    if(s.freeze>0){s.freeze-=dt;dt*=.14}
    const steer=Number(down('d'))-Number(down('a')),lift=Number(down('e'))-Number(down('c'));
    const forward=Number(down('w'))-Number(down('s'));
    s.t+=dt;s.clock+=dt;
    for(let key of ['fade','rest','window','tapped','guard','guardCD','inv','dashing','dashCD','hitTime','streakTime','manual','burst'])s[key]=max(0,s[key]-dt);
    if(s.streakTime===0)s.chain=0;
    s.shake*=exp(-dt*8.6);
    s.sway=approach(s.sway,steer,dt,11.52);
    s.climb=approach(s.climb,lift,dt,12.87);
    s.radial=approach(s.radial,forward,dt,12.68);
    s.radius=clamp(s.radius-dt*s.radial*16,s.several?36:s.boss?30:25,48);
    s.alt=clamp(s.alt+dt*s.climb*21.7,-13,14);
    let u=1-s.dashing/.387;
    s.a-=dt*(s.sway*28.7/s.radius+(s.dashing>0?s.dashDir*sin(u*PI)*1.828:0));
    s.roll=approach(s.roll,s.sway*.36+(s.dashing>0?s.dashDir*.64:0),dt,9.817);
    seatAt(dt);mobAt(dt);
    if(s.stage==='battle'){
       energy(dt*1.411);
       retarget();
       if(!s.attack&&(s.tapped>0||down(' ')))hook();
       attackAt(dt);fire(dt);advanceShots(dt,down('f')||down('g'));
       if(s.stage==='battle'&&s.mob.every(q=>q.dead))done()
    }else if(s.stage==='settle'){
       attackAt(dt);s.timer-=dt;
       if(s.timer<=0)proceed()
    }
 }
 makeWave(0);
 return {s,step,input,launch,choose,toggle,settle}
}
