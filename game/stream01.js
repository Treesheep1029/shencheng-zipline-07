// Polar dashboard. The two symbols are always distinct in silhouette, also
// on the relay gates and the on-screen lane strip.
const {sin,abs,round,min}=Math;
const night='#0b1025',cyan='#58fff0',coral='#ff648c',frost='#fffdee',sun='#ffcb73';
export const cold=0x53ffff,warm=0xfe4687;
export function evTrim(b,l,bar){
   for(let sign of [-1,1]){
      const x=sign<0?-.523:1.147;
      for(let j=0;j<3;j++){
         const t=.014*j;
         bar(b,[x-t*sign,-.211,-.964],[x*.809-t*sign,.331,-.343],.015,j===1?0x4c3d8c:0x222245,5);
      }
      bar(l,[x-.042*sign,-.219,-.931],[x*.792,.326,-.326],.003,sign===1?0xff5783:0x48fff2,7);
      bar(b,[sign*.226,-.116,-.609],[sign*.24,-.274,-.541],.013,0x442e81,6);
      bar(l,[sign*.218,-.142,-.593],[sign*.231,-.267,-.532],.0024,0x5cffee,6);
      for(let i=0;i<8;i++){
         let at=sign<0?-.454+.016*i:.701+.016*i;
         bar(b,[at,-.143,-.69],[at+.029,-.216,-.652],.006,0x1a1942,5)
      }
   }
   b.box(.388,-.335,-.517,.349,.025,.04,0x46278c);
   l.box(.388,-.341,-.493,.337,.004,.014,0xf4627e);
   for(let i=0;i<9;i++)b.box(.258+i*.032,-.349,-.491,.024,.005,.014,0x21162f)
}
function draw(c){
   return {
      text(t,x,y,size,color=frost,w=630,align='center'){
         c.save();c.translate(x,y);c.transform(1,0,-.109,1,0,0);
         c.fillStyle=color;c.font='900 '+size+'px "Arial Black","Helvetica Neue","PingFang SC",sans-serif';
         c.textAlign=align;c.textBaseline='middle';c.fillText(t,0,0,w);c.restore()
      },
      path(d,color,r=0){
         if(r){c.lineWidth=r;c.strokeStyle=color;c.stroke(new Path2D(d))}
         else{c.fillStyle=color;c.fill(new Path2D(d))}
      },
      rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
   }
}
export function evConsole(view,consoleView,g,p,time){
   const {text,path,rect}=draw(view.ctx);
   const metric=g.book.save.settings.metric,a=p.mesh.userData.aero;
   const speed=abs(p.speed),k=a.pink?coral:cyan;
   const phase=g.polar?.s,lap=phase?.active&&phase;
   const lane=lap&&lap.nodes[lap.index];
   rect(0,0,640,194,night);
   path('M0 9H209L158 185H0Z','#182748');
   path('M640 184H430L481 9H640Z','#192542');
   path('M197 28L161 170 M444 170L480 28',k,5);
   text(round(speed*(metric?3.6:2.237)),320,106,126,frost,247);
   text(metric?'km/h':'mph',316,173,23,k);
   for(let j=0;j<22;j++)rect(190+j*12,9,9,j%5===0?20:14,j<speed*.39?k:'#45516e');
   text(a.pink?'朝阳':'新月',98,108,39,k,135);
   text('E – 01',101,48,28,frost);
   text(p.brake?'制动':g.boosted?'推进':'静驱',83,154,25,p.brake?coral:sun);
   text(lap?'连续':'尾翼',540,48,29,k,125);
   text(lap?('×'+lap.chain):(a.tilt>.1?round(100*a.tilt):round(100*a.lift))+'%',544,112,47,frost,154);
   for(let i=0;i<14;i++)rect(462+11*i,151,7,16,(i/14<(lap?min(1,lap.chain/7):a.lift))?k:'#394262');
   view.tex.needsUpdate=true;
   const {text:t,rect:b,path:d}=draw(consoleView.ctx);
   b(0,0,640,312,night);
   b(14,64,610,2,'#495775');
   t('P O L A R I S',29,38,31,frost,323,'left');
   t(lap?'巡灯':'车身姿态',606,36,27,k,168,'right');
   if(lane){
      for(let j=0;j<3;j++){
          const x=66+j*186;
          const target=lane.lane===j-1,own=lap.lane===j-1;
          b(x,95,147,132,target?lane.pink?'#481c46':'#094660':'#192442');
          if(target)t(lane.pink?'日':'月',x+73,165,73,lane.pink?coral:cyan);
          if(own)b(x,238,147,12,k);
          t(['左','中','右'][j],x+73,282,30,own?k:'#7d94b2')
      }
   }else{
      const y=round(175-62*a.lift),r=round(31*a.tilt);
      d('M49 227L78 198L164 171L232 132Q276 108 355 137L441 172L502 178L519 210L489 229H63Z','#2d2851');
      d('M49 227L78 198L164 171L232 132Q276 108 355 137L441 172L502 178L519 210',k,6);
      d('M417 174L440 '+y+'L489 '+(y-r),k,7);
      d('M409 '+(y+4)+'L507 '+(y-r-5),a.tilt>.3?coral:frost,12);
      for(let x of [148,419])for(let [radius,tone] of [[37,k],[32,night],[19,'#7080bf'],[11,night]]){
         const c=consoleView.ctx;c.beginPath();c.arc(x,218,radius,0,6.284);c.fillStyle=tone;c.fill()
      }
      t(round(a.lift*100)+'%',558,133,39,frost,106);
      t(round(4+4*a.lift+37.64*a.tilt)+'°',553,211,43,a.tilt>.21?coral:k,107);
      for(let j=0;j<32;j++)b(32+18.2*j,284,13,8+6*sin(j*.37+time*6),j<32*g.turbo?k:'#314265')
   }
   consoleView.tex.needsUpdate=true
}
