import {plates,paperSuits,tones,starsFor,stampName,daylight,archiveText,plateCount} from './almanac';
import {icon,action,btn,ext,pad,meter,ibtn} from './design';
export const stars=n=>'<span class="gild">'+[1,2,3].map(i=>'<i class="'+(starsFor(n)>=i?'lit':'')+'">'+icon('star')+'</i>').join('')+'</span>';
const names=['春','夏','秋','冬'];
export function negatives(s,v){
   let id=v.plate??Math.max(0,s.folio.findIndex(n=>!n));
   let page=plates[id],season=page.season,points=s.folio[id];
   let top='<div class="qCalendar">'+names.map((t,i)=>action('quarter:'+i,'<i>'+t+'</i><em>'+daylight[i]+'</em><b>'+plateCount(s,i)+'<i> / </i>6</b>',season===i?'here':'','style="--tone:'+tones[i]+'"')).join('')+'</div>';
   let cards=plates.slice(season*6,season*6+6).map(p=>{
      let k=p.id,n=s.folio[k];
      return action('glassCard:'+k,'<div class="qPrint"><img alt="'+p.name+'" src="'+SOLAR[k]+'"><i>'+p.term+'</i></div><div class="qLegend"><b>'+pad(k+1)+'</b><strong>'+p.name+'</strong>'+(n?stars(n):icon('camera'))+'</div>','qCard'+(k===id?' chosen':'')+(n?' printed':''),'aria-label="'+p.term+'　'+p.name+'　'+stampName(n)+'"')
   }).join('');
   let take=btn('glassPlay:'+id,(points?'重拍':'还原')+'　'+page.term,'main qStart');
   let text=points?page.memory:'先拖动画面，把三个白点移进同形的金框。锁定镜头后，等纸燕飞进邮戳再按快门。';
   let tip=points?'<div class="qScore">'+stars(points)+'<b>'+stampName(points)+'　'+points+' 分</b></div>':'<div class="qTip">'+icon('aim')+'按 T 开启辅助，最高 69 分</div>';
   let gift=plateCount(s,season)===6;
   v.plate=id;
   return '<div class="roll qRows" style="--accent:'+tones[season]+'"><main>'+top+'<section class="qGrid">'+cards+'</section></main>'+
   '<aside class="detailScroll qAside"><div class="qLiner"><header><div><b>岁时照相馆</b><em>第 '+(season+1)+' 卷　'+archiveText[season]+'</em></div><i>'+page.term+'</i></header>'+
   '<div class="qText"><small>'+icon('pin')+page.place+'</small><strong>'+page.name+'</strong><p>'+text+'</p>'+tip+'</div>'+
   '<div class="qGift">'+icon(gift?'check':'wing')+'<span>'+(gift?'已解锁':'集齐本卷')+' · '+paperSuits[season]+'</span>'+meter(plateCount(s,season)/6)+'</div></div>'+
   '<div class="qActions">'+(points?ibtn('glassView:'+id,'eye','查看照片'):'')+take+'</div></aside></div>'
}
export function openNegative(api,v,id,view=false){
   if(!plates[id])return;
   v.plate=id;
   api.push('finder',{id,view,book:v})
}
