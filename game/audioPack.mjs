// Both standalone builders run offline. Only known script entries are eligible,
// so empty folders cost no requests, and unselected takes stay out of the HTML.
import {readFileSync,existsSync,lstatSync,mkdirSync,writeFileSync,unlinkSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {motionFromPCM} from './dubbing.js';

export const effects={
  motor:'engine-loop.wav',wind:'wind.wav',street:'city.wav',skid:'skid.wav',
  latch:'latch.wav',door:'door.wav',hit:'impact.wav',ui:'ui.wav',radioTune:'tune.wav'
};
export function addEffects(sound,root){
  for(const [id,file] of Object.entries(effects)){
    const path=join(root,file);
    if(existsSync(path))sound[id]='data:audio/wav;base64,'+readFileSync(path).toString('base64');
  }
}

function encodeVoiceDataUrl(file,wav){
  try{
    const cacheDir=join(tmpdir(),'shencheng-voice-m4a-cache');
    mkdirSync(cacheDir,{recursive:true});
    const hash=createHash('sha256').update(wav).digest('hex').slice(0,24);
    const cached=join(cacheDir,hash+'.m4a');
    if(!existsSync(cached)){
      const tmp=join(cacheDir,hash+'.'+process.pid+'.m4a');
      try{
        execFileSync('/usr/bin/afconvert',['-f','m4af','-d','aac','-b','64000',file,tmp],{stdio:'ignore'});
        writeFileSync(cached,readFileSync(tmp));
      }finally{
        if(existsSync(tmp))try{unlinkSync(tmp)}catch{}
      }
    }
    return 'data:audio/mp4;base64,'+readFileSync(cached).toString('base64');
  }catch{
    return 'data:audio/wav;base64,'+wav.toString('base64');
  }
}

function inspect(wav,story,file){
  const ascii=i=>wav.toString('ascii',i,i+4);
  if(ascii(0)!=='RIFF'||ascii(8)!=='WAVE')throw Error('RIFF');
  const riffSize=wav.readUInt32LE(4);
  if(riffSize+8!==wav.length&&riffSize!==0x80000023&&riffSize!==0xffffffff)throw Error('RIFF');
  let channels,rate,offset,size;
  for(let p=12;p+8<=wav.length;){
    let n=wav.readUInt32LE(p+4),q=p+8;
    if(ascii(p)==='data'&&(n===0x7fffffff||n===0xffffffff))n=wav.length-q;
    if(q+n>wav.length)throw Error('incomplete chunk');
    if(ascii(p)==='fmt '){
      if(n<16||wav.readUInt16LE(q)!==1||wav.readUInt16LE(q+14)!==16)throw Error('expected PCM16');
      channels=wav.readUInt16LE(q+2);rate=wav.readUInt32LE(q+4);
    }
    if(ascii(p)==='data'){offset=q;size=n}
    p=q+n+(n&1)
  }
  if(![1,2].includes(channels)||!(rate>=8000&&rate<=96000)||!size||size%(channels*2))throw Error('invalid PCM');
  const frames=size/(channels*2),duration=frames/rate;
  const sample=i=>wav.readInt16LE(offset+i*channels*2);
  let peak=0,power=0;
  for(let i=offset;i<offset+size;i+=2){
    const v=wav.readInt16LE(i);peak=Math.max(peak,Math.abs(v));power+=v*v
  }
  if(peak<98||power/(size/2)<100)throw Error('silent');
  // Reuse the studio's 24 Hz motion estimator without changing playback rate.
  let jaw;
  if(story){
    const pcm=new Int16Array(Math.floor(duration*24000));
    for(let i=0;i<pcm.length;i++)pcm[i]=sample(Math.floor(i*rate/24000));
    jaw=Buffer.from(motionFromPCM(pcm),'latin1').toString('base64')
  }
  return {duration,jaw,src:file?encodeVoiceDataUrl(file,wav):'data:audio/wav;base64,'+wav.toString('base64')}
}

export function* selectedVoices(root,legacy=false){
  const dir=join(root,'voices');
  if(!existsSync(dir)||!lstatSync(dir).isDirectory())return;
  const names=new Map(JSON.parse(readFileSync(join(root,'voice_cast.json'),'utf8')).map(c=>[c.id,c.name]));
  let who;
  for(const line of readFileSync(join(root,'voice_script.md'),'utf8').split(/\r?\n/)){
    if(line.startsWith('## ')){who=line.slice(3).trim();continue}
    const row=/^- ([a-z0-9_]+): (.+)$/.exec(line);
    if(!row||!names.has(who)||!/^[a-z0-9_]+$/.test(who))continue;
    const [,id,tagged]=row;
    if(id.startsWith('legacy_')!==legacy)continue;
    const folder=join(dir,who),file=join(folder,who+'_'+id+'_t01.wav');
    try{
      if(!existsSync(file)||!lstatSync(folder).isDirectory()||!lstatSync(file).isFile())continue;
      const text=tagged.replace(/\[[a-z-]+\]|<\/?[a-z-]+>/g,'').trim();
      yield {id,who,name:names.get(who),text,file}
    }catch(err){console.warn('跳过配音',id,err.message)}
  }
}
export function packVoices(root,legacy=false){
  const takes={};
  for(const {id,who,name,text,file} of selectedVoices(root,legacy)){
    try{
      takes[id]={id,who,name,text,...inspect(readFileSync(file),id.startsWith('story_'),file)}
    }catch(err){console.warn('跳过配音',id,err.message)}
  }
  console.log('已嵌入配音',Object.keys(takes).length);
  return takes
}
