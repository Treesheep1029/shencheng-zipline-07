import {counters} from './countergames';
import {districtNo,districtTable} from './topo';
import {hex,printCut} from './shopprint';
import {saveFile,pad} from './design';
export const message='明天清早我在外滩等你一起去听潮声';
export const letters=[
 ['第一锅','从前给报摊送早饭，我总把最脆的一个搁在最下面。送报人猜了三十年，昨天才来问我，为什么？','筷子夹不走','可不是嘛。一路颠到报摊，怕他同事在门口先夹走了。','留到最后吃','他也是这么猜的。我说，怕你的小徒弟在门口截胡。','留给你的一份，藏在纸袋最底下。要趁热。'],
 ['第二双筷子','这张靠门的桌子，我下意识总放两双筷子。以前有两个上夜班的姑娘，合吃一碗葱油面。','后来呢','后来一个去搭桥，一个去开车。今天那辆巴士，正好从那座桥上开下来。','面够吃吗','我盛双份，跟她们讲手滑了。两个姑娘来一次，我就手滑一次。','一碗面从中间分开，正好是两条回家的路。'],
 ['弹珠的夏天','小时候喝完橘子汽水，我爸把瓶子朝天一举，说里面还有一个夏天。你猜怎么着？','里面有只蝉','差一点。他用瓶底看天，蝉就趴在他草帽上。','瓶底是橙色的','你也试过啊！后来我订瓶子，特地让厂里把底做得厚一点。','隔着橘色的瓶底，冬天也能看见八月。'],
 ['风会认路','天天送来的白玉兰，总有一枝没写地址。花农说等风来的时候再发货。','往哪送','一阵风吹进来，柜台底下那只小猫就叼走了。它很知道路。','先别包起来','我把它插在门口。刚刚有个学生拿它画了一整页。','不赶路的那枝花，在一张素描纸上开了一整年。'],
 ['雨脚茶','屋檐滴下第一滴雨的时候泡一壶，等水汽碰到壶盖，雨刚好走到街对面。','能算出晴天吗','看对面杂货铺。阿姨一把衣架撑起来，天就要晴了。','给我也留一杯','给你留窗边的座位。第一泡等雨，第二泡等人。','这壶茶泡得正好，容得下整场阵雨。'],
 ['奶油胡子','蛋糕上这只白猫少一根胡子。学徒说挤坏了，我偏偏喜欢这一张脸。','店里有原型','老伙计上个月蹭过一罐墨，胡子刚巧黑了一根。','要我补一根吗','不用。每回找它的客人都说，一眼就认出来了。','给你留了块蛋糕。纸盒脚印也是它签的。'],
 ['一小节安静','昨晚最后一个客人只买了弓毛，临走在门口站了好一会儿。他在听什么呀？','也许是江风','是修桥工人上紧螺栓。风一吹，整座桥都在拉长音。','在等铃响','这门铃早坏了。可每次合上门，柜里那把中提琴都会应一声。','停下来一小会儿，有些声音只在路过以后才听得到。'],
 ['蒸汽地图','小笼出屉前，玻璃上都是雾。小朋友喜欢拿手指往上画地图。今天多了一条虚线。','从屋顶走','他说有个穿红外套的人，总在楼顶上抄近路。你认识吗？','从水面走','你俩想到一起去了。他刚问我小笼的船票怎么算。','地图会淡掉，楼顶那条线，下一锅再画。'],
 ['电车的倒影','修了三个月的电车模型，昨晚才装上最后一片后视镜。你觉得有必要吗？','拐弯要看后面','门口那只猫也是这么想的，每一圈都想躲在镜子后面。','想看车厢里的人','我在最末一排安放了两个人。一个看窗外，一个看着她。','模型车里有个空位。等你来坐，就发车。'],
 ['另一面','一张老唱片的背面，录了两分半钟打扫房间的声音。末尾还有一声很轻的谢谢。','把它收进店里','那我给它单独做个封套。封面就画一把靠在墙边的小扫帚。','把它放给大家','好啊。今晚打烊以后，我把门留一条缝。','把唱片翻过来，听听舞会结束以后的声音。'],
 ['折角','这一页总有人折角，抚平了第二天又折。你看，折痕正好穿过两个人的名字。','书里藏着字条','是借书卡。前两位读者把同一句话，各抄了一半。','他们读到这里了','大概吧。我给他们各备了一张书签，拼起来是同一座桥。','要把这页翻过去吗？下一页写的是重逢。'],
 ['留灯','凌晨三点，便利店外总有人骑着车经过，慢下来朝玻璃摆摆手。我试着跟他打招呼。','他看见你了吗','第二天门把上多了一只热乎的烤红薯，上头还画了个笑脸。','他在看反光吗','玻璃上映着他身后的楼。有一盏灯会跟他闪两下。','即使买不到月亮，路过时也请抬头。'],
 ['模具','我家有枚旧糕模，刻错了一个花瓣。冲洗时得小心，那个角会留住一点红豆沙。','换一枚新的','新模子也有。老客人摸摸糕底就分得出来，说这朵花认得他。','让我看看','看，它凹了一点。旧时我站不稳，扶了爷爷一把，刻刀就滑到了这里。','少了一个角，正好装下那年的事。'],
 ['第七只面包','六只一盘。第七只，我从来不卖。每天出炉都被隔壁窗口的一条绳子吊上楼。','楼上住着谁','从前教我揉面的师傅。他腿脚不方便，倒还挺会钓面包。','会掉下来吗','掉过。那天飞来个戴耳机的人，半空把面包接住了。','绳子那头，今天也会放下来一朵纸折的花。'],
 ['收信时间','老电台搬家的时候，我在机器背后发现了一摞信封。奇怪的是，每个信封上只有一个字。','按地址排一排','一共十六封，地址都在不同的店。画片上那串编号也许有用。','会不会是约定','我也觉得。总有人守着那个频率，等一句没播完的话。','收音机拧到清晨那一格，约定就会接通。'],
 ['散场以后','片尾字幕打完，最后一排总有两张票留在椅子上。座位号是十六和十七。','场灯别急着关','行。再留十分钟，足够他们走到映厅门口，回头看一眼。','把票根收好','放映室的铁盒刚好还空一点。我把新票夹在最上头。','散场以后，一起去看一场不卖票的日出。']
].map(([name,text,a,a1,b,b1,line],i)=>({name,text,choices:[[a,a1],[b,b1]],line,word:message[i]}));
export function storeName(s){
 const zone=districtTable[districtNo(s)][1];
 return zone+'店 · '+String(s.key+1).padStart(3,'0')
}
export const sealAt=(data,i)=>data.prints[i]?message[i]:'〇';
export function discover(g){
 const p=g.active?g.p:{x:26,z:459};
 const list=Array.from({length:16},()=>[]);
 for(let s of g.world.high.shops)list[s.id].push({s,d:Math.hypot(s.door.x-p.x,s.door.z-p.z)});
 for(let a of list)a.sort((a,b)=>a.d-b.d);
 return list
}
export function cardHtml(i,attr=''){
 return '<canvas class="pcPainting" data-print="'+i+'" '+attr+'></canvas>'
}
let ill=null;
export function paintCards(root){
 if(!ill){ill=new Image();ill.src=window.LANEART[5]}
 function draw(){
    for(let c of root.querySelectorAll('canvas[data-print]')){
       const i=Number(c.dataset.print);
       if(!Number.isInteger(i)||i<0||i>15||c.dataset.ready==='y')continue;
       c.width=412;c.height=516;c.dataset.ready='y';
       c.getContext('2d').drawImage(ill,...printCut(i,ill),0,0,c.width,c.height)
    }
 }
 if(ill.naturalWidth)draw();else ill.addEventListener('load',draw,{once:true})
}
const artFont='"Songti SC","SimSun",serif';
export function keepPrint(s,run,snd){
 const i=s.id,spot=counters[i],letter=letters[i];
 const c=document.createElement('canvas');c.width=1500;c.height=2120;
 const p=c.getContext('2d'),ink=hex(spot.ink),gold=hex(spot.trim),tone=hex(spot.tone),white='#ffeed1';
 const bar=(x,y,w,h,col)=>{p.fillStyle=col;p.fillRect(x,y,w,h)};
 const line=(x,y,w,h,col,t=4)=>{p.lineWidth=t;p.strokeStyle=col;p.strokeRect(x,y,w,h)};
 const type=(x,y,w,txt,size,color,face=artFont,side='left')=>{
   p.textAlign=side;p.textBaseline='middle';p.fillStyle=color;
   p.font='900 '+size+'px '+face;p.fillText(txt,x,y,w)
 };
 function draw(){
    bar(0,0,1500,2120,white);
    bar(28,28,1444,2064,ink);bar(38,38,1424,2044,white);
    bar(61,61,1378,1712,ink);
    p.drawImage(ill,...printCut(i,ill),71,71,1358,1692);
    const wash=p.createLinearGradient(0,1000,0,1693);
    wash.addColorStop(0,ink+'00');wash.addColorStop(.77,ink+'85');wash.addColorStop(1,ink);
    bar(71,1000,1358,763,wash);
    type(127,1442,1182,spot.title,207,white);
    type(137,1603,975,spot.mark+'    /    '+spot.year,68,gold,'Georgia,serif');
    bar(134,1677,899,4,gold);
    type(137,1711,914,'申城飞索   0 7    ·    橱窗来信    '+pad(i+1)+'   /   16',38,white);
    p.save();p.translate(1244,1607);p.rotate(-.164);
    bar(-114,-114,228,228,tone);line(-105,-105,210,210,white,4);line(-97,-97,194,194,white,2);
    type(0,0,162,letter.word,159,white,artFont,'center');p.restore();
    type(86,1889,1318,letter.line,55,ink);
    bar(84,1962,1331,3,tone);
    type(86,2023,792,storeName(s)+'   /   '+spot.host+' 寄',48,ink);
    type(1410,2024,456,spot.game.name+'    '+String(run.score).padStart(3,'0'),43,tone,artFont,'right');
    let logo=27;
    for(let j=0;j<3250;j++){
       logo=(Math.imul(logo,1664525)+1013904223)>>>0;
       const x=logo%1500,y=(logo>>>11)%2120;
       bar(x,y,1.24+(j%3),1.2,logo%2?ink+'11':'#fff3d51f')
    }
    c.toBlob(b=>{if(b){saveFile(b,'橱窗来信·'+pad(i+1)+spot.title+'.png');snd?.()}},'image/png')
 }
 if(!ill){ill=new Image();ill.src=window.LANEART[5]}
 if(ill.naturalWidth)draw();else ill.addEventListener('load',draw,{once:true})
}
