import {takebox} from './takebox';
import {secondUnit,exterior,insertAt} from './inserts';
import {serialProps} from './serialprops';
import * as T from 'three';
import {borrowCity} from './tracking';
import {repertory} from './castplay';
import {buildRoom} from './soundstage';
import {scripts} from './serialscore';
const {PI,min,max,sin,cos,atan}=Math;
const {smoothstep,clamp}=T.MathUtils;
const localEye=new T.Vector3();
function compose(cam,s,eye,t,secs,soft,angle){
    const [arc,distance,tall,side,lift=0,delta=0,push=0,roll=0,vertical=.364,blur=.51]=s.lens;
    const aspect=s.frameAspect||innerWidth/innerHeight,par=smoothstep(aspect,.431,1.53);
    const p=soft?.46:smoothstep(secs,-.394,s.duration+.573);
    const progress=p-.42,still=soft?0:sin(t*.761);
    let a=s.at[3]+arc+delta*progress+.017*still;
    let dist=distance*(1-push*progress);
    if(angle===1){dist*=1.232;a=s.at[3]+.033+.127*still}
    let high=lift+progress*(s.room===0?-.082:.11)+.0187*still;
    const h=max(tall*(angle===1?1.52:1)*(1+.056*(1-par)),.539/aspect);
    const size=h/(2*distance);
    const x=.5+(side-.5)*(.331+.669*par)*min(1,1.98/aspect);
    const y=vertical+(1-par)*.007-max(0,(aspect-2))*.023;
    cam.aspect=aspect;
    cam.position.set(s.at[0]-sin(a)*dist,eye.y+high,s.at[2]-cos(a)*dist);
    cam.lookAt(eye);
    cam.rotateX(atan((y-.5)*2*size));
    cam.rotateY(atan((x-.5)*2*size*aspect));
    cam.rotateZ(roll+.007*still);
    cam.fov=360/PI*atan(size);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    return [cam.position.distanceTo(eye),blur]
}
// Each player gets an independent theatre clock, an isolated skinned cast and
// two lazy interiors. A view never writes to the quest or traffic simulation.
export function serial(g){
 const {cam,visual}=g;
 const rack=repertory(g),stages=[],props=serialProps(),unit=secondUnit(g);
 const from=new T.Vector3(),aim=new T.Vector3();
 let cut=null,deck=null;
 let sizeX=-1,sizeY=-1;
 let restore=null,previous=null,room=null,view=null,angle=0,frame=null,dropped=false;
 function interior(id){
    if(stages[id])return stages[id];
    const set=stages[id]=buildRoom(g,id);
    set.hero.root.visible=set.host.root.visible=false;
    return set
 }
 function stage(s){
    if(previous===s.room)return;
    previous=s.room;
    if(s.room===2){
       if(!restore)restore=borrowCity(g);
       room=null
    }else{
       restore?.();restore=null;
       room=interior(s.room)
    }
 }
 function draw(id,seconds,life=seconds,force=null){
    if(dropped)return;
    sizeX=innerWidth;sizeY=innerHeight;
    const v=scripts[id];if(!v)return;
    const s=force?{...v,...force}:v;
    const quiet=g.book.save.settings.soften,secs=clamp(seconds,0,s.duration),t=quiet?.728:life;
    const take={...s,t,secs,moving:!quiet};
    const insert=force?.insert??insertAt(take,angle);
    let alt=insert?.kind;
    unit.clear();
    if(view?.id!==id||cut!==alt){rack.hide();props.hide()}
    view=s;cut=alt;
    if(alt&&exterior(alt)){
       stage({room:2});
       if(unit.city(insert,take)){
          if(DEBUG)frame={eye:[0,0,0],lip:[0,0,0,0],camera:cam.position.toArray(),id,cut:alt,age:t};
          return frame
       }
    }
    stage(s);
    const who=rack.get(s.role);
    const scene=room?.room||g.scene,eye=who.play(scene,s.at,take,s.action);
    const item=props.set(who,take,scene);
    if(force?.face)who.face.lip.fromArray(force.face);
    const lens=room?.cam||cam;
    let focal;
    if(alt==='prop'&&item)focal=unit.detail(lens,insert,item,take);
    else if(alt==='archive'){
       let u=insert.e;
       if(!deck){
          deck=takebox();room.room.add(deck.root);deck.root.position.set(-2.956,.437,1.584);deck.root.rotation.y=1.641
       }
       deck.draw(t,who.face.lip.x);
       aim.set(-2.956,.569,1.614);from.set(-2.553+.113*u,1.047+.154*u,1.469+.247*u);
       focal=unit.focus(lens,from,aim,.463-u*.109,.087-u*.11,.347,.441,.043,1.3)
    }else if(alt==='soft'){
       from.set(-.27+.284*insert.e,1.339,-1.48);aim.copy(eye);
       focal=unit.focus(lens,from,aim,.526,.016,.602,.402,.065,.882)
    }else if(alt==='duet'){
       const other=rack.get(1-s.role),p=scripts[id===46?45:46];
       other.play(scene,p.at,take,{gesture:'stand',mood:.41,yaw:id===45?1.02:-.943,pitch:.012,turn:id===45?-.211:.293});
       aim.copy(eye).lerp(other.spot,.5);
       let k=insert.e,portrait=innerWidth/innerHeight<.861;
       from.copy(aim);from.x+=1.496+.537*k;from.y+=-.224+.091*k;from.z+=portrait?(id===46?1.012:-1.392):-.559+k*.861;
       focal=unit.focus(lens,from,aim,1.187+.386*k,-.023,.311,.359,0,1.117)
    }else focal=compose(lens,s,eye,t,secs,quiet,angle);
    const [focus,blur]=focal;
    if(room){
       room.update(t+11,.016);room.render(focus,blur)
    }else{
       g.weather.quick(s.id===46?4.94:s.stage.hour,s.chapter===7?.026:s.stage.rain*.42);
       g.world.motion(11+t,cam.position.x,cam.position.z);
       visual.focus=focus;visual.aperture=blur*.73;
       g.playback(11+t)
    }
    if(DEBUG){
       localEye.copy(eye).project(lens);
       frame={cut:alt,item:item?.position.toArray(),eye:localEye.toArray(),world:eye.toArray(),camera:lens.position.toArray(),lip:who.face.lip.toArray(),gaze:who.face.gaze.toArray(),focus,blur,at:s.at,id,age:t}
    }
    return frame
 }
 function close(){
    if(dropped)return;
    dropped=true;rack.hide();props.close();unit.close();deck?.clean();restore?.();
    for(let r of stages)r?.dispose();
    stages.length=0;g.tweaked()
 }
 return {draw,close,byId:id=>scripts[id],get changed(){return sizeX!==innerWidth||sizeY!==innerHeight},get angle(){return angle},set angle(n){angle=n},get frame(){return frame}}
}
