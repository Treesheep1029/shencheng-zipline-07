// The course uses the player's actual cable and collision solver.
// An address is [east, height, south, bearing, horizontal speed, vertical speed].
const bund=[16.6,30.065,456.9,-.09];
const PI=Math.PI;
export const ribbons=[
   ['初次放飞','收绳、放绳与回摆','wing','#79f5d5'],
   ['桥下听潮','四座桥，四次水花','sea','#7dddfd'],
   ['街头花式','翻身、横移、冲刺与蹬墙','bolt','#ff9984'],
   ['长空接力','追着机械燕，一路飞到天亮','trophy','#ffd462']
];
const lines=[
 ['风从江上来','外滩钟楼','甩进金环','从钟楼上等一阵江风。抓住第一只金燕，飞索变成金色时松手，穿过前方的光圈。',
  'release',bund,[7,59,419,0,7],[1.92,29.78,397,0,8.48],18.57,.03,'moon'],
 ['托起晚霞','人民广场','收短飞索','玻璃外墙上有两片晚霞。收绳，把自己拉近金燕，让第二片晚霞从鞋底下过去。',
  'reel',[328,38.41,390,0,25],[320,67,344,0,-8],[325,39.52,320,0,10.2],17.81,.04,'chase'],
 ['花瓣过耳','沿江花街','放长飞索','先把绳子放长。快贴到路面时，松开手，从压低的光圈里飞过。',
  'pay',[82,12.87,328,.03,32],[89,39,293,0,7],[82,1.67,288.3,0,4.529],7.04,.14,'paper'],
 ['回声有两次','十六铺渡口','等第二次金光','向前荡，再荡回来。别急着松手，等第二次金光，把你送回出发的渡口。',
  'back',[-82.25,21,385,0,18],[-82,55,358],[-82.73,16.86,379,PI,9.76],21.21,.01,'bluewake'],
 ['灯下飞鱼','北浦大桥','放绳入桥','沿江心放线，飞低一些。金光闪起，松开长索，借惯性钻过桥底。',
  'skim',[-82.25,2.416,-137,0,32,-2],[-82,16,-148],[-82,4.82,-184,0,5.68],6.17,.01,'bluewake'],
 ['江湾听雨','江湾大桥','雨中穿桥','从高处放长索。低过桥面后，看到金光就松手，让雨落在身后。',
  'skim',[-82.25,5.611,126,PI,35],[-82,15,146,PI],[-82,5.32,188,PI,5.76],20.84,.86,'warmglass'],
 ['火红拱门','十六铺大桥','冲刺穿桥','按住冲刺起步，同时放长索。金光很短，桥头就是松手的地方。',
  'rush',[-82.25,5.611,532,0,35],[-82,17,514],[-82,4.22,471,0,6.16],18.982,.044,'speed'],
 ['江豚翻身','南浦大桥','出桥翻身','放长索，亮金松手。离开桥洞时腾空翻滚，在光门外收住水花。',
  'porpoise',[-82.25,9.811,772,PI,32],[-82,17,797,PI],[-82,5.39,841,PI,6.41],5.88,.04,'sunrise'],
 ['玻璃幕墙','浦东滨江','腾空翻滚','金色松手之后，朝镜子里的自己翻个跟头。身体穿过圆心，能看见一整条江的灯。',
  'flip',[-164,31,616,0,23],[-170,63,580,0,-6],[-166,19.71,535,0,10.38],21.593,.08,'cloudride'],
 ['巷口的风','石库门','向右摆荡','起步时向右荡，把光环移到眼前。松开方向键，留意脚下的金光。',
  'right',[164,31,442,0,27],[168,58,410,0,4],[176.9,26.93,390,0,8.83],15.82,.03,'paper'],
 ['一发入云','广场北街','脉冲加速','起步就冲刺，先听到气流声，再看脚下的时机。绳子变金时松开，飞过远处的圈。',
  'burst',[328,32,285,0,26],[335,71,233,0,7],[329.59,22.02,193,0,11.26],18.83,.26,'speed'],
 ['钟楼折返','外滩钟楼','借墙回摆','这次钩住钟楼的檐角。顺着绳子下坠，碰墙后自动蹬回，亮金时松开。',
  'wall',bund,[20.9,40.8,387.1],[20.57,4.18,410,PI,6.84],8.23,.05,'aeroplay'],
 ['向北三声哨','人民广场','三连摆荡','三只燕子在楼群间等你。松开第一根，腾空立刻再挂，连着摆三次。',
  'relay',[328,34,388,0,24],[3,346,58,67],null,17.33,.12,'moon'],
 ['向东的云','江南货场','四连摆荡','顺着南岸的长街向东。打方向会退出机械燕的气流，试试只靠松手时机穿过四个路口。',
  'relay',[212,28,492,PI/2,23],[4,251,61,62],null,9.14,.03,'cloudride'],
 ['夜行玻璃海','陆家嘴','六连摆荡','抬头是摩天楼，眼前是玻璃海。找准自己的节奏，不落地飞过六只金燕。',
  'relay',[-164,42,634,0,24],[6,591,56,77],null,22.68,.47,'radio'],
 ['下一站天亮','外滩 · 滨江长廊','八连摆荡','八只铜燕朝着晨光排成一行。抓住最后一只的时候，回头看一眼，天就亮了。',
  'relay',bund,[8],null,5.037,.06,'sunrise']
];
export const flyingClub=lines.map(([name,place,goal,desc,style,origin,aim,ring,hour,rain,music],index)=>{
   const set=index>>2,id='swallow'+(index+1),count=style==='relay'?aim[0]:1;
   return {name,place,goal,desc,style,origin,aim,ring,hour,rain,music,index,set,id,count,
      sec:count>1?count*4.381+4.77:style==='back'?16.82:12.4}
});
export const featherCount=s=>flyingClub.filter(v=>s.records?.[v.id]).length;
export const swiftGold=s=>flyingClub.filter(v=>s.records?.[v.id]?.medal===3).length;
export const nextSwift=(s,after=-1)=>[...flyingClub.slice(after+1),...flyingClub.slice(0,after+1)]
     .find(v=>!s.records?.[v.id])||flyingClub[(after+1)%flyingClub.length];
export const swiftRuns=flyingClub.map(v=>({
    id:v.id,index:v.index,count:v.count,origin:v.origin,kind:'swift',group:'swift',move:'air',name:v.name,place:v.place,
    music:v.music,hour:v.hour,rain:v.rain,desc:v.desc,hint:v.desc,metric:'points',medals:[90,73,50],
    reward:155+75*v.set+21*v.count,xp:85+32*v.set+10*v.count
}));
