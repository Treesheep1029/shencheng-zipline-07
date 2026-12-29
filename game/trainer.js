import {lessons} from './lessons';

const startKeys=[' ',' ','q','e','b','1','1','4','e','1'];
const {min,max,hypot,round,abs,cos,sin}=Math;
const sub=[2,4,2,2,2,2,3,2,2,5];
const role=['挂索　·　松手','摆荡　·　接索　·　再松手','瞄准　·　收索','展翼　·　冲刺','前翻　·　侧滚','拉开　·　弹射','双索　·　贴墙　·　反蹬','绕塔　·　弹出','展翼　·　俯冲','双索  展翼  冲刺  翻滚  接索'];
export const vocabulary={
 ' ':['空格','飞索','A'],q:['Q','收索','LB'],e:['E','展翼','Y'],shift:['Shift','冲刺','LS'],b:['B','翻滚','RB'],
 '1':['1','双索','LB+RB'],'4':['4','环绕','右摇杆'],c:['C','俯冲','B'],r:['R','重试','重试'],t:['T','示范','←'],
 f:['F','选课','X'],a:['A / D','摇杆','左摇杆'],kick:['E','反蹬','Y']
};
export const binding=(g,k)=>vocabulary[k][g.book.save.settings.touch?1:g.controls().pad?2:0];
export function beginDrill(g,j,o,demo=false,loss=''){
    const v=lessons[j.index],i=v.i;
    o.ready=true;o.started=false;
    const s=o.drill={i,v,demo,go:false,move:v.move,hand:new Set(),stage:0,age:0,t:0,ok:0,award:0,
       grade:0,pulse:0,travel:0,air:0,speed:0,mark:0,hook:0,release:0,perfect:0,manual:0,
       dir:-1,zipHold:0,boost:0,held:0,orbit:0,gold:false,first:false,seal:false,
       hint:loss,warning:loss?3.2:0,done:0,error:'',chain:role[i],count:sub[i],cue:null,preview:.384};
    if(s.move==='turn')g.fly.hint.spire=0;
    // A demonstration has its own virtual hands. It never writes to keyboard,
    // touch, controller or the record book, and uses the same target search.
    if(demo)g.fly.hint.hands=s.hand;
    s.cue=cue(g,s);
    return s
}
export function restartLesson(g,demo=false,loss=''){
    const {job:j,step:o}=g.d;if(!o?.drill)return;
    const v=lessons[j.index];
    g.clear();g.gotoFoot(...v.origin);
    g.fly.hint.hands=null;
    beginDrill(g,j,o,demo,loss);
    g.d.run.pending=false;g.d.run.status='go';g.timeScale=1;g.snap()
}
function miss(s,reason){
    if(s.done||s.error)return;
    s.error=reason;s.done=.625
}
function pass(s,grade,detail){
    if(s.done)return;
    s.stage=s.count;s.grade=grade;s.detail=detail;
    s.done=s.move==='wall'||s.move==='fork'||s.move==='turn'?.511:.388
}
function mark(s,n){
    if(s.stage>=n)return;
    s.stage=n;s.mark=s.t;s.pulse=.37
}
export function lessonEvent(g,s,kind,value,p){
    if(!s||s.done||!s.go)return;
    const m=s.move,i=s.i;
    if(kind==='hook'&&!p.zip){
       s.hook++;
       if(m==='relay'||m==='swing')mark(s,1+s.release*2)
    }
    if(kind==='swing'){
       s.release++;s.manual+=+!!value.manual;
       s.perfect+=+!!(value.manual&&p.sweet);
       if(m==='swing'||m==='relay'){
          if(s.release===(i===0?1:2)){
             let medal=s.perfect===s.release?3:s.manual||s.perfect?2:1;
             pass(s,medal,s.perfect?'借势弹射　× '+s.perfect:s.manual?'手动松手　× '+s.manual:'自动换绳');
          }else mark(s,2)
       }
       if(m==='exam'&&s.stage===4)pass(s,1+Number(s.first)+Number(p.sweet&&value.manual),s.first&&p.sweet&&value.manual?'双金连招':'连招完成　× 5')
    }
    if(kind==='zip'&&m==='zip')pass(s,s.zipHold>=.25?3:s.zipHold>.056?2:1,'收索 '+round(hypot(p.x-s.v.origin[0],p.z-s.v.origin[2]))+' 米');
    if(kind==='glide'){
       if(m==='wings'||m==='dive')mark(s,1);
       if(m==='exam'&&s.stage===1)mark(s,2)
    }
    if(kind==='dash'){
       if(m==='wings'&&s.stage===1&&p.gliding)pass(s,s.air>=1?3:s.air>=.36?2:1,'滑翔 '+s.air.toFixed(2)+' 秒');
       if(m==='exam'&&s.stage===2)mark(s,3)
    }
    if(kind==='trick'){
       if(m==='spin'){
          if(!s.stage){mark(s,1);s.dir=value}
          else pass(s,s.dir!==value?3:s.t-s.mark<1.18?2:1,s.dir!==value?'空中换向　× 2':'连续翻滚　× 2')
       }
       if(m==='exam'&&s.stage===3)mark(s,4)
    }
    if(kind==='nock'&&(m==='fork'||m==='wall'))mark(s,1);
    if(kind==='bow'){
       s.first=value.peak;s.boost=value.speed;
       if(m==='fork')pass(s,value.peak?3:value.speed>54?2:1,'弹出速度 '+round(value.speed*3.6)+' km/h');
       if(m==='wall')mark(s,2);
       if(m==='exam'&&!s.stage)mark(s,1)
    }
    if(kind==='kick'&&m==='wall'&&s.stage===2)pass(s,s.first?3:s.boost>=54?2:1,'墙面折返');
    if(kind==='windOn'&&m==='turn')mark(s,1);
    if(kind==='turnOut'&&m==='turn'){
       if(value.peak||s.orbit>=1.52)pass(s,value.peak?3:s.orbit>=3?2:1,'环绕 '+round(s.orbit*180/Math.PI)+'°');
       else miss(s,'再多转一点，等弧线亮起。')
    }
    if(kind==='slam'&&m==='dive'&&s.stage===1){
       pass(s,value>=60?3:value>=45?2:1,'落地速度 '+round(value*3.6)+' km/h')
    }
    if(kind==='land'&&m==='dive'&&s.stage===1&&p.dive)pass(s,1,'安全落地')
}
function mimic(g,s){
   const p=g.p,m=s.move,t=s.t,r=s.stage,u=t-s.mark;
   const hand=s.hand;
   hand.clear();
   if(m==='swing'||m==='relay'){
      if((r!==2||u>.274)&&!(p.sweet&&s.held>.09))hand.add(' ')
   }else if(m==='zip'){if(t<.38)hand.add('q')}
   else if(m==='wings'){if(!r)hand.add('e');else if(u>1.16)hand.add('shift')}
   else if(m==='spin'){
      if(!r||u>.32){hand.add('b');if(r)hand.add('a')}
   }else if(m==='turn'){if(!(p.sweet&&s.held>.119))hand.add('4')}
   else if(m==='dive'){
      if(!r)hand.add('e');else if(u>.47)hand.add('c')
   }else if(m==='fork'||m==='wall'||m==='exam'){
      if(m==='exam'?!r:r<2){if(!(p.fork?.sweet&&s.held>.076))hand.add('1')}
      else if(m==='wall'){if(p.kickWindow>0&&s.waitWall>.036)hand.add('e')}
      else if(m==='exam'){
         if(r===1&&u>.218)hand.add('e');
         if(r===2&&u>.389)hand.add('shift');
         if(r===3&&u>.38)hand.add('b');
         if(r===4&&u>.14&&!(p.sweet&&s.held>.107))hand.add(' ')
      }
   }
}

