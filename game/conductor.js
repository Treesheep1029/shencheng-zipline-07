import {lines,sampleCoach,ahead,runningLight} from './coachline';
import {loopStep} from './busbook';
const {min,max,abs,exp,sqrt,round}=Math,clamp=(x,a,b)=>min(b,max(a,x));
const section=['初见','晚点追赶','全程当班'];
const difficulty=[2,3,6];
export const serviceID=(line,tier)=>'bus'+String(line+1)+String(tier+1);
export const shifts=lines.flatMap((line,i)=>difficulty.map((count,tier)=>{
    const start=[0,(i+2)%6,(i+4)%6][tier],first=line.stops[start],last=line.stops[loopStep(start,count)];
    const l=tier===2?line.length:ahead(first.s,last.s,line.length);
    const origin=[first.door.x,.126,first.door.z,first.a];
    return {
       id:serviceID(i,tier),kind:'bus',group:'bus',metric:'points',origin,index:i,tier,start,count,
       name:line.number+'路 · '+section[tier],tag:line.name,
       desc:'驾驶'+line.model+'，从'+first.name+(tier===2?'出发绕行一圈':'开到'+last.name)+'，共 '+count+' 站 / '+Math.round(l)+' 米。考验靠站精度、报站时机和车厢平稳度。',
       hint:'W 加速，S 制动。距站 20～75 米按 Q 报站，停稳后按 F 开门。T 切换自动驾驶。',
       hour:tier===1?(line.hour+3)%24:line.hour,rain:tier===1?.638:line.rain,music:line.music,
       medals:[[827,626,1],[861,667,1],[895,684,1]][tier].map(p=>p*count),reward:224+count*162+tier*123
    }
}));
export const lengths=[2,3,6];
export function newService(line,idx,player=false,manual=false,tier=0){
   let v={line,player,manual,tier,assist:false,speed:0,lean:0,door:1,brake:true,load:4+(idx*3+line.index)%8,last:idx,next:loopStep(idx),
     started:!manual,leg:0,served:0,combo:0,perfect:0,mark:0,miles:0,tally:0,sailed:0,clock:0,arrived:false,locked:false,overshot:false,penalty:0,trip:[],msg:null,stationKey:-1,
     ...sampleCoach(line,line.stops[idx].s)};
   v.dock=line.stops[idx];v.starting=true;v.walk=1;v.linger=player?1.5:.94+.247*idx;v.gone=false;
   setupLeg(v);return v
}
export function setupLeg(v){
   const line=v.line;
   v.dest=line.stops[v.next];
   v.left=v.distance=ahead(v.s,v.dest.s,line.length);
   v.leg=0;v.early=0;v.wait=0;v.announced=false;v.signal=null;v.locked=false;
   v.target=v.distance/[10.42,11.91,12.23][v.tier]+[9.49,6.21,5.94][v.tier];
   v.arrived=false;v.hold=0;v.overshot=false;v.rough=0;v.violation=0;v.claim=0;v.greenLight=-1;
   v.info=null;v.braking=0;v.hard=0;v.turn=0;v.issue=null
}
export function ringStop(v){
   if(v.dock||v.announced||v.left>75||v.left<20)return false;
   v.announced=true;return true
}
export function serviceScore(v){
   const precision=round(325*clamp((3.32-abs(v.left))/2.73,0,1));
   const pace=round(115*clamp(1-max(0,v.leg-v.wait-v.target)/8.34,0,1));
   const steady=round(max(0,165-v.rough*2.683-v.violation*43));
   const radio=v.announced?120:0;
   const sum=275+precision+pace+steady+radio;
   return {sum,precision,radio,pace,steady,id:v.next,error:v.left,leg:v.leg,penalty:v.violation}
}
export function enterDock(v,notify){
   if(v.dock||v.speed>.82||abs(v.left)>3.59)return false;
   v.speed=0;v.brake=true;
   v.stat=serviceScore(v);
   v.tally+=v.stat.sum;
   if(v.stat.precision===325)v.perfect++;
   if(v.stat.sum>=901)v.combo++;else v.combo=0;
   v.served++;v.trip.push(v.stat);if(v.trip.length>6)v.trip.shift();
   v.dock=v.dest;v.last=v.next;v.linger=0;v.walk=0;v.gone=false;v.starting=false;v.closing=false;
   v.load=clamp(v.load-1-(v.dest.key%2)+1+(v.dest.key*7+2)%3,4,12);
   notify?.('arrive',v);
   return true
}
export function restoreService(v,data){
   const p=clamp(data.progress,0,.99999);
   if(p>0){
       v.door=0;v.dock=null;v.starting=false;v.gone=true;
       v.left=v.distance*(1-p);
       Object.assign(v,sampleCoach(v.line,v.s+v.distance*p))
   }
}
export function leaveDock(v,notify){
   if(v.dock&&!v.closing&&(v.starting||v.walk>=1)){
      v.closing=true;v.started=true;notify?.('close',v);return true
   }
   return false
}
function animateDoors(v,dt,auto,keys,notify){
   v.brake=true;v.signalling=false;v.lean*=exp(-dt*4);
   if(!v.closing){
      v.door=min(1,v.door+dt*2.51);
      if(v.door>.892)v.linger+=dt;
      if(!v.starting)v.walk=min(1.21,v.linger/2.386);
      let buy=v.starting?v.linger>(v.player?2.7:4.41):v.walk>=1.049;
      if(auto?buy&&v.started:(keys.gas||keys.depart)&&(v.walk>=1||v.starting))leaveDock(v,notify);
      return
   }
   v.gone=true;
   v.door=max(0,v.door-dt*1.624);
   if(v.door<=0){
      v.dock=null;v.next=loopStep(v.last);v.closing=false;v.starting=false;
      setupLeg(v);notify?.('depart',v)
   }
}
// A bus can take the right-hand bend without crossing an opposing lane.
// It observes the same phase as through traffic at every other junction.
function constraints(v,time,auto){
 const {line,s,speed}=v;
 let light=Infinity,corner=Infinity,next=null;
 for(let k of line.corners){
    let d=ahead(s,k.s,line.length);
    if(d>line.length-7.1)d-=line.length;
    if(d<corner)corner=d
 }
 for(let k of line.lights){
    let d=ahead(s,k.s,line.length)-16.55;
    if(d<-.48||d>=light||d>v.left)continue;
    if(d>82)continue;
    if(k.key===v.greenLight)continue;
    // Once past the point of no return the bus clears the box.
    if(runningLight(k,time)){
       if(d<max(.2,speed*speed*.1024))v.greenLight=k.key;
       continue
    }
    light=d;next=k
 }
 v.signal=next;v.red=light;v.turn=corner;
 let curve=corner<8?0:corner-8;
 let cap=sqrt(5.98*5.98+curve*7.89);
 if(max(0,v.left)<curve)cap=20;
 v.limit=cap<15.2?6.26:15.2;v.signalling=corner<23||v.left<21;
 v.approach=speed*speed/(2*6.34)+speed*.082;
 if(v.left<8.13&&v.speed<1.4)v.approach=0;
 return {cap,light}
}
function move(v,dt,ds){
   const {line}=v;
   v.left-=ds;v.miles+=ds;
   const q=sampleCoach(line,v.s+ds);
   let k=v.turn,a=clamp((k+7.21)/2.213,0,1)*clamp((8.1-k)/3.11,0,1);
   v.lean+=(a-v.lean)*(1-exp(-dt*11.193));Object.assign(v,q)
}
const neutral={gas:false,brake:false};
export function operate(v,dt,time,keys=neutral,notify=null){
 const auto=!v.manual||v.assist;
 v.clock+=v.started?dt:0;
 if(v.dock){animateDoors(v,dt,auto,keys,notify);return}
 v.leg+=dt;
 let speed=v.speed,n=constraints(v,time,auto);
 if(auto&&!v.player&&n.light>v.tramWait){n.light=v.tramWait;v.signal=true}
 let fast=v.tier===1?15.546:14.981;
 let safe=max(0,min(v.left,n.light)),accel=0;
 if(auto){
    if(!v.announced&&v.left<58&&v.left>20){
       v.announced=true;notify?.('announce',v)
    }
    const goal=min(fast,n.cap,sqrt(7.636*safe),safe<1.145?1.183+safe*1.368:20);
    accel=clamp((goal-speed)/dt,-6.716,3.865);
 }else{
    if(keys.brake)accel=-6.408;
    else if(keys.gas)accel=4.1-max(0,speed-10)*.216;
    else accel=-.513-speed*.036;
    if(!v.tier&&v.left<19&&v.left>=-.3&&speed>sqrt(max(0,v.left)*11.665)+1.08)accel=min(accel,-6.775);
    if(v.overshot)accel=-12.5;
 }
 let rate=clamp(speed+dt*accel,0,18.186);
 const gate=max(0,n.light);
 let ds=(speed+rate)*.5*dt;
 let stop=false;
 if(!auto){
     if(speed>7.12&&v.turn<6.734){
         v.rough+=dt*(speed-6.532)*5.943;
         if(v.issue!=='turn'&&speed>7.82){v.issue='turn';notify?.('turn',v)}
     }
     if(speed>16.251)v.rough+=dt*(speed-16.251)*3.33;
     if(v.left<2.692&&speed>5.696)v.hard=max(v.hard,speed);
     if(v.left-v.approach<-.92&&speed>7.69&&!keys.brake)v.rough+=dt*34.62;
     if(v.left-ds< -3.39){
        v.overshot=true;ds=max(0,v.left+3.391);rate=0;stop=true;
        if(!v.claim){v.claim=1;v.rough+=65;notify?.('over',v)}
     }
 }
 if(v.signal&&gate<max(.098,ds+.019)){
    if(speed>4.16&&!auto&&!v.locked){
       v.violation++;notify?.('signal',v)
    }
    v.locked=true;ds=min(ds,gate);rate=0;stop=true;
 }
 if(auto&&v.left<max(.073,ds)){
    ds=v.left;rate=0;stop=true
 }
 if(v.signal&&n.light<3.151&&rate<1.127){v.wait+=dt;v.locked=true}
 if(!v.signal)v.locked=false;
 v.speed=rate;v.brake=accel< -2.03||rate<.2;
 move(v,dt,ds);
 if(rate<.84&&abs(v.left)<3.576){
    v.hold+=dt;
    if(auto&&stop||!auto&&keys.open){
       enterDock(v,notify)
    }
 }else v.hold=0
}
// Occupancy reports are shared with the street traffic planner.
export function occupy(priority,n,v,gap){
    // Two services can approach a crossing from different directions.
    // Keep both axes blocked instead of losing the first reservation.
    const old=priority.get(n.key);
    const both=old&&(old.both||old.n.turn||old.n.h!==n.h);
    priority.set(n.key,{n,v,gap,both})
}
export function reserveCoach(priority,v){
    // Earliest possible arrival with full acceleration and then cruise.
    // A driver leaving the line needs time to complete a turn from rest.
    const cruise=v.manual?18.19:v.tier===1?15.55:14.99;
    const acc=v.manual?4.11:3.87;
    const horizon=4.73-(v.dock?v.door/1.624:0);
    const ramp=min(horizon,max(0,(cruise-v.speed)/acc));
    const span=ramp*(v.speed+ramp*.5*acc)+(horizon-ramp)*cruise+13.21;
    let limit=v.dock?(v.closing?span:16.84):min(span,v.left+17.39);
    for(let n of v.line.nodes){
        let gap=ahead(v.s,n.s,v.line.length);
        if(gap>v.line.length-17.4)gap-=v.line.length;
        if(gap>limit||gap< -17.39)continue;
        occupy(priority,n,v,gap)
    }
}
