// Each lesson describes a playable place in the city, not an input sequence.
// The guide and the pilot both read the live state of the same flight rig.
const bund=[16.6,30.064,456.9,-.095];
const actions=[
 ['第一根索','外滩钟楼','让风拉你一把。先别碰方向键，身体经过楼角时，飞索会变成金色。','完成一次摆荡','在金色瞬间松手。',bund,18.38,'swing','moon'],
 ['空中接力','外滩沿江路','第二个落脚点也可以在空中。松开第一根索，趁身体还在上升，再甩出一根。','连续摆荡两次','两次都在金色瞬间松手。',bund,20.48,'relay','speed'],
 ['定点收索','陆家嘴 · 云顶','找楼顶的青色准星。收索时你能在半空停留一小会儿，选好落点再出发。','锁定并飞到屋顶','保持瞄准，等准星锁定。',[-244,44,203,1.11],7.06,'zip','paper'],
 ['展翼破风','江心 · 渡口上空','朝明珠飞一段吧。打开飞翼，等气流托稳翅膀，再来一次脉冲加速。','展翼后冲刺','平稳滑翔 1 秒后再加速。',[-32,88,408,-1.01],18.59,'wings','bluewake'],
 ['飞燕翻身','星轮上空','从摩天轮朝着江面，连翻两次。第二次试试带上方向，整个世界都会跟着转。','连续翻滚两次','两次翻滚使用不同方向。',[6,77,670,-1.13],21.4,'spin','chase'],
 ['引弓放箭','浦东滨江','两根索绷紧的瞬间会有一道金光。松手越过江岸，看看能飞多远。','蓄力并弹出双索','在金弦区放手。',[-198,1.58,408,1.47],17.61,'fork','cloudride'],
 ['借墙折返','旋楼下街','朝墙面打出双索，别急着开翼。鞋底碰上玻璃时，向外蹬。','弹射后触墙反蹬','用金弦起飞，再蹬墙离开。',[-249,12,203,1.57],19.68,'wall','radio'],
 ['环抱明珠','明珠上球','站在几十层楼高的地方转弯。留意金色弧线，每过四分之一圈都有一次机会。','绕至金色弧线后弹出','金色弧线亮起时松手。',[-202,93.94,269,1.571],18.68,'turn','aeroplay'],
 ['流星落地','虹口夜街','往下看。把飞翼收成一束，穿过店铺的灯光，落在电台门前。','展翼后俯冲落地','从高处持续俯冲，重落地。',[656,48,311,.05],21.86,'dive','warmglass'],
 ['七号试飞','外滩 · 毕业航线','起飞，展翼，加速，翻滚，最后用一根索拐进老街。动作连起来，风也会记得你的名字。','在一次飞行中完成五个动作','起飞和收尾都命中金色时机。',bund,18.156,'exam','moon']
];
export const lessons=actions.map(([name,place,tip,goal,gold,origin,hour,move,music],i)=>({i,name,place,tip,goal,gold,origin,hour,move,music}));
export const courseSave=src=>lessons.map(({i})=>Number.isInteger(src?.[i])?Math.max(0,Math.min(3,src[i])):0);
export const cleared=s=>s.lessons.filter(Boolean).length;
export const topCount=s=>s.lessons.filter(v=>v===3).length;
export const nextLesson=s=>Math.max(0,s.lessons.findIndex(v=>!v));
export const drillJob=(i,demo=false)=>{
   const v=lessons[i];if(!v)return;
   return {id:'lesson'+(i+1),dynamic:true,hour:v.hour,music:v.music,name:v.name,origin:v.origin,jobs:[{kind:'drill',title:v.goal,move:'air',demo,index:i}]}
};
