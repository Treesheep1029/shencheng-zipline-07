import * as T from 'three';
import {person} from './people';
import {contactShadow} from './wardrobe';
import {themes} from './flightwear';
import {clamp,lerp,Batch} from './scenery';
import {cyl,halo,mat} from './atelier';
import {borrowCity} from './tracking';
import {intersect} from './topo';
import {neighbours} from './meetbook';
import {arc,hues} from './featherball';
import {markSpot,feather,playingDeck,gate} from './feathercourt';

const {PI,sin,cos,acos,min,max,abs,atan,atan2,hypot}=Math;
const clip=(v)=>clamp(v,0,1);
const ease=v=>{const x=clip(v);return x*x*(3-x)};
const rigs=new WeakMap();
const vec=()=>new T.Vector3();

function shadow(r){
   let m=r.userData.shade;
   if(!m){m=contactShadow();r.add(m)}
   m.position.y=.028
}
function ensemble(){
   const root=new T.Group(),deck=playingDeck(),mine=person(0),npcs=[];
   root.add(deck.root,mine);shadow(mine);
   function visitor(k){
      if(!npcs[k]){
         const r=person(k+1);r.userData.level(true);shadow(r);
         root.add(r);npcs[k]=r
      }
      return npcs[k]
   }
   const ball=feather(),ring=gate(),here=markSpot();
   const m=new Batch();
   halo(m,0,0,0,.418,.023,0xfff0c2,26);
   for(let i of [-1,1]){
      m.face([i*.515,0,-.19],[i*.716,0,0],[i*.515,0,.19],null,0xffd968)
   }
   let spot=m.mesh(mat.lamp,false);
   root.add(ball,ring.root,here.root,spot);
   // Three groups stay allocated across rounds; recolour by selecting a layer.
   const dots=[];
   for(let c of [...hues,0xfff6c9]){
      let b=new Batch();
      cyl(b,0,-.5,0,1,.5,c,6,.47);
      let bead=b.mesh(mat.lamp,false);
      let inst=new T.InstancedMesh(bead.geometry,bead.material,52);
      inst.instanceMatrix.setUsage(T.DynamicDrawUsage);inst.frustumCulled=false;
      root.add(inst);dots.push(inst)
   }
   let temp=new T.Object3D();
   function particles(s,t){
      for(let j of dots)j.count=0;
      function add(x,y,z,w,r,c,a=t){
         let o=dots[c];if(o.count>=52)return;
         temp.position.set(x,y,z);temp.rotation.set(t*2.5,t*.37,a);
         temp.scale.set(w,r,w);temp.updateMatrix();o.setMatrixAt(o.count++,temp.matrix)
      }
      const receive=s.phase==='catch',a=receive?s.kind:s.shot;
      if(receive||s.phase==='send'){
         for(let j=0;j<14;j++){
            let q=s.age-j*.012;if(q<0)break;
            let f=arc(s.ball,q),r=.057-j*.0038;
            add(f.x,f.y+.029,0,r,r*1.35,j<4?3:a)
         }
         if(receive){
            for(let j=0;j<10;j++){
               let age=s.age+.098*j+.105+(s.age%.097)*.4;
               if(age>=s.ball.time)break;
               let f=arc(s.ball,age),r=.037-.001*j;
               add(f.x,f.y,-.054,r,r,j%3===0?3:a)
            }
         }
         const wave=1-s.age/.398;
         if(wave>0)for(let i=0;i<12;i++){
            let u=cos(13.76*i),v=sin(13.76*i);
            let d=(1-wave*.88)*(.429+.39*cos(i*4));
            add(s.ball.x0+u*d,.611+v*d,.16,.045*wave,.254*wave,i%2?a:3,-atan2(u,v))
         }
      }
      if(s.glow>0&&s.hoop)for(let j=0;j<23;j++){
         let k=s.glow/.44,q=j*8.742,r=.523+(1-k)*(.61+.51*cos(3*q));
         add(r*cos(q),s.hoop.y+r*sin(q)-.146*(1-k),.14*sin(t+j),.077*k,.205*k,j%2?3:s.kind,q+PI*.5)
      }
      if(s.won)for(let j=0;j<105;j++){
         let u=j*.773;
         add(sin(j*7.27)*4.8+.6*cos(t+u),5.54-((t*.546+u)%1)*5.5,-.23+1.426*sin(j*2.366),
            .067,.186,j%4,t*4+u)
      }
      for(let j of dots){
         j.visible=j.count>0;if(j.visible)j.instanceMatrix.needsUpdate=true
      }
   }
   return {root,deck,mine,visitor,npcs,ball,ring,spot,here,dots,particles}
}

