import {dialogueOf} from './edition';
import {wharfHUD} from './wharfHUD';
import {letterInfo} from './wharfRun';
import {liveNote} from './firstnote';
import {light as squareLight,windowNote,visitCorner,lensNames,coverCount} from './streetnotes';
import {aisle07,lanes07,morningStalls} from './mornbook';
import {earlyCount} from './mornorder';
import {evKey,evMeter} from './evmeter';
import {rollMeter} from './rollmeter';
import {standHUD} from './standhud';
import {wakeHUD} from './wakeHUD';
import {towHud} from './towhud';
import {dingHUD} from './dinghud';
import {basketHUD} from './baskethud';
import {minuteHUD} from './minutehud';
import {petalHUD} from './petalhud';
import {plumeHUD} from './plumehud';
import {filmHUD} from './cinehud';
import {swiftHUD,swiftHelp} from './swifthud';
import {arcMeter} from './arcmeter';
import {cabHUD} from './cabhud';
import {inkNames} from './muralbook';
import {wallDisplay,brushHUD,gripState} from './wallhud';
import {lessonHud} from './school';
import {bellHUD} from './bellview';
import {aviaHud} from './aviahud';
import {shadowHUD} from './shadowhud';
import {coachHUD} from './coachhud';
import {mailHUD} from './mailhud';
import {orbitHUD,orbitButton} from './orbithud';
import {raceHUD} from './racehud';
import {skyMiles} from './twinloop';
import {names as rails,markers as railColors} from './skylines';
import {aperture,dwell} from './lanternair';
import {stormHUD} from './stormhud';
import {legends} from './atlas';
import * as T from 'three';
import {clockText,weather} from './sky';
import {cast,stages} from './story';
import {events,categories,medalFor,medalNames} from './events';
import {tapes,photos,cats,riding,rankOf,ranks,honors} from './atlas';
import {district,districtNo,districtTable} from './topo';
import {catalog} from './motors';
import {gameButtons,jumpMode,freeFoot} from './controls';
import {focused} from './cameraMotion';
import {icons} from './navigation';
import {$,one,all,cls,html,set,key,bars,setHidden,style,face,pad,len,cap,number,icon,swatch,timer,meter,ext,cost} from './design';
const {sin,cos,PI,hypot,abs}=Math;
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const ico={show:'fan',tape:'tape',theme:'wing',medal:'trophy',rank:'star',cat:'cat',photo:'camera',travel:'location',jump:'up',story:'wave'};
const longZone=['THE BUND','SHIKUMEN','PEOPLE’S SQUARE','JIANGNAN YARDS','LUJIAZUI','NORTH BUND','YU GARDEN','ORBIT LAB','HONGKOU','EXPO BAY','LINGANG CIRCUIT','PUJIANG STUDIOS','CLOUDPORT','HUANGPU RIVER'];
const turnMap={left:['左转','left'],right:['右转','right'],back:['掉头','repeat'],straight:['直行','up']};
const tags={route:'通过光门',circuit:'环道竞速',visit:'靠近目标',scan:'扫描',drift:'漂移',leap:'飞跃',combo:'连招',signal:'侦测',follow:'接收信号',ride:'搭载',hunt:'寻声',cargo:'限时护送',evade:'追逐',perch:'定点收索'};
const v=new T.Vector3(),t=new T.Vector3();
// Skip both string construction and style writes for subpixel camera drift.
// CSSOM can normalize translate3d(), so compare the integer coordinates.
function placeMarker(el,x,y){
   const left=Math.round(x),top=Math.round(y);
   if(left===el._left07&&top===el._top07)return;
   el._left07=left;el._top07=top;
   el.style.transform='translate3d('+left+'px,'+top+'px,0)'
}
const pctText=v=>Math.round(cap(v)*1000)/10+'%';
const isDone=(d)=>d.job?.kind==='drift'||d.job?.kind==='combo';
import {hintFor as chooseText} from './instructions';
export function hud(g){
 const d=g.d,book=g.book,save=book.save,options=()=>save.settings;
 let muted=false,stage=-1,tips=12,banner=0,call=0,prize=0,area=0,notice=0,next=0,parts=0,radarWait=0,update=0,prior='';
 let stack=[],hid=false,opened=false,badges=[],lastV=0,roll=0,musicId='',recent=-1,heading=0,guide='',lastLabel='',gain=0,turn=0,showCall=null,clientKey='';
 let off=false,vec=new T.Vector3();
 const pierHUD=wharfHUD(g),wakeUI=wakeHUD(g),evUI=evMeter(g),rollUI=rollMeter(g),standUI=standHUD(g),towUI=towHud(g),mini=$('mini'),fightUI=stormHUD(g),racingUI=raceHUD(g),spinUI=orbitHUD(g),postUI=mailHUD(g),busUI=coachHUD(g),tramUI=dingHUD(g),stageUI=shadowHUD(g),planeUI=aviaHud(g),bellUI=bellHUD(g),courseUI=lessonHud(g),wallUI=wallDisplay(g),paintUI=brushHUD(g),driverUI=cabHUD(g),slingUI=arcMeter(g),swiftUI=swiftHUD(g),cutUI=filmHUD(g),flowerUI=petalHUD(g),parcelUI=basketHUD(g),expressUI=minuteHUD(g),plumeUI=plumeHUD(g);
 const dot=$('aimDot07');
 let locked=false;
 function sight(){
    const p=g.p,h=g.fly.hint;
    const show=g.active&&!g.panel&&!hid&&g.angleMode===0&&!options().touch&&!g.controls()?.pad&&
       !g.yun?.s&&!p.marquee&&!p.zip&&!p.fork&&!p.swivel&&!p.wallRun&&!p.pounce&&
       !h.trial&&!h.long&&!h.hands&&!h.lookout&&freeFoot(g);
    setHidden(dot,!show);
    // Reuse the candidate used by the socket highlight. Never run a second
    // hook search here, or treat the currently held cable as a new target.
    const next=show&&!g.fly.busy&&!p.hooked&&!p.aim&&!p.trick&&!p.dive&&h.viewYaw!=null&&
       focused(g.cam,g.fly.focus,locked);
    if(next!==locked){locked=next;cls(dot,'focused',locked)}
 }
 function sync(){
    if(!g.cycle.s?.delivery)cls(document.body,'breakfastCut',false);
    const flight=g.onFoot;
    cls(document.body,'flying',flight);
    cls(document.body,'riding',!flight);
    cls(document.body,'inGame',g.active);
    $('hud').hidden=!g.active||hid;
    sight();
    $('tools').hidden=hid&&g.active;
    $('editorEntry').hidden=g.active;
    $('crewShift').hidden=g.active;
    $('crewShift').firstElementChild.className='portrait f'+g.book.save.lead;
    $('crewNow').hidden=!g.active||!!g.d.run||!g.book.save.paired;
    $('crewNow').firstElementChild.className='portrait f'+(1-g.book.save.lead);
    $('viewMap').hidden=$('camera').hidden=$('pause').hidden=!g.active;
    $('full').hidden=g.active||!document.fullscreenEnabled;
    $('phone').hidden=!g.active||hid||!options().touch;
    $('fps').hidden=!options().showFPS;
    const state=g.cycle.s?'bike':flight?'flight':g.p.foil?'sea':'land';
    if(state!==prior&&g.active){
       prior=state;tips=9;
       set('ps',flight?'减速':'刹车');set('pshift',flight?'冲刺':'氮气');
       set('pw',flight?'前进':'油门');set('pspace',flight?'飞索':'漂移');
       set('pf',flight?'互动':'下车')
    }
 }
 function clear(){
    if(firstLit){cls($(firstLit),'blink07',false);firstLit=''}
    cls($('goalBox'),'first07',false);
    $('sideBell').hidden=true;cls($('hud'),'posting07',false);
    stage=-1;banner=call=prize=area=notice=0;radarWait=next=0;
    prior='';stack=[];hid=false;recent=-1;showCall=null;lastLabel='';guide='';musicId='';tips=10;
    for(let id of ['tideTrial','tideDial','v08Post','splash','notice','radioCall','area','prizes','way','combo','sqLive','routeInfo','pursuit','watch','interact','railHud','rollPin','lockCurve'])$(id).hidden=true;
    $('scanMarks').replaceChildren();badges=[];sync()
 }
 function visibility(){hid=!hid;sync()}
 function tell(txt,seconds=2.25){
    if(banner>0&&options().touch&&innerHeight<570){$('splash').hidden=true;banner=0}
    notice=seconds;set('notice',chooseText(g,txt));$('notice').hidden=false
 }
 function zone(k,fresh){
    if(k===recent)return;recent=k;
    if(g.skyway.s||d.job||!g.active||banner>0)return;
    set(one('#area b'),districtTable[k][1]);set(one('#area span'),fresh?'发现新区域   +95':longZone[k]||districtTable[k][5]);
    $('area').hidden=false;area=2.41
 }
 function title(name,sub){
    if(!options().captions)return;
    let el=$('splash');
    set(one('b',el),name);set(one('small',el),sub);
    el.hidden=false;banner=name==='GO !'?.79:2.28;el.classList.toggle('short',banner<1)
 }
 function say(n,text,secs=4.41){
    const seconds=g.sound.speak(text,n),line=dialogueOf(text);
    if(line!==text)secs=Math.max(secs,1.55+line.length*.132);
    if(seconds)secs=Math.max(secs,seconds+.53);
    if(!options().captions)return;
    const a=cast[n];let el=$('radioCall');
    el.innerHTML=face(n)+'<article><b>'+a.name+' '+bars(9)+'</b><p>'+chooseText(g,line)+'</p></article>';
    style(el,'color',a.color);call=secs;showCall=[n,text];el.hidden=false
 }
 function flash(e){if(stack.length<9)stack.push(e)}
 function awards(){
    if(prize>0||banner>0||!stack.length)return;
    let e=stack.shift(),q=$('prizes');
    q.hidden=false;
    q.innerHTML='<div>'+icon(ico[e.kind]||'star')+'</div><article><strong>'+e.name+'</strong><small>'+e.body+'</small></article>';
    style(q,'color',e.kind==='cat'?'#ffbe76':e.kind==='tape'?'#ff8bac':e.kind==='photo'?'#9befff':'#ffe076');
    prize=2.97
 }
 const projected=[0,0,false];
 function project(point,dy=0){
    let a=v.set(point.x,(point.y||0)+dy,point.z).applyMatrix4(g.cam.matrixWorldInverse);
    let back=a.z>-.001;const left=a.x<0;
    a.projectCam=false;a.applyMatrix4(g.cam.projectionMatrix);
    let x=(a.x+1)*.5,y=(1-a.y)*.5;
    if(back){x=left?0:1;y=.57}
    projected[0]=x*innerWidth;projected[1]=y*innerHeight;projected[2]=back;return projected
 }
 function target(){
    const box=$('way'),p=g.p,q=d.goal,j=d.job,scan=d.scan,touch=options().touch;
    const wrist=scan&&g.cam.userData.wrist?.dial;
    const zone=wrist?.power>.18?wrist.zone:null;
    cls($('hud'),'watchOpen',!!zone);
    const W=innerWidth,H=innerHeight;
    if(!q||j?.kind==='circuit'&&g.race.s.off<.4||j?.kind==='lift'&&d.lift){
       setHidden(box,true)
    }else{
       let [x,y,b]=project(q,j?.kind==='route'&&q.y>4?0:j?.kind==='follow'?2.7:3.11);
       const space=innerWidth<760?34:57,top=innerHeight<481?61:97;
       let left=space,right=innerWidth-space,bottom=innerHeight-(touch?(innerWidth<620&&innerHeight>560?223:119):107);
       let len0=dist(p,q),dy=(q.y||0)-g.y;
       let cardinal=0;
       if(x<left)cardinal=-1;
       if(x>right)cardinal=1;
       const hot=y<top||y>bottom||cardinal||b;
       let center=j?.kind==='route'&&q.y>3&&!j.relay;
       if(j?.marine&&!hot)y-=cap(26+3630/Math.max(25,len0),23,innerHeight*.157);
       if(center&&!hot)y-=cap(23+5500/Math.max(24,len0),23,122);
       x=cap(x,left,right);y=cap(y,top,bottom);
       if(cardinal&&y<innerHeight*.304)y=innerHeight*.364;
       if(y<top+39&&x<innerWidth*.29)y=top+71;
       if(x>innerWidth*.78&&y<top+23)y=top+32;
       if(touch&&innerWidth<635&&innerHeight>510)y=Math.max(y,Math.min(149,innerHeight*.233));
       if(zone&&x>=zone.left*W-32&&x<=zone.right*W+32&&y>=zone.top*H-32&&y<=zone.bottom*H+35)
          y=Math.min(bottom,zone.bottom*H+36);
       let close=len0<5.2&&abs(dy)<7;
       setHidden(box,close||j?.kind==='taxi'&&len0<72||j?.marine&&!hot&&len0<31||!options().guidance&&!hot);
       if(!box.hidden){
          placeMarker(box,x,y);
          cls(box,'off',hot);cls(box,'airGoal',center&&!hot);
          style(box,'rot',(cardinal?cardinal*90:y>=bottom-2?180:0)+'deg');
          let elevation=!j?.openY&&!q.isCar&&abs(dy)>12&&!['signal','photo'].includes(j?.kind);
          set('meters',len0<11&&elevation?(dy>0?'↑ ':'↓ ')+len(abs(dy)):len(len0))
       }
    }
    if(scan){
       let arr=d.scanItems,used=[];
       // Keep the nearest returns readable. Hidden labels still have
       // their own bearing and range on the wrist compass.
       if(zone)used.push([zone.left*W-4,zone.top*H-7,zone.right*W+4,zone.bottom*H+7]);
       let narrow=touch&&H>W;
       if(notice>0){
          let y=H*(W/H<=.93&&zone?.43:narrow?.36:banner>0?.38:.22);
          used.push([W*.189,y-6,W*.811,y+43])
       }
       if(narrow){
          used.push([0,0,W,111],[0,H-Math.min(.37*H,278),W,H],[0,H*.596,104,H],[W-119,H*.57,W,H])
       }else{
          const edge=touch?H-147:H-85;
          used.push([0,0,Math.min(405,.36*W),132],[0,H-223,216,H],[W-255,H-231,W,H],[0,edge,W,H])
       }
       for(let i=0;i<arr.length;i++){
         let p=arr[i];
         if(!badges[i]){
           let b=document.createElement('div');$('scanMarks').appendChild(b);badges.push(b)
         }
         let b=badges[i],r=dist(p,g.p),[x,y,h]=project(p,3.65);
         const half=Math.min(W*.393,(p.name?.length||4)*(narrow?6.6:7.8)+(narrow?51:58)),hh=narrow?16:18;
         if(h||x<16||x>W-16||y<66||y>H-62||r>scan.age*243||p.done||
            q&&q.x===p.x&&q.z===p.z&&!box.hidden){setHidden(b,true);continue}
         x=cap(x,half+5,W-half-5);
         let adjusted=null;
         for(let shift of [0,-2*hh,2*hh,-4*hh,4*hh]){
            const by=y+shift;
            if(by<66||by>H-62||used.some(([l,t,r,b])=>x+half>l&&x-half<r&&by+hh>t&&by-hh<b))continue;
            adjusted=by;break
         }
         if(setHidden(b,adjusted===null))continue;
         y=adjusted;used.push([x-half,y-hh,x+half,y+hh]);
         placeMarker(b,x,y);
         style(b,'color',icons[p.kind]?.[1]||'#ffed97');
         html(b,icon(ico[p.kind]||'wave')+'<span>'+p.name+' <em>'+Math.round(r)+'m</em></span>')
       }
       for(let i=arr.length;i<badges.length;i++)setHidden(badges[i],true)
    }else if(badges.length){badges=[];$('scanMarks').replaceChildren()}
 }
 let firstLit='';
 function job(){
    let j=d.job,o=d.step,r=d.run,q=d.goal,group=r?.story?'story':'play';
    let tag=(!j?'自由探索':r.story?'第 '+pad(r.i+1)+' 章　'+r.e.name:r.e.name);
    let phase=j&&r.e.jobs.length>1?pad(r.k+1)+' / '+pad(r.e.jobs.length):'';
    let task=j?j.title:q?q.name:district(g.p);
    let info=j?(j.hint||''):q?'跟随地图上的路线':'按 M 选择去处，按 G 扫描附近回响';
    let metric='',accent='',hint='',pct=-1,watch='',count=0;
    if(j){
       let kind=j.kind;
       if(kind==='escort'){
          let a=g.pageant.s;
          if(a){
             task=(a.phase==='chase'?'追上':'')+a.target.name+'　'+(a.index+1)+' / '+a.team.length;
             phase=a.caught+' / '+j.lights+' 灯';
             count=j.lights;pct=a.caught/count;
             info=a.phase==='chase'?(a.assist?'按住空格追踪灯车。':d.context?'按 F 收索登车。':'按住空格追赶，93 米内按 F 登车。') :
             a.phase==='spring'?'保持惯性，靠近时按 F 登车。':a.phase==='finale'?'你让整条街都亮起来了。':
             a.phase==='launch'?'按空格弹射，飞向下一辆灯车。':
             a.assist?'按住空格，自动对位和收索。':'A / D 换位，按住空格，金区松手。';
             if(a.job.danger&&a.phase==='deck'&&!a.assist)info='A / D 换位，E 跳跃，C 俯身。'
          }
       }else if(kind==='pedal'){
          const next=o.points[o.index];
          count=o.points.length;phase=ext(o.index,count);pct=o.index/count;
          let done=g.cycle.s?.delivery,l=next?dist(g.p,next):0;
          if(done){task=j.customer+'收到了';phase='已签收';pct=1;info='把回单收好。'}
          else{
            task=(next?.name||j.name)+(o.credits?'　−'+o.credits.toFixed(2)+' s':'');
            if(o.ready)info='按住 W 骑行，A / D 转向。T 开关领航。';
            else info=(next?.mark===4?l<11.76?'按 F 交给'+j.customer+'。':'骑到'+j.customer+'身边，按 F 交单。':next?.mark===1?o.hitGate===o.index?'路口已回应，穿过金色路标。':'金色路标前 25 米内按 F 响铃。':next?.mark===2?'在青色路标前约 15 米按 E 提车。':next?.mark===3?'紫色路标前约 15 米按 B 回旋。':d.pilot?'领航中，按住 W 骑行，Shift 冲刺。':'Shift 冲刺，T 切换领航。')
          }
       }else if(kind==='regatta'){
          const dest=o.points[o.index];
          count=o.points.length;phase=ext(o.index,count);pct=o.index/count;
          let lead=o.ghostUnits.length?'第 '+o.place+' / '+(o.ghostUnits.length+1)+' 名　':'';
          task=lead+(dest?.name||'到达')+(o.credits?'　−'+o.credits.toFixed(1)+' s':'');
          if(!o.ready)info=dest?.mark===1?'金羽门前 20 米左右按 E，腾空通过。':dest?.mark===2?'进入粉色门前 38 米，按 F 鸣笛。':'沿水面箭头通过航标。按 T 切换领航。'
       }else if(kind==='route'||kind==='lift'){
          count=o.points.length;phase=ext(o.index,count);pct=o.index/count;
          if(j.relay)info=g.onFoot?'沿着江岸往北摆荡，依次飞过四座桥头。':'按 W 出发，沿江向北。按 F 下车也能用飞索。';
       }else if(kind==='hunt'){
          count=o.points.length;phase=ext(o.taken.length,count);pct=o.taken.length/count;
          if(q)metric='最近   '+len(dist(q,g.p))
       }else if(kind==='ride'){
          pct=o.ride/j.distance;
          if(g.p.board?.kind===j.ride){info='保持站立，正在收听移动信号。';phase=Math.floor(o.ride)+' / '+j.distance+' m'}
          else if(g.onFoot)metric=chooseText(g,'靠近按 F 收索')
       }else if(kind==='evade'){pct=g.escape/5;info=o.ready?j.hint:'拉开 49 米以上，保持 5 秒。'}
       else if(kind==='follow'){pct=o.heard/j.need;phase=o.ok?'接收中 '+Math.floor(pct*100)+'%':Math.floor(pct*100)+'%';info=o.ok?'跟住无人机，保持在 '+j.r+' 米内。':j.hint}
       else if(kind==='cargo'){
          pct=o.integrity/j.integrity;
          phase='完好度　'+Math.floor(100*pct)+'%';if(pct<.4)accent='warn';
          if(!g.onFoot&&r.story)info='沿着地面箭头走，转弯前松开油门。'
       }else if(kind==='circuit'){
          let a=g.race.s;phase=j.rally?'第 '+a.sector+' / '+a.map.cuts.length+' 段':'第 '+a.lap+' / '+a.needed+' 圈';
          if(j.rally)count=a.map.cuts.length;task='名次  '+a.place+' / '+(a.rivals.length+1);
          pct=cap(a.km/(a.needed*a.trackDist));
          if(a.off>.35)info='脱离赛道，按 R 回到最近位置。';
          else if(a.wrong>.43)info='逆向行驶，请掉头。';
          else if(!o.ready)info='剩余 '+len(Math.max(0,a.needed*a.trackDist-a.km))+(a.ghost?'    个人影子 '+(a.delta>=0?'+':'')+Math.round(a.delta)+' m':'');
          if(a.wrong>.43||a.off>.35)accent='warn';
          else if(j.rally){
             let k=a.rivals.find(o=>o.place===1);
             if(k&&a.time>3.9&&!a.ghost)info+='  ·  落后 '+len(Math.max(0,k.distance-a.km));
             if(a.pulse>0)info='尾流加速　'+a.pulse.toFixed(1)+' 秒';
             else if(a.charge>=1&&!a.pulses&&a.time<9)info='已蓄满尾流，按 Shift 超车'
          }
       }else if(kind==='leap'){phase='目标  '+j.target+' m';pct=o.value/j.medals[0];if(o.value>0)task=o.value.toFixed(1)+' m'}
       else if(isDone(d)){
          let score=Math.floor(o.score),target=j.target*(r.assist?.6:1);pct=score/j.medals[0];phase=score>=target?r.assist?'辅助达标':medalNames[medalFor(r.e,score)]:'目标 '+Math.ceil(target);
          task=number(score)+' 分';if(score>=target)info=r.assist?'已达标，按 Enter 结算。':score>=j.medals[0]?'金牌达标，按 Enter 结算或挑战最高分。':'下一枚奖牌 '+number(score<j.medals[1]?j.medals[1]:j.medals[0])+' 分，按 Enter 结算。'
       }
       if(kind==='combo'&&g.p.repeatMove&&g.p.comboTime>0)info='重复招式得分降低。试试收索、弹射或换个方向翻滚。';
       if(o.seconds){
         let left=Math.max(0,o.left);
         watch=(o.ready?'<small>等待出发</small>':'')+icon('time')+'<b>'+timer(left)+'</b>';
         cls($('watch'),'warn',left<13)
       }
       if(kind==='perch'&&q&&dist(g.p,q)<j.r&&abs(g.y-q.y)<10)info='按 G 扫描，接通广播。';
       if(kind==='swift'){
          const s=o.swift,relay=s.v.count>1;
          tag='金燕飞行社　/　'+pad(j.index+1);
          phase=s.assist?'示范':relay?s.n+' / '+s.v.count:s.v.place;
          task=s.v.name;
          pct=relay?s.n/s.v.count:s.hits?1:s.n?.77:s.window?.62:s.started?.31:0;
          count=relay?s.v.count:0;
          info=swiftHelp(g,s)
       }
       if(kind==='mural'){
          const v=o.paint;
          tag='飞檐绘卷　/　'+pad(j.index+1);phase=(v.lap+1)+' / 3　'+inkNames[v.lap];
          task=j.name+'　'+v.score+' 分';count=3;pct=v.progress;
          info=(o.ready?'飞檐三圈，描线、上色、点灯。':(v.assist?'辅助　':'')+'颜料 '+v.hits+'/12　金粉 '+v.gold+'/12　'+(r.assist?'铜牌上限':'金牌 90 分'))
       }
       if(kind==='bellride'){
          let b=o.bell;
          tag='风铃追航　/　'+pad(j.index+1);task=j.name+'　'+number(b.score)+' 分';
          count=j.count;pct=b.knot/count;phase=ext(b.knot,count);
          info=b.assist?'辅助示范中　·　最高铜牌':
             o.ready?(j.tier?'左右对准花印，进金区再松手':'金色松手，腾空再按住。按 T 看示范。'):
             '金弧 '+b.perfect+'　·　花印 '+b.petals+'　·　'+(r.assist?'辅助铜牌':'金牌 '+number(j.gold)+' 分')
       }
       if(kind==='airpass'){
          let s=o.cloud;
          tag='纸鸢接力　/　'+pad(j.index+1);task=j.name;
          count=j.points.length;pct=o.index/count;phase=ext(o.index,count);
          info=s.assist?'辅助连飞　·　上限铜牌':s.phase==='return'?'回收索已接通　·　计时继续':
             s.phase==='draw'?'虚线是当前轨迹，圆点是金弦落点':
             o.ready?['自动瞄准，练习松手时机','上下瞄准，左右自动修正','双轴瞄准，留意纸鸢移动','强侧风，落点已预估风偏'][s.tier]:
             '正中 '+o.centers+' 次　·　最佳连中 '+s.best+' 次';
          if(!o.ready&&s.phase==='draw'&&s.tier>=2&&s.net)info='侧风 '+(s.net.breeze>0?'→ ':'← ')+abs(s.net.breeze).toFixed(1)+'　·　小圆点为金弦落点'
       }
       if(kind==='orbit'){
          let f=o.orbit;
          tag='星轨十六景　/　'+pad(j.i+1);
          phase=f.assist?'辅助中':j.dir>0?'顺时针':'逆时针';
          task=j.name+'　'+j.target.name;
          info=o.ready?(f.assist?'辅助开启，按住 4 直到飞出。':'按住 4，金色提示亮起再松手。'):f.cut?'穿过金色终点！':f.miss>0?f.out?'再绕一圈，等松手提示。':'漏过一盏，下一圈补上。':f.golden?'现在松手！':f.out?'星灯已齐，等待松手提示！':'星灯 '+o.index+' / '+f.count+'　·　'+(f.reel?f.neutral?'保持绳长':f.reel>0?'放长绳索':'收短绳索':'继续环绕');
          pct=(o.index+(f.cut?.7:0))/j.points.length
       }
       const mouseLook=o.ready&&!options().touch&&!g.controls().pad;
       if(o.ready&&j.move==='air'&&kind!=='combo'&&kind!=='orbit'&&kind!=='airpass'&&kind!=='bellride'&&kind!=='mural'&&kind!=='swift')info=mouseLook?'鼠标对准光门，按住左键起飞。':'按住空格起飞。A / D 微调方向，穿过金色光门。';
       if(o.ready&&j.move==='glide')info=mouseLook?'鼠标对准前方，按 E 展翼，Shift 冲刺。':'按 E 展翼出发。A / D 控制方向，Shift 冲刺。';
       if(!g.onFoot&&kind==='visit')info=o.parkBrake?'正在减速，停稳后按 F 下车。':'减速后按 F 下车，走向光标。';
       if(kind==='photo'&&d.context?.fn==='photo')info='已到取景位，按 P 举起相机。';
       if(o.ready&&kind==='circuit')info=j.rally?'W 发车，T 领航，跟车蓄力。':'按 W 发车，方向键也能驾驶。'
    }
    let board=g.skyway.s;
    if(board){
       const hit=board.points,medal=board.race?medalFor(j,hit):0,level=medalNames[r?.assist?Math.min(1,medal):medal];
       phase=board.race?(medal?level:'目标 '+number(j.target)):'第 '+(board.lap+1)+' 圈';
       tag=board.line.data.name+'   /   '+(board.race?'虹轨挑战':'自由滑行');
       task=number(hit)+' 分　'+Math.floor(board.progress*100)+'%';pct=board.progress;
       info=board.onset?'按 W 出发，A / D 换道，红跳紫蹲。':board.assist?'自动换道中，跳跃和俯身由你控制。':board.race?'命中 '+board.cleared+' / '+board.line.phrases.length+'　最高 '+board.best+' 连　翻板 '+board.flips+' 次':'滑行 '+len(board.ridden)+'　已获 '+board.paid+' 金币'
     }else if(!j&&(g.p.deck?.loop||g.cycle.s?.loop)){
       let u=g.p.deck||g.cycle.s.loop;
       let dir=cos(g.p.a-u.a)>0;
       pct=dir?u.s/skyMiles:1-u.s/skyMiles;
       tag='双虹高架　/　'+(dir?'东环 → 西环':'西环 → 东环');
       phase=d.pilot?'领航中':'手动';
       task='距出口 '+len((1-pct)*skyMiles)+'　高度 '+Math.round(u.y)+' 米';
       info=d.pilot?'按住油门，转向可暂时接管。':'沿箭头加速，按 T 开启领航。'
     }else if(g.cycle.s&&!j){
       tag='二八大杠  /  自由骑行';
       phase=d.pilot&&q?'领航':len(save.stats.pedal);
       info='按 B 回旋，空格跃起接飞索，Q 下车。'
     }else if(!j&&g.p.foil){
       tag='海燕 77  /  水上巡航';
       phase=d.pilot&&q?'领航':save.landings.length+' / 20 船台';
       info=q?'沿水面箭头航行，靠近蓝色灯柱即可上岸。':'按 E 跃浪，按 F 弹射起飞。蓝色灯柱是船台。'
    }else if(!j&&g.onFoot&&!q){
       if(g.fly.towReady){
          task='白浪鸥在江心等你';tag='四桥逐浪　/　接上牵引索';
          info=g.controls().pad?'左摇杆下拉，按住 A 贴水飞行。':options().touch?'下拉摇杆，按住飞索开始滑水。':'按住 S 和左键，顺江滑水。'
       }else info=g.fly.longMode?(options().touch&&!g.controls().pad?'按住长索，亮金时松手。摇杆上下调绳长。':'按住左键，亮金时松手。W 收短，S 放长。'):'X 接入虹轨，M 选地点，G 扫描附近回响。'
    }
    if(!j&&g.onFoot&&(!q||q.kind==='market')&&!g.heat&&!g.p.air&&!g.p.board&&!g.cycle.s&&!g.birds.s&&g.p.y<1.716){
       const lane=aisle07(g.p),stand=morningStalls[q?.index];
       if(lane>=0){
          const here=d.context?.fn==='scale07',at=!stand||d.context?.o?.id===stand.id;
          tag='永安菜场';phase='小票 '+earlyCount(save.early)+' / 48';
          task=stand?stand.name:here?d.context.o.name:lanes07[lane]?.label||'四巷口';
          info=here&&at?'帮街坊配齐纸条上的货':stand?(d.pilot?'按住前进，自动走到摊前':'跟着黄色箭头走'):'沿彩旗走，到摊前帮忙过秤'
       }
    }
    let bird=g.birds.s;
    if(bird){
       tag=bird.bird.name+'   /   机巧伙伴';
       phase=bird.pilot?'领航':bird.throttle?'巡航':'自由飞行';
       task=q?q.name:district(g.p)+'　'+len(bird.distance);
       info=bird.pilot?'正在前往目标，左右转向或减速可接管。':q?'按 T 开启伙伴领航。':options().touch&&!g.controls().pad?'上升、下降控制高度，点飞索跳下接绳。':'E 上升　C 下降　Q 巡航　空格接飞索'
    }
    if(bird?.bird.kind==='lanternCarp'){
       const pad=g.controls().pad,touch=options().touch&&!pad;
       let hold='空格',jump=touch?'「鱼跃」':'B';
       pct=bird.surge?1-bird.surge/2.62:bird.shoal;
       phase=bird.surge?bird.peak?'金弧':'鱼跃':bird.shoal===1?'潮满':'蓄潮 '+Math.floor(100*bird.shoal)+'%';
       info=bird.surge?bird.peak?'按 '+hold+' 借势跃出！':'越过浪尖时，接回飞索':bird.shoal===1?'按 '+jump+' 鱼跃，金弧时按 '+hold+' 跃出':'贴水飞行，保持在 14 米以下蓄潮'
    }
    if(bird?.bird.kind==='clockwork'){
       const pad=g.controls().pad,touch=options().touch&&!pad;
       if(bird.tow){
          tag='燕返　/　报时燕';phase=bird.tow.phase==='catch'?'归座':bird.tow.hot?'金弧':'引索';
          info='';task=q?.name||district(g.p)
       }else if(!bird.pilot){
          info=touch?'长按「燕返」挂索，金格松手。点「回座」收索。':'长按空格挂索，金格松手。Q 收索回座。'
       }
    }
    const airRec=!j&&g.p.board?.kind==='airmail'?g.p.board:null;
    if(airRec){
       let {y,line,stage,vy,held}=airRec,goal=line.levels[stage],now=Math.round(y);
       let hot=abs(y-goal)<aperture;
       let fresh=stage<2;
       tag='云中来信　/　'+line.name;
       phase=fresh?(stage+1)+' / 2':save.skyMail.length+' / 6';
       pct=fresh?held/dwell:1;
       task=fresh?now+' m　'+(hot?'≈':y<goal?'↗':'↘')+'　'+goal+' m':line.place+'　'+now+' m';
       let ctrl=options().touch?'推摇杆升降':g.controls().pad?'左右扳机升降':'W 升　S 降';
       info=fresh?hot?abs(vy)>3.73?'松手，保持高度！':'保持高度　'+Math.round(held/dwell*100)+'%':ctrl+'　目标附近松手':'已收信　'+ctrl;
       if(fresh&&hot)phase=icon('check')+' '+phase
    }
    const wind=!j&&g.onFoot&&g.p.swivel;
    if(wind){
       const target=wind.target;
       tag='环楼飞索　/　'+(wind.dir>0?'顺时针':'逆时针');
       phase=target.i>=0?save.crowns.length+' / 16':Math.floor(wind.travel)+' 米';
       task=target.name+'　'+wind.laps+' 圈';
       info=target.i>=0&&save.crowns.includes(target.i)?'此处已留印，左右转向调整飞出角度。':target.i>=0?'绕满一圈留下印记，金色时松手加速。':'左右微调方向，金色时松手弹射。';
       pct=wind.accum/(2*PI)%1
    }
    const ship=!j&&g.p.board?.liner;
    if(ship){
       let v=g.rose.status(),pad=g.controls().pad,touch=options().touch;
       task=v.hot?v.name+'　'+(v.done?'可重拍':'可留影'):'下一景　'+v.name;
       phase=icon('camera')+' '+v.count+' / 10';
       tag='海棠号　/　'+g.rose.perspectives[g.rose.angle];
       info=v.hot?(touch?'点留影':pad?'按 ↑ 拍照':'G 留影')+'　'+(touch?'点视角切换机位':pad?'按右摇杆换机位':'V 切换机位'):'约 '+v.left+' 秒后可留影　'+(touch?'夜市可选景':pad?'按 ← 打开夜市':'T 打开夜市');
       pct=v.percent
    }
    const leap=g.spring.active;
    if(!j&&leap&&g.p.air&&!wind){
       const o=options(),touch=o.touch&&!g.controls().pad,assist=touch?'点回车':'F 回车';
       tag='飞索回车　/　'+(leap.auto?'收索中':leap.spin&&leap.hook?'金燕接力':leap.spin?'空翻':leap.hook?'摆荡':'弹射');
       phase=Math.round(leap.car.speed*(o.metric?3.6:2.237))+(o.metric?' km/h':' mph');
       task='座驾　'+len(leap.dist);
       info=leap.auto?'收索落座　·　俯冲可以松开':leap.okay?(touch?'点飞索摆荡':'按住空格摆荡')+'　·　'+assist:'先飞高一点，让开路上的遮挡。';
       pct=leap.auto?Math.min(1,leap.auto.t/leap.point.path.span):Math.max(0,1-leap.dist/154)
    }else if(!j&&!q&&g.spring.can())info=options().touch&&!g.controls().pad?'点左钩或右钩过弯，亮金时再点一次。':'按 '+(g.controls().pad?'LB 挂角索，摇杆选弯':'Q 挂角索，A 或 D 选弯')+'。按 '+'E 弹射，F 回车。';
    if(g.skyroll.can()&&!q&&!g.skyroll.lesson()){
       tag='潮汐拉力　/　R 16';phase='滚转 '+save.stats.roll16;
       task='腾空滚转';
       info=options().touch&&!g.controls().pad?'点预压再冲上跳台，在金色区点锁定。':'按 B 预压悬挂，冲上跳台。在金色区再按 B 锁定落地。'
    }
    if(g.vanCast.allowed()&&!q&&!g.turns.s){
       tag='飞燕送货车　/　V 08';phase='已回信 '+save.stats.vanLetters+' / 7';
       task='移动电台';info=options().touch&&!g.controls().pad?'停稳点「开厢」，给听众点歌。':'停稳按 B 打开后厢，给听众点歌。'
    }
    if(g.wheelie.can()&&!q){
       const pad=g.controls().pad,press=options().touch&&!pad;
       tag='流火机车　/　M 77';phase='金弧 '+save.stats.kick77;
       task=save.stats.chain77?'雨燕归巢　'+save.stats.chain77:'抬轮接飞索';
       info=press?'点抬轮起步。金区点冲刺，或点弹射，接飞索再点回车。':'按住 B，金区松手可冲刺。金区按 E，摆荡后按 F 回车。'
    }
    const bend=g.turns.s;
    if(!j&&bend){
       tag='街角飞索　/　'+(bend.dir===1?'右转':'左转');
       task=bend.gold?'金弧出弯':bend.flow?'抓住金弧加速':'已锁定路口';
       phase=bend.lead?len(bend.lead):Math.round(bend.flow*100)+'%';
       info=options().touch?'两边的钩都能加速。踩刹车可以脱索。':(g.controls().pad?'摇杆选方向，金色时再按 LB':'A 或 D 选方向，金色时再按 Q')+'。踩刹车脱索。'
    }
    let off=!!g.fly.hint.lookout||!bend&&!leap&&!wind&&!j&&!q&&!board&&!airRec&&!ship&&(bird?bird.prompt<=0:tips<=0);
    const corner=g.streetVisit;
    if(corner&&!q&&!j&&!board&&windowNote(g)===corner&&g.y<37){
       const people=coverCount(corner,save.settings.crowd);
       tag='玉兰街拍';phase=corner.from+'约片';task=corner.p.name;
       info='等花心亮起按 P 定格。头版要'+lensNames[corner.shot]+(people?'，至少 '+people+' 人。':'。');
       off=false
    }
    const ferry=g.riverPost&&letterInfo(g,g.riverPost);
    if(ferry){
       tag='渡口信箱';phase=ferry.phase;task=ferry.task;info=ferry.text;pct=ferry.pct;off=false
    }
    const debut=liveNote(g);
    if(debut){
       off=false;task=debut.label;info=debut.text;
       phase=debut.phase;tag=debut.tag;pct=debut.pct;count=3
    }
    const led=debut?.key||'';
    if(led!==firstLit){
       if(firstLit)cls($(firstLit),'blink07',false);
       if(led)cls($(led),'blink07',true);
       firstLit=led
    }
    cls($('goalBox'),'first07',!!debut);
    setHidden($('goalBox'),off||!!bird?.tow&&!q);
    set('part',tag);
    html('state',phase);
    set('task',task);set('info',debut||ferry?info:chooseText(g,info));
    cls($('goalBox'),'warn',accent==='warn');
    if(pct>=0){
       let bar=$('ticks');setHidden(bar,false);style(bar,'progress',pctText(pct));
       if(count>0)style(bar,'segment',(100/count)+'%');else style(bar,'segment','101%')
    }else setHidden($('ticks'),true);
    if(watch)html('watch',watch);
    setHidden($('watch'),!watch);
    html('tally',icon('tape')+'<b>'+pad(save.tapes.length)+'</b><span> / 28</span>');
    html('cash',cost(save.cash));
    setHidden($('pursuit'),g.heat===0);
    if(g.heat){
       let txt=g.caught>0?'注意包围':g.escape>.05?'脱离中   '+(5-g.escape).toFixed(1)+'s':'正在追踪';
       html('pursuit','<span>'+icon('star').repeat(g.heat)+'</span><b>'+txt+'</b>'+meter(g.caught>0?g.caught/4:g.escape/5))
    }
 }
 function streetTip(){
    const el=$('sqLive'),o=g.streetVisit;
    if(!o){setHidden(el,true);return}
    if(d.run||Math.hypot(o.x-g.p.x,o.z-g.p.z)>60)g.streetVisit=null;
    if(windowNote(g)!==o||g.p.air&&g.y>37){setHidden(el,true);return}
    const [open,n,best]=squareLight(o,g.time,g),skip=!open&&n>6;
    let label=!open?skip?'下一轮':'等绿灯':best?'头版 · '+lensNames[o.shot]:'绿灯 · 拍照';
    const hint=skip||options().touch||g.controls().pad?icon(skip?'repeat':'camera'):'<kbd>P</kbd>';
    html('sqClock',hint+'<strong>'+label+'</strong><b>'+n+'<small> 秒</small></b>');
    html('sqKeep',icon('book')+'<small>'+save.magnolias.length+'/9</small>');
    const count=coverCount(o,save.settings.crowd);
    set('sqGuide',o.p.name+'　·　'+(open?(best?'头版 '+lensNames[o.shot]+(count?' '+count+' 人':''):'点相机定格'):'等玉兰亮起'));
    setHidden(el,false);const light=best?'gold':open?'on':'off';
    if(el.dataset.light!==light)el.dataset.light=light
 }
 $('sqClock').onclick=()=>{
    const o=g.streetVisit;
    if(!o||windowNote(g)!==o)return;
    const [open,n]=squareLight(o,g.time);
    if(!open&&n>6)visitCorner(g,o.index);else g.photo()
 };
 $('sqKeep').onclick=()=>{if(g.streetVisit)g.view('streetAlbum',{index:g.streetVisit.index})};
 function hints(){
    const pad=g.controls().pad,q=d.context,fly=g.onFoot,el=$('interact'),touch=options().touch;
    const label=(k,text,cl='')=>pad?'<span class="pair '+cl+'"><kbd>'+gameButtons[k]+'</kbd>'+text+'</span>':key(k,text,cl);
    let prompt=(q?.fn==='swap'&&!fly&&!d.job)?null:q;
    if(isDone(d)&&d.step.score>=d.job.target*(d.run.assist?.6:1))prompt={fn:'cash',label:'提前结算',key:'enter'};
    if(prompt){
      let k=prompt.key||'f';
      let v=touch?prompt.label:label(k,prompt.label);
      html(el,v);if(el.dataset.cmd!==k)el.dataset.cmd=k;setHidden(el,false)
    }else setHidden(el,true);
    const rail=g.skyway.s;
    const bird=g.birds.s;
    const bike=g.cycle.s;
    let escort=g.pageant.s;
    const entry=$('keys');
    const expired=tips<=0&&!g.tram.roof&&!escort&&!g.p.wallRun&&!g.p.wallGrip&&!g.p.fork&&!g.p.swivel&&!g.p.aim&&!rail&&!bird?.tow&&!(bird?.prompt>0);
    // Do not allocate action arrays while the key guide is off screen.
    if(!setHidden(entry,touch||!options().captions||!!(escort&&g.pageant.deck)||expired)){
       let keys;
       const jump=!pad&&jumpMode(g);
       const kick=g.p.air&&g.p.kickWindow>0&&g.p.hurdle<=0;
       const hop=jump&&(g.p.hooked||kick||!g.p.air||!g.p.doubleUsed);
       const parkour=g.p.hooked?'荡索弹射':kick?'蹬墙跳':g.p.air?'二段跳':'跳跃';
       const lineKey=jump?'左键':' ';
       const footKeys=[[lineKey,jump?(g.p.hooked?'松开飞出':'射出飞索'):'按住摆荡']];
       if(hop)footKeys.push([' ',parkour]);
       if(fly&&g.p.wallGrip)keys=[[pad?'e':' ','蹬墙跳'],[pad?'shift':'Shift + W',pad?'墙跑':'快爬'],[pad?' ':'左键','挂索'],['q','收索'],['c','离墙']];
       else if(g.riverPost)keys=[['f','收索送信'],[' ','飞索离船'],['p','相机']];
       else if(g.tram.roof)keys=[['f','进车厢'],['e','借速起飞'],[' ','按住摆荡'],['t','选站']];
       else if(fly&&g.p.pounce&&g.p.pounce.state<2)keys=[[' ','点跃'],['w','低飞'],['a','左'],['d','右'],['e','展翼']];
       else if(fly&&g.p.pounce)keys=[['q','再收索'],...footKeys,['b','翻滚'],['e','展翼']];
       else if(d.step?.swift)keys=[[' ','挂索'],['w','收短'],['s','放长'],['t',d.pilot?'接手':'示范'],['f','选线'],...(pad?[]:[['r','重试']])];
       else if(d.step?.paint)keys=[['w','上行'],['s','下行'],[' ','飞索'],['v','镜头'],['t',d.pilot?'手动':'辅助'],['r','重试']];
       else if(d.step?.bell)keys=[];
       else if(d.step?.cloud)keys=[['1','双索'],['w','抬高'],['s','压低'],['c','取消'],['t',d.pilot?'手动':'辅助'],['r','重试']];
       else if(d.step?.orbit)keys=[['4','按住环绕'],['w','收短'],['s','放长'],['shift','加速'],['t',d.pilot?'手动':'辅助'],['r','重试']];
       else if(escort)keys=g.pageant.deck?[['a','左'],['d','右'],[' ','收灯'],['e','跳'],['c','蹲'],['t',escort.assist?'手动':'辅助']]:[[' ','追车'],['f','登车'],['t',escort.assist?'手动':'辅助'],['r','接应']];
       else if(bike)keys=[['w','踩踏'],['s','刹车'],['f','按铃'],['e','提车'],['b','回旋'],d.goal||bike.loop?['t',d.pilot?'手动':'领航']:['q','下车']];
       else if(bird?.tow)keys=[[' ',bird.tow.hot?'松手':'按住'],['q','回座'],['b','振翅'],['w','收短'],['s','放长'],['shift','加速']];
       else if(bird?.bird.kind==='clockwork')keys=[[' ','按住燕返'],['e','上升'],['c','下降'],['b','滚转'],['q',bird.throttle?'悬停':'巡航'],['f','跳下']];
       else if(bird)keys=[['e','上升'],['c','下降'],['q',bird.throttle?'悬停':'巡航'],['b',bird.shoal===1?'鱼跃':'滚转'],[' ','飞索'],['f','跳下']];
       else if(rail)keys=[['a','左'],['d','右'],[' ','跳'],['c','蹲'],['b','翻板'],rail.race?['t',d.pilot?'手动':'领航']:pad?['e','离轨']:['x','离轨']];
       else if(g.spring.active&&g.p.air&&!g.p.swivel&&!g.p.fork)keys=g.p.handTarget?.target?.drive?[['c','脱索']]:[[' ','接飞索'],['f','收索回车'],['b','翻滚'],['e','展翼'],['c','俯冲']];
       else if(fly&&g.p.wallRun){
          const w=g.p.wallRun,gold=w.corner&&w.age>.237&&w.m>3.17;
          keys=[['shift',gold?'松开腾空':'松开贴墙'],[jump?' ':'e','蹬墙跳'],[pad?' ':'左键','挂索'],['q','收索'],['b','翻身'],['c','俯冲']]
       }
       else if(fly&&g.p.swivel)keys=[[pad?'v':'4','松开弹射'],['a','左偏'],['d','右偏'],['shift','加速'],['c','取消']];
       else if(fly&&g.p.fork)keys=[['1','松开发射'],['w','抬高'],['s','压低'],['c','取消']];
       else if(fly&&g.p.aim)keys=[['q','松开收索'],['a','左'],['d','右']];
       else if(fly&&g.p.zip)keys=[['c','脱索'],['e','展翼']];
       else if(fly&&g.p.board?.kind==='airmail')keys=[['w','升高'],['s','降低'],['a','左转'],['d','右转'],[' ','接飞索']];
       else if(fly&&g.p.board?.liner)keys=[['t','夜市'],['v','机位'],['g','留影'],[' ','飞索离船']];
       else if(fly&&g.p.board)keys=[[' ','起飞'],['e','跳跃'],['q','定点收索']];
       else if(fly&&g.fly.longMode)keys=[[lineKey,g.p.sweet?'现在松手':'按住长索'],...(hop?[[' ',parkour]]:[]),['w','收短'],['s','放长'],['shift','加速'],['e','展翼'],pad?['b','翻滚']:['[','连荡']];
       else if(fly&&g.p.gliding)keys=[['e','收翼'],...(jump?footKeys:[]),['shift','冲刺'],['b','翻滚'],['c','俯冲']];
       else if(fly&&g.p.air)keys=[...footKeys,['e',g.p.kickWindow>0?'反蹬':'展翼'],['q','收索'],['4','环绕'],['1','双索'],['b','翻滚'],['c','落地']];
       else if(fly)keys=[...footKeys,jump?['wasd','移动']:['e','跳跃'],['q','收索'],['4','环绕'],['1','双索'],['g','扫描']];
       else if(g.p.foil)keys=[['w','油门'],[' ','急转'],['e','跃浪'],['shift','加速'],['f',d.job?.marine?'鸣笛':'弹射']].concat(!d.job&&!d.goal?[['g','鸣笛']]:[]);
       else if(d.step?.taxi)keys=[['w','油门'],['s','刹车'],['f','接送'],['v','镜头'],['t',d.pilot?'手动':'领航'],['r','回正']];
       else if(d.job?.rally)keys=[['w','油门'],[' ','漂移'],['shift','加速'],['t',d.pilot?'手动':'领航'],['r','回正']];
       else if(d.job?.kind==='circuit')keys=[['w','油门'],[' ','漂移'],['shift','氮气'],['r','回到赛道']];
       else if(g.turns.s)keys=[['q','金弧加速'],['s','脱索'],['e','弹射']];
       else if(g.polar.s.active)keys=[['b',evKey(g.polar.s)],['a','左移'],['d','右移'],['t','换组'],['g','重试'],['f','试驾']];
       else if(g.skyroll.lesson())keys=[['b',g.skyroll.s.result?g.skyroll.s.result.rank===2?'下一站':'重试':g.skyroll.active?'锁定':g.skyroll.s.armed?'卸压':'预压'],['g','重试'],['t','换站'],['v','视角'],['r','退出']];
       else if(g.skyroll.can())keys=[['w','油门'],['b',g.skyroll.active?'锁定':g.skyroll.s.armed?'卸压':'预压'],['q','挂角索'],['e','弹射'],[' ','漂移'],['shift','氮气']];
       else if(g.vanCast.live())keys=[['b','关厢'],['z','换台'],['f','下车'],['w','出发']];
       else if(g.vanCast.allowed()&&Math.abs(g.p.speed)<3.7)keys=[['w','油门'],['b','开厢'],['z','换台'],['p','拍照'],['f','下车']];
       else if(g.polar.available())keys=[['b','换色'],['w','油门'],['shift','氮气'],['q','挂角索'],['e','弹射'],['f','下车']];
       else if(g.wheelie.can())keys=[['w','油门'],['b',g.wheelie.s.hot?'松手冲刺':'抬轮'],['e','弹射'],['q','挂角索'],['shift','氮气'],['f','下车']];
       else if(g.spring.can())keys=[['w','油门'],...(g.turns.can()?[['q','挂角索']]:[]),['e','弹射'],[' ','漂移'],['shift','氮气'],Math.abs(g.p.speed)>4.1?['s','刹车']:['f','下车']];
       else keys=[['w','油门'],['s','刹车'],[' ','漂移'],['shift','氮气'],['f','下车']];
       if(!g.tram.aboard&&!d.job&&fly&&!rail&&!bird&&!bike&&!g.p.pounce&&!g.p.wallRun&&!g.p.wallGrip&&!g.p.fork&&!g.p.swivel&&g.p.board?.kind!=='airmail'&&!g.p.board?.liner){
          if(!g.fly.longMode&&!pad&&!d.run)keys.splice(4,0,['[','长索']);
          if(g.cycle.ready&&!pad&&!g.fly.longMode&&!g.p.air)keys.splice(3,0,['2','单车']);
          if(!g.fly.longMode&&g.birds.buddy&&(!pad||!prompt))keys.splice(2,0,[pad?'f':'y','召唤']);
          if(!pad||!d.goal)keys.push(['x','虹轨'])
       }
       if(!g.tram.aboard&&!bike&&(d.goal||g.p.deck?.loop)&&(!d.job||d.job?.kind==='route'||d.job?.marine))keys.push(['t',d.pilot?'手动':'领航']);
       html(entry,keys.slice(0,innerWidth<730?3:hop&&innerWidth<1040?4:6).map(a=>label(...a)).join(''));
    }
    if(touch){
       for(let id of ['pq','pc']){
           cls($(id),'flight',!g.turns.can());
           cls($(id),'hotCurve',!!g.turns.s?.sweet)
       }
       cls($('pe'),'flight',!g.p.foil&&!g.spring.can());setHidden($('pq'),false);setHidden($('pe'),!!bike?.race);
       set('pspace',rail?'跳跃':fly?(g.fly.longMode&&!g.p.swivel&&!g.p.fork?g.p.sweet?'松手':'长索':'飞索'):'漂移');set('pc',rail?'俯身':'俯冲');const lamps=!fly&&!d.job&&g.p.style===11;
       const stand=g.wheelie.can(),van=g.vanCast.allowed(),r16=g.skyroll.can(),rs=g.skyroll.s;
       cls($('pb'),'flight',!lamps&&!stand&&!van&&!r16&&!g.polar.available());
       cls($('pb'),'hotCurve',!!(stand&&g.wheelie.s.hot||r16&&(rs.take?.hot||rs.take?.locked)));cls($('pe'),'hotCurve',stand&&g.wheelie.s.hot);
       set('pb',g.polar.available()?g.polar.s.active?evKey(g.polar.s):'换色':r16?rs.take?rs.take.locked?'锁定中':'锁定':rs.result&&g.skyroll.lesson()?rs.result.rank===2?'下一站':'重试':rs.armed?'卸压':'预压':van?g.vanCast.live()?'关厢':'开厢':lamps?'翻灯':stand?g.wheelie.s.hot?'冲刺':'抬轮':rail?'翻板':'翻滚');
       set('pq',rail?'向左':'收索');setHidden($('pf'),!!rail&&(rail.race||!rail.transfer));
       setHidden($('pg'),!!rail);
       set('pe',g.tram.roof?'弹射':rail?'向右':g.p.wallRun||g.p.kickWindow>0?'反蹬':g.p.gliding?'收翼':g.p.air?'展翼':'跳跃');
       set('pshift',fly?g.p.wallRun?'松开':'冲刺':'氮气');
       orbitButton(!d.step?.swift&&!g.p.board?.liner&&!g.plane.s&&!g.theatre.s&&!g.transit.s&&!g.tram.s&&fly&&!rail&&!bird&&!bike&&!g.storm.s&&!g.pageant.deck,g.p);
       if(g.p.wallGrip){set('pw','上行');set('ps','下行');set('pe','反蹬');set('pc','离墙');set('pshift','墙跑')}
       else if(g.p.wallRun){set('pw','上行');set('ps','下滑')}
       else if(g.p.swivel){set('pc','取消');set('pw','收短');set('ps','放长')}
       else if(g.p.fork){set('pc','取消');set('pw','抬高');set('ps','压低')}
       else if(fly&&g.fly.longMode&&g.fly.hook?.long){set('pw','收短');set('ps','放长')}
       else if(fly&&!rail&&!bird){set('pw','前进');set('ps','减速')}
       set('pf',prompt?.fn==='silver'?'换海报':g.tram.roof?'进车':prompt?.fn==='tramzip'?'追车':prompt?.fn==='trolley'?'上车':prompt?.fn==='tramstop'?'选站':rail?rail.race?'提示':'换乘':prompt&&!prompt.key?prompt.label.length<3?prompt.label:'互动':fly?'互动':'下车');
       cls($('pt'),'selected',d.pilot);
       set(one('#pr span'),d.job?.kind==='circuit'?'回正':d.job?'重试':rail?'离轨':fly?'座驾':'复位');setHidden($('pt'),!d.goal&&!rail&&!g.p.deck?.loop&&!bike?.loop&&(!fly||!!d.job));
       set(one('#pt span'),g.tram.roof?'选站':rail||d.goal||g.p.deck?.loop||bike?.loop?'领航':'虹轨');
       set(one('#pg span'),rail?rail.race?'提示':'换乘':'扫描');
       if(d.step?.taxi){
          const r=d.step.taxi;
          set('pf',r.turning?'跳过':r.phase==='stop'?'接客':r.sight?'直达':r.trip.request&&!r.happy?'点歌':'送达');
          set(one('#pt span'),d.pilot?'手动':'领航');set(one('#pr span'),'回正');setHidden($('pt'),false);setHidden($('pg'),true)
       }else if(d.step?.drill){
          set('pf','选课');setHidden($('pg'),true);setHidden($('pt'),false);
          set(one('#pt span'),d.step.drill.demo?'接手':'示范')
       }else if(d.step?.swift){
          set('pf','选线');set('pspace',d.step.swift.window?'松手':'长索');set('pw','收短');set('ps','放长');
          setHidden($('pt'),false);setHidden($('pg'),true);
          set(one('#pt span'),d.pilot?'接手':'示范')
       }else if(d.step?.paint){
          set('pspace',d.step.ready?'出发':'飞索');setHidden($('pt'),false);
          set(one('#pt span'),d.pilot?'手动':'辅助')
       }else if(d.step?.bell){
          set('pspace','挂索');set('pw','收短');set('ps','放长');set('pb','翻滚');set('pq','收索');
          setHidden($('pt'),false);set(one('#pt span'),d.pilot?'手动':'辅助')
       }else if(d.step?.cloud){
          set('pc','取消');setHidden($('pt'),false);set(one('#pt span'),d.pilot?'手动':'辅助')
       }else if(d.step?.orbit){
          set('pw','收短');set('ps','放长');set('pshift','加速');
          setHidden($('pt'),false);set(one('#pt span'),d.pilot?'手动':'辅助')
       }else if(bike){
          set('pe','提车');set('pc','急刹');set('pb','回旋');set('pq',bike.race?'复位':'下车');set('pspace',bike.race?'提车':'飞索');
          set('pw','踩踏');set('ps','刹车');set('pf',q?.fn==='deliver'?'交单':'按铃');set(one('#pr span'),'复位');setHidden($('pt'),!d.goal&&!bike.loop);setHidden($('pq'),!!bike.race);
       }else if(g.p.foil){setHidden($('pg'),!!d.job?.marine);set(one('#pg span'),'鸣笛');set('pe','跃浪');set('pspace','急转');set('pf',d.job?.marine?'鸣笛':'弹射');set('pshift','加速')}
       else if(bird){
          set('pe','上升');set('pc','下降');set('pb',bird.shoal===1?'鱼跃':'滚转');set('pq',bird.throttle?'悬停':'巡航');set('pf','跳下');setHidden($('pt'),!d.goal);
          if(bird.bird.kind==='clockwork'){
             set('pspace',bird.tow?.hot?'松手':'燕返');
             if(bird.tow){set('pq','回座');set('pb','振翅');set('pw','收短');set('ps','放长');setHidden($('pt'),true)}
          }
       }else if(escort){
          let deck=g.pageant.deck;
          set('pspace',deck?escort.phase==='launch'?'弹射':'收灯':'飞索');
          set('pf','登车');set('pe',deck?'跳跃':g.p.air?'展翼':'跳跃');set('pc',deck?'俯身':'俯冲');
          setHidden($('pf'),deck);setHidden($('pg'),true);setHidden($('pq'),deck);setHidden($('pt'),false);
          set(one('#pt span'),escort.assist?'手动':'辅助');set(one('#pr span'),deck?'重试':'接应')
       }else if(g.p.board?.liner){
           set(one('#pt span'),'夜市');setHidden($('pt'),false);set(one('#pg span'),'留影');
           set('pf',prompt?.i!=null?'进店':g.rose.angle?'返回':'互动');
       }else if(g.p.board?.kind==='airmail'){
           set('pw','升高');set('ps','降低');set('pf','跃出');setHidden($('pt'),true)
       }else if(g.polar.s.active){
          for(const id of ['pg','pt','pf','pe'])setHidden($(id),false);
          for(let id of ['pq','pe'])cls($(id),'flight',false);
          cls($('pc'),'flight',true);
          set(one('#pg span'),'重试');set(one('#pt span'),'换组');set(one('#pr span'),'退出');
          set('pf','试驾');set('pq','左移');set('pe','右移');set('pspace',evKey(g.polar.s));set('ps','减速');set('pw','加速')
       }else if(g.skyroll.lesson()){
          setHidden($('pg'),false);setHidden($('pt'),false);setHidden($('pf'),!!rs.take||Math.abs(g.p.speed)>4.1);
          set(one('#pg span'),'重试');set(one('#pt span'),'换站');set(one('#pr span'),'退出');
          set('pf','下车');
          for(let id of ['pq','pc','pe'])cls($(id),'flight',true)
       }else if(g.vanCast.live()){
          for(let id of ['pq','pc','pe'])cls($(id),'flight',false);
          set('pq','上曲');set('pc','下曲');set('pe','下曲');set('pspace',g.vanCast.reply?'下封':'寄出');
          set('pf','下车');setHidden($('pf'),false);setHidden($('pe'),true)
       }else if(g.spring.can()){
          set('pq',g.turns.s?.sweet?'加速':'左钩');set('pc',g.turns.s?.sweet?'加速':'右钩');
          set('pe','弹射');set('pf',Math.abs(g.p.speed)>4.1?'弹射':'下车');
          if(Math.abs(g.p.speed)>4.1)setHidden($('pf'),true)
       }else if(prompt?.fn==='scale07'||prompt?.fn==='fair07')set('pf',prompt.fn==='scale07'?'过秤':'摊位');
       else if(prompt?.fn==='rooftop')set('pf','回车');
       else if(g.birds.available&&!prompt)set('pf','召唤');
    }
 }
 function detail(){
   const p=g.p,fly=g.onFoot,st=g.d.step;
   if(prior!==(g.cycle.s?'bike':fly?'flight':p.foil?'sea':'land'))sync();
   const speed=p.wallGrip?p.wallGrip.move:p.board?.vane||p.board?.ride?p.board.speed:Math.max(0,Math.abs(p.speed||0)),v=Math.round(speed*(options().metric?3.6:2.237));
   const rate=fly?p.energy:g.turbo;
   let name=fly?p.wallRun?p.wallRun.corner?'金角飞跃':'飞檐走壁':p.swivel?p.swivel.sweet?'金弧弹射':'环楼飞索':p.fork?p.fork.sweet?'金弦 · 现在松手':'双索蓄力':p.shot>0&&!p.hooked&&!p.gliding&&!p.trick?p.forkPeak?'金弦穿云':'双索弹射':p.hurdle>0?'反蹬折返':p.board?p.board.vane?p.board.name:riding[p.board.kind]||legends[p.board.kind]||p.board.name:g.d.lift?'乘风上升':p.zip?g.fly.focus?.kind==='rotor'?'追风收索':'定点收索':p.aim?g.fly.focus?.kind==='rotor'?g.fly.focus.hot?'金风 · 松开收索':'风机 · 松开借力':'慢速瞄准':p.climbing?'蹬墙疾走':p.gliding?'飞翼滑翔':p.rotorBurst>0&&!p.hooked?(p.rotorGold?'金风弹射':'风轮借力'):p.snapBurst>0?'借势弹射':p.sweet?'松手弹射':p.hooked?'飞索摆荡':p.dive?'急速俯冲':p.air?'空中自由落体':p.speed>7?'疾跑':'步行':p.foil?p.foil.leap>.08?'凌空跃浪':'海燕 77 · 破浪':catalog[g.car.style].name;
   if(fly&&p.wallGrip)name=gripState(p.wallGrip);
   else if(fly&&p.swingLaunch>0&&p.air&&!p.hooked&&!p.doubleUsed&&!p.gliding&&!p.dive&&!p.trick)name='飞索弹射跳';
   else if(fly&&p.jumpRise>0&&!p.gliding&&!p.dive&&!p.hooked&&!p.trick&&!p.hurdle)name=p.doubleUsed?'二段跳':'起跳';
   if(fly&&p.pounce){
      const v=p.pounce;
      name=v.state===2?(v.perfect?'金弧点跃':'屋脊点跃')+(v.series>1?' × '+v.series:''):
         v.loaded?(v.brisk?'低弧踏出':'向上踏出'):v.ready?'可以点跃':'收索至屋沿'
   }
   if(fly&&p.zip&&!p.pounce?.ready){
      if(p.handTarget?.clearance)name='绕梁收索';
      else if(p.handTarget?.wrapped)name='绕檐收索'
   }
   if(p.surf)name=p.surf.boat?'借浪腾空':p.surf.armed?'蓄势腾跃':p.surf.toss?'凌空翻板':p.surf.gold?'亮金松索':'白浪鸥 · 牵引';
   if(fly&&g.p.handTarget?.target?.drive)name='飞索回车';
   if(!fly&&p.jump)name='腾空 '+Math.round(g.y)+' m';
   else if(!fly&&d.job?.rally&&g.race.s.pulse>0)name='尾流爆发';
   else if(!fly&&g.boosted)name=p.foil?'尾喷加速':'氮气加速';
   else if(!fly&&g.d.braking)name=g.d.step?.parkBrake?'靠边停车':d.pilot?'领航入弯':'减速入弯';
   if(g.cycle.s){let s=g.cycle.s;name=s.delivery?'递交纸袋':s.stunt?'飞轮回旋':s.air?'提车腾空':s.boost?'起身冲刺':'二八大杠'}
   if(g.skyway.s){let s=g.skyway.s;name=s.attach?'接入虹轨':s.trick?'空中翻板':s.boost?'脉冲加速':s.duck>.42?'俯身滑行':'虹轨滑板'}
   if(g.birds.s){
      let s=g.birds.s;name=s.tow?(s.tow.hot?'燕返 · 金弧':s.tow.phase==='catch'?'收索回座':'燕返'):s.roll>.056?'飞行滚转':s.air?'越过楼顶':s.pilot?'伙伴领航':s.boost?'振翅加速':s.throttle?'自动巡航':s.bird.name
   }
   cls($('dialPod'),'dashIn',g.angleMode===1&&!fly);
   const foodTime=!g.d.job&&save.breakfast>0;
   if(g.fly.hint.lookout||st?.orbit&&st.ready)name='星轨起点';
   if(st?.swift)name=g.fly.hook?'绳长 '+Math.round(g.fly.hook.spool)+' m':st.ready?'等待起飞':st.swift.v.goal;
   if(st?.paint)name=st.paint.swing?'转角撒金':'贴墙作画';
   if(st?.bell)name=({hold:'等风起',swing:'风铃摆荡',set:'凌空',recover:'回收索',home:'返航',reel:'登船'})[st.bell.phase];
   if(st?.cloud)name=({draw:'双索蓄力',pad:'纸鸢待发',catch:'接力着陆',return:'回收双索',air:'迎风飞行'})[st.cloud.phase]||'收信';
   if(foodTime)name+='  ·  '+['鲜肉','鲜虾','荠菜'][save.tea]+' '+Math.ceil(save.breakfast/60)+'′';
   const mode=$('cableStyle'),free=fly&&!d.run&&!g.birds.s&&!g.skyway.s&&!g.plane.s&&!g.theatre.s&&!g.cycle.s&&!g.transit.s&&!g.tram.s&&
       !p.board&&!p.fork&&!p.aim&&!p.swivel&&!p.wallRun&&!p.wallGrip;
   setHidden(mode,!free);
   if(free){
      const long=g.fly.longMode,tap=options().touch;
      cls(mode,'latched',long);
      html(mode,'<b>连荡</b>'+icon('repeat')+'<i>长索</i>');
      const title=(tap?'轻点切换':'按 [ 切换')+(long?'连荡':'长索');
      if(mode.title!==title)mode.title=title;
      const pressed=String(!!long);
      if(mode.getAttribute('aria-pressed')!==pressed)mode.setAttribute('aria-pressed',pressed);
      if(!long&&p.handTarget?.quick){
         if(p.sweet&&p.handTarget.turn>.025)name='绕檐 · 松手';
         else if(!p.sweet&&p.handTarget.chain.length>1)name='绕檐摆荡'
      }
      if(long&&p.handTarget?.long){
         const h=p.handTarget;
         name=(p.underBridge?'桥底':h.kick?'回摆':h.chain.length>1?'绕角':h.drive<-.56?'收索':h.drive>.56?'放索':'绳长')+' '+Math.round(h.spool)+' m'
      }
   }
   set('rideType',name);
   set('speed',v);
   set('unit',options().metric?'KM/H':'MPH');
   let color=rate<.27?'#ff8d65':fly&&!p.sweet&&p.snapBurst<=0?'#62f6ea':'#ffdb65';
   style($('dialPod'),'fill',pctText(rate));style($('dialPod'),'accent',color);
   set(one('.metername span'),g.cycle.s?'体力':g.birds.s?'动力':fly?'脉冲':'氮气');
   set(one('.metername b'),fly&&!g.cycle.s?'高度 '+Math.max(0,Math.round(g.y))+' m':Math.floor(rate*100)+'%');
   const song=g.sound.song;
   let c=g.sound.enabled&&song&&options().music>0?song.id:'';
   setHidden($('nowPlaying'),!c);
   if(c&&musicId!==c){html('nowPlaying',bars(7)+'<span>'+song.station+'</span><strong>'+song.title+'</strong>');style($('nowPlaying'),'color',song.tone)}musicId=c;
   let combo=fly?p.combo:d.drift.score;
   let wait=fly?p.comboTime/3.36:d.drift.wait/1.54;
   let l=fly?p.comboFactor:Math.round(d.drift.factor*10)/10;
   let show=wait>0&&combo>20&&(!fly||l>1||!d.job||d.job.kind==='combo');
   setHidden($('combo'),!show);
   if(show){
       style($('combo'),'wait',pctText(wait));
       set('chain','× '+l);set('comboCount',number(combo));set('comboName',fly?p.chain+' 连 · '+p.comboName:'街道漂移')
   }
   const t=weather.hour;
   set(one('#district span'),district(p));html(one('#district b'),icon(weather.season===3?'snow':weather.rain>.49?'rain':t>18.7||t<5.9?'moon':'sun')+clockText(t));
   let nav=d.nav,route=$('routeInfo');
   setHidden(route,!!(g.cycle.s&&options().touch&&innerHeight<570)||fly&&!g.cycle.s||!nav||!options().guidance||d.job?.kind==='circuit');
   if(!route.hidden){
      let [word,name]=turnMap[nav.code];
      let range=nav.turnAt&&nav.dist>2&&nav.code!=='back'?len(nav.dist):nav.code==='straight'?len(nav.total):'';
      html(route,icon(name)+' <b>'+word+'</b> '+range+(d.pilot?'<i>领航</i>':''))
   }
   if(options().showFPS)set('fps',Math.round(g.fps)+' FPS  ·  '+g.visual.stats.calls+' 批  ·  '+Math.round((g.visual.stats.faces||0)*.001)+'k')
 }
 const lanes=all('#railStrip i');
 let railTime=-1;
 function glowing(){
    let a=g.pageant.s,deck=g.pageant.deck;
    let h=$('lanternHud'),hud=$('hud'),phone=$('phone');
    cls(hud,'glowing',!!a);cls(hud,'onLantern',!!deck);cls(phone,'onLantern',!!deck);
    setHidden(h,!deck);
    if(!deck)return;
    let r=a.ring,v=a.phase,stage=v==='deck',push=options().touch?'收灯':g.controls().pad?gameButtons[' ']:'空格';
    let box=$('tugPanel'),track=$('reelTrack');
    let hot=Math.abs(r.force-r.gold)<=r.hi;
    let cue='';
    if(!stage)cue=v==='launch'?(options().touch?'点弹射':'按 '+push+' 弹射')+'　→　'+a.team[a.index+1].name:'花灯齐明　·　'+a.job.name;
    else if(r.ttl>.07)cue=r.feedback;
    else if(a.assist)cue='按住'+push+'　·　辅助收灯';
    else if(r.waitRelease)cue='松开'+push+'，准备抓灯';
    else if(r.rope)cue=hot?'松手！':r.force<r.gold?'金区松手':'松手重来';
    else if(!r.anchor)cue=r.aim<r.side?(options().touch?'摇杆向左':g.controls().pad?'摇杆向左':'A　←　向左'):(options().touch?'摇杆向右':g.controls().pad?'摇杆向右':'向右　→　D');
    else cue='按住'+push+'收灯';
    set('pullHint',cue);
    set('lineName',stage?(r.k+1)+' / '+a.job.order[a.index].length:'');
    set('lanternChain',stage?'连中 '+a.chain:'');
    cls(box,'gold',hot||r.kind==='perfect'&&r.ttl>0);
    cls(box,'wrong',r.kind==='fail'&&r.ttl>0);
    setHidden(track,!stage);
    if(stage){
       style(track,'here',100*r.force+'%');style(track,'sweet',r.gold*100+'%');
       style(track,'okay',100*r.hi+'%');style(track,'bull',100*r.perfect+'%')
    }
    let w=r.wave;
    let alarm=$('arcWarning');
    setHidden(alarm,!(w&&w.left>=0&&stage));
    if(!alarm.hidden){
       let tip=w.kind===1?'E 跳跃':w.kind===3?'C 俯身':r.side===w.slot?'A / D 离开红区':'避开红区';
       set(alarm,chooseText(g,tip)+'　'+Math.ceil(10*w.left)/10+' s');
       const name=w.kind===3?'high':w.kind===2?'spark':'low';
       if(alarm.className!==name)alarm.className=name
    }
 }
 function boardUI(){
    const s=g.skyway.s;
    setHidden($('railHud'),!s);
    if(!s)return;
    if(area>0){setHidden($('area'),true);area=0}
    if(call>0){setHidden($('radioCall'),true);call=0}
    if((notice>0||!s.onset)&&banner>0){setHidden($('splash'),true);banner=0}
    let q=s.upcoming[0],dist=q?q.s-s.dist:s.line.len-s.dist,who=q?.lane||0;
    let name=!q?'终点':rails[q.type],tone=q?'#'+railColors[q.type].toString(16).padStart(6,'0'):'#fffedc';
    const touch=options().touch,pad=g.controls().pad;
    let word=s.attach?'接入中':s.onset?(touch?'前进发车':pad?'RT 发车':'W 发车'):!q?'冲线':q.type===2?(touch?'跳跃':pad?'A 跳跃':'空格跳跃'):q.type===3?(touch?'俯身':pad?'B 俯身':'C 俯身'):q.type===6?(touch?'跳跃＋翻板':pad?'A + RB':'空格 + B'):q.type===5?'脉冲充能':name;
    set('railNext',word);set('railMetres',Math.ceil(dist)+' m');style($('railHud'),'colour',tone);
    for(let i=0;i<3;i++){
       cls(lanes[i],'target',who===i-1&&!!q);
       cls(lanes[i],'rider',s.lane===i-1);
    }
    let hot=$('railHit');
    setHidden(hot,s.time<=0);
    if(s.time>0&&railTime!==s.serial){railTime=s.serial;set(hot,s.word+(s.streak>1?'   × '+s.streak:''));hot.style.color=s.tint}
    style(hot,'age',Math.min(1,Math.max(0,6*s.time)));
 }
 function splitUI(){
    const el=$('ghostDiff'),o=d.step;
    const active=!!(o?.versus&&o.splitAt&&o.t-o.splitAt<2.7&&options().ghost&&!g.p.fork);
    setHidden(el,!active);
    if(!active)return;
    let gain=o.split<=0;
    set(el.children[0],'光门 '+pad(o.splitId)+(o.mirror?'  /  回风纪录':o.challenger?'  /  来信纪录':'  /  个人最佳'));
    set(el.children[1],(gain?'−':'+')+Math.abs(o.split).toFixed(2)+' s');
    cls(el,'slower',!gain);
    const alpha=String(Math.round(cap((2.7-o.t+o.splitAt)*3.12)*255)/255);
    if(el.style.opacity!==alpha)el.style.opacity=alpha
 }
 function forkUI(){
    let h=g.onFoot&&!g.plane.s&&!g.skyway.s&&!g.birds.s&&!g.theatre.s&&!g.storm.s&&!g.cycle.s,el=$('strings'),p=g.p;
    setHidden($('pbow'),!h);
    let state=h?p.fork:null;
    cls($('hud'),'tension',!!state);
    setHidden(el,!state||!!d.step?.cloud);
    if(h){
       set('pbow','双索');cls($('pbow'),'empty',p.forkCD>0||p.energy<.31);
       cls($('pbow'),'gold',!!state?.sweet&&(!d.step?.cloud||d.step.cloud.lock));
    }
    if(!state||d.step?.cloud)return;
    set('bstate',state.sweet?'金弦 · 松手！':state.age<.363?'双索拉紧中':'松开弹射');
    set('angle',Math.round(state.pitch*180/PI)+'°  /  '+Math.round(state.speed*3.6)+' km/h');
    const hand=options().touch,pad=g.controls().pad;
    set('bowsub',state.warning?'前方有遮挡，试试抬高方向':state.sweet?'松开获得额外加速':hand?'拖动双索键瞄准，变金时松手':pad?'右摇杆瞄准，变金时松开肩键':'W 抬高   S 压低   ·   变金时松手');
    cls(el,'best',state.sweet);cls(el,'warn',state.warning);
    style(el,'pull',Math.min(1,state.age/.645))
 }
 function curveMeter(){
    let o=$('lockCurve'),s=g.turns.s;setHidden(o,!s);if(!s)return;
    const pad=g.controls().pad,ctl=options().touch?'点钩':pad?'LB':'Q';
    cls(o,'gold',s.sweet||s.gold);
    cls(o,'early',s.prevent>0&&!s.sweet&&!s.gold);
    set(o.firstElementChild,s.dir===1?'↱':'↰');
    const word=s.traffic&&g.p.speed<7?'等车通过':s.gold?'金弧加速':s.sweet?ctl+'  加速':s.prevent>0?'等金色再按':s.lead>0?'入弯  '+len(s.lead):'准备  '+ctl;
    set(o.children[1],word);
    style(o,'pct',s.flow*100+'%')
 }
 function springMark(){
    const tag=$('rollPin'),s=g.spring.active;
    const show=s&&g.p.air&&s.age>=.22&&s.dist>=3.6&&!s.auto&&!g.d.step?.take;
    if(show){
       const q=s.point;
       vec.set(q.x,q.y+1.43,q.z).project(g.cam)
    }
    const u=vec.x*.5+.5,v=.5-vec.y*.5;
    if(setHidden(tag,!show||vec.z>1||!Number.isFinite(u+v)||v<.072||u<-.18||u>1.18||Math.abs(u-.5)<.031&&v>.96))return;
    const near=Math.abs(u-.5)<.22;
    const left=Math.round(10000*cap(u,.079,.92))/100+'%';
    const top=Math.round(10000*cap(v,.078,near?.781:.827))/100+'%';
    if(tag.style.left!==left)tag.style.left=left;
    if(tag.style.top!==top)tag.style.top=top;
    cls(tag,'along',!s.okay);
    html(tag.firstElementChild,icon('car'));set(tag.children[1],Math.round(s.dist)+' m')
 }
 function draw(dt){
    sight();
    cls(document.body,'showingPremiere',g.onFoot&&!!g.p.marquee);
    if(g.yun?.s){
       if(!hid)g.yun.draw();
       if(notice>0&&(notice-=dt)<=0)setHidden($('notice'),true);
       return
    }
    cls($('hud'),'leaping',!!g.spring.active&&g.p.air);
    const exchange=g.cycle.s?.delivery>=1.18;
    cls(document.body,'breakfastCut',!!exchange);
    if(exchange){
       let bubble=$('hud');
       let line=d.job.customer+'　「'+['给我送来啦？快趁热分了。','这一盏也熄了，新的一天开始啦。','找到你了，正好有一封你的信。'][d.job.index]+'」';
       if(bubble.dataset.receipt!==line)bubble.dataset.receipt=line
    }
    cls(document.body,'onRose',!!g.p.board?.liner&&!d.run);
    cls(document.body,'deckView',!!g.p.board?.liner&&g.rose.angle>0&&!d.run);
    evUI();rollUI();g.vanCast.panel();standUI();towUI();tramUI();flowerUI();expressUI();parcelUI();cutUI();swiftUI();forkUI();spinUI();postUI();bellUI();courseUI();wallUI();paintUI();driverUI();slingUI();
    if(hid){wakeUI();busUI();stageUI();planeUI();return}
    tips=Math.max(0,tips-dt);
    if(d.stage!==stage){stage=d.stage;tips=9.83;next=radarWait=0}
    if((radarWait-=dt)<=0){
       if(!$('mapPod').hidden&&!g.storm.s&&!g.theatre.s)g.map();
       radarWait=options().quality>0?.039:.077
    }
    if((next-=dt)<=0){
      next=.054;job();hints();detail();streetTip()
    }
    pierHUD();wakeUI();plumeUI();boardUI();target();springMark();curveMeter();fightUI();splitUI();glowing();racingUI();busUI();stageUI();planeUI();
    if(notice>0&&(notice-=dt)<=0)setHidden($('notice'),true);
    if(area>0&&(area-=dt)<=0)setHidden($('area'),true);
    if(banner>0&&(banner-=dt)<=0)setHidden($('splash'),true);
    if(prize>0&&(prize-=dt)<=0)setHidden($('prizes'),true);
    if(call>0&&(call-=dt)<=0)setHidden($('radioCall'),true);
    awards();
    cls($('hud'),'hasCall',call>0);
    cls($('hud'),'hasPrompt',!$('interact').hidden);
    cls($('hud'),'hasWatch',!$('watch').hidden);
    cls($('hud'),'hasWords',!$('keys').hidden)
 }
 $('interact').onclick=()=>{let code=$('interact').dataset.cmd||'f';g.controls().press(code);g.controls().release(code)};
 return {draw,sync,clear,tell,flash,say,visibility,title,zone,get quiet(){return hid}}
}
