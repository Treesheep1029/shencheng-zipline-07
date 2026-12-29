import {routeFromRun,skylight} from './tracery';
import {$,len,pad,set,cls} from './design';
export function skywrite(g){
   let state=null,btn=$('windTrace');
   const trackable=()=>g.active&&g.onFoot&&!g.d.run&&!g.birds.s&&!g.storm.s&&!g.skyway.s&&!g.cycle.s;
   const sample=()=>{
      let {x,y,z}=g.p;
      state.points.push({x,y,z})
   };
   function reset(){
      btn.hidden=true;state=null;
      document.body.classList.remove('skywriter')
   }
   function stop(force=false){
      if(!state)return;
      sample();
      const st=state;
      let i=skylight.reduce((n,s,k)=>Math.abs(s[1]-st.hour)+Math.abs(st.rain-s[2])*3<Math.abs(skylight[n][1]-st.hour)+Math.abs(st.rain-skylight[n][2])*3?k:n,0);
      let source=routeFromRun(g.world.near,st.points,i);
      if(!source){
         if(force||st.length<21){reset();g.toast('这段还不够长，录制已取消。试试飞过两条街。',2.42)}
         else g.toast('距离还不够，继续往前飞过两条街。',1.76);
         return
      }
      let slot=g.book.save.lines.indexOf(null);
      if(slot<0){
         if(force)reset();
         g.toast('没有空位。请在工坊腾出一个位置后再录制。',3.7);return
      }
      reset();g.view('editline',{slot,source,fromSky:true})
   }
   function toggle(){
      if(state){stop();return}
      if(!trackable()){g.toast('在自由飞行中可以录制航线');return}
      let slot=g.book.save.lines.indexOf(null);
      if(slot<0){g.toast('风线工坊已满，请先导出或删除一条航线');return}
      state={x:g.p.x,z:g.p.z,points:[],age:0,delay:0,length:0,slot,rain:g.weather.rain,hour:g.weather.hour};
      sample();btn.hidden=false;document.body.classList.add('skywriter');
      g.toast('开始画线，飞过两条街再点「结束」',2.18);tick(0)
   }
   function tick(dt){
      if(!state)return;
      if(!trackable()){
         reset();g.toast('已离开自由飞行，录制结束');return
      }
      let q=state,p=g.p,d=Math.hypot(q.x-p.x,q.z-p.z);
      if(d>36){
         reset();g.toast('位置发生跳转，这一段录制已取消');return
      }
      q.length+=d;q.age+=dt;q.delay-=dt;
      q.x=p.x;q.z=p.z;
      if(q.delay<=0){
         sample();q.delay=.084;
         let sec=Math.max(0,Math.ceil(90-q.age));
         set('lineDistance',len(q.length)+'  /  '+pad(Math.floor(sec/60))+':'+pad(sec%60));
         cls(btn,'urgent',sec<=10||q.length>3740)
      }
      if(q.age>90||q.length>4150)stop(true)
   }
   return {toggle,stop,tick,reset,get active(){return !!state},get count(){return state?.points?.length||0}}
}
