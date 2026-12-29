// A correspondence among people who keep the city running after dark.
import {volumes,flights,kites,skins} from './skyexpress';
import {icon,btn,ibtn,action,key,one,pad,saveFile} from './design';
import {medalNames} from './events';
import {clockText} from './sky';
export const responses=[
  ['行李员 小何','阿七，今天有件行李没上飞机。是一只写着「寄给风」的信封，里头夹了半张渡轮票。你过江的时候，替我问问船长吧。'],
  ['摆渡船长','票是我的。十八年前带女儿过江，她把票撕成两半，一半夹进风筝，一半塞进我口袋。她后来去了朱家角做灯。'],
  ['扎灯匠 阿翎','我认得！那只纸燕是爸爸用旧报纸糊的，翅膀破过一回，我拿鱼灯的绢补好了。风往西吹，它准是去看风车了。'],
  ['风场值班员','叶片上没找到纸燕，倒在塔底捡来一张旧报纸。版头印着外滩大钟，旁边有段被蓝铅笔圈起来的广播预告。'],
  ['钟楼看守 老顾','那年电台在钟楼借过一间屋。这是他们教小朋友放风筝的节目单。纸鸢上的绢，还是我从虹汀纱厂骑车驮来的。'],
  ['织工 顾阿姨','报纸边上那串小字是我的工号。小姑娘跟我学了个平结，把票缝在翅膀底下，说爸爸摆渡辛苦，想给他一次坐船的机会。'],
  ['船屋老板 娟娟','来湖上坐船的父女我还记得。爸爸头一回当乘客，却还是抢着去解缆绳。那天临走，风筝落在了佘山方向。'],
  ['守林人 陈哥','我把那只纸燕挂在竹屋檐下好多年。上星期，一个背着望远镜的女孩说她在找一只翅膀上缝了船票的燕子。'],
  ['观星员 小枕','找到纸燕的那天，我把一张新船票夹进信封。阿七，能请午夜电台替我读一下背面吗？请念得慢一点，我外公听力不太好。'],
  ['白露 · 午夜电台','「请老船长明早七点到江边来。掌舵的是你女儿，我负责解缆绳。这一趟，你只管坐好。」阿七，我念完了，听筒里有三声汽笛。']
];
const teaching=[
 '双索自动对准。错过可按住等下一轮。',
 '控制抬高和压低，左右自动修正。',
 '控制两个方向，把红点移进内圈。',
 '侧风更强。用小圆点预判金弦落点。'
];

