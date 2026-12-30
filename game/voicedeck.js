import {storyTake,findTake} from './castAudio';
import {edition,changesTo} from './edition';
import {audioFor,secondsOf} from './dubbing';
import {readings} from './actorcuts';
// Lazy, seekable voice reels. A later line always takes precedence, even if
// an earlier decode or source.onended completes after the player's input.
export function voiceDeck(ctx,output,bytes,refresh,failures,chapters=new Map()){
 const bus=ctx.createGain();bus.connect(output);
 let current=null,frozen=false;
 function chapter(n){
    if(chapters.has(n)){
       let cached=chapters.get(n);
       chapters.delete(n);chapters.set(n,cached);return cached
    }
    const id='spoken'+n;
    let p=Promise.resolve().then(()=>bytes(id)).then(buf=>ctx.decodeAudioData(buf)).catch(()=>{
       if(!failures.includes(id))failures.push(id);
       chapters.delete(n);return null
    });
    if(chapters.size>=2)chapters.delete(chapters.keys().next().value);
    chapters.set(n,p);
    return p
 }
 function elapsed(t){
    return Math.min(t.duration,t.offset+(t.source?Math.max(0,ctx.currentTime-t.began):0))
 }
 function quiet(t){
    const s=t?.source;
    if(!s)return;
    t.offset=elapsed(t);t.source=null;
    const vol=t.vol,now=ctx.currentTime;
    vol.gain.cancelScheduledValues(now);
    if(ctx.state!=='running'){
       vol.gain.value=0;vol.disconnect()
    }else {
       vol.gain.setValueAtTime(vol.gain.value,now);
       vol.gain.linearRampToValueAtTime(0,now+.023)
    }
    try{s.stop(now+.027)}catch{}
 }
 function stop(kind){
    if(!current||kind&&kind!==current.kind)return;
    let t=current;
    current=null;clearTimeout(t.timeout);quiet(t);refresh()
 }
 function play(t){
    if(t!==current||t.source||!t.buffer||frozen&&t.kind==='job')return;
    if(t.offset>=t.duration-.012){stop();return}
    const source=ctx.createBufferSource(),vol=ctx.createGain();
    source.buffer=t.buffer;t.source=source;t.vol=vol;source.connect(vol);vol.connect(bus);
    let now=ctx.currentTime,remain=t.duration-t.offset;
    t.began=now;
    vol.gain.value=0;vol.gain.setValueAtTime(0,now);vol.gain.linearRampToValueAtTime(1,now+.009);
    source.onended=()=>{
       source.disconnect();vol.disconnect();
       if(t===current&&t.source===source){
          current=null;refresh()
       }
    };
    try{source.start(now,t.start+t.offset,remain);refresh()}
    catch{
       source.disconnect();vol.disconnect();
       t.source=null;stop();
       if(!failures.includes('speech'))failures.push('speech')
    }
 }
 function start(text,role,kind,offset=0,preview,requested){
    stop();
    const spec=readings[text],story=Array.isArray(spec)&&!requested;
    if(story&&spec[4]!==role)return 0;
    const [a,point,length,id]=story?spec:[];
    const item=story&&(preview===undefined?edition.voices[id]:preview);
    if(story&&!item&&preview===undefined&&changesTo(text))return 0;
    const clip=item?null:story?storyTake(id,text):requested||findTake(text,role);
    if(!story&&!clip)return 0;
    const duration=item?secondsOf(item):clip?.duration||length,start=item||clip?0:point;
    const t=current={start,duration,id:id??clip.id,take:clip?.id,kind,offset:Math.min(duration,Math.max(0,offset)),source:null,buffer:null};
    t.timeout=setTimeout(()=>{if(current===t&&!t.buffer)stop()},4500);
    // A corrupt or unsupported take must never leave the story waiting.
    const source=item?Promise.resolve().then(()=>audioFor(ctx,item)).catch(()=>null):
       clip?Promise.resolve().then(()=>bytes(clip.src)).then(buf=>ctx.decodeAudioData(buf)).catch(()=>{
          if(!story||current!==t)return null;
          t.take=null;t.start=point;t.duration=length;
          return chapter(a)
       }):chapter(a);
    source.then(buffer=>{
       if(current!==t)return;
       clearTimeout(t.timeout);
       if(!buffer){stop();return}
       t.buffer=buffer;play(t)
    });
    return duration
 }
 function freeze(v){
    frozen=!!v;
    if(current?.kind!=='job')return;
    if(frozen){quiet(current);refresh()}else play(current)
 }
 return {start,stop,freeze,
    volume(v){bus.gain.setTargetAtTime(v,ctx.currentTime,.022)},
    get audible(){return !!current?.source},
    get pending(){return !!current},
    get fraction(){return current?elapsed(current)/current.duration:1},
    get kind(){return current?.kind},
    status(){return {take:current?.take||'',cache:Array.from(chapters.keys()),index:current?.id??-1,kind:current?.kind||'',speaking:!!current?.source,offset:current?elapsed(current):0,duration:current?.duration||0,volume:bus.gain.value}}
 }
}
