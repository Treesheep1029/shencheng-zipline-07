import {$,cap,cls,html,pad,set,style,timer} from './design';
import {blossomName,chapters} from './petalbook';
import {holdTime} from './pointlaunch';
const touchNames={' ':'高跃',w:'低跃',b:'翻身',q:'抢索',a:'左岔',d:'右岔',f:'选线',t:'示范',r:'重来',v:'视角'};
const padNames={' ':'A',w:'RT + A',b:'RB',q:'LB',a:'←',d:'→',f:'X',t:'↑',r:'Y',v:'RS'};
const id=k=>'pbd'+(k===' '?'high':k);
const pct=v=>(100*cap(v)).toFixed(2)+'%';
const glyph={o:'✿',l:'↓',h:'↑',b:'✧'};
export function petalControls(btn){
   return '<div id="petalPad">'+Object.entries(touchNames).map(([k,v])=>btn(k,v,id(k).slice(1))).join('')+'</div>'
}
const chip='<svg viewBox="-32 -32 64 64" aria-hidden="true">'+
   Array.from({length:6},(_,i)=>'<path fill="currentColor" transform="rotate('+i*60+')" d="M0-6 C-10-13-13-20-5-28 L0-25 L5-28 C13-20 10-13 0-6 Z"/>').join('')+
   '<circle r="3.8" fill="currentColor"/></svg>';
