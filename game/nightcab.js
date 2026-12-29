// A trip begins and ends in the curb lane. City coordinates use the road
// centreline, northern stations use a fraction along a named road.
import {neighbours} from './meetbook';
import {surface} from './topo';
import {roads,onRoad,laneAt} from './backroad';
import {routeRoad,lengthOf} from './routing';
import {songs} from './playlist';
const {hypot,atan2,sin,cos,PI,round}=Math;
const route=(i,name,from,p,to,q,hour,rain,wish,extra,start,talk,arrive,thanks,music)=>({i,name,from,p,to,q,hour,rain,wish,extra,start,talk,arrive,thanks,music});
const rd=(id,k)=>{let r=roads[id],p=onRoad(r,k*r.length);return [p.x,p.z]};
const rows=[
 route(0,'等一朵栀子醒来','外滩花铺',[0,451],'北外滩轮渡',[0,-199],18.51,.025,'calm',85,
  '麻烦开稳些，这盆栀子花刚结苞。','我姐开了十年夜班船。她说，到了对岸才有空闻见花香。','那盏绿灯是她的船。花盆我自己来搬。','快看，真有一朵开了。先给你闻。','nightcab'),
 route(1,'没响的扳手','七号车库',[492,778],'石库门修理铺',[164,283],19.25,.274,'beat',[38,74,12],
  '能匀着速跑一段吗？我想听听这台车的声音。','小时候我爸一熄火，我就知道该装睡了。这样就能被背上楼。','这么快就到了。我还以为能再坐一站。','刚才那一段，跟家里那台车一模一样。','speed'),
 route(4,'水里的月亮','豫园花市',[287,-164],'陆家嘴江堤',[-164,283],20.11,.12,'view',['北浦大桥',[-83,-164]],
  '过北浦大桥吧。我想看看月亮是从哪里落进水里的。','扎灯最难的是留白。灯亮起来，空的地方刚好能照出树影。','江堤口放我下来就好，灯架太高，进不去弄堂。','桥下那圈波纹，明年我就照着它扎灯。','redwheel'),
 route(7,'字幕的最后一行','浦江片场',[-290,738],'人民广场影厅',[328,202],21.06,0,'radio','flicker',
  '电台有《借我一盏灯》吗？今夜这部片子用它谢幕。','我把放映室的小窗擦过了。坐最后一排的人，回头能看见我挥手。','今晚满座。我给你在放映室留一把折椅。','副歌一响，我连什么时候切黑都想好了。','radio'),
 route(6,'有一箱热气','江南货场',[492,450],'临港东门',[820,777],21.63,.47,'time',69,
  '赶在他们换班前送到吧。盒盖上写了名字，别拿错。','老班长明天就退休。大家说好不办欢送会，就一起吃碗热汤面。','那扇窗里有人招手。还好，灯没关。','面还烫着呢。喏，这盒葱油拌面留给你。','claypot'),
 route(14,'乐园熄灯后','江湾乐园',[122,656],'虹口缝纫铺',[697,246],22.26,.06,'pause',['江湾摩天轮',[210,656]],
  '经过摩天轮时，能停一会儿吗？它每晚关灯前还会空转一圈。','今天来认领兔子的小朋友问，兔子晚上一个人会不会害怕。','缝纫铺就在转角。我要给兔子补一只新耳朵。','最后一圈拍下来了。明天告诉她，兔子有我们陪着。','rosebay'),
 route(8,'车窗外的鼓点','虹口录音棚',[738,287],'外滩电台',[0,367],22.82,.885,'beat',[44,78,16],
  '窗外的雨正好。请稳在四五十码，我想录一段车轮声。','你听，过接缝是军鼓，雨刮器是两只小钹。还有你打方向的声音。','到了，直接送上楼。导播还差十秒的片头。','片头有了。我把你的名字写在鼓手那一栏。','duocast'),
 route(5,'最后一班摆渡车','云帆机库',[-410,-208],'星穹酒店',[779,-164],23.35,.51,'time',115,
  '刚落地的旅客忘了一只布包。我答应午夜前送到。','他打电话来，说包里只有一幅蜡笔画。画上是第一次飞行看见的云。','酒店门口有个举着蜡笔的小孩。应该就是他。','赶上了。他送了我一朵粉色的云，分你一半。','aeroplay'),
 route(12,'给凌晨的信','石库门巷口',[82,287],'临港邮车站',[697,738],.13,.2,'radio','paper',
  '能放《弄堂里的风》吗？我答应替一封信听听。','有个搬走很久的人，每年寄一张录音卡，想听小时候那条弄堂。','车站有邮戳。我把今晚听到的都写在背面。','一开头就认出来了，那声自行车铃跟我家的一样。','moon'),
 route(9,'灯塔值班表','灯塔南口',[0,-203],'湖西巡检站',rd(22,.23),.91,.181,'view',['长风桥',[-83,-467]],
  '从长风桥过湖吧。今晚要核对水面的三盏航灯。','雾大的时候，我就数它们眨眼。一长两短，一长两短，像在报平安。','巡检站还有热水。往后再过这里，记得进来坐坐。','三盏都看清了。你看桥下那条光带，像不像一张值班表？','bluewake'),
 route(16,'凌晨一点的颜色','虹汀纱厂',rd(7,.16),'星穹实验室',[656,-126],1.52,.015,'pause',['望山路口',rd(7,.79)],
  '前面望山路有一盏旧灯。能停几秒吗？我得拿色卡比一下。','我有一整本只在夜里看得见的颜色。湿的马路、关门的小店，还有车尾灯。','前面是染料实验室。今晚我想试一块深蓝的布。','找到了。灯罩发黄，照在蓝布上正好是你这辆车的颜色。','warmglass'),
 route(11,'还没开门的早餐铺','陆家嘴晨跑点',[-164,210],'朱家角东堍',rd(16,.68),2.28,.07,'calm',89,
  '后排有个老式闹钟，拐弯轻一点，铃铛一响可就停不下来。','爷爷去河埠看赛船，我给他送闹钟。他比谁起得都早，偏偏每天都要上发条。','早餐铺还没开门。你看，爷爷早就在桥头等了。','一路没响。他说好久没听过这么安静的晨跑了。','radio'),
 route(10,'快五分钟的表','朱家角茶馆',rd(16,.19),'青西车站',rd(25,.54),3.05,.311,'time',91,
  '送我去赶早班接驳车。这回司机可不会等我五分钟。','我送给老伴一块快五分钟的表，却忘了她也偷偷把我的拨快了。','你看，站牌底下那个人正冲着手表发愣。','多出来十分钟。走，一起吃个粢饭团。','moon'),
 route(3,'稻穗里的风','青西晒场',rd(25,.84),'花屿苗圃',rd(31,.52),3.92,.035,'beat',[32,68,16],
  '想让这些稻穗吹一阵匀匀的风。慢一点就行。','这袋收成头一回过湖。去年有人从岛上捎来一把土，说也想在家门口种稻子。','你停这儿吧。从路口走过去，刚好能看见第一块田。','听见沙沙声了吗？这一袋春天都醒了。','paper'),
 route(15,'追影子的人','花屿风机',rd(31,.891),'云帆机库',[-410,-211],4.68,.1,'view',['花岛西岸',rd(30,.51)],
  '走一趟花岛西岸吧。我要从车窗里数数能看见几座风车。','每台风机有自己的编号。师傅却爱叫它们小名，团子、阿胖、白头翁。','机场那边有人等我修风向袋。下回坐飞机也能看见它。','最后一座叫小满。刚才叶片转过来，像在和我们打招呼。','squall'),
 route(2,'一场反过来的日出','星穹广场',[656,-207],'佘山茶亭',rd(41,.82),5.09,.065,'radio','sunrise',
  '能点《江面第一束光》吗？天象馆的小观众给我留了首歌。','上回停电，小朋友们举起手电。从最后一排亮到第一排，像太阳倒着走。','这儿下就好。有人在山上等我一起看日出。','刚才那几秒，车里的光和歌声一起亮起来了。','warmglass'),
 route(13,'一页竹影','竹海山脚',rd(38,.75),'星河书库',rd(47,.67),5.69,.035,'calm',87,
  '书页刚补好，浆还没干透。山路多弯，拜托你了。','这本观星笔记，第一页写着“今天阴，什么也没看到”。后面一连二十页都是晴天。','书库在山顶。等装订好了，欢迎来翻翻。','一点折痕都没有。最后一页终于能添上今天的日期了。','rosebay'),
 route(17,'天亮再收车','星河山顶',rd(48,.33),'青西早市',rd(34,.22),6.12,.01,'pause',['余晖观景弯',rd(51,.77)],
  '去青西早市。路过余晖弯的时候，咱们停一停，给今晚收个尾。','你见过清晨关灯的城市吗？一户一户暗下来，远处的太阳就越来越亮。','收车吧。早市第一笼生煎，底壳最脆。','我数了十八盏灯。最后熄的那盏，原来是你的空车灯。','nightcab')
];

