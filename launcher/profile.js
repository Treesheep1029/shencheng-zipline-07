const gold='#ffcf60',blue='#45e5cf';
const {min,max,round}=Math;
export function actionAt(p){
   if(p.swivel)return '绕楼';
   if(p.fork)return '双索';
   if(p.pounce)return '点跃';
   if(p.wallRun)return '踏墙';
   if(p.zip)return '收索';
   if(p.climbing)return '攀墙';
   if(p.gliding)return '展翼';
   if(p.dive)return '俯冲';
   if(p.hooked)return p.sweet?'金弧':'摆荡';
   if(p.trick)return '翻转';
   if(p.burst)return '冲刺';
   if(p.air)return p.vy>2?'腾空':p.vy< -2?'下落':'滞空';
   return '助跑'
}
// Heights are absolute world Y positions. Stretch both tracks on a shared
// time axis. The faster line stops at the finish instead of slowing down.
export function profile(canvas,input){
   const paper=document.createElement('canvas'),b=paper.getContext('2d'),c=canvas.getContext('2d');
   let a=null,m=null,duration=0,w=0,h=0,time=0,x,y,range=null;
   function size(){
      if(!a)return;
      const box=canvas.getBoundingClientRect();
      w=box.width;h=box.height;
      if(!w||!h)return;
      const k=min(2,devicePixelRatio||1);
      canvas.width=paper.width=round(w*k);canvas.height=paper.height=round(h*k);
      c.setTransform(k,0,0,k,0,0);b.setTransform(k,0,0,k,0,0);
      const points=track=>{
         const tab=[];
         if(track){
            const n=min(1600,Math.ceil(track.span*15));
            for(let i=0;i<=n;i++){let t=track.span*i/n;tab.push([t,track.read(t).y])}
         }
         return tab
      };
      const one=points(a),two=points(m),ys=[...one,...two].map(p=>p[1]);
      const low=10*Math.floor(min(...ys)/10),high=max(10*Math.ceil(max(...ys)/10),low+20);
      x=v=>6+v*(w-12)/duration;y=v=>h-11-(v-low)*(h-22)/(high-low);
      b.lineWidth=1;
      for(let edge of [high,low]){
         b.fillStyle='#344764';b.fillRect(5,round(y(edge)),w-10,1)
      }
      if(range){b.fillStyle='#fad26428';b.fillRect(x(range[0]),8,x(range[1])-x(range[0]),h-16)}
      b.fillStyle='#3b5069';
      for(let t of a.marks)b.fillRect(round(x(t)),8,1,h-16);
      function stroke(list,color){
         if(!list.length)return;
         b.beginPath();
         for(let [t,height] of list)b.lineTo(x(t),y(height));
         b.strokeStyle=color;b.lineJoin=b.lineCap='round';b.lineWidth=1.9;
         b.setLineDash(color===blue?[5,4]:[]);b.stroke();b.setLineDash([]);
         b.lineTo(x(list.at(-1)[0]),h-10);b.lineTo(x(0),h-10);b.closePath();
         const fill=b.createLinearGradient(0,0,0,h);fill.addColorStop(0,color+'30');fill.addColorStop(1,color+'02');b.fillStyle=fill;b.fill()
      }
      stroke(one,gold);stroke(two,blue);paint(time)
   }
   function paint(t){
      time=t;if(!a||!w||!h)return;
      c.clearRect(0,0,w,h);c.drawImage(paper,0,0,w,h);c.fillStyle='#f6fcffcc';c.fillRect(round(x(t)),5,1,h-10);
      function point(track,color){
         if(!track)return;
         const at=min(track.span,t);
         c.beginPath();c.arc(x(at),y(track.read(at).y),4.3,0,2*Math.PI);
         c.fillStyle=color;c.fill();c.lineWidth=1.5;c.strokeStyle='#0d182b';c.stroke()
      }
      point(a,gold);point(m,blue)
   }
   function update(ref,own,span){
      a=ref;m=own;time=0;duration=span;range=null;size()
   }
   function at(e){
      const rect=canvas.getBoundingClientRect();
      return max(0,min(1,(e.clientX-rect.left-6)/(rect.width-12)))*duration
   }
   canvas.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;canvas.setPointerCapture(e.pointerId);input(at(e))};
   canvas.onpointermove=e=>{if(e.isPrimary&&canvas.hasPointerCapture(e.pointerId))input(at(e))};
   canvas.onpointerup=e=>{if(canvas.hasPointerCapture(e.pointerId)){input(at(e));canvas.releasePointerCapture(e.pointerId)}};
   new ResizeObserver(size).observe(canvas);
   return {paint,update,focus:r=>{range=r;size()}}
}
