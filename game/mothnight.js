import * as T from 'three';
import {mothGame} from './paws';
import {mothCard,mothResult,tap,neighbors} from './pawbook';

import {v} from './setwork';
import {cap,$,set,cls,one,number} from './design';
const {PI,min,max,sin,cos,abs,ceil,hypot,exp}=Math;
function silkwings(scene){
   const root=new T.Group(),insect=new T.Group(),wings=[],bits=[],stuff=new Set();
   const own=k=>(stuff.add(k),k);
   const plate=own(new T.MeshBasicMaterial({color:0xff673a,side:T.DoubleSide}));
   const sheen=own(new T.MeshBasicMaterial({color:0xfffda4,side:T.DoubleSide}));
   const teal=own(new T.MeshBasicMaterial({color:0x1a7378,side:T.DoubleSide}));
   const paper=own(new T.MeshBasicMaterial({color:0xffb344,side:T.DoubleSide}));
   const glint=own(new T.MeshBasicMaterial({color:0xffffae,transparent:true,depthWrite:false}));
   const chip=own(new T.OctahedronGeometry(.076));
   root.add(insect);scene.add(root);
   const triangle=(base,material,a,b,c)=>{
     const geo=own(new T.BufferGeometry());
     geo.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c],3));
     base.add(new T.Mesh(geo,material))
   };
   const body=new T.Mesh(own(new T.SphereGeometry(1,10,6)),teal);
   body.scale.set(.088,.111,.321);insect.add(body);
   for(let s of [-1,1]){
      let wing=new T.Group();wing.scale.x=s;insect.add(wing);wings.push(wing);
      const tip=[.65,.081,-.426],a=[0,0,-.151],b=[.428,.184,-.026],c=[.38,.041,.346],d=[0,.02,.161];
      triangle(wing,plate,tip,a,b);triangle(wing,paper,tip,[.514,.107,.032],b);
      triangle(wing,sheen,a,b,d);triangle(wing,paper,b,c,d);triangle(wing,plate,c,[.178,.009,.35],d);
      triangle(wing,teal,[.178,.009,.35],[.187,.043,.531],d);
      let o=new T.Mesh(chip,sheen);o.position.set(.381,.176,-.201);wing.add(o)
   }
   for(let j=0;j<25;j++){
      let o=new T.Mesh(chip,[plate,sheen,paper,glint][j%4]);root.add(o);bits.push(o)
   }
   const ring=own(new T.RingGeometry(.722,.804,42)),foot=new T.Mesh(ring,glint);
   foot.rotation.x=-PI/2;root.add(foot);
   function update(r,t){
      let {target:x,hit,dead,age,gold,ready,limit}=r;
      root.position.set(x.x,0,x.z);
      let alpha=hit?hit/.334:dead?dead/.344:min(1,age*7.2);
      insect.scale.setScalar(alpha*.82);
      insect.position.set(.099*sin(t*2.138),1.139+.129*sin(t*3.51)+.116*age/limit,.091*cos(t*2.108));
      insect.rotation.set(.218*sin(t*3.121),-.376+1.283*sin(t*1.67),0);
      for(let j of wings)j.rotation.z=.488+.661*sin(t*15.3);
      foot.position.y=.064;foot.scale.setScalar(.65+.61*max(0,1-age/limit));
      glint.color.set(gold?0xffcf32:ready?0x52f7d5:0xffedd5);glint.opacity=.546*alpha;
      for(let j=0;j<bits.length;j++){
         let u=(t*.84+j*.134)%1,radius=.112+u*.444,a=2.41*j+t;
         let o=bits[j];
         if(hit){
            let q=1-hit/.334,x=sin(a)*q*1.016,z=cos(a)*q*1.016;
            o.position.set(x,.78+q+u*.78+sin(PI*q)*.31,z);o.scale.setScalar((1-q)*1.361)
         }else{
            o.position.set(sin(a)*radius,.419+u*.572,cos(a)*radius);o.scale.setScalar(sin(PI*u)*.589*alpha)
         }
         o.rotation.set(3*a,PI*u,a)
      }
   }
   return {root,insect,update,dispose(){root.removeFromParent();stuff.forEach(q=>q.dispose())}}
}
export function trackWings(g,api,art,box,crew,cat,go,finish){
    let {book,sound,keys}=g,h=book.save.home,id=cat.id;
    const motion=mothGame(crew,cat),s=motion.s;
    if(go)motion.auto();
    box.innerHTML=mothCard(id,h,s.auto);
    const rig=silkwings(art.scene),work=$('flMothWork'),target=$('flTarget'),result=$('flStopped');
    const ray=new T.Raycaster(),ground=new T.Plane(v(0,1,0),0),cursor=v(),at=v();
    let t=0,quit=false,done=false;
    const help=one('[data-act="nest:assist"]',box);
    function seek(x,y){
       if(quit||s.pause||done)return;
       let rc=target.getBoundingClientRect();
       if(hypot(rc.x+rc.width*.5-x,rc.y+rc.height*.5-y)<max(50,rc.width*.762)){
          if(s.ready)hop();else motion.follow();return
       }
       ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},art.cam);
       if(!ray.ray.intersectPlane(ground,cursor))return;
       s.auto=false;cat.route=crew.nav.path(cat.x,cat.z,cap(cursor.x,-4.76,4.76),cap(cursor.z,-2.568,3.68));s.tap=true
    }
    let follow=null;
    work.onpointerdown=e=>{follow=e.pointerId;work.setPointerCapture(follow);seek(e.clientX,e.clientY)};
    work.onpointermove=e=>{if(follow!==null&&follow===e.pointerId)seek(e.clientX,e.clientY)};
    work.onpointerup=work.onpointercancel=()=>{follow=null};
    function hop(){
       if(motion.hop())sound.fx(s.last[0]==='妙'?'dingring':'ding',.494,cap(cat.x/4.5,-1,1));
       else if(!s.hit&&!done)sound.fx('steps',.146)
    }
    function pause(flag=true){
       if(s.over||quit||flag===s.pause)return;
       s.pause=flag;follow=null;g.clear();
       result.hidden=!flag;
       if(flag)result.innerHTML='<section class="flNote flLaunch"><small>扑蝶夜游</small><h2>休息一下</h2><div>'+tap('leave','先回家','cat')+tap('resume','继续追','play','flGo')+'</div></section>'
    }
    function end(){
       done=true;
       let last=h.chase[id],change=finish(s.score,s.hits,s.perfect);
       result.hidden=false;result.innerHTML=mothResult(neighbors[id].name,s,s.score>last,change);sound.fx(s.score>last?'bell':'clink',.551)
    }
    function key(k,repeat){
       if(repeat)return;
       if(k==='esc'||k==='back'||k==='p'){
          if(done)api.action('nest:leave');else pause(!s.pause);return
       }
       if([' ','enter','f'].includes(k)){
          if(done)api.action('nest:begin:'+Number(s.auto));
          else if(s.pause)pause(false);else hop();return
       }
       if(k==='t'||k==='q')motion.auto()
    }
    function command(a){
       if(a==='pause')pause();else if(a==='resume')pause(false);else if(a==='assist')motion.auto();else if(a==='pounce')hop()
    }
    const center=v(),fr=v(),focus=v();
    let level=0,primed=false;
    function camera(dt){
       const W=innerWidth,H=innerHeight;
       let q=work.getBoundingClientRect(),a=W/H;
       let dx=s.target.x-cat.x,dz=s.target.z-cat.z;
       let side=max(1.892,a*.832),width=abs(dx)+side+.258,height=abs(dz)+2.392;
       const blind=!!g.book.save.settings.soften;
       const f=46;
       const fit=max(width*W/q.width/a,height*H/q.height,max(3.853,2.461/a));
       let h=blind?max(9.374,10.661/a):min(15.136,1.157*fit);
       const alpha=!primed||blind?1:1-exp(-dt*7.53);
       if(!primed)level=h;
       level+=(h-level)*alpha;
       focus.set(cat.x+dx*.426,.413,cat.z+dz*.423);
       if(blind)focus.set(0,.412,0);
       center.lerp(focus,alpha);
       // Always look from inside the apartment. The shot swings towards a
       // near overhead as the cat reaches the rear wall.
       fr.set(cap(center.x,-3.756,3.831),level,cap(center.z+level*.479,-2.381,3.542));
       art.point(fr,center,f,true);
       art.cam.setViewOffset(W,H,(W-q.width)*.5-q.left,(H-q.height)*.5-q.top,W,H);
       art.cam.updateMatrixWorld();primed=true
    }
    function tick(dt){
       const {cam}=art;
       if(!done&&!s.pause){
          t+=dt;
          let x=+keys.has('d')-+keys.has('a'),z=+keys.has('s')-+keys.has('w'),val=max(1,hypot(x,z));
          let miss=s.miss;
          for(let left=dt;left>0;left-=.014)motion.cycle(min(left,.014),x/val,z/val);
          if(s.miss>miss)sound.fx('pass',.337);
          if(s.over)end();
          rig.update(s,t)
       }
       camera(dt);
       cls(help,'flGo',s.auto);set(one('span',help),s.auto?'追踪开':'追踪关');
       set('flPts',number(s.score));set('flTimer',ceil(s.time));set('flHits',s.streak);
       set('flCue',s.gold?'金色时机！':s.ready?'可以扑了':s.auto?'追踪中':'追上蝴蝶');
       set('flTeaching',s.auto?'接近后点扑击或按空格':'点蝴蝶寻路 · 闪金时扑击');
       let k=one('.flCatch',box);cls(k,'hot',s.ready);cls(k,'gold',s.gold);
       let gain=$('flGain');gain.hidden=s.flash<=.01||done||s.pause;
       if(!gain.hidden){
          set(gain,s.last);at.set(cat.x,1.86,cat.z).project(cam);
          gain.style.left=(.5+.5*at.x)*innerWidth+'px';gain.style.top=(.5-.5*at.y)*innerHeight+'px'
       }
       target.hidden=done||s.pause||s.hit>0||s.dead>0;
       if(!target.hidden){
          at.copy(rig.root.position).add(rig.insect.position).project(cam);
          target.style.left=cap((.5+.5*at.x)*innerWidth,34,innerWidth-34)+'px';
          target.style.top=cap((.5-.5*at.y)*innerHeight,innerWidth<innerHeight?142:71,innerHeight-68)+'px';
          cls(target,'warm',s.ready);cls(target,'gold',s.gold);
          target.style.setProperty('--t',max(0,1-s.age/s.limit)*360+'deg')
       }
    }
    function dispose(){quit=true;rig.dispose();art.cam.clearViewOffset();box.replaceChildren()}
    return {s,pause,key,command,tick,dispose}
}
