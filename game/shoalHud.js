import {$,one,set,html,action,icon,pad} from './design';
import {arcBounds,schools} from './shoalPath';
const {min}=Math;
const btn=(k,body,cl='')=>action('cloud07:'+k,body,cl);
function configure(){
   for(let id of ['pf','pg','pt','pe','pq','pr','pv','pspace'])$(id).hidden=false;
   for(let id of ['pe','pq']){
      $(id).classList.add('flight');$(id).classList.remove('hotCurve')
   }
   set(one('#pv span'),'镜头');set('pspace','飞索');set('pe','离开');set('pq','追索');set('pf','手册');
   set(one('#pr span'),'回跳');set(one('#pg span'),'对正');set(one('#pt span'),'观光')
}
export function shoalHud(g,wrap,clock){
   let box=document.createElement('div');
   box.className='yTide';wrap.appendChild(box);
   box.innerHTML=btn('m','<div><em></em><strong></strong>'+icon('right')+'</div><div class="shJumps">'+'<i></i>'.repeat(8)+'</div><div class="shScore"><b></b><span></span></div>','shTop')+
     '<nav class="shBtns"></nav><div class="shFlag"><strong></strong><span></span></div>'+
     '<div class="shLine"><div class="shTip"><span></span><strong></strong><span></span></div><div class="shGauge"><div></div><i></i><em></em></div></div>';
   const e=s=>one(s,box);
   const label=e('.shTop em'),goal=e('.shTop strong'),score=e('.shScore b'),count=e('.shScore span'),steps=e('.shJumps').children;
   const buttons=e('.shBtns'),tip=e('.shTip'),lead=e('.shTip strong'),labelL=tip.firstChild,labelR=tip.lastChild;
   const medal=e('.shFlag'),quote=medal.firstChild,records=medal.lastChild,timing=e('.shLine'),scale=e('.shGauge i'),meter=e('.shGauge em');
   const bounds=e('.shGauge div');
   bounds.style.left=(100*arcBounds[0]/arcBounds[2])+'%';bounds.style.width=(100*(arcBounds[1]-arcBounds[0])/arcBounds[2])+'%';
   let old='';
   return (r,v,refresh)=>{
      if(!r.q||r.done)return;
      const hand=g.controls()?.pad,touch=g.book.save.settings.touch&&!hand,cl=[hand,touch,r.auto].join(' ');
      const rest=r.phase==='rest',swing=r.phase==='swing',fast=r.phase==='fast';
      if(refresh||cl!==old){
          old=cl;
          let tag=(key,code,title)=>btn(key,'<b>'+code+'</b>'+title);
          html(buttons,touch?'':tag('v',hand?'RS':'V','镜头')+tag('t',hand?'←':'T',r.auto?'接管':'观光')+tag('r',hand?'→':'R','回跳')+tag('e',hand?'Y':'E','离开'));
          if(touch)configure()
      }
      if(touch)set(one('#pt span'),r.auto?'接管':'观光');
      box.dataset.phase=r.phase;box.dataset.hot=r.hot?'1':'0';
      const remaining=r.marks.length;
      set(label,'灯鲤渡　'+(r.way>0?'上行':'下行'));
      set(goal,pad(remaining+1)+'　'+schools[r.next].name);
      set(score,clock(1000*r.clock));
      set(count,'金弧 '+r.points.perfect+'　 鳞 '+v.scales.length+'/16');
      for(let [i,q] of Array.from(steps).entries()){
         let code=i===remaining?'now':i>remaining?'':r.marks[i]===-1?'zip':r.marks[i]===0?'late':r.marks[i]===1?'gold':'exact';
         if(q.className!==code)q.className=code
      }
      const got=r.grab>0&&r.pearl!==-1,show=r.flash>0||got;
      medal.hidden=!show;
      if(show){
         set(quote,r.flash>0?r.word:v.scales.length===16?'十六鳞集齐':'穿过鱼鳞');
         set(records,got?'◆　'+v.scales.length+' / 16':r.points.combo>1?r.points.combo+' 连跳':'');
         medal.classList.toggle('good',r.grade>0||got)
      }
      const missing=j=>!v.scales.includes(r.leg*2+(r.way>0?j:1-j));
      const choice=(side,str)=>{
         let filled=missing(side),s=(touch?'':hand?side?'→ ':'← ':side?'D ':'A ')+(side?'右':'左')+(filled?' ◆':' ✓');
         set(str,s);str.classList.toggle('active',side?r.lean>.31:r.lean<-.31)
      };
      choice(0,labelL);choice(1,labelR);
      const frac=swing?r.elapsed/r.q.span:0;
      let hold=touch?'飞索':hand?'A':'空格',zip=touch?'追索':hand?'LB':'Q';
      let text=rest?r.auto?'观光中　·　即将追索':'按住'+hold+'　金色松手':
         swing?r.hot?'松手！':frac>arcBounds[1]?'可松手落脚':'继续按住'+hold:fast?'追索　·　'+schools[r.next].name:
         r.grade?'乘风　·　'+(r.points.combo+1)+' 连':'准备落脚';
      set(lead,text);
      timing.dataset.tip=rest&&!r.auto?zip+' 直达下一站':swing?'':r.auto?'自动游览':'';
      const u=min(100,100*frac/arcBounds[2]);
      meter.style.left=u+'%';scale.style.width=u+'%';
      if(touch)set('pspace',r.hot?'松手':'飞索')
   }
}
