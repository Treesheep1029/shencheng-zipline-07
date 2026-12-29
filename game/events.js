import {windPosts} from './windletters';
import {basketRuns} from './basketlane';
import {minuteRuns} from './minutechart';
import {petalRuns} from './petalbook';
import {movieRuns} from './cinebook';
import {swiftRuns} from './swiftbook';
import {fares} from './nightcab';
import {printRuns} from './muralbook';
import {bellRuns} from './belltrip';
import {watches} from './nightplay';
import {shifts} from './conductor';
import {flights} from './skyexpress';
import {helixes} from './orbitbook';
import {rallies} from './rallybook';
import {escorts} from './paradebook';
import {rides} from './cyclebook';
import {trials} from './regatta';
import {sorties} from './stormbook';
import {boardRaces} from './skylines';
import {photos} from './atlas';
import {routeRoad,lengthOf,network} from './routing';
import {jobsAir} from './airlog';
const {PI,atan2}=Math;
export const groups=[['all','全部'],['wind','空中'],['petal','花信'],['minute','快车'],['basket','飞篮'],['swift','长索'],['orbit','环楼'],['paint','绘卷'],['liner','追船'],['parade','巡游'],['watch','夜巡'],['airways','飞行'],['storm','逆风'],['skyline','虹轨'],['road','车赛'],['cinema','追光'],['cab','夜班车'],['bus','公交'],['tide','水上'],['bike','单车'],['skill','技巧'],['mail','委托'],['cargo','配送']];
const drive='驾驶座驾按顺序过门。弯前松油门，轻点空格甩尾。';
const glide='按住左键起飞，E 展翼。过门不限制动作，A / D 微调方向。';
const hand='加速至 35 km/h 以上，带方向轻点空格，保持侧滑赚取分数。';
const delivery='送货途中碰撞会损伤货件。按 M 看地图，沿路面箭头行驶。';
const hub=[16.6,30.065,456.9,-.095];
const air=(id,name,desc,origin,points,medals,opts={})=>({
   id:'sky'+id,name,desc,origin,kind:'route',move:'air',group:'wind',r:21,points,medals,openY:true,
   hint:glide,seconds:medals[2],music:'moon',...opts
});
const race=(id,name,desc,origin,points,medals,model,opts={})=>({
   id:'city'+id,name,desc,origin,kind:'route',move:'car',group:'road',model,r:13.5,points,medals,
   hint:drive,seconds:medals[2],music:'speed',...opts
});
const circuit=(id,name,desc,dir,laps,medals,rivals,opts={})=>({
   kind:'circuit',id:'lap'+id,name,desc,origin:[574,.138,820,-PI/2*dir],dir,laps,medals,group:'road',move:'car',
   seconds:medals[2],rivals,music:'speed',hint:'按 W 发车。顺着箭头跑满 '+laps+' 圈，蓝色加速条补充氮气。R 可回到赛道。',...opts
});
const trial=(id,name,desc,kind,origin,medals,seconds,hint,opts={})=>({
   kind,id,name,desc,origin,medals,group:'skill',seconds,hint,metric:'points',target:medals[2],move:'car',music:'chase',...opts
});
const mail=(no,name,desc,origin,face,intro,end,jobs,music='paper')=>({
   kind:'mail',id:'mail'+no,name,desc,origin,face,intro,end,jobs,group:'mail',music,metric:'quest',reward:560+no*48,xp:280
});
const visit=(title,x,z,action,say,r=6,opts={})=>({kind:'visit',title,x,z,y:.1,r,foot:true,hint:'到达标记附近，步行靠近后按 F '+action+'。',action,say,...opts});
const photo=(i,say)=>{let {name,x,y,z,subject,spot,r}=photos[i];return{kind:'photo',title:'拍摄「'+name+'」',x,y,z,subject,spot,r,autoAim:true,hint:'前往取景地按 P，构图后按空格拍照。',say}};
const signal=(title,x,z,say,r=30)=>({kind:'signal',title,x,z,y:5,r,hint:'在金色标记附近按 G 扫描信号。',say});
const dial=(freq,brief)=>({kind:'dial',title:'解码频率',freq,brief,hint:'用 A / D 或拖动刻度，找出最强信号。'});
const ride=(ride,title,x,z,y,distance,say)=>({kind:'ride',title,x,z,y,ride,distance,say,action:'瞄准并收索',hint:'在标记附近按 F 自动收索，稳稳站住，搭乘 '+distance+' 米。'});
const heat=(n,name,desc,model,origin,level,medals)=>({
   kind:'evade',id:'shake'+n,name,desc,origin,model,medals,heat:level,group:'skill',move:'car',seconds:medals[2],music:'chase',
   hint:'拉开距离并保持 5 秒。留意小地图上的红点，Shift 加速。'
});
const leap=(n,name,desc,origin,model,medals)=>trial('jump'+n,name,desc,'leap',origin,medals,55,'对准蓝色跳台，W 起步，按住 Shift 冲上斜坡。R 返回起跳点。',{model,metric:'meters'});
const express=(n,name,desc,origin,x,z,seconds,model,integrity,opts={})=>({
   kind:'cargo',id:'cargo'+n,name,desc,origin,x,z,y:.16,seconds,model,group:'cargo',move:'car',integrity,r:11.4,music:'radio',
   hint:delivery,medals:[Math.floor(seconds*.48),Math.floor(seconds*.72),seconds],...opts
});
export const events=[
 air(1,'沿江第一飞','从钟楼飞向乐园，两岸的灯火为你计时。',[-11,24,168,3.11],[[-10,29,242],[-11,32,334],[-11,27,425],[-8,31,530],[0,28,602],[16,27,679]],[9.65,16,54],{r:24}),
 air(2,'霓虹引力','从新城的夜幕里钻出去，飞抵高架最亮的一站。',[812,56,406,-.11],[[809,35,321],[787,43,240],[741,37,197],[668,25,164],[577,23,164],[516,32,113],[453,27,82]],[11.15,19,59],{rain:.67,hour:21.2}),
 air(3,'海风投递员','飞过四座跨江桥，在最北的灯塔结束旅程。',[-158,31,857,.23],[[-136,32,761],[-153,31,629],[-136,37,500],[-78,33,443],[-23,30,374],[-1,28,255],[-5,36,167],[-1,34,71],[-12,26,-39],[0,40,-157],[28,39,-264]],[23.5,36,96],{r:28}),
 air(4,'穿云计划','从摩天塔顶俯瞰全城，在晨雾里向东滑翔。',[-210,195.43,206,1.57],[[-114,185,204],[-19,174,202],[93,161,202],[215,149,198],[317,138,175],[429,124,131],[551,112,104],[691,99,111]],[27,38,72],{r:30,move:'glide',openY:false,yBand:52,hour:5.76,music:'sunrise',hint:'按 E 展开飞翼。W 加速，Shift 可以补高度，C 快速降落。'}),
 air(5,'灯会迷踪','转进园林，依次穿过折返的灯阵。',[167,17,-241,1.57],[[238,21,-242],[325,22,-239],[407,24,-215],[448,23,-159],[409,25,-96],[323,27,-73],[242,28,-106],[168,23,-155]],[13.1,22,71],{r:19,hour:20.65,music:'paper'}),
 air(6,'逆风信号','跟着环线，从机场飞到电台屋顶。',[-285,40,-67,2.51],[[-251,30,-3],[-175,38,50],[-53,29,80],[89,44,88],[201,36,95],[338,33,79],[465,29,95],[564,39,136],[636,32,171],[686,49,211]],[21.1,31,83],{r:24}),
 race(1,'外滩夜跑','第一条城市直线。比试极速和氮气时机。',[3,.1,840,0],[[0,718],[0,574],[0,410],[0,246],[0,82],[0,-82],[0,-246]],[32,46,79],0),
 race(2,'双桥折返','穿过虹桥，沿浦东滨江一路向北。',[238,.1,489,-1.57],[[83,492],[-50,492],[-164,492],[-164,329],[-164,165],[-27,164],[82,164],[164,164],[164,328]],[42,60,104],1),
 race(3,'雨夜骑士','骑一辆机车，穿过新城与老街的边界。',[824,.1,516,0],[[821,410],[820,245],[737,245],[656,246],[654,82],[654,-82],[492,-82],[409,-82],[409,-164],[246,-164]],[41,59,100],6,{rain:.92,hour:21.74}),
 race(4,'老城弯道王','连续九十度急弯，在窄街中找到自己的线。',[83,.1,369,0],[[82,246],[163,246],[164,165],[246,165],[246,81],[410,82],[410,247],[329,247],[328,410]],[39,57,106],4),
 race(5,'环城一周','穿过海岸公路，向西岸的大桥冲刺。',[-436,.1,820,1.57],[[-327,820],[-82,820],[246,820],[328,820],[328,574],[574,574],[819,574],[819,245],[819,-81],[819,-246],[576,-246],[247,-246],[0,-246],[0,-164],[-163,-164],[-408,-164],[-410,82],[-410,408],[-410,654],[-410,820]],[128,175,256],7,{hour:17.46}),
 circuit(1,'临港公开赛','两位对手，一圈定胜负。记下最快路线，下次和自己的影子交手。',1,1,[39,53,83],2,{model:8}),
 circuit(2,'逆潮而行','换个方向开，熟悉的隧道也会变得陌生。',-1,1,[40,53,84],3,{hour:17.71}),
 circuit(3,'夜雨耐力赛','最难的是第二圈。跟住三辆领航车，找到自己的节奏。',1,2,[77,99,149],3,{rain:.94,hour:22.14}),
 circuit(4,'仲夏大奖赛','在红霞亮起以前，完成三圈最快时间。',1,3,[112,146,205],4,{hour:5.73,music:'sunrise'}),
 trial('flow1','一笔画圆','来一场自由漂移表演。','drift',[249,.1,492,1.57],[1840,930,420],52,hand,{model:4}),
 trial('flow2','雨色涂鸦','雨夜霓虹下，让轮胎在街边画出自己的签名。','drift',[738,.1,165,0],[2360,1370,700],57,hand,{model:0,rain:.89,hour:20.2}),
 trial('flow3','四轮舞步','连续漂移保持倍率。','drift',[-289,.12,-159,0],[3100,2000,950],66,hand,{model:8,hour:16.63}),
 trial('combo1','飞燕初试','摆荡、冲刺、翻身，在空中打出招式。','combo',hub,[7120,3450,1110],36,'按住左键摆荡，Shift 冲刺，B 翻身。空中连续动作提高倍率。',{move:'air'}),
 trial('combo2','七十二变','在江湾上空写下一段特技组合。','combo',[211,39.69,697,-.85],[10820,6230,2450],42,'组合摆荡、收索、B + 方向键翻滚，落地前按 C 俯冲。',{move:'air'}),
 trial('combo3','飞越弄堂','暮色中的最后一场飞行表演。','combo',[686,39.97,212,-1.49],[19400,11200,4720],63,'在连招倒计时结束前接下一招。A / D / S 配合 B 有不同动作。',{move:'air',hour:18.58}),
 leap(1,'跑道尽头','沿机场中线起飞。',[-287,.15,15,0],8,[56,37,18]),
 leap(2,'穿越货箱','沿着集装箱之间的直线飞跃。',[470,.12,697,1.57],6,[55,33,16]),
 leap(3,'从码头跃起','最后一段助跑，把油门踩到底。',[123,.12,-157,0],0,[47,29,15]),
 heat(1,'追踪练习','在外滩甩开一辆模拟追踪车。',0,[4,.13,482,0],1,[9,15,45]),
 heat(2,'午夜对峙','和修叔的两辆追踪车比比身手。',6,[815,.13,-244,3.14],2,[8,13,43]),
 heat(3,'慢车逆袭','这次开的是厢式货车，直线不一定最有利。',5,[-329,.1,614,0],2,[16,28,69]),
 express(1,'迟到的晚餐','最后一盒小笼，不能弄洒汤汁。',[159,.12,330,0],287,-82,76,5,100),
 express(2,'鲸鱼的礼物','一箱纪念品从乐园送到片场。',[1,.12,691,3.14],-326,738,91,0,84),
 express(3,'翅膀的备用件','将滑翔翼的轻型骨架送往机场。',[494,.13,805,0],-287,0,161,8,71),
 express(4,'一束白山茶','送到全城最后一家还开着的花店。',[660,.1,-146,3.14],-376,493,142,6,59,{rain:.48,hour:22.47}),
 mail(1,'把星星借给我','乐园闭园前，一个小听众想看清星轮最高处的风景。',[10,.17,662,2.47],1,[[1,'小雨说，去年她在最高的地方，给一颗星星起了名字。'],[0,'那我上去看看。说不定它还在。']],[[1,'她说找到了。你旁边那个小小的白点就是「小雨星」。']],[
   ride('wheel','坐上江湾星轮',27,678,24,35,[1,'用收索搭上一个座舱。慢一点，夜景才看得清。']),
   photo(5,[1,'拍一张完整的星轮吧。她想把这张照片贴在床头。']),
   signal('把照片发给小雨',12,759,[0,'江边有信号，就在旋转木马旁。'])
 ]),
 mail(2,'未寄出的船票','登船寻找一封忘记寄出的家书。',[-15,.16,348,-1.48],0,[[0,'这张船票背面写了一个地址。'],[1,'游船的老船长或许知道，写信的人是谁。']],[[1,'那是一封写给他的信。信寄出了，他还不知道收信人一直就在船上。']],[
   ride('ferry','跃上江中游船',-77,346,6,46,[0,'找到白色的游船了。']),
   signal('搜寻船票的印记',-153,415,[1,'它的邮戳在陆家嘴的滨江步道上。'],36),
   visit('送信到老邮亭',-153,256,'把信寄出',[0,'邮筒的钥匙，还好好挂在墙上。'])
 ],'radio'),
 mail(3,'彗星尾巴','替乐园的维修工测试刚换上的车轮。',[117,.13,740,3.03],2,[[2,'今晚最后一趟试车。你能帮我听听，弯道上还有没有异响？']],[[2,'找到了。那点叮当声，原来是有人掉了一枚纪念币。']],[
   ride('comet','乘坐彗星飞车',124,780,16,120,[2,'等它经过高点就收索，站稳别动。']),
   {kind:'hunt',title:'找出两段异响',points:[[86,1,785],[142,1,815]],r:14,yBand:17,hint:'按 G 扫描。让手腕上的收音器靠近两个金色信号。'},
   visit('将记录交给修叔',199,631,'递出收音器',[2,'我在世博江湾的修车铺。'])
 ],'speed'),
 mail(4,'打烊后的灯塔','值夜人打开一只旧收音机，里面全是海风。',[0,.1,-208,.3],1,[[1,'港口灯塔停摆了。今晚有人在等这束光指路。']],[[0,'现在它又会转了。'],[1,'回家的船，能看见陆地了。']],[
   photo(9,[1,'先帮他记下，灯塔现在的样子。']),
   {kind:'perch',title:'到达灯塔顶端',x:36.3,y:45.07,z:-284.29,r:6,action:'登上灯塔',hint:'靠近灯塔按 F 自动收索，到顶后按 G 重启。'},
   dial(937,'把频率调到那段熟悉的港口广播。')
 ]),
 mail(5,'开往清晨','在城市苏醒之前，替早班车的司机把闹钟送到机库。',[-288,19.27,88.57,1.6],0,[[0,'谁的闹钟装在快递里还响个不停？'],[2,'开环线的老许！昨天夜里他修了一晚车，到现在还没合眼。']],[[0,'他已经起床了，给我们留了两个热腾腾的饭团。']],[
   ride('train','坐上金融城环线',-287,82,17,154,[2,'从站台上收索，下一站就是他值班的地方。']),
   {kind:'route',move:'air',title:'穿过清晨的街道',points:[[-103,24,83],[0,27,83],[82,23,81],[163,25,60]],r:25,openY:true,guide:true,hint:'按住左键离开车顶，沿环线一路朝东摆荡。'},
   visit('把闹钟递给值班员',172,56,'交出闹钟',[1,'值班室外面停着他的车。'])
 ],'sunrise'),
 mail(6,'地球的另一面','追踪一架飞行器，在穹顶外收集四段星际回声。',[575,33,-235,1.48],1,[[1,'博物馆的孩子们，想把一段晚安送进太空。'],[0,'飞行器已经起飞了，我来追。']],[[1,'回信得等很久很久。等到那一天，今天的小朋友都会变成优秀的宇航员了。']],[
   {kind:'follow',title:'和飞行器并肩',trail:[[613,29,-243],[706,32,-244],[813,26,-248],[822,31,-166],[735,45,-162],[656,36,-164]],r:39,need:8.6,seconds:100,hint:'保持 39 米以内，直到传输完成。'},
   {kind:'hunt',title:'还原四段星际回声',points:[[659,12,-153],[738,13,-158],[740,16,-84],[657,14,-84]],r:17,yBand:27,hint:'按 G 找到四个光点，飞过它们。'},
   photo(11,[0,'拍一张穹顶的合照，当作回信地址。']),
   dial(1035,'收音机的指针，忽然往高频端动了动。')
 ],'moon'),
 mail(7,'银幕外的十秒','重拍失传的老电影，替放映员补上片尾。',[-212,.16,738,0],2,[[2,'胶片的最后十秒全白了。能找两个相同的景别，替老爷子补上吗？']],[[2,'他把你的名字写在片尾了。外景摄影，阿七。']],[
   photo(7,[2,'老影院的招牌留一张。']),
   photo(0,[2,'接下来是对岸的电视塔。站在江边，正好装下。']),
   {kind:'cargo',title:'把新胶片送回去',move:'car',origin:[3,.1,349,3.14],x:-205,z:739,y:.2,r:12,seconds:136,integrity:87,hint:delivery,say:[2,'车在江边等你，上车去老影院吧。']}
 ],'radio'),
 mail(8,'键盘上的小爪印','一只流浪猫搅乱了直播。顺着脚印调查它的行踪。',[655,.1,247,1.5],1,[[1,'我才离开直播间两分钟，就已经有十二位听众打电话来点名要听猫叫。']],[[1,'找到了！从今天起，黑糖就是我们的特邀主播。']],[
   {kind:'hunt',title:'跟着小爪印走',points:[[671,1,244],[706,1,242],[740,1,227],[736,1,171]],r:13,yBand:8,hint:'在地面按 G 扫描。空中按住 C 俯冲落地。'},
   signal('找到黑糖的项圈',664,246,[1,'奇怪，爪印又绕回来了。'],20),
   visit('跟小主播打个招呼',664,243,'摸摸黑糖',[0,'下次直播，能让我也来吗？'],5,{cat:true})
 ],'paper')
];
events.push(...boardRaces,...sorties,...trials,...rides,...escorts,...rallies,...helixes,...flights,...shifts,...watches,...jobsAir,...bellRuns,...printRuns,...fares,...swiftRuns,...movieRuns,...petalRuns,...minuteRuns,...basketRuns,...windPosts);
export const categories={basket:'一篮江风',minute:'十七路快车',petal:'花信赛',cinema:'追光片场',swift:'金燕飞行社',cab:'梧桐夜班车',paint:'飞檐绘卷',liner:'风铃追航',airways:'云帆飞行队',watch:'影戏夜巡',bus:'申城公交',orbit:'星轨十六景',parade:'花灯巡游',bike:'街角骑行',tide:'海燕试航',storm:'逆风行动',skyline:'虹轨挑战',wind:'飞索挑战',road:'公路挑战',skill:'技巧表演',mail:'城市委托',cargo:'即时配送'};
export const tags={basket:'飞篮',minute:'追燕',petal:'点跃',take:'追车',swift:'长索',taxi:'载客',mural:'绘卷',bellride:'追船',aviation:'飞行',shadow:'影戏',bus:'驾驶班次',airpass:'纸鸢接力',orbit:'环楼',escort:'追灯',pedal:'骑行',regatta:'试航',storm:'空战',rail:'虹轨滑板',circuit:'环道',route:'过门',leap:'飞车',combo:'空中连招',drift:'漂移',cargo:'护送',evade:'脱离追踪',mail:'城市委托'};
export function point(a){if(!a)return null;if(!Array.isArray(a))return {...a};return a.length===2?{x:a[0],z:a[1],y:.08}:{x:a[0],y:a[1],z:a[2],a:a[3]||0}}
export function getPin(e){return e.kind==='storm'?'activity':e.kind==='rail'||e.group==='wind'||e.group==='orbit'||e.kind==='combo'?'glide':e.group==='road'||e.kind==='drift'||e.kind==='evade'?'race':e.group==='mail'?'mission':e.kind==='leap'?'jump':'activity'}
function prepare(e){
  if(!e.jobs)e.jobs=[{...e,title:e.name}];
  if(e.jobs[0]&&!e.jobs[0].origin)e.jobs[0].origin=e.origin;
  e.metric=e.metric||'time';
  e.reward=e.reward||({wind:380,road:490,skill:390,cargo:420}[e.group]||340)+(e.medals?.[0]>85&&e.metric==='time'?240:0);
  e.xp=e.xp||Math.round(e.reward*.392);
  e.title=e.name;return e
}
for(let e of events)prepare(e);
events.find(e=>e.id==='mail5').hour=6.29;
export const byId=id=>events.find(e=>e.id===id);
export const eventPins=events.filter(e=>e.kind!=='basket'&&e.kind!=='minute'&&e.kind!=='petal'&&e.kind!=='take'&&e.kind!=='swift'&&e.kind!=='taxi'&&e.kind!=='bus'&&e.kind!=='aviation'&&e.kind!=='bellride'&&e.kind!=='mural').map(e=>({...point(e.origin),id:e.id,name:e.name,activity:e.id,kind:getPin(e),category:'play',theatre:e.kind==='shadow',onlyMap:e.kind==='shadow',detail:e.kind==='shadow'||e.kind==='airpass'||e.kind==='orbit'||e.kind==='escort'&&e.index!==0||e.order&&e.index!==0||e.marine||e.kind==='circuit'&&e.id!=='lap1'||e.kind==='combo'}));
export const medalNames=['完成','铜牌','银牌','金牌'];
export function medalFor(e,val){
  if(!e.medals)return 0;
  for(let i=0;i<3;i++)if(e.metric==='time'?val<=e.medals[i]:val>=e.medals[i])return 3-i;
  return 0
}
export function formatValue(e,val){
  switch(e.metric){
   case 'meters':return Math.round(val)+' m';
   case 'points':return Math.floor(val).toLocaleString('zh-CN')+' 分';
   case 'quest':return '已完成';
   default:return val.toFixed(2)+' s'
  }
}
// Deterministic route generator, independent from real-world time and location.
const parcels=['刚出炉的蝴蝶酥','写给未来的信','空白录音带','展馆入场券','新雨伞','花店的向日葵','游乐园气球','电影样片','手工风筝','一束栀子花','旧照片','音乐盒'];
export function dispatch(no=0){
  let n=Math.floor(no),next=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296};
  const nodes=network.nodes.filter(o=>o.z<=574||o.x<=246||o.x>=820&&o.z>=820);
  let a=nodes[Math.floor(next()*nodes.length)],b,l,p,ang;
  for(let i=0;i<21;i++){
     b=nodes[Math.floor(next()*nodes.length)];p=routeRoad(a,b);l=lengthOf(p);if(l>=480&&l<=1580)break
  }
  let q=p[1]||b;ang=atan2(q.x-a.x,a.z-q.z);
  let hit=Math.floor(next()*parcels.length),health=hit%2?100:65;
  let e=express(0,parcels[hit],'飞燕速递编号 '+String(no+1).padStart(4,'0')+'，护送'+(health<90?'易碎件':'普通件')+'抵达指定街口。',
    [a.x,.16,a.z,ang],b.x,b.z,Math.round(l/11.2+22),undefined,health,{reward:Math.round(l*.28)+(health===65?215:127)});
  e.dynamic=true;e.id='daily';return prepare(e)
}
