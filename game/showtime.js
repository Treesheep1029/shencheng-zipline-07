import * as T from 'three';
import {finales} from './story';
import {relics} from './spirits';
import {revelry} from './skyburst';
import {$,one,all,cls,html,set,key,pad,cap,icon,action,ibtn,style,swatch,bars,saveFile} from './design';
const {sin,cos,PI,min,max}=Math,duration=24.6;
const cues=[.72,3.86,5.91,10.33,14.24,17.64,18.93,20.73,22.04];
const smooth=a=>a*a*(3-2*a);
export function showtime(g,api){
 let past,show,cast,choice,k,age=0,paused=false,silent=false,cutTime=0,hidden=false,drawn=false,done=false,lightShow;
 const {cam,weather,scene}=g;
 let open=0;
 let locate=new T.Vector3(),aim=new T.Vector3(),center=new T.Vector3(),dst=new T.Vector3();
 const poses=[
    [[-85,86,531],[-82,99,219],0],
    [[88,94,-126],[416,85,-111],PI*.5],
    [[-306,118,89],[125,108,88],PI*.5]
 ];
 function draw(){
   const data=api.data;k=data.k;choice=finales[k];
   document.body.classList.add('inEnding');
   let mask=[g.ped,...g.fly.effects.trails,g.fly.effects.group,g.fly.effects.socket,g.art.layer,g.art.life];
   if(!g.onFoot&&g.active)mask.push(g.car.mesh);
   past={position:cam.position.clone(),q:cam.quaternion.clone(),fov:cam.fov,t:g.time,
         weather:{...weather},energy:g.U.fEnergy.value,event:g.U.fEvent.value,scan:g.U.fScan.value.clone(),mask:mask.map(o=>[o,o.visible])};
   for(let o of mask)o.visible=false;
   g.festival.park();show=g.festival.get(k);show.root.visible=true;
   if(!lightShow)lightShow=revelry(scene);
   weather.live=false;weather.quick(22.18,0);
   g.U.fEnergy.value=0;g.U.fEvent.value=.72;g.U.fScan.value.w=-1;
   age=0;open=0;done=false;paused=false;hidden=false;drawn=false;
   api.layer.innerHTML='<div class="matte topMat"></div><div class="matte bottomMat"></div><div id="recapper" style="--signal:'+swatch(choice.hue)+'"><div class="aired">'+icon('radio')+'<b>FM 107.7</b> 　零点特别直播</div><div class="episodeEnd"><small>午夜电台　 ·　 '+pad(k+1)+'</small><h1>'+choice.name+'</h1><i></i></div><p id="narrative"></p><div class="endControls">'+ibtn('filmshot','camera','保存当前画面')+ibtn('still','pause','暂停播放')+action('cut','跳过 '+icon('next'),'skipPiece')+'</div><div class="movieLine"><i id="airTime"></i></div></div><div id="shutters"></div>';
   update(0,true)
 }
 function interrupt(){
    if(done||!past)return;
    done=true;let fn=api.data?.fn;
    fn?.()
 }
 function act(a){
    if(a==='cut')interrupt();
    else if(a==='still'){
      paused=!paused;let b=one('[data-act="still"]');b.title=paused?'继续播放':'暂停播放';b.innerHTML=icon(paused?'play':'pause')
    }else if(a==='filmshot'){
       pose(0);
       let title=choice.name;
       g.renderer.domElement.toBlob(blob=>{if(blob)saveFile(blob,'申城飞索·'+title+'.png')});
       g.sound.fx('camera',.84)
    }
 }
 function key(k,repeat){
   if(repeat)return;
   if(k==='h'){hidden=!hidden;$('recapper').hidden=hidden}
   else if(k===' '||k==='f')act('still');
   else if(k==='p')act('filmshot');
   else if(['enter','esc','back'].includes(k))act('cut')
 }
 function emit(t,dt){
    for(let [j,hit] of cues.entries()){
      if(t>=hit&&t-dt<hit){
         if(j===0)g.sound.fx('tune',.53);
         else if(j===1)g.sound.fx(relics[k].tone,k===2?.396:.58);
         else if(j>4||k>0)g.sound.fx('fireworks',j>4?.756:.46,j%2?.42:-.43)
      }
    }
 }
 function pose(dt){
    const t=age,c=g.book.save.settings.soften;
    const actor=show.root;
    const horizon=max(.97,min(2.26,cam.aspect));
    let fade=0,zoom=53;
    function look(u,v,w,x,y,z,fov){
       locate.set(u,v,w);aim.set(x,y,z);zoom=fov
    }
    function local(x,y,z,v){
       v.set(x,y,z).applyQuaternion(actor.quaternion).add(actor.position)
    }
    function track(x,y,z,X,Y,Z,fov){
       local(x,y,z,locate);local(X,Y,Z,aim);zoom=fov
    }
    const p=poses[k],h=cap((t-3.65)/12.68);
    center.fromArray(p[0]);dst.fromArray(p[1]);
    actor.position.copy(center.lerp(dst,h));actor.position.y+=3.6*sin(t*.945+k);
    actor.rotation.set(k===2?.023:.08*cos(t*.94),-p[2],k===2?0:.048*sin(t*1.21),'YXZ');actor.visible=true;
    show.update(t*.95);
    if(t<3.76){
       let a=t/3.76;actor.visible=false;
       look(752-a*6,37+a*18,270-14*a,697,54+a*5,205,57-7*a)
    }else if(t<9.4){
       const f=smooth(cap((t-3.76)/5.64));
       if(k===0)track(19+18*f,2.4+4*f,-30+6*f,0,.31,-8+9*f,46+3*f);
       if(k===1)track(8+10*f,3.6+4*f,-21+f*3,0,1.07,-1.83,55);
       if(k===2)track(12+12*f,4+2.47*f,-22-f*1.9,0,.19,-2+9*f,46);
    }else if(t<16.51){
       const f=smooth(cap((t-9.4)/7.11));
       if(k===0)track(56-8*f,8+9*f,-23+52*f,0,1.08,3.4,42);
       if(k===1)track(76,13+11*f,-11+46*f,0,1.02,36,49);
       if(k===2)track(62+4*f,14-9*f,-12+57*f,0,.12,24,44.6)
    }else{
       let f=cap((t-16.51)/(duration-16.51));
       actor.position.set(-91-8*sin(PI*f),70+14*sin(f*PI),495-309*f);actor.rotation.set(.071*cos(t),.082,0,'YXZ');
       look(9.1-11.61*f,33+17.7*f,446-8*f,-181,73+8*f,293,56-5*f);
       weather.hour=22.18+smooth(cap((f-.29)/.71))*7.66;
       if(weather.hour>24)weather.hour-=24
    }
    if(c&&t>3.76&&t<16.51){
       const mod=k===0?1:1.34;
       track(57*mod,13,-27,0,0,k===0?1:21,48)
    }
    if(cam.aspect<1.35){
       let r=1.41/max(cam.aspect,.53);
       locate.sub(aim).multiplyScalar(min(1.84,1+.62*(r-1))).add(aim);
       zoom+=min(23,10*(r-1))
    }
    cam.position.copy(locate);cam.lookAt(aim);cam.fov=zoom;cam.updateProjectionMatrix();
    if(!c)for(let q of [3.76,9.4,16.51])fade=max(fade,cap(1-Math.abs(t-q)/.273));
    fade=max(fade,cap(1-t/.63),cap((t-duration+.94)/.93));
    $('shutters').style.opacity=fade.toFixed(3);
    let ui=one('.episodeEnd'),words=t<3.75?'午夜好，申城。':t<9.4?'':t<16.51?choice.text:t<22.66?choice.reply:'';
    set('narrative',words);
    cls(ui,'liveTitle',t>4.08&&t<9.05);
    $('airTime').style.transform='scaleX('+cap(t/duration)+')';
    lightShow.pose(t,k,c,g.renderer.domElement.height);
    g.cinematic(dt);drawn=true
 }
 function update(dt,dirty){
    if(!past)return true;
    if(!paused){age+=dt;emit(age,dt)}
    if(age>=duration){interrupt();return true}
    if(!drawn||!paused||dirty)pose(paused?0:dt);
    return true
 }
 function hide(){
    if(!past)return;
    const tx=past;past=null;
    if(show)show.root.visible=false;
    lightShow?.hide();
    Object.assign(weather,tx.weather);
    for(let [o,b] of tx.mask)o.visible=b;
    g.U.fEnergy.value=tx.energy;g.U.fEvent.value=tx.event;g.U.fScan.value.copy(tx.scan);
    cam.position.copy(tx.position);cam.quaternion.copy(tx.q);cam.fov=tx.fov;cam.updateProjectionMatrix();
    g.rewind(tx.t);
    g.tweaked()
 }
 return {draw,act,key,update,hide,get elapsed(){return age},scrub(t){age=t;paused=true;pose(0)}}
}
