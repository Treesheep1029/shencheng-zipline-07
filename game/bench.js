import {dirs,rotate,circuitBoard,energize,resetCircuit,twist,helper,circuitScore} from './fusebox';
import {one,all,pad,cls,html,set,key,icon,action,btn,ibtn,cost,timer} from './design';
const boards=[
 ['折叠臂','先把四周的电线转向内侧。','#6af4da'],
 ['推进器','一条直线旋转两次就能回到原位。','#ffbf5c'],
 ['夜航灯','十字接头不能转动，先观察它的邻居。','#ffa996']
];
function trace(cell,index,source){
 let lines='';
 for(let [i,b] of dirs.entries()){
    if(!(cell.initial&b))continue;
    lines+='<g transform="rotate('+(i*90)+' 50 50)"><path d="M50 50V0" class="insulator" /><path d="M50 50V0" class="electrode" /><path d="M50 49V0" class="current" /><rect x="42" y=".4" width="16" height="6" rx="2" class="terminal" data-lead="'+i+'"/></g>'
 }
 const head=source?'<circle cx="50" cy="50" r="22" class="center"/><path d="M54 32 39 52h10l-3 15 15-21H51Z" class="volt"/>':cell.tip?'<circle cx="50" cy="50" r="16" class="center"/><circle cx="50" cy="50" r="8" class="bulb"/>':'<circle cx="50" cy="50" r="10" class="knot"/><circle cx="50" cy="50" r="4" class="nub"/>';
 let shape='<svg class="linesPCB" viewBox="0 0 100 100">'+lines+head+'</svg>';
 return action('room:node:'+index,shape+(cell.fixed?'<em>'+icon('lock')+'</em>':''),'contactPad'+(cell.fixed?' bolted':'')+(source?' source':'')+(cell.tip?' lampEnd':''),'aria-label="'+(source?'电源':cell.tip?'灯泡':'电线')+(index+1)+'"')
}
export function workbench(g,box,p,hooks){
 let phase='choose',b=null,tier=p.best.findIndex(v=>v===0),buttons=[],blink=0,electric=0,cash=0,points=0,xp=0,seen=0,tuned=false,wait=0;
 if(tier===-1)tier=0;
 const curtain=a=>html(box,'<div class="rfCurtain"><section class="nightSheet fuseDesk">'+a+'</section></div>');
 const note=g.book.save.settings.touch?'轻触电路块，顺时针旋转。':'点击旋转。也可以用 WASD 选择，空格旋转，Q 反转。';
 function choose(){
   phase='choose';b=null;
   let list=boards.map(([name,desc,c],i)=>action('room:wire:'+i,'<span class="chipbox">'+icon(['gear','sea','star'][i])+'</span><div><h3>'+name+'</h3><p>'+(i+3)+' × '+(i+3)+'　／　'+(p.best[i]?p.best[i]+' 分':'未通电')+'</p></div>'+icon('right'),'pcbCard'+(i===tier?' selected':''),'style="--h:'+c+'"')).join('');
   curtain('<header><div><small>HY–77　 /　 检修台</small><h2>浮筒通电</h2></div>'+ibtn('room:cancel','close','回到车库')+'</header>'+
      '<p class="briefPCB">转动电路，让每一个方块都接通中央电源。亮灯后即可交给修叔验收。没有时间限制。</p><div class="partsGrid">'+list+'</div>'+
      '<footer><span>'+numberMemo()+'</span>'+btn('room:wire:'+tier,'开始检修','main')+'</footer>')
 }
 function numberMemo(){return '已通电 '+p.best.filter(v=>v>0).length+' / 3　·　检修 '+p.rounds+' 次'}
 function begin(i){
    tier=i;phase='active';wait=0;electric=0;tuned=false;g.clear();
    b=circuitBoard(i,p.played[i]);b.focus=b.cells.findIndex(c=>!c.fixed);
    let cards=b.cells.map((c,j)=>trace(c,j,j===b.source)).join('');
    let left='<div class="benchArea"><div class="boardBase"><div class="pcb" style="--n:'+b.n+'">'+cards+'</div></div></div>';
    let right='<aside><div class="benchTitle"><div><small>七号车库　 /　 '+b.n+' × '+b.n+'</small><h2>'+boards[i][0]+'</h2></div>'+ibtn('room:bench','close','切换电路')+'</div>'+
       '<div class="mcu"><span><small>已接通</small><b id="pcPower"></b></span><span><small>指示灯</small><b id="pcLights"></b></span><span><small>旋转</small><b id="pcCount"></b></span></div>'+
       '<div class="statusPCB"><p>将所有方块接通到闪电标记。'+note+'</p><p id="benchHint"></p></div>'+
       '<div class="benchBtns">'+action('room:helpwire',icon('bolt')+' 修叔帮忙','btn main')+action('room:rewire',icon('repeat')+' 复位','btn')+'</div></aside>';
    html(box,'<div class="rfCurtain"><div class="wiring" style="--stripe:'+boards[i][2]+'">'+left+right+'</div></div>');
    buttons=all('.contactPad',box);
    one('.pcb',box).oncontextmenu=e=>{
       e.preventDefault();let v=e.target.closest('button');
       let id=buttons.indexOf(v);if(id>=0)move(id,-1)
    };
    blink=0;
    refresh(boards[tier][1])
 }
 function refresh(message){
    if(!b||phase!=='active')return;
    set('pcPower',b.power+' / '+b.total);
    set('pcLights',b.lit+' / '+b.tips);
    set('pcCount',String(b.moves));
    if(message)set('benchHint',message);
    for(let [i,o] of buttons.entries()){
        let c=b.cells[i];
        cls(o,'live',c.live);
        cls(o,'repair',b.marked===i);
        cls(o,'active',b.focus===i);
        const svg=one('svg.linesPCB',o);
        svg.style.transform='rotate('+c.tilt*90+'deg)';
        svg.style.setProperty('--travel',c.distance*-.135+'s');
        for(let node of all('[data-lead]',svg))node.classList.toggle('cut',!!(rotate(dirs[Number(node.dataset.lead)],c.tilt)&c.open))
    }
    if(b.solved){
       wait=.86;phase='charged';g.sound.fx('sponson',.53);
       one('.wiring',box).classList.add('allOn');
       set('benchHint','所有灯已亮，检修完成！');
       const first=p.best[tier]<1;
       points=circuitScore(b);seen=p.best[tier];
       p.best[tier]=Math.max(points,p.best[tier]);p.rounds++;p.played[tier]++;
       cash=Math.round((first?213:77)*(1+.47*tier)*points/1000);
       xp=Math.floor((first?143:46)*(1+.32*tier));
       hooks.progress(cash,xp)
    }
 }
 function finish(){
    phase='done';g.sound.fx('ding',.61);
    const advance=p.story.length===1?'room:chat:1':!p.story.length?'room:chat:0':p.story.length===2?'room:notes':'room:inspect';
    let head=p.story.length<2?'去找修叔':p.story.length===2?'查看试航簿':'去看海燕';
    curtain('<header><div><small>'+icon('check')+'　HY–77  / '+boards[tier][0]+'</small><h2>电路接通</h2></div>'+ibtn('room:cancel','close','离开工作台')+'</header>'+
       '<div class="wireDone"><b>'+points+'<i> 分</i></b><span>'+(!seen?'第一次通电':seen<points?'个人新纪录':'最佳 '+seen+' 分')+'</span></div>'+
       '<div class="briefPCB">耗时 '+timer(b.elapsed)+'　旋转 '+b.moves+' 次　求助 '+b.help+' 次</div>'+
       '<div class="nightPay">'+cost(cash)+'　＋'+xp+' XP</div><footer>'+btn('room:bench','换一张图')+btn(advance,head,'main')+'</footer>');
    b=null
 }
 function move(index,direction=1){
    if(phase!=='active')return;
    b.focus=index;
    let c=b.cells[index];if(!c)return;
    b.marked=-1;
    if(c.fixed){refresh(index===b.source?'闪电标记是电源，接通它旁边的方块。':'十字接头已固定。');return}
    let old=b.lit;twist(b,index,direction);
    g.sound.fx('ratchet',.821);
    if(b.lit>old)g.sound.fx('ding',.21);
    refresh(b.lit>old?'灯亮了！继续接通其余的电线。':b.lit===b.tips?'灯都亮了，再看看有没有暗着的导线。':'橙色端口标出还没接通的线头。')
 }
 function help(){
    if(phase!=='active')return;
    helper(b);
    g.sound.fx('ratchet',.929);
    refresh('修叔帮你对准一块。沿着它的线头继续。')
 }
 function act(id,value){
   if(id==='bench'){if(phase==='charged'){finish();return}choose();return}
   if(phase==='choose'&&id==='wire'){begin(Number(value));return}
   if(phase!=='active')return;
   if(id==='node')move(Number(value));
   if(id==='helpwire')help();
   if(id==='rewire'){resetCircuit(b);refresh('电路已复位。'+boards[tier][1])}
 }
 function keydown(k,repeat){
    if(k==='esc'||k==='back'){if(!repeat){if(phase==='active')choose();else hooks.close()}return true}
    let go=[' ','f','enter'].includes(k);
    if(phase==='choose'){
       if(go&&!repeat)begin(tier);
       else if('123'.includes(k)&&!repeat)begin(Number(k)-1);
       else if(k.length===1&&'wasd'.includes(k)){tier=(tier+('wa'.includes(k)?2:1))%3;choose()}
       else return false;
       return true
    }
    if(phase==='done')return false;
    if(phase==='charged')return true;
    if(k.length===1&&'wasd'.includes(k)){
       let x=b.focus%b.n,y=Math.floor(b.focus/b.n);
       x=(x+(k==='a'?-1:k==='d'?1:0)+b.n)%b.n;y=(y+(k==='w'?-1:k==='s'?1:0)+b.n)%b.n;
       b.focus=b.n*y+x;refresh();return true
    }
    if(repeat)return true;
    if(go||k==='q'||k==='e')move(b.focus,k==='q'?-1:1);
    else if(k==='r'){resetCircuit(b);refresh(boards[tier][1])}
    else if(k==='g')help();
    else return false;
    return true
 }
 function tick(dt){
   if(phase==='charged'){wait-=dt;if(wait<=0)finish()}
   else if(phase==='active')b.elapsed+=dt
 }
 choose();return {get board(){return b},get phase(){return phase},get tier(){return tier},act,key:keydown,tick,hide(){},release(){}}
}