export function drillFrame(g,o,dt){
   const s=o.drill,p=g.p,k=startKeys[s.i];s.age+=dt;
   if(!s.go){
      if(s.demo?s.age>=.44:g.down(k)||g.fly.courier.hit(k)||k==='1'&&g.down('q')&&g.down('b')){
         s.go=true;o.ready=false;o.started=true;s.warning=0
      }else{
         p.mesh.userData.walk(0,0,g.time);
         // Airborne lessons start from a held pose instead of losing height
         // while the player is still reading a prompt.
         if(p.air)p.mesh.userData.fly(0,-.24,0,false,g.time);
         g.fly.courier.clear();return false
      }
   }
   if(s.demo)mimic(g,s);
   return !s.error
}
export function drillTick(g,o,dt){
   const s=o.drill,p=g.p,m=s.move;
   if(s.done>0){
      s.done-=dt;
      if(s.done<=0){
         if(s.demo||s.error){
            restartLesson(g,false,s.demo?'轮到你了，按刚才的顺序试一遍。':s.error);return
         }
         const b=g.book,v=b.save,best=v.lessons[s.i],medal=s.grade;
         v.lessons[s.i]=max(best,medal);
         const reward=max(0,medal-best)*75;
         if(reward){b.reward(reward,reward*.4);g.d.unlock()}
         b.persist();
         g.d.run.pending=true;g.d.run.status='won';
         g.sound.fx('ding',.91);
         g.view('school',{i:s.i,result:{medal,best,reward,detail:s.detail}});
         return
      }
      if(s.grade&&!s.seal){
         s.seal=true;g.sound.fx('pass',.7);g.burst(p.x,p.y+1.2,p.z,'story');g.vibrate?.(.08,.32)
      }
      g.timeScale=s.error?1:.65;s.cue=cue(g,s);return
   }
   s.warning=max(0,s.warning-dt);s.pulse=max(0,s.pulse-dt);
   if(!s.go){s.cue=cue(g,s);return}
   s.t+=dt;
   if(p.aim){s.zipHold=max(s.zipHold,p.aimTime);if(m==='zip')mark(s,1)}
   if(p.gliding)s.air+=dt;
   if(p.swivel)s.orbit=max(s.orbit,p.swivel.accum);
   if(p.kickWindow>0)s.waitWall=(s.waitWall||0)+dt;
   if(m==='wall'&&s.waitWall&&!p.kickWindow)miss(s,'鞋底碰墙，立刻反蹬。');
   if(m==='wall'&&s.stage===2&&s.t-s.mark>1.73)miss(s,'对准眼前的玻璃墙，先不用转向。');
   if(m==='zip'&&!p.aim&&!p.zip&&s.t>.59)miss(s,'等青色准星出现后再松开。');
   if(m==='turn'&&s.t>.31&&!p.swivel)miss(s,'按住环绕，等金弧亮起再松手。');
   if(!p.air&&s.t>.29&&!p.fork&&!p.aim&&!p.zip)miss(s,'刚刚落地了，再来一次。');
   if(s.t>=(m==='exam'?15:m==='turn'?18:10))miss(s,'动作断了，再接一次。');
   let gold=!!(p.sweet||p.fork?.sweet||p.kickWindow>0&&m==='wall');
   if(gold&&!s.gold){g.sound.fx('dingring',.32);g.vibrate?.(.046,.27)}
   s.gold=gold;s.held=gold?s.held+dt:0;
   s.speed=max(s.speed,p.speed);
   s.travel+=abs(p.speed)*dt;
   s.cue=cue(g,s);
   const stretch=s.demo||g.book.save.guideSlow;
   g.timeScale=!stretch?1:gold?(m==='wall'?.172:p.fork?.sweet?.53:.33):p.fork||p.aim?1:
       s.i===9&&s.stage>0&&!p.hooked?.514:
       m==='relay'&&s.stage===2||m==='wall'&&s.stage===2?.532:
       m==='spin'||m==='dive'||m==='wings'?.7:.843
}