const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const heading=(a,b)=>atan2(b.x-a.x,a.z-b.z);
const point=([x,z])=>({x,z,y:surface({x,z})});
export function beside(p,x,z=0){
   let X=p.x+cos(p.a)*x-sin(p.a)*z,Z=p.z+sin(p.a)*x+cos(p.a)*z;
   return {x:X,z:Z,y:Math.max(.044,surface({x:X,z:Z})),a:p.a}
}
export function kerb(v,next,dir){
   let a=dir===1?heading(v,next):heading(next,v);
   let lane=5.966;
   if(v.z< -341){
      let q=laneAt(v.x,v.z,true);a=q.a+(cos(a-q.a)>0?0:PI);lane=q.road.width/2-1.701
   }
   return {...beside({...v,a},lane),lane,center:v,r:v.z< -341?5:5.5}
}
const wishTitle={calm:'轻拿轻放',time:'赶时间',view:'顺路看景',pause:'停一停',radio:'点一首歌',beat:'匀速行驶'};
export const dispatchNames=['从黄昏到打烊','午夜来电','天亮前的灯'];
function build(o,index){
   const {i,name,from,p,to,q,hour,rain,wish,extra,start,talk,arrive,thanks,music}=o;
   const rider=neighbours[i],hasVia=wish==='pause'||wish==='view',via=hasVia?point(extra[1]):null;
   const A=point(p),B=point(q),leg=routeRoad(A,via||B);
   const end=via?routeRoad(via,B):leg;
   const first=kerb(A,leg.find(v=>dist(v,A)>2.5),1),last=kerb(B,end.slice().reverse().find(v=>dist(v,B)>2.5),-1);
   const scenic=via&&(wish==='pause'?kerb(via,leg.slice().reverse().find(v=>dist(v,via)>2.5),-1):{...via,r:13.5});
   let home=beside(first,2.569-first.lane,29.16);
   if(home.z< -341){
      const c=laneAt(home.x,home.z,true);
      c.a+=cos(c.a-home.a)<0?PI:0;home=beside(c,1.9)
   }
   const routeLength=round(lengthOf(leg)+(via?lengthOf(end):0));
   const requested=wish==='radio'?songs.find(v=>v.id===extra):null;
   const summary=wish==='radio'?'替乘客播放《'+requested.title+'》':wish==='pause'?'在'+extra[0]+'停稳两秒':wish==='view'?'经'+extra[0]+'，可直接驶过':wish==='calm'?'抵达时舒适度不低于 '+extra:wish==='time'?'上车后 '+extra+' 秒内送达':'保持 '+extra[0]+'–'+extra[1]+' km/h 共 '+extra[2]+' 秒';
   const origin=[home.x,home.y,home.z,home.a];
   return {id:'cab'+(index+1),index,kind:'taxi',group:'cab',name,move:'car',model:10,origin,metric:'points',
      desc:rider.name+'  ·  '+from+' → '+to+'。'+summary+'。',hint:'W 出发，S 减速。靠近灯框低速按 F 接送，T 切换领航，V 看后视镜。',
      hour,rain,music,reward:360+round(routeLength*.26),medals:[90,72,0],
      trip:{rider,index,origin,from,to,first,last,via:scenic,spot:via?extra[0]:'',wish,extra,request:requested,summary,topic:wishTitle[wish],
         start,talk,arrive,thanks,routeLength}}
}
export const fares=rows.map(build);
export const cabCount=(s,gold=false)=>fares.filter(f=>(s.records[f.id]?.medal||0)>=(gold?3:1)).length;
export const fareId=i=>'cab'+(i+1);