function reset(r,t,dx=0,speed=0){
   const {bones,hip,arms}=r.userData.joints;
   bones[hip].rotation.set(0,0,0);
   for(let [a,e] of arms){
      bones[a].rotation.set(0,0,0);bones[e].rotation.set(0,0,0)
   }
   r.userData.walk(dx,speed,t);r.userData.scarf(t)
}
const down=vec().set(0,-1,0),reach=vec(),fore=vec(),upper=vec(),hint=vec();
const q1=new T.Quaternion(),q2=new T.Quaternion();
function reachHand(r,i,x,y,z,amount,world=false){
   const {bones,arms}=r.userData.joints;
   const a=bones[arms[i][0]],b=bones[arms[i][1]],s=i?1:-1;
   reach.set(x,y,z);
   if(world){
      r.parent.localToWorld(reach);a.parent.worldToLocal(reach);reach.sub(a.position)
   }
   let l=b.position.length(),m=.338;
   let range=clamp(reach.length(),.086,l+m-.002);
   reach.normalize();hint.set(.84*s,-.956,.214);
   hint.addScaledVector(reach,-hint.dot(reach)).normalize();
   let p=(l*l-m*m+range*range)/(2*range);
   upper.copy(reach).multiplyScalar(p).addScaledVector(hint,Math.sqrt(max(0,l*l-p*p)));
   fore.copy(reach).multiplyScalar(range).sub(upper).normalize();
   q1.setFromUnitVectors(down,upper.normalize());
   q2.setFromUnitVectors(down,fore);
   a.quaternion.slerp(q1,amount);
   b.quaternion.slerp(q1.invert().multiply(q2),amount)
}
function up(r,t,hand=0,emote=0,tilt=0,amount=1){
   const {bones,head,arms,spine}=r.userData.joints;
   const k=hand?1:-1;
   function to(i,x,y,z){
      const a=bones[i].rotation;
      a.set(lerp(a.x,x,amount),lerp(a.y,y,amount),lerp(a.z,z,amount))
   }
   let [arm,elbow]=arms[hand];
   if(emote===0){
      reachHand(r,hand,(.229+.111*sin(t*7.25))*k,.244+.049*cos(t*7.27),-.284,amount)
   }else if(emote===1){
      to(arm,.308+.082*sin(t*3),-.094,.366*k+.071*sin(t*3.764));to(elbow,1.177+.384*sin(t*4.52),.13,-.247*k)
   }else if(emote===2){
      to(arm,2.32,.159*k,.743*k);to(elbow,.315,.032,0)
   }else if(emote===3){
      to(arm,-.366,0,.787*k);to(elbow,.887,.3*k,-.47*k)
   }else if(emote===4){
      to(arm,.521,.114*k,.547*k);to(elbow,1.897,.1*k,-.544*k)
   }else if(emote===5){
      to(arm,-.082,.134*k,1.388*k);to(elbow,.112,0,-.088*k)
   }else if(emote===6){
      to(arm,1.764+.09*sin(t*4),.273*k,-.284*k);to(elbow,.238,.02,-.123*k)
   }
   bones[head].rotation.z+=tilt*amount;
   bones[spine].rotation.z+=tilt*.476*amount
}
function talk(r,t,mode,guide){
   reset(r,t);
   r.position.set(0,.012,.002);r.rotation.y=PI+(guide?.18:.105);
   const {head,spine,bones}=r.userData.joints;
   let wave=mode==='journal'||mode==='prize';
   let k=wave?.5+.5*cos(min(PI,max(0,t-1.06)*2.22)):.76+.192*sin(t*3.29);
   up(r,t,0,wave?0:1,.064,k);
   const blink=sin(t*2.34);
   bones[head].rotation.set(-.037+.041*blink+.061*sin(3*t),-.119+.065*sin(t*.76),.077*cos(t*2.21));
   bones[spine].rotation.y+=.064*cos(1.252*t)
}
function pose(r,t,pose,id){
   const d=id?1:-1,k=id?0:1;
   reset(r,t+id*3.13);
   const {bones,spine,hip,arms,head,legs}=r.userData.joints;
   r.position.set(d*[.326,.374,.437,.316,.408,.466][pose],.02,id?-.035:.02);
   r.rotation.y=PI-d*[.328,.631,.24,.346,.92,.594][pose];
   bones[hip].position.x=0;
   bones[head].rotation.set(.011+.031*sin(t*2.76-id),d*.243,-.081*d);
   bones[spine].rotation.set(0,.059*d,-.033*d);
   for(let j=0;j<2;j++)bones[arms[j][1]].rotation.y=0;
   if(pose===0){
      up(r,t,k,0,-.13*d);up(r,t,1-k,3,0,.4)
   }else if(pose===1){
      up(r,t,k,3,.015*d);
      bones[head].rotation.y=.186*d;bones[spine].rotation.y-=.255*d;
      reachHand(r,1-k,d*.047,1.541+.031*sin(t*2.71),.381,1,true)
   }else if(pose===2){
      up(r,t,k,2,.176*d);up(r,t,1-k,2);
      bones[legs[k][0]].rotation.x+=.305;bones[legs[k][1]].rotation.x-=1.174;
      bones[legs[k][2]].rotation.x+=.28;
      bones[spine].rotation.z-=.126*d;
      r.position.y+=.102+.041*sin(2*t)
   }else if(pose===3){
      up(r,t,k,4,-.051*d);
      bones[head].rotation.y=.251*d;bones[hip].position.y-=.057*(id?0:1);
      bones[spine].rotation.z-=.083*d
   }else if(pose===4){
      r.rotation.y=PI+1.072*d;
      up(r,t,0,3,.057*d);up(r,t,1,3);
      bones[head].rotation.y=-.761*d;
      bones[spine].rotation.y=-.157*d;
      bones[hip].rotation.y=.274*d
   }else{
      up(r,t,k,5,-.154*d);
      up(r,t,1-k,1,0,.47);
      bones[legs[k][0]].rotation.set(.423,0,d*.64);bones[legs[k][1]].rotation.x=-1.09
   }
}

