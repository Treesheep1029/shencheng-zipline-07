import {$,one,style,cap,cls,set,html,icon,key,pad,number} from './design';
import {angleName} from './coachcam';
import {gameButtons} from './controls';
const {abs,max,min,ceil}=Math;
const km=s=>Math.round(s*3.6);
export function coachHUD(g){
 const root=document.createElement('section');
 root.id='aboard';root.hidden=true;
 root.innerHTML='<button class="lineCard" data-act="depot">'+
 '<div class="coachLine"><b id="cNum"></b><span id="cLine"></span><em id="cCount"></em></div>'+
 '<div class="stationCall"><small id="cStation"></small><strong id="cHead"></strong><b id="cDist"></b></div>'+
 '<div class="ticketLine"><span id="cProgress"></span><i></i><i></i><i></i><i></i><i></i><i></i></div>'+
 '<div class="coachBase"><span id="cDesc"></span><b id="cSum"></b></div></button>'+
 '<article id="cPilot"><div id="cPace"><div><b id="cSpeed"></b><em>KM/H</em></div><i></i></div>'+
 '<div id="cSafety"><header><b id="cAlert"></b><strong id="cValue"></strong></header><div id="cBrake"><s></s><i></i></div><footer id="cExplain"></footer></div></article>'+
 '<div id="cKeys"></div><aside id="cTicket"><div>'+icon('letter')+'</div><article><small id="cStamp"></small><strong id="cVisit"></strong></article><b id="cPrize"></b></aside>';
 $('hud').appendChild(root);
 let open=false,old=null;
 function reset(v){
    cls(document.body,'inTransit',v);
    cls(document.body,'onShift',v?.manual);
    root.hidden=!v;open=!!v;old=v;
    if(v){
        set('cNum',v.line.number);set('cLine',v.line.name);style(root,'line',v.line.color);
        const pad=g.controls().pad;
        let bindings=v.manual?[['w','油门'],['s','刹车'],['q','报站'],['f','车门'],['t','辅助'],['v','视角']]:[['f','下车铃'],['v','换视角'],['p','相机'],['e','起跳'],[' ','接飞索'],['9','线路']];
        html('cKeys',bindings.map(([k,l])=>pad?k==='9'?'':'<span class="pair"><kbd>'+gameButtons[k]+'</kbd>'+l+'</span>':key(k,l)).join(''))
    }
 }
 return ()=>{
   let v=g.transit.s;
   if(!v&&!open)return;
   if(v!==old)reset(v);
   if(!v)return;
   const {last,next,line,dock,assist,manual,done}=v;
   const save=g.book.save,ctrl=g.controls().pad,touch=save.settings.touch;
   let lang=(k,t)=>touch?t:ctrl?gameButtons[k]:k.toUpperCase();
   let held=lang('w','油门'),brake=lang('s','刹车'),door=lang('f','车门'),say=lang('q','报站');
   let nextId=dock?(dock.id+1)%6:next;
   let current=dock||v.dest;
   let mark=save.tickets,stamp=line.stops.filter(o=>mark.includes(o.key)).length;
   let close=!dock&&v.left<3.6&&v.speed<.84;
   let info=dock?done?'终点':'到站':close?'停稳':'下站',dest=current.name;
   set('cStation',info);set('cHead',dest);
   set('cDist',dock?(v.closing?'关门':v.starting?'始发':'开门'):v.left<15.5?(abs(v.left)<.54?'正点':abs(v.left).toFixed(1)+' m'):ceil(v.left)+' m');
   set('cCount',manual?(assist?'辅助':'当班')+'　'+v.served+'/'+g.d.job.count:'车票　'+stamp+'/6');
   let bar=(last+(!dock?cap(1-v.left/v.distance):0))/5;
   style(root,'leg',min(100,bar*100)+'%');
   let dots=$('cProgress').parentElement.children;
   for(let i=0;i<6;i++){
      cls(dots[i+1],'stamped',mark.includes(line.stops[i].key));
      cls(dots[i+1],'now',current.id===i);
      cls(dots[i+1],'exit',!manual&&v.exit===i)
   }
   let capD=manual?number(v.tally)+' 分':km(v.speed)+' km/h';
   let desc=manual?angleName(v):v.exit>=0?'下车铃已亮　·　'+line.stops[v.exit].name:angleName(v);
   if(v.shout>.1)desc='已报站　·　'+dest;
   if(dock&&!done)desc='下一站　'+line.stops[nextId].name;
   if(!manual&&v.peek>.01)desc=v.tag;
   set('cDesc',desc);set('cSum',capD);
   let ticket=$('cTicket');ticket.hidden=!v.ticket||!v.cut;
   if(!ticket.hidden){
      set('cVisit',v.ticket.name);set('cStamp',v.completeSet?'全线收齐　·　纪念票':'车票入册　'+pad(mark.length)+' / 42');
      set('cPrize',v.completeSet?'+447':'+87')
   }
   $('cPilot').hidden=!manual;
   if(manual){
      let waiting=v.signal&&v.red<.5&&v.speed<.341;
      let phase=v.signal&&v.red<v.left?'light':v.left<max(14,v.approach+7.01)?'station':v.turn<max(19,v.approach+8.4)&&v.turn<v.left?'turn':v.left<=75&&!v.announced?'ask':'run';
      let tip='',head='',val='',risk=false,gold=false,speed=km(v.speed),again=v.started&&!v.starting;
      let dist=min(v.left,v.red),metres=dist<10?max(0,dist).toFixed(1)+' m':ceil(dist)+' m';
      let p=1-cap((dist-v.approach+14)/28);
      if(dock){
         gold=done||v.stat?.sum>=900;
         if(v.closing){head='车门关闭';tip='准备出发';val='出站'}
         else if(!again){
            head=assist?'辅助驾驶':held+' 发车';
            tip=assist?'自动报站、减速和开门':'自动转向　·　'+brake+' 制动　'+say+' 报站';val='始发站'
         }else{
            head=done?'抵达终点':v.walk<1?'乘客上车':held+' 发车';
            val='+'+v.stat.sum+' 分';
            tip=v.stat.precision===325?'正中标线　·　'+(v.announced?'准时报站':'错过报站'):(v.left>0?'提前':'越线')+' '+abs(v.left).toFixed(1)+' m　·　平稳 '+v.stat.steady+'/165'
         }
         p=v.starting?1:cap(v.walk)
      }else if(phase==='light'){
         risk=!waiting;head=waiting?'等候绿灯':dist<v.approach+1.061?brake+' 制动':'前方红灯';val=metres;
         tip=waiting?'等灯时间不计入考核':'留意停止线　·　黄色刻度开始刹车'
      }else if(phase==='station'){
         val=metres;
         if(close){
            head=touch?'点开门':door+' 开门';tip=abs(v.left)<.59?'正中标线！':v.left>0?'可向前微调　·　±0.6 m 满分':'越过标线，仍可开门';
            gold=abs(v.left)<=.59;p=.5-v.left/8
         }else if(dist<v.approach+1.27){
            risk=true;head=touch?'按住刹车':brake+' 刹车';tip=touch?'停稳后点「开门」':'停稳后按 '+door+' 开门';if(dist<4)val=speed+' km/h'
         }else{
            head=speed<4?held+' 缓行':'准备停车';tip='指针接近黄线时按 '+brake+' 制动'
         }
      }else if(phase==='turn'){
         risk=speed>27;head=risk?'右转减速':'前方右转';val='≤ 22 km/h';
         tip=risk?brake+' 轻刹　·　保持平稳':'出弯后再加速';p=cap(speed/44)
      }else if(phase==='ask'){
         gold=true;head=say+' 报站';val=ceil(v.left)+' m';tip='提前 20～75 m 报站　+120 分';p=cap((75-v.left)/55)
      }else{
         head=v.announced?'已报站':v.left<20?'临近站台':'直行';
         val=speed>58?'减速':'建议 54 km/h';risk=speed>58;
         tip=v.peek?v.tag:!v.announced&&v.left>75?'提前 20～75 m 按 '+say+' 报站':held+' 加速　'+brake+' 制动';p=cap(speed/64)
      }
      if(assist&&!dock){
         head=waiting?'等待绿灯':phase==='turn'?'即将右转':phase==='station'?'正在靠站':'辅助驾驶';
         tip='已接管车速、报站与车门　·　最高铜牌';risk=false
      }
      cls(root,'risk',risk);cls(root,'spot',gold);cls(root,'align',!dock&&(phase==='station'||phase==='light'||phase==='turn'));
      set('cSpeed',speed);set('cAlert',head);set('cExplain',tip);set('cValue',val);
      style(root,'braking',cap(p)*100+'%');style(root,'mph',cap(speed/67)*100+'%')
   }
   if(touch){
      $('pt').hidden=!manual;$('pf').hidden=false;$('pq').hidden=false;
      set('pf',manual?dock?'关门':'开门':dock&&!v.closing?'下车':v.exit===v.next?'取消':'下车铃');
      set('pq','报站');set('pspace','飞索');set('pw','油门');set('ps','刹车');
      set(one('#pt span'),assist?'手动':'辅助');
      set(one('#pr span'),'重试')
   }
 }
}
