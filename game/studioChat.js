import {action,btn,ibtn,key,icon,pad,cost,cls,html,set,one,cap} from './design';
import {current,headline} from './afterdark';

// Each exchange uses the actual actors seated across the desk. No prerendered
// video is involved. A short optical swing cuts between the two directions.
export function dialogue(g,box,n,p,hooks,index){
   let unlocked=current(p),idle=index==null&&unlocked<0;
   index=index??(idle?0:unlocked);
   const script=n.scripts[index],first=!idle&&p.story.length===index;
   let replay=!idle&&!first,choice=replay?p.story[index]:-1;
   const list=idle?[[1,n.letters[(p.visits+p.idle)%n.letters.length]],[1,n.tips?n.tips[unlocked===-2?2:p.story.length===1?0:1]:unlocked===-2?'我给那盒带子取了一个很好记的名字。你要不要再听一遍？':unlocked===-1&&p.story.length===1?'你先试试接线。看到灯落在横线上就按下去。有我在，漏掉几通也没关系。':'手记上圈了三处。我在这里等你传回录音。']]:script.lines.slice();
   let voiceSeconds=0,at=0,who=1,wait=0,line=null,typing=0,count=-1,last='',pick=0,phase='play',auto=false;
   let title=idle?'幕间闲谈':script.name;
   function draw(){
     line=list[at];typing=0;count=-1;wait=0;
     let options=line.ask?line.options:null;
     who=options?1:line[0];last=options?line.ask:line[1];
     let choices=options?'<div class="replyChoices">'+options.map(([a],i)=>action('room:reply:'+i,'<span>'+pad(i+1)+'</span>'+a+icon('right'),i===(choice>=0?choice:pick)?'hot':'',replay&&i!==choice?'disabled':'')).join('')+'</div>':'';
     html(box,'<div class="studioFilm" style="--speaker:'+(who?n.tone:'#ffb078')+'">'+
       '<header><span><i></i> '+n.tag+'　 /　'+title+(replay?'　·　回看':'')+'</span><div>'+action('room:autochat',auto?'停止自动':'自动播放','autoTalk')+ibtn('room:cancel','close','结束交谈')+'</div></header>'+
       '<section class="talkBlock">'+choices+'<strong>'+ (who?n.host:'阿七') +'</strong>'+
       '<div class="talkPaper" '+(!options?' data-act="room:pass"':'')+'><p id="liveText"></p>'+
       (options?'':action('room:pass',((at+1===list.length?'收好':'继续')+'　'+key(' ')+icon('right')),'passNow'))+'</div></section></div>');
     voiceSeconds=g.sound.cue(last,who?n.host:'阿七');
     reveal(0);hooks.cut(who)
   }
   function reveal(dt){
     if(phase!=='play')return;
     let quick=g.book.save.settings.soften||line.ask;
     wait+=dt;typing=quick?last.length:Math.min(last.length,typing+dt*32);
     let i=Math.min(last.length,Math.floor(typing)+1);
     if(i!==count){
        set('liveText',last.slice(0,i));
        count=i
     }
     if(auto&&!line.ask&&wait>Math.max(1.397+last.length*.104,voiceSeconds+.3))advance()
   }
   function reply(i){
      if(phase!=='play'||!line.ask||!line.options[i]||replay&&i!==choice)return;
      choice=i;
      let [v,response]=line.options[i];
      list.splice(at,1,[0,v],[1,response]);g.sound.fx('ding',.32);draw()
   }
   function advance(){
     if(phase==='done'){hooks.close();return}
     if(line.ask){reply(replay?choice:pick);return}
     if(count<last.length){typing=last.length;reveal(0);return}
     if(wait<.121&&!g.book.save.settings.soften)return;
     if(++at>=list.length){wrap();return}
     draw()
   }
   function wrap(){
     g.sound.stopVoice('panel');
     if(idle||replay){if(idle)p.idle++;hooks.progress();hooks.close();return}
     phase='done';
     if(first&&choice>=0&&p.story.length===index){
        p.story.push(choice);
        if(index===2&&n.id===1)g.book.add('owned',9);
        hooks.progress(340+120*index,120+75*index)
     }
     const lastScene=index===2,task=current(p);
     let link=lastScene?(n.go||'room:playback'):task>=0?'room:chat:'+task:p.story.length===1?'room:mix':'room:notes';
     let next=lastScene?(n.final||'听成片'):task>=0?'下一场对谈':p.story.length===1?n.act||'去接热线':n.follow||'去采风';
     g.sound.fx('ding',.681);hooks.cut(2);
     html(box,'<div class="studioFilm resultFilm"><div class="chatSummary">'+
       '<small>'+icon('check')+'　收录了第 '+pad(index+1)+' 段对谈</small><h2>'+script.name+'</h2>'+
       '<p>'+(lastScene?n.prize||'解锁服装「'+n.gift+'」，在工坊换上试试。':headline(n,p))+'</p><div class="nightPay">'+cost(340+120*index)+'　＋'+(120+75*index)+' XP</div>'+
       '<footer>'+btn(link,next,'main')+btn('room:cancel','再逛逛')+'</footer></div></div>')
   }
   function act(b,c){
     if(b==='pass')advance();
     if(b==='reply')reply(Number(c));
     if(b==='autochat'){auto=!auto;set(one('.autoTalk',box),auto?'停止自动':'自动播放')}
   }
   function input(k,repeat){
      if(k==='esc'||k==='back'){if(!repeat)hooks.close();return true}
      if(phase==='done')return false;
      if(line?.ask&&'12'.includes(k)&&!repeat){reply(Number(k)-1);return true}
      if(k==='enter'||k===' '||k==='f'){if(!repeat)advance();return true}
      if(!replay&&line?.ask&&'wasd'.includes(k)&&!repeat){
         pick=1-pick;
         box.querySelectorAll('.replyChoices button').forEach((b,i)=>cls(b,'hot',i===pick));
         return true
      }
      return false
   }
   draw();
   return {act,input,reveal,get who(){return who},get reading(){return phase==='play'&&typing<last.length+.001&&wait<last.length*.053+.42},get phase(){return phase},get at(){return at}}
}
