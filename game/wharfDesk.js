import {crossings,seal,pierTotal,newPassage} from './tidePost';
import {action,icon,pad,saveFile,ibtn} from './design';
const paint=['','#a45630','#456986','#be6c0c'];
const stamp=i=>pad(i+1)+' → '+pad((i^1)+1);
const airTime=q=>pad(Math.floor(q))+':'+pad(Math.floor((q%1)*60));
function letter(lines,text,ctx,right){
   let line='';
   for(let ch of text){
      if(ctx.measureText(line+ch).width>right&&!('，、。！？）》”'.includes(ch))){
         lines.push(line);line=''
      }
      line+=ch
   }
   if(line)lines.push(line)
}
async function printTicket(i,grade){
   const a=crossings[i],image=new Image();image.src=window.PIER07[i];await image.decode();
   const cv=document.createElement('canvas');cv.width=1800;cv.height=1190;
   let g=cv.getContext('2d'),blue='#15394a',aqua='#14736e',red='#bb492f',paper='#fff4db';
   let print=(s,x,y,max,size,fill=blue,bold=700,face='sans-serif',align='left')=>{
      g.font=bold+' '+size+'px '+face;g.fillStyle=fill;g.textBaseline='middle';g.textAlign=align;g.fillText(s,x,y,max)
   };
   g.fillStyle=i%2?aqua:blue;g.fillRect(0,0,1800,1190);g.fillStyle=paper;g.fillRect(32,32,1736,1126);
   g.lineWidth=2;g.strokeStyle='#b7825e';g.strokeRect(54,54,1692,1082);
   g.drawImage(image,76,76,1152,648);
   g.fillStyle=i%2?aqua:red;g.fillRect(1254,76,468,648);
   print('浦 江 轮 渡',1488,158,403,60,paper,900,'serif','center');
   print('PUJIANG   •   LETTER   '+pad(i+1),1488,229,390,25,paper,800,'sans-serif','center');
   print(stamp(i),1488,367,386,108,paper,900,'sans-serif','center');
   print(a.from+'　至　'+a.to,1488,489,374,39,paper,700,'serif','center');
   print('船上邮局    /    '+airTime(a.hour),1488,641,382,32,paper,800,'sans-serif','center');
   print(a.title,103,811,946,67,blue,900,'serif');
   print(a.who+'    寄给    '+a.forWhom,113,892,925,34,aqua,700);
   let lines=[];g.font='600 39px serif';letter(lines,a.story,g,1280);
   lines.forEach((t,k)=>print(t,112,961+k*57,1308,39,blue,600,'serif'));
   g.save();g.translate(1569,938);g.rotate(-.177);g.strokeStyle=paint[grade];
   for(let r of [111,125]){g.lineWidth=r===125?6:2;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()}
   print('申 城 飞 索',0,-57,174,24,paint[grade],800,'serif','center');
   print(seal[grade],0,3,189,71,paint[grade],900,'serif','center');
   print('已 投 递',0,63,152,25,paint[grade],700,'serif','center');g.restore();
   cv.toBlob(blob=>{if(blob)saveFile(blob,'渡口信箱·'+pad(i+1)+'·'+a.title+'.png')})
}
export function wharfDesk(g,api,data){
   const panel=api.layer,s=g.book.save.pier;
   let i=crossings[data.i]?data.i:newPassage(s);
   const row=(n)=>{
      const a=crossings[n];
      return action('pier:letter:'+n,'<span>'+pad(n+1)+'</span><div><b>'+a.title+'</b><small>'+a.who+'</small></div><em>'+seal[s[n]]+'</em>','pfSail ps'+s[n]+(i===n?' live':''),'title="'+a.title+'" aria-label="'+pad(n+1)+' '+a.title+' '+seal[s[n]]+'"')
   };
   function render(){
      data.i=i;
      const c=crossings[i],total=pierTotal(s),tally=s.filter(v=>v===3).length;
      const n=total===10?(i+1)%10:newPassage(s,(i+1)%10),delivered=!!data.delivered;
      const personal=g.controls().pad?'按 X':g.book.save.settings.touch?'点互动':'按 F';
      const answer=delivered&&!s[c.mate]?c.mate:n;
      const intro=c.who+'托你把信送到 '+pad(c.mate+1)+' 号船。看对面甲板上的印圈，亮金时'+personal+'飞渡。送到后就能拆信了。';
      let note=s[i]?c.story:intro;
      const saved=!!s[i],caption=delivered?'刚刚送达　'+seal[data.delivered]+'　·　相差 '+Math.abs(data.delta||0).toFixed(2)+' 秒':total===10?'十封已送达　·　'+tally+' 枚金印':stamp(i)+'　/　'+(i%2?'回信':'去信');
      const again=delivered&&total<10;
      const mainText=again?answer===c.mate?(i%2?'送另一封':'捎回信'):'送下一封':saved?'重新送信':'去送信';
      panel.innerHTML='<section class="pwDesk"><header class="pwLogo"><span>'+icon('sea')+'</span><h1>渡口信箱</h1><small>浦江轮渡　/　船上邮局</small><b>已送达　'+total+' / 10</b>'+ibtn('back','close','返回')+'</header>'+
       '<div class="pwStage"><article class="pwTicket"><div class="pwPhoto"><img src="'+window.PIER07[i]+'" alt="'+c.from+'开出的'+pad(i+1)+'号轮渡"><label>'+icon('sea')+'　'+pad(i+1)+' 号船</label>'+
        '<p>'+c.from+icon('right')+c.to+'<time>'+airTime(c.hour)+'</time></p></div>'+
        '<div class="pwSheet"><div class="pwLine"><small>'+caption+'</small>'+(saved?action('pier:print',icon('download')+' 保存船票','pwDownload'):'<span>未拆封</span>')+'</div>'+
        '<h2>'+c.title+'</h2><b>'+c.who+'　寄给　'+c.forWhom+'</b><p>'+note+'</p>'+(saved?'<mark style="--seal:'+paint[s[i]]+'">'+seal[s[i]]+'</mark>':'')+
        '</div></article>'+
       '<aside class="pwSails"><div class="pwHead"><b>五段江面</b><span>去信　/　回信</span><strong>'+tally+' 金印</strong></div><nav>'+crossings.map(c=>row(c.i)).join('')+'</nav>'+
       '<div class="pwTip">'+(delivered?'已盖邮戳。'+(s[c.mate]?'去信和回信都收齐了。':'带上另一半船票，回程再送一封。'):'等两艘船交会，印圈变金时'+personal+'。')+'</div>'+
       '<footer class="pwActions">'+action('ferryRide:'+i,icon('sea')+' 只坐船')+(again?action('sailPost:'+i,'重试','pwAgain'):'')+action('sailPost:'+(again?answer:i),mainText+icon('right'),'primary')+'</footer></aside></div></section>'
   }
   function act(a,b){
      if(a==='letter'&&crossings[+b]){
         i=+b;data.delivered=0;g.sound.fx('click',.41);render()
      }else if(a==='print'&&s[i]){
         panel.querySelector('.pwActions .primary')?.focus({preventScroll:true});
         printTicket(i,s[i]).catch(()=>api.toast('船票生成失败，请再试一次。'))
      }
   }
   function key(k,repeat){
      if(['a','d','w','s','prev','next'].includes(k)){
         if(!repeat)act('letter',(i+({a:-1,d:1,w:-2,s:2,prev:-1,next:1}[k])+10)%10);return true
      }
      if(k==='e'||k==='p'||k==='f'){
         if(!repeat){
            if(k==='p')act('print');
            else api.action((k==='e'?'ferryRide:':'sailPost:')+i)
         }
         return true
      }
      if(['enter',' '].includes(k)){
         if(!repeat){
            let focus=document.activeElement;
            if(focus?.matches?.('button')&&panel.contains(focus))focus.click();
            else panel.querySelector('.pwActions .primary').click()
         }
         return true
      }
      return false
   }
   render();return {act,key,tick:()=>false}
}
