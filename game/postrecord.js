// Compose the credits and the view on one local canvas. The optional audio
// track comes directly from the in-game soundtrack. No device is opened.
function mimeFor(sound){
   if(typeof MediaRecorder==='undefined'||!MediaRecorder.isTypeSupported)return '';
   for(const mime of [
      'video/mp4;codecs=avc1.4d0028'+(sound?',mp4a.40.2':''),
      'video/webm;codecs=vp9'+(sound?',opus':''),
      'video/webm;codecs=vp8'+(sound?',opus':''),
      'video/mp4','video/webm'
   ])if(MediaRecorder.isTypeSupported(mime))return mime;
   return ''
}
export const movieSupport=canvas=>!!(canvas.captureStream&&mimeFor(false));
export function recordPost(canvas,sound,complete){
   let channel=null,stream=null,device=null,chunks=[],stopped=false,cancelled=false,active=true;
   function clear(){
      if(!active)return;
      active=false;
      channel?.close();if(stream)for(let track of stream.getTracks())track.stop()
   }
   function end(save){
      if(!save)cancelled=true;
      if(stopped)return;
      stopped=true;
      try{if(device?.state!=='inactive')device?.stop();else if(save)complete()}catch{if(save)complete()}
      if(!save)clear()
   }
   try{
      channel=sound?.captureShow();
      stream=canvas.captureStream(30);
      if(channel?.track)stream.addTrack(channel.track);
      let type=mimeFor(!!channel?.track);
      if(!type)throw Error('当前浏览器无法录制影片');
      device=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:canvas.width*canvas.height>1100000?15500000:9600000,audioBitsPerSecond:192000});
      device.ondataavailable=e=>{if(!cancelled&&e.data.size)chunks.push(e.data)};
      device.onstop=()=>{
         clear();if(cancelled)return;
         const format=device.mimeType||type;
         const file=chunks.length?new Blob(chunks,{type:format}):null;
         complete(file,format.includes('mp4')?'mp4':'webm',!!channel?.track)
      };
      device.onerror=()=>{if(cancelled)return;cancelled=stopped=true;clear();complete()};
      device.start(1000);
      return {end,audio:!!channel?.track,mix:v=>channel?.mix(v)}
   }catch(err){cancelled=true;clear();throw err}
}
