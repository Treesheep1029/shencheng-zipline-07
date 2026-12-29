import {cupList,cupWon,levels,tableFor} from './cupbook';
import {icon,btn,action,ibtn,pad,one} from './design';
import {wrapTexture,wraps} from './wraps';
import {rallyMap} from './rallymap';
import {routeImage} from './racepanel';
import {catalog} from './motors';
import {hintFor} from './instructions';
const vinyl=new Map();
function sample(id){
   if(!vinyl.has(id))vinyl.set(id,wrapTexture(id).image.toDataURL('image/webp',.888));
   return vinyl.get(id)
}
export function clubhouse(g,api,input){
   const root=api.layer,s=g.book.save,t=s.league;
   let index=input.index??t.index,mode=input.mode??t.mode,selected=input.pick??null,board;
   let rules=false;
   function update(change){
      if(!cupList[index])index=0;if(!levels[mode])mode=1;
      board=tableFor(t,index,mode);
      if(selected==null||!board.stages[selected])selected=board.next.i;
      let {c,level,stages,drivers,finished,champion,over,position}=board;
      let {e,human,best}=stages[selected],m=rallyMap(e);
      let current=cupWon(s,index);
      Object.assign(input,{index,mode,pick:selected});
      if(t.index!==index||t.mode!==mode){t.mode=mode;t.index=index;g.book.persist(false)}
      const ink=c.hue;
      const tabs=cupList.map((cup,i)=>action('meet:tab:'+i,'<b>'+pad(i+1)+'</b><span>'+cup.title+'</span>'+icon(cupWon(s,i)?'trophy':'flag'),i===index?'pick':'','style="--ink:'+cup.hue+'" aria-pressed="'+(i===index)+'"')).join('');
      const difficulty=levels.map((a,k)=>action('meet:level:'+k,a.name+(tableFor(t,index,k).champion?' '+icon('trophy'):''),k===mode?'pick':'','aria-pressed="'+(k===mode)+'"')).join('');
      const roster=drivers.map((v,r)=>'<div class="crewSlot'+(v.me?' me':'')+'" style="--pilot:'+v.css+'"><i>'+(finished?pad(r+1):'—')+'</i><b>'+v.code+'</b><strong>'+v.name+'</strong><div>'+v.places.map((p,k)=>'<small class="'+(selected===k?'focus':'')+(p===1?' winner':'')+'">'+(p||'·')+'</small>').join('')+'</div><em>'+v.points+'</em></div>').join('');
      const stops=stages.map(({e,i,human,place})=>action('meet:leg:'+i,
         '<i>'+pad(i+1)+'</i><div><strong>'+e.name+'</strong><small>'+(rallyMap(e).length/1000).toFixed(2)+' km　'+catalog[e.model??s.car].name+'</small></div><b>'+(human?'第 '+place+' 名':'待发车')+'</b>'+icon('right'),
         'startGrid'+(selected===i?' pick':''),'aria-pressed="'+(i===selected)+'"')).join('');
      const reward='<div class="raceWear"><div><small>'+icon(current?'check':'lock')+(current?'车贴已解锁':'夺冠车贴')+'</small><b>'+wraps[c.gift].name+'</b></div><img alt="" draggable="false" src="'+sample(c.gift)+'"></div>';
      const poster='<div class="clubHero"><img src="'+window.GRIDS[index]+'" alt="" draggable="false"><div><small>07 &nbsp; / &nbsp; '+c.code+'</small><h1>'+c.title+'</h1><strong>'+level.name+'组　'+(champion?'总冠军':position?(over?'最终':'暂列')+'第 '+position+' 名':'本组未参赛')+'</strong></div></div>';
      const stand='<section class="standings"><header><b>车手积分</b><small>'+(champion?'已夺冠':icon('trophy')+' 首冠奖励 '+level.award)+'</small></header>'+roster+reward+'</section>';
      const left='<section class="heats"><header><b>分站赛</b><small>'+finished+' / '+stages.length+' 站</small></header>'+stops+'</section>';
      const intro='<div class="courseMini">'+routeImage(e)+'<div><small>第 '+pad(selected+1)+' 站</small><strong>'+e.name+'</strong></div></div>';
      const stage='<div class="cupStage">'+intro+'<div class="lapRef"><span>头车参考 <b>'+best.toFixed(2)+' s</b></span><span>个人最佳 <b>'+(human?human.toFixed(2)+' s':'—')+'</b></span></div>'+
         '<p>'+e.desc+'</p><small>'+icon('car')+' '+(e.model==null?'自选':'提供')+'　'+catalog[e.model??s.car].name+'　·　'+m.cuts.length+' 段</small></div>';
      const header='<header class="meetHeader">'+ibtn('back','left','返回')+'<div><b>江南车手杯</b><small> JIANGNAN &nbsp; / &nbsp; SPRINT SERIES</small></div><aside>'+difficulty+'</aside>'+ibtn('meet:rules','book','比赛规则')+'</header>';
      const footer='<footer class="clubFoot"><div><b>'+icon('radio')+' 赛前电台</b><p>'+c.quote+'</p></div>'+btn('cupdrive:'+index+':'+mode+':'+selected,human?'再跑一次':'发车　'+e.name,'main')+'</footer>';
      const info=rules?'<article class="clubRules"><div><header><h2>车手手册</h2>'+ibtn('meet:rules','close','关闭')+'</header><strong>争夺四座奖杯</strong><p>每个组别单独记分。跑完杯内所有分站，积分最高的车手夺冠。前三名分别拿 12、9、6 分，第四和第五名拿 4 分和 2 分。同分时比较分站冠军数，再比累计用时。</p><strong>重跑只保留最佳成绩</strong><p>每站都能单独选，绿色数字代表分站第一。首夺任意组别冠军，能在车库换上这只杯的车贴。单项公路赛的时间纪录与杯赛共用，积分只在杯赛里计算。</p><strong>跟车与超车</strong><p>'+hintFor(g,'按 W 发车。按 T 切换领航。跟在对手车尾补充尾流，蓄满后按 Shift 获得额外加速。按 R 回正会加时 1.5 秒。','car')+'</p>'+btn('meet:rules','回到发车区','main')+'</div></article>':'';
      const old=one('.roadClub',root)?.scrollTop||0;
      root.innerHTML='<img src="'+window.GRIDS[index]+'" class="leagueBack" alt=""><section class="roadClub" style="--ink:'+ink+'"'+(rules?' inert':'')+'>'+header+'<nav>'+tabs+'</nav><section class="startMain"><div>'+poster+left+'</div><div>'+stage+stand+'</div></section>'+footer+'</section>'+info;
      let scroller=one('.roadClub',root);
      if(change)scroller.scrollTop=old;
      if(rules)one('.clubRules .main',root)?.focus({preventScroll:true})
   }
   function act(a,k){
      k=+k;
      if(a==='rules')rules=!rules;
      if(a==='tab'){index=k;selected=null}
      if(a==='level'){mode=k;selected=null}
      if(a==='leg')selected=k;
      update(true);
      if(a==='leg'&&innerWidth<678)one('.clubFoot',root).scrollIntoView({behavior:'smooth',block:'nearest'})
   }
   function key(k,repeat){
      if(rules&&(k==='esc'||k==='back')&&!repeat){act('rules');return true}
      if(rules)return false;
      if(k==='q'||k==='e'||k==='prev'||k==='next'){act('tab',(index+(k==='q'||k==='prev'?3:1))%4);return true}
      if(k==='minus'||k==='plus'){act('level',(mode+(k==='minus'?2:1))%3);return true}
      return false
   }
   update(false);
   return {act,key,tick:()=>true}
}
