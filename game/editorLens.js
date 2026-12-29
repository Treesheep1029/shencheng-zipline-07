import {titleShot} from './cover07';
import {menuHour,studioLines} from './edition';
import {borrowCity} from './tracking';
import {photoBooth} from './preview';
import {person} from './people';
import {catalog,paints} from './motors';
import {serial} from './serial';
import {secondsOf} from './dubbing';

const backlot=new WeakMap();
export function editorLens(g,view,model,missing){
  let props=backlot.get(g);
  if(!props){props={booth:photoBooth(g),actors:[]};backlot.set(g,props)}
  const {cam,weather,renderer,sound}=g,{booth,actors}=props;
  const frame=renderer.domElement,ctx=view.getContext('2d',{alpha:false});
  const soft=g.book.save.settings.soften;
  let page=-1,index=-1,studio=null,restore=null,actor=null,start=null;
  let config,age=0,due=0,dirty=false,turn='',hold=false,heard=false,alive=true;
  let remembered={};
  const mode=n=>n>=0&&n<2?0:n;
  function refresh(o,n,id,pose){
    config=o;dirty=true;
    if(mode(n)!==mode(page)||pose!==turn){
       clear();page=n;turn=pose;index=-1;age=0;
       view.hidden=n===2||n===3||n===5;model.hidden=n!==2&&n!==3;missing.hidden=true;
       if(n===4)studio=serial(g)
    }
    page=n;
    if(n<2){
       if(!restore){
          start={wrist:cam.userData.wrist,order:cam.rotation.order,peal:g.U.fPeal.value};
          restore=borrowCity(g)
       }
       if(actor)actor.visible=false;
       if(!actors[o.lead]){
          let a=actors[o.lead]=person(0,o.lead);
          a.visible=false;g.scene.add(a);g.reflectors()
       }
       actor=actors[o.lead];
       weather.season=o.season;weather.quick(menuHour(o),o.weather/100);weather.damp=.42+.52*weather.rain
    }else if(n===2||n===3){
       const car=n===2&&pose==='car',id=car?o.car:0;
       const col=car?paints[o.paint]?.[1]??catalog[id].paint:0x58cfea;
       const stamp=[car,id,col,o.lead,pose].join('.');
       if(stamp!==remembered.cache){
          const ok=booth.mount(model,{avatar:!car,id,lead:o.lead,col,accent:col,wrap:car&&id===0?1:0,glide:n===3,spin:true});
          missing.hidden=ok;remembered.cache=stamp
       }
    }else if(n===4&&id!==index){
       stop();index=id;age=.35;hold=true
    }
  }
  function stop(){
     if(heard)sound.stopVoice('archive');
     heard=false
  }
  function play(){
     if(!studio)return false;
     stop();hold=false;age=0;dirty=true;
     const line=studioLines[index];
     const clip=config.voices[index];
     if(clip||!config.words[index])heard=!!sound.speak(line.text,line.role,'archive',0,clip||null);
     return heard
  }
  function clear(){
     stop();
     if(actor)actor.visible=false;
     if(studio){studio.close();studio=null}
     if(restore){
        restore();restore=null;cam.userData.wrist=start.wrist;if(cam.rotation.order!==start.order)cam.rotation.reorder(start.order);
        g.U.fPeal.value=start.peal
     }
     if(page===2||page===3)booth.detach();
     remembered={}
  }
  function tick(dt){
     if(!alive)return true;
     if(page===2||page===3){booth.frame(dt);return true}
     if(page===5)return true;
     due+=dt;
     if(!dirty&&due<(page===4?.041:.067))return true;
     const box=view.getBoundingClientRect(),scale=Math.min(devicePixelRatio*1.17,1.6,1152/box.width);
     if(!box.width||!box.height)return true;
     const w=Math.round(box.width*scale),h=Math.round(box.height*scale);
     const size=view.width!==w||view.height!==h;
     if(size){view.width=w;view.height=h}
     if(!dirty&&!size&&(page===4?hold:soft))return true;
     dirty=false;
     age+=hold?0:Math.min(.117,due);
     due=0;
     if(page===4){
        const line=studioLines[index];
        const dub=config.voices[index]||null;
        const duration=dub?secondsOf(dub):config.words[index]?1.65+config.words[index].length*.136:line.duration;
        if(heard){
           if(sound.archivePlaying)age=duration*sound.archiveProgress;
           else{age=duration;heard=false}
        }
        if(age>=duration){age=duration;hold=true}
        const ratio=cam.aspect;
        try{
           studio.draw(index,age,age,{duration,dub,insert:false,frameAspect:w/h});
           ctx.drawImage(frame,0,0,w,h)
        }finally{cam.aspect=ratio;cam.updateProjectionMatrix()}
     }else{
        const ratio=cam.aspect;
        try{
           cam.aspect=w/h;
           const t=age+3.5;
           titleShot(cam,actor,t,soft,config);
           const {x,z}=cam.position;g.world.motion(t,x,z);
           g.playback(t);ctx.drawImage(frame,0,0,w,h)
        }finally{cam.aspect=ratio;cam.updateProjectionMatrix()}
     }
     return true
  }
  return {refresh,tick,play,stop,hide(){alive=false;clear()},
          get playing(){return page===4&&!hold},
          angle(){if(studio){studio.angle=1-studio.angle;dirty=true}},
          turn(dir){booth.rotate(dir*.72)}}
}
