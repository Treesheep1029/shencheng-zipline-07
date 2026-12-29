// Shadow theatre simulation. Positions are planar world coordinates, h is
// height above the deck. Everything in here advances at the engine substep.
import {companies} from './nightplay';
const {atan2,sin,cos,max,min,PI,hypot,abs,exp,round,floor}=Math;
const tau=2*PI;
const clamp=(a,x=0,y=1)=>max(x,min(a,y)),ease=a=>a*a*(3-2*a);
const angle=(a,b)=>atan2(sin(b-a),cos(b-a));
const dist=(a,b)=>hypot(b.x-a.x,b.z-a.z);
const face=(a,b)=>atan2(b.x-a.x,a.z-b.z);
const point=(o,a,d)=>({x:o.x+d*sin(a),z:o.z-d*cos(a)});
const act=(p,kind,duration,hit=0,other)=>p.act={kind,t:0,u:0,duration,hit,done:false,a:p.a,...other};
const targetIndex=s=>s.foes.findIndex(o=>o===s.target);
const limit=(s,p,r,bounce=false)=>{
 const c=s.site,dx=p.x-c.x,dz=p.z-c.z,d=hypot(dx,dz),l=c.r-r;
 if(d<=l)return false;
 p.x=c.x+dx*l/d;p.z=c.z+dz*l/d;
 if(bounce){
    const dot=max(0,(p.vx*dx+p.vz*dz)/d)*1.43;
    p.vx-=dx*dot/d;p.vz-=dz*dot/d
 }
 return true
};
function seek(s,p,a,r=88,priority=true,ignore=null){
 let pick=null,score=-1e9;
 for(let o of s.foes){
    if(o.hp<=0||o===ignore)continue;
    const d=dist(p,o)-o.r;
    if(d>r)continue;
    const dot=cos(a-face(p,o));
    let n=(priority?3.9:1.03)*dot-d+.62*(o===s.target)+(o.cue?.type==='steal'?6.48:0)
        +(o.cue?.type==='heal'?3.27:0)+(s.pin>0&&o===s.target?33:0);
    if(n>score){score=n;pick=o}
 }
 return pick
}
function spawn(s){
 const {e,site}=s,n=s.round,kinds=e.waves[n],p=s.p;
 s.pause=0;
 s.boss=null;s.ripples.length=0;
 const f=face(site,p);
 const list=s.foes=[];
 // Place the cast on a fan opposite the current player, big parts in the middle.
 const order=kinds.slice().sort((a,b)=>(companies[b].big||0)-(companies[a].big||0));
 for(let [i,kind] of order.entries()){
    let def=companies[kind],big=def.big||0,side=(i%2?1:-1);
    let a=f+PI+(kinds.length===1?0:kinds.length%2||companies[order[0]].big?Math.ceil(i/2)*side*(kinds.length>3?.83:.99):((i>>1)+.5)*side*(kinds.length===2?1.15:1.07));
    let d=site.r*(big?.49:kind==='moth'||kind==='hare'?.765:.59);
    let o={...point(site,a,d),h:0,kind,big,id:s.serial++,def,r:def.r,
       hp:def.hp,full:def.hp,guard:def.guard||0,drop:0,lift:0,fall:0,vy:0,vx:0,vz:0,
       a:0,cd:.451+i*.625+max(0,3-e.level)*.19+n*.044,cd2:0,ix:0,walk:0,cue:null,
       jolt:0,stun:0,phase:0,glow:.008,dead:0,fury:false,stagger:0,pushed:false,
       thief:e.condition==='light'&&(i===order.length-1||order.length>=4&&i===1),siphon:1.06+.46*i};
    o.a=face(o,p);if(big)s.boss=o;
    list.push(o);
    s.emit('enter',o)
 }
 s.target=seek(s,p,p.a,88,false);
 s.pin=0;
 s.entered=s.age;
 s.lesson=e.lessons?.[n]||e.lessons?.[0]||e.hint;
 s.emit('act',{index:n,boss:s.boss});
}
export function shadowState(e,crest=0,assist=false,emit=()=>{}){
 const [x,,z,a]=e.origin,full=(crest===2?140:100)+(e.level===0?22:0);
 const p={x,z,a,h:0,full,hp:full,vx:0,vz:0,vy:0,run:0,walk:0,hit:0,act:null,r:.4,
     grace:0,guard:0,chain:0,follow:0,duck:0,spin:0,cd:0,cast:0,step:0,
     stun:0,slam:0,jump:0,hook:null,snap:0,air:false,gait:0,touch:0};
 const site=e.site;
 const posts=Array.from({length:6},(_,i)=>({...point(site,site.a+.344+tau*i/6,site.r*.921),h:8.42+1.14*(i%2)}));
 const s={site,e,p,posts,crest,assist,emit,ready:true,used:false,serial:0,now:0,age:0,view:a,follow:0,overhead:false,
    pause:0,hold:0,slow:0,freeze:0,dark:0,power:26,round:0,foes:[],ripples:[],score:0,kills:0,
    saved:0,style:0,best:0,chain:0,clock:0,boss:null,light:e.condition==='light'?100:null,
    link:null,finish:'',done:false,won:false,daze:0,hit:0,slips:0,uses:0,hooks:0,throws:0,
    landings:0,juggles:0,perfection:0,serialFX:0,tip:'',tipLife:0,echo:0,
    last:'',repeats:0,requested:{},prev:{},pin:0,warn:null,timer:0,primed:false,bigbeat:0};
 spawn(s);
 return s
}
function msg(s,t,seconds=1.22){s.tip=t;s.tipLife=seconds}
export function shadowPress(s,k){
 if(!s||s.finish)return;
 if(k==='t'){s.assist=!s.assist;msg(s,s.assist?'辅助开启  ·  按住连击自动闪避与出招':'已切回手动',2.3);return}
 if(k==='v'){s.overhead=!s.overhead;return}
 if(k==='g'){
    const j=targetIndex(s),n=s.foes.length;
    for(let i=1;i<=n;i++){
       let o=s.foes[(i+j)%n];if(o.hp>0){s.target=o;s.pin=2.5;msg(s,'锁定  ·  '+o.def.name);break}
    }
    return
 }
 if(k==='enter'||k==='1')k='f';
 s.requested[k]=k==='shift'?.221:.273;
 if(!'wasd'.includes(k))s.primed=true;
 if(k==='f'&&s.power<99.99&&!s.echo)msg(s,'扇气 '+floor(s.power)+'%  ·  继续连击攒满')
}
function light(s,v){
 let prev=s.power;s.power=clamp(prev+v*(s.crest===1?1.4:1),0,100);
 if(prev<100&&s.power>=100){s.emit('charged',s.p);msg(s,'满扇  ·  可以释放绝技',1.12)}
}
function clean(s,o){
 if(o.cue?.type==='steal'){s.saved++;msg(s,'护灯  +80');s.score+=80}
 o.cue=null;o.cd=max(o.cd,.61)
}
function strike(s,o,n,tag,force=0,pop=0,a=null,hard=0){
 if(!o||o.hp<=0)return;
 const {p}=s;
 if(a==null)a=face(p,o);
 let armored=o.guard>0,broken=false;
 if(armored){
    if(hard>0)o.guard=max(0,o.guard-hard);
    if(!o.guard){
      broken=true;o.cd2=o.big?7.9:12;msg(s,'破甲！');clean(s,o);o.stun=o.big?1.32:1.03
    }else n*=hard>0?.73:.214;
 }
 const juggle=o.h>.5||p.h>.37||o.lift>.22;
 let value=round(n*(s.assist?1.21:1));
 let actual=min(o.hp,value);
 o.hp-=actual;
 o.jolt=.173;o.glow=.123;
 if(o.cue&&(!o.big&&(o.cue.type==='heal'||o.cue.type==='steal'||hard&&o.cue.type!=='hop')||o.big&&(o.cue.type==='steal'||hard>2)))clean(s,o);
 if(!o.big&&!o.guard&&(!o.cue||o.cue.type!=='hop')){
    o.vx=sin(a)*force;o.vz=-cos(a)*force;
    if(pop&&o.h<4.4){o.vy=pop;o.lift=max(o.lift,.21)}
    if(!o.cue)o.stun=max(o.stun,hard?.372:.218)
 }
 if(!o.hp){
    o.dead=.651;o.cue=null;s.kills++;s.score+=o.big?214:88;
    if(s.link?.o===o)s.link=null;
    s.emit('cut',o)
 }
 if(tag===s.last)s.repeats++;else s.repeats=0;
 s.last=tag;
 s.chain++;s.best=max(s.best,s.chain);s.clock=2.66+(s.crest===3?1:0);
 let style=min(2.2,1+min(34,s.chain)*.025+(juggle?.19:0)+(hard?.102:0))*(s.repeats>=3?.76:1);
 if(juggle){s.juggles++;if(s.crest===0)p.hp=min(p.full,p.hp+.51)}
 s.score+=round((actual*.852+8)*style)+(broken?72:0);
 if(tag!=='开屏'&&tag!=='回灯')light(s,2.65+min(64,actual)*.112+(broken?4.3:0));
 s.emit('smack',{o,tag,a,value,broken,juggle,blocked:armored&&!broken,hard});
 s.hold=max(s.hold,hard?.039:.022);
 if(broken&&s.crest===2){
    for(let q of s.foes)if(q!==o&&q.hp>0&&dist(q,o)<5.9)strike(s,q,24,'回灯',12,3.75,face(o,q))
    s.emit('pulse',{...o,r:5.87,tag:'gold'})
 }
}
function hitArea(s,r,n,tag,force,pop,hard=1){
 const p=s.p;
 let k=0;
 for(let o of s.foes)if(o.hp>0&&dist(o,p)<=r+o.r&&abs(p.h-o.h)<3.2){
    strike(s,o,n,tag,force,pop,null,hard);k++
 }
 return k
}
const types={
   rush:['追影',.942,14],claw:['横扫',.786,13],bolt:['墨线',.956,14],hop:['飞扑',1.07,19],
   rain:['落墨',1.337,16],ring:['擂鼓',1.108,15],steal:['偷火',2.37,18],heal:['补纸',1.55,0],
   fan:['合扇',.99,21],pincer:['双钳',1.03,24]
};
function prepare(s,o,type){
 const {p,site}=s,b=o.big;
 const [name,base,pain]=types[type];
 let d=dist(o,p),a=face(o,p);
 let dur=base*(o.fury?.803:1)*(s.e.level<2?1.14:1)*(s.assist?1.12:1);
 const c=o.cue={type,name,a,t:0,dur,u:0,n:0,live:false,hurt:false,r:0,span:0,src:{x:o.x,z:o.z},
     pain:round((pain+(b?3:0))*(.79+min(9,s.e.level)*.028)),areas:[],end:null};
 o.a=a;
 if(type==='claw'||type==='fan'){
    c.r=type==='claw'?b?5:3.15:9.3;
    c.span=type==='claw'?1.52:1.13
 }else if(type==='bolt'||type==='rush'){
    c.r=(b?1.34:.9)*(type==='bolt'?.79:1);
    c.end=point(o,a,type==='bolt'?site.r*2:clamp(d+3.71,4.73,site.r*1.48));
    // Intersect the attack line with the edge of the stage, keeping the
    // visible warning and the moving hitbox at the very same world points.
    let vx=o.x-site.x,vz=o.z-site.z,k=vx*sin(a)-vz*cos(a),r=site.r-(type==='bolt'?0:o.r);
    let l=max(.01,Math.sqrt(max(0,k*k+r*r-vx*vx-vz*vz))-k);
    if(l<dist(o,c.end))c.end=point(o,a,l);
    c.span=dist(o,c.end)
 }else if(type==='pincer'||type==='hop'||type==='rain'){
    let r=type==='hop'?b?3.63:2.78:type==='pincer'?3.08:b?2.76:2.07;
    let n=type==='hop'?1:type==='pincer'?2:b?4:2;
    let at=type==='hop'?{x:p.x+clamp(p.vx*.137,-1.4,1.4),z:p.z+clamp(p.vz*.137,-1.4,1.4)}:p;
    for(let i=0;i<n;i++){
       let l=type==='pincer'?(i===0?2:-2):i===0?0:3.45+(i===3?.53:0);
       let v=point(at,a+(type==='pincer'?1.57:i===1?1.19:i===2?-1.19:PI),l);
       limit(s,v,type==='hop'?o.r:.14);
       c.areas.push({...v,r})
    }
    c.r=r
 }else if(type==='ring'){c.r=b?9.35:6.67;c.n=b?2:1}
 else if(type==='heal')c.r=12;
 else if(type==='steal'){c.r=1.16;c.end=site;o.a=face(o,site);c.a=o.a}
 s.emit('cue',o)
}
function hazard(s,o,c){
 const p=s.p;
 if(p.grace>0||p.hp<=0||c.hurt)return;
 c.hurt=true;
 if(p.guard>0){
    const perfect=p.guard>.14&&!p.stepHit;
    if(!perfect)return;
    p.stepHit=true;s.slips++;s.score+=143;light(s,17.4);p.hp=min(p.full,p.hp+3);
    p.grace=.515;s.slow=.637;s.freeze=s.crest===3?1.242:.22;s.hold=.067;
    msg(s,'擦身回敬！',1.1);s.emit('parry',{p,o});
    if(o&&o.hp>0)strike(s,o,56,'回身',9.14,7.76,null,3);
    return
 }
 s.hit++;s.chain=0;s.clock=0;
 let a=o?face(o,p):p.a;
 let value=round(c.pain*(s.assist?.31:1));
 p.hp=max(0,round(p.hp)-value);
 p.hit=.36;p.stun=.25;p.grace=1.05;p.vx=sin(a)*8;p.vz=-cos(a)*8;p.vy=4.26;
 p.act=null;p.hook=null;s.link=null;s.hold=.06;
 s.emit('hurt',{p,o,value})
}
function touches(p,o,c,soon=false){
 let d=dist(p,c.src),type=c.type,a=face(c.src,p);
 if(type==='ring')return d<c.r&&p.h<1.07;
 if(type==='bolt'||type==='rush'){
    if(type==='rush'&&c.live&&!soon)return dist(p,o)<c.r+.385&&p.h<(o.big?2.58:1.53);
    let dot=cos(a-c.a)*d;
    return dot>=-.29&&dot<=c.span+.32&&abs(sin(a-c.a)*d)<c.r+.32&&p.h<(type==='bolt'?1.67:o.big?2.58:1.53)
 }
 if(type==='claw'||type==='fan')return d<c.r+.33&&(d<.52||cos(a-c.a)>cos(c.span+.05))&&p.h<(o.big?2.25:1.41);
 if(c.areas?.length)return c.areas.some(q=>dist(q,p)<q.r+.27)&&p.h<(type==='rain'?6:1.41);
 return false
}
function nextCue(o,s){
 o.cue=null;
 o.cd=(o.big?o.fury?.532:.882:o.kind==='cat'?1.46:1.856)+.2*((o.id+o.ix)%4)+max(0,3-s.e.level)*.161;
 if(s.assist)o.cd*=1.3
}
function perform(s,o,dt){
 const c=o.cue,t=c.type,p=s.p;
 c.t+=dt;c.u=clamp(c.t/c.dur);
 if(t==='hop'&&c.u>.33){
    let v=ease((c.u-.33)/.67),q=c.areas[0];o.x=c.src.x+(q.x-c.src.x)*v;o.z=c.src.z+(q.z-c.src.z)*v;
    o.drop=sin(v*PI)*(o.big?4.57:3.88);o.h=o.drop
 }
 if(c.t<c.dur)return;
 if(!c.live){
    c.live=true;
    if(t==='heal'){
       for(let q of s.foes)if(q.hp>0&&q!==o&&dist(q,o)<c.r)q.hp=min(q.full,q.hp+min(37,q.hp*.174+18));
       s.emit('pulse',{...o,r:c.r,tag:'green'});nextCue(o,s);return
    }
    if(t==='steal'){
       let v=s.assist?12:28;s.light=max(0,s.light-v);
       s.emit('steal',o);o.siphon=4.3;nextCue(o,s);return
    }
    if(t==='ring'){
       for(let i=0;i<c.n;i++)s.ripples.push({x:o.x,z:o.z,o,max:c.r,r:-9.58*i,w:.527,pain:c.pain,hurt:false});
    }else if(t!=='rush'&&touches(p,o,c)){hazard(s,o,c)}
    s.emit('strike',{o,c});
    if(o.cue!==c)return
 }
 if(t==='rush'){
    let span=.173+.017*c.span;
    let f=clamp((c.t-c.dur)/span);
    o.x=c.src.x+(c.end.x-c.src.x)*f;o.z=c.src.z+(c.end.z-c.src.z)*f;
    if(touches(p,o,c))hazard(s,o,c);
    if(f<1)return
 }else if(c.t<c.dur+.25)return;
 if(o.cue===c)nextCue(o,s)
}
function castMove(s,o,dt){
 if(o.hp<=0){o.dead=max(0,o.dead-dt);return}
 const {p,site}=s;
 o.glow=max(0,o.glow-dt);o.jolt=max(0,o.jolt-dt);
 if(dt<=0)return;
 if(o.big&&!o.fury&&o.hp<o.full*.48){o.fury=true;s.emit('fury',o);msg(s,o.def.name+'  ·  加急锣鼓',1.61)}
 if(o.guard===0&&o.cd2>0){
    if((o.cd2-=dt)<=0)o.guard=o.def.guard;
 }
 o.stun=max(0,o.stun-dt);o.fall=max(0,o.fall-dt);
 if(o.lift>0||abs(o.vy)>.01){
    o.vy-=dt*29.4;o.lift=max(0,o.lift+dt*o.vy);
    if(!o.lift){o.vy=0;o.stun=max(o.stun,.157)}
 }
 if(o.cue?.type!=='hop'){
    o.h=(o.kind==='moth'?.62+sin(s.now*3.71+o.id)*.19:o.kind==='crow'?.32+.124*sin(s.now*3.55):0)+o.lift;
 }
 if(o.cue){perform(s,o,dt);return}
 if(s.p.act?.o===o&&s.p.act.kind==='pull'&&!s.p.act.done)return;
 if(o.stun>0||o.lift>.2){
    o.cd-=dt*.615;
    o.x+=o.vx*dt;o.z+=o.vz*dt;
    o.vx*=exp(-dt*6.85);o.vz*=exp(-dt*6.85);limit(s,o,o.r,true);return
 }
 o.vx=o.vz=0;
 const target=face(o,p),gap=dist(p,o),center=dist(site,o);
 o.a+=angle(o.a,target)*(1-exp(-dt*8.7));o.cd-=dt;o.siphon-=dt;
 const actions=o.def.moves;
 let type=actions[o.ix%actions.length];
 if(type==='heal'&&!s.foes.some(q=>q.hp>0&&q!==o&&q.hp<q.full*.96))type='rain';
 if(o.thief&&o.siphon<=0&&!s.foes.some(q=>q.cue?.type==='steal'))type='steal';
 if(type==='claw'&&gap>(o.big?4.6:2.85)&&o.cd<-.56)type='rush';
 let reach=type==='claw'?o.big?4.62:2.75:type==='ring'?6.33:type==='fan'?8.33:44;
 if(o.cd<=0&&gap<reach&&s.timer<=0){
    let n=0;for(let q of s.foes)if(q.cue&&!q.cue.live&&q.cue.type!=='steal'&&q.cue.type!=='heal')n++;
    if(n<(s.e.level<2?1:s.e.level>6?3:2)||type==='steal'||type==='heal'){
       if(type==='steal')o.siphon=5.08;else o.ix++;
       prepare(s,o,type);s.timer=o.fury?.187:s.e.level<3?.451:.27;return
    }
 }
 let ideal=type==='heal'||type==='rain'||type==='bolt'||type==='steal'?6.63:type==='claw'?1.88:3.71;
 let aim=clamp((gap-ideal)*.661,-.68,1),side=(o.id%2?-1:1)*(.291+.126*sin(s.now*1.5+o.id));
 let pace=o.def.pace*(o.fury?1.265:1);
 if(center>site.r-1.47&&dist(p,site)<center)aim=max(.31,aim);
 o.x+=dt*pace*(aim*sin(target)+side*cos(target));o.z+=dt*pace*(-aim*cos(target)+side*sin(target));
 o.walk+=dt*pace*hypot(aim,side);
 limit(s,o,o.r)
}
function launch(s,kind='jump'){
 let p=s.p,a=act(p,kind,.359,.089);
 p.vy=kind==='rise'?12.84:13.79;p.jump=.293;p.h+=.08;
 a.o=s.target;
 p.hook=null;
 s.emit('jump',p)
}
function latch(s,a){
 let {p,posts}=s,best=-1e9,target=null;
 for(let q of posts){
    const d=dist(p,q),bias=cos(face(p,q)-a)*5-abs(7-d)*.445;
    if(bias>best){target=q;best=bias}
 }
 let r=target,dir=face(p,r),l=hypot(dist(p,r),r.h-p.h-1.15),side=angle(a,dir)>0?-1:1;
 p.a=a;p.hook={post:r,length:l,age:0,side};
 p.act=null;p.vy=max(p.vy,6.86);
 p.vx=p.vx*.34+10.42*sin(a+.317*side);
 p.vz=p.vz*.34-10.42*cos(a+.317*side);
 p.h+=.071;p.touch=.245;
 s.emit('latch',{p,r})
}
function rope(s,dt,ax,az,held){
 let {p}=s,q=p.hook,o=q.post;
 let dx=o.x-p.x,dz=o.z-p.z,dy=o.h-p.h-1.06,l=hypot(dx,dy,dz)||1,d=hypot(dx,dz)||1;
 q.age+=dt;
 q.length=max(4.37,q.length-dt*8.97);
 let u=(p.vx*dx+p.vy*dy+p.vz*dz)/l,k=clamp((l-q.length)*90-u*7.38,4.81,123);
 p.vx+=dt*(dx/l*k+14*ax-q.side*dz/d*12.36-.59*p.vx);
 p.vz+=dt*(dz/l*k+14*az+q.side*dx/d*12.36-.59*p.vz);
 p.vy+=dt*(dy/l*k-20.14-1.69*p.vy+(p.h<2?14:0));
 let v=hypot(p.vx,p.vz);
 if(v>19){p.vx*=19/v;p.vz*=19/v}
 if(p.h>5.73)p.vy=min(p.vy,0);
 p.a+=angle(p.a,atan2(p.vx,-p.vz))*(1-exp(-dt*12));
 if(q.age>1.071||!held&&q.age>.217){
   p.hook=null;p.snap=.137;p.vy=max(p.vy,4.14);p.vx*=.8;p.vz*=.8;
   s.emit('snap',p)
 }
}
function tackle(s,o){
 if(!o||o.hp<1)return;
 const {p}=s;
 p.hook=null;
 if(s.link?.o.hp>0&&s.link.t>0){
    o=s.link.o;
    const q=seek(s,o,p.a,26,false,o);
    let a=q?face(o,q):p.a;
    p.a=face(p,o);
    act(p,'throw',.54,.272,{o,dx:o.x,dz:o.z,q,dir:a,at:q?{x:q.x,z:q.z}:point(p,a,7.42)});
    s.link=null;
    s.emit('rope',{p,o,toss:true});p.cast=.41;
    return
 }
 s.target=o;
 let d=dist(p,o),a=p.a=face(p,o);
 let hard=!!(o.big||o.guard);
 let dur=.408+clamp((d-3)*.014,0,.19);
 let reach=hard?o.r+.896:o.r+.82;
 const t=point(hard?o:p,hard?a+PI:a,reach);
 if(!hard){
    clean(s,o);o.stun=dur+.34;o.vx=o.vz=o.vy=0
 }
 act(p,hard?'zip':'pull',dur,dur*.72,{o,dx:o.x,dz:o.z,x:p.x,z:p.z,alt:p.h,to:t});
 if(hard)p.grace=max(p.grace,dur*.53);
 p.vy=0;p.vx=0;p.vz=0;p.cast=.31;
 s.emit('rope',{p,o,hard})
}
function fan(s,o,pure=false){
 const {p}=s;
 let strikeNo=p.follow>0?p.chain%4:0;
 if(pure)s.perfection++;
 let d=o?dist(p,o)-o.r:1;
 let air=p.h>.52||o?.h>1.27;
 let chase=d>3.75;
 let kind=chase?'dash':air?(strikeNo%2?'twirl':'flash'):['left','right','palm','round'][strikeNo];
 if(o){p.a=face(p,o);s.target=o}
 p.hook=null;
 const l=chase?.356+min(.252,.023*d):[.37,.388,.426,.564][strikeNo];
 act(p,kind,l,l*(chase?.693:.483),{o,x:p.x,z:p.z,alt:p.h,air,chase,no:strikeNo,pure,
    close:clamp(d-.91,0,chase?min(11.78,d):3.13)});
 p.vx=p.vz=0;
 if(air)p.vy=.58;
 p.chain=strikeNo+1;p.follow=.856;s.emit('swipe',{p,kind,strikeNo})
}
function dodge(s,a){
 const p=s.p;
 p.a=a;p.vx=sin(a)*18;p.vz=-cos(a)*18;p.vy=clamp(p.vy,-1.4,2.36);
 p.hook=null;p.guard=.399;p.stepHit=false;p.step=.587;
 act(p,'slip',.353,.122);
 s.emit('dodge',p)
}
function nowPower(s){
 const p=s.p;
 if(s.echo>0)s.echo=0;
 else{s.power=0;if(s.crest===1)s.echo=6.54}
 p.hook=null;p.grace=1.29;p.vx=p.vz=p.vy=0;
 s.uses++;s.dark=1.18;s.slow=.953;s.freeze=.73;
 act(p,'bloom',1.127,.427,{alt:p.h});
 s.emit('bloom',p)
}
function slam(s){
 const p=s.p,j=p.h>.29||p.hook||p.vy>2;
 p.hook=null;p.slam=j?.759:.857;
 if(j){
   p.vy=-26.1;p.vx*=.466;p.vz*=.466;
   act(p,'plunge',.464,.29,{alt:p.h});
   s.emit('swipe',{kind:'plunge',p})
 }else{
   p.vx=p.vz=0;
   act(p,'sweep',.45,.22,{});
   s.emit('swipe',{kind:'sweep',p})
 }
}
function powerImpact(s,a){
 const {p,site}=s,o=a.o,t=a.kind;
 if(t==='plunge'||t==='sweep'){
    let r=t==='plunge'?4.86+min(a.alt*1.387,4.28):3.47;
    hitArea(s,r,t==='plunge'?58+min(22,a.alt*5.182):32,t==='plunge'?'坠星':'扫堂',8.37,t==='plunge'?10.18:5.61,t==='plunge'?2:1);
    s.emit('pulse',{x:p.x,z:p.z,r,tag:'gold'});
    if(t==='plunge')s.landings++;
    return
 }
 if(t==='bloom'){
    for(let v of s.foes)if(v.hp>0)strike(s,v,107,'开屏',17.12,10.866,null,4);
    p.hp=min(p.full,p.hp+6);s.score+=68;
    s.emit('pulse',{x:p.x,z:p.z,r:2*site.r,tag:'bloom'});s.hold=.081;
    return
 }
 if(t==='throw'){
   if(!o||o.hp<=0)return;
   s.throws++;let target=a.q;
   strike(s,o,55,'借力抛',8.41,6.71,a.dir,2);
   for(let q of s.foes)if(o!==q&&q.hp>0&&(q===target||dist(q,o)<3.2+q.r)){
      strike(s,q,72,'撞破',9.142,7.79,a.dir,3);
   }
   s.emit('pulse',{x:o.x,z:o.z,r:3.21,tag:'blue'});
   return
 }
 if(t==='pull'||t==='zip'){
   if(!o||o.hp<1)return;
   let n=t==='zip'?38:22;
   if(s.crest===0)n*=1.31;
   s.hooks++;p.cast=.022;
   strike(s,o,n,t==='zip'?'牵星踢':'回钩',t==='zip'?5:1.41,t==='zip'?3:5.29,null,1);
   if(t==='pull'&&o.hp>0){s.link={o,t:.956};msg(s,'再按收索  ·  抛向同伴',.915)}
   if(t==='zip'){p.vy=4.27;p.vx=-sin(p.a)*4.61;p.vz=cos(p.a)*4.61}
   return
 }
 if(t==='rise'){hitArea(s,3.01,28,'挑灯',1.87,12.17,1);return}
 if(a.no==null)return;
 let count=0,pop=a.no===2?10.8:a.no===3?5.25:a.air?4.85:1.38;
 for(let q of s.foes){
    if(q.hp<1)continue;
    const d=dist(p,q)-q.r;
    let main=q===o;
    if(d>(a.no===3?3.82:main?2.731:2.06)||(!main&&a.no!==3&&cos(face(p,q)-p.a)<.17)||abs(q.h-p.h)>2.95)continue;
    let n=round([24,29,36,52][a.no]*(a.pure?1.32:1)*(a.air?1.144:1)*(a.chase?1.17:1));
    strike(s,q,n,a.pure?'点金':a.chase?'追身':a.air?'摘月':['穿花','双燕','挑灯','回旋'][a.no],a.no===3?13.61:3.961,pop,null,a.no===3?1:0);
    count++;
 }
 if(count&&a.no===2)p.vy=8.31;
 if(count&&a.pure){s.score+=48;s.emit('gold',p)}
}
function pose(s,dt){
 let p=s.p,a=p.act,t=a.kind,o=a.o;
 a.t+=dt;a.u=clamp(a.t/a.duration);
 let f=clamp(a.t/max(.001,a.hit)),k=ease(f);
 if(t==='pull'||t==='zip'||t==='throw'){
    if(t==='pull'&&!a.done&&o.hp>0){
       let u=ease(clamp((f-.23)/.77));
       o.x=a.dx+(a.to.x-a.dx)*u;o.z=a.dz+(a.to.z-a.dz)*u;
       o.lift=max(o.lift,p.h*u+.62*sin(PI*u));o.h=o.lift;o.vy=0;
       limit(s,o,o.r)
    }else if(t==='zip'&&!a.done&&o.hp>0){
       const q=point(o,a.a+PI,o.r+.718);
       p.x=a.x+(q.x-a.x)*k;p.z=a.z+(q.z-a.z)*k;
       p.h=a.alt+(o.h+.491-a.alt)*k+.79*sin(PI*k);
       p.vy=0
    }else if(t==='throw'&&o.hp>0&&!a.done){
       let v=ease(clamp((f-.36)/.64));
       let w=point(p,p.a+sin(PI*f)*2.78,1.51);
       o.x=(1-v)*w.x+v*a.at.x;o.z=(1-v)*w.z+v*a.at.z;
       o.lift=p.h+1.2*sin(f*PI)+.181;o.h=o.lift;o.vy=0;o.stun=.246;
       limit(s,o,o.r)
    }
 }else if(a.no!=null&&f<1){
    let u=1-(1-f)**2;
    p.x=a.x+sin(a.a)*a.close*u;p.z=a.z-cos(a.a)*a.close*u;
    if(a.air){
       let h=o?max(.097,o.h+.044):.063;
       p.h=max(.29,a.alt+clamp(h-a.alt,-2.85,3.24)*k+.211*sin(k*PI));p.vy=.32
    }
 }else if(t==='bloom'){
    p.h=a.alt*(1-ease(a.u))+sin(PI*a.u)*1.37;p.vy=0
 }
 if(t==='plunge'&&!a.done&&p.h<=.08){a.done=true;p.h=0;p.vy=0;powerImpact(s,a);a.t=a.hit}
 else if(!a.done&&a.t>=a.hit&&t!=='plunge'){a.done=true;powerImpact(s,a)}
 if(a.t>=a.duration&&p.act===a)p.act=null
}
function choose(s,dt,down){
 const p=s.p,r=s.requested;
 const x=+!!down('d')- +!!down('a'),z=+!!down('w')- +!!down('s'),moving=!!(x||z),a=moving?s.view+atan2(x,z):p.a;
 const auto=s.assist&&(down('b')||down('q'));
 if(s.assist)s.used=true;
 let dx=moving?sin(a):0,dz=moving?-cos(a):0;
 if(s.link&&(s.link.o.hp<1||(s.link.t-=dt)<=0))s.link=null;
 for(let k of ['duck','cast','step','guard','follow','stun','grace','hit','slam','jump','snap','touch'])p[k]=max(0,p[k]-dt);
 let fresh=s.pin>0&&s.target?.hp>0;
 if(!fresh&&(!p.act||s.target?.hp<=0)){
    let pick=seek(s,p,a,38,moving);
    if(pick)s.target=pick
 }
 if(s.target?.hp<1)s.target=null;
 let o=s.target;
 let danger=s.warn?.wait;
 let burning=s.power>=100||s.echo>0;
 let accept=!p.act||p.act.u>.877&&p.act.done,evade=p.act?.kind!=='bloom'&&p.act?.kind!=='slip';
 if(p.stun<=0){
   if(burning&&(r.f||auto&&o&&accept)&&(evade||accept)){
      r.f=0;nowPower(s)
   }else if((r.shift||auto&&danger<=.166)&&p.step<=0&&evade){
      r.shift=0;let dir=moving?a:(o?face(p,o):p.a)+1.57;
      if(!moving&&dist(point(p,dir,3.8),s.site)>s.site.r-.5)dir=face(p,s.site);
      dodge(s,dir)
   }else if(accept){
      let candidate=o?dist(p,o)-o.r:0;
      if(o&&p.cast<=0&&(r.q||auto&&(!!s.link||o.guard||candidate>4.15)||down('q')&&!p.hook)){
         r.q=0;tackle(s,o)
      }else if((r.c||auto&&p.h>1.25&&o&&candidate<5)&&p.slam<=0){
         r.c=0;slam(s)
      }else if((r[' ']||down(' '))&&!p.hook&&p.snap<=0){
         r[' ']=0;latch(s,moving?a:o?face(p,o):s.view)
      }else if(r.e&&p.h<=.1&&p.jump<=0&&!p.hook){
         r.e=0;launch(s,o&&candidate<=3.24?'rise':'jump')
      }else if((r.b||o&&down('b')||auto)&&(!p.hook||p.hook.age>.157)){
         let good=r.b>.135&&p.follow>.265&&p.follow<.565&&p.chain>0;
         r.b=0;fan(s,o,good)
      }
   }
 }
 if(p.act)pose(s,dt);
 if(p.hook)rope(s,dt,dx,dz,down(' '));
 else{
    let sky=p.h>.06||p.vy>0;
    if(!p.act&&p.stun<=0){
       let slope=1-exp(-dt*(sky?6.24:17.43));
       p.vx+=(dx*8.64-p.vx)*slope;p.vz+=(dz*8.64-p.vz)*slope;
       let yaw=moving?a:o?face(p,o):p.a;
       p.a+=angle(p.a,yaw)*(1-exp(-dt*(moving?15:8)))
    }else if(p.act?.kind==='slip'){
       p.vx*=exp(-dt*2.85);p.vz*=exp(-dt*2.85)
    }else{
       p.vx*=exp(-dt*(p.stun>0?4.6:8.5));p.vz*=exp(-dt*(p.stun>0?4.6:8.5))
    }
    if(p.act?.kind!=='bloom'&&p.act?.kind!=='zip')p.vy-=dt*(p.act?.air?5.21:31.85);
 }
 p.x+=dt*p.vx;p.z+=dt*p.vz;
 p.h+=dt*p.vy;
 if(p.h<=0){
    if(p.vy< -9&&p.act?.kind!=='plunge'){p.touch=.17;s.emit('land',p)}
    p.h=0;p.vy=0
 }
 if(p.h>6.9){p.h=6.9;p.vy=min(p.vy,0)}
 p.air=p.h>.045;p.run=hypot(p.vx,p.vz);
 if(!p.act)p.walk+=p.run*dt;
 limit(s,p,p.r,true)
}
function separate(s){
 const {foes,p}=s;
 for(let i=0;i<foes.length;i++){
   const o=foes[i];
   if(o.hp<1||o.cue?.live||o.cue?.type==='hop')continue;
   for(let j=-1;j<i;j++){
      let q=j<0?p:foes[j];
      if(q.hp<=0||abs(o.h-q.h)>1.4||q===p&&(p.guard>0||p.act?.kind==='zip'))continue;
      let d=dist(o,q),gap=(o.r+q.r)*.978-d;
      if(gap<=0)continue;
      const x=d>.001?(o.x-q.x)/d:1,z=d>.001?(o.z-q.z)/d:0;
      let mix=o.cue?0:q.cue?1:q===p?.82:.5;
      if(o.cue&&q.cue)continue;
      o.x+=x*mix*gap;o.z+=z*mix*gap;
      q.x-=x*(1-mix)*gap;q.z-=z*(1-mix)*gap;
      limit(s,o,o.r);limit(s,q,q.r)
   }
 }
}
function warnings(s,dt){
 const {p}=s;
 let wait=100,hint=null;
 for(let o of s.foes){
   const c=o.cue;
   if(!c||c.hurt||c.live&&c.type!=='rush')continue;
   if(c.type==='ring'||!touches(p,o,c,true))continue;
   let t=max(0,c.dur-c.t)+(c.type==='rush'?max(0,dist(p,o)-c.r-.37)*(.017+.173/max(.01,c.span)):0);
   if(t<wait){hint={o,c,wait:t};wait=t}
 }
 for(let r of s.ripples){
    r.r+=dt*9.82;
    let d=dist(p,r),v=(d-r.w-r.r)/9.82;
    if(d<=r.max+.22&&r.r<r.max&&!r.hurt&&p.h<1.1){
       if(abs(d-r.r)<=r.w&&r.r>=0)hazard(s,r.o,r);
       else if(v>=0&&v<wait){wait=v;hint={o:r.o,c:r,wait:v}}
    }
 }
 for(let i=s.ripples.length-1;i>=0;i--)if(s.ripples[i].r>=s.ripples[i].max)s.ripples.splice(i,1);
 s.warn=hint
}
function end(s,why){
 if(s.finish)return;
 s.finish=why;s.won=why==='win';
 if(s.won){
    s.score+=round(3*s.p.hp+2.4*s.best+(s.hit?66:312)+(s.light==null?0:3*s.light));
    s.hold=.073;s.slow=.892;s.p.grace=9;
 }else{s.p.act=null;s.p.hook=null}
 s.p.vx=s.p.vz=0;
 s.emit(s.won?'win':'fail',s.p)
}
const buttons=[' ','e','b','c','q','f','shift','1'];
export function shadowStep(s,dt,down){
 if(!s||s.done)return;
 let p=s.p;
 for(let k of buttons){
    let value=!!down(k);
    if(value&&!s.prev[k])shadowPress(s,k);
    s.prev[k]=value
 }
 if(s.ready){
    if(!s.primed&&!['w','a','s','d'].some(down))return;
    s.ready=false
 }
 s.age+=dt;
 if(s.hold>0){s.hold=max(0,s.hold-dt);return}
 s.tipLife=max(0,s.tipLife-dt);
 s.pin=max(0,s.pin-dt);s.echo=max(0,s.echo-dt);s.slow=max(0,s.slow-dt);s.freeze=max(0,s.freeze-dt);s.dark=max(0,s.dark-dt);
 let h=dt*(s.slow>0?.682:1),en=h*(s.freeze>0?.11:s.slow>0?.491:1);
 s.now+=h;
 if(s.finish){
    if(s.won&&p.act)pose(s,h);
    if(!p.act){p.h=max(0,p.h-6*h);p.air=p.h>.067}
    for(let o of s.foes)o.dead=max(0,o.dead-h);
    s.daze+=dt;if(s.daze>(s.won?1.108:1.09))s.done=true;return
 }
 s.timer-=en;
 if(s.pause){
    if((s.pause-=dt)<=0){
       s.round++;p.hp=min(p.full,p.hp+(s.e.condition==='peak'?7:15));p.grace=.535;spawn(s);
    }
 }else{
    s.clock-=h;
    if(s.clock<=0)s.chain=0;
    warnings(s,en)
 }
 choose(s,h,down);
 for(let k in s.requested)s.requested[k]=max(0,s.requested[k]-dt);
 for(let o of s.foes)castMove(s,o,en);
 separate(s);
 if(p.hp<1)end(s,'out');
 else if(s.light!==null&&s.light<=0)end(s,'dark');
 else if(!s.pause&&s.foes.every(o=>o.hp<=0)){
    s.warn=null;s.ripples.length=0;s.link=null;s.pin=0;
    s.score+=96;
    if(s.round>=s.e.waves.length-1){p.hook=null;end(s,'win')}
    else{s.pause=1.465;s.emit('break',s.p)}
 }
}