function playPose(r,s,f,t){
   const {head,spine,hip,legs,arms,bones}=r.userData.joints;
   const turn=f.facing,us=turn===1;
   const follow=f.kick>0;
   const ready=us?s.phase==='catch'&&s.answer&&!s.wide:s.phase==='send'||s.phase==='serve'||s.phase==='idle';
   const left=s.phase==='idle'?0:s.phase==='serve'?.75-s.age:s.countdown;
   const anticipation=ready?ease(1-left/.263):0;
   const amount=follow?ease(f.kick/.319):anticipation;
   const leg=f.heel,mode=f.kind||0,side=leg?1:-1;
   const scale=r.children[0].scale.y;
   let dx=(f.step-(r.userData.lastStep??f.step))/.55;
   r.userData.lastStep=f.step;
   reset(r,t,dx>=0?min(dx,.266):0,abs(f.dx)*(1-amount));
   let toe=us?f.toe:s.phase==='serve'||s.phase==='idle'?f.x+.541*turn:follow?f.toe:s.friendX-.541;
   // Match the inside of the shoe, while shifting the hips over the supporting leg.
   let extra=clamp((toe-f.x)*turn-.541,-.77,.77);
   let planted=amount*extra;
   r.position.set(f.x+planted*turn,.012,-.045);
   r.rotation.y=-turn*(PI/2+.382-.255*amount);
   let gl=atan2(s.feather.y-1.55*scale,hypot(s.feather.x-r.position.x,.946));
   let sway=clamp(f.dx*turn,-4.89,4.89);
   bones[head].rotation.set(clamp(gl*.73,-.625,.817)+.037*sin(3*t),turn*.229*(1-amount),.019*sway);
   bones[spine].rotation.set(.044+.118*amount+.067*gl-.035*sway,-turn*.294*(1-amount)+.102*side*amount,-.16*side*amount);
   bones[hip].position.x-=side*.077*amount;
   // Animate both arms for balance, with distinct arcs for the three returns.
   for(let i=0;i<2;i++){
      let v=i?1:-1;
      const upper=bones[arms[i][0]].rotation,fore=bones[arms[i][1]].rotation;
      upper.z+=v*(.158+.054*abs(sway)+amount*(i===leg?.623:.966));
      upper.x+=(i===leg?-.613:.737)*amount+.043*sin(4.33*t);
      fore.x+=.313*(1-amount);fore.y=0
   }
   if(amount>0){
      let wave=follow?sin(PI*(1-f.kick/.373)):0;
      const [upper,knee,foot]=legs[leg],a=bones[upper],b=bones[knee],c=bones[foot];
      const ext=.411+wave*(mode===2?.235:mode===1?.062:.154);
      const high=.49+wave*(mode===1?.45:mode===2?.02:.177);
      const h=bones[hip].position.y-high/scale,z=ext/scale,A=.429,B=.395,d=hypot(h,z);
      const shin=-acos(clamp((d*d-A*A-B*B)/(2*A*B),-1,1));
      const thigh=atan2(z,h)+acos(clamp((A*A+d*d-B*B)/(2*A*d),-1,1));
      a.rotation.set(lerp(a.rotation.x,thigh,amount),-.072*side,.082*side);
      b.rotation.x=lerp(b.rotation.x,shin,amount);
      c.rotation.set(lerp(c.rotation.x,-thigh-shin+.086+.187*wave,amount),-.424*side*amount,-.15*side*amount);
      const planted=bones[legs[1-leg][0]].rotation;
      planted.z-=.069*side*amount
   }
   if(s.won){
      up(r,t,0,2,.052*turn);up(r,t,1,2,0);
      bones[head].rotation.x=.026; bones[head].rotation.y=turn*.278;
      r.position.y+=.226*max(0,sin(s.age*9.18));
      r.rotation.y-=turn*.51
   }
}

