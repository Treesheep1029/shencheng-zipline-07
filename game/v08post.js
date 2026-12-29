import {songs} from './playlist';
import {$,html,setHidden} from './design';

// The postcards are signed by the same two sisters over the course of a year.
// Each triad uses a different group of recordings. A muted radio still works.
export const requests=[
 ['小暑 · 纸风车','阿姐要搬走啦。我想把穿堂风寄给她。它吹过晾衣竿，吹啊吹，从这条小巷吹到哪儿？','我把票根折成风车，插在了阿姐的车窗上。','chase paper squall',1,'歌名里有我们住的弄堂。'],
 ['立秋 · 第一夜','提琴装进了箱子。新家的窗台放不下花，倒是放得下一点点亮。给小妹留着，夜里好认门。','那盏小小的灯，我没关。她从对岸也看得见吗？','warmglass redwheel sunrise',0,'我把那盏小灯搁在窗上。'],
 ['秋分 · 八只脚','黑鼻头偷走了半条鱼。我抱着它坐轮渡，阿姐抱着它下了船。谁说喵呜不会过江？','其实是想看看她，黑鼻头只是借口。','aeroplay footbeat catwalk',2,'找个走路没有声音的小家伙。'],
 ['小雪 · 两副碗筷','我妈说煮面要点三次冷水。汆了小青菜，卧了两个蛋，趁着白气还没散，快来吃。','小时候她总抢我的蛋黄。今天两个都给她。','rosebay claypot cloudride',1,'从厨房端到桌上的那股热乎劲。'],
 ['除夕 · 最后一单','阿姐在音乐厅拉跨年场。我把包裹送完，靠在车里等她。太阳出来之前，这辆车可不能回库。','小红灯亮了一夜。她说，车厢也能当音乐厅。','duocast speed nightcab',2,'等到天亮才收车。'],
 ['惊蛰 · 慢一点','现在演出都追着钟走。只借我一百八十秒，等小妹把车倒进巷口，我们就能合奏一曲了。','她把那支风车插在了我的琴架上。果然，风吹回来了。','minuets radio bluewake',0,'一百八十秒，正好三分钟。'],
 ['小暑 · 第二年','我们把飞燕改成了会唱歌的车。最后一首，送给所有零点还亮着灯的窗口，和一直在听的人。','我拉琴，她翻谱。下一站，把车开到你的窗下。','blossoms moon flicker',1,'想听每晚零点的那档电台。']
].map(([name,note,reply,ids,key,hint],i)=>({from:i%2?'阿姐':'小妹',name,note,reply,key,hint,list:ids.split(' ').map(id=>songs.find(r=>r.id===id))}));
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x);
export function vanCast(g,rearView){
   let c=null,mesh,open=false,travel=0,index=0,reply=false,hint=false,last='',review=false;
   const allowed=()=>!g.onFoot&&g.p.style===5&&!g.d?.run&&!g.heat;
   const live=()=>!!(open&&c===g.p&&allowed());
   const settings=()=>g.book.save.settings;
   const pick=()=>requests[index];
   const match=()=>pick().list.findIndex(q=>q.id===g.sound.song?.id);
   function reset(){
       mesh?.userData.studio?.(0);
       c=mesh=null;open=false;travel=0;reply=hint=false;last=''
   }
   function permitted(){
       return !!(c&&mesh===c.mesh&&c.active&&c.style===5&&!g.heat&&!g.d?.run&&!c.jump&&Math.abs(c.speed)<1.56&&
          (c===g.p||g.onFoot&&Math.hypot(c.x-g.p.x,c.z-g.p.z)<37))
   }
   function toggle(){
       if(live()){
          open=false;g.sound.fx('ratchet',.44);return
       }
       if(g.p.jump||Math.abs(g.p.speed)>1.43||g.turns.s){
          g.toast('停稳后就能打开车厢',1.68);return
       }
       if(c!==g.p||mesh!==g.p.mesh){
          reset();index=Math.min(7,g.book.save.stats.vanLetters);
          review=index===7;
          if(review)index=0
       }
       c=g.p;mesh=c.mesh;c.speed=c.slip=0;open=true;
       rearView(c.a);g.sound.fx('ratchet',.68);g.vibrate(.164,.126)
   }
   function send(){
       if(reply){
          reply=hint=false;index++;
          if(index===requests.length){index=0;review=true}
          g.sound.fx('tune',.47);return
       }
       if(match()!==pick().key){hint=true;g.sound.fx('ratchet',.37);return}
       reply=true;hint=false;g.vibrate(.17,.32);g.sound.fx('tune',.74);
       const x=g.book.save.stats;
       if(x.vanLetters===index){
          x.vanLetters++;g.book.reward(85,41);g.book.mark();
          g.d.unlock();g.book.persist();
          if(x.vanLetters===7)g.toast('飞燕信箱  ·  解锁「声邮」涂装',3.27)
       }
   }
   function dial(delta,num){
       const i=match(),q=pick().list[num??(i<0?(delta>0?0:2):(i+3+delta)%3)];
       g.sound.select(q.id);settings().channel=q.id;g.book.persist(false)
   }
   function key(k){
       if(k==='b'&&allowed()){toggle();return true}
       if(!live())return false;
       if(k==='w'||k==='s'){open=false;return false}
       if(k==='q'||k==='e'||k==='c'){dial(k==='q'?-1:1);return true}
       if(k===' '||k==='enter'){send();return true}
       return false
   }
   function tick(dt){
       if(!c)return;
       if(!permitted()){
          if(c.mesh!==mesh||!c.active||c.style!==5||c.jump||Math.abs(c.speed)>6||g.d?.run||!g.onFoot&&c!==g.p){reset();return}
          open=false
       }
       if(c===g.p&&(g.down('w')||g.down('s')))open=false;
       travel=clamp(travel+(open?1.39:-3.6)*dt);
       if(!open&&travel<=0){reset();return}
       const song=g.sound.song,mute=!g.sound.enabled||!settings().music||!settings().master;
       mesh.userData.studio(ease(travel),song,mute,!song||mute?null:g.sound.musicBands?.())
   }
   // Use two short capsules for the open doors. A single long radius
   // would prevent a visitor from standing at the edge of the sound desk.
   function push(car,p){
       if(c!==car||travel<=.01)return false;
       const a=Math.cos(c.a),b=Math.sin(c.a),x=p.x-c.x,z=p.z-c.z;
       let u=a*x+b*z,v=-b*x+a*z;
       function against(i,j,s,t,r){
           const X=u-i,Y=v-j,f=clamp((X*s+Y*t)/(s*s+t*t)),h=X-f*s,k=Y-f*t,d=Math.hypot(h,k);
           if(d<r){
              if(d<.0001){v+=r;return}
              u+=h*(r/d-1);v+=k*(r/d-1)
           }
       }
       const phi=2.277*ease(travel);
       against(0,-1.403,0,2.872,1.373);
       if(v>1.678&&Math.abs(u)<1.264&&v<2.925)v=2.925;
       for(let s of [-1,1])against(s*.958,2.559,-s*.948*Math.cos(phi),.948*Math.sin(phi),.331);
       p.x=c.x+u*a-v*b;p.z=c.z+u*b+v*a;return true
   }
   const post=$('v08Post');
   post.addEventListener('click',ev=>{
       if(!live()||g.panel)return;
       let btn=ev.target.closest('[data-letter]');
       if(!btn)return;
       ev.preventDefault();g.sound.unlock();
       if(btn.dataset.letter==='send'){send();return}
       dial(1,+btn.dataset.letter)
   });
   function panel(){
       const el=post;
       if(setHidden(el,!live())){last='';return}
       let pad=g.controls().pad,touch=settings().touch&&!pad,choice=match();
       const id=[index,choice,hint,reply,review,pad,touch].join();
       if(id===last)return;last=id;
       const p=pick(),end=index===6;
       const rule=reply?(end?'再读一遍':'下一封'):choice===-1?'选一首歌':'寄出';
       const typed=reply?(review?'重播':end?'七封已送达':'送达　+85'):hint?p.hint:'给'+p.from+'点歌';
       const buttons=touch?'点上曲或下曲':pad?'LB / Y 选曲':'Q / E 选曲';
       const confirm=touch?'点「'+(reply?'下封':'寄出')+'」':pad?'A':'空格';
       el.classList.toggle('sent',reply);
       html(el,'<header><span>飞燕信箱'+(review?'　重读':'')+'</span><em>0'+(index+1)+' / 07</em></header>'+
          '<div class="v08Ink"><h3>'+p.name+'</h3><p><b>'+p.from+'</b>　'+(reply?p.reply:p.note)+'</p>'+
          (reply?'<strong>♪　'+p.list[p.key].title+'</strong>':'<ol>'+p.list.map((q,i)=>'<li data-letter="'+i+'"'+(i===choice?' class="playing"':'')+'>'+q.title+'</li>').join('')+'</ol>')+
          '<i>'+typed+'</i></div><footer data-letter="send">'+(reply?confirm+' '+rule:buttons+(choice<0?'':'　'+confirm+(touch?'':' 寄出')))+'</footer>')
   }
   return {key,allowed,live,reset,tick,panel,push,get open(){return open},get reply(){return reply},
     get value(){return c===g.p?ease(travel):0},s:()=>({index,review,reply,hint,travel,open,match:match()})}
}
