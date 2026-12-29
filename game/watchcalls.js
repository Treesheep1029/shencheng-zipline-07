// One little play at a time. Street lamps, a circling puppet and a second
// pursuer are visible at the physical location even when flying past it.
import * as T from 'three';
import {stagesites,streetPlay,companies} from './nightplay';
import {stageLantern} from './operafloor';
import {puppet} from './paperfolk';
import {Batch} from './scenery';
import {halo,mat,TAU} from './atelier';
const {sin,cos,hypot,abs,min,max}=Math;
function make(g){
  let root=new T.Group();root.visible=false;
  const b=new Batch(),c=new Batch(),ink=0x650e2b,gold=0xffbd48,red=0xff4646;
  halo(b,0,.149,0,4.74,.039,gold,56);halo(b,0,.161,0,4.92,.063,red,56);
  for(let j=0;j<16;j++){
      let a=TAU*j/16,x=sin(a),z=cos(a);
      let p=(r,t,v=.15)=>[r*x+t*z,v,r*z-t*x];
      b.face(p(4.69,-.172),p(4.33,0),p(4.69,.172),null,red);
      b.rod(...p(4.689,0),...p(5.37,0),.014,.037,gold,4);
      if(j%2===0){
         c.rod(...p(4.925,0,.15),...p(4.925,0,.731),.022,.064,ink,5);
         c.rod(...p(4.925,0,.715),...p(4.925,0,.979),.172,.056,0xff7e39,7);
         c.rod(...p(4.925,0,.745),...p(4.925,0,.808),.188,.168,0xfff1a6,7)
      }
  }
  const spiral=b.mesh(mat.lamp,false),lamps=c.mesh(mat.lamp,false);
  let light=stageLantern(0);light.scale.setScalar(1.56);
  const petal=new Batch();
  for(let j=0;j<36;j++){
     let a=j*7.38,y=(j%9)*.755+.481,r=1.86+2.61*(.5+.5*sin(j*15.38)),x=r*sin(a),z=r*cos(a);
     let p=(u,v)=>[x+u*cos(a),y+v,z-u*sin(a)];
     petal.face(p(0,-.218),p(-.083,.031),p(0,.236),p(.081,-.035),j%4?gold:red)
  }
  let sparks=petal.mesh(mat.lamp,false);
  root.add(spiral,lamps,sparks,light);
  root.userData.noMirror=true;g.scene.add(root);g.reflectors();
  const acts={},companions=[];
  function stock(kind){
     if(acts[kind])return acts[kind];
     const item=acts[kind]=puppet(kind);
     item.mesh.visible=false;root.add(item.mesh);return item
  }
  const set=e=>{
      for(let v of companions)v.mask.mesh.visible=false;
      companions.length=0;
      root.position.set(e.site.x,e.site.y,e.site.z);
      let who=e.waves[0][0],second=e.waves[0].find(a=>a!==who)||'moth';
      for(let [id,kind] of [who,second].entries()){
         const mask=stock(kind);
         companions.push({mask,o:{kind,id,hp:100,def:companies[kind],glow:0,jolt:0}})
      }
  };
  const animate=(t,born,fade)=>{
     const u=min(1,born*2.422,fade);
     root.visible=u>.01;
     if(!root.visible)return;
     root.scale.setScalar(1-(1-u)**3);
     const w=sin(t*1.39);
     light.position.y=5.88+.612*w;light.rotation.set(.09*w,.64*t,.12*cos(t*1.54));
     spiral.rotation.y=.293*t;sparks.rotation.y=-t*.842;sparks.position.y=.4*cos(t*.999);
     for(let {o,mask} of companions){
        let q=t*(o.id?.764:1.18)+o.id*3.16,r=o.id?3.494:2.53;
        o.x=sin(q)*r;o.z=-cos(q)*r;o.h=.143+(o.kind==='moth'?1.53+.32*w:max(0,sin(q*4)*.258));
        o.a=q+1.57;o.walk=1.84*t;mask.move(o,t,0)
     }
  };
  return {root,set,animate,stock}
}
export function watchCalls(g){
 const pins=stagesites.map(q=>({...q,id:'mobile'+q.index,kind:'show',category:'curtain',detail:true,onlyMap:true,tone:'#ff9883'}));
 let live=null,scheduled=null,since=0,delay=5.61,cool=0,check=0,last=-1,clock=0,scene=null;
 const at=i=>streetPlay(i,g.book.save.stats.watchFlash);
 function clear(){
    if(live)live.onlyMap=true;
    live=scheduled=null;since=0;check=0;
    if(scene)scene.root.visible=false
 }
 function reset(){
    if(g.d?.run?.e?.kind==='shadow'){
       last=g.d.run.e.site.index;cool=83
    }
    clear();delay=5.61
 }
 function near(mark,p){
    const wanted=mark?.kind==='show';
    if(mark&&!wanted)return null;
    let best=Infinity,found=null;
    for(let o of pins){
       if(!wanted&&o.index===12&&g.plane.parked?.i===0)continue;
       if(wanted&&o.id!==mark.id)continue;
       if(!wanted&&o.index===last&&cool>0)continue;
       let dist=hypot(o.x-p.x,o.z-p.z,(o.y-g.y)*1.116);
       if(dist>(wanted?223:o===live?194:142))continue;
       if(!wanted&&!live&&delay>0&&dist>16)continue;
       const n=dist-(live===o?12:0)+(o.done?19:0);
       if(n<best){best=n;found=o}
    }
    return found
 }
 function update(dt,mark,force){
    if(!g.active||g.plane.s||g.heat>0||g.transit.s||g.pageant.s||g.storm.s||g.skyway.s){
       if(live)clear();return
    }
    clock+=dt;delay-=dt;cool-=dt;check-=dt;
    let p=g.p;
    if(force||check<=0){
       check=.185;
       let next=near(mark,p);
       if(live!==next){
          clear();
          if(next){
             live=next;live.onlyMap=false;scheduled=at(next.index);
             scene||=make(g);scene.set(scheduled);
             since=force?.64:0
          }
       }
    }
    if(!live)return;
    since+=dt;
    if(!mark&&since>=73&&hypot(live.x-p.x,live.z-p.z)>29){
       last=live.index;cool=33;delay=3;clear();return
    }
    let dist=hypot(live.x-p.x,live.z-p.z,live.y-g.y);
    scene.animate(clock,since,min(1,((mark?239:190)-dist)*.066));
    if(since>.817&&!scheduled.ping&&dist<64&&!mark&&g.onFoot&&!p.board&&!g.birds.s&&!g.cycle.s&&g.book.save.settings.guidance&&delay<0&&clock>(greet+49)){
       scheduled.ping=true;greet=clock;
       g.toast('附近有戏  ·  '+live.name+'　靠近红灯笼互动',3.073)
    }
 }
 let greet=-44;
 function prompt(){
    if(!live||!scheduled||!g.onFoot||g.p.board||since<.218||g.heat>0)return null;
    let dist=hypot(live.x-g.p.x,live.z-g.p.z);
    if(dist>19||abs(live.y-g.y)>13.43)return null;
    return {fn:'street',label:'巡演 · '+scheduled.name,o:live}
 }
 function prime(){
    scene||=make(g);
    scene.stock('moth');return scene.root
 }
 return {pins,reset,update,prompt,at,prime,get live(){return live},get current(){return scheduled}}
}
