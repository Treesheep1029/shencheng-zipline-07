// Midnight Radio · rooftop serial. Every row is a route in the actual tower
// set. A star is a piece of field recording that can be skipped for a pass.
import {readBoard,applyMove,ready,complete} from './switchyard';

export const volumes=[
 ['外滩','叫醒钟楼',18.12,0,0xf8a649,'一盏一盏，楼顶的灯亮了。','七点前，海关大钟想请我们帮个忙。它是不是也在等一条准时抵达的消息？'],
 ['十六铺','压住风声',6.34,.03,0x45eacc,'两个人，三个开关。','搬音箱去码头吧。船靠岸的声音，一直藏在底下那条音轨里。'],
 ['南京路','交换信号',21.76,.11,0xff718e,'在红灯亮的时候转身。','路灯突然在跟我们打招呼。一侧开，一侧关，像舞厅里相传的老舞步。'],
 ['云帆空港','沿着跑道',15.21,0,0x77b9ff,'下一趟，飞到云上去。','高架下有人在等一架晚点的飞机。试音时，再留一条跑道给他们。'],
 ['朱家角','回声两岸',18.7,0,0xb7a3ff,'把这一头的声音送到另一头。','河埠头相隔几步的两座亭子，到了夜里，竟能隔着整条河说话。'],
 ['陆家嘴','你的频道',22.25,.05,0x7ef3ca,'当千扇窗一起开灯。','来信上的地址终于亮了。两个人一前一后赶去，把收好的声音交还给这座城。']
];
const tunes=[
 ['第一次连线','两人分别走到同色的电台。按 E 换人，换人不计步。','我在钟楼这边。阿七，听得见吗？',
  ['A...a','-.*.-','B...b']],
 ['借一道光','朝对面的吊环移动，飞索会自动跨过缺口。','听见了。上次隔着江的那根线，还在吗？',
  ['A.-O*a','--O-..','*...--','B-O..b']],
 ['各走一色','橙色斜纹只让阿七过，青色双纹留给白露。','接线员把手绘的通行证缝进我们的袖口了。',
  ['A.R.-b','-*-.TT','..T..*','B-..Ra']],
 ['桥上等我','站上圆形踏板，升起圆纹桥。搭档过完桥再离开。','你先过。风太大，我给你压着这边。',
  ['A.P.*a','--P---','*.p-..','B....b']],
 ['风把门推开','别急着离开踏板。让搭档从另一边把桥也升起来。','船刚离岸，回流把两段浮桥推开了。',
  ['A.P.q*','---.-a','p.-.-Q','.*.Q.b','B..--.']],
 ['两枚印章','菱形踏板和圆形踏板各管一组桥。认准桥上的花纹。','我就不信两个人留不住这阵江风。',
  ['-*-.*----','A.P.q.P.a','-------*-','B.p.Q.p.b']],
 ['沉甸甸的歌','顶着音箱走，可以把它推上踏板。Z 随时撤销。','里面装了什么，怎么这么重？半条黄浦江吧。',
  ['--.*--','A.Cp--','-.----','-.P..a','B.P.*b']],
 ['再来一箱','每步只能推一只音箱。把踏板留给它们，两人就都能过桥。','收好。传说音箱里有八百条鱼在合唱。',
  ['A.Cp---','.P.Q..a','--.*---','.P.Q..b','B.Cq---']],
 ['双面站牌','经过调频板，太阳桥与月亮桥互换。桥上有人时不能交换。','商店打烊了，霓虹字还在自己换行。',
  ['A..Y-*a','--.x..X','*..-..-','B..X..b']],
 ['今夜向东','从另一侧走回来时，想想哪座桥要留下。','我的右耳听见了昨夜的风，左耳听见了明天。',
  ['A.Y*P.a','-.-x-.-','--.----','B.X.p*b']],
 ['雨伞倒影','音箱也能触发调频板。退回一步，寻找切换时机。','水里的霓虹，比天上的多出一种颜色。',
  ['A.Cx-Xa','-.-.Y.-','..*P-*X','B.Tp.Yb']],
 ['路口慢一拍','同一块调频板可以反复使用。圆桥仍然需要重物。','我数到三，你往前走。我自己还是有点怕高。',
  ['.a-*.PQ','X---p.-','..x.Y*-','A-.C-q.','B..Y.Xb']],
 ['滑过晚班车','银色滑轨让你一直前进到普通地面，整段只算一步。','握紧。滑过最后一列车就能看到机场。',
  ['A~~~*..','-.--.-a','b.~-..-','..*~~.B']],
 ['别急着刹车','让搭档挡在滑轨尽头，就能停在中间转向。','你的车票呢？我把它折成纸飞机了。',
  ['..a--B','.-.*-.','A~~~~.','--.---','--*..b']],
 ['逆向问路','滑轨可以直达踏板。到达前记得把尽头让出来。','路过的人说，想借用一条反方向的跑道。',
  ['A~~p.Qa','-----*-','*.qP~~B','.-.----','b~~....']],
 ['短暂降落','试试在滑轨出口换人。让一架飞机先行。','灯光闪了一下。别担心，机场的人已经看见我们。',
  ['A-.~-X.a','------.-','O.xP.~.-','-.--~.-*','B.Cp-P*b']],
 ['隔河通话','踏入一座传送亭，会落在另一座。出入口都要留空。','白露，我在水边听见有人跟我说话。',
  ['A..w--a','-.---.*','-*.-w.-','b..-..B']],
 ['船还没来','两座亭子双向相通，被占住的亭子无法接听。','他讲的是我十年前偷偷录在磁带里的话。',
  ['A.R*..a','-..---.','-.Pw--T','.*-pCTw','B..Rb-~']],
 ['把船摇回来','音箱不能走传送亭，先把它安置好。','这个时辰，河道里只有卖花的船和她的录音机。',
  ['ARp-~*b','-.C-w..','*-w---.','.TX.~~a','B.Px-Y-']],
 ['桥洞里的信','吊环、传送亭和滑轨都只需要一步。试试串在一起。','写信的人从来没留下名字。信封上画着一座塔。',
  ['xw-OY.~','.X.-.-w','--p-~*a','B.---~P','..~A*-b']],
 ['从门口开始','两段颜色不同的通路会在中间汇合。','窗口里有人挥手。橘色围巾，没错，就是那条。',
  ['a*R.-PA','-..C-R-','pb-x.Y-','T.XTqQ-','B..--~*']],
 ['旋转天线','先确认太阳桥的状态，再推过音箱。','电台一共两个声道，怎么会多出一段很轻的笑声？',
  ['*Rx.p-A','--.*C-.','a-X.~QY','.--Q-.-','B..qP.b']],
 ['风往哪里吹','要是走入死角，Z 可以一步步撤回。没有倒计时。','不赶时间。多留一会儿，让我听清你那边的风。',
  ['P.~B-a-','.C.-Apb','p-.*wx.','X-.~--.','*.---w.']],
 ['最后一格电','一起将声音送达。还想去别处看看，就把终点留在最后。','阿七，听见了吗？这一次，城市在回答我们。',
  ['..R-.*w.','..Cp-..-','-.AP.X-a','b-X-x.~Q','w.q.---.','.-.-*O.B']]
];
const par=[10,10,18,12,14,22,18,16,16,14,34,22,9,19,12,24,16,26,27,27,33,34,36,40];
export const sets=tunes.map(([name,tip,quote,map],index)=>({name,tip,quote,map,index,group:index>>2,par:par[index],...readBoard(map)}));

