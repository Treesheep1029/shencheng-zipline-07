import * as T from 'three';
import {$,one,set,html,icon,action,pad} from './design';
import {skyBlocks,skyDistance} from './yunLayout';
import {minutesFor} from './yunBook';
import {shoalHud} from './shoalHud';
import {windState} from './yunWind';
import {carriage} from './yunSeat';
import {gripHint} from './wallhud';
const {round,max,min}=Math;
export function skyClock(n){
   let ms=round(n);
   return pad(Math.floor(ms/60000))+':'+pad(Math.floor(ms/1000)%60)+'.'+pad(Math.floor(ms/10)%100)
}
export const cloudBtn=(k,title,style='')=>action('cloud07:'+k,title,style);
export function cloudHud(g){
   const wrap=document.createElement('div');
   wrap.id='yunHud';$('hud').appendChild(wrap);
   wrap.innerHTML=cloudBtn('skip','<div class="yIntroTitle"><em>申城　 ·　 00:07</em><b>云海里</b><small>第 八 站　 /　 丢 失 的 七 分 钟</small></div><i>跳过 '+icon('right')+'</i>','yApproach')+
      '<section class="yTrack">'+cloudBtn('m','<i class="yNº"></i><span class="yStop"><strong></strong><small></small></span>'+icon('right'),'yBadge')+
      '<div class="yRoute">'+skyBlocks.map(b=>'<i>'+pad(b.i+1)+'</i>').join('')+'</div><div class="yStages" hidden>'+'<i></i>'.repeat(16)+'</div><p></p></section>'+
      '<div class="yWhisper" hidden><strong></strong><span></span></div><div class="yHint"></div><nav class="yLinks"></nav>'+
      cloudBtn('b','<div class="ybAir"><span></span><b></b><strong></strong></div><div class="ybZone"><i></i><em></em></div>','ybTurn')+
      '<div class="yBolt">'+icon('wing')+'<span></span></div><div class="yCenter"></div><div class="ySub"></div><div class="yCatch" hidden></div>';
   const el=q=>one(q,wrap);
   let vec=new T.Vector3(),view=el('.yBolt'),mode='';
   const box=el('.yWhisper'),train=el('.yCatch');
   const stages=el('.yStages'),line=el('.yRoute');
   const bar=el('.ybTurn'),score=el('.ybAir span'),lead=el('.ybAir b'),hint=el('.ybAir strong'),edge=el('.ybZone i'),post=el('.ybZone em');
   const intro=el('.yApproach');
   const fields=['.yNº','.yStop strong','.yStop small','.yTrack p','.yHint','.yCenter','.ySub'].map(el),btn=el('.yLinks'),stops=el('.yRoute').children;
   const fish=shoalHud(g,wrap,skyClock);
   function draw(s,v,q){
      wrap.hidden=false;
      if(s.tide){
         if(mode!=='tide')document.body.classList.remove('yunIntro','yunLaps','yunAboard');
         fish(s.tide,v.tide,mode!=='tide');mode='tide';return
      }
      let approach=s.intro;
      intro.hidden=!approach;
      document.body.classList.toggle('yunIntro',!!approach);
      if(approach){
        let u=approach.t/approach.span;
        intro.style.setProperty('--progress',u);
        intro.style.setProperty('--alpha',min(1,u*12,max(0,(.714-u)*5.274)));
        return
      }
      const o=s.region.line.s,i=s.at,ride=s.aboard,loop=s.challenge,p=g.p;
      const held=g.controls()?.pad,touch=g.book.save.settings.touch&&!held;
      let on=p.board===s.region.line.roof;
      let name=skyBlocks[i].name,range=q?skyDistance(p,q):1e7,near=range<4.133;
      let txt='找回 '+minutesFor(v)+' / 7　·　邮戳 '+v.stamps.length+'/16';
      let target=q?(q.kind==='find'&&s.target!==i?skyBlocks[s.target].name+'　·　':'')+q.name:'自由探索　·　选择下一站';
      const m=[held,touch,near,!!ride,!!s.lift,!!loop,on,s.free,q?.kind,v.finds[s.target],!!ride?.chat,!!p.wallGrip,!!p.air,!!p.gliding].join(':');
      if(mode!==m){
          mode=m;
          const button=(key,action,txt)=>cloudBtn(action,(touch?'':'<b>'+key+'</b>')+txt);
          let help=held?'←':'T',f=held?'X':'F',l=held?'→':'X',map=held?'查看':'M';
          document.body.classList.toggle('yunAboard',!!ride);
          document.body.classList.toggle('yunLaps',!!loop);
          const talk=button(held?'RB':'B','b',ride?.chat?'收起闲话':'车厢闲话');
          const quick=ride?talk+button('','m','手册'):loop?button('','m','手册'):s.lift?button('','m','手册'):button('','x',on?'进车厢':'乘电车')+button('','m','手册');
          html(btn,touch?quick:ride?button(held?'RS':'V','v','换视角')+button(f,'f','下车铃')+button(held?'Y':'E','e','跃出')+talk:
            s.lift?button(help,'t','接管')+button(map,'m','手册'):
            loop?button(held?'↑':'G','g','对准')+button(held?'→':'R','r','回上门')+button(map,'m','手册'):
            (near&&q?.kind==='find'?button(f,'f','查看线索'):button(help,'t',q?'领航':'选站'))+
            button(l,'x',on?'进车厢':'乘电车')+button(map,'m','手册'));
          if(touch)phone(g,ride,s,near)
      }
      const chat=ride?.chat;
      box.hidden=!chat;
      if(chat){
         const [who,text]=carriage[chat.stop][chat.j];
         set(box.firstChild,who?'白露':'阿七');set(box.lastChild,text)
      }
      if(ride){
         let eta=o.wait>0?o.wait:o.leg.duration-o.ride;
         name=o.wait>0?o.leg.b.name:'开往 '+o.leg.next.name;
         txt=(o.wait>0?'停靠中':'下一站')+'　'+Math.ceil(eta)+' 秒';
         target=ride.exit?'下一站下车　·　'+o.leg.next.name:ride.auto?'自动下车　·　'+skyBlocks[s.target].name:'环线乘车　·　拉铃下车'
      }
      bar.hidden=!loop||loop.ready>0;
      stages.hidden=!loop;line.hidden=!!loop;
      let casting=null;
      if(loop){
         for(let j=0;j<stages.children.length;j++){
            let c=j===loop.index?'next':j<loop.index?(loop.marks[j]?'gold':'passed'):'';
            if(stages.children[j].className!==c)stages.children[j].className=c
         }
         name='十六道风门';txt='乘风 '+loop.perfect+' / 16　'+skyClock(loop.t*1000);
         target=(touch?'对准  ·  收索':held?'↑ 对准　LB 收索':'G 对准　Q 收索')+'　'+pad(loop.index+1)+' / 16';
         if(!bar.hidden){
            casting=windState(g,s);
            let key=touch?'':held?'RB  ':'B  ';
            set(score,'连击　'+pad(loop.chain));
            set(lead,casting?casting.armed?'已蓄力':casting.hot?'现在！':'准备':loop.flash?'乘风 × '+loop.chain:p.air?'接下一门':'对准风门');
            set(hint,key+'乘风');
            bar.classList.toggle('ready',!!casting?.hot);
            bar.classList.toggle('hit',!!casting?.armed||!casting&&!!loop.flash);
            bar.setAttribute('data-wind',casting?casting.armed?'hit':casting.hot?'hot':'wait':'free');
            edge.style.left=100*(casting?.edge??.73)+'%';
            post.style.left=100*(casting?.part??.004)+'%'
         }
      }
      set(fields[0],pad((loop?loop.index:ride?o.i:i)+1));set(fields[1],name);set(fields[2],txt);set(fields[3],target);
      fields[4].hidden=!!chat||s.flash<=0||!!loop&&!s.tip.includes('回到');if(s.flash>0)set(fields[4],s.tip);
      for(let j=0;j<8;j++){
         let c=(j===i?'here ':'')+(j===s.target&&!s.free?'next ':'')+(j===7?v.ends.length?'lit':'':v.decisions[j]<0?'':v.decisions[j]===1?'post':'lit');
         if(stops[j].className!==c)stops[j].className=c
      }
      fields[5].hidden=!loop||loop.ready<=0;
      if(!fields[5].hidden)set(fields[5],loop.ready>.884?'预备':'飞！');
      const small=ride||s.lift||loop||s.flash>0||(p.wallGrip?!g.book.save.settings.captions:!q||near||touch);
      fields[6].hidden=!!small;
      if(!small)set(fields[6],p.wallGrip?gripHint(touch,held):held?'按住 A 摆荡　·　LB 收索　·　↑ 对准目标':p.hooked?'松开左键飞出　·　空格弹射':'按住左键摆荡　·　Q 收索　·　G 对准目标');
      // The same line-of-sight check drives both the prompt and the cast.
      const roof=g.yun.skyLink();
      let tx=0,ty=0;
      train.hidden=true;
      if(roof){
          vec.set(roof.x,roof.y+1.408,roof.z).project(g.cam);
          tx=.5+.5*vec.x;ty=.5-.5*vec.y;
          if(vec.z<1&&tx>.156&&tx<.844&&ty>.151&&ty<.762){
             train.hidden=false;
             if(tx<.381)ty=max(ty,innerHeight<495?.423:.389);
             train.style.left=100*tx+'%';train.style.top=100*ty+'%';
             set(train,(touch?'收索':held?'LB':'Q')+'  ·  上车顶')
          }
      }
      view.hidden=!q||!!ride;
      if(!view.hidden){
         vec.set(q.x,q.y+(q.air?1:2.29),q.z).project(g.cam);
         let back=vec.z>1,x=.5+vec.x*.5,y=.5-.5*vec.y;
         if(back){x=x>.5?.061:.939;y=.51}
         let pin=x<.09||x>.91||back;
         let bound=innerWidth<511?.128:.082;
         x=max(bound,min(1-bound,x));y=max(.137,min(.786,y));
         const compact=innerWidth<=850||innerHeight<=548;
         const inset=compact?innerHeight<=490&&innerWidth>=620?149:196:Math.min(19,Math.max(12,innerWidth*.011))*18.8;
         if(x*innerWidth<(compact?248:innerWidth*.243+46))y=max(y,min(.623,inset/innerHeight));
         if(!train.hidden&&Math.abs(x-tx)*innerWidth<104&&Math.abs(y-ty)*innerHeight<51)y+=y<.56?57/innerHeight:-57/innerHeight;
         view.classList.toggle('edge',pin);view.style.left=(100*x)+'%';view.style.top=(100*y)+'%';
         set(view.lastChild,(pin?(x>.5?'› ':'‹ '):'')+(near&&!loop&&!s.lift?'查看':round(range)+' m'))
      }
   }
   function hide(){mode='';document.body.classList.remove('yunAboard','yunLaps','yunIntro');wrap.hidden=true}
   return {draw,hide}
}
function phone(g,ride,s,near){
   for(let id of ['pf','pg','pt','pe','pq','pr','pv'])$(id).hidden=false;
   for(let id of ['pb','pe','pc','pq']){
      $(id).classList.add('flight');$(id).classList.remove('hotCurve')
   }
   set(one('#pv span'),'镜头');set('ps','减速');set('pw','前进');set('pshift','冲刺');
   set('pspace',ride?'跃出':'飞索');set('pc','俯冲');set('pe',ride?'跃出':g.p.gliding?'收翼':g.p.air?'展翼':'跳跃');
   if(g.p.wallGrip){set('pw','上行');set('ps','下行');set('pe','反蹬');set('pc','离墙');set('pshift','墙跑')}
   set('pq',ride?'车顶':'收索');set('pb',s.challenge?'乘风':'翻滚');set('pf',s.challenge?'对准':ride?'下车':near?'查看':'互动');
   set(one('#pr span'),s.challenge?'回门':'回站');set(one('#pt span'),ride?'到站':s.lift?'接管':s.challenge?'对准':'领航');set(one('#pg span'),ride?'选站':'对准')
}
