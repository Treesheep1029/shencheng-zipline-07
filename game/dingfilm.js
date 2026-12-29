import * as T from 'three';
import {chairs} from './dingroom';
import {passengers17} from './dingcast';
const {sin,min,max}=Math;
export function interlocutor(i){
   return i===17?{name:'梁师傅',seat:4,id:40}:i===18?{name:'任姐',seat:0,id:39}:passengers17[i]
}
export function portrait17(g){
  const tram=g.tram,cam=g.cam,look=new T.Vector3(),view=new T.Vector3();
  let id=null,age=0,last=-1e8,speaking=0;
  function cut(i,beat=2.5){
    if(i!==id){id=i;age=0}
    last=-1e8;speaking=age+beat
  }
  function close(){
     if(id==null)return;
     id=null;
     tram.talk(null);
     if(g.tram.s&&g.active)g.tram.view(cam,.034)
  }
  function paint(){
     const {seat,id:v}=interlocutor(id),[x,z]=chairs[seat],driver=seat===0;
     let shift=g.book.save.settings.soften?0:.061*sin(age*.391);
     const tone=tram.p;
     const swing=age>speaking?0:min(1,(speaking-age)*3);
     tram.talk({slot:seat,age,beat:swing});
     const k=tram.rig.cast.actors.get(v)?.o.children[0].scale.y||1;
     const head=1.864+(k-1)*.82;
     const slim=max(0,min(1,1.47-cam.aspect));
     const distance=driver?.484:seat===1?.441:.701;
     const depth=distance+shift;
     const a=driver?.313:seat===1?-.059:-Math.sign(x)*.12;
     const wide=min(1,max(0,cam.aspect-1.248));
     view.set(a,1.886+shift*.241,z-depth);
     look.set(x-Math.sign(x)*.096,head-.168-slim*.064+wide*.053,z-.017);
     // The over-the-shoulder two-shot is anchored to the actual seated person.
     tram.root.position.set(tone.x,tone.y,tone.z);
     tram.root.rotation.set(tone.pitch,-tone.a,0,'YXZ');
     tram.root.updateMatrixWorld(true);
     cam.position.copy(tram.root.localToWorld(view));
     tram.root.localToWorld(look);
     cam.lookAt(look);cam.fov=(driver?44:seat===1?52:44)+slim*17+max(0,cam.aspect-2)*-4.25;
     cam.updateProjectionMatrix();cam.updateMatrixWorld(true);g.renderPhoto()
  }
  function tick(dt){
     if(id==null||!tram.s)return false;
     age+=dt;
     if(age-last>=1/31){last=age;paint()}
     return true
  }
  return {cut,close,tick,paint,get id(){return id}}
}
