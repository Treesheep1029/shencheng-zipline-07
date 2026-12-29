// One optional user-provided recording per story cue. Projects contain only
// signed PCM16 mono at a fixed rate. No URLs, codecs, microphone or metadata.
const hz=24000,low=hz*.4,high=hz*12;
const refs=new WeakMap();
let serial=0;
const clip=x=>Math.max(0,Math.min(1,x));
export const voiceTag=r=>refs.get(r)?.stamp||0;
export function recording(obj){
  if(refs.has(obj))return obj;
  const pcm=obj?.pcm;
  if(typeof pcm!=='string'||pcm.length>high*8/3||pcm.length<low*8/3||
     pcm.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(pcm))throw Error('配音数据不完整');
  const len=(pcm.length*3/4-(pcm.endsWith('==')?2:pcm.endsWith('=')?1:0))/2;
  if(!Number.isInteger(len)||len<low||len>high)throw Error('配音长度无效');
  const item=Object.freeze({pcm});
  refs.set(item,{stamp:++serial,len});
  return item
}
export const secondsOf=v=>(refs.get(v)?.len||0)/hz;
function unpack(v){
  const n=refs.get(v).len;
  const s=atob(v.pcm),out=new Int16Array(n);
  for(let i=0;i<n;i++)out[i]=s.charCodeAt(i*2)|(s.charCodeAt(i*2+1)<<8);
  return out
}
export function audioFor(ctx,item){
  const pcm=unpack(item),buf=ctx.createBuffer(1,pcm.length,hz),mono=buf.getChannelData(0);
  for(let i=0;i<pcm.length;i++)mono[i]=pcm[i]/32768;
  return buf
}
export async function loadRecording(file){
   if(!file||file.size>4800000)throw Error('请选择小于 4.8 MB 的单句配音。');
   let buffer;
   try{
      const reader=new OfflineAudioContext(1,1,hz);
      buffer=await reader.decodeAudioData(await file.arrayBuffer())
   }catch{throw Error('无法读取这份录音，请换用 WAV、MP3 或 M4A 文件。')}
   if(buffer.length>high||buffer.length<low)throw Error('配音需要在 0.4 至 12 秒之间。');
   const n=buffer.length,samples=new Float32Array(n);
   for(let ch=0;ch<buffer.numberOfChannels;ch++){
      let channel=buffer.getChannelData(ch);
      for(let i=0;i<n;i++)samples[i]+=channel[i]/buffer.numberOfChannels
   }
   let peak=0,sq=0;
   for(let i=0;i<n;i++){peak=Math.max(peak,Math.abs(samples[i]));sq+=samples[i]*samples[i]}
   if(!Number.isFinite(sq)||peak<.003||sq/n<1e-7)throw Error('这段录音太轻，听不清楚。请换一个文件。');
   const gain=Math.min(3.6,.943/peak,.119/Math.sqrt(sq/n));
   const bytes=new Uint8Array(n*2);
   for(let i=0;i<n;i++){
      const value=Math.round(samples[i]*gain*32767*clip(Math.min(i,n-1-i)*.008));
      bytes[2*i]=value&255;bytes[2*i+1]=value>>8
   }
   let s='';
   for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));
   return recording({pcm:btoa(s)})
}
// Match the baked 24 Hz two-channel mouth curves. Energy opens the jaw,
// while the relative high-frequency content drives the width of the mouth.
export function mouthFor(item){
   const ref=refs.get(item);
   if(!ref)return '';
   if(ref.motion)return ref.motion;
   ref.motion=motionFromPCM(unpack(item));
   return ref.motion
}
export function motionFromPCM(pcm){
   const rows=[];
   for(let pos=0;pos<pcm.length+1025;pos+=1000){
      let bass=0,treble=0,total=0,lo=0,med=0,hi=0,n=0;
      const stop=Math.min(pcm.length,pos+1740);
      for(let j=Math.max(0,pos-160);j<stop;j+=3){
         const x=(pcm[j]+(pcm[j+1]||0)+(pcm[j+2]||0))/3;
         bass+=(x-bass)*.223;treble+=(x-treble)*.677;
         total+=x*x;lo+=bass*bass;med+=(treble-bass)**2;hi+=(x-treble)**2;n++
      }
      const [en,l,m,h]=[total,lo,med,hi].map(x=>Math.sqrt(x/Math.max(n,1)));
      rows.push({v:en*.6+l*.47+m*.27,w:clip(.38+1.3*(h+.18*m-.182*l)/(m+l+45))})
   }
   const loud=rows.map(q=>q.v).sort((a,b)=>a-b)[Math.floor(rows.length*.927)];
   for(let a of rows)a.v=clip((a.v-152)/Math.max(960,loud-141))**.63;
   let s='',prev=0;
   rows.forEach((p,i)=>{
      const a=rows[i-1]||p,b=rows[i+1]||p;
      const volume=clip(.69*p.v+.165*a.v+.145*b.v);
      prev=volume>.003?clip(Math.max(prev*.625,volume)):prev*.358;
      const width=clip(.66*p.w+.17*a.w+.17*b.w);
      s+=String.fromCharCode(16*Math.round(prev*15)+Math.round(width*15))
   });
   return s
}
