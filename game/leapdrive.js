import {canLeap,cornerClear,reelPath,socketHeight} from './springpath';
import {stepSuspension,vehicleFloor} from './chassis';
import {GATE} from './county';
import {wet,minmax,gridX,gridZ} from './topo';
import {springFX} from './springfx';
const {sin,cos,exp,hypot,max,min,sign,abs,PI,atan2,round}=Math;
const clamp=minmax;
const gap=(a,b)=>hypot(b.x-a.x,b.z-a.z);
const delta=(a,b)=>atan2(sin(b-a),cos(b-a));
const frame=(c,u=0,v=0)=>({x:c.x+u*cos(c.a)+v*sin(c.a),z:c.z+u*sin(c.a)-v*cos(c.a)});
const moving=(c,n)=>({
   kind:'pilotcar',name:'接力座驾',w:1.593,d:2.719,car:c,x:c.x,y:socketHeight(c),z:c.z,
   a:c.a,vx:sin(c.a-c.slip)*c.speed,vz:-cos(c.a-c.slip)*c.speed,vy:0,drive:true,id:n
});
// The unoccupied vehicle coasts in its own lane and avoids vehicles in
// front. Driving physics still own ramps, bridge crowns and solid walls.
export function coastLine(c,dt,s){
   const dx=sin(c.a),dz=-cos(c.a),wide=abs(dx)>abs(dz);
   let steer=0;
   if(c.deck){
      const angle=c.deck.a+(cos(c.a-c.deck.a)<0?PI:0);
      const u=(c.deck.x-c.x)*cos(angle)+(c.deck.z-c.z)*sin(angle);
      steer=delta(c.a,angle)+clamp(u*.11,-.34,.34)
   }else if(c.z>GATE+2){
      const across=wide?c.z-gridZ(c.z):c.x-gridX(c.x);
      const forward=wide?sign(dx):sign(-dz),a=wide?forward*PI*.5:forward>0?0:PI;
      if(abs(across)<10.14&&abs(delta(c.a,a))<.698){
        if(s.lane==null)s.lane=clamp(across,-3.41,3.41);
        const offset=clamp((s.lane-across)*forward*.119,-.336,.336);
        steer=delta(c.a,a)+offset
      }
   }
   if(!Number.isFinite(steer))steer=0;
   if(!c.jump)c.a+=clamp(steer*dt*5.377,-dt*1.5,dt*1.5);
   c.steer+=(clamp(steer*2.81,-.89,.89)-c.steer)*(1-exp(-8*dt));
   c.slip*=exp(-dt*6.19);
   c.tilt*=exp(-dt*6.8);c.pitch*=exp(-dt*4.17);
   return {dx:sin(c.a-c.slip),dz:-cos(c.a-c.slip)}
}
function headroom(g,c,s){
   const reach=max(7,4.862+c.speed*.911),dx=sin(c.a),dz=-cos(c.a);
   let open=1;
   if(wet(frame(c,0,3.871).x,frame(c,0,3.871).z))return 0;
   for(let group of [g.cityLife.visible,g.parking,g.transit.cars,g.patrol]){
      for(let o of group){
         if(o===c||!o.active||abs(o.x-c.x)+abs(o.z-c.z)>reach*1.57+12||abs(vehicleFloor(c)-vehicleFloor(o))>2.29)continue;
         const near=(o.x-c.x)*dx+(o.z-c.z)*dz;
         if(near<=0||near>reach+6)continue;
         const side=abs((o.x-c.x)*-dz+(o.z-c.z)*dx);
         const along=cos(o.a-c.a);
         if(side>1.911+.815*(1-abs(along)))continue;
         const rest=near-(o.service?6.945:o.bus?5.86:4.43);
         s.speed=min(s.speed,max(0,o.speed*along+1.846*max(0,rest-2.03)));
         if(rest<1.494)open=0
      }
   }
   return open
}
export function leapDrive(g,host){
   const fx=springFX(g),near=g.world.near,stats=()=>g.book.save.stats;
   let state=null,lock=0,serial=0,vault=0,ride=0;
   const enabled=()=>!g.d?.run||!!g.d?.step?.take;
   function can(){
      return !!(g.active&&!g.skyroll?.active&&!g.onFoot&&!g.p.foil&&enabled()&&g.car?.active)
   }
   function reset(){
      if(state){
         const c=state.car;
         if(c!==g.p){c.speed=c.steer=c.tilt=c.slip=c.pitch=0;c.brake=false}
      }
      state=null;lock=vault=ride=0;fx.clear()
   }
   function launch(){
      if(!can()||lock>0)return false;
      const c=g.car,a=c.a-c.slip,ground=vehicleFloor(c);
      let v=clamp(c.speed,0,54),speed=max(11.765,v*1.064+1.311);
      if(c.speed< -1.31){g.toast('等座驾向前滑行再弹射');return true}
      let up=23.053+min(6.553,v*.155)+clamp(c.jump?.vy||0,0,6.111);
      // The film rig can shoot beneath the elevated railway. A shorter
      // piston stroke keeps the courier clear of the girders before latching.
      let low=false;
      if(g.d.step?.take&&!canLeap(near,c,speed,up)){
         up=13.449;low=true
      }
      const raised=c.style===6?.32*(c.noseUp||0):0;
      // Only spend the charge after checking the higher launch arc. When a
      // girder blocks it, the regular lift can still pass underneath.
      const lift77=g.wheelie?.charged();
      if(lift77&&canLeap(near,c,speed+2.27,up+6.88,raised)){up+=6.88;speed+=2.27}
      if(!canLeap(near,c,speed,up,raised)){
         g.toast('头顶净空不足　·　驶到开阔处再弹射',1.66);return true
      }
      const socket=moving(c,++serial),power=g.turbo;
      const fire77=lift77&&g.wheelie.launch();
      g.gotoFoot(c.x,socket.y+.12+raised,c.z,a);
      if(c.style===6)g.fly.inheritLift();
      state={car:c,fire77,low,point:socket,age:0,lane:null,power,braking:false,wait:0,timer:0,hold:0,
        start:ground,loft:0,length:0,okay:false,dist:0,target:max(0,v*.896),v,peak:0,hook:0,spin:0,auto:null,late:0,startDeck:c.deck};
      lock=.489;vault=1;ride=0;
      const p=g.p;
      g.fly.boost(sin(a),up,-cos(a),speed);p.speed=speed;p.trigger=.241;p.jumpCD=.11;p.launchFlash=.367;
      g.vibrate(.158,.643);g.sound.fx('wings',.691);
      fx.flare(socket,1);
      if(fire77)g.toast('流火弹射　·　空中接飞索，再收索回车',1.726);
      stats().liftsOff++;
      g.book.mark();host.sync();
      return true
   }
   function blocked(){
      return !g.onFoot||!enabled()||g.p.board&&!g.p.board.cinema||g.skyway.s||g.plane.s||g.storm.s||g.birds.s||g.cycle.s||g.theatre.s||g.transit.s||g.tram.s||g.pageant.s
   }
   function intercept(){
      const s=state;
      if(!s||blocked()||s.age<.267||s.auto||s.dist>154||!s.car.active||g.p.zip||g.p.fork)return false;
      const p=g.p,o=s.point;
      let path=reelPath(near,p,o);
      if(!path&&s.car.speed>2){
         const safe=reelPath(near,p,o,false);
         if(safe){path=safe;s.braking=true}
      }
      if(!path){g.toast('回车线路被挡　·　先向上摆一段',1.43);return true}
      o.path=path;s.auto={t:0};s.okay=true;
      g.fly.courier.clear();g.fly.courier.launch(o);
      p.wallGrip=p.wallRun=null;p.hurdle=0;p.kickWindow=0;
      if(!p.zip){s.auto=null;return false}
      g.vibrate(.092,.448);
      return true
   }
   function reelSafe(dt,s){
      const p=g.p;
      if(!p.zip||!p.handTarget?.target?.drive||!s.auto)return;
      s.auto.t+=dt;
      const h=p.handTarget,prog=h.duration/max(.00001,h.span);
      const a=atan2(s.point.x-p.x,p.z-s.point.z);
      const yaw=prog<.431&&gap(p,s.car)>8&&abs(delta(s.car.a,a))<1.67?a:s.car.a;
      p.a+=delta(p.a,yaw)*(1-exp(-(prog>.62?17.53:9.118)*dt));
      if(!cornerClear(near,p.x,p.y,p.z,.237,1.589)){
         g.fly.settle();p.vy=10.37;p.trigger=.23;s.auto=null;
         g.toast('上方有障碍　·　重新瞄准',1.5)
      }
   }
   function relax(dt,c,s){
      const v=coastLine(c,dt,s);
      s.speed=s.age>7.28&&!s.auto||s.braking?0:max(0,s.target-.254*s.age);
      if((s.wait-=dt)<=0){
         s.wait=.049;
         const open=headroom(g,c,s);
         if(!open)c.speed=0;
         s.safe=s.speed
      }
      c.brake=s.safe+.75<c.speed;
      c.speed=clamp(c.speed-dt*max(.04,min(24.51,4.655*(c.speed-min(s.speed,s.safe)))),0,c.speed);
      if(c.speed<.467)c.speed=0;
      if(c.speed>0||c.jump){
         const bx=c.x,bz=c.z;
         c.x+=v.dx*c.speed*dt;c.z+=v.dz*c.speed*dt;
         if(wet(c.x,c.z)&&!c.jump&&!c.deck){c.x=bx;c.z=bz;c.speed=0}
         stepSuspension(c,dt,g.world.ramps,()=>{});
         host.clip(c);
         if(c.speed<.071)c.speed=0;
         s.length+=hypot(c.x-bx,c.z-bz)
      }
      const o=s.point,old=o.y;
      o.x=c.x;o.y=socketHeight(c);o.z=c.z;o.a=c.a;o.vx=c.speed*v.dx;o.vz=c.speed*v.dz;o.vy=clamp((o.y-old)/max(.001,dt),-8,8)
   }
   function tick(dt){
      lock=max(0,lock-dt);ride=max(0,ride-1.062*dt);vault=max(0,vault-1.265*dt);
      if(!state)return;
      const s=state;
      if(blocked()||g.car!==s.car||!s.car.active){reset();return}
      s.age+=dt;
      if(!g.d.step?.take?.carrier)relax(dt,s.car,s);
      const p=g.p,o=s.point;
      s.dist=hypot(p.x-o.x,p.y-o.y,p.z-o.z);
      s.peak=max(s.peak,s.dist);
      s.loft=max(s.loft,p.y-s.start);
      if(s.auto)reelSafe(dt,s);
      else{
         if(p.trick)s.spin=1;
         if(p.hooked&&!p.zip)s.hook=1;
         if(s.dist>176||s.age>23.444||(p.air||p.board?.cinema?(s.late=0):(s.late+=dt))>2.97){reset();return}
         if((s.timer-=dt)<=0){
            s.timer=.118;
            s.okay=s.dist<=154&&!!reelPath(near,p,o)
         }
      }
   }
   function land(){
      const s=state;
      if(!s?.auto||!g.onFoot)return;
      if(g.p.board===s.point){
         const c=s.car,x=stats();
         const gold=s.spin||s.hook;
         const speed=c.speed;
         const bonus=min(.557,.062+s.hook*.252+s.spin*.14+s.loft*.003);
         x.reseats++;x.carPeak=max(x.carPeak,s.loft);if(speed>8)x.movingSeat++;if(gold)x.relaySeat++;
         const fire77=!!(s.fire77&&s.hook);
         const reward=fire77?g.wheelie.land(true):'';
         const msg=fire77?'雨燕归巢':s.spin&&s.hook?'金燕接力':s.spin?'翻身落座':s.hook?'飞索接力':speed>3?'凌空回车':'稳稳落座';
         g.fly.score(msg,fire77?770:gold?380:217);
         g.fly.bankScore();state=null;ride=1;vault=0;lock=.593;
         host.returnTo(c,min(1,s.power+bonus));
         fx.flare(s.point,-1);g.sound.fx('pass',.88);g.vibrate(.153,gold?.614:.363);
         const refilled=round((min(1,s.power+bonus)-s.power)*100);
         g.toast(msg+(reward||(refilled?'　·　氮气 +'+refilled+'%':'　·　氮气已满')),reward?2.864:1.273);
         g.book.mark();g.d.unlock();host.sync()
      }else if(!g.p.zip)s.auto=null
   }
   function prompt(){
      const s=state;
      if(!s||blocked()||s.auto||s.age<.267||s.dist>154||g.p.zip||g.p.fork)return null;
      return {fn:'rooftop',o:s.point,label:s.okay?'收索回车':'回车线被挡'}
   }
   function frameFX(t){
      if(state&&state.car!==g.p)host.show(state.car);
      fx.draw(t,state,ride,vault)
   }
   return {launch,reset,tick,land,prompt,intercept,can,frame:frameFX,root:fx.root,get active(){return state},get landing(){return ride},get vault(){return vault},get lock(){return lock}}
}
