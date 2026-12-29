import {setHidden,$,one,set,style,cls} from './design';
const tau=Math.PI*2;
export function orbitHUD(g){
  const panel=$('coil'),dial=$('coilFace'),needle=$('coilNeedle'),phases=$('coilPhases');
  const pointer=()=>g.book.save.settings.touch?'环绕':g.controls().pad?'RS':'4';
  function show(){
     let h=g.onFoot&&g.p.swivel;
     let test=g.d.step?.orbit,spot=g.fly.hint.lookout,ready=!!test&&g.d.step.ready||!!spot;
     cls(document.body,'onOrbit07',test);
     cls(panel,'inCourse',test);cls(panel,'finalArc',test?.out);
     setHidden($('coilLaunch'),!ready);
     if(spot){
        set('coilDepart',spot.target.name+'　/　自由试飞');
        set('coilHint','按住 '+pointer()+' 环楼，金色时松手');
        set('coilPilot','绕满一圈留下印记')
     }else if(ready){
        const s=g.d.step,j=g.d.job;
        set('coilDepart','按住 '+pointer()+' 出发');
        set('coilHint',test.assist?'辅助开启　·　按住直到飞出':(j.volume?'蓝灯收短　粉灯放长':'点亮 '+(s.points.length-1)+' 盏星灯')+'　·　金色时松手');
        let ctl=g.book.save.settings.touch?'点辅助':g.controls().pad?'十字键左':'按 T';
        set('coilPilot',ctl+(test.assist?' 切回手动':' 开启辅助'))
     }
     setHidden(panel,!h);
     cls($('hud'),'winding',h);
     if(!h)return;
     let good=h.sweet,next=h.accum/tau*360,amount=next%360,angle=Math.ceil(next/90)*90;
     let target=(angle-next||90)-16.38;
     let golden=test?test.golden:good;
     cls(panel,'hot',golden);
     let v=h.dir>0?1:-1;
     dial.style.transform='scaleX('+v+')';
     needle.style.transform='rotate('+amount+'deg)';
     style(phases,'rev',Math.min(360,amount)+'deg');
     if(test){
         style(dial,'tick',test.ring.q%360+'deg');
         style(panel,'shine',test.out?'#ffdd4a':test.reel>0?'#ff96d5':test.reel<0?'#77ceff':'#67f9e2');
         cls(panel,'hit',test.glow>.17);
         set('coilArc',test.out?'终点':Math.min(test.count,g.d.step.index+1)+'/'+test.count)
     }else set('coilArc',h.laps>0?(h.laps+' 圈'):Math.floor(amount)+'°');
     let top=h.target?.name||'屋顶';
     set('coilSite',top);
     set('coilLength',Math.round(h.len)+' m');
     const touch=g.book.save.settings.touch,pad=g.controls().pad;
     let detail=touch?'上推收短 · 下拉放长':pad?'RT 收短   LT 放长':'W 收短   S 放长';
     let action='再转 '+Math.max(1,Math.ceil(target))+'° 进入金弧';
     if(test){
        const a=test.reel,dist=Math.max(0,Math.round(test.gap));
        let key=a===1?touch?'下拉':pad?'按 LT':'按 S':touch?'上推':pad?'按 RT':'按 W';
        action=test.out?test.gap<0?'立即松手！':'还差 '+dist+'° 松手':test.miss>.94?'漏灯 · 再绕一圈':test.assist?'自动收放中':!a?'按住 '+pointer()+' 继续':key+(a===1?' 放长':' 收短');
        detail=test.assist?'辅助 · 继续按住 '+pointer():test.out?'等金色松手区亮起':a&&test.neutral?'保持，距灯 '+dist+'°':'还有 '+dist+'°　·　继续环绕';
        if(test.out&&test.assist)action='自动弹射准备'
     }
     if(test&&golden)detail=test.assist?'辅助飞向终点':'沿金色轨迹飞出';
     set('coilSignal',golden?test?.assist?'自动弹射':'金弧！松开 '+pointer():action);
     set('coilDetail',detail)
  }
  return show
}
export function orbitButton(can,p){
    const button=$('pv');if(!button)return;
    const live=!!p.swivel;
    set(one('span',button),live?p.sweet?'松手':'按住':can?'环绕':'视角');
    const hint=can?'轻点换视角，长按环绕':'切换视角';
    if(button.title!==hint){button.title=hint;button.setAttribute('aria-label',hint)}
    cls(button,'coilDown',live);cls(button,'coilGold',live&&p.sweet)
}
