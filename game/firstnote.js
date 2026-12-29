// First free run. There is no objective to fail or input lock. A marked
// destination, a job or a mode change immediately owns the HUD again.
export function firstNote(g,kind){
   const s=g.book.save,fly=kind==='roof',flag=fly?'air':'ride';
   if(!s.settings.guidance||s.seen.includes(flag)||
      (fly?s.stats.swing>=3||s.lessons[0]>0||g.fly.longMode:s.stats.drive>307||g.p.style!==0))return false;
   g.firstNote={fly,flag,start:g.time,first:s.stats.swing,distance:s.stats.drive,step:0,clock:0};
   g.say(s.lead?0:1,fly?
       '看见钟楼了吗？荡过去，听听那边的风。':
       '沿江往前开吧。今天的晚风，归你了。',3.61);
   return true
}
export function liveNote(g){
   const n=g.firstNote;if(!n)return null;
   const {p,d,time:t}=g,s=g.book.save,o=s.settings,fly=n.fly;
   if(!o.guidance||d.run||d.goal||g.onFoot!==fly||p.board||p.wallGrip||p.wallRun||p.surf||p.marquee||p.fork||p.swivel||p.aim||
      g.plane.s||g.birds.s||g.spring.active||g.skyway.s||g.yun.s||g.cycle.s||g.transit.s||g.tram.s||g.turns.s||
      g.heat||fly&&g.fly.longMode||!fly&&(p.foil||p.style!==0)||t-n.start>32||t<n.start-.2||n.end&&t>=n.end){
      g.firstNote=null;return null
   }
   const pad=g.controls().pad,touch=o.touch&&!pad,turn=pad?'左摇杆转向':touch?'摇杆转向':fly?'鼠标对准前方':'A / D 转向';
   const air=pad?' A ':touch?'「飞索」':'左键',wing=pad?' Y ':' E ',gas=pad?' RT ':touch?'「油门」':' W ';
   function progress(i){
      if(i>n.step){n.step=i;n.clock=t}
      if(i===2&&!n.end){
         n.end=t+4.31;
         g.book.add('seen',n.flag);g.book.add('seen','map')
      }
   }
   function hint(label,text,key=''){
      return {tag:fly?'外滩　/　初飞':'外滩　/　试车',label,text,phase:'0'+(n.step+1)+' / 03',key:touch?key:'',pct:(n.step+1)/3}
   }
   if(fly){
      let swings=s.stats.swing-n.first;
      if(p.gliding||swings>=2||swings&&t-n.clock>5&&n.step===1)progress(2);
      else if(p.hooked||swings)progress(1);
      if(n.step===0){
         if(!pad&&!touch)return hint('晃动鼠标转视角 · WASD 移动','左键射出飞索，按住摆荡。空格起跳，再按二段跳。');
         return hint('按住'+air+'起飞','飞索自动找楼角，'+turn+'。','pspace')
      }
      if(n.step===1){
         if(p.hooked&&!pad&&!touch)return hint('向上摆时松开左键','按 W 拉升，或按空格弹射，再按左键接索。');
         if(p.hooked)return hint('金色时松手加速','也可以一直按住，自动换索。','pspace');
         if(!p.air)return hint('再次按住'+air,'这一跳，试试在空中展翼。','pspace');
         return hint('再按住'+air+'接索',touch?'也可以点「展翼」滑翔。':'也可以按'+wing+'展翼滑翔。','pspace')
      }
   }else{
      const metres=s.stats.drive-n.distance;
      if(metres>76||n.step===1&&t-n.clock>6)progress(2);
      else if(p.speed>3.2||metres>8)progress(1);
      if(!n.step)return hint('按住'+gas+'起步',turn+'，'+(pad?'LT ':touch?'刹车':'S ')+'减速。','pw');
      if(n.step===1){
         if(g.boosted)return hint('氮气加速中',turn+'，松开氮气慢慢回充。');
         return hint('试试氮气加速',pad?'按住 RT，按下左摇杆。':touch?'按住「油门」，再按住「氮气」。':'按住 W，再按住 Shift。','pshift')
      }
   }
   if(!fly&&g.spring.can())return hint('从车顶起飞',(pad?'Y 弹射，空中按 X 回车。':touch?'点「弹射」，空中点「回车」。':'按 E 弹射，空中按 F 回车。'),'pe');
   if(fly&&!p.gliding&&p.air)return hint('试试展翼滑翔',(touch?'点「展翼」，':'按'+wing+'展翼，')+turn+'。','pe');
   return hint(fly?'接住风了':'出发吧',pad?'查看键打开地图，↑ 扫描。':touch?'点地图选去处，点扫描找回响。':'M 选去处，G 扫描身边的回响。')
}