export const limit=255;
export function restorePath(b,path){
   if(typeof path!=='string'||path.length>limit||/[^0-7]/.test(path))return;
   let s=b.start;
   const states=[s],moves=[];
   for(let c of path){
      if(ready(b,s))return;
      let frame={};
      s=applyMove(b,s,+c,frame);
      if(!s)return;
      moves.push(frame);states.push(s)
   }
   return {s,states,moves}
}
export function rankPlay(b,s,n){
   return !ready(b,s)?0:complete(b,s)?n<=b.par?3:2:1
}
export function savedShow(b,path){
   if(!path)return;
   let run=restorePath(b,path);
   if(run&&ready(b,run.s))return {path,rank:rankPlay(b,run.s,path.length)}
}
export function showbook(input){
   let q=sets.map(b=>{
      let index=b.index,v=input?.shows?.[index];
      let win=savedShow(b,v?.best),progress=v?.live&&restorePath(b,v.live);
      return {best:win?.path||'',rank:win?.rank||0,live:progress&&!ready(b,progress.s)?v.live:'',lead:v?.lead===1?1:0}
   });
   return {shows:q,last:sets[input?.last]&&Number.isInteger(input.last)?input.last:0,finished:!!input?.finished&&q.every(v=>v.rank)}
}
export const spectrumStars=s=>s.stereo?.shows.reduce((n,v)=>n+v.rank,0)||0;
export const spectrumWins=s=>s.stereo?.shows.filter(v=>v.rank>0).length||0;
export function closeShow(b,profile,path){
   const v=profile.shows[b.index],win=savedShow(b,path);
   if(!win)return;
   const rank=win.rank,n=path.length,first=!v.rank;
   let bonus=rank>v.rank?rank-v.rank:0;
   let ahead=!!(first||bonus||(v.rank===rank&&n<v.best.length));
   if(ahead){v.rank=rank;v.best=path}
   v.live='';v.lead=0;
   const cash=(first?240+b.group*25:0)+bonus*85,xp=(first?90:0)+bonus*32;
   let done=profile.shows.every(u=>u.rank);
   return {rank,n,first,bonus,ahead,cash,xp,done}
}
