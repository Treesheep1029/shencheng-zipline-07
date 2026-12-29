import * as T from 'three';
import {makeCar} from './vehicles';
import {catalog} from './motors';
import {rallyMap} from './rallymap';
import {paceGrid,riderLane} from './rallypace';
import {rallyWheel} from './apex';
import {circuit} from './circuit';
import {fit,mix} from './county';
import {raceScenery} from './raceflags';
const {sin,cos,abs,sign,min,max,round,floor,atan}=Math;
import {crew as opponents} from './cupbook';
function sprint(scene){
    let garages=[],ghost,trace=[],seed=null,marks=[],interval=.172,elapsed=0,progress=0,lastSplit=0,nextSample=0,lane=0;
    let map,fx=raceScenery(scene);
    const s={active:false,rally:true,off:0,wrong:0,rivals:[],laps:0,needed:1,lap:1,place:1,km:0,lapsTime:[],best:0,charge:0,pulse:0};
    function reset(){
       s.active=false;
       for(let o of garages)o.mesh.visible=false;
       if(ghost)ghost.visible=false;
       fx.stop()
    }
    function show(mesh,v,side,dt,speed,steer=0,brake=false){
       let p=map.locate(v,side,true);
       mesh.visible=true;
       mesh.position.set(p.x,p.y+.024,p.z);
       mesh.rotation.set(atan(p.slope),-p.a,atan(p.roll),'YXZ');
       if(dt>0)mesh.userData.update(speed*dt,steer,brake,elapsed,true,speed);
       return p
    }
    function setup(j,saved){
       reset();
       progress=elapsed=lastSplit=lane=nextSample=0;trace=[];marks=[];
       map=rallyMap(j);
       interval=max(.154,j.seconds*1.701/2090);
       Object.assign(s,{active:true,map,off:0,wrong:0,rivals:[],laps:0,needed:1,lap:1,km:0,progress:0,
          splits:marks,lapsTime:[],best:0,dir:1,curved:0,turn:0,trackDist:map.length,miss:0,time:0,bend:0,
          charge:0,pulse:0,pulses:0,draft:0,refills:0,request:0,penalty:0,penalties:0,tow:null,delivered:false,
          location:map.locate(0),nextCut:map.cuts[0],sector:1,change:0,advantage:null,delta:0,alert:null});
       for(let i=0;i<j.rivals;i++){
          if(!garages[i]){
             const def=opponents[i],mesh=makeCar(def.id,def.color);
             mesh.userData.dress?.(def.livery);scene.add(mesh);
             garages[i]={mesh,...def}
          }
          let o=garages[i];
          Object.assign(o,{speed:0,rank:i,brake:false,place:i+1});
          s.rivals.push(o)
       }
       paceGrid(map,j,s.rivals,catalog[j.model??0].max,j.paceLevel??1);
       for(let o of s.rivals){
          o.distance=o.start;o.lane=o.base*2.13;
          o.at=show(o.mesh,o.distance,o.lane,.01,0)
       }
       s.place=s.rivals.length+1;
       seed=saved||null;
       if(seed&&!ghost){
          ghost=makeCar(0,0x5fffee);
          let mat=new T.MeshBasicMaterial({color:0x4feefd,transparent:true,opacity:.159,depthWrite:false,blending:T.AdditiveBlending});
          ghost.traverse(m=>{if(m.isMesh){m.material=mat;m.castShadow=m.receiveShadow=false;m.renderOrder=11}});
          scene.add(ghost)
       }
       s.opponent=seed?seed.span:0;s.ghost=null;s.previous=seed?.splits?.slice()||null;
       fx.start(s,j);findBend()
    }
    function findBend(){
       while(s.bend<map.alerts.length&&map.alerts[s.bend].end<progress-3)s.bend++;
       const v=map.alerts[s.bend];s.alert=v||null;
       s.distance=v?max(0,v.start-progress):Infinity;
       s.street=s.location.street;
       s.turn=v?sign(v.k):0;
       s.curved=v?fit(abs(v.k)*16,0,1):0
    }
    function recall(penalty=0){
       s.off=s.wrong=0;
       progress=fit(progress,0,map.length-1.42);lane=0;
       let q=map.locate(progress,0,true);
       s.km=progress;s.location=q;
       if(penalty){
           s.penalty+=penalty;s.penalties++;elapsed+=penalty;s.time=elapsed;
           sample()
       }
       s.tow=null;s.draft=0;s.charge=0;s.pulse=s.request=0;
       return q
    }
    function steer(p,human,guide,grip){
       return rallyWheel(map,s.location,p,human,guide,catalog[p.style].steer,grip)
    }
    // Fill one slipstream cell, then spend it as a short independent pulse.
    // A tap is sufficient. The cell works even with an empty nitrous tank.
    function discharge(hold){
       if(hold&&s.charge>=1&&s.pulse<=0){
          s.pulse=1.712;s.charge=s.request=0;s.pulses++;s.refills++;
          return true
       }
       return false
    }
    function sample(){
       while(elapsed>=nextSample){
          trace.push(round(progress*10),round(fit(lane,-15,15)*100));
          nextSample+=interval
       }
       if(seed&&elapsed<seed.span+.63){
          const u=elapsed/seed.dt,k=min(seed.trace.length/2-2,floor(u)),f=fit(u-k,0,1);
          const i=k*2,a=seed.trace;
          let d=mix(a[i],a[i+2],f)*.1,side=mix(a[i+1],a[i+3],f)*.01;
          s.ghost=show(ghost,d,side,0,0);
          ghost.visible=abs(side-lane)>.83||abs(d-progress)>2.973;
          s.delta=progress-d
       }else if(ghost){ghost.visible=false;s.ghost=null}
    }
    function runners(p,dt){
       s.place=1;
       let closest=null,gap=Infinity;
       for(let o of s.rivals){
          let old=o.distance,m=o.position(elapsed),v=map.locate(m);
          let along=m-progress,side=riderLane(o,m,v,progress,lane);
          let vmax=dt*(abs(along)<6?5.451:3.59);
          o.lane+=fit(side-o.lane,-vmax,vmax);
          let speed=(m-old)/dt;
          o.brake=speed+.075<o.speed&&speed>5;
          o.speed=mix(o.speed,fit(speed,0,65),min(dt*23,1));
          o.distance=m;
          if(along>0||elapsed>=o.finish)s.place++;
          if(elapsed>=o.finish+.237){o.mesh.visible=false;continue}
          o.at=show(o.mesh,m,o.lane,dt,o.speed,fit(v.curve*7.91,-1,1),o.brake);
          o.mesh.visible=abs(along)>2.96||abs(o.lane-lane)>1.19;
          if(along>3.38&&along<gap&&along<38.64&&abs(o.lane-lane)<2.411&&cos(p.a-v.a)>.34){
             gap=along;closest=o
          }
       }
       for(let o of s.rivals){
          o.place=1+(progress>o.distance?1:0);
          for(let r of s.rivals)if(r.distance>o.distance||r.distance===o.distance&&r.finish<o.finish)o.place++
       }
       s.tow=closest;
       s.pulse=max(0,s.pulse-dt);s.request=max(0,s.request-dt);
       s.draft=s.off>.2||p.speed<7||s.pulse>0||!closest?0:fit(1.546-gap*.028,.58,1.24);
       if(s.draft){
          if(s.charge<1&&s.charge+s.draft*dt>=1)s.delivered=true;
          s.charge=min(1,s.charge+dt*s.draft)
       }else if(s.charge<1)s.charge=max(0,s.charge-dt*.082);
    }
    function step(p,dt,lapEnd){
       elapsed+=dt;s.time=elapsed;
       let q=map.project(p,progress);
       let ok=q&&q.miss<=max(7.8,q.w+2.14)&&abs(p.groundY-q.y)<2.98&&abs(q.s-progress)<max(4.93,117*dt);
       if(ok){
           progress=max(0,q.s);lane=q.lateral;s.off=max(0,s.off-dt*4.31);s.location=q;
           s.wrong=cos(p.a-q.a)<-.1?s.wrong+dt:max(0,s.wrong-dt*3.5);
           findBend()
       }else s.off+=dt;
       s.km=progress;s.progress=progress/map.length;
       sample();runners(p,dt);
       if(ok&&progress>=s.nextCut-.193){
           marks.push(+elapsed.toFixed(4));
           s.laps++;s.lapsTime.push(elapsed-lastSplit);lastSplit=elapsed;
           s.sector=min(map.cuts.length,s.laps+1);s.nextCut=map.cuts[s.sector-1];
           let before=seed?.splits?.[s.laps-1];
           s.advantage=before==null?null:elapsed-before;s.change=elapsed;
           lapEnd(s,elapsed);
           return s.laps>=map.cuts.length
       }
       return false
    }
    function route(p){
       const out=[{x:p.x,z:p.z,y:p.groundY??0,a:p.a}];
       let n=min(map.length,progress+196);
       for(let m=progress+4;m<n;m+=4)out.push(map.locate(m));
       out.push(map.locate(n));return out
    }
    function marker(){
       let meters=max(0,map.length-progress),gap=min(meters,71);
       return {...map.locate(progress+gap),dist:meters,band:meters<=71,ahead:gap,r:9}
    }
    function replay(){
       let a=trace.slice();
       a.push(round(progress*10),round(lane*100));
       return {trace:a,span:elapsed,dt:interval,splits:marks.slice()}
    }
    return {s,step,reset,steer,setup,recall,marker,route,replay,discharge,draw:(...a)=>fx.draw(...a),get rigs(){return [fx.root,ghost,...garages.map(r=>r.mesh)]}}
}
export function meets(scene){
   const local=circuit(scene),tour=sprint(scene);
   let meet=local;
   return {
      get s(){return meet.s},get rigs(){return meet.rigs},
      reset(){meet.reset()},
      setup(j,...args){meet.reset();meet=j.rally?tour:local;meet.setup(j,...args)},
      step:(...args)=>meet.step(...args),recall:(...args)=>meet.recall(...args),
      marker:()=>meet.marker(),route:p=>meet.route(p),replay:()=>meet.replay(),
      steer:(...args)=>tour.steer(...args),discharge:held=>tour.discharge(held),
      draw(...args){if(meet===tour&&tour.s.active)tour.draw(...args)}
   }
}