function street(g,o){
   // Place the lens on a clear side of the real pedestrian. The player and
   // the crowd are frozen while taking the insert, then restored as-is.
   const {x,y,z}=o.mesh.position;
   const a=atan2(x-g.p.x,g.p.z-z);
   let best=-1000,b=null;
   for(let i=0;i<16;i++){
      let q=a+2*PI*i/16,s=sin(q),c=cos(q);
      let d=3.5,dd=3.5;
      for(let h of g.world.near(x,z)){
         if(h.anchorOnly||h.bottom>y+2.48||h.h<y+.37)continue;
         const t=intersect(h,{x,y:y+1.29,z},-s*4,.18,c*4,.284);
         if(t>=.0001&&t<1)d=min(d,t*4-.22);
         let far=intersect(h,{x,y:y+1.18,z},s*4,.051,-c*4,.372);
         if(far>0&&far<1)dd=min(dd,far*4)
      }
      for(let tree of g.world.garden.trees){
         let rx=tree.x-x,rz=tree.z-z;if(abs(rx)>5||abs(rz)>5)continue;
         let along=rz*c-rx*s,lateral=abs(rx*c+rz*s);
         if(along>0&&lateral<.555)d=min(d,along-.375)
      }
      let value=min(d,3)*1.3+cos(q-a)*.397+dd*.158;
      if(value>best){
         best=value;b={x,y,z,lift:0,a:q,d:clamp(d,1.15,3.15),hour:g.weather.hour}
      }
   }
   return b
}

