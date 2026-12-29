import {pad} from './design';
import {puzzleInfo} from './yunLocks';
const {PI,cos,sin,min,max,hypot,floor}=Math,T=PI*2;
const dark='#122139',oil='#103441',cream='#fff2ce',gold='#ffcc70',mint='#7dffe2',hot='#ff654e',soft='#85a9bd';
const colours=[hot,mint,'#a193ff',gold];
export function drawLocks(canvas,game,refresh){
   const {o}=game,id=o.id,W=940,H=528;
   canvas.width=W*1.5;canvas.height=H*1.5;
   let c=canvas.getContext('2d'),links=[],sheet=new Image();
   if(id===4){sheet.onload=refresh;sheet.src=window.LANEART[19]}
   function shape(path,col,width){
      if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke(path)}
      else{c.fillStyle=col;c.fill(path)}
   }
   function disc(x,y,r,col,w=0,a=0,b=T){
      let path=new Path2D();path.arc(x,y,r,a,b);shape(path,col,w)
   }
   function box(x,y,w,h,r,col,sw=0){
      let path=new Path2D();path.roundRect(x,y,w,h,r);shape(path,col,sw)
   }
   function wire(points,col,width=2,close=false){
      let path=new Path2D();path.moveTo(...points[0]);
      for(let j=1;j<points.length;j++)path.lineTo(...points[j]);
      if(close)path.closePath();shape(path,col,width)
   }
   function text(v,x,y,size,col=cream,weight=700,align='center',width=820,face='system-ui'){
      c.font=weight+' '+size+'px '+face+', "PingFang SC",sans-serif';
      c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(v,x,y,width)
   }
   function glow(x,y,size,col){
      let g=c.createRadialGradient(x,y,.2,x,y,size);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
      c.fillStyle=g;c.fillRect(x-size,y-size,size*2,size*2)
   }
   function tab(i,x,y,w,h){links.push({i,x,y,w,h})}
   function chosen(i){return o.slot===i}
   function star(x,y,r,col){
      let p=[];for(let j=0;j<8;j++){
         let a=j*PI/4,R=r*(j%2?.293:1);
         p.push([x+R*cos(a),y+R*sin(a)])
      }
      wire(p,col,0,true)
   }
   function polar(x,y,r,n){return [x+r*sin(T*n),y-r*cos(T*n)]}
   function field(){
      const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#102640');bg.addColorStop(1,'#073e4b');
      box(0,0,W,H,0,bg);glow(W*.5,H*.48,364,'#2f9aa339');
      for(let i=0;i<142;i++){
         let x=(i*572.62)%W,y=(i*115.283+i*i*.26)%H;
         star(x,y,i%9===0?5:2.4,i%7===0?'#fff2cebb':'#f2eaec3d')
      }
      for(let j=0;j<8;j++)disc(470,276,107+j*41,'#b8eeff11',1);
      box(15,14,W-30,H-28,22,'#ffc16859',1);
      for(let x of [31,909])for(let y of [31,497])disc(x,y,3,gold)
   }
   function clock(){
      const x=255,y=259;
      for(let [r,col] of [[191,dark],[186,gold],[179,oil],[166,'#b46630'],[158,'#bbffde']])disc(x,y,r,col);
      for(let r of [69,91,142,156])disc(x,y,r,'#1b4a50',1.9);
      for(let j=0;j<60;j++){
         wire([polar(x,y,j%5?130:120,j/60),polar(x,y,141,j/60)],oil,j%5?1.8:5);
         if(j%5===0){
            text(j/5||12,...polar(x,y,107,j/60),19,dark,850);
            disc(...polar(x,y,172,j/60),3.2,gold)
         }
      }
      let [h,d,m]=o.clock,at=(10*d+m)/60;
      for(let [r,v,w] of [[83,(h+at)/12,10],[127,at,6]]){
         wire([polar(x,y,-21,v),polar(x,y,r,v)],dark,w+3);
         wire([polar(x,y,-13,v),polar(x,y,r-9,v)],r>100?hot:gold,w-3)
      }
      disc(x,y,13,dark);disc(x,y,6,gold);
      text('目 标 时 刻',669,91,25,cream,700);
      text('00  :  07',665,161,68,gold,850);
      text('∶',631,291,47,gold,950);
      for(let j=0;j<3;j++){
         let u=[546,704,807][j],w=j?89:128,active=chosen(j);
         box(u-w/2,235,w,109,11,active?mint:'#ffffff14');box(u-w/2,235,w,109,11,active?cream:'#f5e8c455',2);
         text(j?o.clock[j]:pad(h),u,291,54,active?dark:cream,850);
         text(['时','分  ·  十','分  ·  个'][j],u,383,22,active?mint:soft,600);
         if(active)wire([[u-12,220],[u+12,220],[u,229]],mint,0,true);
         if(o.goal[j]===o.clock[j])disc(u,412,5,mint);
         tab(j,u-w*.5,191,w,231)
      }
   }
   function mitten(){
      for(let row of [0,1]){
         let base=56+row*215;
         wire([[31,base],[210,base+7],[470,base+12],[720,base+7],[908,base]],gold,4);
         for(let i=0;i<4;i++){
            let x=166+202*i,y=base+114,j=i+4*row,a=o.deck[j];
            let revealing=o.peek>0||o.pairs.includes(j)||o.held===j||o.open.includes(j)||o.hint.includes(j),hit=o.pairs.includes(j);
            c.save();c.translate(x,y);c.rotate(.026*sin(o.t*1.03+j*1.71));
            box(-83,-89,166,173,13,hit?'#164f51':revealing?cream:'#1d4256');
            box(-83,-89,166,173,13,chosen(j)?mint:hit?'#70febe51':gold,chosen(j)?6:2);
            box(-68,-75,136,145,6,hit?'#22aa8838':revealing?'#92694f75':'#5795a0',1.3);
            box(-12,-115,24,42,4,gold);disc(0,-103,4,'#764245');
            if(revealing){
               c.save();c.translate(-4,-6);c.rotate(-.23);
               if(hit)c.globalAlpha=.81;
               const path=new Path2D('M-35 -38 L29 -38 L29 -2 Q48 -25 57 -9 Q63 4 39 26 L24 46 Q9 57 -15 47 Q-36 37 -35 9 Z');
               shape(path,colours[a]);shape(path,oil,3);
               box(-39,-56,70,27,5,oil);for(let j=-3;j<4;j++)box(j*8-5,-52,3,18,1,cream);
               if(!a)star(-1,7,22,cream);
               if(a===1){disc(-2,6,17,oil,5);wire([[-2,6],[6,4]],oil,3)}
               if(a===2){wire([[-16,-1],[-1,15],[16,-1]],cream,6);wire([[-16,12],[-1,28],[16,12]],cream,6)}
               if(a===3)for(let j=-1;j<=1;j++)disc(-1+j*14,6,5,oil);
               c.restore()
            }else{
               disc(0,3,43,gold,2);star(0,3,31,gold);disc(0,3,7,oil)
            }
            if(hit){disc(57,57,17,mint);wire([[49,57],[55,62],[64,51]],dark,4)}
            c.restore();tab(j,x-91,y-103,183,194)
         }
      }
   }
   function gram(){
      let x=311,y=262;
      disc(x,y,197,gold);disc(x,y,191,'#111c2c');
      for(let r=63;r<185;r+=4)disc(x,y,r,r%3?'#8498d635':'#babbd561',1.4);
      disc(x,y,65,'#ad2e29');disc(x,y,59,'#ffec9280',2);
      text('百 声',x,y-23,19,cream);disc(x,y,9,gold);
      for(let j=0;j<3;j++){
         let r=173-35*j,theta=j<o.count?.75:o.turn-.25;
         if(j===o.count)disc(x,y,r,'#fbc3512d',22);
         let col=j===o.count?gold:j<o.count?mint:'#c1ae8c';
         disc(x,y,r,col,j===o.count?17:4,T*(theta-o.window),T*(theta+o.window));
         star(...polar(x,y,r,j<o.count?0:o.turn),12,cream);
         if(j<o.count)disc(x,y,r,mint+'80',3)
      }
      let r=174-35*o.count;
      wire([[535,81],[x+47,53],[x,y-r]],dark,18);
      wire([[535,81],[x+47,53],[x,y-r]],cream,9);
      disc(535,81,17,gold);disc(535,81,9,oil);disc(x,y-r,10,hot);
      text('修 复 音 轨',710,152,23,gold);
      text(o.count+'  /  3',710,222,51,mint);
      text('转速 × '+o.speed.toFixed(1),710,301,27,cream);
      for(let i=0;i<20;i++){
         let h=16+(1+sin(i*.86+o.t*4.363))*26;
         box(596+11*i,378-h/2,4,h,2,i<o.speed*13.7?mint:'#85b4d056')
      }
      tab(0,61,32,814,427)
   }
   function scope(){
      let x=324,y=262;
      disc(x,y,196,'#080f29');
      for(let s=0;s<12;s++){
         const p=polar(x,y,192,s/12);
         wire([[x,y],p],s?'#93c9cf36':gold,s?2:4);
         if(s===0)star(...polar(x,y,214,0),14,gold)
      }
      for(let i=0;i<3;i++){
         let R=179-59*i,a=o.lens[i]/12;
         disc(x,y,R,chosen(i)?mint:soft,chosen(i)?4:2);
         let v=polar(x,y,R,a);
         for(let j=0;j<12;j++)disc(...polar(x,y,R,j/12),3.71,soft);
         glow(...v,45,(a?gold:mint)+'79');
         star(...v,23,a?gold:mint);disc(...v,5.6,cream);
         const h=127+96*i;
         const col=chosen(i)?mint:soft;
         box(572,h,271,76,12,chosen(i)?'#13324f':'#132436');
         box(572,h,271,76,12,col,chosen(i)?3:1.1);
         text(['外 圈','中 圈','内 圈'][i],648,h+39,24,col);
         text(a?pad(o.lens[i])+' 点':'已对齐',773,h+39,24,a?cream:mint);
         tab(i,569,h,281,89)
      }
      star(x,y,16,cream);
      text('对齐顶部的星',711,83,24,gold);
      text('外圈带动中圈，中圈带动内圈',713,441,19,soft,530)
   }
   function reel(){
      let names=['分针','手套','唱片','纸星'];
      for(let j=0;j<4;j++){
         let x=80+j*201,y=79,done=j<o.count;
         box(x,y,177,76,11,done?gold:'#143952');
         box(x,y,177,76,11,j===o.count?mint:gold,2.1);
         text(names[j],x+88,y+39,26,done?dark:cream,720);
         if(j!==3)text('›',x+189,y+38,27,gold)
      }
      box(31,214,878,199,8,'#071624');
      for(let j=0;j<31;j++)for(let y of [228,381])box(48+j*27.32,y,14,17,3,ivoryCol);
      for(let j=0;j<4;j++){
         let x=51+j*212,y=260,v=o.order[j],done=o.open.includes(j);
         if(sheet.complete&&sheet.naturalWidth){
            let w=sheet.naturalWidth/2,h=sheet.naturalHeight*.5;
            c.drawImage(sheet,w*(v%2)+3,h*floor(v/2)+3,w-6,h-6,x,y,202,108)
         }
         if(done){
            box(x,y,202,108,0,'#0b1e2cc9');
            text('已接入',x+101,y+56,25,mint)
         }
         box(x,y,202,108,0,chosen(j)||o.hint.includes(j)?mint:gold,chosen(j)||o.hint.includes(j)?6:1);
         tab(j,x,216,208,206)
      }
   }
   const ivoryCol='#e2cab3';
   function water(){
      let size=133,X=204,Y=48;
      for(let i=0;i<12;i++){
         let x=X+size*(i%4),y=Y+size*floor(i/4),a=x+size*.5,b=y+size*.5;
         let blue=o.water.seen.has(i);
         box(x+4,y+4,size-8,size-8,14,blue?'#11445c':'#183046');
         box(x+4,y+4,size-8,size-8,14,chosen(i)?gold:'#515c6e',chosen(i)?4:2);
         let pipe=(points,col,w)=>{
            c.lineCap='butt';wire(points,col,w);c.lineCap='round'
         };
         for(let j=0;j<4;j++)if(o.water.tubes[i]&(1<<j)){
            let path=[[a,b],polar(a,b,size*.513,j/4)];
            pipe(path,'#b89c5c',41);pipe(path,blue?mint:'#3d6174',34);
            if(blue)disc(...polar(a,b,size*((o.t*.76+j*.33)%1)*.451,j/4),3,cream)
         }
         disc(a,b,18,blue?mint:'#3d6174');disc(a,b,8,blue?cream:'#698697');
         tab(i,x,y,size,size)
      }
      for(let s of [-1,1]){
         let x=470+332*s,y=Y+1.5*size;
         wire([[x-s*66,y],[x+s*24,y]],s<0?mint:gold,10);
         text(s<0?'西 岸':'码 头',x,y+53,23,s<0?mint:gold);
         if(s<0){wire([[x-56,y-11],[x+15,y-11],[x-2,y-35]],ivoryCol,0,true);star(x-15,y-42,14,gold)}
         else{wire([[x,y-42],[x,y+19]],bronzeCol,9);wire([[x,y-38],[x+36,y-34],[x,y-12]],hot,0,true)}
      }
   }
   const bronzeCol='#b98f4c';
   function wind(){
      const u=(l,f)=>470+(l-1)*(68+189*f),v=f=>112+241*f;
      for(let j=0;j<3;j++){
         wire([[u(j,0),v(0)],[u(j,1.4),v(1.4)]],o.lane===j?'#81ecdf82':'#aaceff33',2);
         glow(u(j,1),v(1),90,'#8affd921');
         disc(u(j,1),v(1),46,o.lane===j?mint:'#6499bb55',3);
         text(['左','中','右'][j],u(j,1),421,22,o.lane===j?mint:soft);
         tab(j,45+j*284,62,283,382)
      }
      star(470,63,14,gold);text(o.count+'  /  6',557,64,28,cream);
      for(let i=2;i>=0;i--){
         let f=(2-i+o.flight)/3;
         f=Math.pow(f,2.239);
         let l=game.next(i),x=u(l,f),y=v(f),r=17+f*42;
         glow(x,y,r*1.29,gold+'35');
         disc(x,y,r,gold,4+i*-.4);
         disc(x,y,r*.819,'#ffedb79e',2);star(x,y-r,r*.354,cream)
      }
      const x=u(o.ship,1),y=v(1)+4*sin(o.t*4.27);
      c.save();c.translate(x,y);c.rotate(.287*(o.ship-o.lane));
      for(let s of [-1,1]){
         let p=[[0,0],[28*s,-23],[61*s,-19],[14*s,6],[26*s,24]];
         wire(p,hot,0,true);wire(p,gold,2);
         wire([[4*s,12],[s*(12+6*cos(o.t*6)),36],[s*(19+6*sin(o.t*6)),58]],hot,3)
      }
      star(0,-4,17,cream);c.restore();
      if(o.ready||!o.run&&!o.ok){
         box(277,182,386,74,37,'#081326ec');
         text(o.ready?'收起线盘  ·  按下出发':'风暂时停了  ·  继续',470,219,24,gold)
      }
   }
   function draw(){
      c.setTransform(1.5,0,0,1.5,0,0);
      c.lineCap='round';c.lineJoin='round';c.textAlign='center';
      links.length=0;
      field();[clock,mitten,gram,scope,reel,water,wind][id]();
      if(o.fade>0||o.ok||!o.help){
         let s=o.ok||o.fade>0?o.message:
             [o.clock.every((v,i)=>v===o.goal[i])?'时刻正确，按下分针':'选中亮格，向左或向右拨动',o.peek>0?'记住花纹  ·  即将翻面':'已收齐 '+o.count+' 对',o.speed<.55?'已降低速度':'让金色缺口与红针相遇','星图会跟着相邻的外圈转动','点下方胶片  ·  按上面一排的顺序接好','有水经过的闸门会亮起','穿过六道风口'][id];
         let color=o.ok?mint:o.hit<0&&o.fade>0?'#ff9b74':cream;
         text(s,W/2,472,25,color,670)
      }else text(puzzleInfo[id][3],470,474,22,mint,680,'center',840)
   }
   function tap(e){
      let box=canvas.getBoundingClientRect();
      let x=(e.clientX-box.left)*W/box.width,y=(e.clientY-box.top)*H/box.height;
      for(let h of links)if(x>=h.x&&y>=h.y&&x<=h.x+h.w&&y<=h.y+h.h){game.tap(h.i);draw();return}
      if(id===3&&hypot(x-324,y-262)<218)game.tap(max(0,min(2,Math.round((179-hypot(x-324,y-262))/59))));
      draw()
   }
   canvas.addEventListener('pointerdown',tap);
   return {draw,clear(){sheet.onload=null;canvas.removeEventListener('pointerdown',tap)}}
}
