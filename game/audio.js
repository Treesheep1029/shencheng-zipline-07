// Offline recordings. See CREDITS_AUDIO.md for the licensed effects.
import {findTake,takeById} from './castAudio';
import {districtNo,QUAY,BANK} from './topo';
const files=AUDIO;
import {voiceDeck} from './voicedeck';
import {songs} from './playlist';
export {songs};
const getSong=id=>songs.find(s=>s.id===id);
const levels={master:.76,music:.61,fx:.77,env:.63,voice:.96,channel:'auto'};
const baseVolume={pass:.48,dash:.47,hit:.68,latch:.49,door:.54,ui:.44,radioTune:.45,ding:.55,wings:.81,camera:.71,tune:.84,scan:.34,skid:.33};
const isUrl=s=>typeof s==='string'&&(/^(?:https?:|\.{0,2}\/)/.test(s));
const b64=name=>{
  const s=name.startsWith('data:')?name:files[name],b=atob(s.slice(s.indexOf(',')+1)),bytes=new Uint8Array(b.length);
  for(let j=0;j<b.length;j++)bytes[j]=b.charCodeAt(j);
  return bytes.buffer
};
const loadBytes=name=>{
  const s=(name.startsWith('data:')||isUrl(name))?name:files[name];
  if(!s)return Promise.reject(Error('missing audio: '+name));
  if(s.startsWith('data:'))return Promise.resolve(b64(s));
  return fetch(s).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()})
};
const cap=(x,b=1)=>Math.max(0,Math.min(b,x)),approach=(a,b,t)=>a+(b-a)*(1-Math.exp(-t));
export function audio(on,options={},changed=()=>{}){
 let config={...levels,...options},ctx,master,fxBus,envBus,radio,analyser,meter,radioBands,radioLevels,playing=false,active=false,quiet=false;
 let decoded={},loops={},decks=[],songId='',resolved='',autoTime=0,trackTime=0;
 let spoken=null,archive=null,stopRadio=false,panelTake=null,caption=null;
 function clearCaption(){
   caption?.remove();caption=null
 }
 function stationVoice(id){
   archive?.stop('station');
   const clip=takeById('fm_'+id);
   if(!clip||!archive||archive.pending||spoken?.pending||!config.master||!config.voice||!config.music)return;
   archive.start(clip.text,clip.who,'station',0,undefined,clip);
   if(config.captions!==false){
     caption=document.createElement('div');
     caption.className='fmSubtitle';caption.textContent=clip.name+'　'+clip.text;
     document.body.appendChild(caption)
   }
 }
 // An overlay can borrow the archive head while the driving call is frozen.
 function cue(text,speaker='',offset=0){
   const clip=findTake(text,speaker);
   if(clip&&clip===panelTake)return clip.duration;
   archive?.stop('panel');panelTake=null;
   if(!clip||!active||!on||!config.master||!config.voice||archive?.kind==='archive'||spoken?.audible)return 0;
   if(!ctx)start();
   if(!archive)return 0;
   panelTake=clip;
   return archive.start(text,speaker,'panel',offset,undefined,clip)
 }
 let recent={},failures=[],audioAvailable=true;
 const ambient=['rain','river','street','spindrift','zaodian'],engine=['motor','wind','steps','impeller','tiltrotor'];
 const pause=()=>{
    if(ctx&&ctx.state==='running')ctx.suspend().catch(()=>{});
    for(let e of decks)if(e.clip&&!e.clip.paused)e.clip.pause()
 };
 function badge(){
    let u=document.querySelector('#sound use');if(u)u.setAttribute('href',on?'#i-audio':'#i-mute');
    document.body.classList.toggle('silent',!on)
 }
 function gain(node,value,seconds=.047){
    if(!ctx||!node||!Number.isFinite(value))return;
    node.gain.setTargetAtTime(Math.max(0,value),ctx.currentTime,seconds)
 }
 function applyVolume(){
   if(!ctx)return;
   if(archive?.kind!=='station')clearCaption();
   gain(master,on&&active?config.master:0,.023);
   const talking=(spoken?.audible||archive?.audible)&&config.voice>.001;
   spoken?.volume(config.voice);archive?.volume(config.voice);
   gain(fxBus,config.fx*(quiet?.32:1)*(talking?.55:1),talking?.039:.148);
   gain(envBus,config.env*(quiet?.47:1)*(talking?.51:1),talking?.06:.226);
   gain(radio,config.music*(quiet?.46:.77)*(talking?.389:1),talking?.058:.296)
 }
 function launchLoop(id){
   if(!ctx||!decoded[id])return;
   let voice=ctx.createBufferSource();voice.buffer=decoded[id];voice.loop=true;
   let vol=ctx.createGain();vol.gain.value=0;
   voice.connect(vol);vol.connect(ambient.includes(id)?envBus:fxBus);voice.start(0);
   loops[id]={voice,vol}
 }
 function start(){
   if(!on||!active||!audioAvailable)return;
   try{
     if(!ctx){
        const Factory=window.AudioContext||window.webkitAudioContext;if(!Factory){audioAvailable=false;return}
        ctx=new Factory({latencyHint:'interactive'});
        master=ctx.createGain();fxBus=ctx.createGain();envBus=ctx.createGain();radio=ctx.createGain();
        master.gain.value=0;fxBus.connect(master);envBus.connect(master);radio.connect(master);
        analyser=ctx.createAnalyser();analyser.fftSize=128;analyser.smoothingTimeConstant=.72;
        meter=new Uint8Array(analyser.frequencyBinCount);
        master.connect(analyser);analyser.connect(ctx.destination);
        // A second playhead borrows a reel without replacing a paused call.
        const reels=new Map();
        spoken=voiceDeck(ctx,master,loadBytes,applyVolume,failures,reels);
        archive=voiceDeck(ctx,master,loadBytes,applyVolume,failures,reels);
        spoken.freeze(stopRadio);
        for(let id of Object.keys(files))if(!getSong(id)&&!id.startsWith('spoken')){
           loadBytes(id).then(buf=>ctx.decodeAudioData(buf)).then(buffer=>{
              decoded[id]=buffer;
              if(ambient.includes(id)||engine.includes(id))launchLoop(id)
           }).catch(()=>{failures.push(id)})
        }
        for(let j=0;j<2;j++){
          let clip=new Audio();clip.preload='auto';clip.playsInline=true;
          let node=ctx.createMediaElementSource(clip),vol=ctx.createGain();
          vol.gain.value=0;node.connect(vol);vol.connect(radio);
          decks.push({clip,node,vol,id:'',url:'',power:0,target:0,trying:false});
        }
     }
     if(ctx.state!=='running')ctx.resume().catch(()=>{});
     playing=true;applyVolume();
     if(config.channel!=='off'){
        if(!songId||(!show&&config.channel!=='auto'&&config.channel!==songId))switchTo(config.channel==='auto'?resolved||'moon':config.channel,true);
        else for(let deck of decks)if(deck.target&&deck.clip.paused)play(deck)
     }
   }catch(e){failures.push('output');audioAvailable=false}
 }
 function play(deck){
   if(deck.trying||!on||!active)return;
   deck.trying=true;
   const pr=deck.clip.play();
   if(pr?.then)pr.then(()=>{deck.trying=false}).catch(err=>{deck.trying=false;if(err.name==='NotSupportedError'&&!failures.includes(deck.id))failures.push(deck.id)});
   else deck.trying=false
 }
 function switchTo(id,instant=false){
    if(!id||!getSong(id)||!files[id]||!decks.length||config.channel==='off')return;
    if(songId===id&&decks.some(e=>e.id===id&&!e.clip.ended))return;
    let deck=decks.find(q=>q.id===id)||decks.slice().sort((a,b)=>a.power-b.power)[0];
    let clip=deck.clip;
    if(deck.id!==id){
       if(deck.url)URL.revokeObjectURL(deck.url);
       clip.pause();deck.power=0;deck.vol.gain.value=0;
       if(files[id].startsWith('data:')){
          deck.url=URL.createObjectURL(new Blob([b64(id)],{type:'audio/mp4'}));
          clip.src=deck.url
       }else{
          deck.url='';
          clip.src=files[id]
       }
       deck.id=id;clip.loop=config.channel!=='auto';
    }else if(clip.ended)clip.currentTime=0;
    for(let e of decks)e.target=e===deck?1:0;
    if(instant){deck.power=1;gain(deck.vol,.6,.13)}
    songId=id;trackTime=0;play(deck);changed(getSong(id))
 }
 function fx(id,scale=1,pan=0){
   if(!ctx||!on||!active||!decoded[id]||ctx.state!=='running'||config.fx<=0)return;
   const time=ctx.currentTime;
   if(time-(recent[id]??-10)<(id==='hit'?.24:id==='door'?.21:id==='meow'?.918:id==='latch'?.094:id==='pass'?.108:.067))return;
   recent[id]=time;
   let voice=ctx.createBufferSource(),vol=ctx.createGain();
   voice.buffer=decoded[id];
   vol.gain.value=(baseVolume[id]||.42)*scale;voice.connect(vol);
   if(pan&&ctx.createStereoPanner){
     let stage=ctx.createStereoPanner();stage.pan.value=Math.min(1,Math.max(-1,pan));vol.connect(stage);stage.connect(fxBus)
   }else vol.connect(fxBus);
   voice.onended=()=>{voice.disconnect();vol.disconnect()};
   voice.start(0)
 }
 // Two real clock towers sound together. A listener hears the far one later.
 function peal(p,cam,indoor=false){
   if(!ctx||!on||!active||!decoded.bell||config.env<=0||config.master<=0||ctx.state!=='running')return;
   const axis=cam.matrixWorld.elements;
   const dx=24-p.x,dy=29.86-(p.groundY??p.y??0);
   for(let z of [108,384]){
      const dz=z-p.z,range=Math.hypot(dx,dy,dz);
      if(range>431)continue;
      const level=(indoor?.235:.491)*cap((431-range)/190)/(1+range*range/12651);
      if(level<.008)continue;
      const pan=.842*(dx*axis[0]+dy*axis[1]+dz*axis[2])/Math.max(range,3);
      let src=ctx.createBufferSource(),vol=ctx.createGain(),filter=ctx.createBiquadFilter();
      src.buffer=decoded.bell;
      src.playbackRate.value=z===108?.69:.773;
      filter.type='lowpass';filter.Q.value=.278;
      filter.frequency.value=(indoor?3100:12900)/(1+range*.016);
      vol.gain.value=level;
      src.connect(filter);filter.connect(vol);
      const node=ctx.createStereoPanner?.();
      if(node){node.pan.value=pan;vol.connect(node);node.connect(envBus)}
      else vol.connect(envBus);
      src.onended=()=>{src.disconnect();filter.disconnect();vol.disconnect();node?.disconnect()};
      src.start(ctx.currentTime+range/343)
   }
 }
 function amplitude(name,value,rate=1,t=.15){
    let q=loops[name];if(!q)return;
    gain(q.vol,value,t);
    if(Number.isFinite(rate))q.voice.playbackRate.setTargetAtTime(rate,ctx.currentTime,.055)
 }
 let last=-100,selected='moon',show=null;
 function endShow(){
    if(!show)return;
    const id=show.back;
    if(show.e.clip.playbackRate!==1)show.e.clip.playbackRate=1;
    show=null;
    if(on&&active&&id&&config.channel!=='off')switchTo(id)
 }
 function startShow(id){
    endShow();
    if(!on||!active||config.channel==='off'||config.music<.001||config.master<.001)return false;
    start();const back=songId||resolved||'moon';switchTo(id,true);
    const e=decks.find(q=>q.id===id);
    if(!e)return false;
    e.clip.currentTime=0;e.clip.loop=false;
    show={e,back,paused:false};play(e);return true
 }
 function head(){
    if(!show||!on||!active||ctx?.state!=='running'||failures.includes(show.e.id))return null;
    return show.e.clip.currentTime
 }
 function seekShow(t){
    if(!show||!Number.isFinite(t))return;
    const clip=show.e.clip;
    try{clip.currentTime=Math.max(0,Math.min(t,clip.duration||t))}catch{}
 }
 function paceShow(t,rate){
    if(!show||show.paused||!on||!active)return;
    const a=show.e.clip;
    if(a.readyState<1||a.seeking||a.ended)return;
    const error=t-a.currentTime;
    if(Math.abs(error)>.54)seekShow(t);
    const v=Math.max(.514,Math.min(1.077,rate+cap(Math.abs(error)-.075,.164)*Math.sign(error)*.44));
    if(Math.abs(a.playbackRate-v)>.014)a.playbackRate=v
 }
 function pauseShow(paused){
    if(!show)return;
    show.paused=paused;
    if(paused)show.e.clip.pause();else play(show.e)
 }
 // Listener-controlled pickup and panning for the in-world field recorder.
 function pickup(id,loop=false,offset=0){
    let voice=null,vol=null,panner=null,done=false,used=false;
    function set(a,x=0){
       if(done||!ctx)return;
       if(!voice&&decoded[id]&&on&&active&&a>.004&&!used){
          voice=ctx.createBufferSource();voice.buffer=decoded[id];voice.loop=loop;
          vol=ctx.createGain();vol.gain.value=0;voice.connect(vol);
          if(ctx.createStereoPanner){panner=ctx.createStereoPanner();vol.connect(panner);panner.connect(fxBus)}
          else vol.connect(fxBus);
          voice.onended=()=>{voice.disconnect();vol.disconnect();panner?.disconnect();used=true};
          if(offset<voice.buffer.duration)voice.start(0,Math.max(0,offset));else{used=true;voice.onended()}
       }
       if(vol)gain(vol,a,.061);
       if(panner)panner.pan.setTargetAtTime(Math.max(-1,Math.min(1,x)),ctx.currentTime,.048)
    }
    return {set,stop(){
       if(done)return;
       done=true;
       if(vol&&voice&&!used){
          gain(vol,0,.025);
          try{voice.stop(ctx.currentTime+.15)}catch{}
       }
    }}
 }
 function tick(driving,speed,gas,slide,time,air,world={},dt=.016){
   if(!ctx||!playing||!on||!active)return;
   const rev=Math.abs(speed||0),p=world.p||{x:0,z:0},rain=world.rain||0,heat=world.heat||0;
   let altitude=driving?p.groundY||0:p.y||0,level=cap(1-altitude/42);
   let edge=cap(1-Math.max(0,p.x-QUAY,BANK-p.x)/67);
   const gear=rev<9?0:rev<19?1:rev<29?2:3;
   const engineTone=cap(.67+rev*.051-gear*.293+(gas?.137:0),2.06);
   const boat=driving&&p.foil;
   let plane=world.vtol,rpm=plane?.rpm||0;
   amplitude('tiltrotor',plane?(plane.cabin?.136:.256)*cap(rpm*1.68):0,.64+.54*rpm,.101);
   amplitude('impeller',boat?.183+.152*cap(rev/28)+(gas?.091:0):0,.79+.94*cap(rev/39),.071);
   amplitude('spindrift',boat?(.021+.439*cap(rev/26))*(boat.leap>.28?.16:1)*boat.lift+boat.spray*.32:0,.78+.43*cap(rev/42),.097);
   amplitude('motor',driving&&!boat?.157+.134*cap(rev/24)+(gas?.089:0):0,engineTone,.058);
   amplitude('wind',plane?(.016+.247*cap(rev/54))*(plane.cabin?.54:1):(world.transit?.line?!world.transit.line.body&&world.transit.angle!==3:world.transit?.angle>=4)?.139*cap(rev/14):air?.103+cap(rev/46)*.28:driving?cap((rev-16)/36)*.111:0,.807+.47*cap(rev/50),.112);
   amplitude('steps',!air&&!driving&&!world.transit&&!plane?cap(rev/3)*(world.indoor?.22:.398):0,.78+cap(rev/10)*.53,.047);
   amplitude('rain',(world.indoor?.16:.726)*rain,1,.67);
   amplitude('river',(world.indoor?0:.41)*edge*(.25+.75*level),1,.61);
   let fair=!world.indoor&&Math.abs(p.x-122)<46&&Math.abs(p.z-532)<46?cap((13-altitude)/9)*cap((41-Math.hypot(p.x-122,p.z-532))/18):0;
   const lane=fair*cap(1.314-Math.hypot(Math.max(0,Math.abs(p.x-107)-6),p.z-531)/16.677);
   amplitude('zaodian',(.176*fair+.33*lane)*(driving?.426:1),1,.312);
   amplitude('street',(world.indoor?.023:.26+.27*level)*(1-edge*.78)*(driving?.67:1)*(1-.48*fair),1,.57);
   if(slide&&driving&&!boat&&rev>5&&time-last>1.24){last=time;fx('skid',.54+.54*cap(rev/26))}
   let zone=districtNo(p);
   let target=world.finale?'sunrise':world.track||(heat?'chase':zone===6||zone===1?'paper':driving?'speed':zone===9||zone===11?'radio':'moon');
   if(config.channel==='auto'&&!show){
      if(target!==selected){selected=target;autoTime=0}
      else autoTime+=dt;
      if(resolved!==target&&(autoTime>.99&&(heat||world.finale||world.track)||autoTime>2.91&&trackTime>8.25||!resolved)){
         resolved=target;switchTo(target)
      }
   }
   trackTime+=dt;
   for(let e of decks){
      if(!e.id)continue;
      const loop=show?.e!==e&&config.channel!=='auto';
      if(e.clip.loop!==loop)e.clip.loop=loop;
      const dest=config.channel==='off'?0:e.target;
      if(show?.paused&&show.e===e){if(!e.clip.paused)e.clip.pause();continue}
      if(dest>0&&e.clip.paused&&!e.clip.ended&&!e.trying&&ctx.state==='running')play(e);
      e.power=approach(e.power,dest,dt*(dest>0?2.39:2.99));
      gain(e.vol,.63*e.power,.035);
      if(!dest&&e.power<.004&&!e.clip.paused)e.clip.pause();
      if(dest>0&&!show&&config.channel==='auto'&&!quiet&&e.clip.duration>5&&(e.clip.ended||e.clip.duration-e.clip.currentTime<1.46)){
        let choices=driving?['speed','radio','moon','chase','cloudride']:['moon','paper','radio','sunrise','cloudride','warmglass'];
        let j=choices.indexOf(e.id);
        let v=heat||world.finale||world.track?target:choices[(j+1)%choices.length];
        if(v===e.id){
          if(e.clip.ended){e.clip.currentTime=0;play(e)}
        }else switchTo(v)
      }
   }
 }
 function select(channel,sound=true){
    if(channel!=='off'&&channel!=='auto'&&!getSong(channel))return;
    // A listener's explicit station selection cancels a temporary dedication.
    if(show)show.e.clip.playbackRate=1;
    show=null;config.channel=channel;archive?.stop('station');
    if(channel==='off'){
       for(let e of decks){e.target=e.power=0;e.clip.pause()}
       songId=''
    }else if(!on||!active){
       if(channel!=='auto'&&channel!==songId||channel==='auto'&&songId!==selected){
          songId='';resolved=selected
       }
    }else if(on&&active){
       start();switchTo(channel==='auto'?selected||'moon':channel,true);
       if(sound){fx(decoded.radioTune?'radioTune':'tune',.68);stationVoice(channel)}
    }
 }
 badge();
 return {
   // Copy only the already-playing FM source. No microphone or system
   // output is requested. A recorder owns and disconnects this extra branch.
   captureShow(){
      if(!show||!on||!active||!ctx?.createMediaStreamDestination||config.channel==='off'||!config.music||!config.master)return null;
      let deck=show.e,source=deck.node,node=ctx.createGain(),bus=ctx.createMediaStreamDestination();
      node.gain.value=0;source.connect(node);node.connect(bus);
      let done=false;
      return {track:bus.stream.getAudioTracks()[0],mix(v){
         if(!done)gain(node,on&&active&&show?.e===deck&&config.channel!=='off'&&config.music&&config.master?cap(v)*.94:0,.04)
      },close(){
         if(done)return;done=true;
         try{source.disconnect(node);node.disconnect()}catch{}
         for(let track of bus.stream.getTracks())track.stop()
      }}
   },
   fx,peal,cue,latch:()=>fx('latch',.87),select,tick,pickup,startShow,pauseShow,paceShow,endShow,head,seekShow,
   speak(text,role,kind='job',offset=0,preview){
      if(!on||!active||config.master<=0||config.voice<=0)return 0;
      if(!ctx)start();
      archive?.stop('station');
      if(kind!=='archive'&&archive?.kind==='panel'){archive.stop('panel');panelTake=null}
      return (kind==='archive'?archive:spoken)?.start(text,role,kind,offset,preview)||0
   },
   stopVoice(kind){if(!kind||kind==='panel')panelTake=null;spoken?.stop(kind);archive?.stop(kind)},
   get archiveProgress(){return archive?.fraction??1},
   get archivePlaying(){return !!archive?.pending},
   freezeVoice(v){stopRadio=!!v;spoken?.freeze(v)},
   get speaking(){return !!spoken?.pending},
   get voiceProgress(){return spoken?.fraction??1},
   get hasVoice(){return !!(on&&active&&config.voice>0&&config.master>0&&audioAvailable)},
   enable(v){on=!!v;badge();if(on)start();else{panelTake=null;spoken?.stop();archive?.stop();applyVolume();pause()}},
   active(v,soft=false){quiet=soft;active=!!v;if(active)start();else{applyVolume();pause()}},
   unlock(){if(on&&active&&(!ctx||ctx.state!=='running'))start()},
   apply(options){
      const prev=config.channel;
      Object.assign(config,options);
      if(!config.voice||!config.master){panelTake=null;spoken?.stop();archive?.stop()}
      if(!config.music)archive?.stop('station');
      if(config.captions===false)clearCaption();
      if(options.channel&&prev!==config.channel)select(options.channel,false);
      applyVolume()
   },
   quiet(v){quiet=v;applyVolume()},
   get song(){return config.channel==='off'?null:getSong(songId||(config.channel==='auto'?resolved||'moon':config.channel))},
   get enabled(){return on},get settings(){return {...config}},
   musicBands(){
      if(!ctx||!active||!on||!config.master||!config.music||config.channel==='off')return null;
      // Listen to the music bus alone. A traffic effect must not drive the meters.
      if(!radioBands){
         radioBands=ctx.createAnalyser();radioBands.fftSize=512;radioBands.smoothingTimeConstant=.56;
         radioBands.minDecibels=-88;radioBands.maxDecibels=-22;
         radioLevels=new Uint8Array(radioBands.frequencyBinCount);radio.connect(radioBands)
      }
      radioBands.getByteFrequencyData(radioLevels);return radioLevels
   },
   spectrum(){if(!analyser||!active||!on)return null;analyser.getByteFrequencyData(meter);return meter},
   status(){return {active,on,muted:!on,state:ctx?.state,voice:spoken?.status(),archive:archive?.status(),decoded:Object.keys(decoded),failures,tracks:decks.map(d=>[d.id,d.clip.currentTime,d.clip.paused,d.clip.duration,d.power])}}
 }
}