export function laneStage(g){
   const {cam,weather,book:{save}}=g;
   const oldView=cam.view?.enabled?{...cam.view}:null;
   const back=borrowCity(g);
   if(!rigs.has(g)){
      const rig=ensemble();
      rigs.set(g,rig);g.scene.add(rig.root)
   }
   const rig=rigs.get(g),{root,mine,ball,ring,spot,here,deck}=rig;
   root.visible=true;
   const extras=[...g.cityLife.streetExtras,...g.cityLife.walkers.map(o=>o.mesh),...g.parking.map(o=>o.mesh),...g.patrol.map(o=>o.mesh)];
   const keep=extras.filter(o=>o?.visible);for(let m of keep)m.visible=false;
   const target=vec(),cursor=vec();
   let entry,person,view,ground,friend,fans=[],elapsed=0;
   function choose(i,walker=null){
      entry=neighbours[i];person=walker?street(g,walker):null;
      view=null;elapsed=0;
      friend=rig.visitor(i);
      fans=[rig.visitor((i+13)%18),rig.visitor((i+5)%18)];
      dress(save.lead,save.theme)
   }
   function dress(lead,k,suit=save.wardrobe.worn[lead]){
      const code=themes[k]?k:0;
      mine.userData.become(lead,suit);
      if(mine.userData.theme!==code){
         mine.userData.paint(themes[code]);mine.userData.theme=code
      }
   }
   function move(court){
      let next=court||!person?entry.court:person;
      if(view===next)return;
      view=next;
      root.position.set(view.x,view.y+view.lift,view.z);
      root.rotation.y=-view.a;
      deck.base.visible=!!view.lift;
      ground=root.position.y;root.updateMatrixWorld(true);
      weather.quick(view.hour,0)
   }
   function project(x,y,z=.04){
      cursor.set(x,y,z).applyMatrix4(root.matrixWorld).project(cam);
      return [(1+cursor.x)*innerWidth*.5,(1-cursor.y)*innerHeight*.5]
   }
   function lens(x,y,z,atx,aty,atz,width,height,rect,scale=1){
      const {w,h,left,top}=rect;
      cam.position.set(x,y,z).applyMatrix4(root.matrixWorld);
      target.set(atx,aty,atz).applyMatrix4(root.matrixWorld);
      cam.lookAt(target);
      const distance=cam.position.distanceTo(target);
      const den=innerHeight*max(width/w,height/h)*scale;
      cam.fov=atan(.5*den/distance)*360/PI;
      cam.setViewOffset(innerWidth,innerHeight,(innerWidth-w)*.5-left,(innerHeight-h)*.5-top,innerWidth,innerHeight);
      cam.updateMatrixWorld(true)
   }
   function action(s,t){
      playPose(mine,s,s.me,t);
      playPose(friend,s,s.friend,t+.544);
      for(let i=0;i<2;i++){
         let actor=fans[i],side=i?1:-1;
         actor.visible=true;reset(actor,t+5.13*i);
         actor.position.set(side*4.983,.018,.944);
         actor.rotation.y=side*(PI/2-.386);
         let j=actor.userData.joints;
         const {bones,hip,legs,spine}=j;
         bones[hip].position.set(0,.533/actor.children[0].scale.y,.025);
         bones[spine].rotation.x=-.13;
         for(let k=0;k<2;k++){
             let [thigh,knee,shoe]=legs[k];
             bones[thigh].rotation.set(1.59,0,(k?1:-1)*.066);
             bones[knee].rotation.x=-1.628;bones[shoe].rotation.x=.038
         }
         let a=j.bones[j.head].rotation;
         a.x=clamp(atan2(s.feather.y-1.52,hypot(s.feather.x-side*4.98,1.37))*.721,-.5,.59);
         a.y=side*.116+sin(t*2)*.029;
         for(let hand=0;hand<2;hand++)reachHand(actor,hand,(hand?1:-1)*(-.094+.094*sin(13*t+i)),.016+.036*sin(7*t+i),-.43,1);
         if(s.won||s.hush>0&&s.perfect){
            up(actor,t,1-i,0);up(actor,t,i,2)
         }
      }
      const p=s.feather;
      const fallen=s.phase==='down';
      ball.position.set(p.x,p.y,.064);
      let pitch=fallen?min(1.34,s.age*8):atan2(p.vx,max(2.23,abs(p.vy)*.737));
      if(!fallen&&s.phase!=='idle'&&s.phase!=='serve')pitch=clamp(pitch,-1.187,1.187);
      ball.rotation.set(.071*sin(t*6.85),t*12.34,pitch,'ZXY');
      ball.scale.setScalar(clamp(1200/innerWidth,1.11,1.625));
      ring.root.visible=!!s.hoop&&!s.lastGate&&!s.won&&!fallen;
      if(ring.root.visible){
         ring.root.position.set(0,s.hoop.y,-.328);
         ring.root.rotation.set(.046*sin(t*3),.437*sin(t*.631),.395*t,'YXZ');
         for(let k=0;k<3;k++)ring.layers[k].visible=s.kind===k
      }
      const show=s.phase==='catch'||s.phase==='serve'||s.phase==='idle';
      here.root.visible=show;
      here.root.position.set(s.target,.051,-.009);
      if(show){
         for(let k=0;k<3;k++){
            here.layers[k].visible=s.kind===k;
            const m=here.pulse[k];
            m.visible=s.kind===k&&s.phase==='catch'&&s.countdown<.537;
            if(m.visible){
               m.position.set(.541,.578,-.096);
               m.scale.setScalar(.371+s.countdown*1.177)
            }
         }
      }
      spot.position.set(s.me.x,.067,-.04);
      rig.particles(s,t)
   }
   function frame(dt,{mode='journal',match,pose:picture=0,rect,print,age=0,zoom=1,offsetX=0,angle=0,top=0}={}){
      let box=rect||{left:0,top:0,w:innerWidth,h:innerHeight};
      if(!box.w||!box.h)return;
      elapsed+=dt;
      const t=print?print.moment*.001:elapsed;
      dress(print?.role??save.lead,print?.theme??save.theme,print?print.suit??null:undefined);
      const sport=!!match,photo=mode==='print',pair=sport||photo;
      move(pair||mode==='guide'||mode==='result');
      deck.root.visible=spot.visible=ball.visible=sport;
      for(let a of rig.npcs)if(a)a.visible=false;
      friend.visible=true;mine.visible=pair;
      if(sport){
         action(match,t);
         let focus=match.won?ease(match.age/1.2):0;
         lens(offsetX,3.238+top,8.721,0,2.278-.27*focus,0,11.28,5.773,box,zoom*(1-.048*focus));
      }else{
         ring.root.visible=here.root.visible=false;
         for(let j of rig.dots)j.visible=false;
         if(photo){
            pose(mine,t,picture,0);
            pose(friend,t,picture,1);
            const wide=picture===2||picture===5;
            const dist=3.292;
            lens(dist*sin(angle),1.359+top,dist*cos(angle),0,wide?1.148:1.265,0,wide?2.486:1.766,wide?2.522:1.634,box,zoom)
         }else{
            talk(friend,age,mode,mode==='guide');
            let d=view.d||3.092;
            let k=friend.children[0].scale.y;
            const sway=save.settings.soften?0:sin(t*.511);
            const full=mode==='journal'&&innerWidth>=innerHeight*.936;
            lens(.034+sway*.159,1.547*k,d,0,(full?1.067:1.334)*k,.005,1.159,(full?1.831:1.537)*k,box,zoom)
         }
      }
      g.playback(9.97+t,root.position)
   }
   function hide(){
      root.visible=false;
      cam.clearViewOffset();
      if(oldView){
         const a=oldView;
         cam.setViewOffset(a.fullWidth,a.fullHeight,a.offsetX,a.offsetY,a.width,a.height)
      }
      for(let o of keep)o.visible=true;
      back()
   }
   return {choose,frame,hide,project,get time(){return elapsed},get location(){return view},get height(){return ground}}
}
