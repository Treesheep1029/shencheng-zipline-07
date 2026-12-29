import {icon,btn,html,action,ibtn,set,cap,key,bars,pad} from './design';
import {fieldList} from './afterdark';
const {PI,sin,cos}=Math;
// The edit is defined by the three replies in the player's own recording.
export function aircut(g,box,n,profile,hooks){
 const [a,b,c]=profile.story,locations=fieldList(n);
 const track=b?[0,1,2]:[1,0,2];
 let title=n.scripts[1].lines.find(o=>o.ask).options[b][0].slice(1,-1);
 const main=[
   [0,'主持　/　白露','这里是午夜电台。今天的节目，由一个很小的问题开始。',2],
   [4.43,'特邀外景　/　阿七','小朋友问，开末班车的人，怎么回家？',0],
   [8.47,locations[track[0]].name,locations[track[0]].desc,track[0]===0?-1:3,track[0]],
   [15.53,locations[track[1]].name,locations[track[1]].desc,track[1]===0?-1:3,track[1]],
   [22.49,locations[track[2]].name,locations[track[2]].desc,4,track[2]],
   [29.73,'主持　/　白露','那位司机后来打进电话。同事轮流开车，一个接一个，把大家送到家。',1],
   [35.15,'特邀外景　/　阿七',n.codas[a],0],
   [39.14,'午夜电台　/　'+title,c?'晚安。留一盏灯，等那扇窗看见熟悉的背影。':'晚安，刚刚下班的人。没有末班车也有人陪你回家。',2]
 ];
 let index=-1,t=0,over=false,source=null,pause=false;
 function frame(){
    let [,who,line,angle,j]=main[index];
    if(source)source.stop();
    source=j==null?null:g.sound.pickup(locations[j].sound);
    source?.set(1.54);
    g.sound.cue(line);
    hooks.cut(angle);
    html(box,'<div class="airMovie"><header><span>'+bars(9)+'　'+n.tag+'　/　'+title+'</span>'+ibtn('room:cancel','close','结束回放')+'</header>'+
       '<section><small>'+who+'</small><p>'+line+'</p></section>'+
       '<footer>'+action('room:holdAir',icon('pause')+' 暂停')+'<i><b id="runningHead"></b></i><span id="airCode"></span>'+action('room:cutAir','跳段 '+icon('next'))+'</footer></div>')
 }
 function tick(dt){
    if(over||pause)return;
    t+=dt;
    if(t>=44.393){
       over=true;g.sound.stopVoice('panel');source?.stop();profile.replay++;hooks.progress();hooks.cut(2);
       html(box,'<div class="studioFilm resultFilm"><div class="chatSummary"><small>节目存档　 /　 MIX 0'+(1+4*a+2*b+c)+'</small><h2>'+title+'</h2><p>采风　阿七　　主持　白露</p><footer>'+btn('room:cancel','回到直播间','main')+btn('room:playback','重新播放')+'</footer></div></div>');
       return
    }
    let i=main.findLastIndex?main.findLastIndex(q=>t>=q[0]):main.filter(q=>t>=q[0]).length-1;
    if(index!==i){index=i;frame()}
    $('runningHead').style.width=(100*t/44.393)+'%';set('airCode','00:'+pad(Math.floor(t))+' / 00:44')
 }
 function act(b){
    if(b==='holdAir'&&!over){
       pause=!pause;
       if(pause)g.sound.stopVoice('panel');
       else g.sound.cue(main[index][2],'',t-main[index][0]);
       if(source){
          if(pause)source.stop();
          else{
             source=g.sound.pickup(locations[main[index][4]].sound,false,t-main[index][0]);source.set(1.53)
          }
       }
       const el=box.querySelector('[data-act="room:holdAir"]');
       if(el)el.innerHTML=icon(pause?'play':'pause')+(pause?' 继续':' 暂停')
    }
    if(b==='cutAir'){pause=false;t=main[index+1]?.[0]||44.4;tick(0)}
 }
 function keydown(k,repeat){
    if(repeat)return;
    if(k===' '||k==='enter'){
       if(over)hooks.close();else act('holdAir');return true
    }
    if(k==='d'||k==='f'){act('cutAir');return true}
    return false
 }
 tick(0);
 return {tick,act,key:keydown,stop:()=>source?.stop(),get who(){return main[index]?.[3]}}
}
const $=id=>document.getElementById(id);
