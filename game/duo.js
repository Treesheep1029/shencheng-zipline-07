import * as T from 'three';
import {person} from './people';
import {tether,themes} from './wings';
import {stagePilot} from './pace';
import {formation} from './formation';
import {cast} from './story';

const follow=['vx','vy','vz','air','gliding','zip','hooked','burst','sweet','shot','hurdle','dive','climbing','landing','launchFlash','handTarget','fork','swivel','pounce'];
export function duet(g){
  const save=g.book.save,root=new T.Group(),path=formation(g.world,g.parking);
  g.scene.add(root);root.visible=false;
  let actor,body,cables,staged=false,beat=0,next=0,blink=0,muted=false;
  const inStory=()=>!!(g.d?.run?.story||g.d?.run?.e.jobs[0]?.kind==='drill');
  const allowed=()=>g.active&&save.paired&&!g.d.run&&g.onFoot&&(!g.p.board||g.p.board.kind==='skyfish')&&!g.plane.s&&!g.transit.s&&!g.tram.s&&!g.skyway.s&&!g.pageant.deck&&!g.birds.s&&!g.cycle.s&&!g.storm.s&&!g.theatre.s;
  function outfit(a,id,i){
    const u=a.userData;
    u.become(id,save.wardrobe.worn[id]);
    if(u.uniform!==i){u.paint(themes[i]||themes[0]);u.uniform=i}
  }
  function rider(a){outfit(a,g.ped.userData.role,save.theme)}
  function sync(current=false){
    const id=current?g.ped.userData.role:inStory()?0:save.lead;
    g.ped.userData.become(id,save.wardrobe.worn[id]);
    if(actor)outfit(actor,1-id,0);
    if(g.car?.mesh?.userData.rider)rider(g.car.mesh.userData.rider);
    g.tweaked()
  }
  function reset(){
    if(staged)cables.reset();
    root.visible=staged=false;path.reset();beat=next=blink=0
  }
  function sign(id,paired){
    save.lead=id===1?1:0;save.paired=!!paired;
    if(!g.d.run)sync();
    if(!allowed())reset();
    if(!g.book.persist())g.book.mark()
  }
  function swap(){
    if(!g.active||g.panel)return;
    if(g.d.run){g.toast(inStory()?'剧情结束后可以换班':'完成本场挑战后可以换班');return}
    if(next>0)return;
    if(g.onFoot&&g.p.air&&staged)save.stats.duetSwaps++;
    sign(1-save.lead,save.paired);
    next=.38;beat=1;
    if(g.onFoot&&!g.p.board&&!g.plane.s&&!g.transit.s&&!g.tram.s){
       if(!save.settings.soften)g.burst(g.p.x,g.p.y+1.04,g.p.z,'story');
       g.vibrate(.08,.16)
    }
    g.sound.fx('pass',.413);g.toast(cast[save.lead].name+'　/　接班',1.26)
  }
  function update(dt){
    next=Math.max(0,next-dt);beat=Math.max(0,beat-dt*1.83);
    if(!allowed()){if(staged)reset();return}
    if(!actor){
       actor=person(0,1-save.lead);root.add(actor);
       body={mesh:actor};cables=tether(root,body,false);
       outfit(actor,1-save.lead,0)
    }
    if(actor.userData.role===save.lead)outfit(actor,1-save.lead,0);
    let p=g.p,q=path.place(p,dt,g.time,beat,g.yun?.s?g.fly.localWalls:null);
    if(q.first){cables.reset();blink=0}
    staged=true;
    blink=q.canStand?Math.max(0,blink-dt):.18;
    if(blink>0||!q.canStand){if(root.visible)cables.reset();root.visible=false;return}
    root.visible=!muted;
    for(let k of follow)body[k]=p[k];
    Object.assign(body,q);
    body.bank=(p.bank||0)*.8;
    body.trick=p.trick&&{...p.trick,dir:-p.trick.dir};
    if(dt>0&&root.visible){
       let length=dt*Math.abs(p.speed);
       save.stats.duet+=length;
       if(p.air)save.stats.duetAir+=length
    }
    stagePilot(actor,body,g.time+.57,dt)
  }
  function draw(dt){if(root.visible)cables.pose(body.handTarget,null,g.cam,g.time+.57,dt)}
  function mask(hide){muted=hide;root.visible=!!(staged&&!hide&&blink<=0&&body.canStand)}
  return {root,sync,swap,rider,update,draw,sign,reset,mask,inStory,get actor(){return actor},get p(){return body},
    get gap(){return path.gap},get spread(){return path.opening},get staged(){return staged},get beat(){return beat}}
}
