// A travelling physical shadow theatre. All stages are real Shanghai locations
// in world space. x,z are on the map. Height is the TOP of the portable stage.
const {sin,cos}=Math;
export const stagesites=[
 ['外滩 · 邮局楼顶',26.18,18.59,436.14,-1.68,9.65,0],
 ['浦江片场 · 放映场',-286.35,.323,599.15,2.88,11.73,1],
 ['陆家嘴 · 环塔广场',-304.4,.324,210.4,1.78,12.9,2],
 ['北外滩 · 江边仓库',23.2,.318,-225.2,-1.16,12.05,3],
 ['朱家角 · 白墙戏台',304,.492,-678.8,2.68,10.42,0],
 ['花屿 · 风车下的花海',-268.4,1.373,-1373.6,2.48,12.95,2],
 ['临港 · 看台之上',450.56,21.74,774.77,-2.76,11.78,3],
 ['世博江湾 · 红馆',205,39.893,697,-.41,14.18,1],
 ['陆家嘴 · 明珠南广场',-203.6,.345,275.2,-.245,12.35,1],
 ['云端 · 扭转塔尖',-209,197.42,204,-1.281,11.94,3],
 ['外滩 · 琥珀天台',26.2,30.29,302.2,-1.91,9.65,1],
 ['外滩 · 夏夜平台',26.2,22.49,138.2,-1.63,9.65,3],
 ['云帆空港 · 三号库',-205.31,5.62,-41.3,-2.93,12.53,2],
 ['临港 · 南看台',614.57,21.74,865.77,-.54,11.82,0],
 ['北外滩 · 风信码头',23.2,.323,-142.4,-1.91,11.83,0],
 ['朱家角 · 西里',131.2,.51,-956,.61,10.7,2],
 ['青西 · 麦浪',70,1.895,-1542.8,1.35,12.99,3],
 ['花屿 · 北风',-200,1.38,-1373.6,2.56,12.36,0],
 ['云帆空港 · 滑行道',-308,.33,-113.6,-.64,13.32,1],
 ['外滩 · 海关天台',26.2,30.29,190.2,-1.64,9.65,2]
].map(([name,x,y,z,a,r,skin],index)=>({name,x,y,z,a,r,skin,index}));
export const companies={
  cat:{name:'花狸',tone:0xfd5134,hp:83,r:.58,reach:1.01,pace:3.26,moves:['rush','claw'],note:'尾巴竖起就要直冲，侧闪后追击。'},
  moth:{name:'绢蝶',tone:0xec75c6,hp:71,r:.48,reach:1.57,pace:2.48,moves:['rain','bolt'],note:'在空中投下墨点。用飞索抓到身边。'},
  shell:{name:'砚龟',tone:0x448afe,hp:153,r:.85,reach:.86,pace:2.05,moves:['ring','rush'],guard:2,note:'甲壳能挡轻击。收索、重落或完美闪避可破甲。'},
  hare:{name:'药兔',tone:0x58f6ae,hp:86,r:.55,reach:1.03,pace:2.91,moves:['heal','rain'],note:'绿圈收紧会替同伴补纸。先把它拉回来。'},
  jak:{name:'金猿',tone:0xffad33,hp:134,r:.61,reach:1.29,pace:3.47,moves:['hop','claw','bolt'],note:'先腾空再落下，墨迹凝成后立刻离开。'},
  queen:{name:'小红娘',title:'九尾花旦',tone:0xfb3e6e,hp:502,r:1.24,reach:1.56,pace:3.14,moves:['rain','rush','fan','claw'],big:1,note:'扇面合拢前看好落脚点。用完美闪避回敬她。'},
  crab:{name:'江心擂',title:'八足武生',tone:0xff8d35,hp:663,r:1.64,reach:1.33,pace:2.47,moves:['ring','pincer','rush','rain'],guard:3,big:2,note:'踩鼓点时连跳两次避开涟漪，破甲后乘胜追击。'},
  crow:{name:'照夜白',title:'守灯青衣',tone:0x84f6fc,hp:944,r:1.48,reach:1.87,pace:3.32,moves:['fan','bolt','hop','ring','rush','rain'],big:3,note:'展开尾翎时先跳，挥翼留下一条横切的风道。'}
};
for(let o of Object.values(companies))o.hp=Math.round(o.hp*(o.big?2.07:1.82));
export const crests=[
 ['初弦','燕','索击威力提高三成，腾空连击能恢复少量灯火。',0x74f5fd,-1],
 ['桃叶','狐','命中时额外积蓄扇气，满扇后可连续使用两次绝技。',0xff6392,2],
 ['长潮','蟹','灯火上限提高四十，破甲时震开周围的戏偶。',0xffb25c,5],
 ['落雪','鸾','完美闪避会停住全场戏偶，延长一秒连段时间。',0xddc7ff,7]
].map(([name,stamp,desc,tone,act],index)=>({name,stamp,desc,tone,act,index}));
export function hasCrest(s,i){let a=crests[i];return !!a&&(a.act<0||!!s.records['veil'+(a.act+1)])}
const hint='按住 B 连击，Q 扯回戏偶或飞身踢击。红光收紧按 Shift 闪避，积满扇气按 F 放绝技。';
const story=[
 ['影子走在我前头',18.75,.068,
  '傍晚，外滩有个和阿七走路一模一样的影子，沿着电车线往天上走。',
  [[0,'等一等。我的影子刚从对面楼上翻过去了？'],[1,'它还替你在电台门口刷了卡。七点零七，准时上班。'],[2,'拿上放映室那把折扇。沿着墨色的线打散纸偶，别碰坏里头的灯芯。']],
  [[0,'捡到一张小纸条。明晚八点，片场最后一排。'],[1,'别急着回来打卡了。你那个影子已经替你把窗户都擦了一遍。']],
  ['cc','cmc','cmmc'],['扇沿亮金时再点一下，打出重击。','用 Q 或右键把绢蝶拉近，接 B 在空中追打。','红圈快合拢时按 Shift。扇气攒满按 F。']],
 ['末排有位客人',20.19,0,
  '放映员手里多了半卷透明胶片，银幕上三百个座位一片空白。',
  [[2,'我放过这卷片子。镜头朝着台下，拍的全是观众。'],[0,'最后一排那个小姑娘手里拿的……好像是我的扇子。'],[1,'有东西从画框里钻出来了。']],
  [[2,'她叫枝枝。戏班跑码头，家里大人就在银幕上开个小洞，好看住她。'],[0,'难怪每一帧都有个小圆点。']],
  ['sc','cmh','mssc'],['砚龟两层甲。连用 Q 踢碎，再用 B。','绿耳朵的药兔会修补同伴。推动方向选它，Q 拉回。','按住空格绕灯摆荡，松开后用 C 重落。']],
 ['台上的狐狸',21.43,.29,
  '玻璃楼之间亮起九盏灯。要让狐狸开口，先陪它走完一套台步。',
  [[1,'有个听众点了出《借灯》。听筒里全是拿指节敲木头的声音。'],[0,'那只狐狸正敲着扇柄呢。好，我上来跟你对一场。']],
  [[0,'她把扇坠子送我了。上面刻着“枝枝，十九岁”。'],[2,'十九岁？看样子我们的小观众后来也上了台。']],
  ['cmj','mhsc','q'],['E 可以挑空身边的戏偶。腾空时按 B 继续连段。','Q 拉近后趁金线还在，再按 Q 抛向下一只。','小红娘会开扇。穿过红光闪避，能把扇风打回去。']],
 ['仓库里下雨',22.41,.77,
  '雨水融进墨迹。护住旧提灯，让一场迟到的演出亮到散场。',
  [[1,'码头仓库有人报修。里面的雨都往房梁上飘。'],[2,'老戏箱上的墨泡开了。阿七，替我顾一下当中的小灯。']],
  [[0,'灯亮了。箱底写着好多地名，最后一站是朱家角。'],[2,'看那个箱角的凹痕，是我们抬着戏箱挤上摆渡船那天磕的。']],
  ['jcm','smcm','chjms'],['亮线连到提灯的戏偶正要偷火，击中它就能打断。','C 在地面也能横扫。从空中落下，范围更大。','每幕结束会补灯火，护下来的灯火能加分。'],'light'],
 ['隔河相望',17.84,.11,
  '老街上的两家影戏班共用一块白布。河水退了，布后面还藏着一封信。',
  [[0,'修叔，桥的两边打起来了。一边举着红灯，一边举着绿灯。'],[2,'那叫对台戏！招牌朝对岸挂，哪边的喝彩声响，就看哪边。']],
  [[1,'我念一句。“给坐在末排的我，小狐狸已经学会了开扇，你呢？”'],[0,'信封上没有地址。她要怎么寄给过去的自己？']],
  ['hhcc','jmmj','hsjs','ccmmj'],['左右推方向，B 够不到就按 Q。','用 Q 把空中的绢蝶当成投掷物。','闪过最后一道红光，趁停顿打出连招。','方向加空格换边，C 落进对方中间。']],
 ['听见花海里的潮水',18.34,.035,
  '有人在海棠花田放一出水戏。八只脚的武生敲着鼓，整个台面跟着晃。',
  [[0,'潮水声竟然是从花丛里传出来的。'],[1,'后台有一大盒干豆子。慢慢一斜，哗啦，涨潮了。']],
  [[2,'以前水戏散场，这只螃蟹得驮着小狐狸谢幕。'],[0,'它背上还有两道细线，线头一直拉到了临港。']],
  ['jsc','hsjmm','k'],['先拿收索破掉砚龟的甲。','满扇释放能打断围攻。','江心擂的鼓声落地后还有一重，起跳接空中连击。']],
 ['逆着看台跑',23.86,.49,
  '赛道看台上，几万张剪纸同时翻到背面，露出同一个人的名字。',
  [[1,'我把线接进调音台了。就在咱们电台里，一直有人在转动摇柄。'],[0,'等一下，观众席上怎么全写着阿七？']],
  [[0,'胶片里最后一排空下来了。那把椅子现在是留给我的？'],[1,'我找到转摇柄的人了。她说等你下班，来红馆看戏。']],
  ['mhsj','scsh','qmm','kj'],['护住台心的提灯。','被甲壳挡住时，按 Q 借力飞踢。','朝着台心的扇风，可以用完美闪避挡下。','靠近武生，连上两次收索。'],'light'],
 ['末场借灯',5.48,.012,
  '整座城还没醒。枝枝请你到幕布后面，替她握住最后一根牵线。',
  [[0,'她从幕布后伸过手，白头发在灯底下亮得像银丝。'],[1,'枝枝婆婆托我转告你，今晚这出戏，最后一折由你来编。'],[2,'看见那根线了吗？让守灯鸟飞起来，让她给最后一排的小姑娘看。']],
  [[0,'小姑娘从座位上跳下来，跑到白布的另一边。两只手在灯影里合在了一起。'],[1,'我问婆婆想怎么写片尾。她说，写上所有帮忙开过灯的人。'],[0,'这下可好。名单恐怕得从外滩一直挂到朱家角。']],
  ['chjm','qs','km','w'],['看准红线切进人群。','闪过扇风，回身破甲。','让绢蝶撞向蟹甲。','照夜白展开尾羽，冲过半场后会回头。']],
 ['加演 · 一盏不灭',20.71,.15,'提灯还能撑几幕？六场守灯接力，每一幕都有人来抢火。',
  null,null,['cmjc','mmsh','qh','shsj','kmj','wm'],['当心偷火，命中即可打断。'],'light'],
 ['加演 · 云顶谢幕',5.98,0,'塔尖的最后一场对台戏。九幕连演，只给最擅长借力的飞索手。',
  null,null,['cjc','smh','q','hsjm','ks','hjcmc','qcj','kh','wcj'],['用飞索带动节奏，幕间补给减半。'],'peak']
];
const roles={c:'cat',m:'moth',j:'jak',s:'shell',h:'hare',q:'queen',k:'crab',w:'crow'};
function play(index,name,site,parts,condition,level,other){
 const {x,y,z,a,r}=site,dist=r*.426;
 let origin=[x-sin(a)*dist,y,z+cos(a)*dist,a];
 let waves=parts.map(part=>Array.from(part,c=>roles[c]));
 const normal=waves.flat().reduce((n,k)=>n+companies[k].hp,0);
 const gold=other.street?Math.round((normal*1.48+138*waves.flat().length+394)/50)*50:
     [3870,4680,5910,5960,8340,7550,11500,13300,17850,25800][index];
 return {id:'veil'+(index+1),kind:'shadow',group:'watch',index,name,origin,site,parts,waves,condition,level,
  medals:[gold,Math.round(gold*.731/50)*50,0],metric:'points',music:'flicker',hint,move:'shadow',reward:560+index*81,xp:232+39*index,...other}
}
export const watches=story.map(([name,hour,rain,desc,intro,end,parts,lessons,condition],index)=>
   play(index,name,stagesites[index],parts,condition,index,{desc,hour,rain,intro,end,lessons}));
