import {$,one,all,cls,html,set,key,pad,len,cap,number,icon,action,btn,ibtn,ext,face,meter,swatch,cost} from './design';
import {strip,chips,scrollState,columns,lineLabel,count,shot,notice} from './drawer';
import {birds,readyBird,birdCount} from './birds';
import {wraps,available} from './wraps';
import {catalog,paints} from './motors';
import {colors,parts,ranks,rankOf} from './atlas';
import {signatures} from './skyfeather';
import {themes} from './wings';
import {photoBooth} from './preview';
const tabs=[['cars','座驾','car'],['outfit','飞翼与服装','wing'],['birds','机巧伙伴','bolt'],['parts','改装','gear']];
const models=catalog.map((o,i)=>i).filter(id=>id!==3);
const price=(p,n)=>Math.round(p.cost*[1,1.54,2.29,0][n]);
const progress=l=>'<div class="partTier">'+[1,2,3].map(k=>'<i class="'+(l>=k?'on':'')+'"></i>').join('')+'</div>';
const partGlyph=['pin','wing','bolt','gear','flag','wave'];
const guides=['锁定范围','滑翔机动','回能速度','动力加成','转向效率','氮气续航'];
const partValue=[l=>(158+11*l)+' m',l=>['标准','增强','轻盈','巡航'][l],l=>Math.round((1+l*.18)*100)+'%',l=>'+'+(l*1.52*3.6).toFixed(1)+' km/h',l=>'+'+(l*2.9).toFixed(1)+'%',l=>(1/(.299-l*.023)).toFixed(1)+' s'];
const label=(text,cl='')=>'<span class="lockerTag '+cl+'">'+text+'</span>';
const stats=(name,val,pc)=>'<div class="carMeter"><span>'+name+'</span><b>'+val+'</b>'+meter(pc)+'</div>';
export function workshop(g,api){
 const {book,d}=g,s=book.save,booth=photoBooth(g);
 let v,page,active;
 // The paint and livery strips have separate scroll positions. Rebuilding
 // the price panel must not move a swatch out from under the player's thumb.
 function revealPaint(tray){
    if(!tray)return;
    const state=v,id=v.vinyl?'vinylX':'paintX';
    const chosen=one('.chosen',tray);
    tray.scrollLeft=state[id]||0;
    if(chosen){
       const area=tray.getBoundingClientRect(),box=chosen.getBoundingClientRect();
       if(box.left<area.left+5)tray.scrollLeft-=area.left+12-box.left;
       else if(box.right>area.right-5)tray.scrollLeft+=box.right-area.right+12
    }
    const track=()=>{
       const x=state[id]=tray.scrollLeft;
       cls(tray,'edgeL',x>9);cls(tray,'edgeR',x<tray.scrollWidth-tray.clientWidth-9)
    };
    track();tray.onscroll=track;
    tray.addEventListener('wheel',e=>{
       if(Math.abs(e.deltaX)>=Math.abs(e.deltaY)||tray.scrollWidth<=tray.clientWidth)return;
       const x=tray.scrollLeft;
       tray.scrollLeft+=e.deltaY;
       if(x!==tray.scrollLeft){e.preventDefault();e.stopPropagation()}
    },{passive:false})
 }
 const paint=(id,k)=>k<0?catalog[id].paint:paints[k][1];
 function draw(type,data,root){
    v=data;page=v.page||'cars';
    if(!v.cache)v.cache=[...s.paints];
    if(!v.art)v.art=[...s.wraps];
    if(v.car==null)v.car=s.car;
    if(v.costume==null)v.costume=s.theme;
    if(v.buddy==null)v.buddy=s.buddy<0?0:s.buddy;
    if(v.spinning==null)v.spinning=!s.settings.soften;
    const info=page==='birds'?count(birdCount(s),birds.length,'已修复'):page==='parts'?count(Object.values(s.parts).reduce((a,b)=>a+b),18,'已升级'):page==='cars'?count(s.owned.length,models.length,'拥有'):count(s.themes.length,themes.length,'解锁');
    let header=strip('七号工坊',info,chips(tabs,page));
    if(page==='parts'){
       root.innerHTML=header+accessories();scrollState(one('.roll',root),v);return
    }
    if(page==='birds'){showBirds(root,header);return}
    const car=page==='cars',i=car?v.car:v.costume,k=car?v.cache[i]:0,c=car?paint(i,k):themes[i][1];
    const stageName=car?catalog[i].code:'WING　/　'+pad(i+1),name=car?catalog[i].name:themes[i][0];
    let area='<div class="studio" style="--accent:'+swatch(c)+'"><div class="studioLines"></div><div class="studioTitle"><small>'+stageName+'</small><strong>'+name+'</strong></div><div class="worldStage" id="stage3D"></div><div class="studioTools">'+(!car?ibtn('closet','hanger','打开海派衣橱','studioDress')+action('deploy',icon('wing')+(v.deployed?'收翼':'展翼'),'sTag'):i===5?action('backstage',icon('radio')+(v.studio?'关闭后厢':'打开后厢'),'sTag'):i===9?action('outrigger',icon(v.foil?'car':'sea')+(v.foil?'收回浮筒':'展开浮筒'),'sTag'):action('art',icon('gear')+(v.vinyl?'车漆':'涂装'),'sTag'))+ibtn('rotate',v.spinning?'pause':'play',v.spinning?'停止旋转':'自动旋转')+ibtn('resetCam','aim','重置视角')+'</div><div class="stageFoot">'+ibtn('turn:-1','left','左转')+'<span>拖动旋转　⁄　滚轮缩放</span>'+ibtn('turn:1','right','右转')+'</div></div>';
    let bottom=car?paintBox(i,k):themeBox(i),roster=car?carList():outfits();
    root.innerHTML=header+'<div class="shopLayout"><div class="roll locker">'+roster+'</div><div class="showroom">'+area+bottom+'</div></div>';
    scrollState(one('.locker'),v);
    one('.locker .chosen')?.scrollIntoView({block:'nearest',inline:'nearest'});
    revealPaint(one('.paintList',root));
    const good=booth.mount($('stage3D'),active={avatar:!car,id:i,col:c,accent:c,wrap:car?v.art[i]:0,foil:car&&i===9&&v.foil,studio:car&&i===5&&v.studio,glide:!car&&v.deployed===true,spin:v.spinning});
    if(!good)$('stage3D').innerHTML=shot(16)
 }
 function showBirds(root,header){
    const i=v.buddy,b=birds[i],mine=readyBird(s,i),on=s.buddy===i;
    const roster=birds.map((o,j)=>{
       let end=s.buddy===j?label('同行中','using'):readyBird(s,j)?icon('check'):icon('lock');
       return action('bird:'+j,'<i style="--tone:'+swatch(o.tone)+'">'+icon('wing')+'</i><div><strong>'+o.name+'</strong><small>'+o.role+'</small></div>'+end,'lockerItem'+(i===j?' chosen':''))
    }).join('');
    const tools=ibtn('rotate',v.spinning?'pause':'play',v.spinning?'停止旋转':'自动旋转')+ibtn('resetCam','aim','重置视角');
    let area='<div class="studio perch" style="--accent:'+swatch(b.tone)+'"><div class="studioLines"></div><div class="studioTitle"><small>NO. '+pad(i+1)+'　/　'+b.code+'</small><strong>'+b.name+'</strong></div><div class="worldStage" id="stage3D"></div><div class="studioTools">'+tools+'</div><div class="stageFoot">'+ibtn('turn:-1','left','左转')+'<span>'+b.role+'</span>'+ibtn('turn:1','right','右转')+'</div></div>';
    const perf=stats('巡航',Math.round(b.speed*3.6)+' km/h',b.speed/53)+stats('冲刺',Math.round(b.boost*3.6)+' km/h',b.boost/81)+stats('转向',Math.round(b.turn*180/Math.PI)+'°/s',b.turn/2.47)+stats('爬升',b.rise+' m/s',b.rise/48);
    let desc=mine?b.story:'完成「'+b.unlock+'」后加入。可在自由探索中载你飞行。';
    let call=mine?action(on?'befriend:-1':'befriend:'+i,on?'独自旅行':'设为同行','btn')+btn('rideBird:'+i,'乘风出发','main'):b.kind==='lanternCarp'?btn('yun:tide','去灯鲤渡','main'):b.kind==='clockwork'?action('minute:16','去修复','btn')+btn('wingtow','江上试飞','main'):action('event:'+b.via,icon('flag')+'前往修复','btn main');
    let bottom='<div class="machine birdDetail"><section class="performance">'+perf+'</section><div class="bottomBuy"><p>'+desc+'</p><div>'+call+'</div></div></div>';
    root.innerHTML=header+'<div class="shopLayout"><div class="roll locker">'+roster+'</div><div class="showroom">'+area+bottom+'</div></div>';
    scrollState(one('.locker'),v);
    one('.locker .chosen')?.scrollIntoView({block:'nearest',inline:'nearest'});
    const good=booth.mount($('stage3D'),active={bird:b,id:i,col:b.tone,accent:b.tone,spin:v.spinning});
    if(!good)$('stage3D').innerHTML=shot(12)
 }
 function carList(){
   return models.map(i=>{
      const o=catalog[i],mine=s.owned.includes(i);
      let end=s.car===i?label('装备中','using'):mine?icon('check'):o.film||o.cab||o.guest!=null?icon('lock'):label(cost(o.price));
      return action('model:'+i,'<i style="--tone:'+swatch(paint(i,s.paints[i]))+'">'+icon(i===6?'bolt':'car')+'</i><div><strong>'+o.name+'</strong><small>'+o.code+'</small></div>'+end,'lockerItem'+(v.car===i?' chosen':''))
   }).join('')
 }
 function outfits(){
   return themes.map(([name,t,detail,hue,tint],i)=>{
     let [desc,n]=colors[i],mine=s.themes.includes(i),end=s.theme===i?label('装备中','using'):mine?icon('check'):n?label(cost(n)):icon('lock');
     return action('costume:'+i,'<i class="swatch" style="--tone:'+swatch(t)+';--detail:'+swatch(detail)+';--glow:'+swatch(hue)+';--shade:'+swatch(tint)+'"></i><div><strong>'+name+'</strong><small>'+(mine?'飞翼与服装':desc)+'</small></div>'+end,'lockerItem'+(v.costume===i?' chosen':''))
   }).join('')
 }
 function paintBox(i,k){
    const o=catalog[i],mine=s.owned.includes(i),on=s.car===i,dirty=mine&&(s.paints[i]!==k||s.wraps[i]!==v.art[i]);
    const n=v.art[i],decal=wraps[n],ok=available(s,n),detail=v.vinyl||!ok;
    const c=paint(i,k),name=k<0?'原厂':paints[k][0],power=s.parts.engine,grip=s.parts.grip;
    const performance=stats('极速',Math.round((o.max+power*1.52)*3.6)+' km/h',(o.max+power*1.52)/47)+stats('氮气极速',Math.round((o.boost+power*1.97)*3.6)+' km/h',(o.boost+power*1.97)/62)+stats('起步加速',(o.acc+power*1.11).toFixed(1)+' m/s²',(o.acc+power*1.11)/23)+stats('转向',Math.round(o.steer*(1+.029*grip)*100),o.steer*(1+.029*grip)/1.34);
    let colors=[['原厂',o.paint],...paints].map(([name,c],a)=>action('recolor:'+(a-1),'<i style="background:'+swatch(c)+'"></i>','paintChip'+(a===k+1?' chosen':''),'title="'+name+'" aria-label="'+name+'"')).join('');
    let call=mine?dirty?'应用外观':on?'驾驶出发':'设为座驾':o.film?'去追光片场':o.cab?'去跑夜班车':o.guest!=null?'去七号车库':'购入　'+cost(o.price);
    let button=btn(!mine?o.film?'movies':o.cab?'cab':o.guest!=null?'after:'+o.guest:'buy:'+i:dirty||!on?'use:'+i:'driveHere',call,'main');
    let summary=detail?'<p class="artSummary">'+(ok?'':icon('lock'))+'<b>'+decal.name+'</b>　'+decal.desc+'</p>':'<p>'+o.notes+(!mine&&i===8?' 完成第五章也能获得。':'')+'</p>';
    if(!ok)button=btn('huntArt:'+n,'解锁条件','soft');
    if(v.vinyl)colors=wraps.map((a,j)=>action('wrap:'+j,(available(s,j)?'':icon('lock'))+'<b>'+pad(j+1)+'</b>','decalChoice'+(n===j?' chosen':''),'style="--h:'+swatch(a.key||c)+'" aria-label="'+a.name+'" title="'+a.name+' · '+a.desc+'"')).join('');
    let prefix=action('art',(v.vinyl?'涂装':'车漆')+icon('right'),'artLabel')+'<span>'+(v.vinyl?pad(n+1):name)+'</span>';
    return '<div class="machine"><section class="performance">'+performance+'</section><section class="colorsTray"><div>'+prefix+'</div><div class="paintList" role="group" aria-label="'+(v.vinyl?'车身涂装':'车身颜色')+'">'+colors+'</div></section><div class="bottomBuy">'+summary+'<div>'+(i===9&&mine&&!dirty?action('launch:4',icon('sea')+'开到江上','btn'):action('tryout',icon('flag')+(i===7?'日月巡灯':i===8?'三站试跳':i===5?'试播电台':i===6?'滨江试骑':'速环试驾'),'btn'))+button+'</div></div></div>'
 }
 function themeBox(i){
    let on=s.theme===i,mine=s.themes.includes(i);
    let [rule,n]=colors[i];
    const button=on?btn(g.active?'continue':'fly',g.active?'继续冒险':'自由飞行','main'):mine?btn('wear:'+i,'装备外观','main'):n?btn('unlock:'+i,'购入　'+cost(n),'main'):action('hunt:'+i,icon('lock')+'查看解锁条件','btn');
    return '<div class="machine styleDetail"><div><small>外观　 /　 '+(mine?'已拥有':'待解锁')+'</small><strong>'+themes[i][0]+'</strong><p>'+((signatures[i-8]?signatures[i-8]+'。':'')+(mine?(i===30?'云海线的七扇车窗记得你寄出的每一分钟。归还亮青灯，转寄亮金灯。在回忆册重寄，灯也会改变。':i===29?'十七路的报时燕捎来一副折纸飞翼。两枚小怀表的秒针会在展翼时走动，红绸沿着尾流翻飞。':i===28?'十二枚月令环绕花芯转动，四季的花色在金轮中交替亮起。尾迹会飘下细小的风铃。':i===27?'风吹开层层玉兰，羽尖洒落白色的花。碧色的叶片下，还能看见金线缝出的叶脉。':i===26?'海棠花窗展开成翼，金色窗棂里透出红茶和薄荷两种玻璃的光。转过街角，信封就从翼尖飘散。':i===25?'金燕的双旋翼逆向对转，迎风亮出两条分叉的燕尾，身后跟着一群小小的金燕。':i===24?'彩毽的方孔铜钱悬在羽根，三层锦翎展开，身后洒落小花毽。':i===23?'两卷山水迎风舒展，笔锋蘸着金色，丹砂印记一路随行。':i===22?'逆向旋转的橙青唱片，唱针随开翼动作落下，风里飞出小小的音符。':i===21?'四片蝶翼交替扇动，靛蓝色鳞片会在风里化作蝴蝶。':i===20?'两把花伞与金齿轮逆向旋转，风里飘着粉色的海棠。':i===19?'朱砂折扇迎风展开，身后落下一路细小的金扇。':i===14?'两翼的星盘会独立旋转，快速滑翔会洒下一路星屑。':i===13?'镂空月牙，用绯色和金色的弦月照亮夜航。':i===12?'展翼时长羽会随风拍动，身后飞出金色纸鹤。':i>=8?'在空中展开，快速滑翔时带出季节拖尾。':'改变飞翼、索线与拖尾颜色。衣橱的「随飞翼」可以配套换色。'):rule))+'</p></div><div class="styleSwatches">'+themes[i].slice(1).map(c=>'<i style="background:'+swatch(c)+'"></i>').join('')+'</div>'+button+'</div>'
 }
 function accessories(){
    let l=rankOf(s.xp);
    let items=parts.map((p,i)=>{
      let n=s.parts[p.id],max=n===3,ok=l>=p.lv,fee=price(p,n);
      const about='<div class="partTop"><span>'+icon(partGlyph[i])+'</span><div><h3>'+p.name+'</h3>'+progress(n)+'</div><strong>'+pad(n)+'<i> / 03</i></strong></div>';
      const up='<div class="partNumbers"><span>'+guides[i]+'</span><b>'+partValue[i](n)+'</b>'+(!max&&ok?icon('right')+'<b>'+partValue[i](n+1)+'</b>':'')+'</div>';
      let ctrl=max?label(icon('check')+' 满级','using'):ok?action('upgrade:'+i,'升级　'+cost(fee),'btn '+(s.cash>=fee?'main':'')):label(icon('lock')+' 等级 '+p.lv+' 开放');
      return '<section class="part">'+about+'<p>'+p.desc+'</p>'+up+'<div>'+ctrl+'</div></section>'
    }).join('');
    return '<div class="roll parts"><div class="partIntro">'+face(2)+'<div><b>修叔的工作台</b><p>改装会保持到下一次出发。动力、抓地力和氮气适用于所有车辆。</p></div>'+btn('events','赚取金币','soft')+'</div><div class="partGrid">'+items+'</div></div>'
 }
 function charge(title,amount,fn,desc){
    if(s.cash<amount){api.toast('还差 '+number(amount-s.cash)+' 金币。去完成挑战或收集磁带吧。');return}
    api.ask(title,desc+'　将花费 '+number(amount)+' 金币，剩余 '+number(s.cash-amount)+'。',()=>{
       if(s.cash<amount)return;
       s.cash-=amount;fn();book.persist();g.sound.fx('ding',.9);
       api.refresh();api.toast('已完成　 ·　 '+title)
    },'确定')
 }
 function equip(id){
    book.add('owned',id);s.paints[id]=v.cache[id];s.wraps[id]=v.art[id];s.car=id;
    if(!d.job){g.personal();g.tweaked()}
 }
 function wear(id){
    book.add('themes',id);s.theme=id;g.fly.pickTheme(id);g.tweaked()
 }
 function act(a,b){
    let i=Number(b);
    switch(a){
       case 'bird':v.buddy=i;break;
       case 'befriend':
          if(i>=0&&!readyBird(s,i))return;
          g.birds.change(i);
          api.toast(i<0?'已收回伙伴':birds[i].name+' 已同行'+(d.run?'　·　自由探索中生效':'　·　自由探索时可召唤'));break;
       case 'rideBird':
          if(!readyBird(s,i))return;
          api.go(()=>{
             g.birds.change(i);
             if(!g.active||d.run||!g.onFoot||g.yun?.s)d.openWorld('roof');
             if(!g.birds.s)g.birds.toggle();
             d.refresh(0,true);g.snap();d.savePoint()
          });return;
       case 'model':v.car=i;break;
       case 'recolor':v.cache[v.car]=i;break;
       case 'art':
          v.vinyl=!v.vinyl;
          if(v.vinyl)booth.side();
          if(!available(s,v.art[v.car]))v.art[v.car]=s.wraps[v.car];
          break;
       case 'wrap':v.art[v.car]=i;booth.side();break;
       case 'huntArt':
          if(i===12){api.action('cab');return}
          if(i===13){api.action('movies');return}
          if(i===17){
             v.car=7;v.art[7]=s.wraps[7];v.vinyl=false;
             api.toast('选日月巡灯，在三组灯阵中分别点亮 9、13、17 道灯门。',3.25);break
          }
          if(i===16){
             v.car=8;v.art[8]=s.wraps[8];v.vinyl=false;
             api.toast('三站试跳　·　预压起步，滚转中等金色区亮起，再锁定落地。',3.03);
             break
          }
          if(i===15){
             v.car=5;v.art[5]=s.wraps[5];v.vinyl=false;
             api.toast('选试播电台，读来信，给姐妹俩点七首歌。',2.89);
             break
          }
          if(i===14){
             v.car=6;v.art[6]=s.wraps[6];v.vinyl=false;
             api.toast(s.settings.touch&&!g.controls().pad?'选滨江试骑，点抬轮，金区点弹射，摆荡后点回车。':'选滨江试骑。按住 B 抬轮，金区按 E，空中摆荡后按 F。',3.17);
             break
          }
          api.toast(wraps[i].name+'　·　'+wraps[i].desc);
          api.push(i===2||i===6?'quests':i===5?'events':'archive',i===2||i===6?{n:i===2?0:6}:{page:i===3?'cats':i===7?'tapes':i===4?'photos':'all'});return;
       case 'costume':v.costume=i;break;
       case 'rotate':v.spinning=!v.spinning;break;
       case 'resetCam':booth.reset();return;
       case 'turn':booth.rotate(i*.57);return;
       case 'backstage':v.studio=!v.studio;g.sound.fx('ratchet',.48);break;
       case 'outrigger':v.foil=!v.foil;g.sound.fx('sponson',.67);break;
       case 'deploy':v.deployed=!v.deployed;break;
       case 'buy':
         if(catalog[i].film||catalog[i].cab||catalog[i].guest!=null||!available(s,v.art[i]))return;
         if(!s.owned.includes(i))charge('购入 '+catalog[i].name,catalog[i].price,()=>equip(i),'购买后会设为个人座驾，保留当前车漆。');
         return;
       case 'use':
         if(!s.owned.includes(i)||!available(s,v.art[i]))return;
         equip(i);book.persist();api.toast('已设为个人座驾'+(d.job?'，任务结束后生效。':''));break;
       case 'tryout':{
         let id=v.car,co=paint(id,v.cache[id]);
         api.go(()=>{
            d.openWorld('drive');
            if(id===7&&g.polar.begin(0,co,v.art[id])){d.savePoint();return}
            if(id===8&&g.skyroll.begin(0,co,v.art[id])){d.savePoint();return}
            if(id===5)g.gotoCar(2.716,.022,443.742,0,5,co);
            else if(id===6)g.gotoCar(2.94,.022,459,0,6,co);
            else g.gotoCar(574,.125,820,-Math.PI/2,id,co,true);
            g.car.mesh.userData.dress?.(v.art[id]);
            d.refresh(0,true);g.snap();d.savePoint();if(id===5){g.vanCast.key('b');return}
            g.toast(id===6?'滨江试骑　·　'+(g.controls().pad?'加速后按住 RB':s.settings.touch?'点抬轮起步':'加速后按住 B'):'速环试驾　 ·　 按 R 回到个人座驾',3.8)
         });return
       }
       case 'driveHere':api.go(()=>{
          if(!g.active||g.yun?.s)d.openWorld('drive');
          else{if(d.run)d.openWorld('keep');g.restartCar();d.savePoint();g.snap()}
       });return;
       case 'unlock':
          if(colors[i][1]&&!s.themes.includes(i))charge('购入 '+themes[i][0],colors[i][1],()=>wear(i),'购入后会装备这副飞翼。');return;
       case 'wear':
          if(!s.themes.includes(i))return;
          wear(i);book.persist();api.toast('已装备　 ·　 '+themes[i][0]);break;
       case 'hunt':
         if(i===31){api.action('wakeRide:north');return}
         if(i===30){api.action('yun');return}
         if(i===29){api.action('minute');return}
         if(i===28||i===27){api.action('petal');return}
         if(i===26){api.action('shops');return}
         if(i===25){api.action('flightclub');return}
         if(i===24){api.action('folks');return}
         if(i===23){api.action('paint');return}
         if(i===22){api.action('stereo');return}
         if(i===21){api.action('school');return}
         if(i===20){api.push('bazaar',{mode:3});return}
         if(i===19){api.action('bill');return}
         if(i>=15){api.action('airdesk');return}
         if(i===14||i===13){api.action('rings');return}
         if(i===12){api.push('map',{pin:'bell'+Math.max(0,[0,1,2,3,4].find(i=>!s.bells.includes(i))??0)});return}
         if(i>=8){api.push('archive',{page:'folio',plate:(i-8)*6});return}if(i===7){api.action('after:0');return}api.push(i===1||i===5?'quests':'archive',i===1||i===5?{n:i===1?1:6}:{page:i===2?'photos':i===4?'tapes':'cats'});return;
       case 'upgrade':{
          let p=parts[i],n=s.parts[p.id];
          if(n<3&&rankOf(s.xp)>=p.lv)charge('升级 '+p.name,price(p,n),()=>s.parts[p.id]++,p.desc+'。');return
       }
       default:return
    }
    api.refresh()
 }
 return {draw,act,key(k,repeat){if(page==='parts')return false;if(k==='q'||k==='e'){booth.rotate(k==='q'?-.38:.38);return true}return false},
    update(type,dt){if(page!=='parts')booth.frame(dt);return false},dispose(){booth.detach()}}
}
