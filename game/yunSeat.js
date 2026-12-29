import * as T from 'three';
import {person} from './people';
import {seatPose} from './trolley';
import {themes} from './wings';
import {Kit} from './atelier';
import {deep,edge,gilt,ice,bronze} from './yunPier';
const {PI,sin,cos,max,min}=Math;
const ramp=(n,a,b)=>T.MathUtils.smoothstep(n,a,b);
export const carriage=[
   [[1,'阿七，你手里那杯豆浆，还烫吗？'],[0,'烫。'],[1,'那我们还来得及送回去。']],
   [[0,'这条弄堂的雨，是往天上落的。'],[1,'好事。晾衣服就不怕没人收了。'],[0,'你再看看，袜子也往天上飞了。']],
   [[1,'修叔的声音，怎么跟现在一点没变？'],[0,'他想让爸爸夸他，紧张得嗓子都粗了。'],[1,'原来紧张也是录得下来的。']],
   [[0,'你播天气预报，也要认星星吗？'],[1,'我只认一颗。灯塔正上面，最亮的。'],[0,'记住了。以后就拿它当路标。']],
   [[1,'电影散场，你会不会等字幕放完？'],[0,'要等。配音名单里有你的名字。'],[1,'那次我只配了一声电车铃。']],
   [[0,'桥下那条船怎么一直倒着开？'],[1,'它在找一处已经拆掉的码头。'],[0,'等它靠岸，我去岸上接。']],
   [[1,'手指上缠的是什么？'],[0,'风筝线。太细了，怕一松手就找不到。'],[1,'我帮你牵一头。']],
   [[0,'到站了，白露。'],[1,'再坐一圈吧。'],[0,'那就别拉铃。']]
];
function radio(){
   // Narrow red tabletop set between the two reserved places.
   let k=new Kit(0,0,172,[]),b=k.b;
   b.box(0,0,0,.217,.154,.099,0xba3526);
   b.box(0,.002,-.051,.199,.119,.013,0xfed997);
   b.box(-.053,.002,-.061,.075,.098,.008,deep);
   for(let i=0;i<5;i++)b.box(-.082+i*.014,.004,-.067,.004,.083,.005,bronze);
   k.gl.box(.043,.027,-.068,.075,.018,.006,ice);
   for(let t of [.022,.069])b.rod(t,-.022,-.08,t,-.022,-.057,.013,.014,edge,8);
   for(let s of [-1,1])b.box(s*.071,.113,0,.009,.078,.014,deep);
   b.box(0,.148,0,.15,.011,.014,deep);
   b.rod(-.096,.074,.016,-.152,.33,.031,.004,.002,gilt,4);
   return k.finish()
}
export function windowPair(line,save){
   const root=new T.Group(),dial=radio();
   line.car.mesh.add(root);
   root.add(dial);dial.position.set(-.837,1.574,-2.107);dial.rotation.y=-PI*.5+.147;
   const actors=[person(0,0),person(0,1)];
   actors[1].userData.paint(themes[0]);
   const soft=document.createElement('canvas');soft.width=soft.height=96;
   const ctx=soft.getContext('2d'),shade=ctx.createRadialGradient(48,48,.1,48,48,47);
   for(let [d,a] of [[0,.873],[.327,.665],[.61,.247],[1,0]])shade.addColorStop(d,'rgba(16,5,33,'+a+')');
   ctx.fillStyle=shade;ctx.fillRect(0,0,96,96);
   const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(soft),transparent:true,depthWrite:false});
   function ellipse(x,y,z,w,h,wall=false){
      let m=new T.Mesh(new T.PlaneGeometry(w,h),shadow);
      m.rotation.set(wall?0:-PI*.5,wall?PI*.5:0);m.position.set(x,y,z);root.add(m)
   }
   ellipse(-.812,1.493,-2.107,.374,.536);
   for(let i=0;i<2;i++){
      let a=actors[i],s=i?1:-1;
      a.position.set(-.839,1.004,-2.107+s*.503);
      a.rotation.y=-PI*.5+.121*s;
      ellipse(-.882,1.493,a.position.z,.614,.862);
      ellipse(-1.064,1.876,a.position.z,.968,.943,true);
      ellipse(-.358,.954,a.position.z,.871,.863);
      root.add(a);
      a.traverse(o=>{o.userData.noMirror=true})
   }
   let styles=[],fabric;
   function dress(){
      if(fabric!==save.theme){
         actors[0].userData.paint(themes[save.theme]||themes[0]);
         fabric=save.theme
      }
      for(let i=0;i<2;i++){
         let a=actors[i],recipe=save.wardrobe.worn[i];
         if(styles[i]!==recipe){
            a.userData.become(i,recipe);styles[i]=recipe
         }
         a.userData.stow()
      }
   }
   function frame(s,camera){
      let ride=s?.aboard;
      root.visible=!!ride&&!camera;
      if(!root.visible)return;
      let now=ride.chat,t=s.t,turn=line.roof.turn||0;
      let k=now?carriage[now.stop][now.j]:null;
      const speaking=now?ramp(now.elapsed,0,.288)*(1-ramp(now.elapsed,now.length-.37,now.length)):0;
      dress();
      for(let i=0;i<2;i++){
         const a=actors[i],s=i?1:-1,actor=a.userData,{bones,head,hip,spine,legs,arms}=actor.joints;
         const q=t+i*2.79,side=k?(k[0]===i?.811:.66):.227+.185*sin(.69*t+i*.891);
         const move=k&&k[0]===i?speaking:0;
         const sway=max(-.046,min(.046,turn*.053))+.018*sin(t*2.283);
         seatPose(a,q,false,turn);
         bones[hip].position.set(0,.581,.018);
         bones[hip].rotation.set(0,0,0);
         bones[spine].rotation.set(-.081+.013*sin(q*2.066)+.027*move,s*side*.241+s*.052*sin(q*.841),sway-.031*s*move);
         bones[head].rotation.set(.037+.062*cos(q*3.543)*move+.036*sin(q*1.37),s*side*.734+.117*sin(q*.533),.024*s-.027*s*move+.027*sway);
         for(let j=0;j<2;j++){
            const [leg,knee,foot]=legs[j],[upper,elbow]=arms[j],r=j?1:-1;
            const phase=.081*j+.016*i,rising=move*((i===j)?.196:.475);
            let bend=1.275+phase;
            bones[leg].rotation.set(bend,0,r*(i?.048:.106));
            bones[knee].rotation.set(-bend+.104-.133*j,0,0);
            bones[foot].rotation.set(-.065+.072*j,0,-r*.038);
            bones[upper].rotation.set(.352+rising*.334+.047*sin(q*2.12),0,r*(.118+.252*rising));
            bones[elbow].rotation.set(.982+.046*sin(q*2.133)+rising*.59,s*.039+r*.232,0);
            actor.grip(j,.227-.138*rising,.052+.422*rising,r*(.475+.287*rising),.24+.051*sin(q),-.05*rising)
         }
         actor.scarf(q);
         actor.shade.visible=false
      }
   }
   root.visible=false;
   return {root,actors,frame}
}
export function startChat(ride,stop,manual=false){
   ride.chat={stop,j:0,elapsed:0,length:3.339,manual};
   if(manual){ride.view=2;ride.look=0}
}
export function chatStep(ride,dt,save,finish){
   const o=ride.chat;
   if(!o)return;
   o.elapsed+=dt;
   if(o.elapsed>=o.length){
      o.elapsed-=o.length;o.j++;
      if(o.j>=carriage[o.stop].length){
         ride.chat=null;
         if(!save.chats.includes(o.stop)){
            save.chats.push(o.stop);finish(o.stop)
         }
      }else o.length=2.794+carriage[o.stop][o.j][1].length*.039
   }
}
