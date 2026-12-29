import * as T from 'three';
import {html,set,one,cls,icon,ibtn,action,btn,key,pad,cap,cost} from './design';
import {received,captured,nights,fieldList} from './afterdark';
const {PI,abs,sin,cos,max,min,atan2}=Math;
const wrap=a=>atan2(sin(a),cos(a));
// Point the pickup towards the source, then keep it there while the tape runs.
// Directional and visual information convey the same signal even without sound.
export function fieldRecorder(g,api,data){
 const {book,sound}=g,o=data.pin,id=o.index,index=o.room,p=book.save.evenings[index];
 const old={from:g.cam.position.clone(),angle:g.cam.quaternion.clone(),fov:g.cam.fov},upright=new T.Vector3();
 let t=0,a=o.a+(id===0?-1.26:id===1?1.84:-2.056),auto=false,charge=0,done=false,stay=0,safe=0;
 const out=api.layer,source=sound.pickup(o.sound,true);
 const label=o.name;
 let active=false,held=0,initial=null;
 const mask=[g.ped,...g.fly.effects.trails,g.fly.effects.group,g.fly.effects.socket,g.art.layer,g.art.life].map(m=>[m,m.visible]);
 for(let [m] of mask)m.visible=false;
 g.hidePeople(true);
 out.innerHTML='<section class="earTop"><span>'+icon('radio')+' 外景录音　·　'+pad(id+1)+'</span>'+ibtn('ear:stop','close','收起录音器')+'</section>'+
 '<main class="earFinder"><div class="earScope"><i></i><i></i><i></i><span id="signalGoal"></span><strong id="signalNumber"></strong></div>'+
 '<p id="signalWhere"></p></main><div class="earPad">'+action('ear:left',icon('left')+' 左转　A')+action('ear:right','右转　D '+icon('right'))+'</div>'+
 '<section class="earBottom"><div><label>'+icon('tape')+'　'+label+'</label><p id="signalHint">'+o.guide+'</p></div><div><span id="recordLive"></span><strong id="takePercent"></strong></div></section>'+
 '<div id="earDone"></div>';
 for(let day of ['left','right']){
   let node=one('[data-act="ear:'+day+'"]',out);
   node.onpointerdown=e=>{e.preventDefault();e.stopPropagation();node.setPointerCapture(e.pointerId);held=day==='left'?-1:1};
   node.onlostpointercapture=node.onpointercancel=node.onpointerup=()=>{held=0}
 }
 const pane=one('.earFinder',out);
 pane.onpointerdown=e=>{e.preventDefault();pane.setPointerCapture(e.pointerId);initial=e.clientX};
 pane.onpointermove=e=>{if(initial==null||done)return;a+=4.8*(e.clientX-initial)/innerWidth;initial=e.clientX};
 pane.onpointerup=pane.onlostpointercapture=pane.onpointercancel=()=>{initial=null};
 function complete(){
    done=true;
    let bonus=received(p,id)?0:192;
    p.field|=1<<id;
    sound.fx('ding',.58);
    if(bonus)book.reward(bonus,88);
    if(g.d.mark?.id===o.id)g.d.way(null,false);
    book.persist();let all=captured(p)===3;
    html('earDone','<div class="rfCurtain"><section class="nightSheet takeResult"><small>'+icon('check')+'　已录制　'+captured(p)+' / 3</small><h2>'+label+'</h2><p>'+o.desc+'</p><div class="nightPay">'+(bonus?cost(bonus)+'　+88 XP':'已收录')+'</div><div class="airActions">'+(all?btn('visit:'+index+':chat2','返回直播间','main'):btn('ear:next','下一个声源','main'))+btn('ear:stop','继续逛街')+'</div></section></div>');
    g.clear()
 }
 function tick(dt){
    t+=dt;
    let error=wrap(o.a-a),l=abs(error);
    if(!done){
       let direction=held||Number(g.keys.has('d'))-Number(g.keys.has('a'));
       if(direction)a+=direction*dt*(l>.465?1.873:.705);
       else if(l<.241)a+=error*(1-Math.exp(-dt*7.642));
       error=wrap(o.a-a);l=abs(error);
       let v=cap(1-l/PI),match=l<.205;
       if(match)charge+=dt;
       else charge=max(0,charge-dt*.64);
       charge=min(3.172,charge);
       if(match&&!active)g.vibrate(.061,.379);
       active=match;
       set('signalNumber',Math.round(v*100)+'%');
       set('signalWhere',match?'正在录音，保持朝向':(error<0?'←　向左转':'向右转　→'));
       set('takePercent',(match?'● REC　':'')+Math.round(100*charge/3.172)+'%');
       one('#recordLive').style.width=100*charge/3.172+'%';
       one('#signalGoal').style.transform='rotate('+error+'rad)';
       cls(out,'receiving',match);
       source.set(.018+Math.pow(v,2.16)*1.42,sin(error)*.87);
       if(charge>=3.172)complete()
    }else source.set(.35,.02);
    g.cam.position.set(g.p.x,g.y+1.546+.014*sin(t*1.966),g.p.z);
    let angle=id===0?.493:id===1?.062:-.089;
    g.cam.rotation.order='YXZ';g.cam.rotation.set(angle,-a,0);
    g.cam.fov=62;g.cam.aspect=innerWidth/innerHeight;g.cam.updateProjectionMatrix();
    g.cinematic(dt);return true
 }
 function act(b){
   if(b==='stop'){api.close();return}
   if(b==='next'){
     const target=fieldList(nights[index]).find(v=>!received(p,v.index));
     api.close();if(target)g.d.way(target);return
   }
 }
 function keydown(k,repeat){
   if(repeat)return true;
   if(k==='esc'||k==='back'){act('stop');return true}
   if(done&&['f',' ','enter'].includes(k)){
      if(captured(p)===3)api.action('visit:'+index+':chat2');else act('next')
   }
   return true
 }
 function hide(){
    source.stop();g.hidePeople(false);for(let [m,vis] of mask)m.visible=vis;g.clear();
    g.cam.position.copy(old.from);g.cam.quaternion.copy(old.angle);g.cam.fov=old.fov;g.cam.updateProjectionMatrix();
    g.tweaked();g.face(g.p.a)
 }
 return {tick,act,key:keydown,hide,get target(){return o},get error(){return wrap(o.a-a)},get done(){return done},get strength(){return charge}}
}
