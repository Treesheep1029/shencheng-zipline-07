import {lessons,nextLesson,cleared,topCount} from './lessons';
import {binding} from './trainer';
import {pad,one,action,cls,face,icon,html,set,all} from './design';

const button=(id,label,c='',attrs='')=>action('class07:'+id,label,c,attrs);
const medalName=['','铜牌','银牌','金牌'];
const blue=[' ',' ','q','e','b','1','1','4','e','1'];
const getMedal=k=>'<span class="lsMedal lv'+k+'">'+icon(k?'star':'wing')+'</span>';
const tag=v=>'<small>'+v+'</small>';
const keys=['',' × 2','','  →  冲刺',' × 2','','  →  反蹬','','  →  俯冲','  →  连招'];
export function school(g,api,data){
  let node=api.layer,b=g.book,save=b.save;
  let results=data.result||null;
  let current=data.i??g.d.step?.drill?.i??nextLesson(save);
  let graduated=cleared(save)===lessons.length;
  const meter=()=>'<div class="lsRatio"><strong>'+pad(cleared(save))+'</strong> / 10'+icon('trophy')+'<b>'+pad(topCount(save))+'</b></div>';
  const mark=()=>button('exit',icon('close'),'lsExit','aria-label="返回"');
  function row(l){
     let medal=save.lessons[l.i];
     return button('pick:'+l.i,tag(pad(l.i+1))+'<strong>'+l.name+'</strong>'+getMedal(medal),'lsOption','aria-label="'+l.name+(medal?' '+medalName[medal]:'')+'"')
  }
  const slow=()=>button('rate','<i></i>时机慢放','lsRate'+(save.guideSlow?' enabled':''),'role="switch" aria-checked="'+save.guideSlow+'"');
  const tip=()=>save.settings.touch?'点选课程，开始试飞':g.controls().pad?'方向键　选课　　A　练习　　X　示范':'方向键　选课　　 回车　练习　　 T　示范';
  function packet(){
     node.innerHTML='<img class="lsBg" alt=""><section class="lsPage">'+
       '<header class="lsHeader">'+icon('wing')+'<div><small>SHANGHAI　 /　 07</small><h1>飞索课</h1></div>'+
       '<div class="lsPrize">'+icon('trophy')+'<span>毕业奖励<b>飞翼 · 蓝闪蝶</b></span></div>'+meter()+mark()+'</header>'+
       '<main class="lsBody"><article class="lsFocus"><div class="lsPhoto"><img alt="" draggable="false"><div class="lsTicket"></div><div class="lsPlace"></div></div>'+
       '<section class="lsCaption"></section></article>'+
       '<div class="lsAside"><div class="lsRail"><h3>我的课表</h3>'+slow()+'</div>'+
       '<nav class="lsGrid">'+lessons.map(row).join('')+'</nav>'+
       '<div class="lsCommands">'+button('demo',icon('play')+'看示范','lsWatch')+button('go','开始练习'+icon('arrow'),'lsGo')+'</div></div></main>'+
       '<footer class="lsFoot"><span>'+tip()+'</span><span>'+button('fly','自由试飞 '+icon('right'),'lsLink')+
         (graduated?button('wear',icon('wing')+(save.theme===21?'蓝闪蝶已穿戴':'穿上蓝闪蝶'),'lsWear'):'')+'</span></footer></section>';
     detail()
  }
  function detail(){
     const l=lessons[current],a=window.CLASSART[current];
     data.i=current;
     one('.lsPhoto img',node).src=a;one('.lsBg',node).src=a;
     set(one('.lsTicket',node),'LESSON   '+pad(current+1));
     html(one('.lsPlace',node),icon('location')+l.place);
     all('.lsOption',node).forEach((u,i)=>{cls(u,'lsChosen',i===current);u.setAttribute('aria-pressed',String(i===current))});
     const mode=binding(g,blue[current]);
     const cap=one('.lsCaption',node);
     cap.innerHTML='<div class="lsTitle"><h2>'+l.name+'</h2><b>'+mode+keys[current]+'</b></div>'+
      '<div class="lsLead">'+face(1)+'<p>'+l.tip+'</p></div>'+
      '<div class="lsGoals"><span>'+icon('check')+l.goal+'</span><span>'+icon('trophy')+l.gold+'</span></div>';
     if(!save.settings.soften&&cap.animate)cap.animate([{opacity:.45,transform:'translateX(-4px)'},{opacity:1,transform:'translateX(0)'}],{duration:156,easing:'ease-out'});
  }
  function finish(){
     const r=results,rank=medalName[r.medal],l=lessons[current],first=r.best===0;
     let last=current===lessons.length-1&&graduated;
     let msg=graduated&&first?'十课完成，你的蓝闪蝶飞翼已送到工坊。':r.medal===3?'完美掌握。'+(last?'整个申城都是你的练习场。':'记住刚才那个瞬间。'):'金牌目标　'+l.gold;
     node.innerHTML='<img class="lsBg" alt=""><section class="lsFinish">'+
       '<header>'+icon('wing')+' 飞索课　/　'+pad(current+1)+'<span>'+l.name+'</span>'+mark()+'</header>'+
       '<section class="lsSeal">'+getMedal(r.medal)+'<div><small>'+(r.medal>r.best?first?'首次完成':'刷新纪录':'练习完成')+'</small><h1>'+rank+'</h1></div>'+
       '<span>'+r.detail+(r.reward?'<b>+'+r.reward+' 金币</b>':'')+'</span></section>'+
       '<div class="lsSay">'+face(1)+'<p>'+msg+'</p></div>'+
       '<div class="lsEndActions">'+button('again',icon('repeat')+' 再试一次','lsWatch')+
          button('next',last?'穿上蓝闪蝶试飞'+icon('wing'):'下一课'+icon('arrow'),'lsGo')+'</div>'+
       '<footer>'+button('list',icon('book')+' 看课表','lsLink')+meter()+button('fly','自由试飞 '+icon('right'),'lsLink')+'</footer></section>';
     one('.lsBg',node).src=window.CLASSART[current]
  }
  function begin(i=current,demo=false){
     if(!lessons[i])return;
     const fn=()=>g.d.study(i,demo);
     if(g.d.step?.drill){api.close();fn()}else api.go(fn)
  }
  function select(i){current=(i+10)%10;detail()}
  function wear(){
     if(!graduated||!save.themes.includes(21))return;
     save.theme=21;g.fly.pickTheme(21);b.persist()
  }
  function act(k,v){
     if(k==='exit'){
        if(results||g.d.step?.drill&&g.d.run.pending)act('fly');
        else api.back();
        return
     }
     if(k==='rate'){
        save.guideSlow=!save.guideSlow;b.persist();
        one('.lsRate',node).outerHTML=slow();return
     }
     if(k==='pick'){if(current!==+v)select(+v);else begin();return}
     if(k==='demo'||k==='go'||k==='again'){begin(current,k==='demo');return}
     if(k==='next'){
        if(current===9&&graduated){wear();act('fly');return}
        begin(current<9?current+1:nextLesson(save));return
     }
     if(k==='wear'){wear();act('fly');return}
     if(k==='fly'){
        const fn=()=>g.d.openWorld('roof');
        if(g.d.step?.drill){api.close();fn()}else api.go(fn);
        return
     }
     if(k==='list'){results=data.result=null;packet()}
  }
  function key(k,repeat){
     if(k==='esc'||k==='back'||k==='school'){if(!repeat)act('exit');return true}
     if(!results&&['w','s','a','d','prev','next'].includes(k)){
        const cols=getComputedStyle(one('.lsGrid',node)).gridTemplateColumns.split(' ').length;
        select(current+(k==='w'?-cols:k==='s'?cols:k==='a'||k==='prev'?-1:1));return true
     }
     if(repeat)return true;
     if(k==='enter'||k===' '){
        let el=document.activeElement;
        if(el?.matches('button:focus-visible')&&node.contains(el)&&!el.matches('.lsOption'))el.click();
        else act(results?'next':'go');
        return true
     }
     if(k==='t'||k==='f'){act(results?'list':'demo');return true}
     if(k==='r'){act('again');return true}
     if(k==='v'&&!results){act('rate');return true}
     return false
  }
  if(results)finish();else packet();
  return {act,key,tick:()=>false,get index(){return current}}
}

