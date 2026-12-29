import {paperCanvas,supplies} from './windfall';
const {sin,cos,PI,max,min,round}=Math;
const ink='#3f2736',fores='#955039',warm='#ffe2af',aqua='#22686c',sun='#f3b350';
export function teaCanvas(canvas,s,soft){
   let w=534,h=491;
   const c=paperCanvas(canvas,w,h);
   const {text,line,oval,box,chain,petal,grad,path}=supplies(c);
   function tile(x,y,r=31){
      c.save();c.translate(x,y);
      for(let j=0;j<6;j++){
         c.beginPath();c.arc(0,0,r-j*5,PI,2*PI);path(null,'#ffa06335',1.3)
      }
      c.restore()
   }
   let base=document.createElement('canvas');
   function woodwork(){
      box(0,0,w,h,21,grad(0,0,0,h,'#421832','#b65040','#66283b'));
      c.save();
      box(0,0,w,h,21);c.clip();
      for(let j=0;j<20;j++)for(let i=0;i<=10;i++)tile(i*62-j%2*31,33+j*24);
      c.restore();
      box(9,9,w-18,h-18,15,null,'#ffd38f79',1.721);
      // Embrasures around a sunlit, round window.
      oval(245,245,195,195,'#fbba6c',ink,7);
      oval(245,245,182,182,grad(0,46,45,403,'#fee8be','#ffb699','#bc7388'),ink,4);
      c.save();c.clip();
      oval(175,185,76,76,'#ffefd1');
      for(let j=0;j<3;j++){
         let pts=[];
         for(let i=0;i<60;i++)pts.push([29+8*i,265+j*36+28*sin(i*(.214+.05*j)+j*4)+18*sin(.44*i)]);
         chain([...pts,[517,455],[19,455]],['#ea967d','#bc6572','#864053'][j])
      }
      for(let y of [139,151,339,351])line(43,y,448,y,'#73345163',4);
      for(let x of [137,149,346,358])line(x,29,x,445,'#73345163',4);
      c.restore();
      for(let i=0;i<3;i++)line(43,423+i*5,474,423+i*5,i===2?'#6e3240':sun,3);
      oval(222,420,179,29,'#460f268c');
      oval(222,417,167,22,'#9ddccd',ink,3);
      oval(222,413,140,18,'#dffff5',aqua,3);
      oval(222,412,117,14,'#326967');
      box(137,388,170,23,8,'#ffde98',ink,5);box(137,396,170,9,3,aqua);
      // Graduated brass level indicator.
      box(406,164,89,241,19,'#411932f7',warm,2);
      box(427,177,20,210,8,'#250e20','#965a5f',2.2);
      for(let k=0;k<=10;k++){
         let y=382-k*20;
         line(450,y,k%5?458:462,y,warm,2);
         if(!(k%5))text(k*10,477,y,13,warm)
      }
      box(396,72,107,78,9,ink,'#f6b771',2);
      text('合 适 水 位',449,93,13,warm);
      base.width=canvas.width;base.height=canvas.height;
      base.getContext('2d').drawImage(canvas,0,0)
   }
   woodwork();
   const cup=(top=182)=>{
      c.beginPath();c.moveTo(91,top);c.lineTo(109,309);
      c.bezierCurveTo(116,368,148,402,222,402);c.bezierCurveTo(296,402,328,368,335,309);
      c.lineTo(353,top);c.closePath()
   };
   function stream(q,now){
      c.save();c.translate(209,95);c.rotate((q-.5)*.29);
      c.beginPath();c.moveTo(-129,-50);c.bezierCurveTo(-58,-54,-91,18,11,-6);
      c.lineTo(12,11);c.bezierCurveTo(-57,19,-32,56,-129,43);
      c.closePath();path(grad(-45,-31,-45,44,'#8ccab7','#45a092','#205767'),ink,4);
      oval(-113,-13,69,61,grad(-109,-59,-111,38,'#caf7d7','#69c9af','#176472'),ink,4);
      oval(-95,-11,30,30,'#fff8e8',sun,4);
      petal(-95,-11,23,'#f36859',2);
      line(-135,21,-70,21,'#baf3d8',4);
      line(-30,4,4,1,sun,3);
      line(10,-6,12,10,sun,8);
      c.restore()
   }
   return ()=>{
      let t=s.age,q=min(1,s.flow*2),depth=min(1,s.height);
      c.clearRect(0,0,w,h);c.drawImage(base,0,0,w,h);
      let surface=382-depth*200,target=382-s.target*200;
      let hue=['#f1a62b','#d6bb43','#fe6d55'][s.level];
      // Animate the meniscus as tea flows across the gold line.
      cup();path(grad(91,0,355,0,'#fff9ecdf','#ffedc2b5','#fff8e7d8','#e9b47be6'),ink,5);
      c.save();cup();c.clip();
      c.beginPath();c.moveTo(74,412);
      for(let i=0;i<=36;i++){
         let a=soft?.4:(s.flow*6+.98);
         c.lineTo(68+i*9,surface+a*(sin(i*.51+t*9)+.88*sin(i*.87-t*5.729)))
      }
      c.lineTo(380,423);c.closePath();
      path(grad(0,surface,0,412,hue,'#da6731','#8d3133'),'#f6c658',2.31);
      if(depth>.041)for(let i=0;i<7;i++){
         let x=147+(i%4)*53+8*sin(i*2.03+t*.814);
         let y=surface+11+depth*(17+i*13);
         if(i%2)petal(x,y,8,white,i+t*.3);
         else{c.save();c.translate(x,y);c.rotate(sin(i+t*.48)*1.6);oval(0,0,4.512,11.22,'#776117');c.restore()}
      }
      line(131,174,156,352,'#fff8d846',18);line(313,188,292,347,'#fff7d846',7);
      box(69,target-200*s.width,309,400*s.width,1,'#fff86642','#ffe447',3);
      c.setLineDash([8,7]);line(87,target,349,target,'#c85d22',2.16);c.setLineDash([]);
      if(s.height>.02)line(92,surface,347,surface,'#ffedb6',2.38);
      c.restore();
      line(91,182,353,182,gold,8);line(91,180,353,180,ink,2);
      box(165,365,114,28,14,'#185866','#ffc25d',3);text('绵 云 茶 社',222,380,14,warm);
      if(s.flow>.008){
         line(219,88,221,surface,'#dc6326',13*q);line(218,96,221,surface,'#ffd15b',8*q);
         for(let i=0;i<9;i++){
            let p=(i*.191+t*1.86)%1;
            oval(221+sin(11*i)*(11+32*p),surface-73*p*(1-p)*2,1.89+q,2.77+q,'#fff0a5')
         }
      }
      if(!soft)for(let i=0;i<3;i++){
         let y=174-47*((.52*t+.74*i)%1);
         c.beginPath();c.moveTo(268+i*19,y);c.bezierCurveTo(295+i*19,y-15,237+i*19,y-23,279+i*19,y-42);
         path(null,'#fffeef6b',3)
      }
      stream(q,t);
      box(408,target-200*s.width,42,400*s.width,3,'#ffcf63cc','#ffe174',2);
      if(depth>0)box(429,surface,16,382-surface,3,hue);
      chain([[411,surface],[394,surface-9],[394,surface+9]],white,ink,2);
      line(410,surface,446,surface,white,2);
      text(round(s.target*100)+'%',449,124,26,gold);
      box(129,441,274,34,17,'#45192a',gold,1.3);
      text(s.wait?s.last:s.hold?round(depth*100)+'%   ·   '+(absGap(s)<.78?'松开！':'注茶中'):s.flow>0?'水流渐停':'按住注茶，金线附近松开',266,459,15,warm)
   }
}
const absGap=s=>Math.abs(s.height+s.flow*s.flow/11.62-s.target)/s.width;
const white='#fff7e6',gold='#ffd06b';
