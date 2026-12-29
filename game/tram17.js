import {occupy} from './conductor';
import {express17} from './belltime';
import {settle17} from './dingstories';
import {pullman} from './seventeen';
import {seatCamera,scenes17} from './dingcamera';
import {publicSeats,passengers17} from './dingcast';
import {tramAt,route17,routeStops,loop17,wrap17,gap17,nodes17} from './dingline';
import {intersect} from './topo';
const {sin,cos,PI,hypot,abs,atan2,min,max}=Math;
const clamp=(n,a,b)=>max(a,min(b,n));
const dist=(q,p)=>hypot(q.x-p.x,q.z-p.z);
export const stopName=i=>String(i+1).padStart(2,'0')+' · '+routeStops[i].name;
export function trolleyService(g){
  const {save}=g.book;
  const log=()=>save.coach17;
  const camera=seatCamera(g);
  const deck={electric:true,id:'tram17',kind:'trolley',w:2.012,d:4.989,vx:0,vy:0,vz:0,name:'十七路电车'};
  const pins=routeStops.map(q=>({id:'trolley'+q.i,kind:'tram',index:q.i,x:q.door.x,y:.142,z:q.door.z,
     onlyMap:true,detail:true,name:stopName(q.i),label:q.name,quote:q.quote,place:q.place}));
  const rig=pullman(g);
  const {root,posts,feeder}=rig;
  let time=routeStops[1].at-.709,cabin=null,s=null,p=tramAt(time),muted=false,active=false,lastRoof=false,catchCD=0;
  let bell=5,braking=1,special=false,ordinary=time;
  Object.assign(p,{service:true,kind:'npc',bus:true,active:true,style:-1,groundY:p.y});
  const street=()=>g.active&&(!g.d?.run||special)&&!g.transit.s&&!g.plane.s&&!g.theatre.s;
  function update(t){
     if(special){time=t;express17(time,p)}
     else{time=wrap17(t,loop17);tramAt(time,p)}
     p.groundY=p.y;
     const f=sin(p.a),r=cos(p.a),h=p.pitch;
     const lead=1.81*cos(h)-3.29*sin(h);
     const turn=p.turn?-p.speed/route17.r:0;
     Object.assign(deck,{x:p.x+f*lead,z:p.z-r*lead,y:p.y+3.29*cos(h)+1.81*sin(h),a:p.a,
       vx:p.vx+turn*r*lead,vy:p.speed*sin(h),vz:p.vz+turn*f*lead,turn,next:p.next.name});
     if(s)ridePose()
  }
  update(time);
  function attach(visible){
     if(active===visible)return;
     active=visible;
     const all=g.world.movers;
     if(active)all.push(deck);
     else{
        const j=all.indexOf(deck);if(j>=0)all.splice(j,1)
     }
  }
  function express(clock){
     if(clock==null){
        if(!special)return;
        special=false;lastRoof=false;braking=1;bell=5;readAt=-1;
        update(ordinary);attach(false);
        return
     }
     if(!special){ordinary=time;special=true;readAt=-1;lastRoof=false;bell=5}
     update(clock);attach(true)
  }
  // Reserve crossings on the same timetable as the ordinary buses.
  function reserve(){
     const {priority}=g.transit;
     if(s)priority.aboard=true;
     previewApproach();
     for(let n of nodes17){
        let gap=gap17(p.s,n.s);
        if(gap>route17.length-17.671)gap-=route17.length;
        if(gap>span-5.42||gap< -17.665)continue;
        occupy(priority,n,p,gap)
     }
  }
  const crossings=new Map(nodes17.map(k=>[k.key,k]));
  const preview={};
  let readAt=-1,span=0;
  function previewApproach(){
     if(readAt!==time){
        readAt=time;
        span=gap17(p.s,(special?express17:tramAt)(time+5.1,preview).s)+20.667
     }
  }
  function hold(v){
     if(!active||v.player||abs(v.x-p.x)+abs(v.z-p.z)>173)return Infinity;
     previewApproach();
     for(let j of v.line.nodes){
        let d=gap17(v.s,j.s,v.line.length);
        if(d<16.108||d>59.721)continue;
        const n=crossings.get(j.key);
        if(!n||!j.turn&&!n.turn&&j.h===n.h)continue;
        let l=gap17(p.s,n.s);
        if(l<span||l>route17.length-21.24)return max(0,d-17.574)
     }
     return Infinity
  }
  function city(dt,who,home){
     attach(!home&&street());
     if(!active)return;
     reserve();
     if(!s&&dist(p,who)<59)g.transit.cars.push(p)
  }
  function eyeInside(cam,p){return cam.position.y-p.y<4.881&&hypot(cam.position.x-p.x,cam.position.z-p.z)<5.862}
  function draw(cam,who,live){
     if(DEBUG&&g.panel==='debug')return;
     let show=active&&(live||g.panel==='photo'||g.panel==='unroll'||g.panel==='tram');
     if(!show&&!s){root.visible=posts.root.visible=feeder.root.visible=false;return}
     const x=cam.position.x,z=cam.position.z;
     const distance=hypot(x-p.x,z-p.z,cam.position.y-p.y);
     posts.root.visible=feeder.root.visible=show||!!s;
     posts.show(x,z);feeder.show(x,z);
     // A camera zoom should restore the full model before the windows
     // occupy a recognisable portion of the viewport.
     const projected=distance*Math.tan(cam.fov*PI/360)*1.633;
     const far=!s&&projected>([53,67,87,112][save.settings.quality]||84);
     root.visible=!!s||distance<231||distance<337&&projected<142;
     if(root.visible){
        const hero=!!s&&(!s.hideSelf||!live&&g.panel==='photo'&&distance>6);
        rig.draw(time,null,{
           servicePose:special?p:null,
           portrait:s?.angle===3,seat:s?s.seat:-1,companion:!!s&&save.paired&&!muted,hidden:muted||!hero,distance,bell,
           talk:s?.talk?.slot??null,age:s?.talk?.age,beat:s?.talk?.beat,x,z,far,empty:distance>93
        })
        if(eyeInside(cam,p))rig.cast.clearView(cam)
     }
     if(cabin)cabin.set(live?.075+.148*min(1,p.speed/11):0)
  }
  function sheltered(){
     if(!s||g.panel==='photo'||save.settings.quality===3)return false;
     // Retain the outdoor reflections from the side window and exterior
     // tracking cameras. They are outside the crop in dialogue close-ups.
     return !!s.talk||[0,2,3].includes(s.angle)&&abs(s.look)<.332&&abs(s.elev)<.229
  }
  function quiet(){if(cabin)cabin.set(0)}
  function ridePose(){
     const a=p.a;
     Object.assign(g.p,{x:p.x,y:p.y+1.266,z:p.z,a,speed:p.speed,air:false,vx:p.vx,vy:p.speed*sin(p.pitch),vz:p.vz,bank:0});
     g.face(a);g.ped.visible=false
  }
  function commit(){
     g.d.refresh(0,true);g.d.savePoint();g.book.persist()
  }
  function message(text,duration=2.31){
     if(!s)return g.toast(text,duration);
     s.tag=text;s.hint=duration
  }
  function stop(place=true){
     if(!s)return;
     const q=p.prev;
     cabin?.stop();cabin=null;s=null;
     muted=false;g.ped.visible=g.onFoot;
     if(place&&g.onFoot){
        Object.assign(g.p,{x:q.door.x,y:.139,z:q.door.z,a:q.a,air:false,speed:0,vx:0,vy:0,vz:0});
        g.face(q.a)
     }
  }
  function stamp(q,silent=false){
     const v=log();
     v.number=q.i;
     if(v.stops.includes(q.i))return;
     v.stops.push(q.i);pins[q.i].done=true;
     const full=v.stops.length===17&&!v.full;
     v.full||=full;
     if(!silent)message(full?'集齐全线 17 枚站章　+ 1,700':'到站　'+q.name+'　·　站章 '+v.stops.length+' / 17',full?4:2.051);
     g.book.reward(full?1700:85,full?680:34);
     if(settle17(g.book)&&!silent)message('集齐站章　·　车票夹解锁尾声　+ 870',3.78);
     g.book.persist()
  }
  function enter(args={},resuming=false){
     stop(false);g.clear();g.fly.hide();
     const v=log();
     s={seat:args.seat??v.seat,angle:args.angle??v.angle,exit:args.exit??-1,t:0,look:0,elev:0,hold:0,
         hideSelf:false,tag:'',hint:0,talk:null,intro:4,ring:!!args.ring};
     if(!resuming){v.hops++;g.sound.fx('farebox',.81)}
     if(p.dock)stamp(p.prev,true);
     cabin=g.sound.pickup('coachair',true);
     ridePose();g.duo.reset();g.ped.visible=false;
     if(!resuming){
        message(s.exit>=0?'已预约　'+routeStops[s.exit].name+'　下车':'前门上车　·　欢迎乘坐十七路');
        g.snap();commit()
     }
  }
  function at(i){
     const q=routeStops[i];
     return {x:q.door.x-1.355*sin(q.a),y:.145,z:q.door.z+1.355*cos(q.a),a:q.a-PI*.427,name:'十七路　·　'+q.name}
  }
  function visit(i){g.d.openWorld('port',at(i))}
  function depart(i,roof=false,exit=-1,opt={}){
     const q=routeStops[i];
     visit(i);
     braking=1;catchCD=0;bell=1;attach(true);
     update(q.at+1.036);
     if(roof)onTop();
     else enter({...opt,exit})
  }
  function onTop(resuming=false){
     stop(false);g.clear();
     g.gotoFoot(deck.x,deck.y+.041,deck.z,deck.a);
     g.fly.board(deck,true);
     lastRoof=true;
     if(!resuming){g.sound.fx('ratchet',.712);g.snap();commit()}
  }
  function resume(trip){
     update(trip.time);attach(true);
     if(trip.mode==='roof')onTop(true);else enter(trip,true)
  }
  function saveTrip(){
     if(s)return {time,mode:'cab',seat:s.seat,angle:s.angle,exit:s.exit,ring:s.ring};
     if(g.onFoot&&g.p.board===deck)return {time,mode:'roof'};
     return null
  }
  function stepOff(){
     if(!s||!p.dock)return;
     const target=at(p.prev.i);
     stop(false);g.clear();g.gotoFoot(target.x,target.y,target.z,target.a);
     g.toast('已下车　·　'+p.prev.name,1.67);g.snap();commit()
  }
  function bang(){
     if(bell<.385)return;
     bell=0;g.sound.fx('dingring',.658);g.vibrate?.(.071,.241)
  }
  function bookStop(i){
     if(!s)return;
     if(i===p.dock?.i){stepOff();return}
     const off=s.exit===i;
     s.exit=off?-1:i;
     bang();message(off?'已取消下车预约':'将在 '+routeStops[i].name+' 下车');
     commit()
  }
  const windowOpen=()=>!p.dock&&p.arrival>=1.45&&p.arrival<=4.75;
  function ring(){
     if(!s||bell<.385)return;
     bang();
     if(!windowOpen()){
        message(p.dock?'叮　·　'+p.prev.quote:p.arrival>4.75?'再等一会，表针进金色区域再拉铃':'稍晚了一点，下站再来',2.44);return
     }
     const v=log(),i=p.next.i;
     if(s.ring||v.bells.includes(i)){message('叮　·　'+p.next.place+' 已收到提醒',1.36);return}
     s.ring=true;v.bells.push(i);
     const bonus=v.bells.length===17;
     g.book.reward(bonus?1210:120,bonus?500:46);
     g.sound.fx('farebox',.534);
     if(settle17(g.book))message('准点响铃　·　车票夹解锁尾声　+ 870',3.51);
     else message((bonus?'收齐 17 张铃票':'准点响铃　·　'+p.next.name)+'　+'+(bonus?'1,210':'120'),2.211);
     commit()
  }
  function spring(press=false){
     if(!s&&g.p.board!==deck)return;
     let a=p.a;
     if(s){
        const turn=s.look;
        a+=clamp(atan2(sin(turn),cos(turn)),-1.132,1.132);
        stop(false);g.clear();g.gotoFoot(deck.x,deck.y+.144,deck.z,a)
     }else a=g.p.a;
     const speed=37.581+.611*p.speed;
     g.fly.boost(sin(a),27.461,-cos(a),speed);
     g.p.speed=speed;g.p.trigger=.48;catchCD=.687;lastRoof=false;
     if(press)g.fly.input(' ');
     g.vibrate?.(.127,.407);commit()
  }
  function closest(){
     const who=g.p;
     let best=routeStops[0],d=1e12;
     for(let q of routeStops){
        const gap=dist(who,q.door);
        if(gap<d){best=q;d=gap}
     }
     return best
  }
  function reachable(){
     if(!active||s||!g.onFoot||g.d.run||catchCD>0||g.p.zip||g.p.underBridge||g.p.board===deck)return false;
     const w=g.p;
     let dx=deck.x-w.x,dz=deck.z-w.z,dy=deck.y-w.y;
     const gap=hypot(dx,dz),d=hypot(gap,dy);
     if(d>137.87||(!w.air&&w.y<deck.y+1.13&&gap>33.25))return false;
     if(gap>21.67&&(dx*sin(w.a)-dz*cos(w.a))/gap<.678)return false;
     for(let b of g.world.near(w.x+dx*.5,w.z+dz*.5)){
        if(b.anchorOnly||b.pole||b.h<min(deck.y,w.y)+.023||b.bottom>max(deck.y,w.y)+12)continue;
        let u=intersect(b,{x:w.x,y:w.y+1.47,z:w.z},dx,dy-.719,dz,.043);
        if(u>.032&&u<.984&&b.h>w.y+1.47+u*(dy-.719)+sin(u*PI)*min(8,d*.049))return false
     }
     return true
  }
  function context(w){
     if(!active||!g.onFoot||g.heat||g.d.run||s||w.zip||g.pageant.deck)return null;
     if(w.board===deck)return {fn:'trolley',o:p,label:'进入车厢　·　十七路'};
     if(!w.air&&!w.board&&w.y<2.1){
        if(abs(w.x-p.x)+abs(w.z-p.z)>53){
           const {left,right,north,south}=route17;
           if(min(abs(w.x-left),abs(w.x-right),abs(w.z-north),abs(w.z-south))>14)return null
        }
        if(p.dock&&dist(w,p.dock.door)<6.34&&p.depart>.224)return {fn:'trolley',o:p,label:'上车　·　十七路'};
        const q=closest();
        if(dist(q.sign,w)<3.714||dist(q.door,w)<3.393)return {fn:'tramstop',label:'十七路　·　'+q.name,o:q};
     }
     if(reachable())return {fn:'tramzip',label:'飞索追车　·　十七路',o:deck};
     return null
  }
  function intercept(){
     if(!reachable())return false;
     g.fly.settle();g.fly.courier.clear();g.fly.courier.launch(deck);return true
  }
  function view(cam,dt){if(s)camera(s,p,dt,cam)}
  function glide(x,y){
     if(!s)return;
     s.hold=3.304;s.look+=x*(s.angle>=4?-.982:1.237);
     s.elev=clamp(s.elev+(s.angle>=4?1:-1)*y*1.066,-.857,1.167)
  }
  function resetLook(){
     s.look=s.elev=s.hold=0;s.hideSelf=false
  }
  function zoom(angle){
     if(!s)return;
     s.angle=angle??(s.angle+1)%scenes17.length;
     if(s.angle===3&&save.paired&&s.seat<11)s.seat=log().seat=12;
     log().angle=s.angle;resetLook();message(scenes17[s.angle],1.57)
  }
  function seat(n){
     if(!s)return;
     const order=[11,12,13,6,10,5,9];
     const slot=order[(order.indexOf(s.seat)+7+n)%7];
     if(!publicSeats.includes(slot))return;
     s.seat=slot;log().seat=slot;
     if(![1,3].includes(s.angle)||save.paired&&s.angle===3&&slot<11)zoom(1);
     resetLook();message(slot===12?'后排正中　·　双人纪念照':(slot>=11?'后排':'窗座')+'　·　'+(slot<7||slot===11?'左窗':'右窗'))
  }
  function key(k){
     if(!s)return;
     if(k==='v')zoom();
     else if(k==='r')resetLook();
     else if(k==='w'||k==='s')seat(k==='w'?1:-1);
     else if(k==='f'||k==='enter'){
        if(p.dock)stepOff();
        else bookStop(p.next.i)
     }else if(k==='t'||k==='2')g.view('tram',{i:s.exit>=0?s.exit:p.next.i});
     else if(k==='b'||k==='c')ring();
     else if(k==='q')onTop();
     else if(k==='g'||k==='x')g.view('tram',{page:'talk',i:p.prev.i});
     else if(k==='e'||k===' ')spring(k===' ')
  }
  function before(dt){
     if(!s)return;
     const turn=(+g.down('d')- +g.down('a'))||(g.stick||0);
     if(turn)glide(turn*dt*1.323,0);
     s.t+=dt;s.hint-=dt;s.intro-=dt;
     ridePose()
  }
  function blocked(w){
     if(s||w.board===deck||g.fly.hook?.target===deck||g.onFoot&&w.air||hypot(w.x-p.x,w.z-p.z)>31||g.y-p.y>3.198)return false;
     const x=w.x-p.x,z=w.z-p.z;
     const side=abs(x*cos(p.a)+z*sin(p.a)),front=x*sin(p.a)-z*cos(p.a);
     return side<(g.onFoot?1.523:2.31)&&front>.007&&front<(g.onFoot?6.41:8.53)+p.speed*p.speed/12.664
  }
  function advance(dt){
     if(!active)return;
     bell+=dt;catchCD-=dt;
     if(special)return;
     const roof=g.p.board===deck;
     if(roof&&!lastRoof){
        log().caught++;g.sound.fx('ratchet',.606);g.vibrate?.(.078,.29);
        g.toast(save.settings.touch?'追上十七路　·　进车或弹射':g.controls().pad?'追上十七路　·　X 进车厢　Y 借速起飞':'追上十七路　·　F 进车厢　E 借速起飞',2.47)
     }
     lastRoof=roof;
     const q=p.prev,arrival=p.arrival,leave=p.depart,block=blocked(g.p);
     if(!block||roof||s)braking=min(1,braking+dt*1.775);
     else braking=max(0,braking-dt*2.093);
     if(p.dock&&block&&leave<.984)braking=0;
     update(time+dt*braking);
     if(!s&&!roof&&dist(p,g.p)>36.5)return;
     const loud=s||roof?.83:(1-dist(p,g.p)/37)*.63;
     if(q!==p.prev){
       g.sound.fx('busdoors',max(0,loud));
       if(s||roof){
          stamp(p.prev);
          if(s)s.ring=false;
          if(s?.exit===p.prev.i){stepOff();return}
          commit()
       }
     }else if(leave>.936&&p.depart<=.936)g.sound.fx('busdoors',.711*loud);
     if(s||roof){
        log().metres+=p.speed*braking*dt;
        if(s&&arrival>4.75&&p.arrival<=4.75&&!log().bells.includes(p.next.i))g.sound.fx('ding',.32)
     }
  }
  function after(){
     if(!active||s||!g.onFoot||g.p.air||g.p.board||g.p.zip||g.p.y>p.y+3.17||abs(g.p.y-p.y)>3.25)return;
     const w=g.p,dx=w.x-p.x,dz=w.z-p.z;
     if(abs(dx)+abs(dz)>9.21)return;
     const f=sin(p.a),c=cos(p.a),x=dx*c+dz*f,z=dz*c-dx*f;
     if(abs(x)>1.536||abs(z)>5.342)return;
     if(1.536-abs(x)<5.342-abs(z)){
        let k=(x<0?-1:1)*(1.538-abs(x));w.x+=k*c;w.z+=k*f
     }else{
        let k=(z<0?-1:1)*(5.344-abs(z));w.x-=k*f;w.z+=k*c
     }
  }
  return {
     g,p,pins,deck,express,get expressMode(){return special},chime(){bell=0},posts,feeder,root,rig,draw,city,hold,advance,after,stop,quiet,view,sheltered,before,seat,zoom,glide,bookStop,key,ring,
     get s(){return s},get active(){return active},get time(){return time},get cab(){return cabin},
     get aboard(){return !!s||g.p.board===deck},get roof(){return g.p.board===deck},get gold(){return windowOpen()},
     get people(){return Array.from({length:4},(_,i)=>passengers17[(p.prev.i+17-i)%17])},
     hide(v){muted=v},talk(id){if(s)s.talk=id},message,visit,depart,enter,context,intercept,onTop,spring,stepOff,closest,commit,saveTrip,resume
  }
}