export function lessonHud(g){
   const host=document.getElementById('lsHud');
   const touchId={' ':'pspace',q:'pq',b:'pb',shift:'pshift',e:'pe',c:'pc','1':'pbow','4':'pv',kick:'pe'};
   let prev=null,hot=null,refs,step=-1,mode='',rate=false;
   function show(s){
      let touch=g.book.save.settings.touch,padMode=g.controls().pad;
      const control=(k,what)=>'<b><kbd>'+binding(g,k)+'</kbd>'+what+'</b>';
      const extra=control('t',s.demo?'接手':'看示范')+(padMode?'':control('r','重试'))+control('f','选课');
      host.innerHTML='<aside class="lsBadge"><header>'+icon('wing')+'飞索课　'+pad(s.i+1)+' / 10</header>'+
          '<div><strong>'+s.v.name+'</strong><i>'+(s.demo?'演示中':g.book.save.guideSlow?'时机慢放':'标准')+'</i></div>'+
          '<p>'+s.chain+'</p><div class="lsMarks">'+'<i></i>'.repeat(s.count)+'</div></aside>'+
          '<section class="lsLive"><div class="lsCard">'+face(1)+'<div><section><em></em><kbd></kbd></section>'+
          '<b></b></div><i class="lsMeter"><span></span></i></div></section>'+
          (touch?'':'<aside class="lsHints">'+extra+'</aside>');
      mode=touch?'hand':padMode?'pad':'keys';
      refs={key:one('.lsLive kbd'),word:one('.lsLive em'),hint:one('.lsLive b'),meter:one('.lsMeter span'),steps:all('.lsMarks i')};
      step=-1
   }
   return ()=>{
      const s=g.d?.step?.drill;
      if(!s&&!prev)return;
      const use=g.book.save.settings.touch?'hand':g.controls().pad?'pad':'keys';
      if(prev!==s||mode!==use||rate!==g.book.save.guideSlow){
        rate=g.book.save.guideSlow;
        if(hot)hot.classList.remove('lsPress','lsHit');
        hot=null;prev=s;
        cls(document.body,'lsTraining',!!s);host.hidden=!s;
        if(!s)return;
        show(s)
      }
      let c=s.cue;if(!c)return;
      cls(host,'lsGold',c.gold);cls(host,'lsMiss',!!s.error);cls(host,'lsAuto',s.demo);
      set(refs.word,c.verb);set(refs.hint,c.line);
      refs.key.hidden=!c.k;
      if(c.k)set(refs.key,binding(g,c.k));
      refs.meter.style.transform='scaleX('+c.part.toFixed(3)+')';
      let next=use==='hand'&&!s.demo&&c.k?document.getElementById(touchId[c.k]):null;
      if(hot&&hot!==next)hot.classList.remove('lsPress','lsHit');
      hot=next;
      if(hot){cls(hot,'lsPress',true);cls(hot,'lsHit',c.gold)}
      if(step!==s.stage){
         step=s.stage;refs.steps.forEach((l,i)=>{cls(l,'passed',i<step);cls(l,'now',i===step)})
      }
   }
}
