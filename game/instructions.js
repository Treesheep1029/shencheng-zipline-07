import {gameButtons} from './controls';
const labels={
  X:'虹轨',A:'向左',D:'向右',F:'互动',G:'扫描',P:'相机',M:'地图',B:'翻滚',E:'展翼',Q:'收索',C:'俯冲',T:'领航',V:'视角',Enter:'提前结算',R:'重试'
};
export function hintFor(g,t,mode=null){
   let pad=g.controls()?.pad;
   if(!t||!g.book.save.settings.touch&&!pad)return t;
   if(mode==='swift'||!mode&&g.d?.step?.swift){
      return t.replace(/\bB\b/g,pad?'RB':'「翻滚」')
   }
   if(mode==='taxi')return pad?'RT 起步，LT 刹车。进灯框低速按 X 接客或送达，十字键左切换领航。':'按住油门出发，摇杆转向。靠近灯框减速点接客或送达，领航会自动停靠。';
   if(mode==='mural'){

      return pad?'按 A 出发，左摇杆升降，松开回中。金星放大时点 A。十字键左看示范。':'点「出发」，摇杆升降，松开回中。金星放大时点「飞索」。点「辅助」看示范。'
   }
   if(!mode&&g.d?.step?.paint){
      const u={W:'向上',S:'向下',T:'辅助',空格:'飞索'};
      return t.replace(/\b([WST])\b|空格/g,c=>pad?(gameButtons[c==='空格'?' ':c.toLowerCase()]||u[c]):'「'+u[c]+'」')
   }
   if(mode==='bellride'||!mode&&g.d?.step?.bell){
      const u={空格:'挂索',Q:'收索',T:'辅助',B:'翻滚',W:'收短',S:'放长'};
      return t.replace(/\b([QTBSW])\b|空格/g,c=>pad?(gameButtons[c==='空格'?' ':c.toLowerCase()]||u[c]):'「'+u[c]+'」').replace('按住「挂索」挂索','按住「挂索」').replace('「收索」 收索','「收索」').replace('「辅助」 看辅助','「辅助」看')
   }
   if(mode==='aviation'||!mode&&g.plane?.s){
      const u={B:'翻滚',Q:'悬停',E:'上升',C:'下降',F:'互动',G:'换站',Shift:'加力',空格:'离机',T:'领航',V:'视角',W:'前进',S:'后退',X:'展翼',A:'左',D:'右'};
      return t.replace(/\b(Shift|[WSADBQEFCGTVX])\b|空格/g,c=>pad?(gameButtons[c==='空格'?' ':c.toLowerCase()]||u[c]):'「'+u[c]+'」')
   }
   if(mode==='shadow'||!mode&&g.theatre?.s){
      t=t.replaceAll(' 或鼠标左键','').replaceAll(' 或右键','');
      if(!pad){
        const u={B:'连击',Q:'收索',E:'挑空',C:'重落',F:'开扇',G:'锁定',Shift:'闪避',空格:'摆荡',T:'辅助',V:'视角'};
        return t.replace(/\b(Shift|[BQEFCGTV])\b|空格/g,c=>'「'+u[c]+'」').replaceAll('按住 「','按住「').replaceAll('按 「','按「').replaceAll('「连击」 连击','「连击」').replaceAll('「闪避」 闪避','「闪避」').replaceAll('「重落」 重落','「重落」')
      }
   }
   if(mode==='bus'||t.includes('报站'))return pad?'RT 加速，LT 刹车。提前 20～75 米按 LB 报站，停稳后按 X 开门。十字键左切换辅助。':'按住油门加速，刹车减速。提前 20～75 米点「报站」，停稳后点「开门」。可点「辅助」自动驾驶。';
   t=t.replaceAll('按 8 选航线', '在城市挑战的「空中」页打开纸鸢邮局').replaceAll('按 T 开启辅助',pad?'按十字键左开启辅助':'点「辅助」连飞').replaceAll('按 T 启用辅助连飞',pad?'按十字键左连飞':'点「辅助」连飞');
   if(!pad&&t.includes('按住 4'))t=t.replaceAll('按住 W 收短','上推摇杆收短').replaceAll('按住 S 放长','下拉摇杆放长').replaceAll('T 开启辅助','点「辅助」开启领航');
   t=t.replaceAll('按住 4',pad?'按住 RS':'按住「环绕」').replaceAll('松开 4',pad?'松开 RS':'松开「环绕」');
   t=t.replaceAll('按住 1',pad?'同时按住 LB 和 RB':'按住「双索」').replaceAll('按住「双索」 双索蓄力','按住「双索」蓄力');
   const car=mode==='car'||!mode&&!g.onFoot;
   const cmd={...labels,W:car?'油门':'前进',S:car?'刹车':'减速',Shift:car?'氮气':'冲刺'};
   if(car&&!pad&&(g.d?.job?.kind==='circuit'||t.includes('回正'))){
      cmd.R='回正';
      t=t.replaceAll('T 切换领航','点「领航」切换辅助').replaceAll('按 R 回正','点「回正」重返赛道').replaceAll('按 R 回到最近位置','点「回正」重返赛道').replaceAll('T 领航','点「领航」')
   }
   if((car&&g.p?.foil||mode==='tide'||mode==='car'&&(/跃浪|浮标|回声门/.test(t)))){
      const trial=g.d?.job?.marine||mode==='tide'||/浮标|回声门/.test(t);
      Object.assign(cmd,{E:'跃浪',F:trial?'鸣笛':'弹射',Shift:'加速',G:'鸣笛'});
      if(!pad)t=t.replaceAll('空格','急转').replaceAll('按 E 跃浪','点「跃浪」').replaceAll('按 F 弹射起飞','点「弹射」起飞').replaceAll('按 F 鸣笛','点「鸣笛」').replaceAll('按 E，','点「跃浪」，')
   }
   if(mode==='float'||!mode&&g.pageant.s){
      Object.assign(cmd,{F:'登车',E:'跳跃',C:'俯身',T:'辅助',R:'接应'});
      if(!pad)t=t.replace('按住空格，进入金区松手','按住「收灯」，进入金区松手').replaceAll('按住空格，自动','按住「收灯」，自动').replaceAll('按住空格，金区','按住「收灯」，金区').replaceAll('按空格弹射','点「弹射」').replaceAll('按 F 登车','点「登车」').replaceAll('按 F 收索登车','点「登车」').replaceAll('E 跳跃','跳跃').replaceAll('C 俯身','俯身')
   }
   if(mode==='bike'||!mode&&g.cycle.s){
      if(!pad)t=t.replaceAll('按住 W 骑行，A / D 转向。T 开关领航。','前推摇杆，点「领航」自动转向。');
      Object.assign(cmd,{W:'踩踏',S:'刹车',F:'按铃',B:'回旋',E:'提车',Q:'下车',C:'急刹'});
      if(!pad)t=t.replaceAll('W 骑行','「踩踏」骑行').replaceAll('空格跃起接飞索','点「飞索」起飞').replaceAll('Q 下车','点「下车」').replaceAll('F 响铃','「按铃」').replaceAll('F 交','「按铃」交').replaceAll('E 提车','「提车」').replaceAll('B 回旋','「回旋」')
   }
   if(mode==='storm'||!mode&&g.storm.s){
      Object.assign(cmd,{C:'下降',E:'上升',B:'脉冲',Q:'切换',W:'接近',S:'拉远',F:'反击',T:'辅助',Shift:'闪避'});
      if(!pad)t=t.replaceAll('按住空格连击','按住连击').replaceAll('空格','连击').replaceAll('Shift 闪避','闪避').replaceAll('F 反击','反击').replaceAll('B 释放脉冲','脉冲').replaceAll('Q 切换','切换').replaceAll('E 上升','上升').replaceAll('C 下降','下降')
   }
   if(mode==='rail'||!mode&&g.skyway.s){cmd.C='俯身';cmd.B='翻板';cmd.E='跳跃';cmd.X='离轨'}
   // Route hints use the desktop cable button. Feed its pad/touch equivalent
   // to the existing action labels without changing Space in other activities.
   t=t.replaceAll('按住 W 和左键','按住 W 和空格').replaceAll('按住左键','按住空格');
   let source=t.replaceAll('A / D','左右摇杆').replaceAll('A 和 D','左右摇杆')
      .replace(/用 左右摇杆 或拖动/g,'拖动').replaceAll('左右摇杆','左右推动摇杆').replaceAll('方向键也能驾驶','也可以向前推摇杆')
      .replace(/按住空格或鼠标左键|按住空格或左键/g,'按住空格').replace('按住 Q 或右键','按住 Q').replace(/\bB \+ 方向键翻滚/g,'摇杆配合 B 侧翻');
   if(pad)return source.replace(/\b(Shift|Enter|[AWDSFBPEQCGRMTVX])\b|空格/g,c=>'「'+(gameButtons[c==='空格'?' ':c.toLowerCase()]||c)+'」');
   return source.replaceAll('按住 W 和空格','前推摇杆并按住「飞索」').replaceAll('按住 W 和 Shift','同时按住「油门」和「氮气」').replaceAll('按 T 切换领航','点「领航」切换辅助').replaceAll('按 E 跳起，再按 E 展翼','点「跳跃」起跳，再点「展翼」')
       .replace(/按空格拍照/g,'点快门').replaceAll('轻点空格','点漂移').replaceAll('空格飞索','飞索').replaceAll('空格',car?'漂移':mode==='rail'||!mode&&g.skyway.s?'跳跃':'飞索')
       .replace(/W 加速，S 刹车或倒车，左右推动摇杆 转向。/g,'按油门加速，按刹车减速或倒车。摇杆转向。')
       .replace('R 回到座驾','重试回到座驾').replace('R 回到最近位置','重试回到最近位置').replace('R 回到最近街道','座驾回到最近街道')
       .replace(/左右推动摇杆 (转向|控制方向|微调方向|微调)/g,'左右推摇杆$1')
       .replace(/F 下车/g,'下车').replaceAll('按 F 上车','点互动上车').replaceAll('按 E 展开翼面','点展翼')
       .replace(/\b(Shift|Enter|[AWDSFBPEQCGRMTVX])\b/g,c=>cmd[c]||c)
       .replaceAll('翻板 翻板','翻板').replaceAll('虹轨 接入虹轨','点「虹轨」接入')
       .replace(/(飞索|扫描|氮气|冲刺|刹车|俯冲|展翼|翻滚|互动|收索) \1/g,'$1')
       .replace(/(按住|按|点击|点|松开) (提前结算|飞索|扫描|氮气|油门|冲刺|刹车|互动|领航|俯冲|展翼|翻滚|收索|相机|重试|地图|座驾|下车)/g,'$1「$2」')
       .replace(/」 ([\u4e00-\u9fa5])/g,'」$1').replaceAll('「提前结算」提前交卷','「提前结算」').replaceAll('「提前结算」结算','「提前结算」')
}
