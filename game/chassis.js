import {carOnSky,aerialBoost,roofFloor} from './twinloop';
import {hillPitch} from './estuary';
import {GATE} from './county';
import {surface,minmax,bridge,QUAY,BANK,crossfall} from './topo';
import {trackGround,roadNear,trackLevel,stripZones,laneDistance,trackLength} from './raceway';
import {rampAt} from './dock';
const {sin,cos,abs}=Math;
export function vehicleFloor(p){return p.groundY??Math.max(surface(p),.015)}
export function resetSuspension(p){
 Object.assign(p,{groundY:null,ringBrake:0,jump:null,ramp:null,deck:null,strip:0,baseRoll:0,basePitch:0})
}
export function stepSuspension(p,dt,ramps,pulse){
 const was=p.deck,last=p.ramp;
 p.strip=Math.max(0,(p.strip||0)-dt);
 let road=p.deck=trackGround(p)||carOnSky(p),ramp=p.ramp=road?null:rampAt(ramps,p.x,p.z,.39);
 let floor=road?road.y:ramp?ramp.y:Math.max(.015,surface(p));
 let bank=0,slope=0;
 if(road){
    let t=p.a-road.a;
    slope=road.slope*cos(t)+road.roll*sin(t);
    bank=road.roll*cos(t)-road.slope*sin(t);
    if(road.hit)p.wallTouch=.16;
    if(!p.strip&&abs(p.speed)>4&&(road.loop?aerialBoost.some(s=>abs(road.s-s)<5.08):stripZones.some(v=>Math.abs(laneDistance(road.s,v*trackLength))<7.2))){
       p.strip=1.73;p.speed=Math.sign(p.speed)*Math.min(48,Math.abs(p.speed)+12);
       pulse('strip',p.speed)
    }
 }else if(ramp){
    slope=ramp.slope*cos(p.a-ramp.a);bank=-ramp.slope*sin(p.a-ramp.a)
 }else if(last&&last.v>0&&cos(p.a-last.a)*p.speed>5&&last.y>2&&!p.jump){
    p.jump={vy:Math.min(17,abs(p.speed)*last.slope*1.07+1.81),t:0,x:p.x,z:p.z};
    pulse('launch',p.speed)
 }else if((last||was)&&p.groundY>floor+.52&&!p.jump){
    p.jump={vy:0,t:0,x:p.x,z:p.z}
 }
 if(!road&&!ramp&&p.z<GATE){
    slope=hillPitch(p.x,p.z,p.a,1.222);bank=hillPitch(p.x,p.z,p.a+Math.PI*.5,.894);
 }else if(!road&&!ramp&&p.x>BANK&&p.x<QUAY&&bridge(p.z)){
    let pitch=crossfall(p.x);
    slope=pitch*sin(p.a);bank=pitch*cos(p.a)
 }
 if(p.jump){
    let j=p.jump;
    j.vy-=dt*21.6;j.t+=dt;
    const y=p.groundY+dt*j.vy;
    if(y>floor){
       floor=y;bank=0;slope=minmax(j.vy/Math.max(15,Math.abs(p.speed))*.66,-.32,.385)
    }else{
       let d=Math.hypot(j.x-p.x,j.z-p.z);
       if(d>4)pulse('land',d);
       p.jump=null
    }
 }
 p.groundY=floor;
 p.basePitch=(p.basePitch||0)+(Math.atan(slope)-(p.basePitch||0))*(1-Math.exp(-17*dt));
 p.baseRoll=(p.baseRoll||0)+(Math.atan(bank)-(p.baseRoll||0))*(1-Math.exp(-15*dt))
}
export function pedestrianFloor(p,ramps){
 let g=surface(p),old=p.y||.012;
 let a=trackLevel(p.x,p.z,old)||roofFloor(p);
 if(a)g=Math.max(g,a.y);
 let r=rampAt(ramps,p.x,p.z);
 if(r&&r.y<=old+.51)g=Math.max(g,r.y);
 return g
}
