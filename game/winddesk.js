import {postbag,posted,nextPost,received,comparePost,distancePost,ringsPost} from './windletters';
import {action,btn,ibtn,icon,pad,all,one} from './design';
import {hintFor} from './instructions';
import {opening} from './tracery';

const press=(act,k,s,c='')=>action('postbag:'+act,icon(k)+'<span>'+s+'</span>','envelopeBtn '+c);
export function windDesk(g,api,data){
   const {layer}=api,{save}=g.book,count=posted(save);
   if(!postbag[data.index])data.index=nextPost(save);
   if(!data.draft)data.draft={};
   let i=data.index,reply=!!data.reply;
   function paint(){
      const p=postbag[i],r=save.records[p.id],me=save.ghosts[p.id],q=p.info;
      if(!r)reply=false;
      data.index=i;data.reply=reply;
      const strip=postbag.map((a,k)=>{
         const seen=save.records[a.id],ahead=received(save,a);
         return action('postbag:pick:'+k,'<span>'+pad(k+1)+'</span><div><b>'+a.name+'</b><small>'+a.info.start+' → '+a.info.end+'</small></div>'+
            (seen?icon(ahead?'trophy':'check'):icon('right')),'mailSlot'+(k===i?' chosen':'')+(seen?' done':'')+(ahead?' ahead':''),
            'aria-pressed="'+(k===i)+'" aria-label="第 '+(k+1)+' 封 '+a.name+(seen?' 已收信':'')+'"')
      }).join('');
      const points=p.line.points;
      let x=0,z=0;
      const run=q.meters;
      const max=Math.max(...points.map(e=>e[1]));
      let d=points.map(([u,h,v],j)=>{
          if(j)x+=Math.hypot(u-points[j-1][0],v-points[j-1][2]);
          z=39-h*32/max;
          return [3+x/run*192,z].map(v=>Math.round(v*10)/10)
      });
      const aim='<svg class="mailSlope" viewBox="0 0 198 42" aria-label="沿线参考高度"><path d="M3 39H195" stroke="currentColor" opacity=".46"/><path d="M'+d.join('L')+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>'+
       d.map(([x,y],k)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(k===0||k===d.length-1?3.3:1.93)+'" fill="currentColor"/>').join('')+'</svg>';
      const feature=btn('postshow',icon('play')+(count===7?'剪我的片尾':'看预告片'),'windShow'+(count===7?' open':''));
      const allTime=postbag.reduce((a,f)=>a+(save.records[f.id]?.value||0),0);
      const result=r?(r.assist?'辅助完成':comparePost(r.value,p.time)):'等你出发';
      const row='<div class="postTop"><div class="postEm">'+icon('letter')+'</div><h2>七封风线来信</h2><em>申城放映室　/　07</em><span>收信 <strong>'+pad(count)+'</strong> / 07</span>'+feature+ibtn('back','close','返回')+'</div>';
      const synopsis='<div class="postArt"><img src="'+p.art()+'" alt=""><b class="postMark">NO. '+pad(i+1)+'　 /　'+q.sky+'</b><div class="eventTitle"><span>'+q.start+'　'+icon('right')+'　'+q.end+'</span><h2>'+p.name+'</h2></div>'+
           '<div class="postDetail">'+aim+'<small>'+q.meters+' 米　·　'+q.gates+' 道'+opening[p.line.width][0]+'</small></div></div>';
      const sender='<div class="postPlace"><b>'+icon('letter')+' '+p.from+'</b>'+(r?press('reply','repeat',reply?'读原信':'读回信','readReply'):'<span>飞完全程可读回信</span>')+'</div>';
      const tip=hintFor(g,p.hint+' 按 T 切换领航。','air').replace('。 点','。点');
      const message='<div class="postLetter">'+sender+'<p>'+(reply?p.reply:p.letter)+'</p><div class="postGuide">'+icon('wing')+'<span>'+tip+'</span></div></div>';
      const clocks='<div class="postClocks"><div><span>'+(p.clip.lead?'白露':'阿七')+'的来信</span><b>'+p.time.toFixed(2)+' <small>秒</small></b></div>'+
         '<div><span>我的最佳</span><b>'+(r?r.value.toFixed(2)+' <small>秒</small>':'—')+'</b></div><div class="postVerdict '+(received(save,p)?'good':'')+'">'+(received(save,p)?icon('trophy'):'')+result+'</div>'+
         (me?press('mine','play','看最佳','seeMe'):'')+'</div>';
      const keys='<div class="postKeys">'+btn('play:'+p.id,'挑战来信','main')+press('pace','play','看飞法')+press('clone','pen','改航线')+'</div>';
      const tag=count===7?'总成绩 '+allTime.toFixed(2)+' 秒':'飞完七段，放映自己的短片';
      layer.innerHTML='<section class="mailHouse">'+row+'<main><aside><div class="postLegend"><b>片场环线</b><span>21 区　·　'+(distancePost/1000).toFixed(2)+' 公里</span></div><nav>'+strip+'</nav>'+
      '<div class="postHint">'+icon('camera')+'<div><b>'+tag+'</b><small>'+ringsPost+' 道光门　/　'+postbag.filter(s=>received(save,s)).length+' 次超越来信</small></div></div></aside>'+
      '<article>'+synopsis+'<div class="postInk">'+message+clocks+'</div>'+keys+'</article></main></section>';
      let slot=one('.mailSlot.chosen',layer);slot?.scrollIntoView({block:'nearest',inline:'nearest'})
   }
   function act(k,n){
      const p=postbag[i],r=save.ghosts[p.id];
      if(k==='pick'&&postbag[n]){
         let follow=document.activeElement?.classList.contains('mailSlot');
         i=+n;reply=false;paint();
         if(follow)all('.mailSlot',layer)[i]?.focus({preventScroll:true});return
      }
      if(k==='reply'&&save.records[p.id]){reply=!reply;paint();return}
      if(k==='pace'||k==='mine'&&r){
         api.push('reel',{name:p.name,tape:k==='mine'?r:p.clip,opponent:k==='mine'?'我的最佳':'风线来信'});return
      }
      if(k==='clone'){
          const slot=save.lines.indexOf(null);
          if(slot<0){api.toast('风线工坊的 12 格已满，请先导出并腾出一格。',3.79);return}
          const source={...p.line,rival:{value:p.time,ghost:p.clip}};
          api.push('editline',{slot,source,fromSky:true,incoming:true})
      }
   }
   function key(k,repeat){
      if(repeat)return false;
      if(['q','e','prev','next'].includes(k)){act('pick',(i+(['q','prev'].includes(k)?6:1))%7);return true}
      if(/^[1-7]$/.test(k)){act('pick',+k-1);return true}
      if(k==='v'){act('pace');return true}
      if(k==='p'){api.action('postshow');return true}
      return false
   }
   paint();return {act,key,tick(){return false}}
}