function tape(s){
   return Array.from(s.v.pattern,(v,i)=>{
      const r=s.marks[i],hot=s.k===i+1;
      const state=r?.hit?r.hot?'gold':'hit':r?.time?'fade':hot?'live':'';
      return '<span class="'+state+(s.v.branches.some(([k])=>k===i+2)?' fork':'')+'">'+glyph[v]+'</span>'
   }).join('')
}
export function petalHUD(g){
   const el=$('petalHud');
   el.innerHTML='<header class="bdPlate"><div class="bdFold">'+chip+'<b id="bdNo"></b></div>'+
     '<div class="bdName"><span id="bdPetal"></span><b id="bdName"></b></div>'+
     '<div class="bdPlace"><strong id="bdRank"></strong><i> / 2</i></div>'+
     '<div class="bdCount"><strong id="bdMagnolia"></strong><b id="bdLeaves"></b><b id="bdGold"></b></div></header>'+
     '<div class="bdSlide"><div id="bdPace"><b></b><u></u><i></i></div><label id="bdLag"></label><time id="bdWatch"></time><div id="bdTape"></div></div>'+
     '<div class="bdSpark"><strong id="bdFlash"></strong><span id="bdView"></span></div>'+
     '<section class="bdCues" id="bdCues"><section id="bdSwitch"><b></b><i></i><b></b></section>'+
       '<div class="bdFace"><div class="bdSeal">'+chip+'<i id="bdNum"></i></div>'+
       '<div class="bdAction"><div><kbd id="bdHot"></kbd><b id="bdVerb"></b><em id="bdNext"></em></div>'+
       '<div id="bdTime"><u></u><b></b><i></i></div>'+
       '<span id="bdSub"></span></div></div>'+
       '</section><div id="bdBottom"></div><strong id="bdAssist"></strong>';
   const cue=$('bdCues'),line=$('bdTime'),pace=$('bdPace'),fork=$('bdSwitch'),lbl=$('bdSub');
   const button=$('bdHot'),flash=$('bdFlash'),meter=$('bdTape'),aid=$('bdAssist');
   const doc=document.body;
   function mobile(s,current,ready,extra,on){
      set(id('t'),s.assist?'接手':'示范');
      set(id('q'),ready?'出发':'抢索');
      let pad=$('petalPad');
      cls(pad,'now',on);
      for(let k of Object.keys(touchNames)){
         const a=$(id(k)),lane=k==='a'||k==='d';
         a.hidden=lane&&!extra;
         cls(a,'on',current===k&&!s.assist);
         if(lane&&extra){
            const m=k==='a'?-1:1;
            const pink=s.path[s.k+1].extra.dir===m;
            cls(a,'chosen',s.choice===m);cls(a,'pink',pink);
            set(a,(m<0?'←':'')+(pink?'花笺':'主路')+(m>0?'→':''))
         }
      }
   }
   return function draw(){
      const s=g.d.step?.petal;
      if(el.hidden===!!s){
         el.hidden=!s;cls(doc,'inBloom',s)
      }
      if(!s)return;
      const v=s.v,N=v.count,stage=chapters[v.chapter],o=g.p.pounce;
      const hot=g.controls().pad,touch=g.book.save.settings.touch&&!hot,auto=s.assist;
      const pre=s.phase==='ready',zip=s.phase==='zip',end=s.phase==='end',last=s.endpoint&&!pre;
      const air=s.phase==='fly'||s.phase==='next',roll=s.type==='b',low=s.type==='l';
      const locked=zip&&o?.loaded;
      const extra=zip&&s.alternate&&!s.locked;
      const label=k=>touch?(pre&&k==='q'?'出发':touchNames[k]):hot?padNames[k]:k===' '?'空格':k==='w'?'W + 空格':k.toUpperCase();
      const tip=(k,msg)=>'<kbd>'+label(k)+'</kbd>'+msg;
      if(el.dataset.no!==v.id){
         style(el,'season',v.tone);el.dataset.no=v.id;
         set('bdNo',pad(v.index+1));
         set('bdName',v.name);set('bdPetal','花信赛  /  '+stage[0]+'  /  '+v.flower)
      }
      const n=s.other?.progress||0,mark=end?N+1:s.mark;
      const lead=pre?0:end?s.wins?1:2:mark+.002>=n?1:2;
      set('bdRank',pre?'–':lead);cls(el,'leading',lead===1);
      set('bdMagnolia','花心  '+pad(s.hits)+' / '+pad(N));set('bdGold',s.row>1?s.row+' 连金':'金弧  '+pad(s.gold));
      const branches=v.branches.length;
      $('bdLeaves').hidden=!branches;
      set('bdLeaves',branches?'笺  '+s.letters+' / '+branches:'');
      set('bdWatch',timer(end?s.arrival:s.t)+' s');
      style(pace,'me',pct(mark/(N+1)));style(pace,'rival',pct(n/(N+1)));
      const slip=s.delta,delta=(slip<=0?'领先 ':'落后 ')+Math.abs(slip).toFixed(2)+' s';
      const peer=s.role?'阿七':'白露';
      set('bdLag',pre?'对手  ·  '+peer:s.splits.length?(end?'':'上个落点  ')+delta:'并肩出发');
      cls($('bdLag'),'up',slip<=0);
      let key='',verb='',sub='',next='',gold=false,red=false,now=false,t=-1;
      let a=1,b=1,c=1;
      const show=(x,m=1,n=1,z=1)=>{t=x;a=m;b=n;c=z};
      let after=blossomName(v.pattern[s.k]);
      if(pre){
         key='q';verb='出发';gold=now=true;
         sub='自动挂索，等白线进入金色再按'+(touch?'':' ')+label(v.pattern[0]==='l'?'w':' ');
         next='首跳  '+after
      }else if(end){
         verb=s.wins?'率先冲线':'顺利完赛';gold=s.wins;sub=delta+'   ·   '+s.best+' 连金弧';
         next=s.hits===N?'花心全收':'花心 '+s.hits+' / '+N
      }else if(last){
         verb='冲过终点';sub='收好花笺，准备落地';next='最后一索';
         if(o)show(1-o.remaining/o.span,.962,1)
      }else if(zip){
         next='下朵  '+after;
         const late=s.late,active=o&&o.remaining<=o.window;
         const perfect=o&&o.remaining<=o.gold&&o.remaining>=-.072;
         if(o){
            const w=Math.min(o.span,1.139)+holdTime;
            const pc=x=>1-(x+holdTime)/w;
            show(Math.max(0,pc(o.remaining)),pc(o.window),pc(o.gold),pc(-.072))
         }
         if(locked){
            verb=o.perfect?'金弧起跳':'点跃起跳';
            if(roll&&!s.roll&&!s.cut){key='b';verb='按下翻身';now=true}
            gold=o.perfect||roll;
            sub=s.roll?'翻身已就绪':s.cut?'准备抢索':roll?'起跳后翻身，摘下星花':'空中按 '+label('q')+'，提前接下一索';
            t=-1
         }else{
            key=low?'w':' ';gold=perfect;red=late;now=perfect||late;
            verb=late?'继续起跳':roll?'翻花起跳':low?'低跃':s.type==='o'?'点跃':'高跃';
            if(late)sub='已错过这朵花，按一下继续比赛';
            else if(perfect)sub=roll?'现在起跳，再按 '+label('b')+' 翻身':'金弧  ·  现在按！';
            else if(active)sub=o.remaining<-.072?'最后机会，按一下起跳':'可以起跳，等金色加速';
            else if(extra)sub='先选岔路，选粉色拿花笺';
            else if(roll)sub='先起跳，空中按 '+label('b')+' 翻身';
            else if(s.type==='h'&&!touch)sub='松开前进键，等白线进金色';
            else sub='等白线进入金色时起跳'
         }
      }else if(air){
         next='下朵  '+after;
         if(roll&&!s.flipped&&!s.cut&&!s.roll&&s.air<=.393){
            key='b';verb='空中翻身';sub='现在按，穿过星花';gold=now=true;
            show(s.air/.393,0,0,1)
         }else if(s.flipped||s.roll){
            verb='翻身穿花';gold=true;sub='落地前会自动接索'
         }else if(!s.cut&&!roll){
            key='q';verb='抢索';sub='可选  ·  提前抓住下一根索';now=true;
            show(s.air/.743,0,0,1)
         }else{
            verb=s.cut?'抢索加速':'准备接索';sub='下一跳  ·  '+after;gold=s.cut
         }
      }
      if(extra){
         const direction=s.path[s.k+1].extra.dir;
         for(let sign of [-1,1]){
            const side=fork.children[sign===1?2:0];
            const letter=direction===sign;
            set(side,label(sign===1?'d':'a')+'  '+(letter?'花笺':'主路'));cls(side,'lit',sign===s.choice);cls(side,'letter',letter)
         }
      }
      fork.hidden=!extra||touch;
      cue.className='bdCues'+(gold?' gold':red?' miss':'')+(now?' hit':'')+(pre?' pre':'');
      set('bdNum',pre?stage[0]:end||last?'终':pad(s.k));
      button.hidden=!key||touch&&label(key)===verb;set(button,key?label(key):'');
      set('bdVerb',verb);set(lbl,sub);set('bdNext',next);
      line.hidden=t<0;
      if(t>=0){style(line,'x',pct(t));style(line,'a',pct(a));style(line,'b',pct(b));style(line,'c',pct(c))}
      html(meter,tape(s));meter.hidden=innerHeight<440&&innerWidth<616;
      flash.hidden=!(s.flash>0)||end;
      if(!flash.hidden){set(flash,s.note);cls(flash,'gold',s.tint)}
      const cam=$('bdView');cam.hidden=!s.peek;set(cam,['追花','高位','贴身'][s.view]+' 视角');
      aid.hidden=!auto&&!g.d.run?.assist;
      if(!aid.hidden)set(aid,(auto?'示范中  '+(touch?'点接手':label('t')+' 接手'):'本场已用示范')+'  /  最高铜牌');
      const guide=$('bdBottom');guide.hidden=touch||!g.book.save.settings.captions||end;
      if(!guide.hidden)html(guide,tip(' ','高跃')+tip('w','低跃')+tip('b','翻身')+tip('q','抢索')+
        (branches?tip('a','')+tip('d','岔路'):'')+tip('v','视角')+tip('t',auto?'接手':'示范')+tip('r','重来')+tip('f','选线'));
      if(g.book.save.settings.touch)mobile(s,key,pre,extra,now)
   }
}
