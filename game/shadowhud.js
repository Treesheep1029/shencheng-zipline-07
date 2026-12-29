import * as T from 'three';
import {$,set,html,key,pad,style,one,cls,icon,number,swatch} from './design';
import {gameButtons} from './controls';
import {hintFor} from './instructions';
import {crests} from './nightplay';
const {min,max,abs,hypot,sin,cos,atan2,round,ceil,PI}=Math;
const meter=(el,r)=>style(el,'value',(100*max(0,min(1,r))).toFixed(2)+'%');
export function shadowHUD(g){
 const ui=document.createElement('section');ui.id='operaScreen';ui.hidden=true;
 ui.innerHTML='<div id="stageBlink"></div><article class="operaName"><i id="shNo"></i><div><small id="shKind"></small><b id="shTitle"></b><p id="shRound"></p></div></article>'+
   '<div class="operaLife"><div id="shSigil"></div><article><div><label>灯火</label><div class="operaMeter" id="shHp"></div><b id="shAmount"></b></div>'+
   '<div><label>扇气</label><div class="operaMeter" id="shFan"></div><b id="shPct"></b></div></article></div>'+
   '<div id="shTop"><article><em id="shLabel"></em><b id="shPart"></b><label id="shUp"></label></article><div id="shVital" class="operaMeter"></div></div>'+
   '<aside class="operaScore"><span id="shTier"></span><b id="shPoints"></b><div id="shCombo"><strong></strong> 连段</div><div id="shMove"></div></aside>'+
   '<div id="shLight"></div><aside id="shWarn"></aside><aside id="shTip"></aside><nav id="shKeys"></nav>'+
   '<div id="shIntro"><strong></strong><small></small></div><div id="shAppear"><small></small><strong></strong></div>';
 $('hud').append(ui);
 function make(name,n,val){
   return Array.from({length:n},()=>{
     let div=document.createElement('div');
     div.className=name;div.hidden=true;div.innerHTML=val;ui.append(div);return div
   })
 }
 const foe=make('puppetSign',6,'<span></span><i class="operaMeter"></i>');
 const splashes=make('paperScore',18,'');
 const p=new T.Vector3();
 let last=null,mode='',page=-1;
 function padSync(s){
    const touch=g.book.save.settings.touch,padActive=g.controls().pad;
    let scheme=+touch+2*+padActive;
    let near=s.link?'抛出':'收索',ground=s.p.h>.26?'重落':'横扫';
    let id=scheme+' '+near+' '+ground+' '+s.assist+' '+s.round;
    if(mode!==id||last!==s){
       let base=s.assist?'自动连击':'连击';
       let keys=[['b',base],['q',near],['shift','闪避'],[' ','摆荡'],['e','挑空'],['c',ground],['f','开扇'],['t',s.assist?'手动':'辅助']];
       html('shKeys',keys.map(([k,v])=>key(padActive?gameButtons[k]:k,v)).join(''));
       let line=s.assist?'按住 '+(padActive?'RB':touch?'连击':'B')+' 自动出招 · 最高铜牌':touch?'按住连击开场':padActive?'按住 RB 开场':'按住 B 或鼠标左键开场';
       set(one('#shIntro strong'),line);set(one('#shIntro small'),hintFor(g,s.lesson,'shadow'));
       mode=id
    }
    if(touch){
       for(let [k,v] of [['pspace','摆荡'],['pb','连击'],['pc',ground],['pe','挑空'],['pf','开扇'],['pq',near],['pshift','闪避']]){set(k,v);$(k).hidden=false}
       $('pt').hidden=false;$('pg').hidden=false;
       set(one('#pt span'),s.assist?'手动':'辅助');set(one('#pg span'),'锁定');
       cls($('pt'),'selected',s.assist);
       cls($('pb'),'shiny',s.p.follow>.28&&s.p.follow<.68);
       cls($('pf'),'shiny',s.power>=100||s.echo>0);cls($('pq'),'shiny',!!s.link);
       cls($('pshift'),'warn',s.warn?.wait<.342)
    }
 }
 // Place cast labels in screen space, avoiding the fixed caption and each other.
 // Derive bounds from the same breakpoints as the HUD, without layout reads.
 const placed=[];
 let upright=false,unit=12,signH=22;
 function mark(e,o,x,y,z,enemy){
    p.set(x,y,z).project(g.cam);
    let behind=p.z>1||p.z< -1;
    let edge=behind||abs(p.x)>.908||p.y>.712||p.y<-.671;
    if(!enemy&&edge){e.hidden=true;return false}
    let px=p.x,py=p.y;
    if(edge){
       if(!o.cue||o.cue.live){e.hidden=true;return false}
       if(behind){px=-px;py=-max(.5,abs(py))}
       let norm=max(abs(px)/.836,abs(py)/.626,.01);
       px/=norm;py/=norm
    }
    let w=innerWidth,h=innerHeight,u=round((1+px)*w/2),v=round((1-py)*h/2),right=w/2;
    if(enemy){
       let width=unit*(o.guard?6.557:4.769);
       u=max(width*.5+5,min(w-width*.5-5,u));
       const high=w<1010||h<592;
       let low=high?26:36,upper=0;
       if(u<w*.22+23||u>w*.79-14)low=max(low,g.book.save.settings.touch?112:82);
       if(upright)low=max(low,g.theatre.s.boss?208:168);
       if(abs(u-right)<w*.203&&g.theatre.s.boss)low=max(low,high?71:94);
       if(!$('notice').hidden&&abs(u-right)<min(w*.439,270)){
           upper=upright?h*.27+51:high?h*.32+47:Math.max(h*.0351,20)+124;
           if(v>upper-70)low=max(low,upper)
       }
       let highY=h*(upright?.68:.822);
       v=min(highY,max(v,low+signH));
       for(let it=0;it<placed.length+1;it++){
          let prior=placed.find(b=>abs(b.x-u)<(b.w+width)*.501+2&&abs(b.y-v)<signH-1);
          if(!prior)break;
          if(prior.y-signH>low+signH-2)v=prior.y-signH;
          else if(prior.y+signH<=highY)v=prior.y+signH;
          else break
       }
       if(placed.some(b=>abs(b.x-u)<(b.w+width)*.501+2&&abs(b.y-v)<signH-1)){
          for(let j=1;j<=5;j++){
             let at=v+j*signH;
             if(at>highY)break;
             if(placed.every(b=>abs(b.x-u)>=(b.w+width)*.501+2||abs(b.y-at)>=signH-1)){v=at;break}
          }
       }
       placed.push({x:u,y:v,w:width})
    }
    e.hidden=false;
    e.style.transform='translate('+u+'px,'+v+'px) translate(-50%,-100%)';
    cls(e,'outer',edge);return true
 }
 return ()=>{
   let panel=g.theatre,s=panel.s;
   if(!s){
      if(last){
         ui.hidden=true;last=null;mode='';page=-1;
         for(let k of ['pq','pf','pb','pshift'])$(k).classList.remove('shiny','warn')
      }
      return
   }
   let {e,site,p:hero,boss,ready,score,chain,light,warn,tip,tipLife,finish}=s,save=g.book.save;
   let touch=save.settings.touch,padKey=g.controls().pad;
   ui.hidden=false;
   padSync(s);
   if(last!==s||page!==s.round){
      set('shNo',e.street?'巡':pad(e.index+1));
      set('shKind',(e.street?'街头急报':'影戏夜巡')+'　/　'+site.name.split(' · ')[0]);
      set('shTitle',e.name);
      set('shSigil',crests[s.crest].stamp);style(ui,'crest',swatch(crests[s.crest].tone));
      if(boss){
         set('shLabel',boss.def.title);set('shPart',boss.def.name);
         set(one('#shAppear strong'),boss.def.name);set(one('#shAppear small'),boss.def.title)
      }
      last=s;page=s.round
   }
   const intro=panel.preview>0;
   cls(ui,'reveal',intro);
   cls(ui,'danger',hero.hp<30);
   cls(ui,'burst',s.power>=100||s.echo>0);
   cls(ui,'begin',s.ready);
   style(ui,'hit',String(max(0,min(1,hero.hit/.31))));
   let total=s.foes.filter(o=>o.hp>0).length;
   set('shRound','第 '+(s.round+1)+' / '+e.waves.length+' 幕'+(s.assist?'　辅助':'　余 '+total+' 偶'));
   $('shTop').hidden=!boss||boss.hp<=0;
   if(boss){meter($('shVital'),boss.hp/boss.full);set('shUp',boss.fury?'急板':ceil(100*boss.hp/boss.full)+'%')}
   $('shLight').hidden=light==null;
   if(light!==null){
      let o=s.foes.find(q=>q.cue?.type==='steal');
      cls($('shLight'),'alarm',!!o);
      set('shLight',(o?'打断'+o.def.name+'偷火':'守住提灯')+'　'+light+'%')
   }
   meter($('shHp'),hero.hp/hero.full);meter($('shFan'),s.echo>0?1:s.power/100);
   set('shAmount',ceil(hero.hp)+'');set('shPct',s.echo>0?'再扇':round(s.power)+'%');
   set('shPoints',number(score));set('shTier',s.used?'辅助 · 铜':score>=e.medals[0]?'金 · GOLD':score>=e.medals[1]?'银 · SILVER':s.e.condition==='peak'?'谢幕场':'得分');
   $('shCombo').hidden=chain<2;set(one('#shCombo strong'),String(chain));
   set('shMove',chain?s.last:'');$('shMove').hidden=!chain;
   $('shIntro').hidden=!ready||intro;
   let keyname=(k,txt)=>touch?txt:padKey?gameButtons[k]+' '+txt:(k==='shift'?'Shift':k.toUpperCase())+' '+txt;
   let incoming=warn&&warn.wait<.713&&!intro&&!finish;
   let text=finish?s.won?'谢　幕':'灯　灭':s.pause?'第 '+(s.round+1)+' 幕落　·　补充灯火':tipLife>0?tip:s.echo>0?'桃叶回响　'+keyname('f','再开一扇'):
       s.power>=100?keyname('f','释放绝技'):s.age-s.entered>(s.round?.43:1.5)&&s.age-s.entered<5.88?hintFor(g,s.lesson,'shadow'):'';
   let alert=$('shWarn');alert.hidden=!incoming;
   if(incoming){
      let active=hero.guard>0||hero.grace>0;
      let val=warn.wait<.269;
      set(alert,active?'闪身':val?keyname('shift','闪避'):(warn.c.name||'鼓浪')+'　准备闪避');
      cls(alert,'now',val);cls(alert,'clear',active)
   }
   $('shTip').hidden=!text||ready||!!intro||!!incoming;
   set('shTip',text);cls($('shTip'),'finalWord',!!finish);
   placed.length=0;upright=innerHeight>innerWidth&&innerWidth<=800;
   unit=upright?12:innerWidth<=1010||innerHeight<592?11:max(13,min(18,innerWidth*.0106));
   signH=ceil(1.363*unit+6);
   for(let j=0;j<foe.length;j++){
      let e=foe[j],o=s.foes[j];
      if(!o||o.hp<=0||intro||s.finish||o.big&&!o.cue){e.hidden=true;continue}
      let h=site.y+o.h+(o.big?2.77:o.kind==='shell'?1.37:o.kind==='jak'?2.97:2.26);
      if(!mark(e,o,o.x,h,o.z,true))continue;
      let c=o.cue,alert=c&&!c.live;
      let chosen=s.target===o;
      let title=(chosen?'▸ ':'')+(alert?c.name:o.def.name)+(o.guard?'　甲'+o.guard:'');
      set(e.children[0],title);
      style(e,'tint',alert?c.type==='heal'?'#4ee99b':c.type==='steal'?'#ffb353':'#ff454f':chosen?'#7dfaff':swatch(o.def.tone));
      meter(e.children[1],alert?c.u:o.hp/o.full);
      cls(e,'aimed',chosen);cls(e,'warning',!!alert)
   }
   for(let i=0;i<splashes.length;i++){
      const el=splashes[i],o=s.splats[i];
      if(!o||intro||save.settings.soften){el.hidden=true;continue}
      let u=(s.age-o.age)/.691;
      if(!mark(el,o,o.x+.19*cos(i*34),o.y+.21+u*1.62,o.z+.18*sin(i*34),false))continue;
      el.style.opacity=String(min(1,(1-u)*2.92));cls(el,'heavy',o.big);cls(el,'block',o.blocked);
      set(el,String(o.val))
   }
 }
}
