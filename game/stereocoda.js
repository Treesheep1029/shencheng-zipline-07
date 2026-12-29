// The last letter is performed over the river with the player's own 3D rigs.
// The camera tracks the middle of the formation. This is also the only place
// where two pilots can fly the same limited-edition record set side by side.
import * as T from 'three';
import {person} from './people';
import {themes,glider} from './wings';
import {seasonWake} from './skyfeather';
import {stagePilot} from './pace';
import {borrowCity} from './tracking';
import {action,saveFile,html,icon,bars,pad,set} from './design';
const {sin,cos,min,max,PI,atan2,hypot}=Math;
const clip=t=>min(1,max(0,t));
const curve=v=>v*v*(3-2*v);
const byCity=new WeakMap();
const notes=[
 ['零七号听众','阿七，白露，我是浦江上开末班渡轮的。'],
 ['零七号听众','你们修好钟楼那台收音机的时候，我正从对岸出发。'],
 ['零七号听众','船舱里有个下了夜班的姑娘，抱着头盔睡着了。'],
 ['零七号听众','听见你们的报时，她醒过来往窗外看了一眼。'],
 ['零七号听众','她说，哎，快到家了。'],
 ['白露','今夜最后一首歌，送给还在路上的人。'],
 ['阿七','还有开船的师傅。我们明晚见。']
];
const buttons=(id,mark,label,more='')=>action('mixer:'+id,icon(mark)+more,'dsTool','aria-label="'+label+'" title="'+label+'"');
function props(g){
   const view=new T.Group();g.scene.add(view);
   const actors=[0,1].map(role=>{
      const mesh=person(0,role);mesh.userData.paint(themes[22]);
      const wing=glider(mesh);wing.recolor(22);view.add(mesh);
      const wake=seasonWake(view);wake.pick(22);
      return {mesh,wing,wake,p:{mesh,gliding:true,air:true,hooked:false,foldR:1,foldL:1,burst:0,zip:false}}
   });
   const props={view,actors};byCity.set(g,props);return props
}
function path(t){
   const a=t*.336-.73,b=t*.238-.22,c=t*.616-1.23;
   const x=-77-34*sin(a),z=443-15.436*t,y=73+18*sin(b)+4.55*cos(c);
   const vx=-11.424*cos(a),vz=-15.436,vy=4.284*cos(b)-2.803*sin(c);
   return {x,y,z,a:atan2(vx,-vz),vx,vz,vy,speed:hypot(vx,vz),bank:.245*sin(a)}
}
function download(g,draw){
   const cv=g.renderer.domElement,renderer=g.renderer;
   let scale=max(1,2560/max(cv.width,cv.height)),ratio=scale/renderer.getPixelRatio();
   const copy=document.createElement('canvas');
   try{
      if(scale>1.002)renderer.setSize(Math.round(cv.width*ratio),Math.round(cv.height*ratio),false);
      draw(0,true);
      copy.width=cv.width;copy.height=cv.height;
      copy.getContext('2d').drawImage(cv,0,0);
   }finally{g.resize()}
   copy.toBlob(blob=>{if(blob)saveFile(blob,'申城飞索·双声道夜航.png')},'image/png');
   g.sound.fx('camera',.64)
}
export function finalFlight(g,layer){
   const {cam,visual}=g,{view,actors}=byCity.get(g)||props(g),restore=borrowCity(g);
   actors.forEach((a,i)=>a.mesh.userData.outfit(g.book.save.wardrobe.worn[i]));
   const calm=g.book.save.settings.soften;
   let playing=!calm,t=calm?2:0,now=-1,angle=0,mode=0;
   const goal=new T.Vector3(),eye=new T.Vector3(),across=new T.Vector3(),up=new T.Vector3(),relative=new T.Vector3();
   const duration=4.86,total=duration*notes.length;
   const s=g.book.save;
   view.visible=true;g.weather.live=false;g.weather.quick(19.677,0);
   visual.aperture=.091;visual.cabin=0;visual.streaks=false;
   for(let {wake} of actors)wake.clear();
   html(layer,'<section class="dsCoda"><header><div>'+bars(13)+'<div><b>FM 89.6　/　最后的广播</b><small>下一秒同频　·　夜航特别节目</small></div></div><nav>'+
     buttons('camera','camera','保存夜航照片 P')+buttons('director','aim','切换机位 V')+buttons('exit','close','返回选关')+'</nav></header>'+
     '<footer><article><b id="dsFrom"></b><p id="dsSay"></p><aside>'+
     buttons('previous','left','上一句 ←')+buttons('roll',playing?'pause':'play','播放与暂停')+buttons('skip','right','下一句 →')+
     '<div class="dsReel">'+notes.map((_,i)=>action('mixer:seek:'+i,'<i></i>','dsTick','aria-label="跳到第 '+(i+1)+' 段"')).join('')+'</div>'+
     '<span id="dsTrack"></span></aside></article><div class="dsEarn"><small>'+icon('check')+' 已入库　/　23</small><h2>双声道纪念翼</h2>'+
     action('mixer:take',(s.theme===22?'已装备 · 返回':'装备飞翼')+icon('wing'),'dsReady')+
     '</div></footer></section>');
   const scene=layer.querySelector('.dsCoda');
   let drag=null;
   scene.onpointerdown=e=>{
      if(drag||e.target.closest('button')||e.button>0)return;
      drag={x:e.clientX,a:angle,id:e.pointerId};scene.setPointerCapture(e.pointerId)
   };
   scene.onpointermove=e=>{if(e.pointerId===drag?.id)angle=drag.a+(drag.x-e.clientX)*5/innerWidth};
   scene.onpointercancel=scene.onpointerup=scene.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
   const slots=[...layer.querySelectorAll('.dsTick i')];
   const play=layer.querySelector('[data-act="mixer:roll"]');
   function line(k){
      return g.book.save.settings.soften?2+(k%2)*1.7:t
   }
   function draw(dt,photo=false){
      let next=t+(playing?min(.081,dt):0);
      if(next>=total){next=total-.001;playing=false;g.sound.stopVoice('panel');html(play,icon('repeat'))}
      t=next;
      const k=Math.floor(t/duration),f=t/duration-k;
      if(k!==now){
         now=k;
         set('dsFrom',notes[k][0]+'　/　来信 '+pad(k+1));
         set('dsSay',notes[k][1]);set('dsTrack',pad(k+1)+' / 07');
         g.sound.stopVoice('panel');
         if(playing)g.sound.cue(notes[k][1],'',f*duration);
      }
      for(let [j,v] of slots.entries())v.style.transform='scaleX('+clip(t/duration-j)+')';
      let time=line(k);
      let lead=path(time),s=sin(lead.a),c=cos(lead.a);
      let portrait=cam.aspect<.921;
      let rig=mode?mode:[1,2,3,2,1,4,1][k];
      const w=calm?.5:curve(f);
      const [rot,dolly,lift,shift,rise]=[
         [],[-.093+.199*w,15.4-2.1*w,5.8-1.31*w,0,1.52],
         [.515-.821*w,12.16-w*.762,3.782+1.92*w,-1.18,1.291],
         [2.36+.973*w,13.31,1.02+.51*w,0,.85],
         [-1.9+.91*w,13.37,6.94-3.0*w,.784,1.116]
      ][rig];
      const side=4.728+.362*sin(time*1.077);
      let forward=1.723*cos(time*.841);
      if(portrait)forward+=1.453;
      let riders=[];
      for(let [i,o] of actors.entries()){
         let sign=i===0?-1:1;
         let p=o.p;Object.assign(p,lead);
         p.x+=sign*(c*side+s*forward);
         p.z+=sign*(s*side-c*forward);
         p.y+=sign*(.988*sin(time*1.04+.769)+.274);
         p.a+=.03*sign*cos(time);
         p.bank+=.113*sign*cos(time*.931);
         let age=time+51.111+i*.107;
         stagePilot(o.mesh,p,age,dt);o.wing.pose(p,dt&&playing&&!calm?dt:.313,age);riders.push([o,age])
      }
      cam.fov=portrait?48.81:51.26;
      const a=rot+angle-lead.a,fx=sin(a),fz=cos(a),py=rise+lead.y;
      goal.set(lead.x+c*shift,py,lead.z+s*shift);
      const pitch=atan2(lift,dolly),sn=sin(pitch),cs=cos(pitch),ty=Math.tan(cam.fov*PI/360);
      eye.set(fx*cs,sn,fz*cs);
      across.set(fz,0,-fx);up.set(-fx*sn,cs,-fz*sn);
      // The front wing can occlude the other pilot or cross the titles.
      // Fit tips and feet to the frame in perspective, including bank.
      const center=photo?0:portrait?.21:.176;
      const edgeX=.948,high=photo?.944:.783,low=photo?-.944:innerHeight<516?-.314:-.415;
      let d=hypot(dolly,lift);
      function include(x,y,z){
         relative.set(x,y,z).sub(goal);
         const depth=relative.dot(eye),side=relative.dot(across)/(ty*cam.aspect),h=relative.dot(up)/ty;
         d=max(d,depth+Math.abs(side)/edgeX,(h+high*depth)/(high-center),(-h-low*depth)/(center-low))
      }
      for(let {p} of actors){
         include(p.x,p.y-.15,p.z+1.106);
         for(let j of [-1,1])for(let q of [-1,1]){
             const x=4.38*j,y=p.y+1.837-p.bank*x*.73,z=q*1.43;
             const X=p.x+c*x-s*z,Z=p.z+s*x+c*z;
             include(X,y-.45,Z);include(X,y+.853,Z)
         }
      }
      cam.position.copy(goal).addScaledVector(eye,d).addScaledVector(up,-ty*d*center);
      cam.rotation.set(-pitch,a,0,'YXZ');cam.updateProjectionMatrix();
      for(let [o,h] of riders)o.wake.draw(o.p,h,playing?dt:0,o.wing.open,cam);
      visual.focus=cam.position.distanceTo(goal);
      g.playback(time+51.111,goal)
   }
   function act(k,n){
      if(k==='roll'){
         if(t>total-.01)t=0;
         playing=!playing;now=-1;g.sound.stopVoice('panel');html(play,icon(playing?'pause':'play'))
      }
      if(k==='seek'||k==='previous'||k==='skip'){
         let next=k==='seek'?Number(n):(Math.floor(t/duration)+notes.length+(k==='skip'?1:-1))%notes.length;
         t=duration*next+.001;now=-1;g.sound.stopVoice('panel');html(play,icon(playing?'pause':'play'))
      }
      if(k==='muteMove'){
         if(playing){playing=false;g.sound.stopVoice('panel');html(play,icon('play'))}
      }
      if(k==='director'){mode=(mode+1)%5;angle=0;g.sound.fx('tune',.31);g.toast(mode?['','追风','斜后方','迎面','侧航'][mode]+'机位':'自动运镜',1.05)}
      if(k==='camera')download(g,draw);
   }
   function hide(){
      g.sound.stopVoice('panel');view.visible=false;for(let o of actors)o.wake.clear();restore()
   }
   draw(0);
   return {draw,hide,act,get time(){return t},get view(){return view}}
}

