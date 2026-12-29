import * as T from 'three';
import {threats} from './battle';
import {gameButtons} from './controls';
import {hintFor} from './instructions';
import {augments} from './stormbook';
import {$,one,all,cls,set,html,style,cap,number,pad,icon,key,action,btn,swatch,bars} from './design';
const meter=(el,x)=>style(el,'level',Math.round(cap(x)*1000)/10+'%');
export function modCard(g,layer){
 const s=g.storm.s,round=s.cleared,hand=g.book.save.settings.touch||g.controls().pad;
 let list=s.deck.map((q,i)=>{
    let name=q.name+(s.mods[q.id]?' +'+s.mods[q.id]:'');
    return action('augment:'+i,'<div>'+icon(q.icon)+'<b>'+pad(i+1)+'</b></div><h2>'+name+'</h2><p>'+q.desc+'</p><label>'+(hand?'':key(String(i+1)))+'安装'+icon('right')+'</label>','upgrade','style="--light:'+swatch(q.tone)+'"')
 }).join('');
 const choices=augments.filter(q=>s.mods[q.id]).map(q=>'<span style="color:'+swatch(q.tone)+'">'+icon(q.icon)+q.name+(s.mods[q.id]>1?' ×'+s.mods[q.id]:'')+'</span>').join('');
 let footer='<span>已装配</span>'+(choices||'<span>尚无强化</span>');
 if(s.e.survival&&s.cleared>=3)footer+=btn('augment:-1','按当前分数结算','soft');
 layer.innerHTML='<section class="window boosts"><header><div><small>逆风行动　/　 第 '+round+' 轮完成</small><h1>选择本场强化</h1></div><aside>'+number(s.points)+' 分<br><b>护甲 '+s.hp+' / '+s.maxhp+'</b></aside></header><p>安装后恢复 9 点护甲，下一轮按下攻击键再开始。</p><div class="upgrades">'+list+'</div><footer>'+footer+'</footer></section>'
}
export function stormHUD(g){
 let plane=document.createElement('section');plane.id='stormPanel';
 plane.innerHTML='<div id="impactRim"></div>'+
   '<header><small><i></i> 逆风行动 <em id="airSeries"></em></small><b id="sortieTitle"></b><div id="stormRound"></div></header>'+
   '<article id="foe"><span id="foeBadge"></span><strong id="foeName"></strong><b id="foeAmount"></b><div class="lifeStrip" id="foePower"></div></article>'+
   '<aside id="stormPoints"><b id="spTotal"></b><label id="spCombo"></label><div id="spLabel"></div></aside>'+
   '<section id="aerialNames">'+Array.from({length:8},()=>'<div><span></span><i class="lifeStrip"></i></div>').join('')+'</section>'+
   '<div id="stormTip"></div><div id="stormAlarm"><i><b></b></i><div><strong></strong><span></span></div></div>'+
   '<div id="capacitor"><div><b>护甲</b><strong id="hpMeter"></strong><div class="lifeStrip" id="hpBar"></div></div><div><b>脉冲</b><strong id="orbMeter"></strong><div class="lifeStrip" id="orbBar"></div></div></div>'+
   '<footer id="stormKeys"></footer><nav id="shortcuts"><div id="counterBar"></div><div id="dashBar"></div><div id="chargeBar"></div></nav>'+
   '<div id="timingGlow"></div><div id="stormReveal"><div><small></small><h2></h2><b></b></div><strong>按攻击键直接迎战</strong></div>';
 $('hud').append(plane);
 const labels=all('#aerialNames>div'),pt=new T.Vector3(),sp=$('spLabel'),danger=$('stormAlarm'),message=$('stormTip'),glow=$('timingGlow');
 let prev=null,prior=-1,voice=0;
 const touch=()=>g.book.save.settings.touch;
 function controls(s){
    let options=touch(),pad=g.controls().pad;
    let names=(k,name)=>key(pad?gameButtons[k]:k,name);
    if(prev!==s||prior!==s.round||voice!==+pad+2*+options){
       set('sortieTitle',s.e.name);set('airSeries',s.e.survival?'EX':padNumber(s.e.index+1));
       let n=s.e.survival?'∞':s.e.waves.length;
       set('stormRound','第 '+(s.round+1)+' / '+n+' 轮');
       let text=[[' ','连击'],['q','切换'],['f','反击'],['shift','闪避'],['b','脉冲'],['t','辅助']];
       html('stormKeys',text.map(([k,t])=>names(k,t)).join(''));
       let hint=s.e.lessons?.[s.round]||s.e.hint;
       html(message,'<b>'+icon('wing')+(options?'按住连击起飞':pad?'按住 A 起飞':'按住空格起飞')+'</b><span>'+hintFor(g,hint,'storm')+'</span>');
       prev=s;prior=s.round;voice=+pad+2*+options
    }
    if(options){
      for(let [k,v] of [['pspace','连击'],['pe','上升'],['pq','切换'],['pc','下降'],['pb','脉冲'],['pf','反击'],['pshift','闪避'],['pw','接近'],['ps','拉远']])set(k,v);
      $('pf').hidden=false;$('pg').hidden=true;
      set(one('#pt span'),'辅助');set(one('#pr span'),'重试');
      $('pt').hidden=false;
      cls($('pt'),'selected',s.assist);cls($('pb'),'selected',s.energy>=100);cls($('pf'),'selected',s.shots.length>0&&s.shots[0].left<.41)
    }
 }
 function padNumber(n){return pad(n)}
 function draw(){
    const s=g.storm.s;
    if(!s){
       if(prev){
          cls($('pf'),'selected',false);cls($('pb'),'selected',false);
          $('pf').hidden=false;$('pg').hidden=false;
          set('pshift',g.onFoot?'冲刺':'氮气');set('pw',g.onFoot?'前进':'油门');set('ps',g.onFoot?'减速':'刹车');
          prev=null
       }
       return
    }
    controls(s);let q=s.boss||s.target;
    let preview=s.preview>.12&&s.ready&&!!s.boss;
    cls(plane,'showing',preview);
    if(preview){
       const el=$('stormReveal'),t=s.boss.type;
       set(one('small',el),'逆风行动     /     '+t.code);
       set(one('h2',el),t.name);set(one('b',el),t.label);
       style(el,'ink',swatch(t.tone));style(el,'reveal',cap((s.preview-.13)*1.629))
    }
    $('foe').hidden=!q;
    if(q){
       let left=s.mob.filter(v=>!v.dead&&v.kind==='pin').length;
       set('foeBadge',q.type.label||q.type.code);set('foeName',q.type.name);
       set('foeAmount',q.locked?'屏障 × '+left:Math.ceil(q.hp/q.max*100)+'%');
       style($('foe'),'light',q.locked?'#ffd056':swatch(q.type.tone));meter($('foePower'),q.hp/q.max)
    }
    style(plane,'hit',s.hitTime>0?Math.min(1,s.hitTime*2.721):0);
    set('spTotal',number(s.points));set('spCombo',s.chain>1?s.chain+' 连击':s.assist?'辅助反击':'');
    sp.hidden=s.fade<=0;set(sp,s.log);style(sp,'tone',swatch(s.tone));
    let slots=0;
    for(let u of s.mob){
       if(u.dead||u.life<=.2||slots>=labels.length||!s.several&&u.type.large&&u===s.target)continue;
       pt.set(u.x,u.y+u.type.reach*1.226*u.scale,u.z).project(g.cam);
       if(pt.z>=1||pt.z< -1||Math.abs(pt.x)>.982||pt.y>.69||pt.y<-.683)continue;
       let x=cap((pt.x*.5+.5)*innerWidth,37,innerWidth-37),y=(.5-pt.y*.5)*innerHeight;
       const label=labels[slots++];
       label.hidden=false;
       label.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0) translate(-50%,-100%)';
       cls(label,'selected',u===s.target);let t=u===s.target?'#ffdb57':swatch(u.type.tone);
       style(label,'light',t);
       meter(label.lastElementChild,u.shell>0?u.shell/u.startShell:u.hp/u.max);
       set(label.firstElementChild,(u===s.target?'◆ ':'')+(u.shell>0?'护盾':u.kind==='pin'?'节点':u.type.name))
    }
    for(let i=slots;i<labels.length;i++)labels[i].hidden=true;
    let o=s.shots[0];
    danger.hidden=!o;
    if(o){
       let alert=threats[o.kind],active=o.left<=.428+.121*s.mods.counter;
       let now=s.guard>0||s.dashing>0;
       let pad=g.controls().pad,txt=touch()?'反击':pad?'X 反击':'F 反击';
       cls(danger,'urgent',active);
       style(danger,'warn',now?'#69ffcf':active?'#ff6245':swatch(alert.color));
       style(danger,'progress',Math.round(360*cap(o.age/o.duration))+'deg');
       set(one('b',danger),Math.max(.01,o.left).toFixed(1));
       set(one('strong',danger),active?now?'防护中':txt:alert.label);
       set(one('span',danger),active?'立即拦截':alert.guard+' 或 '+txt)
    }
    message.hidden=!s.ready;
    glow.hidden=s.window<=0||!!s.attack?.crit;
    set(glow,touch()?'再点连击':g.controls().pad?'A 精准一击':'空格  精准一击');
    set('hpMeter',s.hp+' / '+s.maxhp);meter($('hpBar'),s.hp/s.maxhp);cls($('hpBar'),'critical',s.hp<30);
    set('orbMeter',s.energy>=100?'已充满':Math.floor(s.energy)+'%');meter($('orbBar'),s.energy/100);
    cls($('orbBar'),'filled',s.energy>=100);
    let guard=s.guard>0?'反击中':s.guardCD>0?'反击 '+s.guardCD.toFixed(1):s.assist?'反击辅助':'反击就绪';
    let dodge=s.dashCD>0?'闪避 '+s.dashCD.toFixed(1):'闪避就绪';
    set('counterBar',guard);set('dashBar',dodge);set('chargeBar',s.energy>=100?'脉冲就绪':s.radius<33?'近身增幅':'');
    cls($('counterBar'),'cooling',s.guardCD>0&&s.guard<=0);cls($('dashBar'),'cooling',s.dashCD>0)
 }
 return draw
}
