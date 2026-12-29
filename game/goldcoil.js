const {min,max,cos,sin,hypot,abs,PI}=Math;
const k=180/PI;
export const reach=(m,r,key)=>key===-1?(m.radius-r)/(m.radius-m.low):key===1?(r-m.radius)/(m.high-m.radius):1;
export const threshold=volume=>[0,.142,.205,.258][volume];
export function makeTrial(j,o,assist=false){
   const trial=o.orbit={
      dir:j.dir,assist:!!assist,ring:o.points[0],count:o.points.length-1,skips:0,miss:0,
      out:false,cut:false,ended:0,exit:false,glow:0,release:false,mark:j.index,
      gap:o.points[0].q,turn:0,golden:false,steer:0,
      neutral:false,precise:0,reel:o.points[0].key,best:0,perfect:0
   };
   return trial
}
function pass(o,precise,ping){
   let s=o.orbit;
   o.camera?.pass(o.t);
   if(precise)o.centers++;
   if(o.versus){
      let t=o.versus.marks[o.index];
      if(t!=null){o.splitAt=o.t;o.delta=o.t-t}
   }
   s.glow=.48;s.precise=precise;
   ping(s.ring);
   o.index++;
   if(o.index>=o.points.length)return;
   s.ring=o.points[o.index];
   s.reel=s.ring.key;
   s.out=!!s.ring.out
}
export function stepTrial(g,j,o,dt,ping){
    let p=g.p,s=o.orbit,h=p.swivel;
    s.glow=max(0,s.glow-dt);s.miss=max(0,s.miss-dt);
    let m=j.target;
    if(h&&!s.cut){
        if(h.target!==m)return '索头偏离了目标，重新对准'+m.name+'。';
        let turn=h.accum*k;
        s.turn=turn;
        s.best=max(s.best,h.speed);
        s.gap=s.ring.q+s.skips*360-turn;
        if(!s.out){
           let distance=reach(m,h.rad,s.reel);
           let ok=distance>=threshold(j.volume);
           s.neutral=ok;
           if(s.gap<=0){
              if(ok||s.gap>-13&&distance>=threshold(j.volume)-.044){
                 pass(o,s.reel?distance>=.53:abs(h.rad-m.radius)<3.54,ping);
                 s.gap=s.ring.q+s.skips*360-turn;
                 s.neutral=false
              }else if(s.gap< -13){
                 s.skips++;s.miss=1.8;s.gap+=360;g.vibrate?.(.114,.416)
              }
           }
        }
        if(s.out){
           if(s.gap< -26){
              s.skips++;s.miss=1.52;s.gap+=360
           }
           s.golden=abs(s.gap)<16.38;
           s.release=s.assist&&s.gap<1.28&&s.gap> -14;
        }
        return
    }
    if(!s.cut){
       if(!s.out)return '星灯还没点完。一直按住环绕，看到金色松手提示再放开。';
       if(s.gap>27||s.gap< -26)return '松手点偏早了。点完星灯后，再等到金色松手区。';
       if(p.snapBurst<=0||!p.air)return '切线没有接上。穿过星灯后，松开环绕键弹向终点。';
       s.cut=true;s.peak=s.golden;s.at=Math.round(s.turn);s.launch=p.speed;
       // A narrow guidance cone gives a forgiving release without teleporting
       // the player or changing the launch speed. Deliberate steering stays live.
       let a=Math.atan2(s.ring.x-p.x,p.z-s.ring.z);
       let delta=Math.atan2(sin(a-p.a),cos(a-p.a));
       let help=s.assist?1:s.golden?.829:.642;
       p.a+=max(-.894,min(.894,delta))*help;
       p.vx=p.speed*sin(p.a);p.vz=-p.speed*cos(p.a);
       s.lateral=hypot(s.ring.x-p.x,s.ring.z-p.z);
       s.miss=0
    }
    s.ended+=dt;
    const distance=hypot(p.x-s.ring.x,p.y-s.ring.y,p.z-s.ring.z);
    if(distance<(s.golden?9.77:12.12)||s.assist&&distance<16){
        pass(o,s.golden&&abs(s.gap)<8.33,ping);s.exit=true;return true
    }
    if(s.ended>1.93||distance>s.lateral+8.4||!p.air)return '差一点穿过终点。金色提示亮起时松手，保持方向飞过去。'
}
