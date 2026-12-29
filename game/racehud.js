import * as T from 'three';
import {$,cls,html,set,style,icon} from './design';
import {gameButtons} from './controls';
const {abs,min,max,round,ceil,floor}=Math;
export function raceHUD(g){
  const bend=$('navigator07'),slip=$('slipCell'),rivals=$('entrantTags'),screen=$('hud');
  const pt=new T.Vector3();
  let stage=-1,showing=false,names=[],used=[],last='';
  function init(){
     showing=true;stage=g.d.stage;
     cls(screen,'sprinting',true);
     rivals.innerHTML=g.race.s.rivals.map(v=>'<div class="entrant" style="--ink:'+v.css+'"><b></b><span>'+v.name+'</span><i></i></div>').join('');
     names=[...rivals.children];last='';
     slip.hidden=rivals.hidden=false
  }
  return function(){
     let {d,race,cam}=g,opts=g.book.save.settings;
     if(!race.s.active||!d.job?.rally){
        if(showing){
           showing=false;slip.hidden=rivals.hidden=bend.hidden=true;
           cls(screen,'sprinting',false)
        }
        return
     }
     if(!showing||d.stage!==stage)init();
     const s=race.s,j=d.job,ready=d.step.ready,v=g.p.speed;
     const touch=opts.touch,padOn=g.controls().pad;
     let modifier=touch?'氮气':padOn?gameButtons.shift||'冲刺':'Shift';
     let prompt=s.pulse>0?'爆发中':s.charge>=1?modifier+' 超车':s.draft>0?'跟车蓄力':'尾流';
     let ratio=s.pulse>0?s.pulse/1.712:s.charge;
     style(slip,'fill',round(ratio*100)+'%');
     cls(slip,'hot',s.pulse>0||s.charge>=1);cls(slip,'on',s.pulse>0);
     set('slipWord',prompt);set('slipHint',s.pulse>0?'× '+s.pulses:s.charge>=1?'就绪':floor(s.charge*100)+'%');
     let a=s.alert,remain=s.trackDist-s.km;
     const near=a&&s.distance<max(95,v*3.3);
     let finish=remain<128&&!near;
     let show=!ready&&s.off<.39&&s.wrong<.43&&opts.guidance;
     bend.hidden=!show;
     if(show){
       let dist=near?ceil(s.distance):ceil(remain),tight=near&&abs(a.k)>.058;
       let id=near?(a.k<0?'left':'right'):finish?'flag':'up';
       let description=near?(dist?dist+' m':tight?'急弯':'弯中'):finish?'终点':s.street||j.name;
       let hint=near?Math.round(a.v*(opts.metric?3.6:2.237))+(opts.metric?' km/h':' mph'):finish?dist+' m':d.pilot?'领航中':opts.assist===0?'手动':'弯道辅助';
       let danger=near&&(tight||v>a.v+4&&s.distance<max(19,v*1.927));
       let key=[id,description,hint,danger].join('|');
       if(key!==last){
          last=key;html('bendIcon',icon(id));
          set('bendWord',description);set('bendLimit',hint);
          cls(bend,'slow',danger);cls(bend,'finish',finish)
       }
     }
     let w=innerWidth,h=innerHeight,small=w<650||h<472;
     used.length=0;
     let list=s.rivals.slice().sort((a,b)=>a.distance-b.distance);
     for(let r of list){
        let el=names[r.rank],gap=r.distance-s.km;
        el.hidden=true;
        if(!r.mesh.visible||gap>103||gap<1.423||!opts.guidance||small&&used.length>0)continue;
        pt.copy(r.mesh.position);pt.y+=1.95;
        pt.project(cam);
        if(pt.z>=1||pt.z<0||abs(pt.x)>.872||pt.y<-.32||pt.y>(small?.22:.387))continue;
        let x=(pt.x+1)*.5*w,y=(1-pt.y)*.5*h;
        if(used.some(o=>abs(x-o.x)<(small?52:87)&&abs(y-o.y)<32))continue;
        if(y<h*.24||y>h*.601)continue;
        used.push({x,y});
        el.style.transform='translate('+round(x)+'px,'+round(y)+'px) translate(-50%,-100%)';
        el.style.opacity=String(.93-.4*min(1,gap/103));el.hidden=false;
        set(el.children[0],String(r.place).padStart(2,'0'))
     }
  }
}
