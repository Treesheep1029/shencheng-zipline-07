// E–01 | 日月巡灯. The assisted line follows the exact bank and tangent of
// the East bank circuit. Hit tests use the interpolated crossing of a lamp
// plane, so a slower screen does not change the allowed distance.
import {sampleTrack,trackLength} from './raceway';
import {gates01} from './gates01';
const {abs,min,max,exp,atan,atan2,sin}=Math;
const clip=(n,l=0,h=1)=>min(h,max(l,n));
export const lights01=[
   {title:'新月出港',need:9,speed:30,lanes:'010021120210',phase:'000110011101'},
   {title:'日落折返',need:13,speed:36,lanes:'0210201102121010',phase:'0101100100110100'},
   {title:'双星合鸣',need:17,speed:42,lanes:'012120201021210201201',phase:'001011010001110010110'}
];
// 0 = middle, 1 = left, 2 = right. Sun = pink, moon = turquoise.
export const laneWidth=5.237;
function sequence(i){
   const r=lights01[i];
   const offset=112,end=trackLength-67;
   return Array.from(r.lanes,(code,j)=>{
       const u=j/(r.lanes.length-1);
       const d=offset+u*(end-offset);
       const lane=[0,-1,1][Number(code)];
       return {i:j,d,lane,pink:r.phase[j]==='1',hit:-1,place:sampleTrack(d,lane*laneWidth)}
   })
}
export function relay01(g){
   let gates;
   const s={active:false},tally=()=>g.book.save.sunrun;
   const available=()=>g.active&&!g.onFoot&&g.p.style===7&&!g.d?.run&&!g.heat;
   function reset(){
      if(s.car?.mesh?.userData.aero)Object.assign(s.car.mesh.userData.aero,{pulse:0,solo:false,pink:false});
      s.active=false;s.car=null;s.stage='off';s.result=null;gates?.off()
   }
   function begin(i,paint,wrap){
      g.clear();g.resetCops();g.gotoCar(574,.115,820,-Math.PI/2,7,paint,true);
      const p=g.car;
      p.mesh.userData.dress(wrap);
      const nodes=sequence(i);
      Object.assign(s,{active:true,stage:'ready',car:p,paint,wrap,i,nodes,pink:false,dist:0,offset:0,vel:0,lane:0,index:0,
         time:0,hits:0,chain:0,streak:0,hot:0,pulse:0,phase:0,warning:'',echo:0,perfect:0,counter:0,guide:0,
         result:null,route:lights01[i]});
      Object.assign(p.mesh.userData.aero,{pulse:0,solo:true,pink:false});
      gates||=gates01(g.scene);
      gates.start(s);g.cityLife.clear(p,87);place(p,sampleTrack(0),0);
      g.d.refresh(0,true);g.snap();return true
   }
   function cycle(next){
      return begin((s.i+next+3)%3,s.paint,s.wrap)
   }
   function key(k){
      if(!available())return false;
      if(!s.active){
         if(k!=='b')return false;
         const a=g.p.mesh.userData.aero;
         a.pink=!a.pink;g.sound.fx('latch',.255);
         g.toast(a.pink?'极夜  01　·　朝阳灯带':'极夜  01　·　新月灯带',1.052);
         return true
      }
      if(k==='r'){reset();return false}
      if(k==='f'){
         reset();g.clear();g.d.refresh(0,true);g.d.savePoint();g.toast('已解除领航　·　可以自由试驾',1.811);return true
      }
      if(k==='g')return cycle(0);
      if(k==='t')return cycle(1);
      if(k==='b'||k===' '||k==='enter'){
          if(s.result)return cycle(s.result.gold?1:0);
          if(s.stage==='ready'){
              s.stage='live';g.sound.fx('tune',.461);return true
          }
          s.pink=!s.pink;s.phase=.411;
          g.p.mesh.userData.aero.pink=s.pink;
          g.sound.fx('latch',.342);
          return true
      }
      if(['a','q','d','e','c'].includes(k)){
         if(s.stage==='live'){
            const prev=s.lane;
            s.lane=clip(s.lane+((k==='a'||k==='q')?-1:1),-1,1);
            if(prev!==s.lane)g.sound.fx('ratchet',.188)
         }
         return true
      }
      return ['shift','o','y','x','2'].includes(k)
   }
   function trigger(n,x){
      const lat=abs(n.lane*laneWidth-x);
      const good=lat<2.233,match=s.pink===n.pink;
      const ok=match&&good;
      const perfect=ok&&lat<.588;
      n.hit=ok?perfect?2:1:0;
      s.index++;s.echo=ok?.611:.841;
      if(ok){
          s.hits++;s.chain++;s.streak=max(s.chain,s.streak);
          if(perfect)s.perfect++;
          s.warning=(perfect?'正中':'点亮')+(s.chain>=2?'　× '+s.chain:'');
          s.hot=perfect?.772:.483;
          if(s.chain%4===0)s.pulse=1.21;
          g.sound.fx(s.chain%4===0?'tune':'latch',.4);
          g.vibrate(.063,.222)
      }else{
          s.chain=0;s.warning=!good?'偏离灯道':n.pink?'漏切朝阳':'漏切新月';
          g.sound.fx('ratchet',.29);g.vibrate(.079,.11)
      }
      gates.hit(n,s)
   }
   function finish(){
      if(s.result)return;
      s.stage='end';
      const prev=tally()[s.i];
      const goal=s.route.need;
      const gold=s.hits>=goal,all=s.hits===s.nodes.length;
      const better=prev<s.hits,award=gold&&prev<goal;
      tally()[s.i]=max(prev,s.hits);
      const unlock=award&&lights01.every((e,j)=>tally()[j]>=e.need);
      const score=s.hits*100+s.perfect*40+s.streak*20;
      s.result={gold,all,better,award,unlock,score,time:s.time};
      s.hot=s.phase=s.pulse=s.echo=0;
      if(award)g.book.reward(346,124);
      if(better){g.book.mark();g.d.unlock();g.book.persist()}
      g.sound.fx(gold?'tune':'ratchet',gold?.75:.348);
      if(gold)g.vibrate(.233,.481)
   }
   function place(p,q,dt){
      const start=sampleTrack(s.dist-.649,s.offset),end=sampleTrack(s.dist+.649,s.offset);
      const dy=end.y-start.y;
      const yaw=atan2(end.x-start.x,start.z-end.z);
      const alpha=atan2(s.vel,max(20,p.speed));
      const turn=sin(yaw-start.a);
      p.x=q.x;p.z=q.z;p.a=yaw+alpha*.473;
      p.slip=alpha*-.321;
      p.groundY=q.y+.016;p.deck=q;
      p.basePitch=atan2(dy,1.298);p.baseRoll=atan(q.roll);
      p.steer=clip(s.vel*.054+turn*4.3,-.961,.961);
      const bank=clip(-s.vel*.0027-turn*.718,-.055,.055);
      p.tilt+=(bank-p.tilt)*(1-exp(-16*dt));
      p.pitch+=((p.brake?-.026:s.pulse>0?.016:0)-p.pitch)*(1-exp(-13*dt))
   }
   function drive(p,dt,gas,brake){
      if(!s.active)return false;
      if(!available()||s.car!==p){reset();return false}
      const live=s.stage==='live';
      const cruise=s.route.speed+(gas?6:0)+(s.pulse>0?5.241:0);
      const target=live?brake?s.route.speed*.704:cruise:0;
      s.hot=max(0,s.hot-dt);s.pulse=max(0,s.pulse-dt);s.phase=max(0,s.phase-dt);s.echo=max(0,s.echo-dt);
      p.brake=brake||p.speed>target+1.355;
      p.speed+=clip(target-p.speed,-dt*31.66,dt*22.61);
      const old=s.dist,x=s.offset;
      if(live||s.result&&p.speed>.002){
         const v=clip((s.lane*laneWidth-s.offset)*11.707,-16.331,16.331);
         s.vel+=(v-s.vel)*(1-exp(-dt*17.116));
         s.offset+=dt*s.vel;
         s.dist+=p.speed*dt;
         if(live){
            s.time+=dt;
            const n=s.nodes[s.index];
            if(n&&s.dist>=n.d)trigger(n,x+(s.offset-x)*clip((n.d-old)/max(.000001,s.dist-old)));
            if(s.dist>=trackLength)finish()
         }
         place(p,sampleTrack(s.dist,s.offset),dt)
      }
      const aero=p.mesh.userData.aero;
      aero.pulse=max(s.hot,s.phase,s.pulse*.79);
      return s.pulse>0
   }
   function frame(){
      if(!s.active)return;
      if(!available()||s.car!==g.p){reset();return}
      gates.tick(s,g.time,g.book.save.settings.soften)
   }
   return {s,reset,begin,available,key,drive,frame}
}
