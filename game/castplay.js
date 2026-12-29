// Staging for the main serial. Keep the four actors separate from all world
// avatars so a conversation cannot rotate the hero or change a saved outfit.
import * as T from 'three';
import {orange} from './fashion';
import {person} from './people';
import {contactShadow} from './wardrobe';
import {speakingMaterial,expressionBeat} from './expressions';
const {max,sin,cos,sqrt}=Math;
const {smoothstep,clamp}=T.MathUtils;
const marks=new WeakMap();
export function repertory(g){
   if(!marks.has(g))marks.set(g,new Map());
   const players=marks.get(g);
   function get(role){
      if(!players.has(role))players.set(role,dress(role));
      return players.get(role)
   }
   function hide(){
      for(const a of players.values()){
         a.root.visible=false;
         a.root.removeFromParent()
      }
   }
   return {get,hide}
}
// Hand targets in the character's chest frame. The elbow can be directed
// away from the desk, the ear cups, and the control surface separately.
const down=new T.Vector3(0,-1,0),pole=new T.Vector3(),reach=new T.Vector3(),elbow=new T.Vector3(),aim=new T.Vector3();
const A=new T.Quaternion(),B=new T.Quaternion(),twist=new T.Quaternion();
function hands(actor){
  const {bones,arms}=actor.joints;
  return (i,target,hint,t=1,roll=0)=>{
     const [a,b]=arms[i],shoulder=bones[a],lower=bones[b];
     const upperLen=lower.position.length(),foreLen=.329;
     reach.fromArray(target).sub(shoulder.position);
     reach.y-=.975;
     let d=clamp(reach.length(),.109,upperLen+foreLen-.006);
     reach.normalize();pole.fromArray(hint);pole.addScaledVector(reach,-pole.dot(reach)).normalize();
     const x=(d*d+upperLen*upperLen-foreLen*foreLen)/(2*d);
     elbow.copy(reach).multiplyScalar(x).addScaledVector(pole,sqrt(max(0,upperLen*upperLen-x*x)));
     aim.copy(reach).multiplyScalar(d).sub(elbow).normalize();
     A.setFromUnitVectors(down,elbow.normalize());
     B.setFromUnitVectors(down,aim).multiply(twist.setFromAxisAngle(down,roll));
     shoulder.quaternion.slerp(A,t);lower.quaternion.slerp(A.invert().multiply(B),t)
  }
}
function dress(role){
   const courier=role<=1;
   const root=courier?person(0,role):person(role+18);
   const actor=root.userData,mesh=root.children[0],{bones,hip,head,spine,legs}=actor.joints;
   if(role===1)actor.paint(orange);
   const face=speakingMaterial(mesh,role),reach=hands(actor);
   const shade=actor.shade||contactShadow();
   if(!actor.shade)root.add(shade);
   shade.position.y=.018;
   const spot=new T.Vector3();
   const state=bones.map(b=>[b,b.rotation.order,b.position.clone()]);
   // Evaluate from a bind pose so rewatch, rapid line changes, and seeking
   // don't inherit the last seated pose or accumulate hand rotations.
   function play(scene,at,take,action){
      const {id,t,secs,duration,role:lead,moving=true}=take;
      const {gesture='stand',mood=0,yaw=0,pitch=0,lean=0,turn=0,roll=0,look=0,glance=0,rest=false}=action;
      const on=role===lead;
      const s=at;
      root.position.set(s[0],s[1],s[2]);root.rotation.set(0,s[3],0);
      root.visible=true;if(scene!==root.parent)scene.add(root);
      for(let [b,order,p] of state){b.position.copy(p);b.rotation.set(0,0,0,order)}
      let q=t+role*1.93,inflect=max(0,sin(secs*3.17+.64));
      const seated=['desk','monitor','confide','ear','read','handset','side','touch','mix','past','old','tape','dawn'].includes(gesture);
      const u=clamp(secs/(duration||1),0,1);
      const offset=smoothstep(u,.134,.562),release=smoothstep(u,.694,.978);
      const shift=offset*(1-release*.38);
      const breath=sin(q*2.23),sway=sin(q*1.36+1.18),wave=sin(q*2.58+.8),speech=sin(secs*3.74);
      const command=max(0,cos(q*1.621-.6)),pulse=on?1:.27;
      const gaze=turn*shift;
      const talk=expressionBeat(face,role,id,t,secs,duration,mood,on,look+gaze,glance*shift,take.dub);
      const nod=moving?(.018*speech-.054*inflect+.041*talk)*pulse:0;
      if(rest)face.lip.w=max(face.lip.w,smoothstep(u,.39,.46)*(1-smoothstep(u,.646,.699)));
      if(courier&&!seated&&['fold','call','salute','far','overShoulder','turn','wing'].includes(gesture))actor.pose(gesture,q);
      else actor.walk(0,0,q);
      shade.visible=!seated;
      if(seated){
         bones[hip].position.set(0,.552/mesh.scale.y,.014);
         bones[hip].rotation.set(-.037,0,0);
         for(let i=0;i<2;i++){
            let v=i?1:-1,[leg,shin,shoe]=legs[i];
            const incline=1.462+.016*v;
            bones[leg].rotation.set(incline,0,v*.077);
            bones[shin].rotation.set(-incline-.067-.126*v,0,0);
            bones[shoe].rotation.set(.09+.147*v,0,-v*.064)
         }
         const pitchBase=-.122+lean;
         bones[spine].rotation.set(pitchBase+.012*breath+.017*command,pitchBase*.29+.036*sway+.152*turn*shift,.017*wave+roll*.27,'YXZ');
         reach(0,[-.232+.046*sway,1.346+.011*wave,-.491-.022*breath],[-.86,-1,.23],1,-.48);
         reach(1,[.066+.016*breath,1.344+.007*wave,-.453-.019*sway],[.69,-1,.27],1,.41);
         actor.grip?.(0,.134,.292,.23);actor.grip?.(1,.161,.188,-.326);
         const cover=1-smoothstep(u,.779,.986);
         if(['ear','monitor','old','dawn','touch'].includes(gesture)){
            const i=gesture==='old'||gesture==='monitor'||gesture==='dawn'?0:1,v=i?1:-1;
            const held=gesture==='touch'?.21+.79*smoothstep(u,.01,.279):gesture==='dawn'?.25+.75*cover:1;
            reach(i,[v*((role===3?.149:.172)+.006*wave),1.592+.009*sway,-.034],[v,-.243,-.92],held,.17*v);
            actor.grip?.(i,.093,.287,.36*v,.13)
         }else if(gesture==='confide'||gesture==='tape'){
            reach(1,[.048+.02*sway,1.394+.02*wave,-.187],[.829,-1,-.34],1,1.128);
            actor.grip?.(1,.35,.268,-.44,.17)
         }else if(gesture==='read'){
            reach(0,[-.141,1.357,-.285],[-1,-1,.018],1,-.547);
            reach(1,[.133,1.361,-.292],[1,-1,-.039],1,.624)
         }else if(gesture==='past'||gesture==='mix'){
            reach(0,[-.209-.063*inflect,1.364+.054*speech,-.453+.028*wave],[-1,-.91,-.23],.77,-1.87)
         }
         actor.scarf(q)
      }else{
         bones[spine].rotation.x+=lean+.014*wave;
         bones[spine].rotation.y+=.147*turn*shift+.025*sway;
         bones[spine].rotation.z+=roll*.274;
         if(gesture==='point'||gesture==='show'||gesture==='teach'||gesture==='prize'){
            reach(1,gesture==='prize'||id===25?[.223+.022*wave,1.41+.019*breath,-.308]:[.306+.045*sway,1.336+.115*inflect,-.425-.048*speech],[1,-1,.08],.978,2.329);
            actor.grip?.(1,id===25?.266:id===30?.63:gesture==='point'?'point':gesture==='prize'?.493:.186,.36,.13,.051);
            reach(0,[-.187,1.016,.024],[-.72,-.32,.76],1,-.45)
         }else if(gesture==='listen'||gesture==='switch'){
            reach(0,[-.149,1.611+.006*breath,-.012],[-.837,-.274,-1],1,-.158);
            actor.grip?.(0,.086,.17,-.265,-.16)
         }else if(gesture==='wait'||gesture==='wrist'||gesture==='token'){
            reach(0,[.022,1.348+.023*wave,-.334],[-1,-.53,-.26],1,-.49);
            reach(1,[.148,1.327+.013*speech,-.275],[.825,-1,-.327],.986,1.164);
            actor.grip?.(0,.46,.113,.318,.15);actor.grip?.(1,.32,.276,-.125)
         }else if(gesture==='heart'||gesture==='reply'){
            reach(1,[.035+.021*wave,1.337,-.179],[.83,-1,-.61],1,.913);
            actor.grip?.(1,.313,.235,.145,-.013)
         }
      }
      const neck=seated?.162:.039;
      bones[head].rotation.set(neck+pitch+glance*shift+.025*wave+nod,
         yaw+gaze+.025*sin(q*.913)+.02*inflect,roll+.022*breath-.019*speech*pulse,'YXZ');
      // Camera operators aim just above the bridge of the nose.
      root.updateMatrixWorld(true);
      spot.set(0,.112,-.111).applyMatrix4(bones[head].matrixWorld);
      return spot
   }
   return {root,mesh,actor,face,play,spot,role}
}
