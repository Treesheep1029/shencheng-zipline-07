import * as T from 'three';
import {person} from './people';
import {surface} from './topo';
const {PI,cos,sin,min,max,atan2,hypot}=Math,{smoothstep}=T.MathUtils;
const paints=[0xf7efd7,0xffbc45,0x41eecf,0xd1a3ff,0xff7345];
function token(type){
  const cv=document.createElement('canvas'),c=cv.getContext('2d');
  cv.width=256;cv.height=256;
  let tone='#'+paints[type].toString(16).padStart(6,'0');
  c.fillStyle=tone;c.beginPath();c.arc(128,122,102,0,2*PI);c.fill();
  c.fillStyle='#192336';c.lineWidth=5;c.beginPath();c.arc(128,122,95,0,2*PI);c.fill();
  c.textAlign='center';c.fillStyle=tone;c.font='900 111px sans-serif';
  c.fillText(['›','铃','跃','旋','送'][type],128,159);
  const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;
  return new T.SpriteMaterial({map:texture,alphaTest:.1,transparent:true,depthWrite:false})
}
export function roadshow(g){
 const root=new T.Group(),gates=new T.Group();g.scene.add(root);root.add(gates);
 let ribbons=[],post=new T.CylinderGeometry(.057,.064,2.18,9),cap=new T.CylinderGeometry(.113,.098,.173,10);
 const notes=paints.map((_,i)=>token(i)),colors=paints.map(color=>new T.MeshBasicMaterial({color}));
 const white=new T.MeshBasicMaterial({color:0xfff8d7}),blue=new T.MeshBasicMaterial({color:0x182239});
 const floor=new T.TorusGeometry(5.58,.057,4,52);
 for(let i=0;i<3;i++){
    let r=new T.Group();gates.add(r);
    const center=new T.Mesh(floor,white);center.rotation.x=PI/2;center.position.y=.102;r.add(center);
    const bars=[],tags=[];
    for(let side of [-1,1]){
       const x=side*5.51;
       let o=new T.Mesh(post,white);r.add(o);o.position.set(x,1.15,0);bars.push(o);
       for(let k=0;k<4;k++){
          let t=new T.Mesh(cap,k%2?blue:white);r.add(t);t.position.set(x,.21+k*.243,0)
       }
       let v=new T.Sprite(notes[0]);r.add(v);v.position.set(x,2.74,0);tags.push(v)
    }
    ribbons.push({r,bars,tags,center})
 }
 const cast=new Map(),signs=new Map();let board;
 const boardMat=new T.MeshPhongMaterial({color:0x285554});
 function streetPost(job){
    const obj=new T.Group();root.add(obj);
    const cv=document.createElement('canvas');cv.width=512;cv.height=288;let c=cv.getContext('2d');
    let col=['#187777','#453149','#266349'][job.index];
    c.fillStyle=col;c.fillRect(0,0,512,288);
    c.strokeStyle='#ffecc1';c.lineWidth=6;c.strokeRect(12,12,488,264);
    c.fillStyle='#fff1c9';c.textAlign='center';
    c.font='900 82px sans-serif';c.fillText(job.dest,256,134,442);
    c.fillStyle='#e4f1da';c.fillRect(34,167,444,3);
    c.font='bold 32px sans-serif';c.fillText(['N 7   ·   23:30 — 05:00','B U N D   /   0 7','申 城 邮 政　·　07'][job.index],256,229);
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
    let face=new T.Mesh(new T.BoxGeometry(1.69,.94,.024),new T.MeshBasicMaterial({map:tex}));
    face.position.y=2.035;obj.add(face);
    for(let x of [-.74,.74]){
       let pole=new T.Mesh(new T.CylinderGeometry(.035,.045,2.04,9),boardMat);
       pole.position.set(x,1.02,0);pole.castShadow=true;obj.add(pole)
    }
    return obj
 }
 const box=new T.Group();root.add(box);
 for(let j=0;j<3;j++){
    let food=new T.Mesh(new T.BoxGeometry(.127,.246,.189),new T.MeshPhongMaterial({color:0xffcf83}));
    food.position.x=(j-1)*.121;food.rotation.z=-(j-1)*.113;box.add(food);
    let band=new T.Mesh(new T.BoxGeometry(.131,.069,.192),new T.MeshPhongMaterial({color:0xdd4224}));
    food.add(band);band.position.y=.018;
 }
 const startPos=new T.Vector3(),endPos=new T.Vector3();
 let personOnDuty,step,j,dest;
 function start(job,o){
    hide();j=job;step=o;root.visible=gates.visible=true;
    box.visible=false;
    if(j.order){
      if(!signs.has(j.index))signs.set(j.index,streetPost(j));
      board=signs.get(j.index);board.visible=true;
      let idx=j.avatar||7;
      if(!cast.has(idx)){
          let guy=person(idx);guy.userData.level(true);
          root.add(guy);cast.set(idx,guy)
      }
      personOnDuty=cast.get(idx);personOnDuty.visible=true;
      const last=o.points.at(-1),prev=o.points.at(-2),a=atan2(last.x-prev.x,prev.z-last.z);
      const side=j.index===2?1:-1;
      dest=new T.Vector3(last.x+side*2.69,.11,last.z-.71*(j.index===1?-1:1));
      board.position.set(last.x+side*3.4,.064,last.z+1.57*(j.index===1?-1:1));board.rotation.y=-side*1.88;
      personOnDuty.position.copy(dest);personOnDuty.userData.walk(0,0,g.time)
    }
 }
 function draw(s,art){
    let p=g.p,t=g.time;
    gates.visible=g.panel!=='photo'&&!s.delivery;
    for(let n=0;n<3;n++){
       const i=step.index+n,q=step.points[i],prev=step.points[i-1]||step.start;
       let {r,bars,tags,center}=ribbons[n];
       let l=q?hypot(q.x-p.x,q.z-p.z):Infinity;
       r.visible=l<201;
       if(!r.visible)continue;
       let look=q.mark||0;
       r.position.set(q.x,q.y+.019,q.z);r.rotation.y=-atan2(q.x-prev.x,prev.z-q.z);
       for(let v of bars)v.material=colors[look];
       for(let v of tags){
          v.material=notes[look];v.visible=!!look;
          v.position.y=2.83+.133*sin(t*3.3+i);
          v.scale.setScalar((n?.8:1.21)*min(2.85,max(1,l*.046)))
       }
       center.material=colors[look];
       center.visible=!n;center.scale.setScalar(1+.028*cos(t*3.3))
    }
    if(!personOnDuty)return;
    let actor=personOnDuty;
    let l=hypot(p.x-dest.x,p.z-dest.z);
    actor.visible=l<81;
    if(!actor.visible)return;
    const side=j.index===2?1:-1,dir=j.index===1?-1:1;
    let elapsed=s.delivery;
    const foot=smoothstep(elapsed,.22,1.63);
    actor.position.x=dest.x-side*1.486*foot;
    actor.position.y=surface(actor.position)+.021;
    const a=atan2(p.x-actor.position.x,actor.position.z-p.z+.623*dir);
    actor.rotation.y=-a;
    const walk=sin(PI*foot);
    actor.userData.walk(walk*.019,walk*1.42,t);
    const {arms,bones,head,spine}=actor.userData.joints;
    let dip=smoothstep(elapsed,1.34,1.96),greet=(1-smoothstep(elapsed,.18,.72))*smoothstep(20-l,0,11);
    bones[head].rotation.set(-.063+.237*dip-.19*smoothstep(elapsed,2.26,2.85),-.24*side*dir*dip,.06);
    bones[spine].rotation.x=-.115*sin(PI*dip);
    for(let i=0;i<2;i++){
       let [u,v]=arms[i],sign=i?1:-1;
       bones[u].rotation.set(.076+.57*dip+(i?1.76*greet:0),0,sign*(.126+.104*dip+(i?.64*greet:0)));
       bones[v].rotation.set(.286+1.08*dip+(i?.94*greet:0),0,(i?.477*sin(10*t)*greet:0))
    }
    box.visible=elapsed>=1.61;
    if(box.visible){
       art.bags.localToWorld(startPos.set(0,1.041,-.276));
       endPos.copy(actor.position);endPos.y+=1.173;endPos.x+=.49*sin(a);endPos.z-=.49*cos(a);
       const f=smoothstep(elapsed,1.61,2.224);
       box.position.lerpVectors(startPos,endPos,f);
       box.position.y+=.241*sin(f*PI);
       box.rotation.set(0,-a-.5*sin(f*PI),-.31*sin(f*PI))
    }
 }
 function camera(cam,s){
    if(!j?.order||g.panel==='photo')return false;
    let side=j.index===2?1:-1,dir=j.index===1?-1:1;
    const u=g.book.save.settings.soften?.44:smoothstep(s.delivery,1.16,3.56),d=(2.357-.32*u)*max(1,1.062/cam.aspect);
    cam.position.set(s.drop.x+side*(.986-.33*u),1.36+.127*u,s.drop.z-dir*(d+.61));
    cam.lookAt(s.drop.x+.571*side,1.265,s.drop.z-dir*.536);cam.fov=43;
    cam.updateProjectionMatrix();return true
 }
 function hide(){
    if(board)board.visible=false;
    if(personOnDuty)personOnDuty.visible=false;
    personOnDuty=null;root.visible=false
 }
 return {start,root,draw,hide,camera,mask(value){gates.visible=!value}}
}
