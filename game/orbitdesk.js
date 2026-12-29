import {helixes,folios} from './orbitbook';
import {orbitWins} from './atlas';
import {medalNames} from './events';
import {icon,action,ibtn,btn,pad,one,key,cls} from './design';
import {clockText} from './sky';
const ink=['#ff8d89','#70f0d9','#ffcb6c','#bdaaff'];
const notes=['一路按住，星灯会逐一点亮。','看灯色收放绳索，准备迎接下一盏。','蓝灯收短，粉灯放长。过灯就换方向。','抢在灯前转向，用加速追上流星。'];
function necklace(e){
    let pts=e.points.slice(0,-1);
    return '<div class="orbitGlyphs">'+pts.map(p=>'<i style="--star:'+(p.key<0?'#79c5ff':p.key>0?'#ff91cd':'#68ffda')+'">'+(p.key<0?'−':p.key>0?'＋':'✦')+'</i>').join('')+'<em>'+icon('arrow')+'</em><b>'+icon('flag')+'</b></div>'
}
export function celestial(g,api,data){
   const s=g.book.save,root=api.layer,hand=s.settings.touch,padMode=g.controls()?.pad;
   let i=data.i;
   if(!helixes[i])i=Math.max(0,helixes.findIndex(e=>!s.records[e.id]));
   let drag=null;
   function refresh(){
      const e=helixes[i],v=e.volume,m=e.target,clip=s.ghosts[e.id],top=s.records[e.id],marked=s.crowns.includes(e.index);
      const wins=orbitWins(s);
      data.i=i;
      const ship=hand?'按住「环绕」':padMode?'按住 RS':'按住 4';
      let field=hand?'上推收短 · 下拉放长':padMode?'RT 收短 · LT 放长':'W 收短 · S 放长';
      root.style.setProperty('--aurora',ink[v]);
      const titles=folios.map((title,z)=>action('folio07:volume:'+z,'<i>'+pad(z+1)+'</i><span>'+title.split(' · ')[1]+'</span>',v===z?'active':'')).join('');
      let buttons=helixes.slice(v*4,v*4+4).map(item=>{
         let t=s.records[item.id],mark=s.crowns.includes(item.index);
         return action('folio07:view:'+item.i,
             '<img alt="" src="'+window.CROWNS[item.i]+'"><b>'+pad(item.i+1)+'</b>'+
             '<div><strong>'+item.name+'</strong><small>'+item.target.name+'</small></div>'+
             (t?'<em class="got m'+t.medal+'">'+icon('trophy')+' '+t.value.toFixed(2)+' s</em>':mark?'<em>'+icon('check')+' 已留印</em>':'<em>'+icon('arrow')+'</em>'),
             'ringChoice'+(i===item.i?' selected':''),'aria-pressed="'+(i===item.i)+'"')
      }).join('');
      let stamps=helixes.map(k=>'<i class="'+(s.crowns.includes(k.index)?'complete':'')+(k.i===i?' current':'')+'"></i>').join('');
      const label=top?medalNames[top.medal]+'　·　'+top.value.toFixed(2)+' s':marked?'已留下印记':'等待留印';
      const awards=s.themes.includes(14)?'已解锁弦月与织星':s.crowns.length<8?'再留 '+(8-s.crowns.length)+' 枚印记解锁「弦月」':'再完成 '+(16-wins)+' 关解锁「织星」';
      const tag=clockText(m.hour);
      root.innerHTML='<main class="starFolios">'+
        '<header><div class="orTitle"><i>'+icon('star')+'</i><div><small>07　/　申城高空手札</small><h1>星轨十六景</h1></div></div>'+
        '<div class="orInk"><div><b>环楼印记　'+s.crowns.length+' / 16</b><span>'+awards+'</span></div><div>'+stamps+'</div></div>'+
        '<div class="orDone">'+icon('trophy')+'　'+wins+' / 16</div>'+ibtn('back','close','关闭手札')+'</header>'+
        '<section class="ringView"><article class="ringPicture"><img alt="'+m.name+'实机画面" src="'+window.CROWNS[i]+'">'+
        '<div class="ringMeta"><strong>'+pad(i+1)+'</strong><div><label>'+folios[v]+'</label><h2>'+e.name+'</h2></div><em>'+label+'</em></div>'+
        '<div class="ringPostal"><span>'+icon('location')+m.name+'　·　'+tag+'　·　'+Math.round(m.y)+' m</span><p>'+m.line+'</p></div>'+
        '<div class="ringArrows">'+ibtn('folio07:last','left','上一景')+ibtn('folio07:next','right','下一景')+'</div></article>'+
        '<aside class="ringDetail">'+
        '<div class="ringStats"><b>'+icon('wing')+' '+(e.dir===1?'顺时针':'逆时针')+'　'+e.length/360+' 圈</b><span>'+icon('trophy')+' 金牌 '+e.medals[0].toFixed(2)+' s</span></div>'+
        necklace(e)+'<div class="ringDirections"><strong>'+ship+'　·　'+field+'</strong><p>'+notes[v]+'金色时松手。</p></div></aside>'+
        '<footer>'+btn('play:'+e.id,'开始挑战','main')+action('folio07:flight','自由试飞','btn')+(clip?ibtn('replay:'+e.id,'repeat','回看最佳'):ibtn('event:'+e.id,'book','规则与奖励'))+'</footer></section>'+
        '<aside class="ringNav"><nav>'+titles+'</nav><div class="ringChapters">'+buttons+'</div>'+
        '<aside><span>'+icon('star')+' 长按环绕，绕满一圈留印。</span>'+action('help:air','飞索指南'+icon('arrow'))+'</aside></aside>'+
        '<footer class="ringFeet">'+(hand?'左右滑动照片切换地标':padMode?'十字键切换地标　·　LB / RB 换卷　·　A 挑战　·　X 试飞':key('a')+key('d','切换地标')+key('w')+key('s','换卷')+key('enter','挑战')+key('f','试飞')+key('esc','返回'))+'</footer></main>';
      const frame=one('.ringPicture',root);
      frame.onpointerdown=e=>{if(e.target.closest('button'))return;drag=[e.clientX,e.clientY];frame.setPointerCapture(e.pointerId)};
      frame.onpointerup=e=>{if(!drag)return;let x=e.clientX-drag[0],y=e.clientY-drag[1];drag=null;if(Math.abs(x)>34&&Math.abs(y)<Math.abs(x))act(x<0?'next':'last')};
      frame.onpointercancel=()=>{drag=null};
      cls(root,'ringOwn',marked);
      g.sound.cue(m.line,'narrator')
   }
   function act(mode,v){
      if(mode==='view')i=Number(v);
      else if(mode==='volume')i=Number(v)*4;
      else if(mode==='next')i=(i+1)%16;
      else if(mode==='last')i=(i+15)%16;
      else if(mode==='flight'){
         const id=helixes[i].id;
         api.go(()=>g.d.hoverTower(id));return
      }
      if(!helixes[i])i=0;refresh()
   }
   function onkey(k,repeat){
      if(k==='7'||k==='esc'||k==='back'){if(!repeat)api.back();return true}
      if(k==='f'){if(!repeat)act('flight');return true}
      if(k==='p'&&s.ghosts[helixes[i].id]){if(!repeat)api.action('replay:'+helixes[i].id);return true}
      if(k==='enter'||k===' '){if(!repeat)api.action('play:'+helixes[i].id);return true}
      if(k==='a'||k==='d'){act(k==='d'?'next':'last');return true}
      if(k==='prev'||k==='next'||k==='w'||k==='s'){
          let turn=k==='prev'||k==='w'?-1:1;
          act('view',(i+turn*4+16)%16);return true
      }
      return false
   }
   refresh();return {act,key:onkey,tick(){return true},hide(){root.style.removeProperty('--aurora')}}
}