function swingFraction(p){
   const h=p.handTarget;if(!h||h.zip)return 0;
   const dot=(h.x-p.x)*sin(p.a)-(h.z-p.z)*cos(p.a);
   return min(.99,max(.04,1-(dot-min(25,p.speed*.42+4.1))/70))
}
function cue(g,s){
   let {move:m,stage:r,go}=s,p=g.p,wait=s.t-s.mark;
   function ask(k,verb,line,part=0,gold=false){
      return {k,verb,line,part:min(1,max(0,part)),gold}
   }
   if(s.error)return ask('','再来一次',s.error);
   if(s.grade)return ask('',s.demo?'示范结束':'完成',s.detail,1,true);
   if(!go&&s.warning>0&&!s.demo)return ask(startKeys[s.i],['按住','按住','按住','轻点','轻点','按住','按住','按住','轻点','按住'][s.i],s.hint);
   const swing=()=>{
      if(p.sweet)return ask(' ','松开','借势弹射，就现在！',1,true);
      if(!p.hooked)return ask(' ','按住',s.release?'再挂一根，趁你还在空中。':'挂住前方，等飞索变金。');
      return ask(' ','按住','保持摆荡，准备松手。',swingFraction(p))
   };
   const fork=()=>p.fork?.sweet?ask('1','松开','放开金弦，向前弹射！',1,true):
       ask('1','按住',p.fork?.age>.64?'错过金区也能飞，松开试试。':'拉开两根索，等弦变金。',(p.fork?.age||0)/.356);
   switch(m){
     case 'swing':case 'relay':return swing();
     case 'zip':return p.zip?ask('','收索中','手放松，等飞索把你拉上楼。',p.handTarget.duration/p.handTarget.span):
        s.zipHold>=.25?ask('q','松开','飞往准星锁定的落点。',1,true):ask('q','按住','放慢时间，对准前面的屋顶。',s.zipHold/.25);
     case 'wings':return !p.gliding?ask('e','轻点','在空中展开飞翼。'):
        s.air>=1?ask('shift','轻点','顺着气流冲刺！',1,true):ask('','滑翔中','先不按键，等气流托稳。',s.air);
     case 'spin':
        if(p.trick||p.trickCD>.02)return ask('','翻滚中','等身体转正，再翻一次。',1-p.trickCD/.715);
        if(!r)return ask('b','轻点','松开方向，试一次前翻。');
        return ask('b','再按',s.dir===1?'松开方向翻滚一次。':'同时向左或向右，试试侧滚。',1,true);
     case 'fork':return fork();
     case 'wall':
        if(r<2)return fork();
        if(p.kickWindow>0)return ask('kick','轻点','现在蹬墙，立刻折返！',1,true);
        return ask('','接近墙面','等双脚碰墙再蹬。',min(.93,wait/.425));
     case 'turn':return p.sweet?ask('4','松开','沿着金色切线弹出！',1,true):
        ask('4','按住',p.swivel?'保持绕塔，等弧线亮起。':'勾住明珠上球，绕塔飞行。',(s.orbit%(Math.PI*.5))/(Math.PI*.409));
     case 'dive':
        if(!r)return ask('e','轻点','先展翼稳定身形。');
        if(p.dive)return ask('c','按住','保持俯冲，直到落地。',-p.vy/69,p.vy< -60);
        return ask('c','按住','收起飞翼，向地面俯冲。');
     case 'exam':
        if(!r)return fork();
        if(r===1)return ask('e','轻点','现在展翼，接住气流。');
        if(r===2)return ask('shift','按住','拉高速度，等待加速。');
        if(r===3)return p.trick?ask('','翻滚中','下一步，用飞索收尾。',1-p.trickCD/.71):ask('b','轻点','凌空翻滚。');
        return swing()
   }
}

