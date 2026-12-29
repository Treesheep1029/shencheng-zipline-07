// Programme directory. Numeric keyboard shortcuts remain available in the
// field. A shelf entry can also jump straight to the first unplayed event.
import {pierTotal,newPassage} from './tidePost';
import {nextIssue,pinOffset} from './streetnotes';
import {earlyCount} from './mornorder';
import {storyCount} from './meetbook';
import {spectrumWins} from './stereobook';
import {events} from './events';
import {stages} from './story';
import {phase} from './afterdark';
import {cupWon} from './cupbook';
import {pieces,craftCount} from './rosebook';
import {honors} from './atlas';

export const channels07=[
   ['今夜推荐','radio','#ffd35a'],['飞索','wing','#5ff9e6'],['驾驶','car','#ff9b6b'],
   ['漫游','compass','#85dfff'],['故事','book','#f6a4dd'],['我的','star','#ffdc7a']
];
const byGroup=key=>events.filter(e=>e.group===key);
const nonzero=a=>a.filter(Boolean).length;
const volume=(s,ev)=>ev.reduce((n,e)=>n+Number(!!s.records[e.id]),0);
const left=(s,ev)=>ev.find(q=>!s.records[q.id])||ev[0];
export function programGrid(s){
   const list=[],tabs=channels07.map(()=>[]);
   const pack=(cat,entries)=>{
      for(const [id,name,where,about,cover,symbol,main,act,sub,more,progress] of entries){
          let [label,done,total]=progress;
          let card={id,name,where,about,cover,symbol,main,act,sub,more,cat,label,done,total,ordinal:list.length+1};
          list.push(card);tabs[cat].push(card)
      }
   };
   const full=(k,label='完成')=>{
      let ev=Array.isArray(k)?k:byGroup(k);
      return [label,volume(s,ev),ev.length]
   };
   const nextStage=k=>'event:'+left(s,Array.isArray(k)?k:byGroup(k)).id;
   const race=byGroup('road').filter(o=>!o.rally);
   const aerial=byGroup('wind'),kite=aerial.filter(o=>o.kind==='airpass'),sky=aerial.filter(o=>o.kind!=='airpass'&&o.packet==null),packets=aerial.filter(o=>o.packet!=null);
   const bell=left(s,byGroup('liner')),stamp=left(s,byGroup('parade'));
   const getEffort=i=>['篇章',phase(s.evenings[i]),5];
   const number=s.clear.length===7?0:s.chapter,story=stages[number];
   pack(1,[
      ['free','飞索漫游','外滩 · 钟楼屋顶','按住飞索跃出屋顶，松手借惯性越过江面。第一次摆荡？先跟白露学十节飞索课。','W0','wing','从外滩起跳','fly','飞索课','school',full(sky,'航线')],
      ['parcel','一篮江风','永安菜场 · 空中送货','从菜场屋顶接入追风线，左右摆荡穿过风结。借着余劲，把竹篮投上街坊的收货台。夜班的露台还会迎风摇摆。','L17','bowl','挑选送货单','basket','立即送货','play:'+left(s,byGroup('basket')).id,full('basket','送达')],
      ['minute','慢三分钟','十七路快车 · 飞索接力','和报时燕一起追上玉兰号。抓紧机翼下的铜环，松手接铃票，翻身回到疾驰的车顶。四条路线解锁报时燕飞翼。','L14','time','看发车单','minute','即刻出发','play:'+left(s,byGroup('minute')).id,full('minute','到站')],
      ['wingtow','燕返','报时燕 · 黄浦江试飞','坐上小藤椅，长按飞索挂在燕腹的铜环下。看表盘，金格松手，把自己甩向外滩。完成《慢三分钟》第 17 班，随时召唤报时燕。','L15','wing',s.records.minute17?'乘燕游江':'江上试飞','wingtow','第 17 班','minute:16',['金弧',Math.min(5,s.stats.wingPerfect||0),5]],
      ['petal','花信赛','二十四番花信 · 屋脊点跃','钩住屋檐，快到金圈时起跳。和搭档跑遍四季的天台，沿粉色岔路收集十七路电车的 49 张来信。','L10','bloom','挑选赛段','petal','下一站','play:'+left(s,byGroup('petal')).id,full('petal','终点')],
      ['shoal','灯鲤渡','外滩天台 · 云海里口','长按飞索，在金弧上松手。借七条鱼灯的背鳍过江，左右摆荡拾起十六片鎏金鳞。','L21','wing','跟上鱼灯','yun:tide','云海线','yun:stops',['鳞片',s.yun?.tide?.scales?.length||0,16]],
      ['surfgull','四桥逐浪','黄浦江 · 机巧鸥','按住飞索滑水，左右换道穿过亮起的拱门。出桥亮金时松索翻身，再按住接飞。连过四座桥，带走一副白浪鸥飞翼。','L22','sea','从南浦出发','wakeRide:north','从北浦出发','wakeRide:south',['双向全程',nonzero(s.gull?.runs||[]),2]],
      ['swift','金燕飞行社','沿江飞廊 · 16 站','抓住金燕的铜环。收短长索越过楼顶，放长钻过桥洞。金色松手，一口气摆过八个街口。','L3','wing','挑一条线','flightclub','长索漫游','swiftFree',full('swift','航段')],
      ['prints','飞檐绘卷','申城壁画社 · 十二处楼面','沿着大厦飞檐走壁。接住色环，转角甩索撒金粉，三圈后在这座城留下你的作品。','R3','bloom','翻开画册','paint','直接出发','play:'+left(s,byGroup('paint')).id,full('paint','点亮')],
      ['orbit','星轨十六景','陆家嘴 · 环楼飞行','绕着天际线的最高点画圈。控制绳长碰亮一圈星灯，抓住金色时机弹出楼群。','O5','star','翻开星轨手札','rings','下一景',nextStage('orbit'),full('orbit','点灯')],
      ['chime','风铃追航','海棠号 · '+bell.place,'抓住飞船留下的铃声，金色松手，穿过海棠花印，在甲板上收住最后一根索。','M'+(13+bell.index),'bloom','选航段','bazaar:0:4:'+bell.index,'马上追船','play:'+bell.id,full('liner','抵达')],
      ['kite','纸鸢邮局','长风码头 · 双索弹射','把两根飞索拉成一张弓。趁纸鸢顺风，瞄准远处的邮台，接力送完十封信。','K0','letter','前往邮局','airdesk','下一封',nextStage(kite),full(kite,'送信')],
      ['parade','花灯巡游','灯车车顶 · 空中接力','飞到巡游车旁，抓住车顶灯架。换位收灯，再从下一辆灯车的车顶借力起跳。','B19','bloom','选花灯','events:parade','出发','event:'+stamp.id,full('parade','巡游')],
      ['board','虹轨滑板','双岸高架 · 夜行轨道','踩上悬空的光轨，变轨、俯身、腾空翻板。看准交会的瞬间，换上一班反向列车。','W2','bolt','上虹轨','railFree:0','挑赛道','events:skyline',full('skyline','赛道')],
      ['storm','逆风行动','天际线 · 机巧空战','在屋顶之间追逐失控的机巧，拉近距离，迎着锁定光反击。修复的伙伴还能带你飞行。','W3','aim','前往行动',nextStage('storm'),'选择区域','events:storm',full('storm','行动')],
      ['seven','七封风线来信','浦江片场 · 一部有你的电影','追着阿七和白露的飞行记录跑遍 21 个街区。飞完七段，在片尾给自己署名，剪一部带配乐的短片。','L9','letter','拆开来信','windpost','下一封',nextStage(packets),full(packets,'收信')],
      ['draw','风线工坊','全城 · 自制航线','在地图上画出飞行路线，调整每一扇光门的高度。自己试飞，保存回放，也可以导出给朋友。','T2','map','制作航线','lines','官方航线','events:wind',['保存',nonzero(s.lines),s.lines.length]]
   ]);
   pack(2,[
      ['drive','自由驾驶','街角 · 车库工坊','沿外滩一路飞驰，挂角索甩过路口，金色时再按一次加速。弹射出舱，在空中翻身，再收索飞回座驾。','T0','car','呼叫座驾','drive','车库工坊','garage',['座驾',s.owned.length,11]],
      ['movies','追光片场','浦江电影制片厂 · 黑猫摄影组','弹射离开座驾，挂索登上黑猫摄影车，换位、吊拍、带片回车。16 场正片和 16 场导演剪辑，完成任意四场可领到追光 84。','L8','camera','打开片场','movies','下一场','play:'+left(s,byGroup('cinema')).id,full('cinema','杀青')],
      ['pilot','云帆飞行队','长风跑道 · 朱鹮 07','驾驶双旋翼飞机观光、吊运和航拍。翻过塔尖，试着停在海棠号移动的船尾。','A0','plane','进入机库','hangar','下一班',nextStage('airways'),full('airways','出勤')],
      ['cup','江南车手杯','佘山 · 山道与水巷','穿过河湾和村口的石桥，追着对手尾流超车。四座奖杯，三档难度，每一站都算积分。','G0','trophy','报名车手杯','club','公路赛','events:road',['冠军',[0,1,2,3].filter(i=>cupWon(s,i)).length,4]],
      ['taxi','梧桐夜班车','黄浦江畔 · 18 份派车单','从晚霞开到天亮。接上招手的街坊，替他们点歌、兜风、赶车。送达三位乘客，梧桐 07 就归你了。','L2','car','打开派单簿','cab','下一单',nextStage('cab'),full('cab','接客')],
      ['driver','申城公交','七条线路 · 六站一圈','坐车去看江景，也能坐进驾驶室当一班司机。进站前报站，停稳开门，送乘客回家。','C0','bus','前往车站','depot','司机当班','events:bus',['车票',s.tickets.length,42]],
      ['foil','海燕试航','黄浦江 · 水陆两栖','在江心打开水翼，顺着浮标跃过金色航门。想自由下水，先去七号车库找修叔。','W4','sea','选择航线','events:tide',s.owned.includes(9)?'下水':'修理海燕',s.owned.includes(9)?'launch:0':'after:1',full('tide','试航')],
      ['cycle','二八大杠','康乐里 · 街角骑行','按铃穿过路口，提起前轮越过台阶，试试空中回旋。骑熟了，替小满捎几份早点。','W5','bike','选一段骑行','events:bike','下一趟',nextStage('bike'),full('bike','骑行')],
      ['race','街道竞速','临港 · 环道与夜跑','在起跑线旁听见引擎升温。弯前收油，带着漂移出弯，冲过赛道上的蓝色加速带。','W7','flag','下一场',nextStage(race),'全部车赛','events:road',full(race,'竞速')],
      ['tricks','特技练习场','长风码头 · 机库穿环','对准机库尽头的跳台，让四个车轮同时离地。再试试定点漂移、飞索连招和追逐。','T1','up','去跳台','daytrip:1','技能挑战','events:skill',full('skill','挑战')]
   ]);
   pack(3,[
      ['early','永安菜场','十七路第三站 · 石库门早市','下车逛菜场，帮十六家小摊照着街坊的小纸条称货。按份数凑够分量，收好小票，看他们回家以后的故事。','L16','bowl','去赶早市','morning','看摊位','market',['小票',earlyCount(s.early),48]],
      ['street','玉兰街拍','九个街口 · 十七秒绿灯','灯一转绿，行人会从四个街角走向花心。按 P 定格人潮，R 换个角度。完成九位读者的街拍委托，印一份只属于你的申城画报。','X4','camera','打开画报','streetAlbum','前往街口','daytrip:'+(pinOffset+nextIssue(s).index),['街拍',s.magnolias.length,9]],
      ['wharf','渡口信箱','黄浦江 · 十封船信','等两艘轮渡交会，亮金时收索换船，替两岸的人带一封信。送完去信，再把回信捎回来。也可以站在甲板上吹风。','P4','letter','翻开信箱','wharf','下一封','sailPost:'+newPassage(s.pier),['送达',pierTotal(s.pier),10]],
      ['silver','银幕画社','沪上影业 · 城市放映','为一座影院换海报。挑剧照，或用 P 拍一张照片，写上片名和署名，再去街边看看首映的夜色。','L9','camera','做张海报','silver','到影院','screenVisit:0',['已放映',s.silver.filter(v=>v.printed).length,4]],
      ['shops','橱窗来信','马路小店 · 十六张画片','推门进店，听掌柜讲一段小事。滚竹匾、接通水渠、给电车换轨、试一把黑胶落针。画片上的印章藏着一句约定。','L5','letter','挑一家店','shops','进店逛逛','tryshop',['画片',s.shops.prints.filter(Boolean).length,16]],
      ['closet','海派衣橱','外滩 · 七号裁缝铺','九套版型、帽饰和背包任意搭配。试穿、分区染色，给阿七和白露冲印一张造型照。','L4','hanger','去试穿','closet','选搭档','crew',['珍藏',s.wardrobe?.saved.flat().filter(Boolean).length||0,12]],
      ['locals','街坊簿','十八位街坊 · 弄堂花毽','听一段弄堂往事，拍一张双人合影。和街坊们去江堤、竹林、灯市踢花毽，用三种脚法打穿花环。','L0','story','翻开街坊簿','folks','踢花毽','folks:'+(s.village?.last||0)+':1',['交谈',storyCount(s),18]],
      ['ship','海棠号','黄浦江 · 空中夜市','钩住路过的飞船，逛六家云上小铺。找齐散落的零件，听钟楼响起四十年来第一声晚钟。','M1','bloom','翻开船票','bazaar','钩索登船','skyboard',['钟楼零件',pieces(s),6]],
      ['trip','江南漫游','朱家角 · 淀山湖 · 佘山','顺着照片去旅行。踩上鱼灯、在屋檐下摇橹，或坐一趟穿过竹海的缆车。','T5','compass','翻开实景册','journeys','搭鱼灯','daytrip:5',['街区',s.places.length,21]],
      ['market','云间夜市','海棠号 · 六家小铺','修好一张老照片，印一首诗，再给茶客分杯。还有花圃、灯球弹台和一台老唱片机。','M0','game','开始逛夜市','bazaar:0:1','修复钟楼','bazaar:0:3',['委托',craftCount(s),18]],
      ['home','江畔公寓','阿七的家 · 窗台与猫','给公寓换个布置，和猫咪追一会儿蝴蝶。把在街头认识的小家伙带回家，拍张全家福。','B23','cat','回家','home07','街猫图鉴','archive:cats',['街猫',s.cats.length,14]],
      ['tram','十七路电车','玉兰号复驶 · 到站请响铃','坐上跨江末班车，在十七座站台盖章，拉铃收集车票。登上车顶弹射入夜空，飞索追上转过街角的玉兰号。','L13','bus','翻开手册','tram','车顶起飞','tramFlight:1',['站章',s.coach17?.stops?.length||0,17]],
      ['stars','星河天文台','佘山 · 望远镜','把望远镜转向山脊上方。对准远处的月亮、行星和星云，把最满意的天体挂上今晚的天空。','T15','star','看星星','scope','去山顶','journeys:15',['天体',nonzero(s.stars),12]],
      ['wind','花屿风场','湖边 · 借风飞行','从一片巨大的叶尖弹向下一座风机。风车下面就是稻田，旁边还停着送信的热气球。','T14','wing','登上叶尖','windView:16','坐热气球','daytrip:8',['风机',s.mills.length,20]],
      ['lake','淀山行舟','浮玉岛 · 水上慢游','从风车脚下的码头出发，跟着白帆去看落日。也可以换乘一条小船，钻入水巷。','T6','sea','登帆船','daytrip:6','摇橹游船','daytrip:7',['帆船票',s.yachts.length,4]],
      ['camera','岁时照相馆','申城 · 二十四节气','从初雪到盛夏，把同一座城市拍成不同的故事。调整焦距和曝光，挑一张照片印成纪念。','S6','camera','拍一张','fieldphoto','翻看底片','archive:folio',['节气',nonzero(s.folio),24]]
   ]);
   pack(4,[
      ['story','午夜电台','第 '+(number+1)+' 章 · '+story.name,'零点将至，一段停播多年的声音重新出现。和主播白露追查来信，在最后一次直播里做出选择。','W1','story',s.clear.length===7?'重新开播':s.clear.length||s.job?'继续故事':'开始故事','story','章节选择','quests',['主线',s.clear.length,7]],
      ['yun','云海里','第八站 · 丢失的七分钟','飞进黄浦江上空一条会下逆雨的老弄堂。乘云海线，取回七件失物，决定时间该交给谁。','L18','wing','走进云海里','yun','站点手册','yun:stops',['找回',s.yun?.decisions.filter(v=>v>=0).length||0,7]],
      ['crew','双声道','外滩 · 夜班搭档','轮流操控阿七与白露。一个人踩住机关，另一个人飞索过桥，为城市拼出 24 段录音。','D0','radio','打开天台剧场','stereo','选搭档','crew',['天台',spectrumWins(s),24]],
      ['stage','影戏夜巡','老城厢 · 街头戏台','一柄折扇，一束逆光。挑起戏偶，用飞索反制，赶在最后一盏灯熄灭之前收场。','V0','fan','翻开戏单','bill','下一场',nextStage('watch'),full('watch','演出')],
      ['radio','夜航热线','虹口夜街 · 直播间','坐进午夜电台接电话，推响调音台。扛上录音器，把这座城市临睡前的声音带给听众。','B8','radio','拜访白露','visit:0','夜班手记','after:0',getEffort(0)],
      ['shop','七号车库','街角 · 修叔的往返票','检修电路，修好一辆能下水的老车，陪修叔往返两岸。收下海燕 77 的钥匙和一份纪念。','W11','gear','进车库','visit:1','夜班手记','after:1',getEffort(1)],
      ['bao','小满生煎','康乐里 · 多出来的一两','先开炉再浇水，别让锅底焦了。等第一锅出炉，骑上单车，送到还在值夜班的人手里。','B17','bowl','找小满','visit:2','夜班手记','after:2',getEffort(2)],
      ['letter','城市来信','街巷 · 八个小故事','送一颗星星，寻找跑掉的猫，给陌生人带一句话。每封信都从一段短短的委托开始。','B7','letter','翻开来信','events:mail','下一封',nextStage('mail'),full('mail','来信')],
      ['cargo','飞燕速递','城市配送 · 限时护送','开货车奔赴晚高峰，货箱里的东西可经不起碰撞。固定委托之外，还可以接一张新单。','W6','delivery','接配送单','events:cargo','即时新单','event:daily',full('cargo','委托')],
      ['listenroom','声画回放','午夜电台 · 配音试播版','每段声音都有自己的画面。选一章，点开对白本，找到想再听一次的那句话。完成故事后，可以按自己播出过的结局连播全篇。','L12','tape','翻开录音','listenroom','章节选择','quests',['结局',s.endings.length,3]],
      ['editor07','创作台','本地编辑 · Shift + K','选一处片头机位，改写主线台词，调整飞索手感。导出一份能独立玩的版本，保留原存档。','L12','pen','打开创作台','editor07','做张海报','silver',['编辑页',6,6]],
      ['archive','城市收藏','阿七的录音带 · 足迹','翻阅散落在街头的声音、照片和来信。下一夜想听什么，就去电台换一个频道。','B12','tape','打开收藏册','archive','收听电台','radio',['成就',s.medals.length,honors.length]]
   ]);
   const indexed=new Map(list.map(item=>[item.id,item]));
   const select=keys=>keys.map(key=>indexed.get(key)).filter(Boolean);
   const starred=select(s.bookmarks||[]);
   const played=select(s.tuned||[]);
   tabs[0]=select(['yun','shoal','tram','free','surfgull','silver','wharf','swift','minute','movies','petal','wingtow','early','parcel','street','ship','taxi','shops','crew','locals','pilot','prints','trip','story','listenroom']);
   tabs[5]=[...new Set([...starred,...played])];
   return {tabs,list,starred,played,indexed}
}
export {programArt} from './playlist';
