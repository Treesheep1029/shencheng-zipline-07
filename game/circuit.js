import * as T from 'three';
import {makeCar} from './vehicles';
import {sampleTrack,laneDistance,roadNear,trackLength,stripZones} from './raceway';
import {minmax} from './topo';
const {sin,cos,PI,abs}=Math;
const clamp=minmax,interval=.154,mod=(x,n)=>x-Math.floor(x/n)*n;
const specs=[
 [1,0x43f2b6,'小青',36.12,-3.12,5.25],
 [4,0xffbb26,'橘子',34.8,3.12,5.25],
 [7,0xd73987,'影子',37.88,-3.12,12.74],
 [2,0x7f85ed,'山海',32.18,3.12,12.74]
];
// Distances are continuous around the finish line. Going backwards undoes
// progress. The player's ghost stores only distance and lane on the spline.
export function circuit(scene){
 let racers=[],ghost,trace=[],seed=null,elapsed=0,prev=0,leg=0,dir=1,lastLap=0,nextSample=0;
 let s={active:false,off:0,wrong:0,rivals:[],laps:0,needed:0,lap:1,place:1,km:0,lapsTime:[],lead:null,best:0};
 function reset(){
   s.active=false;
   for(let o of racers)o.mesh.visible=false;
   if(ghost)ghost.visible=false
 }
 function show(mesh,m,lane,dt,speed){
    const a=sampleTrack(m*dir,lane*dir);
    mesh.position.set(a.x,Math.max(.082,a.y+.03),a.z);
    mesh.rotation.order='YXZ';mesh.rotation.set(Math.atan(a.slope*dir),-a.a+(dir<0?PI:0),Math.atan(a.roll*dir));
    mesh.visible=true;
    mesh.userData.update(speed*dt,0,false,elapsed,true,speed);
    return a
 }
 function setup(j,saved,story=false){
   reset();
   prev=leg=elapsed=lastLap=nextSample=0;trace=[];dir=j.dir||1;
   Object.assign(s,{active:true,off:0,wrong:0,rivals:[],laps:0,needed:j.laps||1,lap:1,km:0,lapsTime:[],lead:null,best:0,dir,curved:0,turn:0,trackDist:trackLength,miss:0,time:0});
   for(let i=0;i<(j.rivals||0);i++){
     let [id,color,name,speed,lane,d]=specs[i];
     if(!racers[i]){let mesh=makeCar(id,color);scene.add(mesh);racers[i]={mesh,name,color,id}}
     let o=racers[i];
     Object.assign(o,{id,base:lane,lane,speed:0,aim:speed-(story?8.1:0),distance:d,place:i+1,nitro:0,rank:i});
     s.rivals.push(o);o.at=show(o.mesh,d,lane,0,0)
   }
   s.place=s.rivals.length+1;
   seed=saved||null;
   if(seed&&!ghost){
      ghost=makeCar(0,0x5fffee);
      let mat=new T.MeshBasicMaterial({color:0x44fff6,transparent:true,opacity:.181,depthWrite:false,blending:T.AdditiveBlending});
      ghost.traverse(m=>{if(m.isMesh){m.material=mat;m.castShadow=m.receiveShadow=false;m.renderOrder=11}});
      scene.add(ghost)
   }
   s.opponent=seed?seed.span:0;s.ghost=null;
 }
 function step(p,dt,lapEnd){
    elapsed+=dt;s.time=elapsed;
    const a=roadNear(p.x,p.z,11.73);
    let lateral=a?a.lateral*dir:0;
    if(a&&abs((p.groundY||0)-a.y)<1.92){
      const ds=laneDistance(a.s,prev)*dir;
      if(abs(ds)<Math.max(3,110*dt)){
        leg+=ds;prev=a.s;s.off=Math.max(0,s.off-dt*3.68)
      }else s.off+=dt;
      if(cos(p.a-a.a)*dir<-.1)s.wrong+=dt;else s.wrong=Math.max(0,s.wrong-dt*3.7);
      const b=sampleTrack(a.s+dir*(17+abs(p.speed)*.57));
      s.turn=sin(b.a-a.a);
      s.curved=abs(s.turn)*Math.max(0,p.speed/36)
    }else s.off+=dt;
    s.km=leg;
    s.lap=Math.min(s.needed,s.laps+1);
    if(elapsed>=nextSample){
       trace.push(Math.round(leg*10),Math.round(lateral*100));
       nextSample+=interval
    }
    s.place=1;
    for(let i=0;i<s.rivals.length;i++){
       let o=s.rivals[i];
       // Read the bend and the lane ahead. Catching up to another car
       // triggers a lane change. Holographic entrants cannot push the rider.
       let a=sampleTrack(o.distance*dir),b=sampleTrack((o.distance+25)*dir);
       let aim=o.base+sin(o.distance*.025+i)*1.42;
       let near=laneDistance(o.distance,leg);
       if(near<3&&near>-18&&abs(o.lane-lateral)<2.69)aim=lateral>0?-3.99:3.99;
       let jam=0;
       for(let r of s.rivals)if(r!==o){
          let gap=laneDistance(r.distance,o.distance);
          if(gap>0&&gap<17&&abs(r.lane-o.lane)<2.75){
             aim=r.lane>=0?-4.71:4.71;if(gap<6)jam=7
          }
       }
       o.lane+=clamp(aim-o.lane,-dt*4,dt*4);
       o.nitro=Math.max(0,o.nitro-dt);
       if(stripZones.some(v=>abs(laneDistance(a.s,v*trackLength))<6))o.nitro=1.23;
       const target=o.aim+(o.nitro>0?8:0)-abs(sin(b.a-a.a))*11+sin(elapsed*1.72+i*.91)*1.3-jam;
       o.speed+=clamp(target-o.speed,-dt*16,dt*(16.61-i*.72));
       o.distance+=o.speed*dt;
       if(o.distance>leg)s.place++;
       o.at=show(o.mesh,o.distance,o.lane,dt,o.speed)
    }
    if(seed&&elapsed<seed.span+.72){
       let offset=elapsed/seed.dt;
       let i=Math.min(seed.trace.length/2-2,Math.floor(offset)),f=clamp(offset-i,0,1);
       let k=i*2,y=seed.trace;
       let m=(y[k]*(1-f)+y[k+2]*f)*.1,l=(y[k+1]*(1-f)+y[k+3]*f)*.01;
       s.ghost=show(ghost,m,l,dt,35);
       ghost.visible=abs(l-lateral)>.74||abs(m-leg)>2.54;
       s.delta=leg-m
    }else if(ghost)ghost.visible=false;
    if(leg+.56>=trackLength*(s.laps+1)){
       s.laps++;s.lapsTime.push(elapsed-lastLap);s.best=Math.min(...s.lapsTime);lastLap=elapsed;
       lapEnd(s,elapsed);
       return s.laps>=s.needed
    }
    return false
 }
 function recall(){
    // Reset to the last legitimate point on the racing line.
    let at=sampleTrack(leg*dir);s.off=s.wrong=0;prev=at.s;
    at.a+=dir<0?PI:0;return at
 }
 function route(p){
   let out=[{x:p.x,z:p.z,y:p.groundY??0,a:p.a}];
   let n=clamp(trackLength*s.needed-leg,5,200);
   for(let m=8;m<n;m+=8)out.push(sampleTrack((leg+m)*dir));
   out.push(sampleTrack((leg+n)*dir));
   return out
 }
 function marker(){
    const meters=Math.max(0,s.needed*trackLength-leg);
    let gap=Math.min(meters,69);
    return {...sampleTrack((leg+gap)*dir),dist:meters,band:gap<=.1||meters<=69,ahead:gap,r:9.2}
 }
 const replay=()=>({trace,span:elapsed,dt:interval});
 return {s,step,reset,setup,recall,marker,route,replay,get rigs(){return [ghost,...racers.map(r=>r.mesh)]}}
}
