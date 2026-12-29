import {tableW,tableH,railings,leverAt} from './lightball';
const {floor,PI,sin,cos,max,min,round,abs}=Math;
const fonts='"PingFang SC","Microsoft Yahei",system-ui,sans-serif',song='"Songti SC","STSong","SimSun",serif';
const neon=['#fff2b1','#ff7177','#63f5f5','#a68bff'];
const tip=['飞','燕','春','来','潮','生','风','月'];
const themes=[
  ['#7f3049','#251531','#ff7067','#ffc999'],
  ['#116688','#111437','#52eeca','#fc8aae'],
  ['#594898','#171331','#b587ff','#ff755d']
];
export function supplies(c){
   const path=(fill,stroke,w=1)=>{
      if(fill){c.fillStyle=fill;c.fill()}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
   };
   const chain=(a,fill,stroke,w)=>{
      c.beginPath();c.moveTo(...a[0]);for(let i=1;i<a.length;i++)c.lineTo(...a[i]);
      if(fill)c.closePath();path(fill,stroke,w)
   };
   const line=(x,y,u,v,col,w=1)=>chain([[x,y],[u,v]],null,col,w);
   const oval=(x,y,rx,ry,fill,stroke,w)=>{
      c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*PI);path(fill,stroke,w)
   };
   const disk=(x,y,r,...q)=>oval(x,y,r,r,...q);
   const box=(x,y,w,h,r,fill,border,weight)=>{
      c.beginPath();
      if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);
      path(fill,border,weight)
   };
   const text=(a,x,y,n,color,style='800',font=fonts)=>{
      c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font=style+' '+n+'px '+font;c.fillText(a,x,y)
   };
   const petal=(x,y,r,color,t=0,n=5)=>{
      c.save();c.translate(x,y);c.rotate(t);
      for(let i=0;i<n;i++){c.rotate(2*PI/n);oval(0,-r*.532,r*.338,r*.502,color)}
      disk(0,0,r*.231,'#fff2a5');c.restore()
   };
   const grad=(x,y,u,v,...colors)=>{let g=c.createLinearGradient(x,y,u,v);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g};
   return {box,line,disk,chain,oval,petal,text,grad,path}
}
export function paperCanvas(canvas,w,h,scale=2){
   let q=min(scale,window.devicePixelRatio>1?2.5:1.55);
   canvas.width=round(w*q);canvas.height=round(h*q);canvas.style.aspectRatio=w+' / '+h;
   let c=canvas.getContext('2d');c.scale(canvas.width/w,canvas.height/h);
   c.lineCap='round';c.lineJoin='round';
   return c
}
export function windfall(canvas,s){
   let base=document.createElement('canvas'),w=tableW,h=tableH;
   const bg=paperCanvas(base,w,h);
   let [sky,dark,a,b]=themes[s.level];
   const ink='#180f26',gold='#ffcf82',white='#fff7da',plum='#332044';
   function print(){
     const {line,disk,chain,box,petal,grad,text}=supplies(bg);
     box(0,0,w,h,17,grad(0,0,0,h,sky,dark,'#0f0c20'));
     box(3,3,w-6,h-6,15,null,'#ffd18a',2);
     box(8,8,w-16,h-16,13,null,'#8b746d',.91);
     // Pearl spire and a pair of stepped towers. All lights are drawn on
     // the enamel back plate, leaving the outline of each rail legible.
     disk(219,164,93,'#ffffff19','#ffffff34',2);
     for(let i=0;i<88;i++){
        const x=(i*67.161)%404+19,y=(i*35.721)%286+25;
        disk(x,y,.551+(i%4)*.177,i%3===1?'#ffe2a36c':'#c9f5ff7c')
     }
     for(let i=0;i<37;i++){
        let x=i*11+18,y=301+sin(i*.951)*31-i%6*6;
        box(x,y,12,145,0,'#110d2f7c');
        for(let j=0;j<14;j++)if((i*j+3)%4)box(x+2,y+j*7,3,2,0,i%2?'#9ef0ff3b':'#ffb5643d')
     }
     bg.globalAlpha=.411;
     let q='#271738';
     chain([[173,339],[184,172],[225,159],[228,339]],q);
     chain([[181,167],[206,121],[216,164]],q);
     for(let i=0;i<29;i++)line(183,174+i*5.455,221,171+i*5.455,'#ffc38a',.81);
     for(let k=0;k<2;k++){
        let x=270+k*62,y=k?218:159;
        box(x-19,y,38,326-y,0,q);
        chain([[x-19,y],[x-16,y-28],[x,y-56],[x+14,y-29],[x+19,y]],q);
        for(let i=0;i<39;i++)line(x-16,y+i*4,x+16,y+i*4,'#adbeff',.731)
     }
     for(let x of [91,117,143])line(x,330,117,116,q,5);
     disk(117,201,21,'#de5080',gold,1.22);disk(117,264,32,'#de5080',gold,2);
     for(let k of [-1,0,1]){
        line(117-26,264+k*7,117+26,264+k*7,gold,1);
        line(117-16,201+k*5,117+16,201+k*5,gold,1)
     }
     bg.globalAlpha=1;
     for(let y of [294,306,322,343,372]){
        for(let l=-2;l<=2;l++){
           let x=222+l*68,pts=[];
           for(let i=0;i<=24;i++)pts.push([x-34+68*i/24,y-12*sin(i/24*PI)]);
           chain(pts,null,'#eee3ff26',1.02)
        }
     }
     for(let i of [0,1]){
        let k=i?-1:1,x=i?355:87;
        for(let j=0;j<8;j++){
           let y=154+j*16;
           chain([[x+k*3,y+2],[x+k*9,y-4],[x+k*12,y+1]],null,'#ffcbb475',1.5)
        }
        for(let j=0;j<3;j++){
           let z=91+j*47;
           chain([[x-k*z*.16,401-j*18],[x-k*z*.16-k*7,391-j*18],[x-k*z*.16+k*7,390-j*18]],'#ffb74e94')
        }
     }
     for(let [x,y,u,v,p] of railings){
        line(x,y+3,u,v+3,ink,13.3);line(x,y,u,v,p?b:a,p?11:8);
        line(x,y-1,u,v-1,'#fff2b6',p?3:1.6)
     }
     for(let [x,y] of [[16,100],[426,100],[16,358],[426,358],[59,210],[383,210],[59,283],[383,283]]){
        disk(x,y,6.73,ink,gold,1.78);disk(x,y,2.17,white)
     }
     for(let i=0;i<2;i++){
        let x=i?418:24;
        for(let j=0;j<4;j++){disk(x,447+26*j,7.7,i?a:b,ink,3);petal(x,447+26*j,5.37,white)}
     }
     for(let i=0;i<4;i++)disk(i%2?427:15,i>1?533:15,3.77,gold);
     text('海 棠 号',221,371,26,'#f0b486aa','900',song);
     text('W I N D F A L L    ·    0 7',221,397,10,'#ffeec88f','700');
     for(let i of [-1,1]){
        for(let j=0;j<3;j++){
           const x=221+i*(159-j*18);
           chain([[x,506],[x-5*i,500],[x+6*i,500],[x+11*i,506],[x+6*i,512],[x-5*i,512]],j%2?gold:a)
        }
     }
   }
   print();const c=paperCanvas(canvas,w,h),{line,disk,oval,box,petal,grad,text}=supplies(c);
   function lantern(l,t){
      let r=l.r,hot=l.on,ready=s.charge>0;
      let col=ready?neon[(l.i+1)%4]:b;
      c.save();c.translate(l.x,l.y);
      if(hot>0){c.globalAlpha=hot*.9;disk(0,0,r+8+15*(1-hot),null,col,4*hot);c.globalAlpha=1}
      disk(0,4,r+3,ink);
      disk(0,0,r+2,'#5e283b',gold,2);
      disk(0,0,r-2,col,ink,1);
      disk(0,0,r*.69,hot>.3?white:ready?'#7f173f':plum,'#fff5bd',1.42);
      if(r>20)text(tip[l.i%8],0,.3,r*.916,hot>.3?dark:white,'900',song);
      else petal(0,0,r*.62,'#ffb273',t);
      c.rotate(t*.6);
      for(let i=0;i<8;i++){c.rotate(PI*.25);disk(0,r*.807,1.756,white)}
      c.restore()
   }
   return ()=>{
      c.clearRect(0,0,w,h);c.drawImage(base,0,0,w,h);
      for(let l of s.lights)lantern(l,s.age);
      for(let t of s.bars){
         let [x,y,u,v]=leverAt(t),col=t.offset?'#fffecf':t.sign>0?'#65edf5':'#ff6680';
         line(x,y+4,u,v+4,ink,23);line(x,y,u,v,gold,20);line(x,y,u,v,'#30183c',16);
         line(x,y,u,v,col,10);
         line(x,y-2,u,v-2,white,2);
         disk(x,y,13.7,'#47263f',gold,2);petal(x,y,10.4,col,t.angle);disk(u,v,3.02,white)
      }
      // Four status lamps plus the overflow run light track flipper energy.
      for(let i=0;i<7;i++){
         const x=221+(i-3)*19,y=427+abs(i-3)*2;
         disk(x,y,6.77,'#11081e',i<s.charge?white:'#76647d',1.27);
         if(i<s.charge)disk(x,y,4.13,i>4?'#ff8364':'#90f0e4')
      }
      box(161,508,120,26,13,'#160f2a','#fff2ba54',1);
      text((s.bonus+'').padStart(6,'0'),221,522,18,gold,'800','monospace');
      for(let f of s.fx){
         c.globalAlpha=min(1,f.ttl*7);
         line(f.x,f.y,f.x+f.dx*.06,f.y+f.dy*.06,neon[f.c],2.8)
      }
      c.globalAlpha=1;
      for(let b of s.balls){
         let n=b.path.length;
         for(let k=0;k<n;k++){let m=b.path[k];c.globalAlpha=.56*k/n;disk(m.x,m.y,k/n*9.11,b.glow?'#ffaa78':'#92fffb')}
         c.globalAlpha=1;
         let {x,y}=b;
         disk(x,y+3,10.52,'#12091ba2');
         disk(x,y,9.48,grad(x-3,y-8,x+4,y+9,white,'#ecffff','#5287b6','#1e3056','#a6f2ff'),b.glow?gold:white,1.716);
         oval(x-3.2,y-4.02,3.11,2.13,'white')
      }
      if(!s.started){
         box(86,206,270,80,9,'#190d29ef',gold,1.824);
         text('击 球 点 灯',221,231,25,white,'900',song);
         text('点球台发射  ·  左右半边控制挡板',221,263,13.7,gold)
      }
   }
}