export const storyShown=s=>watches.slice(0,8).every(e=>s.records[e.id]);
export const playsDone=s=>watches.filter(e=>s.records[e.id]).length;
// Each venue advances one programme on a world tour. Offsets also cover
// all twelve plays when visiting sites in map order.
const offsets=[0,6,8,2,11,1,3,10,5,7,2,4,1,6,0,7,5,3,9,4];
export function streetPlay(id,num=0){
 let site=stagesites[id]||stagesites[0],k=(Math.max(0,Math.floor(num))+offsets[site.index])%12;
 const [name,scene,condition]=[
   ['月下盗火',['cmj','shc'],'light'],['纸偶游街',['ccm','msj']],['窜上房梁',['mmcc','mjs']],
   ['药兔送信',['hsc','mhjc']],['鼓声越过江面',['sc','k']],['两头说书',['jmc','hjs'],'light'],
   ['月亮的背面',['scjc','q']],['桃花扇',['chm','qm']],['谁在敲更',['jjc','ssm']],
   ['街角有戏',['ccc','scms']],['火树银花',['hjm','wm']],['今夜有风',['mjc','chjcm'],'light']
 ][k];
 let e=play(k,name,site,scene,condition,Math.min(6,2+Math.floor(num/3)),{
    id:'flash'+site.index,dynamic:true,street:true,desc:site.name+'传来锣鼓声。'+(condition?'守护台心的提灯。':'让戏偶停下来。'),reward:520,xp:198,
    lessons:[condition?'打断偷火，护好提灯。':'Q 拉近，B 连击，Shift 闪过红光。']
 });
 e.title=e.name;e.jobs=[{...e}];return e
}