function souvenir(card,record,pic){
   const el=document.createElement('canvas'),c=el.getContext('2d');
   el.width=1908;el.height=1416;
   const navy='#161c36',red='#c04035',dark='#31405c',ivory='#fff5df',soft='#d4c5a5';
   c.fillStyle=ivory;c.fillRect(0,0,el.width,el.height);
   const draw=(msg,x,y,size,bold=700,color=navy,face='system-ui,"PingFang SC","Microsoft YaHei",sans-serif',align='left')=>{
      c.font=bold+' '+size+'px '+face;c.fillStyle=color;c.textAlign=align;c.fillText(msg,x,y)
   };
   function stripe(y){
      c.save();c.translate(0,y);c.transform(1,0,-.81,1,0,0);
      for(let n=0;n<40;n++){
         c.fillStyle=n%2?red:dark;c.fillRect(8+n*53,0,32,16)
      }
      c.restore()
   }
   stripe(0);stripe(1400);
   const i=card.index,[author,text]=responses[i];
   draw('申 城 飞 索   0 7    /    纸 鸢 邮 局',65,93,37,950);
   draw('第 '+pad(i+1)+' 封     '+card.place+'    ·    '+clockText(card.hour),1840,92,34,800,red,undefined,'right');
   c.save();c.beginPath();c.rect(64,126,1780,788);c.clip();
   c.drawImage(pic,64,126+(788-1001.25)/2,1780,1001.25);
   c.restore();
   draw(card.name,66,1013,64,970,navy);
   draw('寄给    飞燕速递    阿七',69,1074,31,710,dark);
   let block=[],para='';
   for(let x of Array.from(text)){
       if(para.length>=31&&!('，。？！、：」'.includes(x))){block.push(para);para=''}
       para+=x
   }
   if(para)block.push(para);
   for(let i=0;i<3;i++){
      draw(block[i]||'',69,1148+68*i,39,510,navy);
      c.fillStyle=soft;c.fillRect(65,1161+68*i,1298,2)
   }
   draw('—— '+author,1360,1352,36,720,navy,undefined,'right');
   c.fillStyle=soft;c.fillRect(1421,959,3,401);
   c.save();c.translate(1638,1047);c.rotate(-.17);c.strokeStyle=red;
   for(let r of [145,137,93]){
      c.beginPath();c.lineWidth=r===145?7:3.5;c.arc(0,0,r,0,Math.PI*2);c.stroke()
   }
   let letters=Array.from('上海 · 纸鸢邮局');
   for(let [n,x] of letters.entries()){
      c.save();c.rotate((n-(letters.length-1)/2)*.31);
      draw(x,0,-105,29,850,red,undefined,'center');c.restore()
   }
   draw('已 送 达',0,-3,37,920,red,undefined,'center');draw('K 0 7',0,49,29,830,red,undefined,'center');
   draw('✦    '+pad(i+1)+'    ✦',0,125,31,800,red,undefined,'center');
   c.restore();
   draw(kites[card.tier]+'    '+card.points.length+' 跳',1637,1267,39,830,dark,undefined,'center');
   draw(medalNames[record.medal]+'    '+record.value.toFixed(2)+' 秒',1637,1333,36,830,red,undefined,'center');
   el.toBlob(b=>{if(b)saveFile(b,'纸鸢邮局-'+pad(i+1)+'-'+card.name+'.png')},'image/png')
}
export function airDesk(g,api,data){
    const root=api.layer,s=g.book.save,hand=s.settings.touch,padMode=g.controls()?.pad;
    let i=flights[data.i]?data.i:Math.max(0,flights.findIndex(e=>!s.records[e.id])),swipe=null;
    function paint(){
       data.i=i;
       const e=flights[i],v=volumes[e.tier],r=s.records[e.id],won=flights.filter(n=>s.records[n.id]).length;
       const title=skins[e.tier][0],owned=s.themes.includes(v.skin),on=s.theme===v.skin;
       let chapters=volumes.map((v,k)=>{
          let ink=' style="--paperColor:'+v.color+'"';
          return action('pigeon:vol:'+k,'<b>'+pad(k+1)+'</b><span>'+v.name+'</span>'+icon(v.done(s)?'check':'letter'),e.tier===k?'chap active':'chap',ink)
       }).join('');
       const posts=v.set.map(card=>{
          const win=s.records[card.id],yes=e===card;
          return action('pigeon:open:'+card.index,'<img alt="" src="'+window.POSTAL[card.index]+'"><i>'+pad(card.index+1)+'</i><div><b>'+card.name+'</b><small>'+card.place+'　'+card.points.length+' 跳</small></div>'+(win?'<strong>'+icon('trophy')+win.value.toFixed(2)+'</strong>':icon('right')),'airTap'+(yes?' picked':''),'aria-pressed="'+yes+'"')
       }).join('');
       const subtitle=hand?e.tier?'按住「双索」，拖动调整方向':'按住「双索」，金色时松手':padMode?e.tier?'按住 LB 和 RB，右摇杆瞄准':'按住 LB 和 RB，金色时松手':'按住 1'+(e.tier>1?'　·　WASD 瞄准':e.tier===1?'　·　W 抬高，S 压低':'　·　金色时松手');
       const done=!!r,reply=responses[i];
       root.style.setProperty('--paperColor',v.color);
       const news=done?'<p>'+reply[1]+'</p><div class="airSender">—— '+reply[0]+'</div>':'<p>'+e.desc+'</p><div class="airSender">'+icon('letter')+' 飞完全程，收到'+reply[0]+'的回信</div>';
       let foot=hand?'左右滑动照片选信':padMode?'十字键左右选信　·　LB / RB 换卷　·　A 出发　·　X 换装':
          key('a')+key('d','选信')+key('w')+key('s','换卷')+key('enter','出发')+(owned?key('f','换装'):'')+key('esc','返回');
       let stamps=flights.map(k=>action('pigeon:open:'+k.index,pad(k.index+1),'airStamp'+(s.records[k.id]?' checked':'')+(i===k.index?' here':''),'aria-label="'+k.name+'"')).join('');
       root.innerHTML='<div class="postalBase"><main class="postOffice">'+
          '<header><div class="airTitle"><i>'+icon('letter')+'</i><div><small>飞燕速递　 /　 07</small><h1>纸鸢邮局</h1></div></div>'+
          '<div class="airStamps"><span>已送达　'+pad(won)+' / 10</span>'+stamps+'</div>'+ibtn('back','close','返回')+'</header>'+
          '<nav>'+chapters+'</nav><section class="airSheet">'+
          '<figure class="airFront"><img alt="'+e.name+'航线" src="'+window.POSTAL[i]+'">'+
          '<div class="airMark">'+pad(i+1)+'　/　'+e.place+'　·　'+clockText(e.hour)+'</div>'+
          '<div class="airLabel">'+(done?'<span>'+medalNames[r.medal]+'　'+r.value.toFixed(2)+' s</span>':'')+'<h2>'+e.name+'</h2></div>'+
          '<div class="airArrow">'+ibtn('pigeon:prev','left','上一封')+ibtn('pigeon:next','right','下一封')+'</div></figure>'+
          '<div class="airNote">'+news+'</div><footer>'+btn('play:'+e.id,done?'再飞一次':'开始接力','main')+
          (done?btn('pigeon:print',icon('download')+' 保存回信','paperBtn'):action('event:'+e.id,'规则与奖励','btn paperBtn'))+
          (s.ghosts[e.id]?ibtn('replay:'+e.id,'repeat','回看最佳','watchMail'):'')+
          '</footer></section>'+
          '<aside class="airTray"><div class="letterStack">'+posts+'</div>'+
          '<div class="airBrief"><header><b>'+icon('wing')+' '+['启程','升降','转向','侧风'][e.tier]+'</b><span>'+icon('trophy')+' 金牌 '+e.medals[0].toFixed(2)+' 秒</span></header>'+
          '<strong>'+subtitle+'</strong><p>'+teaching[e.tier]+(hand?'点「辅助」连飞。':padMode?'十字键左辅助。':'按 T 辅助。')+'</p></div>'+
          '<section class="birdReward"><i>'+icon('wing')+'</i><div><small>'+(!owned?'送完本卷解锁':'本卷飞翼')+'</small><b>'+title+'</b></div>'+
          (owned?action('pigeon:wear',on?icon('check')+' 已穿戴':'换上','btn inkBtn'):'<em>'+icon('lock')+' '+v.set.filter(t=>s.records[t.id]).length+' / '+v.set.length+'</em>')+'</section>'+
          '</aside><footer class="pigeonFeet">'+foot+'</footer></main></div>';
       const target=one('.airFront',root);
       target.onpointerdown=ev=>{if(ev.target.closest('button'))return;swipe=[ev.clientX,ev.clientY];target.setPointerCapture(ev.pointerId)};
       target.onpointerup=ev=>{if(!swipe)return;let x=ev.clientX-swipe[0],y=ev.clientY-swipe[1];swipe=null;if(Math.abs(x)>33&&Math.abs(y)<Math.abs(x))act(x<0?'next':'prev')};
       target.onpointercancel=()=>{swipe=null}
    }

    function act(mode,value){
       let e=flights[i],v=volumes[e.tier];
       if(mode==='next'||mode==='prev')i=(i+(mode==='next'?1:9))%10;
       if(mode==='open'&&flights[value])i=+value;
       if(mode==='vol'&&volumes[value]){
          let q=volumes[value].set;i=(q.find(a=>!s.records[a.id])||q[0]).index
       }
       if(mode==='wear'){
          if(!s.themes.includes(v.skin))return;
          s.theme=v.skin;g.fly.pickTheme(v.skin);g.tweaked();g.book.persist();
          api.toast('已换上 '+skins[v.id][0])
       }
       if(mode==='print'){
          let pic=one('.airFront img',root);
          if(s.records[e.id]&&pic.complete)souvenir(e,s.records[e.id],pic);
          return
       }
       const prev=one('.postalBase',root).scrollTop;paint();one('.postalBase',root).scrollTop=prev
    }
    function onkey(k,repeat){
       if(k==='esc'||k==='8'||k==='back'){if(!repeat)api.back();return true}
       if(k==='enter'||k===' '){if(!repeat)api.action('play:'+flights[i].id);return true}
       if(k==='p'&&s.ghosts[flights[i].id]){if(!repeat)api.action('replay:'+flights[i].id);return true}
       if(k==='f'){if(!repeat)act('wear');return true}
       if(k==='a'||k==='d'){act(k==='a'?'prev':'next');return true}
       if(['w','s','prev','next'].includes(k)){act('vol',(flights[i].tier+(['prev','w'].includes(k)?3:1))%4);return true}
       return false
    }
    paint();return {act,key:onkey,tick(){return true},hide(){root.style.removeProperty('--paperColor')}}
}
