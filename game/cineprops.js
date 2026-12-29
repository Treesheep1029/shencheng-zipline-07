import * as T from 'three';
import {Batch,clamp} from './scenery';
import {halo,mat,ellipse} from './atelier';
import {ink,hull,gold,metal,brass,aqua,red,cream,lemon,spool,newsDrone} from './cinemodel';
import {drivePoint} from './cinepath';
import {deckZ,instant} from './cinedeck';
const {PI,max,cos,sin}=Math,tau=PI*2;
const lime=0x92ffbf,blue=0x40e8ff,amber=0xff8713,peach=0xff9260;
const light=(k=.6,add=false)=>{
   const m=mat.lamp.clone();m.transparent=true;m.opacity=k;m.depthWrite=false;
   m.forceSinglePass=true;if(add)m.blending=T.AdditiveBlending;return m
};
function annulus(b,inner,outer,n,h,col,div=3){
   const q=(a,r)=>[cos(a)*r,sin(a)*r,h];
   for(let i=0;i<n;i++){
      const a=tau*i/n,c=a+tau/n*.98;
      if(i%div===0)continue;
      b.face(q(a,inner),q(a,outer),q(c,outer),q(c,inner),Array.isArray(col)?col[i%col.length]:col)
   }
}
function marks(b,x,y,z,w,k){
   for(let d of [-1,1])b.face([x,y,z-.586*w],[x+d*w,y,z-.042*w],[x+d*w,y,z+.319*w],[x,y,z-.205*w],k)
}
function boxSet(root,b,m,n){
   const node=new T.InstancedMesh(b.mesh(m,false).geometry,m,n);
   node.frustumCulled=false;node.count=0;root.add(node);
   const o=new T.Object3D();o.rotation.order='YXZ';
   return {
      at(x,y,z,a=0,rx=0,rz=0,w=1,h=w,d=w){
         if(node.count>=n)return;
         o.position.set(x,y,z);o.rotation.set(rx,-a,rz,'YXZ');o.scale.set(w,h,d);
         o.updateMatrix();node.setMatrixAt(node.count++,o.matrix)
      },
      clear(){node.count=0},paint(){node.visible=node.count>0;node.instanceMatrix.needsUpdate=true}
   }
}
function streetLight(){
   const b=new Batch(),e=new Batch(),trim=new Batch();
   spool(b,0,0,0,.787,0x48cfe6);
   halo(e,0,0,.259,.768,.044,cream,27,'z');
   halo(e,0,0,.274,.876,.032,aqua,29,'z');
   annulus(e,.941,1.138,28,.176,[lime,blue,aqua],7);
   for(let d of [-1,1]){
      e.face([d*1.036,.028,.034],[d*1.453,.428,.186],[d*1.269,.073,.142],[d*1.491,-.118,.192],cream);
      marks(trim,0,.012,d*.451,1.42,aqua)
   }
   return {b,e,trim}
}
function barrier(h=1.033,w=3.759,soft=false,skin=red){
   const b=new Batch(),e=new Batch();
   b.box(0,h,0,w,.219,.165,ink);
   b.box(0,h,-.073,w,.095,.144,brass);
   for(let d of [-1,1]){
      e.box(0,h+d*.106,0,w+.021,.034,.227,skin);
      b.box(d*(w*.5-.075),h*.51,0,.137,h,.224,hull);
      e.box(d*(w*.5-.075),h*.63,.121,.068,h*.594,.049,skin);
      e.box(d*(w*.5-.075),h+.115,0,.246,.172,.246,cream);
      if(!soft){
         e.box(d*(w*.5-.075),.203,0,.425,.13,.427,skin);
         b.box(d*(w*.5-.075),.092,0,.63,.135,.72,hull)
      }
   }
   for(let i=0;i<13;i++){
      const a=w/14,x=(i-6)*a;
      e.face([x-a*.61,h-.095,.107],[x-a*.087,h-.095,.107],[x+a*.53,h+.095,.107],[x+a*.02,h+.095,.107],i%2?skin:cream)
   }
   for(let i=-1;i<=1;i++){
      const x=i*1.015,sign=soft&&h<1?1:-1;
      const pt=(u,y)=>[x+u,h+y*sign,.162];
      for(let d of [-1,1]){
        e.face(pt(0,.559),pt(.276*d,.362),pt(.276*d,.184),pt(0,.377),cream)
      }
   }
   return {b,e}
}
function streetStrip(dir){
   const head=new Batch();
   const f=(u,v,h=.04)=>[u*dir,h,v];
   head.face(f(-.21,1.32),f(.21,1.32),f(.21,-.62),f(-.21,-.62),gold);
   head.face(f(.191,-.207),f(.94,-.207),f(.94,-.62),f(.191,-.62),gold);
   head.face(f(.89,.069),f(1.671,-.394),f(.89,-.892),null,lemon);
   return head
}
export function movieRoad(root){
   const holder=new T.Group(),b=new Batch(),path=new Batch();
   holder.visible=false;root.add(holder);
   const kit=streetLight(),gate=barrier(),shadow=new Batch();
   const marker=boxSet(holder,kit.b,metal,8),ring=boxSet(holder,kit.e,mat.lamp,8);
   const tail=boxSet(holder,kit.trim,light(.717),8);
   const rails=boxSet(holder,gate.b,metal,7),lamps=boxSet(holder,gate.e,mat.lamp,7);
   const left=boxSet(holder,streetStrip(-1),mat.lamp,4),right=boxSet(holder,streetStrip(1),mat.lamp,4);
   for(let d of [-1,1]){
      b.box(d*2.649,1.677,0,.084,3.134,.091,brass);
      b.box(d*2.649,3.221,0,.17,.452,.168,cream);
      b.box(d*2.664,.164,0,.414,.178,.383,amber);
      for(let z=-2.623;z<2.622;z+=.656){
         b.box(d*2.648,.034,z,.143,.023,.348,gold)
      }
   }
   b.box(0,.022,0,5.291,.035,.248,lemon);
   const goal=boxSet(holder,b,mat.lamp,2);
   marks(path,0,.016,0,.927,aqua);
   for(let d of [-1,1]){
      path.face([d*.12,.02,.31],[d*.713,.02,.623],[d*.71,.02,.796],[d*.12,.02,.483],cream)
   }
   const guides=boxSet(holder,path,light(.777),22);
   for(let k=0;k<4;k++){
      const p=(i,d)=>[cos(i*tau/30)*d,0,sin(i*tau/30)*d*1.778];
      for(let i=0;i<30;i++)shadow.face(p(i,k*.624),p(i,(k+1)*.624),p(i+1,(k+1)*.624),p(i+1,k*.624),0x11172e)
   }
   const extras=boxSet(holder,shadow,light(.29),3);
   const all=[marker,ring,tail,rails,lamps,guides,goal,left,right,extras];
   function draw(s,t){
      holder.visible=s.phase!=='done';if(!holder.visible)return;
      for(const m of all)m.clear();
      const chase=s.phase==='drive',u=s.seat.u,c=s.v.loop;
      if(chase)for(let mark of s.props){
         if(mark.done||mark.u-u>128||mark.u-u<-.6)continue;
         const p=mark.p,h=p.y+.164;
         if(mark.type==='disk'){
            let y=h+1.386+.166*sin(t*6+p.u);
            marker.at(p.x,y,p.z,p.a+.262*sin(t*5),.213,t*2.786);
            ring.at(p.x,y,p.z,p.a,0,-t*1.931);
            tail.at(p.x,h,p.z,p.a)
         }else{
            rails.at(p.x,h-.027,p.z,p.a);lamps.at(p.x,h-.027,p.z,p.a)
         }
      }
      const a=s.armAt-u;
      if(chase&&a>-.054&&a<144){
         let q=drivePoint(c,s.armAt);
         goal.at(q.x,q.y+.117,q.z,q.a)
      }
      if(chase){
         const v=s.corner;
         if(v.lead<71&&v.lead>5.711){
            const q=drivePoint(c,v.start-3.57);
            const arrow=v.dir===1?right:left;
            arrow.at(q.x,q.y+.169,q.z,q.a,0,0,1.732)
         }
         for(let i=0;i<20;i++){
            const n=u+(6-(u%6))+i*6;
            if(n-u<4||n>s.m+36)continue;
            const q=drivePoint(c,n),w=q.turn?1.52:.929;
            if((v.start-n)>2&&(v.start-n)<6.234)continue;
            guides.at(q.x,q.y+.128,q.z,q.a,0,0,w)
         }
      }
      for(let i=0;i<(s.pair?2:1);i++){
         const o=s.mounts[i];
         extras.at(o.x,o.surface+.137,o.z,o.a)
      }
      for(const m of all)m.paint()
   }
   return {draw,holder}
}
function amount(n){
   return clamp(n,0,1)
}
function reader(){
   const e=new Batch(),b=new Batch();
   spool(b,0,0,0,.442);
   halo(e,0,0,.139,.415,.026,cream,24,'z');
   annulus(e,.494,.546,32,.136,[lemon,gold],8);
   for(let d of [-1,1]){
      e.face([d*.602,0,0],[d*.811,.178,0],[d*.792,-.054,0],null,cream);
      e.face([d*.661,-.132,0],[d*.793,-.137,0],[d*.781,-.249,0],null,gold)
   }
   const roll=new T.Group();roll.add(b.mesh(metal,false),e.mesh(mat.lamp,false));
   return roll
}
function pulseEye(col=red){
   const b=new Batch(),e=new Batch();
   ellipse(b,0,0,0,.328,.328,.328,cream,15,8);
   for(let i=0;i<3;i++)annulus(e,.457+i*.118,.561+.112*i,28,.027*i,[col,i?col:lemon],7);
   for(let d of [-1,1]){
      for(let j=0;j<10;j++){
         const k=tau*j/10+PI*.013*d,p=(h,r,v)=>[cos(k)*r-sin(k)*v,sin(k)*r+cos(k)*v,h];
         e.face(p(-.132,.416,.074*d),p(-.413,.647,.136*d),p(-1.782,.196,.027*d),p(-.314,.375,.031*d),j%2?col:peach)
      }
   }
   const core=new T.Group();
   core.add(b.mesh(mat.lamp,false),e.mesh(mat.lamp,false));return core
}
function catchZone(){
   const b=new Batch(),e=new Batch();
   annulus(b,.838,1.014,48,0,[lemon,gold,amber],12);
   halo(e,0,0,0,.787,.013,cream,40,'z');
   for(let j=0;j<4;j++){
       const a=j*PI*.5,p=(d,h)=>[cos(a)*h-sin(a)*d,sin(a)*h+cos(a)*d,0];
       e.face(p(-.121,1.207),p(.121,1.207),p(0,.916),null,cream)
   }
   let core=new T.Group(),spin=b.mesh(mat.lamp,false);
   core.add(spin,e.mesh(mat.lamp,false));return {core,spin}
}
function candle(){
   const b=new Batch(),e=new Batch();
   b.box(0,.028,.856,1.152,.014,5.816,lemon);
   e.box(0,.044,1.928,1.11,.017,.104,cream);
   for(let j=0;j<3;j++)marks(e,0,.047,j*.632-.243,.473,lemon);
   for(let d of [-1,1])e.box(.555*d,.04,.854,.033,.041,5.736,gold);
   const group=new T.Group();group.add(b.mesh(light(.43),false),e.mesh(mat.lamp,false));
   return group
}
function gate(h,c){
   const q=barrier(h,3.49,true,c),core=new T.Group();
   core.add(q.b.mesh(metal,false),q.e.mesh(mat.lamp,false));
   return core
}
function studioWall(){
   const b=new Batch(),g=new Batch();
   b.box(0,.759,0,3.492,1.438,.229,ink);
   for(let d of [-1,1]){
      b.box(d*1.71,.812,0,.197,1.544,.31,red);
      b.box(d*.833,.796,0,.143,1.465,.27,brass);
      g.box(d*1.712,1.484,0,.219,.173,.356,lemon)
   }
   for(let y of [.166,1.34]){
      b.box(0,y,0,3.43,.15,.293,brass);
      g.box(0,y+.047,.154,3.47,.071,.031,red);
      g.box(0,y+.038,-.154,3.47,.074,.031,red)
   }
   for(let j=-1;j<=1;j++)for(let m of [-1,1])for(let n of [-1,1]){
      const pt=(u,v)=>[j*1.109+u*m,v+n*.156,.185];
      g.face(pt(0,1.034),pt(.386,.792),pt(.386,.608),pt(0,.858),n>0?cream:gold)
   }
   const group=new T.Group();group.add(b.mesh(metal,false),g.mesh(mat.lamp,false));return group
}
function bundle(){
   const b=new Batch(),haloLight=new Batch();
   halo(haloLight,0,0,0,.864,.042,gold,44);
   for(let d of [-1,1]){
      b.box(d*.455,0,0,.157,.994,.807,hull);
      b.box(d*.42,.498,0,.128,.052,.688,brass)
   }
   b.box(0,0,0,.963,.878,.74,ink);
   b.box(0,0,.372,.829,.631,.028,brass);
   b.box(0,.021,.409,.706,.394,.041,cream);
   b.box(0,.058,.434,.55,.047,.01,ink);
   b.box(-.126,-.032,.434,.293,.043,.01,ink);
   b.box(0,.602,0,.44,.172,.198,brass);
   for(let d of [-1,1]){
      b.box(d*.22,.55,0,.114,.126,.153,ink);
      b.box(d*.52,-.246,.411,.077,.258,.089,red)
   }
   const tag=new T.Group();
   tag.add(b.mesh(metal,false),haloLight.mesh(mat.lamp,false));
   return tag
}
export function stageWork(root,g){
   const base=new T.Group(),cue=new T.Group(),signals=new T.Group();
   const film=reader(),orb=pulseEye(),spot=catchZone(),floor=candle(),lock=catchZone(),cargo=bundle();
   const flash=pulseEye(aqua);flash.scale.setScalar(.714);
   const crane=newsDrone(aqua),wall=studioWall();crane.root.scale.setScalar(.41);
   const redEye=newsDrone(red);redEye.root.scale.setScalar(.263);
   const shock=gate(.49,red),hoop=gate(1.384,blue);
   const hands=new T.Group(),hose=new T.CylinderGeometry(.023,.041,1,6);
   const thread=new T.Mesh(hose,new T.MeshBasicMaterial({color:0xfff7af}));
   const skin=new T.Mesh(hose,new T.MeshBasicMaterial({color:0xfa6a1e,transparent:true,opacity:.471,depthWrite:false}));
   const ray=new T.Vector3(),up=new T.Vector3(0,1,0),h=new T.Vector3(),b=new T.Vector3();
   hands.add(thread,skin);
   base.add(cue,lock.core);root.add(base,signals,hands);
   const all=[film,orb,spot.core,floor,cargo,flash,shock,hoop,redEye.root,crane.root,wall];
   cue.add(...all);
   function tether(o,u,actor){
      (actor||g.p.mesh).userData.hand.getWorldPosition(h);o.getWorldPosition(b);
      const z=hypotVector(h,b);
      b.lerp(h,1-amount(u*7.42));
      ray.subVectors(b,h).normalize();
      hands.position.copy(h).lerp(b,.5);
      hands.quaternion.setFromUnitVectors(up,ray);
      thread.scale.y=skin.scale.y=z*amount(u*7.42);
      skin.scale.x=skin.scale.z=2.818;hands.visible=z>.11
   }
   const hypotVector=(p,q)=>p.distanceTo(q);
   function draw(s,t){
      const r=s.r,o=s.target;
      const isReady=s.phase==='drive'&&s.want;
      const landing=(s.phase==='kick'||s.phase==='zip'||isReady);
      const playing=s.phase==='roof';
      const load=s.phase==='loaded';
      const switching=s.phase==='cross';
      hands.visible=false;
      base.visible=cue.visible=playing||load||landing||switching;
      if(!base.visible)return;
      base.position.set(o.x,o.y,o.z);base.rotation.y=-o.a;
      lock.core.visible=landing;
      lock.spin.rotation.z=t*3.321;
      lock.core.position.set(0,1.26,deckZ+.045);
      lock.core.scale.setScalar(isReady?1.431+.076*sin(7.127*t):s.phase==='zip'?max(.084,1.167-s.timer*1.846):1.134);
      for(let m of all)m.visible=false;
      if(landing)return;
      if(load){
          cargo.visible=true;cargo.position.set(.15,1.268+.136*sin(t*6),-.52);
          cargo.rotation.y=.421*sin(t*2.6);cargo.scale.setScalar(s.got?1:.523);return
      }
      if(!r)return;
      const k=r.code,ok=r.ok>0,hit=instant(k),age=max(0,r.t-r.at);
      const time=amount(r.t/r.at);
      const z=deckZ-4.17+4.17*r.t/r.at,other=s.which===0?-4.793:4.793;
      const hot=r.t>=r.at-r.window&&r.t<=r.at+.101;
      const rot=t*4.381;
      if(k==='h'){
         const progress=amount(age/.446);
         const y=4.08+.567*amount(r.winch*3.382)+.099*sin(t*5.3);
         const ahead=1.126;
         crane.root.visible=wall.visible=spot.core.visible=true;
         crane.draw(t);crane.root.position.set(r.x,y,ahead);
         crane.root.rotation.set(.191,0,.061*sin(t*5.1));
         spot.core.position.set(r.x,y-.354,ahead);spot.core.scale.setScalar(r.suspended?.407:.744);
         spot.spin.rotation.z=rot;
         wall.position.set(0,-1.636*progress*progress,z+age*1.122);
         if(r.suspended)tether(spot.core,r.winch,s.actor)
      }else if(k==='d'||k==='j'){
         const q=k==='d'?hoop:shock;q.visible=true;
         q.position.set(0,0,z);q.scale.set(1-age*.57,1,1)
      }else if(r.wanted!=null){
         floor.visible=true;floor.position.set(r.wanted*1.28,.061,.112);
         film.visible=r.ok===0||age<.153;
         const aj=amount(age*6.53);
         film.position.set(r.wanted*1.28,.756+.216*sin(4*t)+aj*.46,z);
         film.rotation.set(.073,rot*.678,rot,'YXZ');film.scale.setScalar(1-aj*.757)
      }
      if(hit){
         const wait=ok?0:max(0,r.at-r.t),grip=1-amount(r.reach/.355);
         const cx=k==='x'?other:r.x;
         const cy=k==='x'?1.166:k==='q'?2.536:1.291;
         const cz=k==='x'?deckZ:k==='q'?-.897+.483*time:1.021-3.06*wait;
         let mag=hot?.631:clamp(.613+wait*.882,.574,1.738);
         spot.core.visible=!ok||k==='x'&&switching;
         spot.core.position.set(cx,cy,cz);
         spot.spin.rotation.z=-rot*.619;spot.core.scale.setScalar(k==='x'?mag*1.341:mag);
         spot.core.rotation.y=k==='x'?-signValue(other)*.48:0;
         if(k==='b'){
            redEye.root.visible=true;redEye.draw(t);
            redEye.root.position.set(cx,2.026+.204*sin(t*6.71),-1.799);
            redEye.root.rotation.set(.289,0,.118*sin(t*4));
            orb.visible=r.ok<=0;
            orb.position.set(cx,cy,cz);orb.rotation.z=rot;orb.scale.setScalar(.413);
            if(ok){
               flash.visible=true;
               const u=amount(1-r.blow/.445);
               flash.position.set(cx,1.28+.875*u,1.515-3.34*u);
               flash.rotation.set(0,PI,rot);
               flash.scale.setScalar(1-u*.372)
            }
         }else if(k==='q'){
            film.visible=true;const grab=ok?grip:0;
            film.position.set(cx,cy-.91*grab,cz+grab*1.963);
            film.rotation.set(.263,0,rot);film.scale.setScalar(1-grab*.68);
            if(r.reach>0)tether(film,grip,s.actor)
         }
      }
   }
   const signValue=k=>k>0?1:-1;
   return {draw,base}
}
